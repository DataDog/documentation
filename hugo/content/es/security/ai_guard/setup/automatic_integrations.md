---
description: Proteja con AI guard los Agents creados con marcos de trabajo de IA y
  bibliotecas cliente compatibles, sin agregar llamadas de evaluación a su código.
title: Automatic Integrations
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard no está disponible en el {{< region-param key="dd_site_name" >}} sitio.</div>
{{< /site-region >}}

Con las integraciones automáticas de AI guard, puede proteger los Agents creados con marcos de trabajo de IA y bibliotecas cliente compatibles sin agregar llamadas de evaluación de AI guard a su código. Si su Agent llama a un paquete compatible, puede habilitar AI guard mediante variables de entorno y la configuración del SDK de Datadog, en lugar de agregar llamadas de evaluación manualmente.

Cuando la aplicación se inicia con el SDK de Datadog cargado, el SDK detecta los paquetes compatibles y los instrumenta. El SDK envía cada llamada instrumentada al modelo y a una herramienta a AI guard para su evaluación.

## Marcos de trabajo y bibliotecas compatibles {#supported-frameworks-and-libraries}

Las integraciones automáticas funcionan solo con paquetes y versiones específicos. Verifique los paquetes del Agent para confirmar que se aplica una integración automática.

| Lenguaje | Paquete | Versión del paquete | Versión del SDK de Datadog |
| --- | --- | --- | --- |
| Python | LangChain | 0.1.20 o posterior | `dd-trace-py` 4.13.0 o posterior |
| Python | OpenAI | 1.102.0 o posterior | `dd-trace-py` 4.13.0 o posterior |
| Python | Anthropic | 0.28.0 o posterior | `dd-trace-py` 4.13.0 o posterior |
| Node.js | AI SDK | v6 o posterior | `dd-trace-js` 5.122.0 o posterior, o 6.11.0 o posterior |
| Node.js | OpenAI | 4.87.0 o posterior | `dd-trace-js` 5.122.0 o posterior, o 6.11.0 o posterior |
| Node.js | Anthropic | 0.14.0 o posterior | `dd-trace-js` 5.122.0 o posterior, o 6.11.0 o posterior |
| Ruby | RubyLLM | 2.0.0 o posterior | `dd-trace-rb` 2.44.0 o posterior |

Las integraciones automáticas no son compatibles con Java. Para los Agents de Java, utilice el [SDK][1]. Para Amazon Strands y LiteLLM Proxy, utilice [integraciones manuales][2].

En Python, si LangChain llama a un SDK de proveedor compatible como OpenAI, AI guard evalúa la llamada una vez, a través de la integración de LangChain.

### Operaciones evaluadas {#evaluated-operations}

Cada integración automática evalúa un conjunto específico de operaciones, así que revise las operaciones que invoca su Agent para confirmar que AI guard las cubre. Para evaluar otras llamadas, agregue llamadas al [SDK][1] en su código.

| Lenguaje | Paquete | Operaciones evaluadas |
| --- | --- | --- |
| Python | LangChain | LLM `invoke()` y `ainvoke()`, modelo de chat `invoke()` y `ainvoke()`, y las llamadas a herramientas que los Agents de LangChain deciden ejecutar. La evaluación de llamadas a herramientas cubre a los Agents de AgentExecutor y, con `dd-trace-py` 4.12.0 o posterior, a los Agents `create_agent` en LangChain 1.0 y posterior. |
| Python | OpenAI | `client.chat.completions.create()`, `client.chat.completions.parse()`, `client.responses.create()` y `client.responses.parse()`. |
| Python | Anthropic | `client.messages.create()` y `client.messages.stream()`. Con el paquete `anthropic` 0.37.0 o posterior, también `client.beta.messages.create()` y `client.beta.messages.stream()`. |
| Node.js | AI SDK | Llamadas a modelos de `generateText`, `streamText`, `generateObject` y `streamObject`, incluyendo las llamadas a herramientas y los resultados de herramientas que contienen. |
| Node.js | OpenAI | `client.chat.completions.create()`, `client.chat.completions.parse()` y `client.responses.create()`. |
| Node.js | Anthropic | `client.messages.create()`. Con el paquete `@anthropic-ai/sdk` 0.33.0 o posterior, también `client.beta.messages.create()`. |
| Ruby | RubyLLM | `RubyLLM::Chat#ask` y `RubyLLM::Chat#complete`, incluyendo las llamadas a herramientas que solicita el modelo. |

### Respuestas transmitidas {#streamed-responses}

Una respuesta transmitida llega en partes mientras el modelo la genera, en lugar de toda a la vez. De forma predeterminada, AI guard no evalúa las respuestas de modelo transmitidas, por lo que si su Agent transmite respuestas, la salida del modelo llega al usuario sin una evaluación.

Para habilitar la evaluación de respuestas transmitidas, configure `DD_AI_GUARD_ANALYZE_STREAM_RESPONSES_ENABLED=true`. El SDK de Datadog luego almacena en búfer cada respuesta transmitida hasta que AI guard devuelve un resultado, y el almacenamiento en búfer retrasa el primer token.

La evaluación de respuestas transmitidas es compatible con estos paquetes en las versiones especificadas del SDK de Datadog:

| Lenguaje | Paquete | Versión del SDK de Datadog |
| --- | --- | --- |
| Python | OpenAI y Anthropic | `dd-trace-py` 4.12.0 o posterior |
| Node.js | AI SDK | `dd-trace-js` 5.127.0 o posterior, o 6.16.0 o posterior |
| Node.js | OpenAI | `dd-trace-js` 5.128.0 o posterior, o 6.17.0 o posterior |
| Node.js | Anthropic | `dd-trace-js` 5.130.0 o posterior, o 6.19.0 o posterior |

AI guard no evalúa las respuestas transmitidas de LangChain o RubyLLM.

## Habilitar integraciones automáticas {#enable-automatic-integrations}

Habilite las integraciones automáticas para que el SDK de Datadog envíe cada llamada a modelo y llamada a herramienta admitida desde el Agent a AI guard para su evaluación.

**Antes de comenzar**: [Consulte los requisitos previos][3], [cree claves de API y de aplicación][4] e instale una [versión del SDK de Datadog compatible](#supported-frameworks-and-libraries) en la aplicación.

1. Configure estas variables de entorno en el entorno de la aplicación:

   | Variable | Valor |
   | --- | --- |
   | `DD_AI_GUARD_ENABLED` | `true`. Sin este valor, AI guard no evalúa nada. |
   | `DD_API_KEY` | Su clave de API de Datadog. |
   | `DD_APP_KEY` | Una clave de aplicación con el contexto `ai_guard_evaluate`. |
   | `DD_SERVICE` | El nombre del servicio que el Agent envía a APM. |
   | `DD_ENV` | El nombre del entorno. |

   <div class="alert alert-tip">En Python, para desactivar AI guard para una integración sin desactivarlo para las demás, establezca las variables correspondientes en <code>false</code>: <code>DD_AI_GUARD_OPENAI_ENABLED</code>, <code>DD_AI_GUARD_ANTHROPIC_ENABLED</code>, o <code>DD_AI_GUARD_LANGCHAIN_ENABLED</code>.</div>

1. Inicie la aplicación con el SDK de Datadog cargado:

   - **Python**: Ejecute la aplicación con `ddtrace-run`, o añada `import ddtrace.auto` como la primera importación en la aplicación.
   - **Node.js**: Inicie la aplicación con `node --require dd-trace/init`, o llame a `require('dd-trace').init()` antes de que se cargue cualquier otro módulo.
   - **Ruby**: Habilite la integración RubyLLM en su configuración de Datadog. RubyLLM no se instrumenta automáticamente, por lo que `require 'datadog/auto_instrument'` por sí solo no habilita la integración RubyLLM. Añada este bloque a su configuración de Datadog:

     ```ruby
     Datadog.configure do |config|
       config.ai_guard.instrument :ruby_llm
     end
     ```

   Para otras opciones de carga, consulte [la configuración de rastreo para su lenguaje][5].

**¿Qué sigue?** [Cree un filtro de retención para los spans de AI guard][6], opcionalmente [limite el acceso a los spans de AI guard][7] y luego [verifique la configuración][8].

[1]: /es/security/ai_guard/setup/sdk/
[2]: /es/security/ai_guard/setup/manual_integrations/
[3]: /es/security/ai_guard/setup/#prerequisites
[4]: /es/security/ai_guard/setup/#create-keys
[5]: /es/tracing/trace_collection/
[6]: /es/security/ai_guard/setup/#retention-filter
[7]: /es/security/ai_guard/setup/#limit-access
[8]: /es/security/ai_guard/setup/#verify
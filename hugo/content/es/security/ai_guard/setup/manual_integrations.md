---
description: Proteja con AI guard a los agentes creados con Amazon Strands y el tráfico
  de modelos que pasa por LiteLLM Proxy mediante la incorporación de un complemento
  o una barrera de protección.
title: Manual Integrations
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard no está disponible en el {{< region-param key="dd_site_name" >}} sitio.</div>
{{< /site-region >}}

Las integraciones manuales de AI guard protegen a los agentes creados en frameworks que el SDK de Datadog no instrumenta automáticamente. Usted registra un componente de AI guard en el framework, y el framework envía cada llamada al modelo y a las herramientas a AI guard para su evaluación.

AI guard proporciona dos integraciones manuales:

- **Amazon Strands**: Un complemento que usted añade a un agente de Strands en el código de su aplicación.
- **LiteLLM Proxy**: Una barrera de protección que usted añade a la configuración de LiteLLM Proxy. LiteLLM Proxy evalúa el tráfico de modelos de cada agente que pasa por el proxy, por lo que los agentes detrás del proxy pueden estar escritos en cualquier lenguaje.

## Marcos de trabajo y bibliotecas compatibles {#supported-frameworks-and-libraries}

Las integraciones manuales funcionan solo con versiones específicas del framework y del SDK de Datadog. Verifique el framework del agente para confirmar que una integración manual sea aplicable.

| Lenguaje | Framework | Versión del framework | Versión del SDK de Datadog |
| --- | --- | --- | --- |
| Python | Amazon Strands | `strands-agents` 1.29.0 o posterior | `dd-trace-py` 4.13.0 o posterior |
| Python | LiteLLM Proxy | `litellm` 1.78.5 o posterior | `dd-trace-py` 4.13.0 o posterior |

Para LiteLLM Proxy, el lenguaje y la versión del SDK de Datadog se aplican al proxy, no a los agentes que dirigen el tráfico a través de él.

Para otros frameworks, consulte las [integraciones automáticas][1]. Si ninguna integración cubre su framework, utilice el [SDK][2].

### Operaciones evaluadas {#evaluated-operations}

Cada integración manual evalúa la actividad del agente en puntos específicos, y la integración responde a un bloqueo de manera diferente en cada punto. Revise estos puntos para comprender qué cubre AI guard y cómo afecta un bloqueo a su agente.

La integración de Amazon Strands evalúa estos eventos de Strands:

| Evento | Qué evalúa AI guard | Cuándo bloquea AI guard |
| --- | --- | --- |
| `BeforeModelCallEvent` | El prompt del sistema y el historial de la conversación antes de cada llamada al modelo. | El plugin genera `AIGuardAbortError`. |
| `AfterModelCallEvent` | El texto de la respuesta del modelo. | El plugin genera `AIGuardAbortError`. |
| `BeforeToolCallEvent` | El historial de la conversación y la llamada a la herramienta pendiente. | El plugin cancela la llamada a la herramienta y devuelve un mensaje de cancelación al agente. |
| `AfterToolCallEvent` | El historial de la conversación, la llamada a la herramienta y el resultado de la herramienta. | El plugin reemplaza el resultado de la herramienta con un mensaje de bloqueo. |

La integración de LiteLLM Proxy evalúa el tráfico en cada modo que usted configure en la configuración del proxy:

| Modo | Qué evalúa AI guard | Cuándo bloquea AI guard |
| --- | --- | --- |
| `pre_call` | Los mensajes de solicitud, incluidas las llamadas a herramientas, antes de que el proxy envíe la solicitud al modelo. | El proxy rechaza la solicitud. |
| `during_call` | Los mensajes de solicitud, en paralelo con la llamada al modelo. | El proxy rechaza la solicitud. |
| `post_call` | La respuesta del modelo, junto con los mensajes de solicitud de una evaluación `pre_call` o `during_call`. | El proxy rechaza la respuesta. |

### Limitaciones {#limitations}

Parte de la actividad realizada a través de integraciones manuales no se evalúa o no se puede bloquear. Revise estos límites antes de confiar únicamente en una integración manual:

- Si AI guard devuelve un error o no responde, ambas integraciones permiten que la solicitud continúe.
- El complemento Amazon Strands no evalúa imágenes, documentos ni videos. El complemento envía un marcador de posición para el contenido que no es de texto.
- El guardrail de LiteLLM Proxy no puede bloquear respuestas transmitidas. Con `post_call`, AI guard evalúa una respuesta transmitida solo después de que el proxy entrega cada fragmento al cliente.
- Si el guardrail de LiteLLM Proxy se ejecuta solo en modo `post_call`, AI guard evalúa la respuesta sin los mensajes de solicitud. Combine `post_call` con `pre_call` o `during_call` para que AI guard tenga la conversación completa.

## Habilite las integraciones de Amazon Strands {#enable-amazon-strands-integrations}

Habilite la integración de Amazon Strands para cada agente de Strands que desee proteger, de modo que cada llamada al modelo y llamada a herramienta en el agente vaya a AI guard para su evaluación.

**Antes de comenzar**: [Verifique los requisitos previos][3], [cree claves de API y de aplicación][4] e instale una [versión del SDK de Datadog compatible](#supported-frameworks-and-libraries) en la aplicación.

1. Establezca estas variables de entorno en el entorno de la aplicación:

   | Variable | Valor |
   | --- | --- |
   | `DD_AI_GUARD_ENABLED` | `true`. Sin este valor, los spans de AI guard no incluyen los mensajes evaluados. |
   | `DD_API_KEY` | Su clave de API de Datadog. |
   | `DD_APP_KEY` | Una clave de aplicación con el contexto `ai_guard_evaluate`. |
   | `DD_SERVICE` | El nombre del servicio que el agente reporta a APM. |
   | `DD_ENV` | El nombre del entorno. |

1. En el código de la aplicación, agregue el complemento AI guard a cada agente de Strands que cree:

   ```python
   from strands import Agent
   from ddtrace.aiguard.integrations.strands import AIGuardStrandsPlugin

   agent = Agent(
       model=model,
       # Send each model call and tool call to AI Guard.
       plugins=[AIGuardStrandsPlugin()],
   )
   ```

   `AIGuardStrandsPlugin()` acepta estos argumentos opcionales:

   - `detailed_error=True`: Agregue el motivo de AI guard al mensaje bloqueado. Predeterminado: `False`.
   - `raise_error_on_tool_calls=True`: Lance `AIGuardAbortError` para las llamadas a herramientas bloqueadas, en lugar de cancelar la llamada a la herramienta o reemplazar el resultado de la herramienta. Predeterminado: `False`.

**¿Qué sigue?** [Cree un filtro de retención para los spans de AI guard][5], opcionalmente [limite el acceso a los spans de AI guard][6] y luego [verifique la configuración][7].

## Habilite las integraciones de LiteLLM Proxy {#litellm-proxy}

Habilite la integración de LiteLLM Proxy para cada LiteLLM Proxy, de modo que AI guard evalúe el tráfico de modelos de cada agente que pasa por el proxy, independientemente del lenguaje que utilice el agente.

**Antes de comenzar**: [Consulte los requisitos previos][3], [cree claves de API y de aplicación][4] e instale una [versión compatible del SDK de Datadog](#supported-frameworks-and-libraries) en el entorno de LiteLLM Proxy. Los agentes que desea proteger deben enviar sus solicitudes de modelo a través del proxy.

1. Establezca estas variables de entorno en el entorno de LiteLLM Proxy:

   | Variable | Valor |
   | --- | --- |
   | `DD_AI_GUARD_ENABLED` | `true`. Sin este valor, los spans de AI guard no incluyen los mensajes evaluados. |
   | `DD_API_KEY` | Su clave de API de Datadog. |
   | `DD_APP_KEY` | Una clave de aplicación con el contexto `ai_guard_evaluate`. |
   | `DD_SERVICE` | El nombre del servicio para el proxy. |
   | `DD_ENV` | El nombre del entorno. |

   Todos los agentes que pasan por el proxy comparten estos valores de `DD_SERVICE` y `DD_ENV`. AI guard aplica la misma política a cada agente detrás del proxy, y los spans de AI guard de esos agentes aparecen bajo el servicio del proxy.

1. En el directorio del archivo de configuración de LiteLLM Proxy, cree un archivo `guardrails.py` que importe el guardrail de AI guard:

   ```python
   from ddtrace.aiguard.integrations.litellm import DatadogAIGuardGuardrail

   __all__ = ["DatadogAIGuardGuardrail"]
   ```

1. Agregue el guardrail a la sección `guardrails` del archivo de configuración de LiteLLM Proxy:

   ```yaml
   guardrails:
     - guardrail_name: datadog_ai_guard
       litellm_params:
         guardrail: guardrails.DatadogAIGuardGuardrail
         # Evaluate each request before the model call and each response after it.
         mode: [pre_call, post_call]
         # Run the guardrail on every request, not only on requests that name it.
         default_on: true
   ```

   Sin `default_on: true`, LiteLLM Proxy ejecuta el guardrail solo en las solicitudes que especifican el guardrail en su campo `guardrails`. Para los otros modos, consulte la sección [Operaciones evaluadas](#evaluated-operations).

1. Reinicie LiteLLM Proxy para que el proxy cargue el guardrail.

Para obtener más información sobre los guardrails de LiteLLM Proxy, consulte la [documentación de guardrails personalizados de LiteLLM][8].

**¿Qué sigue?** [Cree un filtro de retención para los spans de AI guard][5], opcionalmente [limite el acceso a los spans de AI guard][6] y luego [verifique la configuración][7].

[1]: /es/security/ai_guard/setup/automatic_integrations/
[2]: /es/security/ai_guard/setup/sdk/
[3]: /es/security/ai_guard/setup/#prerequisites
[4]: /es/security/ai_guard/setup/#create-keys
[5]: /es/security/ai_guard/setup/#retention-filter
[6]: /es/security/ai_guard/setup/#limit-access
[7]: /es/security/ai_guard/setup/#verify
[8]: https://docs.litellm.ai/docs/proxy/guardrails/custom_guardrail
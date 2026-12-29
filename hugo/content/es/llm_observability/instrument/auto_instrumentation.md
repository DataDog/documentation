---
aliases:
- /es/tracing/llm_observability/auto_instrumentation
- /es/llm_observability/auto_instrumentation
- /es/llm_observability/setup/auto_instrumentation
- /es/llm_observability/sdk/auto_instrumentation
- /es/llm_observability/instrumentation/auto_instrumentation/
- /es/llm_observability/instrument/agentic/python/
- /es/llm_observability/instrument/agentic/nodejs/
- /es/llm_observability/instrument/agentic/java/
- /es/llm_observability/instrumentation/agentic/python/
- /es/llm_observability/instrumentation/agentic/nodejs/
- /es/llm_observability/instrumentation/agentic/java/
description: Habilite el rastreo automático para frameworks y bibliotecas de LLM en
  su aplicación de Python o Node.js mediante las integraciones de Agent Observability.
further_reading:
- link: /llm_observability/instrument/sdk/
  tag: Documentación
  text: Referencia del Agent Observability SDK
- link: https://www.datadoghq.com/blog/llm-prompt-tracking
  tag: Blog
  text: Realice un seguimiento, compare y optimice sus prompts de LLM con Datadog
    LLM Observability
- link: https://www.datadoghq.com/blog/mcp-client-monitoring
  tag: Blog
  text: Obtenga visibilidad de extremo a extremo en clientes MCP con Datadog LLM Observability
title: Instrumentación automática para Agent Observability
---
## Descripción general {#overview}

Agent Observability puede rastrear y anotar automáticamente las llamadas a frameworks y bibliotecas de LLM compatibles a través de varias [integraciones de LLM](#llm-integrations). Cuando [ejecuta su aplicación LLM con el Agent Observability SDK][2], estas integraciones de LLM se habilitan de forma predeterminada y proporcionan rastreos y observabilidad listos para usar, sin que tenga que cambiar su código.

<div class="alert alert-info">La instrumentación automática funciona para llamadas a <a href="#supported-frameworks-and-libraries">frameworks y bibliotecas compatibles</a>. Para rastrear otras llamadas (por ejemplo: llamadas a API, consultas de bases de datos, funciones internas), consulte la <a href="/llm_observability/instrument/sdk">referencia del Agent Observability SDK</a> para saber cómo agregar instrumentación manual.</div>


## Configure la instrumentación automática {#set-up-automatic-instrumentation}

Configure las [variables de entorno de instrumentación][20] antes de inicializar el SDK. Luego siga la configuración para su lenguaje.

{{< agent-only >}}
Aplique las pautas de la [descripción general de la instrumentación](/llm_observability/instrument.md) durante toda la configuración. Inspeccione la versión del SDK instalada y reutilícela si es compatible con la instrumentación requerida. Si se requiere una actualización, explique por qué y pregunte antes de cambiar la dependencia. No retrase la instrumentación por una actualización requerida solo por la gestión de prompts opcional. Utilice el administrador de paquetes existente del proyecto, según lo identificado por sus archivos de bloqueo.
{{< /agent-only >}}

{{< tabs >}}
{{% tab "Python" %}}

1. Instale `ddtrace` con el administrador de paquetes de la aplicación si no está instalado:

   ```bash
   pip install ddtrace
   # Or, for Poetry:
   poetry add ddtrace
   # Or, for uv:
   uv add ddtrace
   ```

2. Cargue la configuración de la aplicación, luego importe `ddtrace.auto` antes que otras importaciones de la aplicación. Para una aplicación que utiliza `python-dotenv`:

   ```python
   from dotenv import load_dotenv

   load_dotenv()

   import ddtrace.auto

   # Import and run the application after SDK initialization.
   ```

Si la configuración está disponible antes del inicio del proceso, puede usar la [configuración de línea de comandos del SDK][1] en su lugar. No combine la carga de configuración a nivel de aplicación con `ddtrace-run`.

{{< agent-only >}}
Utilice el mecanismo de carga de configuración existente; el ejemplo no requiere agregar `python-dotenv`. Mantenga `ddtrace.auto` como la primera importación después de cualquier importación de entorno o de carga de configuración. No agregue comentarios innecesarios al código de la aplicación.
{{< /agent-only >}}

[1]: /es/llm_observability/instrument/sdk/?tab=python#command-line-setup
{{% /tab %}}
{{% tab "Node.js" %}}

El SDK de Datadog para Node.js requiere Node.js 22 o posterior para `dd-trace` 6.x, o Node.js 18 o posterior para `dd-trace` 5.x. Consulte los [requisitos de compatibilidad de Node.js][3]. Para versiones de Node.js anteriores a la 20.6, siga la [configuración de línea de comandos del SDK][2] en lugar de la configuración del cargador a continuación. Para aplicaciones Next.js, siga la [guía de instrumentación de Next.js][1] en lugar de los pasos a continuación.

1. Instale `dd-trace` con el administrador de paquetes de la aplicación si no está instalado:

   ```bash
   npm install dd-trace
   # Or, for pnpm:
   pnpm add dd-trace
   # Or, for Yarn:
   yarn add dd-trace
   ```

   Para Node.js 18 o 20, instale `dd-trace@5` en su lugar.

2. Configure los hooks del cargador antes de que inicie el proceso de Node.js. Los hooks instrumentan los frameworks compatibles que utilizan importaciones ESM y TypeScript. Por ejemplo, establezca `NODE_OPTIONS` en el comando de inicio `package.json` existente:

   ```json
   {
     "scripts": {
       "start": "NODE_OPTIONS=\"--import dd-trace/register.js\" node app.js"
     }
   }
   ```

   También puede establecer la opción en un `Dockerfile` o script de inicio existente. Conserve cualquier otro valor `NODE_OPTIONS` requerido.

3. Cargue la configuración, luego importe `dd-trace/init` antes que otras importaciones de la aplicación. Para una aplicación que utiliza `dotenv`:

   ```typescript
   import 'dotenv/config';
   import 'dd-trace/init';

   // Import and run the application after SDK initialization.
   ```

Para la inicialización completamente al inicio del proceso, consulte la [configuración de línea de comandos del SDK][2]. Utilice un método de inicialización.

{{< agent-only >}}
No aplique estas instrucciones a otros entornos de ejecución de JavaScript. Para Next.js, siga la [guía de Next.js](/llm_observability/guide/nextjs_guide.md) en su lugar.

Cuando utilice el método anterior de hooks del cargador e importación en el punto de entrada, establezca `NODE_OPTIONS="--import dd-trace/register.js"` antes de que comience el proceso de Node.js. Establecerlo después de la carga no funciona. Utilice la infraestructura de inicio existente. Cargue la configuración de la aplicación antes de `dd-trace/init` y mantenga esa importación antes que otras importaciones de la aplicación. No introduzca un cargador de configuración únicamente para ajustarse al ejemplo ni agregue comentarios innecesarios.
{{< /agent-only >}}

[1]: /es/llm_observability/guide/nextjs_guide/
[2]: /es/llm_observability/instrument/sdk/?tab=nodejs#command-line-setup
[3]: /es/tracing/trace_collection/compatibility/nodejs/
{{% /tab %}}
{{% tab "Java" %}}

1. Descargue el JAR `dd-java-agent` desde las [versiones del Agent de Java de Datadog][1].
2. Adjunte el Agent antes de que se inicie la aplicación pasando un argumento de JVM:

   ```bash
   java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
   ```

   Para un script de inicio existente o `Dockerfile`, puede establecer `JAVA_TOOL_OPTIONS` en su lugar. Por ejemplo, en un shell:

   ```bash
   export JAVA_TOOL_OPTIONS="-javaagent:/path/to/dd-java-agent.jar"
   ```

   Conserve cualquier otra opción de JVM requerida.

El Agent instrumenta los proveedores de LLM y los frameworks compatibles al inicio sin cambios de código adicionales.

[1]: https://github.com/DataDog/dd-trace-java/releases
{{% /tab %}}
{{< /tabs >}}

Después de la configuración, [instrumente los prompts][21] y ejecute la aplicación para ver las trazas.

[20]: /es/llm_observability/instrument/#configure-environment-variables
[21]: /es/llm_observability/instrument/#instrument-prompts

## Marcos de trabajo y bibliotecas compatibles {#supported-frameworks-and-libraries}
{{< tabs >}}
{{% tab "Python" %}}
| Framework                                       | Versiones compatibles | Versión del trazador |
|-------------------------------------------------|--------------------|----------------|
| [Amazon Bedrock](#amazon-bedrock)               | >= 1.31.57         | >= 2.9.0       |
| [Amazon Bedrock Agents](#amazon-bedrock-agents) | >= 1.38.26         | >= 3.10.0      |
| [Anthropic](#anthropic)                         | >= 0.28.0          | >= 2.10.0      |
| [Claude Agent SDK](#claude-agent-sdk)           | >= 0.0.23          | >= 4.5.0       |
| [CrewAI](#crewai)                               | >= 0.105.0         | >= 3.5.0       |
| [Google ADK](#google-adk)                       | >= 1.0.0           | >= 3.15.0      |
| [Google GenAI](#google-genai)                   | >= 1.21.1          | >= 3.11.0      |
| [LangChain](#langchain)                         | >= 0.1.0           | >= 2.9.0       |
| [LangGraph](#langgraph)                         | >= 0.2.23          | >= 3.10.1      |
| [LiteLLM](#litellm)                             | >= 1.65.4          | >= 3.9.0       |
| [MCP](#mcp)                                     | >= 1.10.0          | >= 3.11.0      |
| [MistralAI](#mistralai)                         | >= 2.0.0           | >= 4.12.0      |
| [OpenAI](#openai), [Azure OpenAI](#openai)      | >= 1.0.0           | >= 2.9.0       |
| [OpenAI Agents](#openai-agents)                 | >= 0.0.2           | >= 3.5.0       |
| [Pydantic AI](#pydantic-ai)                     | >= 0.3.0           | >= 3.11.0      |
| [Strands Agents](#strands-agents) (a través de OpenTelemetry) | >= 1.11.0     | Cualquiera            |
| [Vertex AI](#vertex-ai)                         | >= 1.71.1          | >= 2.18.0      |
| [vLLM](#vllm)                                   | >= 0.10.2          | >= 4.2.0       |


{{% /tab %}}
{{% tab "Node.js" %}}
| Framework                                  | Versiones compatibles | Versión del trazador                              |
|--------------------------------------------|--------------------|---------------------------------------------|
| [Amazon Bedrock](#amazon-bedrock)          | >= 3.422.0         | >= 5.35.0 (CJS), >=5.35.0 (ESM)             |
| [Anthropic](#anthropic)                    | >= 0.14.0          | >= 5.71.0 (CJS), >=5.71.0 (ESM)             |
| [Claude Agent SDK](#claude-agent-sdk)      | >= 0.2.113         | >= 5.112.0 (v5), >= 6.1.0 (v6)             |
| [LangChain](#langchain)                    | >= 0.1.0           | >= 5.32.0 (CJS), >=5.38.0 (ESM)             |
| [LangGraph](#langgraph)                    | >= 1.1.2           | >= 5.91.0 (CJS), >= 5.91.0 (ESM)           |
| [MCP](#mcp)                                | >= 1.27.1          | >= 5.99.0 (CJS), >=5.99.0 (ESM)             |
| [OpenAI](#openai), [Azure OpenAI](#openai) | >= 3.0.0           | >= 4.49.0, >= 5.25.0 (CJS), >= 5.38.0 (ESM) |
| [OpenAI Agents](#openai-agents)            | >= 0.7.0           | >= 5.118.0 (v5), >= 6.7.0 (v6)             |
| [Vercel AI SDK](#vercel-ai-sdk)            | >=4.0.0            | >= 5.63.0 (CJS), >=5.63.0 (ESM)             |
| [VertexAI](#vertex-ai)                     | >= 1.0.0           | >= 5.44.0 (CJS), >=5.44.0 (ESM)             |
| [Google GenAI](#google-genai)              | >= 1.19.0          | >= 5.81.0 (CJS), >=5.81.0 (ESM)             |

{{% collapse-content title="Soporte para módulos ECMAScript (ESM)" level="h4" expanded=false id="esm-support" %}}
La instrumentación automática para proyectos ESM es compatible a partir de `dd-trace@>=5.38.0`. Para habilitar la instrumentación automática en sus proyectos ESM, utilice la [configuración de línea de comandos][1] y la siguiente opción de Node.js al ejecutar su aplicación:

```bash
--import dd-trace/initialize.mjs
```

Por ejemplo:

```bash
node --import dd-trace/initialize.mjs app.js
# or
NODE_OPTIONS="--import dd-trace/initialize.mjs" node app.js
```

[1]: /es/llm_observability/instrument/sdk/?tab=nodejs#command-line-setup
{{% /collapse-content %}}

{{% collapse-content title="Soporte para aplicaciones empaquetadas (esbuild, Webpack)" level="h4" expanded=false id="bundling-support" %}}
Para utilizar las integraciones de Agent Observability en aplicaciones empaquetadas (esbuild, Webpack), debe excluir los módulos de estas integraciones del empaquetado.

##### esbuild {#esbuild}
Si está utilizando esbuild, consulte [Empaquetado con el trazador de Node.js](/tracing/trace_collection/automatic_instrumentation/dd_libraries/nodejs/#bundling).

##### Webpack {#webpack}
Para Webpack, especifique la integración correspondiente en la sección `externals` de la configuración de webpack:

```javascript
// webpack.config.js
module.exports = {
  resolve: {
    fallback: {
      graphql: false,
    }
  },
  externals: {
    openai: 'openai'
  }
}
```
{{% /collapse-content %}}

{{% collapse-content title="Soporte para Next.js" level="h4" expanded=false id="nextjs-support" %}}
Consulte [Instrumentar una aplicación Next.js para Agent Observability][1] para configurar correctamente Agent Observability en su aplicación Next.js.

[1]: /es/llm_observability/guide/nextjs_guide
{{% /collapse-content %}}

{{% /tab %}}
{{% tab "Java" %}}
| Framework                                  | Versiones compatibles | Versión del trazador |
|--------------------------------------------|--------------------|----------------|
| [OpenAI](#openai), [Azure OpenAI](#openai) | >= 3.0.0           | >= 1.59.0      |

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-info">Agent Observability también admite cualquier framework que emita de forma nativa spans compatibles con <a href="https://opentelemetry.io/docs/specs/semconv/gen-ai/">OpenTelemetry GenAI semantic convention v1.37+</a>, sin requerir el SDK de Datadog. Consulte <a href="/llm_observability/instrument/otel_instrumentation">Instrumentación de OpenTelemetry</a> para obtener detalles de configuración y <a href="/llm_observability/instrument/otel_instrumentation#tested-frameworks-and-libraries">frameworks probados</a>.</div>

## Integraciones de LLM {#llm-integrations}

Las integraciones de LLM de Datadog capturan la latencia, los errores, los parámetros de entrada, los mensajes de entrada y salida, y el uso de tokens (cuando está disponible) para las llamadas rastreadas.

{{% collapse-content title="Amazon Bedrock" level="h3" expanded=false id="amazon-bedrock" %}}
{{< tabs >}}
{{% tab "Python" %}}
La [integración de Amazon Bedrock][1] proporciona instrumentación automática para las llamadas de modelos de chat del SDK de Python de Amazon Bedrock Runtime (usando [Boto3][2]/[Botocore][3]).

**Nombre del paquete:** `boto3`\
**Nombre de la integración:** `botocore`

### Métodos rastreados {#traced-methods}

La integración de Amazon Bedrock instrumenta los siguientes métodos:

- [Mensajes de chat][4]:
  - `InvokeModel`
- [Mensajes de chat transmitidos][5]:
  -  `InvokeModelWithResponseStream`
- [Mensajes de chat][6]:
  - `Converse` (requiere `ddtrace>=3.4.0`)
- [Mensajes de chat transmitidos][7]:
  - `ConverseStream` (requiere `ddtrace>=3.5.0`)

<div class="alert alert-info">La integración de Amazon Bedrock no admite el rastreo de llamadas de embedding.</div>

[1]: /es/integrations/amazon-bedrock
[2]: https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime.html
[3]: https://botocore.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime.html
[4]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_InvokeModel.html
[5]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_InvokeModelWithResponseStream.html
[6]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html
[7]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_ConverseStream.html
{{% /tab %}}

{{% tab "Node.js" %}}
La [integración de Amazon Bedrock][1] proporciona rastreo automático para las llamadas de modelos de chat del SDK de Node.js de Amazon Bedrock Runtime (usando [BedrockRuntimeClient][2]).

**Nombre del paquete:** `@aws-sdk/client-bedrock-runtime`\
**Nombre de la integración:** `aws-sdk`

### Métodos rastreados {#traced-methods-1}

La integración de Amazon Bedrock instrumenta los siguientes métodos:

- [Mensajes de chat][3]:
  - `InvokeModel`
  - `InvokeModelWithResponseStream`
- [Conversaciones][4] (requiere `dd-trace>=5.106.0`):
  - `Converse`
  - `ConverseStream`

[1]: /es/integrations/amazon-bedrock
[2]: https://www.npmjs.com/package/@aws-sdk/client-bedrock-runtime
[3]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_InvokeModel.html
[4]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html

{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Amazon Bedrock Agents" level="h3" expanded=false id="amazon-bedrock-agents" %}}
{{< tabs >}}
{{% tab "Python" %}}
La integración de Amazon Bedrock Agents proporciona rastreo automático para las llamadas de invocación de agente del SDK de Python de Amazon Bedrock Agents Runtime (usando [Boto3][1]/[Botocore][2]).

**Nombre del paquete:** `boto3`\
**Nombre de la integración:** `botocore`

### Métodos rastreados {#traced-methods-2}

La integración de Amazon Bedrock Agents instrumenta los siguientes métodos:

- [Invoke Agent][3]:
  - `InvokeAgent` (requiere ddtrace>=3.10.0)

<div class="alert alert-info">La integración de Amazon Bedrock Agents, de forma predeterminada, solo rastrea la ejecución general <code>InvokeAgent</code> Método. Para habilitar
el rastreo de pasos dentro del agente, debe establecer <code>enableTrace=True</code> en los <code>InvokeAgent</code> parámetros de solicitud.</div>

[1]: https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime.html
[2]: https://botocore.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime.html
[3]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent-runtime_InvokeAgent.html
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Anthropic" level="h3" expanded=false id="anthropic" %}}
{{< tabs >}}
{{% tab "Python" %}}
La [integración de Anthropic][1] proporciona rastreo automático para las llamadas de mensajes de chat del [SDK de Python de Anthropic][2].

**Nombre del paquete:** `anthropic`\
**Nombre de la integración:** `anthropic`

### Métodos rastreados {#traced-methods-3}

La integración de Anthropic instrumenta los siguientes métodos:

- [Mensajes de chat][3] (incluidas las llamadas en streaming):
  - `Anthropic().messages.create()`, `AsyncAnthropic().messages.create()`
- [Mensajes de chat en streaming][4]:
  - `Anthropic().messages.stream()`, `AsyncAnthropic().messages.stream()`

[1]: /es/integrations/anthropic
[2]: https://docs.anthropic.com/en/api/client-sdks#python
[3]: https://docs.anthropic.com/en/api/messages
[4]: https://docs.anthropic.com/en/api/messages-streaming
{{% /tab %}}

{{% tab "Node.js" %}}
La [integración de Anthropic][1] proporciona rastreo automático para las llamadas de mensajes de chat del [SDK de Node.js de Anthropic][2].

**Nombre del paquete:** `@anthropic-ai/sdk`\
**Nombre de la integración:** `anthropic`

### Métodos rastreados {#traced-methods-4}

La integración de Anthropic instrumenta los siguientes métodos:

- [Mensajes de chat][3] (incluidas las llamadas en streaming):
  - `anthropic.messages.create()`
- [Mensajes de chat en streaming][4]:
  - `anthropic.messages.stream()`

[1]: /es/integrations/anthropic
[2]: https://docs.claude.com/en/api/client-sdks#typescript
[3]: https://docs.anthropic.com/en/api/messages
[4]: https://docs.anthropic.com/en/api/messages-streaming
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Claude Agent SDK" level="h3" expanded=false id="claude-agent-sdk" %}}
{{< tabs >}}
{{% tab "Python" %}}
La integración de Claude Agent SDK proporciona rastreo automático para las consultas de agente realizadas a través de [Claude Agent SDK for Python][1].

**Nombre del paquete:** `claude-agent-sdk`\
**Nombre de la integración:** `claude_agent_sdk`

### Métodos rastreados {#traced-methods-5}

La integración de Claude Agent SDK instrumenta los siguientes métodos:

- [Consultas de una sola ejecución][2]:
  - `claude_agent_sdk.query()`
- [Consultas de cliente interactivas][3]:
  - `ClaudeSDKClient.query()` (que finaliza con `ClaudeSDKClient.receive_messages()`)

[1]: https://github.com/anthropics/claude-agent-sdk-python
[2]: https://github.com/anthropics/claude-agent-sdk-python?tab=readme-ov-file#basic-usage
[3]: https://github.com/anthropics/claude-agent-sdk-python?tab=readme-ov-file#with-claudesdkclient-continuous-conversation
{{% /tab %}}

{{% tab "Node.js" %}}
La integración de Claude Agent SDK rastrea automáticamente las consultas de agente realizadas a través de [Claude Agent SDK for TypeScript][1].

**Nombre del paquete:** `@anthropic-ai/claude-agent-sdk`\
**Nombre de la integración:** `claude-agent-sdk`

### Métodos rastreados {#traced-methods-6}

La integración instrumenta `query()` y registra ejecuciones de agente, pasos de agente, llamadas a LLM, llamadas a herramientas y actividad de subagentes.

El SDK es un módulo ES. Siga las [instrucciones de configuración de ESM](#esm-support) para habilitar la instrumentación automática.

[1]: https://code.claude.com/docs/en/agent-sdk/typescript
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="CrewAI" level="h3" expanded=false id="crewai" %}}
{{< tabs >}}
{{% tab "Python" %}}
La [integración de CrewAI][1] rastrea automáticamente la ejecución de los inicios de Crew, incluyendo invocaciones de tareas/agentes/herramientas, realizadas a través del [SDK de Python de CrewAI][2].

**Nombre del paquete:** `crewai`\
**Nombre de la integración:** `crewai`

### Métodos rastreados {#traced-methods-7}

La integración de CrewAI instrumenta los siguientes métodos:

- [Inicio de Crew][3]:
  - `crew.kickoff()`
  - `crew.kickoff_async()`
  - `crew.kickoff_for_each()`
  - `crew.kickoff_for_each_async()`

- [Ejecución de tareas][4]:
  - `task.execute_sync()`
  - `task.execute_async()`

- [Ejecución de agentes][5]:
  - `agent.execute_task()`

- [Invocación de herramientas][6]:
  - `tool.invoke()`

[1]: /es/integrations/crewai
[2]: https://docs.crewai.com/introduction
[3]: https://docs.crewai.com/concepts/crews#kicking-off-a-crew
[4]: https://docs.crewai.com/concepts/tasks
[5]: https://docs.crewai.com/concepts/agents
[6]: https://docs.crewai.com/concepts/tools
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Google ADK" level="h3" expanded=false id="google-adk" %}}
{{< tabs >}}
{{% tab "Python" %}}
La integración de Google ADK proporciona rastreo automático para ejecuciones de agentes, llamadas a herramientas y ejecuciones de código realizadas a través del [SDK de Python de ADK de Google][1].

**Nombre del paquete:** `google-adk`\
**Nombre de la integración:** `google_adk`

### Métodos rastreados {#traced-methods-8}

La integración de Google ADK instrumenta los siguientes métodos:

- [Ejecuciones de agentes][2]
- [Llamadas a herramientas][3]
- [Ejecuciones de código][4]

Se admiten ambos métodos, `run_live` y `run_async`.

[1]: https://google.github.io/adk-docs/#python
[2]: https://google.github.io/adk-docs/agents/
[3]: https://google.github.io/adk-docs/tools
[4]: https://google.github.io/adk-docs/agents/llm-agents/#code-execution
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Google GenAI" level="h3" expanded=false id="google-genai" %}}
{{< tabs >}}
{{% tab "Python" %}}
La integración de Google GenAI rastrea automáticamente los métodos en el [Google GenAI Python SDK][1].

**Nombre del paquete:** `google-genai`\
**Nombre de la integración:** `google_genai`

**Nota:** El [Google GenAI Python SDK][1] sucede al Google GenerativeAI SDK y expone tanto Gemini Developer API como Vertex.

### Métodos rastreados {#traced-methods-9}

La integración de Google GenAI instrumenta los siguientes métodos:

- [Generación de contenido][2] (incluidas las llamadas en streaming):
  - `models.generate_content()` (También captura `chat.send_message()`)
  - `aio.models.generate_content()` (También captura `aio.chat.send_message()`)
- [Generación de embeddings de contenido][3]
  -`models.embed_content()`
  -`aio.models.embed_content()`

[1]: https://ai.google.dev/gemini-api/docs
[2]: https://ai.google.dev/api/generate-content#method:-models.generatecontent
[3]: https://ai.google.dev/api/embeddings#method:-models.embedcontent
{{% /tab %}}
{{% tab "Node.js" %}}
La integración de Google GenAI rastrea automáticamente los métodos en el [Google GenAI Node.js SDK][1] mediante la instrumentación del [`@google/genai` paquete][4].

**Nota:** El [Google GenAI Node.js SDK][1] sucede al [Google GenerativeAI SDK][6] y expone tanto Gemini Developer API como Vertex.

**Nombre del paquete:** `@google/genai`\
**Nombre de la integración:** `google-genai`

### Métodos rastreados {#traced-methods-10}

La integración de Google GenAI instrumenta los siguientes métodos:

- [Generación de contenido][2] (incluidas las [llamadas en streaming][5])
- [Generación de embeddings de contenido][3]

[1]: https://ai.google.dev/gemini-api/docs#javascript
[2]: https://ai.google.dev/api/generate-content#text_gen_text_only_prompt-JAVASCRIPT
[3]: https://ai.google.dev/api/embeddings#embed_content-JAVASCRIPT
[4]: https://www.npmjs.com/package/@google/genai
[5]: https://ai.google.dev/api/generate-content#text_gen_text_only_prompt_streaming-JAVASCRIPT
[6]: https://www.npmjs.com/package/@google/generative-ai
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="LangChain" level="h3" expanded=false id="langchain" %}}
{{< tabs >}}
{{% tab "Python" %}}
La [integración de LangChain][1] proporciona rastreo automático para las llamadas a LLM, modelos de chat y cadenas del [LangChain Python SDK][2].

**Nombre del paquete:** `langchain`, `langchain_openai`, `langchain_anthropic` y [otros paquetes de socios de LangChain][10]\
**Nombre de la integración:** `langchain`

### Métodos rastreados {#traced-methods-11}

La integración de LangChain instrumenta los siguientes métodos:

- [LLMs][3]:
  - `llm.invoke()`, `llm.ainvoke()`
  - `llm.stream()`, `llm.astream()`
- [Modelos de chat][4]
  - `chat_model.invoke()`, `chat_model.ainvoke()`
  - `chat_model.stream()`, `chat_model.astream()`
- [Cadenas/LCEL][5]
  - `chain.invoke()`, `chain.ainvoke()`
  - `chain.batch()`, `chain.abatch()`
  - `chain.stream()`, `chain.astream()`
- [Embeddings][6]
  - OpenAI: `OpenAIEmbeddings.embed_documents()`, `OpenAIEmbeddings.embed_query()`
- [Herramientas][7]
  - `BaseTool.invoke()`, `BaseTool.ainvoke()`
- [Recuperación][8]
  - `langchain_community.<vectorstore>.similarity_search()`
  - `langchain_pinecone.similarity_search()`
- [Creación de plantillas de prompt][9]
  - `BasePromptTemplate.invoke()`, `BasePromptTemplate.ainvoke()`

  <div class="alert alert-info">Para obtener mejores resultados, asigne plantillas a variables con nombres significativos. La instrumentación automática utiliza estos nombres para identificar los prompts.</div>

  ```python
  # "translation_template" will be used to identify the template in Datadog
  translation_template = PromptTemplate.from_template("Translate {text} to {language}")
  chain = translation_template | llm
  ```
[1]: /es/integrations/langchain/
[2]: https://python.langchain.com/docs/introduction/
[3]: https://python.langchain.com/v0.2/docs/concepts/#llms
[4]: https://python.langchain.com/docs/concepts/chat_models/
[5]: https://python.langchain.com/docs/concepts/runnables/
[6]: https://python.langchain.com/docs/concepts/embedding_models/
[7]: https://python.langchain.com/docs/concepts/tools/
[8]: https://python.langchain.com/docs/concepts/retrieval/
[9]: https://docs.langchain.com/langsmith/manage-prompts-programmatically#pull-a-prompt
[10]: https://docs.langchain.com/oss/python/integrations/providers/all_providers
{{% /tab %}}

{{% tab "Node.js" %}}
La [integración de LangChain][1] proporciona rastreo automático para las llamadas a LLM, modelos de chat, cadenas, embeddings, herramientas y almacenes de vectores del [SDK de LangChain para Node.js][2].

**Nombre del paquete:** `langchain`, `@langchain/openai`, `@langchain/anthropic` y [otros paquetes de socios de LangChain][7]\
**Nombre de la integración:** `langchain`

### Métodos rastreados {#traced-methods-12}

La integración de LangChain instrumenta los siguientes métodos:

- [LLMs][3]:
  - `llm.invoke()`
- [Modelos de chat][4]
  - `chat_model.invoke()`
- [Cadenas][5]
  - `chain.invoke()`
  - `chain.batch()`
- [Embeddings][6]
  - `embeddings.embedQuery()`
  - `embeddings.embedDocuments()`
- Herramientas (requieren `dd-trace>=5.59.0`):
  - `tool.invoke()`
- Almacenes de vectores (requieren `dd-trace>=5.59.0`):
  - `vectorStore.similaritySearch()`
  - `vectorStore.similaritySearchWithScore()`

[1]: /es/integrations/langchain/
[2]: https://js.langchain.com/docs/introduction/
[3]: https://js.langchain.com/docs/integrations/llms/
[4]: https://js.langchain.com/docs/concepts/chat_models
[5]: https://js.langchain.com/docs/how_to/sequence/
[6]: https://js.langchain.com/docs/integrations/text_embedding/
[7]: https://docs.langchain.com/oss/javascript/integrations/providers/all_providers
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="LangGraph" level="h3" expanded=false id="langgraph" %}}
{{< tabs >}}
{{% tab "Python" %}}
La integración de LangGraph rastrea automáticamente las invocaciones de `Pregel/CompiledGraph` y `RunnableSeq (node)` realizadas a través del [SDK de LangGraph para Python][1].

**Nombre del paquete:** `langgraph`\
**Nombre de la integración:** `langgraph`

### Métodos rastreados {#traced-methods-13}

La integración de LangGraph instrumenta versiones síncronas y asíncronas de los siguientes métodos:

- [CompiledGraph.invoke(), Pregel.invoke(), CompiledGraph.stream(), Pregel.stream()][2]
- [RunnableSeq.invoke()][3]

[1]: https://langchain-ai.github.io/langgraph/concepts/sdk/
[2]: https://blog.langchain.dev/langgraph/#compile
[3]: https://blog.langchain.dev/langgraph/#nodes
{{% /tab %}}

{{% tab "Node.js" %}}
La integración de LangGraph rastrea automáticamente la ejecución de grafos a través del [SDK de LangGraph para JavaScript][1].

**Nombre del paquete:** `@langchain/langgraph`\
**Nombre de la integración:** `langgraph`

### Métodos rastreados {#traced-methods-14}

La integración instrumenta `Pregel.stream()`, que también captura llamadas a grafos compilados:

- `graph.invoke()`
- `graph.stream()`

La integración crea un tramo de flujo de trabajo para el grafo. La [integración de LangChain](#langchain) registra tramos secundarios de flujo de trabajo para los nodos del grafo.

[1]: https://docs.langchain.com/oss/javascript/langgraph/overview
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="LiteLLM" level="h3" expanded=false id="litellm" %}}
{{< tabs >}}
{{% tab "Python" %}}
La [integración de LiteLLM][1] proporciona rastreo automático para el [SDK de LiteLLM para Python][2] y los [métodos del enrutador del servidor proxy][3].

**Nombre del paquete:** `litellm`\
**Nombre de la integración:** `litellm`

### Métodos rastreados {#traced-methods-15}

La integración de LiteLLM instrumenta los siguientes métodos:

- [Chat Completions][4] (incluidas las llamadas en streaming):
  - `litellm.completion`
  - `litellm.acompletion`
- [Completions][5] (incluidas las llamadas en streaming):
  - `litellm.text_completion`
  - `litellm.atext_completion`
- Router Chat Completions (incluidas las llamadas en streaming):
  - `router.Router.completion`
  - `router.Router.acompletion`
- Router Completions (incluidas las llamadas en streaming):
  - `router.Router.text_completion`
  - `router.Router.atext_completion`

[1]: /es/integrations/litellm
[2]: https://docs.litellm.ai/docs/#litellm-python-sdk
[3]: https://docs.litellm.ai/docs/routing
[4]: https://docs.litellm.ai/docs/completion
[5]: https://docs.litellm.ai/docs/text_completion
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="MCP" level="h3" expanded=false id="mcp" %}}
{{< tabs >}}
{{% tab "Python" %}}
La integración de Model Context Protocol (MCP) instrumenta las llamadas a herramientas de cliente y servidor en el SDK de [MCP][1].

**Nombre del paquete:** `mcp`\
**Nombre de la integración:** `mcp`

### Métodos rastreados {#traced-methods-16}

La integración de MCP instrumenta tanto clientes como servidores de MCP.

#### Clientes de MCP {#mcp-clients}

La instrumentación del lado del cliente de MCP registra las llamadas a herramientas del cliente.

- [Llamadas a herramientas del cliente][2]:
  - `mcp.client.session.ClientSession.call_tool`

#### Servidores de MCP {#mcp-servers}

La integración del lado del servidor de MCP instrumenta los métodos [`initialize`][3] y [`tools/call`][4] de MCP. Las llamadas [`tools/list`][5] se interceptan opcionalmente cuando la captura de intención está habilitada.

Las siguientes etiquetas se registran en los tramos del servidor:
- `mcp_method`: El método MCP llamado.
- `mcp_session_id`: El [ID de sesión][6] de MCP, registrado cuando está disponible en la solicitud.
- `client_name`: El nombre del cliente tal como se proporciona a `initialize`.
- `client_version`: La versión del cliente tal como se proporciona a `initialize`.

- Métodos del servidor instrumentados:
  - `mcp.server.shared.session.RequestResponder.__enter__`
  - `mcp.server.shared.session.RequestResponder.__exit__`
  - `mcp.server.shared.session.RequestResponder.respond`

[1]: https://modelcontextprotocol.io/docs/getting-started/intro
[2]: https://github.com/modelcontextprotocol/python-sdk?tab=readme-ov-file#writing-mcp-clients
[3]: https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle#initialization
[4]: https://modelcontextprotocol.io/specification/2025-11-25/server/tools#calling-tools
[5]: https://modelcontextprotocol.io/specification/2025-11-25/server/tools#listing-tools
[6]: https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#session-management
{{% /tab %}}

{{% tab "Node.js" %}}
La integración de Model Context Protocol (MCP) instrumenta las llamadas a herramientas del cliente en el [SDK de MCP para JavaScript][1].

**Nombre del paquete:** `@modelcontextprotocol/sdk`\
**Nombre de la integración:** `modelcontextprotocol-sdk`

### Métodos rastreados {#traced-methods-17}

La integración de MCP instrumenta los siguientes métodos:

- [Llamadas a herramientas del cliente][2]:
  - `Client.callTool()`
  - `Client.listTools()`

[1]: https://github.com/modelcontextprotocol/typescript-sdk
[2]: https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/client.md#tools
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="MistralAI" level="h3" expanded=false id="mistralai" %}}
{{< tabs >}}
{{% tab "Python" %}}
La integración de MistralAI proporciona rastreo automático de las llamadas de completado de chat y generación de embeddings del [SDK de Python de MistralAI][1].

**Nombre del paquete:** `mistralai`\
**Nombre de la integración:** `mistralai`

### Métodos rastreados {#traced-methods-18}

La integración de MistralAI instrumenta los siguientes métodos:

- [Chat completions][2]:
  - `Chat.complete()`, `Chat.complete_async()`
- [Completados de chat en streaming][2]:
  - `Chat.stream()`, `Chat.stream_async()`
- [Embeddings][3]:
  - `Embeddings.create()`, `Embeddings.create_async()`

[1]: https://docs.mistral.ai/getting-started/clients
[2]: https://docs.mistral.ai/api/#tag/chat/operation/chat_completion_v1_chat_completions_post
[3]: https://docs.mistral.ai/api/#tag/embeddings/operation/embeddings_v1_embeddings_post
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="OpenAI, Azure OpenAI" level="h3" expanded=false id="openai" %}}
{{< tabs >}}
{{% tab "Python" %}}
La [integración de OpenAI][1] proporciona rastreo automático de los puntos de conexión de completado y completado de chat del [SDK de Python de OpenAI][2] para OpenAI y Azure OpenAI.

**Nombre del paquete:** `openai`\
**Nombre de la integración:** `openai`

### Métodos rastreados {#traced-methods-19}

La integración de OpenAI instrumenta los siguientes métodos, incluidas las llamadas en streaming:

- [Completados][3]:
   - `OpenAI().completions.create()`, `AzureOpenAI().completions.create()`
   - `AsyncOpenAI().completions.create()`, `AsyncAzureOpenAI().completions.create()`
- [Completados de chat][4]:
   - `OpenAI().chat.completions.create()`, `AzureOpenAI().chat.completions.create()`
   - `AsyncOpenAI().chat.completions.create()`, `AsyncAzureOpenAI().chat.completions.create()`
- [Respuestas][5]:
   - `OpenAI().responses.create()`
   - `AsyncOpenAI().responses.create()`
   - `OpenAI().responses.parse()` (a partir de `ddtrace==3.17.0`)
   - `AsyncOpenAI().responses.parse()` (a partir de `ddtrace==3.17.0`)
-  [Llamadas realizadas a DeepSeek a través del SDK de Python de OpenAI][6] (a partir de `ddtrace==3.1.0`)

[1]: /es/integrations/openai/
[2]: https://platform.openai.com/docs/api-reference/introduction
[3]: https://platform.openai.com/docs/api-reference/completions
[4]: https://platform.openai.com/docs/api-reference/chat
[5]: https://platform.openai.com/docs/api-reference/responses
[6]: https://api-docs.deepseek.com/

{{% /tab %}}

{{% tab "Node.js" %}}
La [integración de OpenAI][1] proporciona rastreo automático de los endpoints de completado, completado de chat, incrustaciones y Responses del [SDK de Node.js de OpenAI][2] para OpenAI y [Azure OpenAI][3].

**Nombre del paquete:** `openai`\
**Nombre de la integración:** `openai`

### Métodos rastreados {#traced-methods-20}

La integración de OpenAI instrumenta los siguientes métodos, incluidas las llamadas en streaming:

- [Completions][4]:
  - `openai.completions.create()` y `azureopenai.completions.create()`
- [Chat completions][5]:
  - `openai.chat.completions.create()` y `azureopenai.chat.completions.create()`
- [Incrustaciones][6]:
  - `openai.embeddings.create()` y `azureopenai.embeddings.create()`
- [Llamadas realizadas a DeepSeek a través del SDK de Node.js de OpenAI][7] (a partir de `dd-trace@5.42.0`)
- [Responses][8]
  - `openai.responses.create()` (a partir de `dd-trace@5.76.0`)

La integración también rastrea las llamadas `openai.decisions.create()`. El rastreo de decisiones requiere `openai>=7.30.0`, además de `dd-trace>=5.133.0` en v5 o `>=6.22.0` en v6.

[1]: /es/integrations/openai/
[2]: https://platform.openai.com/docs/api-reference/introduction
[3]: https://www.npmjs.com/package/openai#microsoft-azure-openai
[4]: https://platform.openai.com/docs/api-reference/completions
[5]: https://platform.openai.com/docs/api-reference/chat
[6]: https://platform.openai.com/docs/api-reference/embeddings
[7]: https://api-docs.deepseek.com/
[8]: https://platform.openai.com/docs/api-reference/responses

{{% /tab %}}

{{% tab "Java" %}}
La [integración de OpenAI][1] proporciona rastreo automático de los endpoints de completado, completado de chat, incrustaciones y Responses del [SDK de Java de OpenAI][2] para OpenAI y Azure OpenAI.

### Métodos rastreados {#traced-methods-21}

La integración de OpenAI instrumenta los siguientes métodos en `OpenAIClient`, incluidas las llamadas en streaming:

- [Completions][3]:
  - `openAiClient.completions().create()`
  - `openAiClient.completions().createStreaming()`
  - `openAiClient.async().completions().create()`
  - `openAiClient.async().completions().createStreaming()`
- [Chat completions][4]:
  - `openAiClient.chat().completions().create()`
  - `openAiClient.chat().completions().createStreaming()`
  - `openAiClient.async().chat().completions().create()`
  - `openAiClient.async().chat().completions().createStreaming()`
- [Incrustaciones][5]:
  - `openAiClient.embeddings().create()`
  - `openAiClient.async().embeddings().create()`
- [Responses][6]:
  - `openAiClient.responses().create()`
  - `openAiClient.responses().createStreaming()`
  - `openAiClient.async().responses().create()`
  - `openAiClient.async().responses().createStreaming()`

El proveedor (OpenAI frente a Azure OpenAI) se detecta automáticamente según la `baseUrl` configurada en `ClientOptions`. Todos los métodos admiten variantes de bloqueo y asíncronas (basadas en CompletableFuture).

[1]: /es/integrations/openai/
[2]: https://platform.openai.com/docs/api-reference/introduction
[3]: https://platform.openai.com/docs/api-reference/completions
[4]: https://platform.openai.com/docs/api-reference/chat
[5]: https://platform.openai.com/docs/api-reference/embeddings
[6]: https://platform.openai.com/docs/api-reference/responses

{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="OpenAI Agents" level="h3" expanded=false id="openai-agents" %}}
{{< tabs >}}
{{% tab "Python" %}}
La integración de OpenAI Agents convierte el [rastreo integrado][1] del [OpenAI Agents SDK][2] en
el formato de Agent Observability y lo envía al producto Agent Observability añadiendo un procesador de trazas de Datadog.

**Nombre del paquete:** `openai-agents`\
**Nombre de la integración:** `openai_agents`

Se admiten las siguientes operaciones:
- [`traces`][3]
- [`agent`][4]
- [`generation`][5] usando la integración de [OpenAI](#openai) de Datadog
- [`response`][6]
- [`guardrail`][7]
- [`handoff`][8]
- [`function`][9]
- [`custom`][10]

[1]: https://openai.github.io/openai-agents-python/tracing/
[2]: https://openai.github.io/openai-agents-python/
[3]: https://openai.github.io/openai-agents-python/ref/tracing/traces/
[4]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.agent_span
[5]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.generation_span
[6]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.response_span
[7]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.guardrail_span
[8]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.handoff_span
[9]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.function_span
[10]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.custom_span
{{% /tab %}}

{{% tab "Node.js" %}}
La integración de OpenAI Agents añade un procesador de trazas de Datadog al [OpenAI Agents SDK for JavaScript][1]. Convierte las trazas y los spans integrados del SDK en trazas de Agent Observability.

**Nombre del paquete:** `@openai/agents`\
**Nombre de la integración:** `openai-agents`

La integración admite las siguientes operaciones, incluidas las ejecuciones de Agent en streaming:

- Trazas (flujos de trabajo)
- Ejecuciones de Agent
- Generaciones y respuestas de LLM
- Barreras de protección
- Transferencias
- Herramientas de función
- Rangos personalizados

Mantenga habilitado el [rastreo integrado][1] del SDK para que el procesador de trazas de Datadog reciba estas operaciones.

[1]: https://openai.github.io/openai-agents-js/guides/tracing/
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Pydantic AI" level="h3" expanded=false id="pydantic-ai" %}}
{{< tabs >}}
{{% tab "Python" %}}
La integración de Pydantic AI instrumenta las invocaciones de Agent y las llamadas a herramientas realizadas mediante el framework de Agent [Pydantic AI][1].

**Nombre del paquete:** `pydantic-ai`\
**Nombre de la integración:** `pydantic_ai`

### Métodos rastreados {#traced-methods-22}

La integración de Pydantic AI instrumenta los siguientes métodos:

- [Invocaciones de Agent][2] (incluidas las herramientas o los conjuntos de herramientas asociados con el Agent):
  - `agent.Agent.iter` (también rastrea `agent.Agent.run` y `agent.Agent.run_sync`)
  - `agent.Agent.run_stream`

[1]: https://ai.pydantic.dev/
[2]: https://ai.pydantic.dev/agents/
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Strands Agents" level="h3" expanded=false id="strands-agents" %}}
{{< tabs >}}
{{% tab "Python" %}}
A partir de [v1.11.0][1], [Strands Agents][2] emite de forma nativa spans compatibles con las [convenciones semánticas de OpenTelemetry GenAI v1.37][3], que Agent Observability ingiere automáticamente sin necesidad del SDK de Datadog.

Para obtener instrucciones de configuración y un ejemplo completo, consulte [Instrumentación de OpenTelemetry — Uso de Strands Agents][4].

[1]: https://github.com/strands-agents/sdk-python/releases/tag/v1.11.0
[2]: https://strandsagents.com
[3]: https://opentelemetry.io/docs/specs/semconv/gen-ai/
[4]: /es/llm_observability/instrument/otel_instrumentation#using-strands-agents
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Vercel AI SDK" level="h3" expanded=false id="vercel-ai-sdk" %}}
{{< tabs >}}
{{% tab "Node.js" %}}
La integración del [Vercel AI SDK][1] rastrea automáticamente la generación de texto y objetos, las incrustaciones y las llamadas a herramientas al interceptar los spans de OpenTelemetry creados por el núcleo subyacente del [Vercel AI SDK][2] y convertirlos en spans de Agent Observability.

**Nombre del paquete:** `ai`\
**Nombre de la integración:** `ai`

### Métodos rastreados {#traced-methods-23}
- [Generación de texto][3]:
  - `generateText`
  - `streamText`
- [Generación de objetos][4]:
  - `generateObject`
  - `streamObject`
- [Incrustación][5]:
  - `embed`
  - `embedMany`
- [Llamada a herramientas][6]:
  - `tool.execute`

### Telemetría del Vercel AI Core SDK {#vercel-ai-core-sdk-telemetry}

Esta integración aplica automáticamente parches al rastreador que se pasa a cada uno de los métodos rastreados en la [opción `experimental_telemetry`][7]. Si no se pasa ninguna configuración `experimental_telemetry`, la integración la habilita para seguir enviando spans de Agent Observability.

```javascript
require('dd-trace').init({
  llmobs: {
    mlApp: 'my-ml-app',
  }
});

const { generateText } = require('ai');
const { openai } = require('@ai-sdk/openai');

async function main () {
  let result = await generateText({
    model: openai('gpt-4o'),
    ...
    experimental_telemetry: {
      isEnabled: true,
      tracer: someTracerProvider.getTracer('ai'), // this tracer will be patched to format and send created spans to Agent Observability
    }
  });

  result = await generateText({
    model: openai('gpt-4o'),
    ...
  }); // since no tracer is passed in, the integration will enable it to still send Agent Observability spans
}
```

**Nota**: Si `experimental_telemetry.isEnabled` se establece en `false`, la integración no habilita esta configuración ni envía spans a Agent Observability.

[1]: /es/integrations/vercel-ai-sdk
[2]: https://ai-sdk.dev/docs/introduction
[3]: https://ai-sdk.dev/docs/ai-sdk-core/generating-text
[4]: https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data
[5]: https://ai-sdk.dev/docs/ai-sdk-core/embeddings
[6]: https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling
[7]: https://ai-sdk.dev/docs/ai-sdk-core/telemetry
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Vertex AI" level="h3" expanded=false id="vertex-ai" %}}
{{< tabs >}}
{{% tab "Python" %}}
La [integración de Vertex AI][1] rastrea automáticamente las llamadas de generación de contenido y mensajes de chat realizadas a través del [SDK de Python de Vertex AI de Google][2].

**Nombre del paquete:** `vertexai`\
**Nombre de la integración:** `vertexai`

### Métodos rastreados {#traced-methods-24}

La integración de Vertex AI instrumenta los siguientes métodos:

- [Generación de contenido][3] (incluidas las llamadas en streaming):
  - `model.generate_content()`
  - `model.generate_content_async()`

- [Mensajes de chat][4] (incluidas las llamadas en streaming):
  - `chat.send_message()`
  - `chat.send_message_async()`

[1]: /es/integrations/google-cloud-vertex-ai/
[2]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/python/latest
[3]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/python/latest/summary_method#vertexai_preview_generative_models_GenerativeModel_generate_content_summary
[4]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/python/latest/summary_method#vertexai_generative_models_ChatSession_send_message_summary
{{% /tab %}}

{{% tab "Node.js" %}}
La [integración de Vertex AI][1] rastrea automáticamente las llamadas de generación de contenido y mensajes de chat realizadas a través del [SDK de Node.js de Vertex AI de Google][2].

**Nombre del paquete:** `@google-cloud/vertexai`\
**Nombre de la integración:** `google-cloud-vertexai`

### Métodos rastreados {#traced-methods-25}

La integración de Vertex AI instrumenta los siguientes métodos:

- [Generación de contenido][3]:
  - `model.generateContent()`
  - `model.generateContentStream()`
- [Mensajes de chat][4]:
  - `chat.sendMessage()`
  - `chat.sendMessageStream()`

[1]: /es/integrations/google-cloud-vertex-ai/
[2]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/nodejs/latest
[3]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/nodejs/latest#send-text-prompt-requests
[4]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/nodejs/latest#send-multiturn-chat-requests
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="vLLM" level="h3" expanded=false id="vllm" %}}
{{< tabs >}}
{{% tab "Python" %}}
La integración de vLLM rastrea automáticamente el procesamiento de solicitudes y la generación de tokens en el motor de inferencia [vLLM][1]. Captura el nombre del modelo, los tokens de entrada y salida, y las métricas de latencia (tiempo hasta el primer token, tiempo de cola, tiempo de prellenado, tiempo de decodificación y tiempo de inferencia).

**Nombre del paquete:** `vllm`\
**Nombre de la integración:** `vllm`

### Métodos rastreados {#traced-methods-26}

La integración de vLLM instrumenta los siguientes métodos tanto en `LLMEngine` (offline) como en `AsyncLLM` (online):

- Procesamiento de entrada:
  - `Processor.process_inputs`
- Procesamiento de salida:
  - `OutputProcessor.process_outputs`

[1]: https://docs.vllm.ai/
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

## Habilitar o deshabilitar integraciones de LLM {#enable-or-disable-llm-integrations}

Todas las integraciones están **habilitadas de forma predeterminada**.

### Deshabilitar todas las integraciones de LLM {#disable-all-llm-integrations}

{{< tabs >}}
{{% tab "Python" %}}
Utilice la [configuración del SDK en el código][1] y especifique `integrations_enabled=False`.

**Ejemplo**: configuración del SDK en el código que deshabilita todas las integraciones de LLM

```python
from ddtrace.llmobs import LLMObs

LLMObs.enable(
  ml_app="<YOUR_ML_APP_NAME>",
  api_key="<YOUR_DATADOG_API_KEY>",
  integrations_enabled=False
)
```

[1]: /es/llm_observability/instrument/sdk?tab=python#in-code-setup
{{% /tab %}}

{{% tab "Node.js" %}}
Utilice la [configuración del SDK en el código][1] y especifique `plugins: false`.

**Ejemplo**: configuración del SDK en el código que deshabilita todas las integraciones de LLM

```javascript
const tracer = require('dd-trace').init({
  llmobs: { ... },
  plugins: false
});
const { llmobs } = tracer;
```

[1]: /es/llm_observability/instrument/sdk?tab=nodejs#in-code-setup
{{% /tab %}}
{{< /tabs >}}

### Habilitar solo integraciones de LLM específicas {#only-enable-specific-llm-integrations}

{{< tabs >}}
{{% tab "Python" %}}
1. Use la [configuración del SDK en el código][1] y deshabilite todas las integraciones con `integrations_enabled=False`.
2. Habilite manualmente integraciones seleccionadas con `ddtrace.patch()`.

**Ejemplo**: configuración del SDK en el código que solo habilita la integración de LangChain

```python
from ddtrace import patch
from ddtrace.llmobs import LLMObs

LLMObs.enable(
  ml_app="<YOUR_ML_APP_NAME>",
  api_key="<YOUR_DATADOG_API_KEY>",
  integrations_enabled=False
)

patch(langchain=True)
```

[1]: /es/llm_observability/instrument/sdk?tab=python#in-code-setup
{{% /tab %}}

{{% tab "Node.js" %}}
1. Use la [configuración del SDK en el código][1] y deshabilite todas las integraciones con `plugins: false`.
2. Habilite manualmente integraciones seleccionadas con `use()`.

**Ejemplo**: configuración del SDK en el código que solo habilita la integración de LangChain

```javascript
const tracer = require('dd-trace').init({
  llmobs: { ... },
  plugins: false
});
const { llmobs } = tracer;
tracer.use('langchain', true);
```

[1]: /es/llm_observability/instrument/sdk?tab=nodejs#in-code-setup
{{% /tab %}}
{{< /tabs >}}

Para un control más específico sobre el parcheo de bibliotecas y la integración que inicia el tramo, puede establecer las siguientes variables de entorno:

{{< tabs >}}
{{% tab "Python" %}}

`DD_PATCH_MODULES`
: Una lista de módulos separados por comas para habilitar o deshabilitar el parcheo. Anula el comportamiento de parcheo predeterminado. Use el formato `module:true,module:false`. Disponible en la versión 2.17.4+.<br>
**Ejemplo**: `DD_PATCH_MODULES=openai:false,langchain:false`

{{% /tab %}}

{{% tab "Node.js" %}}

`DD_TRACE_DISABLED_INSTRUMENTATIONS`
: Una cadena de nombres de bibliotecas separados por comas que no se parchean cuando se inicializa el rastreador.<br>
**Ejemplo**: `DD_TRACE_DISABLED_INSTRUMENTATIONS=openai,http`

{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/llm_observability/instrument/sdk
[2]: /es/llm_observability/quickstart/
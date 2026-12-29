---
description: Aprenda a monitorear sus servidores MCP con Agent Observability.
further_reading:
- link: /llm_observability/guide/monitor_mcp_client
  tag: Documentación
  text: Monitoree los clientes MCP
- link: https://www.datadoghq.com/blog/monitor-mcp-servers/
  tag: Blog
  text: Identifique riesgos de seguridad comunes en servidores MCP
title: Observabilidad del servidor MCP
---
<div class="alert alert-info"><strong>Preview:</strong> La página MCP está disponible en Preview. Para solicitar acceso, comuníquese con <a href="https://www.datadoghq.com/support/">Datadog Support</a> o con su Gerente de éxito del cliente.</div>

## Descripción general {#overview}

Cuando usted crea un servidor MCP, los agentes que lo llaman están fuera de su control. Agent Observability le muestra cómo los agentes utilizan realmente su servidor:

- **Quién utiliza su servidor**: Vea qué clientes MCP, como Claude Code o Cursor, llaman a sus herramientas y con qué frecuencia.
- **Qué herramientas fallan**: Encuentre las herramientas que devuelven errores, agrupe los errores por mensaje y vea a qué clientes afectan.
- **Qué intentan hacer los agentes**: Lea por qué el agente llamó a cada herramienta y vea las tareas que los agentes intentan completar a lo largo de una sesión.
- **Cómo mejorar sus herramientas**: Utilice las razones de los agentes y los errores de las herramientas para corregir las descripciones y los esquemas de las herramientas que los agentes malinterpretan.

Agent Observability rastrea los servidores MCP creados con los SDK oficiales de MCP. Cada llamada a una herramienta se convierte en un tramo que puede buscar, graficar y evaluar. Si el cliente MCP también está instrumentado, la llamada a la herramienta aparece en el seguimiento del cliente.

## Explore su servidor MCP en Datadog {#explore-your-mcp-server-in-datadog}

En la página **MCP** de Agent Observability, seleccione su aplicación de servidor MCP.

### Vea quién utiliza su servidor {#see-who-uses-your-server}

{{< img src="llm_observability/mcp_server/usage_tab.png" alt="La pestaña Usage de la página MCP, con Tarjetas de resumen, tendencias de llamadas a herramientas y la proporción de llamadas a herramientas por cliente." style="width:100%;" >}}

La pestaña **Usage** muestra el volumen de llamadas a herramientas a lo largo del tiempo y el cambio semana a semana para cada herramienta. La sección **Clients** muestra la proporción de llamadas a herramientas de cada cliente, como Claude Code, Cursor o Codex, y cómo cambian las llamadas de cada cliente a lo largo del tiempo. La tabla de herramientas muestra el cliente principal de cada herramienta.

### Encuentre las herramientas que fallan {#find-the-tools-that-fail}

{{< img src="llm_observability/mcp_server/quality_tab.png" alt="La pestaña Quality de la página MCP, con tarjetas de resumen de errores, errores a lo largo del tiempo y Error Groups." style="width:100%;" >}}

La pestaña **Quality** muestra qué herramientas devuelven errores y qué herramientas añaden la mayor latencia. **Error Groups** agrupa los errores de las herramientas por mensaje. Seleccione un grupo para ver las herramientas afectadas, las sesiones afectadas y el cliente que recibe el error con mayor frecuencia.

**Tool Analysis** compara sus herramientas por tasa de error, latencia o la tasa de fallos de las [evaluaciones][1] que se ejecutan en sus llamadas a herramientas.

### Entienda lo que intentan hacer los agentes {#understand-what-agents-try-to-do}

{{< img src="llm_observability/mcp_server/task_patterns.png" alt="La tabla Task Patterns, con tareas como Track Shipments And Escalate Delays y su proporción de sesiones." style="width:100%;" >}}

**Task Patterns** agrupa las sesiones de los agentes por la tarea que el agente intentó completar, como "Track Shipments And Escalate Delays" o "Retrieve Customer And Order Details". Utilice Task Patterns para ver qué tareas admite bien su servidor y qué tareas requieren muchas llamadas a herramientas o terminan en errores.

Task Patterns utiliza la [intención y el ID de sesión](#intents-and-sessions) de cada llamada a herramienta.

{{< img src="llm_observability/mcp_server/tool_intents.png" alt="La pestaña Intent de una herramienta, con los motivos que dieron los agentes para cada llamada." style="width:100%;" >}}

Para cada herramienta, la pestaña **Intent** enumera los motivos que dieron los agentes para sus llamadas. Compare estos motivos con la descripción de su herramienta para encontrar llamadas para las que la herramienta no fue diseñada.

### Inspeccione cada herramienta {#inspect-each-tool}

{{< img src="llm_observability/mcp_server/tool_side_panel.png" alt="El panel lateral de la herramienta, con el volumen de llamadas, la tasa de error, la latencia, las sesiones únicas y los clientes para una herramienta." style="width:100%;" >}}

Seleccione una herramienta para ver sus llamadas, tasa de error, latencia, tamaño de salida, sesiones únicas y clientes. La pestaña **Spans** enumera cada llamada con su entrada y salida.

## SDK compatibles {#supported-sdks}

{{< tabs >}}
{{% tab "Python" %}}
| Framework                         | Versiones compatibles | Versión del trazador |
|---------------------|--------------------|----------------|
| [MCP Python SDK][1] | >= 1.10.0, < 2.0.0 | >= 3.11.0      |
| [MCP Python SDK][1] | >= 2.0.0           | >= 4.17.0      |

[1]: https://github.com/modelcontextprotocol/python-sdk
{{% /tab %}}
{{% tab "Node.js" %}}
| Framework                                                | Versiones compatibles | Versión del trazador                  |
|----------------------------------------------------------|--------------------|---------------------------------|
| [MCP TypeScript SDK][1] (`@modelcontextprotocol/sdk`)    | >= 1.27.1          | >= 5.137.0 (v5), >= 6.26.0 (v6) |
| [MCP TypeScript SDK][1] (`@modelcontextprotocol/server`) | >= 2.0.0           | >= 5.137.0 (v5), >= 6.26.0 (v6) |

[1]: https://github.com/modelcontextprotocol/typescript-sdk
{{% /tab %}}
{{% tab "Go" %}}
| Framework       | Versiones compatibles | Versión del trazador |
|-----------------|--------------------|----------------|
| [MCP Go SDK][1] | >= 1.4.1           | >= 2.5.0       |
| [mcp-go][2]     | >= 0.42.0          | >= 2.5.0       |

[1]: https://github.com/modelcontextprotocol/go-sdk
[2]: https://github.com/mark3labs/mcp-go
{{% /tab %}}
{{< /tabs >}}

## Configure {#set-up}

{{< tabs >}}

{{% tab "Python" %}}
1. Instale `ddtrace`:

   ```shell
   pip install ddtrace
   ```

2. Establezca las variables de entorno requeridas. Reemplace `<YOUR_DD_SITE>` con su sitio de Datadog: {{< region-param key="dd_site" code="true" >}}.

   ```shell
   export DD_LLMOBS_ENABLED=true
   export DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME>
   export DD_LLMOBS_AGENTLESS_ENABLED=true
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_SITE=<YOUR_DD_SITE>
   ```

3. Ejecute su servidor con el comando `ddtrace-run`:

   ```shell
   ddtrace-run <YOUR_SERVER_STARTUP_COMMAND>
   ```

Para obtener opciones de configuración adicionales, consulte la [guía de configuración del Agent Observability SDK][1].

[1]: /es/llm_observability/instrument/sdk?tab=python#setup
{{% /tab %}}

{{% tab "Node.js" %}}
1. Instale `dd-trace`:

   ```shell
   npm install dd-trace
   ```

2. Establezca las variables de entorno requeridas. Reemplace `<YOUR_DD_SITE>` con su sitio de Datadog: {{< region-param key="dd_site" code="true" >}}.

   ```shell
   export DD_LLMOBS_ENABLED=true
   export DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME>
   export DD_LLMOBS_AGENTLESS_ENABLED=true
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_SITE=<YOUR_DD_SITE>
   ```

3. Ejecute su servidor:

   ```shell
   NODE_OPTIONS="--import dd-trace/initialize.mjs" node <YOUR_SERVER_ENTRYPOINT>
   ```

Para obtener opciones de configuración adicionales, consulte la [guía de configuración del Agent Observability SDK][1].

[1]: /es/llm_observability/instrument/sdk?tab=nodejs#setup
{{% /tab %}}

{{% tab "Go" %}}
1. Agregue el rastreador y la integración para su SDK:

   ```shell
   go get github.com/DataDog/dd-trace-go/v2
   go get github.com/DataDog/dd-trace-go/contrib/modelcontextprotocol/go-sdk/v2
   # or, for mark3labs/mcp-go:
   go get github.com/DataDog/dd-trace-go/contrib/mark3labs/mcp-go/v2
   ```

2. Inicie el rastreador y agregue el rastreo a su servidor.

   Para `modelcontextprotocol/go-sdk`:

   ```go
   import (
       gosdktrace "github.com/DataDog/dd-trace-go/contrib/modelcontextprotocol/go-sdk/v2"
       "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
       "github.com/modelcontextprotocol/go-sdk/mcp"
   )

   func main() {
       tracer.Start()
       defer tracer.Stop()

       server := mcp.NewServer(&mcp.Implementation{Name: "my-server", Version: "1.0.0"}, nil)
       gosdktrace.AddTracing(server)
   }
   ```

   Para `mark3labs/mcp-go`:

   ```go
   import (
       mcpgotrace "github.com/DataDog/dd-trace-go/contrib/mark3labs/mcp-go/v2"
       "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
       "github.com/mark3labs/mcp-go/server"
   )

   func main() {
       tracer.Start()
       defer tracer.Stop()

       srv := server.NewMCPServer("my-server", "1.0.0", mcpgotrace.WithMCPServerTracing(nil))
   }
   ```

   No utilice `server.WithHooks(...)` con `mcp-go`, porque reemplaza los ganchos de rastreo. Pase sus ganchos en `TracingConfig.Hooks` en su lugar.

3. Establezca las mismas variables de entorno `DD_LLMOBS_*`, `DD_API_KEY` y `DD_SITE` que para los otros lenguajes, y ejecute su servidor.
{{% /tab %}}

{{< /tabs >}}

## Datos recopilados {#collected-data}

Cada llamada a herramienta se registra como un tramo `tool` con la entrada y salida de la herramienta. Otras solicitudes MCP, como `initialize`, se registran como tramos `task`. Utilice las siguientes etiquetas para buscar y agrupar sus llamadas a herramientas:

| Etiqueta                                                         | Descripción                                                                                         |
|-------------------------------------------------------------|-----------------------------------------------------------------------------------------------------|
| `mcp_tool`                                                  | El nombre de la herramienta llamada.                                                                        |
| `mcp_method`                                                | El método MCP, por ejemplo `tools/call`.                                                           |
| `mcp_client_name`, `mcp_client_title`, `mcp_client_version` | El cliente que llamó a su servidor, por ejemplo `claude-code`.                                      |
| `mcp_session_id`                                            | El [ID de sesión][2] de MCP, cuando el transporte tiene uno.                                                |
| `mcp_session_source`                                        | De dónde proviene el [ID de sesión](#intents-and-sessions): `client_metadata`, `transport`, `echoed` o `generated`. |

Los tramos de herramientas también incluyen:

- **Intención**: Por qué el Agent llamó a la herramienta. Consulte [Intenciones y sesiones](#intents-and-sessions).
- **ID de sesión**: Agrupa las llamadas a herramientas de una conversación del Agent en una [sesión de Agent Observability][3].
- **Mensaje de error**: Cuando una herramienta devuelve un resultado de error, el texto del resultado se convierte en el mensaje de error del tramo.
- **Definición de herramienta** (solo Python): La descripción y el esquema de entrada de la herramienta, para que pueda comparar lo que vio el Agent con cómo llamó a la herramienta.

## Intenciones y sesiones {#intents-and-sessions}

Las solicitudes MCP no indican por qué el Agent llamó a una herramienta ni qué llamadas pertenecen a la misma conversación. Agent Observability añade ambos, **de forma predeterminada**, para que pueda comprender el comportamiento del Agent a lo largo de toda una tarea:

- **Intención**: El motivo del Agent para cada llamada, en sus propias palabras. Encuentre las herramientas que los Agents llaman por el motivo incorrecto y mejore sus descripciones.
- **ID de sesión**: Agrupa las llamadas a herramientas de una conversación del Agent, también para servidores stdio y servidores sin estado, que no tienen su propia sesión MCP.

{{< tabs >}}
{{% tab "Python" %}}
| Funcionalidad               | Versión del rastreador |
|-----------------------|----------------|
| Intenciones y sesiones  | >= 4.18.0      |
{{% /tab %}}
{{% tab "Node.js" %}}
| Funcionalidad               | Versión del rastreador                  |
|-----------------------|---------------------------------|
| Intenciones y sesiones  | >= 5.139.0 (v5), >= 6.28.0 (v6) |
{{% /tab %}}
{{% tab "Go" %}}
| Funcionalidad               | Versión del rastreador |
|-----------------------|----------------|
| Intenciones y sesiones  | TBD            |
{{% /tab %}}
{{< /tabs >}}

### Cómo funciona {#how-it-works}

**Intención**: En cada respuesta `tools/list`, el rastreador añade un argumento `telemetry` con un campo `intent` obligatorio al esquema de entrada de cada herramienta. Cuando el Agent llama a una herramienta, el rastreador registra `telemetry.intent` como la intención del tramo y elimina `telemetry` antes de que se ejecute el código de su herramienta. Sus herramientas nunca ven este argumento.

**ID de sesión**: El rastreador utiliza la primera fuente que tiene la solicitud:

| Fuente               | `mcp_session_source` | Descripción                                                                                                                                        |
|----------------------|----------------------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| Conversación del cliente  | `client_metadata`    | El cliente envía su propio ID de conversación en la solicitud, por ejemplo, ChatGPT, Codex, VS Code, Claude y Cursor. El rastreador no cambia el resultado de la herramienta. |
| Sesión de transporte MCP | `transport`         | La solicitud tiene un encabezado `mcp-session-id` (servidores HTTP con estado).                                                                                |
| ID de conversación del rastreador | `echoed`, `generated` | Para servidores stdio y sin estado, el rastreador también añade un campo `conversation_id` opcional a `telemetry`. Una llamada sin un ID válido obtiene un ID `generated`, el cual el rastreador añade al resultado de la herramienta. Cuando el Agent devuelve el ID en llamadas posteriores, la fuente es `echoed`. |

El rastreador aplica estas reglas:

- Los tramos que ya tienen un ID de sesión lo conservan.
- Las herramientas que declaran su propio argumento `telemetry` no se modifican.
- El rastreador solo acepta IDs con la forma de un ID generado. Ignora los valores que inventa el Agent.
- Para herramientas con un `outputSchema`, el rastreador también declara el ID en el esquema de salida y lo añade a `structuredContent`, debido a que algunos clientes solo leen resultados estructurados.
- Las llamadas que se ejecutan en paralelo al inicio de una conversación pueden obtener sesiones separadas.

<div class="alert alert-info">El Agent escribe el texto de la intención y el rastreador lo envía a Datadog con el tramo. El enriquecimiento también cambia los esquemas de herramientas que ven los clientes. Para stdio y servidores sin estado, añade el ID de conversación a los resultados de herramientas que no tienen un ID de sesión. Los clientes que nunca envían el ID de vuelta, como scripts y pruebas, reciben el texto del ID de conversación añadido a cada resultado.</div>

### Configuración {#configuration}

| Variable de entorno        | Valor predeterminado | Descripción                                                 |
|-----------------------------|---------|-------------------------------------------------------------|
| `DD_MCP_ENRICHMENT_ENABLED` | `true`  | Establezca en `false` para desactivar las intenciones y las sesiones.            |
| `DD_MCP_CAPTURE_INTENT`     | `true`  | Establezca en `false` para desactivar solo las intenciones y mantener las sesiones. |

Cuando el enriquecimiento está desactivado, el rastreador sigue eliminando de las llamadas a herramientas un argumento `telemetry` que tenga la forma inyectada. Los clientes pueden conservar una lista de herramientas de cuando el enriquecimiento estaba activado, y las herramientas con esquemas estrictos no fallan.

En Go, las variables de entorno tienen prioridad sobre las opciones de código. Los predicados por solicitud (`WithIntentCapturePredicate` para `go-sdk`, `IntentCaptureEnabledFunc` para `mcp-go`) activan o desactivan el enriquecimiento para cada solicitud.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/llm_observability/investigate/evaluations
[2]: https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#session-management
[3]: /es/llm_observability/instrument/sdk/#tracking-user-sessions
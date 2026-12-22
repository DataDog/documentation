---
description: Conecte agentes de IA a sus datos de GPU Monitoring mediante el Datadog
  MCP Server.
further_reading:
- link: /mcp_server
  tag: Documentación
  text: Datadog MCP Server
- link: /mcp_server/setup
  tag: Documentación
  text: Configure el Datadog MCP Server
- link: /mcp_server/tools/#gpu-monitoring
  tag: Documentación
  text: Referencia de herramientas de GPU Monitoring
- link: /gpu_monitoring/inference
  tag: Documentación
  text: Haga un seguimiento de las cargas de trabajo de inferencia con GPU Monitoring
- link: /gpu_monitoring/setup
  tag: Documentación
  text: Configure el seguimiento de GPU
title: Herramientas MCP de GPU Monitoring
---
{{< callout url="#" btn_hidden="true" >}}
Las herramientas MCP de GPU Monitoring están en versión preliminar de acceso anticipado. Comuníquese con su gerente de éxito del cliente para obtener acceso.
{{< /callout >}}

## Descripción general {#overview}

El [Datadog MCP Server][1] permite que los agentes de IA accedan a sus datos de [GPU Monitoring][2] a través del Model Context Protocol (MCP). El conjunto de herramientas `gpu-monitoring` permite a los agentes listar despliegues autohospedados de inferencia de LLM, medir su rendimiento al atender solicitudes, inspeccionar su configuración, perfilar sus pasadas hacia adelante y clasificar y rastrear kernels de GPU. Utilice estas herramientas en clientes compatibles con MCP como Claude Code, Codex CLI, Cursor o Claude Desktop.

## Configuración {#setup}

Conecte un cliente compatible con MCP al Datadog MCP Server con el conjunto de herramientas `gpu-monitoring` habilitado.

<div class="alert alert-info">Para obtener instrucciones de configuración completas, incluidos otros clientes, consulte <a href="/mcp_server/setup/">Configurar el Datadog MCP Server</a>.</div>

### Requisitos previos {#prerequisites}

- Su organización tiene acceso a la versión preliminar de las herramientas MCP de GPU Monitoring.
- Su organización utiliza [GPU Monitoring][3].
- Su usuario de Datadog puede acceder al MCP Server y tiene los [permisos][4] `timeseries_query` y `apm_read`.
- Un cliente compatible con MCP (por ejemplo, Claude Code, Codex CLI, Cursor o Claude Desktop).

### Punto de conexión {#endpoint}

El punto de conexión del servidor MCP depende de su [sitio de Datadog][5]. Utilice el selector {{< ui >}}Datadog Site{{< /ui >}} para mostrar el punto de conexión de su sitio.

El conjunto de herramientas `gpu-monitoring` no está habilitado de forma predeterminada, por lo que debe nombrarlo en el parámetro de consulta `toolsets`. Agregue `?toolsets=core,gpu-monitoring` para mantener las herramientas principales de Datadog y añadir las herramientas de GPU Monitoring.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Punto de conexión para el sitio seleccionado ({{< region-param key="dd_site_name" >}}):
<pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,gpu-monitoring</code></pre>
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Este producto no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Si ya tiene configurado el Datadog MCP Server, agregue `gpu-monitoring` al parámetro `toolsets` en la URL del servidor existente en lugar de añadir un segundo servidor.

### Conectar {#connect}

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
**Claude Code** (línea de comandos):

<pre><code>claude mcp add --transport http datadog "{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,gpu-monitoring"</code></pre>

Luego inicie Claude Code, ejecute `/mcp` y complete el inicio de sesión de Datadog en su navegador.

**Codex CLI** (línea de comandos):

<pre><code>codex mcp add datadog --url "{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,gpu-monitoring"
codex mcp login datadog</code></pre>

**Cursor, Claude Desktop y otros clientes configurados mediante JSON**:

<pre><code>{
  "mcpServers": {
    "datadog": {
      "type": "http",
      "url": "{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,gpu-monitoring"
    }
  }
}
</code></pre>

Reinicie el cliente e inicie sesión en Datadog cuando se le solicite.
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Este producto no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

### Verifique la conexión {#verify-the-connection}

1. Confirme que las herramientas estén listadas:
   - En Claude Code, ejecute `/mcp`, seleccione el servidor `datadog` y vea sus herramientas.
   - En otros clientes, abra la lista de herramientas del servidor MCP.

   Las herramientas de GPU Monitoring comienzan con `gpu_monitoring_`. También puede preguntarle al agente: "Enumere las herramientas de Datadog cuyos nombres comienzan con gpu_monitoring".

2. Ejecute una llamada de prueba. Pregunte al agente:

   ```
   Use gpu_monitoring_list_inference_deployments to list my inference deployments from the last hour.
   ```

   Una lista de despliegues con rendimiento, latencia y un veredicto de estado significa que la conexión funciona. Una lista vacía también es un resultado exitoso. Significa que ningún despliegue autohospedado de vLLM, SGLang o Dynamo reportó datos en esa hora.

## Herramientas disponibles {#available-tools}

El conjunto de herramientas `gpu-monitoring` incluye las siguientes herramientas. Para conocer los permisos requeridos y ejemplos de prompts, consulte la [sección de Monitoreo de GPU de Datadog MCP Server Tools][6].

`gpu_monitoring_list_inference_deployments`
: Enumera los despliegues autohospedados de inferencia de LLM (vLLM, SGLang y NVIDIA Dynamo) con rendimiento, latencia, tasa de error, uso de caché KV y un veredicto de estado, de peor a mejor. Los proveedores de modelos alojados no están cubiertos.

`gpu_monitoring_get_inference_perf_summary`
: Mide el rendimiento al atender solicitudes de una carga de trabajo de inferencia durante un intervalo de tiempo: solicitudes, tiempo hasta el primer token y latencia entre tokens, rendimiento, aciertos de caché de prefijo, colas y uso de caché KV. Utiliza el contexto de `gpu_monitoring_list_inference_deployments`.

`gpu_monitoring_get_inference_configuration`
: Informa cómo están configurados los motores de un despliegue de inferencia (vLLM, SGLang): modelo, paralelismo, caché KV, procesamiento por lotes y programación, con la fuente de cada valor.

`gpu_monitoring_get_inference_forward_pass_profile`
: Muestra cómo un motor de inferencia emplea sus pasadas hacia adelante: la división entre decodificación y prellenado, cómo crece el tiempo de pasada con el tamaño del lote y los tokens programados, y si se ejecuta la decodificación especulativa.

`gpu_monitoring_find_inference_forward_pass_traces`
: Encuentra pasadas hacia adelante individuales de un motor de inferencia (vLLM, SGLang), filtradas por fase, tamaño de lote y tokens programados, de la más reciente a la más antigua o de la más lenta a la más rápida.

`gpu_monitoring_rank_gpu_kernels`
: Clasifica los kernels de GPU que ejecutó una carga de trabajo de entrenamiento o inferencia por tiempo total, a partir de los spans de kernel perfilados a nivel de kernel.

`gpu_monitoring_get_gpu_kernel_trend`
: Sigue un kernel de GPU de una carga de trabajo de entrenamiento o inferencia a lo largo del tiempo, a través de las trazas perfiladas a nivel de kernel. Utiliza un kernel de `gpu_monitoring_rank_gpu_kernels`.
## Solución de problemas {#troubleshooting}

| Problema | Causa probable |
|-------|--------------|
| No hay herramientas `gpu_monitoring_` listadas. | `gpu-monitoring` falta en el parámetro `toolsets` de la URL del servidor, o la versión preliminar no está habilitada para su organización. |
| Un error indica que la organización aún no está incorporada a GPU Monitoring. | GPU Monitoring no está configurado para su organización. Consulte [Configurar GPU Monitoring][3]. |
| Un error indica un permiso faltante. | Su usuario de Datadog carece de ese permiso. Pídale a su administrador de Datadog que se lo otorgue. |
| Ve avisos de inicio de sesión repetidos. | Vuelva a ejecutar el inicio de sesión: `/mcp` en Claude Code, o `codex mcp login datadog` en Codex CLI. |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/mcp_server/
[2]: /es/gpu_monitoring/
[3]: /es/gpu_monitoring/setup/
[4]: /es/account_management/rbac/permissions/
[5]: /es/getting_started/site/
[6]: /es/mcp_server/tools/#gpu-monitoring
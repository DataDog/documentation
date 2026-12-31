---
algolia:
  rank: 65
  tags:
  - mcp
  - mcp server
  - code execution
  - code-exec
description: Ejecute JavaScript creado por el agente contra las API de Datadog en
  una sola llamada de herramienta MCP para investigar problemas y modificar recursos
  compatibles.
further_reading:
- link: mcp_server
  tag: Documentación
  text: Datadog MCP Server
- link: mcp_server/setup
  tag: Documentación
  text: Configure el Datadog MCP Server
- link: mcp_server/tools
  tag: Documentación
  text: Herramientas del Datadog MCP Server
title: Ejecución de código con el Datadog MCP Server
---
## Descripción general {#overview}

La ejecución de código en el Datadog MCP Server permite que su agente de IA escriba y ejecute JavaScript contra las API de Datadog en una sola llamada de herramienta MCP, en lugar de una llamada de herramienta por solicitud de API. El código generado por el agente se ejecuta dentro de un sandbox administrado por Datadog. Los únicos datos enviados de vuelta al agente son el valor que devuelve el código. Esto mantiene las respuestas grandes de la API fuera del contexto del modelo.

Utilice la ejecución de código para investigaciones que abarquen múltiples productos de Datadog, o que requieran que el agente combine, filtre o resuma datos de varias llamadas. Un ejemplo es correlacionar registros de errores con la latencia de APM para el mismo servicio y ventana de tiempo.

Con `execute_code_write`, los agentes también pueden crear, actualizar o eliminar recursos de Datadog compatibles y actuar sobre los hallazgos en el mismo flujo de trabajo. Por ejemplo, un agente puede investigar un pico de errores, crear un caso y verificar los detalles del caso en un solo script.

## ¿Por qué usar la ejecución de código? {#why-use-code-execution}

Sin la ejecución de código, un agente al que se le instruye enriquecer los servicios que generan más errores con datos de latencia de APM necesita una llamada de herramienta separada para cada servicio. También necesita turnos adicionales para combinar los resultados. Cada una de esas llamadas y turnos consume espacio en la ventana de contexto.

Con la ejecución de código, el agente expresa la misma investigación como un solo script:

1. Consulte los registros de los servicios con la mayor cantidad de registros de error en una ventana de tiempo.
1. Para cada servicio devuelto, consulte los tramos para obtener datos de latencia.
1. Combine los dos conjuntos de resultados y devuelva un objeto compacto.

El Datadog MCP Server ejecuta el script y devuelve solo el resultado combinado. El agente completa la investigación en una llamada de herramienta en lugar de una llamada por servicio.

## Herramientas disponibles {#available-tools}

Los conjuntos de herramientas `core` y `code-exec` proporcionan:

| <span style="display:inline-block; min-width:20ch">Herramienta</span> | Descripción |
| --- | --- |
| [`execute_code`][1] | Ejecuta JavaScript con acceso a la API de solo lectura en el sandbox para investigaciones y análisis, y devuelve un resultado estructurado. |
| [`execute_code_write`][7] | Ejecuta JavaScript en el sandbox para crear, actualizar o eliminar recursos de Datadog compatibles, y devuelve un resultado estructurado. |
| [`search_datadog_sdk`][2] | Busca operaciones de SDK, tipos de solicitud y tipos de respuesta. |

Consulte las entradas vinculadas en la referencia de MCP Server Tools para obtener permisos y ejemplos de prompts.

El código generado es JavaScript basado en el [Datadog API Client for TypeScript][3] público.

## A qué puede acceder el sandbox {#what-the-sandbox-can-access}

Los scripts de ejecución de código se ejecutan contra las API de Datadog utilizando su identidad de usuario. Cada llamada a la API se autoriza de forma independiente con sus [permisos de rol][4] existentes. La ejecución de código no puede otorgar acceso más allá de esos permisos.

- `execute_code` expone llamadas a la API de Datadog de solo lectura para investigaciones y análisis.
- `execute_code_write` puede crear, actualizar o eliminar recursos compatibles, como monitores, SLO, configuraciones de registros, incidentes y casos. Utilice `search_datadog_sdk` con `target: "execute_code_write"` para confirmar qué operaciones están disponibles.
- El acceso a Teams es de solo lectura. La creación o actualización de equipos, el cambio de membresía y otras operaciones de escritura de equipos no están disponibles a través de la ejecución de código.
- La creación y actualización de paneles y notebooks no están disponibles a través de la ejecución de código. Use [`upsert_datadog_dashboard`][8] y las [herramientas de notebook][9] dedicadas para esas acciones. La ejecución de código permite consultar y eliminar paneles y notebooks.
- La gestión de credenciales, la gestión de usuarios y roles y otras API administrativas confidenciales siguen sin estar disponibles, incluso si puede acceder a ellas en otras partes de Datadog.
- El sandbox está aislado. Los scripts no pueden acceder a su máquina local, sistema de archivos, destinos de red arbitrarios ni credenciales de Datadog sin procesar.
- Las respuestas de la API sin procesar permanecen dentro del sandbox mientras el script las procesa. Los únicos datos enviados de vuelta al agente son el valor que devuelve el código. Revise lo que devuelve un script si los datos subyacentes son confidenciales, como los datos de clientes almacenados en registros.

## Habilitar la ejecución de código {#enable-code-execution}

El conjunto de herramientas `core` predeterminado incluye las tres herramientas de ejecución de código: `execute_code`, `execute_code_write` y `search_datadog_sdk`.

Para habilitar solo las herramientas de ejecución de código, configure `toolsets=code-exec` al conectar su cliente de IA a Datadog MCP Server. Consulte [Configurar el Datadog MCP Server][5] para obtener instrucciones de conexión específicas del cliente. La selección del conjunto de herramientas no cambia los [permisos de rol][4] requeridos.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Según su [sitio de Datadog][6] seleccionado ({{< region-param key="dd_site_name" >}}), esta URL habilita solo las herramientas de ejecución de código:

<pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=code-exec</code></pre>

`toolsets=all` también incluye las tres herramientas de ejecución de código.

[6]: /es/getting_started/site/
{{< /site-region >}}

### Habilitar operaciones de escritura {#enable-write-operations}

La herramienta `execute_code_write` se incluye en los conjuntos de herramientas `core` y `code-exec` y en `toolsets=all`.

Para usar operaciones de escritura:

1. Confirme que **MCP Write Access** esté habilitado en Organization Settings. Está habilitado de forma predeterminada. Si está deshabilitado, el MCP Server oculta las herramientas de escritura a todos los usuarios y un administrador de la organización debe habilitarlo. Consulte [Faltan herramientas de escritura](/mcp_server/setup/#write-tools-are-missing).
1. Asigne a su rol el permiso `mcp_write` y los permisos necesarios para los recursos que se están modificando. Por ejemplo, crear un monitor requiere `Monitors Write` además de `mcp_write`.
1. Si su cliente de IA se conectó antes de que su rol tuviera `mcp_write`, vuelva a autorizar la conexión MCP para dar su consentimiento a los ámbitos de escritura adicionales.

## Revise y vuelva a intentar las operaciones de escritura de forma segura {#review-and-retry-write-operations-safely}

<div class="alert alert-warning"><code>execute_code_write</code> puede sobrescribir o eliminar datos, y volver a ejecutar un script puede duplicar los cambios. Los scripts no son transacciones. Las escrituras completadas permanecen si una operación posterior falla o se agota el tiempo de espera, y si se pierde una respuesta, el resultado de una operación de escritura puede quedar sin conocerse.</div>

Se aplica el comportamiento de aprobación normal del cliente de IA. El servidor MCP no añade un paso de confirmación independiente.

Antes de volver a intentar un script:

1. Revise el resultado de la herramienta, incluidos los diagnósticos de fallos parciales.
1. Inspeccione los recursos afectados para determinar qué operaciones se completaron.
1. Vuelva a intentar solo las operaciones incompletas en lugar de volver a ejecutar todo el script.

Para cambios delicados, pídale al agente que muestre su plan antes de realizar operaciones de escritura. Utilice prompts de alcance limitado y solicite un resultado compacto con los ID de los recursos afectados y las acciones completadas.

## Ejemplos de prompts {#example-prompts}

Los siguientes prompts utilizan `execute_code_write` para cambiar los recursos de Datadog:

- Cree un monitor para `checkout-api` que alerte cuando su tasa de error supere el 5% durante 5 minutos. Devuelva el ID del monitor y verifique su consulta y mensaje de notificación.
- Encuentre los monitores propiedad de `payments-team` que no han notificado en 90 días. Muestre los cambios propuestos y, a continuación, silencie solo los monitores aprobados.
- Cree un caso para el incidente actual, asígnelo al equipo de guardia e incluya enlaces a las trazas y los registros pertinentes.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/mcp_server/tools/#execute_code
[2]: /es/mcp_server/tools/#search_datadog_sdk
[3]: https://github.com/DataDog/datadog-api-client-typescript
[4]: /es/account_management/rbac/permissions/
[5]: /es/mcp_server/setup
[7]: /es/mcp_server/tools/#execute_code_write
[8]: /es/mcp_server/tools/#upsert_datadog_dashboard
[9]: /es/mcp_server/tools/#notebooks
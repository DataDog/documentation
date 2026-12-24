---
title: Workflow Automation
---
## Descripción general {#overview}

La facturación de [Workflow Automation][8] de Datadog se basa en el número de **ejecuciones de flujo de trabajo**. Se registra una ejecución cada vez que se activa un flujo de trabajo publicado, independientemente de su método de activación (manualmente, mediante programación o automáticamente), excepto en los casos enumerados en [Automatizaciones incluidas](#included-automations).

## Resumen {#summary}
- **Métrica de facturación**: Se cobra por cada ejecución comprometida o bajo demanda, según su plan de facturación. Los precios específicos se pueden encontrar en la [página de precios de Workflow Automation][13].
- **Contexto**: Todas las ejecuciones publicadas se facturan, independientemente de si tienen éxito o fallan.
- **Visibilidad**: Los desgloses de uso y costos están disponibles en [Plan & Usage][1].
- **Automatizaciones incluidas**: [Incident Management][9], [On-Call][10], [App Builder][11] y [Security][14] incluyen ejecuciones ilimitadas gratuitas cuando se activan mediante eventos de estos productos.

## Modelo de precios {#pricing-model}

### Definición de ejecución de flujo de trabajo {#definition-of-workflow-execution}
Una ejecución de flujo de trabajo es un recorrido completo de un flujo de trabajo publicado, independientemente de cuántos pasos, acciones, iteraciones o reintentos incluya. El cargo se registra una sola vez cuando comienza una ejecución. Las ejecuciones que se rechazan antes de comenzar (por ejemplo, debido a errores de validación de especificaciones, límites de admisión o porque un flujo de trabajo está marcado como inactivo) no se facturan. Las ejecuciones se pueden activar a través de:
- Inicios manuales en la interfaz de usuario de Datadog
- Activadores de API o programáticos
- Activadores basados en eventos (monitores, incidentes, etc.)
- Flujos de trabajo activados desde otros flujos de trabajo
    - **Nota**: Cuando un flujo de trabajo activa otro flujo de trabajo, la facturación se determina según el activador original (raíz) de la cadena. Si el activador raíz es una fuente facturable (como un monitor o una llamada a la API), se factura cada flujo de trabajo en la cadena. Si el activador raíz es una fuente gratuita (por ejemplo, Incident Management, On-Call, App Builder o Security), toda la cadena es gratuita, independientemente de la profundidad.

Las ejecuciones no publicadas (de prueba o borrador) **no se facturan**.

<div class="alert alert-info">
Las ejecuciones fallidas no están exentas de facturación. Todas las ejecuciones publicadas se facturan después de que comienzan correctamente, independientemente del éxito o el fracaso. Esto incluye las ejecuciones que:
<ul>
    <li> Fallan debido a un error.
    <li> Son interrumpidas o canceladas.
    <li> Agotan el tiempo de espera durante la ejecución.
</ul>
</div>

### Métricas de facturación {#billing-metrics}
Workflow Automation se factura **por ejecución**. Esto significa que cada ejecución de flujo de trabajo cuenta para su factura.

Las dos opciones de facturación son ejecuciones comprometidas y ejecuciones bajo demanda. Las ejecuciones comprometidas se compran por adelantado, mientras que las ejecuciones bajo demanda se facturan a medida que ocurren. Las ejecuciones prepagadas cuestan menos que las ejecuciones bajo demanda.

### Seguimiento del uso {#usage-tracking}
La fuente más confiable para consultar la facturación es su [página de Datadog Plan & Usage][1], donde se hace un seguimiento continuo del uso de las ejecuciones. En {{< ui >}}Products{{< /ui >}}, seleccione solo {{< ui >}}Workflow Runs{{< /ui >}} para el filtro. Si tiene varias organizaciones de Datadog, puede filtrarlas en {{< ui >}}Sub-Orgs{{< /ui >}}. También puede filtrar más por equipo o cualquier otra etiqueta en la pestaña {{< ui >}}Usage Attribution{{< /ui >}}.

Otras fuentes de seguimiento del uso que no incluyen métricas de facturación son la [Workflow Automation API][7] y el [panel Workflows Overview][2]. A través de la API, puede ver información detallada como [todas las instancias de un flujo de trabajo determinado][12]. El panel Workflows Overview se basa en métricas de ejecución, antes de que se tenga en cuenta la facturación. Además, el panel no refleja complejidades de facturación como las automatizaciones incluidas de forma gratuita.

## Automatizaciones incluidas {#included-automations}
Los flujos de trabajo activados automática o manualmente por eventos de los siguientes productos son **gratuitos** y están incluidos en sus respectivos precios de SKU:
- [**Incident Management**][9]
- [**On-Call**][10]
- [**App Builder**][11]
- [**Security**][14]

Esto significa que si su automatización se origina en uno de estos servicios, esas ejecuciones **no cuentan** en su factura de Workflow Automation. Por ejemplo, un flujo de trabajo activado por la creación de un incidente, una transferencia de guardia o una señal de seguridad no genera costos.

<div class="alert alert-info">
Las ejecuciones gratuitas activadas por seguridad se aplican a todos los SKU y planes de precios de Datadog Security, incluidos todos los planes de precios de Cloud SIEM. El activador que inicia la ejecución determina su facturación, en lugar de su SKU.
</div>

[1]: https://app.datadoghq.com/billing/usage?selected_cost_products=workflow_execution
[2]: https://app.datadoghq.com/dash/integration/30994/workflows-overview?fromUser=false&refresh_mode=sliding&from_ts=1760203373269&to_ts=1762885373269&live=true
[7]: /es/api/latest/workflow-automation/
[8]: /es/actions/workflows/
[9]: /es/incident_response/incident_management/
[10]: /es/incident_response/on-call/
[11]: /es/actions/app_builder/
[12]: /es/api/latest/workflow-automation/#list-workflow-instances
[13]: https://www.datadoghq.com/pricing/?product=workflow-automation#products
[14]: /es/security/
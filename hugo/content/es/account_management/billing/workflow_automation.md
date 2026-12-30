---
title: Workflow Automation
---
## Modelo de precios {#pricing-model}

Datadog [Workflow Automation][8] se factura por ejecución. Una ejecución es una pasada completa de un flujo de trabajo publicado, independientemente de cuántos pasos, acciones, iteraciones o reintentos incluya. Puede activar una ejecución manualmente en la interfaz de usuario de Datadog, mediante programación con la API o automáticamente con activadores basados en eventos.

La facturación de Workflow Automation se registra una vez, cuando comienza una ejecución. Cada ejecución de un flujo de trabajo publicado que comienza se factura, ya sea que tenga éxito o falle. Para obtener información sobre las ejecuciones que no se facturan, consulte la sección [Ejecuciones de flujo de trabajo exentas de facturación](#workflow-runs-exempt-from-billing).

### Ejecuciones comprometidas y bajo demanda {#committed-and-on-demand-runs}
Se le factura por ejecución comprometida o ejecución bajo demanda, según su plan de facturación. Las ejecuciones comprometidas se compran por adelantado y cuestan menos que las ejecuciones bajo demanda, las cuales se facturan a medida que ocurren. Para conocer los precios, consulte la [página de precios de Workflow Automation][13].

### Ejecuciones de flujo de trabajo exentas de facturación {#workflow-runs-exempt-from-billing}

Las siguientes ejecuciones no se facturan:
* Ejecuciones de flujos de trabajo no publicados (de prueba o borradores).
* Ejecuciones que se rechazan antes de comenzar. Por ejemplo, un error de validación de especificaciones, un límite de admisión o un flujo de trabajo inactivo pueden hacer que se rechace una ejecución.
* Ejecuciones activadas por un producto que incluye Workflow Automation en su precio de SKU. Consulte la sección [Automatizaciones incluidas](#included-automations).

<div class="alert alert-info">
Las ejecuciones fallidas no están exentas de facturación. Esto incluye ejecuciones que:
<ul>
    <li> Fallan debido a un error.
    <li> Se interrumpen o cancelan.
    <li> Agotan el tiempo de espera durante la ejecución.
</ul>
</div>

### Automatizaciones incluidas {#included-automations}
Los flujos de trabajo activados automática o manualmente por eventos de los siguientes productos son gratuitos y están incluidos en sus respectivos precios de SKU:
- [**Incident Management**][9]
- [**On-Call**][10]
- [**App Builder**][11]
- [**Security**][14]
  <div class="alert alert-info">
  Las ejecuciones gratuitas activadas por seguridad se aplican a todos los SKU y planes de precios de Datadog Security, incluidos todos los planes de precios de Cloud SIEM. El activador que inicia la ejecución determina su facturación, en lugar de su SKU.
  </div>

Si su automatización se origina en uno de estos productos, esas ejecuciones no cuentan para su factura de Workflow Automation. Por ejemplo, un flujo de trabajo activado por la creación de un incidente, una transferencia de guardia o una señal de seguridad no genera costos.

### Flujos de trabajo activados desde otros flujos de trabajo {#workflows-triggered-from-other-workflows}
Cuando un flujo de trabajo activa otro flujo de trabajo, la facturación se determina mediante el activador original (raíz) de la cadena. Si el activador raíz es una fuente facturable (como un monitor o una llamada a la API), se factura cada flujo de trabajo de la cadena. Si el activador raíz es una fuente gratuita (por ejemplo, Incident Management, On-Call, App Builder o Security), toda la cadena es gratuita, independientemente de la profundidad.

### Flujos de trabajo con un paso Run Agent {#workflows-with-a-run-agent-step}
Un paso [**Run Agent**][15] no cambia la forma en que se factura la ejecución del flujo de trabajo. Al igual que con cualquier otra ejecución de flujo de trabajo, el activador determina si la ejecución se factura o es gratuita. Por separado, el Agent consume [AI Credits][16] cada vez que se ejecuta el paso, incluso en los flujos de trabajo gratuitos mencionados en la sección [Automatizaciones incluidas](#included-automations).

## Seguimiento del uso {#usage-tracking}
La página [Plan & Usage][1] realiza un seguimiento continuo del uso de las ejecuciones y aplica las reglas de facturación, por lo que sus desgloses de uso y costos reflejan su factura.

Para ver su uso de Workflow Automation:
1. Vaya a [Plan & Usage][1].
1. En {{< ui >}}Products{{< /ui >}}, seleccione solo {{< ui >}}Workflow Runs{{< /ui >}} para el filtro.

   Si tiene varias organizaciones de Datadog, puede filtrarlas en {{< ui >}}Sub-Orgs{{< /ui >}}. También puede filtrar más por equipo o cualquier otra etiqueta en la pestaña {{< ui >}}Usage Attribution{{< /ui >}}.

Las siguientes fuentes muestran la actividad de ejecución pero no reflejan la facturación:
* [Workflow Automation API][7]: Proporciona información detallada, como [todas las instancias de un flujo de trabajo determinado][12].
* [Panel Workflows Overview][2]: Muestra las métricas de ejecución antes de que se apliquen las reglas de facturación. Por ejemplo, cuenta las ejecuciones de las automatizaciones enumeradas en la sección [Automatizaciones incluidas](#included-automations), que no se facturan, por lo que sus totales pueden ser superiores a su uso facturado.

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
[15]: /es/actions/agents/#agent-orchestration
[16]: /es/account_management/billing/ai_credits/
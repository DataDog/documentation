---
description: Aprenda cómo Bits Maintenance utiliza campañas y planes para implementar
  actualizaciones de software de código abierto en sus clústeres de Kubernetes en
  etapas ordenadas.
further_reading:
- link: /bits_ai/bits_maintenance/
  tag: Documentación
  text: Bits Maintenance
- link: /bits_ai/bits_maintenance/setup/
  tag: Documentación
  text: Configurar Bits Maintenance
- link: /bits_ai/bits_maintenance/instructions_memories/
  tag: Documentación
  text: Instrucciones y memorias de actualización de Bits Maintenance
- link: /containers/monitoring/
  tag: Documentación
  text: Container Monitoring
title: Campañas y planes
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-maintenance/" btn_hidden="false" header="¡Únase a la vista previa!" >}}
Bits Maintenance está en versión preliminar. Utilice este formulario para solicitar acceso.
{{< /callout >}}

[Bits Maintenance][1] organiza las actualizaciones en campañas y planes. Una [campaña](#campaigns) realiza una actualización en etapas. Cada etapa incluye una o más [instalaciones](#installations) de un proyecto de software, y cada instalación tiene su propio [plan](#plans). Un plan utiliza las [instrucciones de actualización][7] de su equipo y enumera los pasos que Bits sigue para actualizar esa instalación.

## Campañas {#campaigns}

Bits Maintenance crea una campaña para coordinar el despliegue de múltiples [instalaciones](#installations) de un proyecto de software en toda su flota a través de etapas ordenadas.

Una campaña puede actualizar un proyecto de software en muchos clústeres o varios proyectos de software en un clúster.

{{< img src="bits_ai/maintenance/campaigns.png" alt="La página de Campañas de Bits Maintenance, que muestra las actualizaciones recomendadas para Argo CD, cert-manager y ExternalDNS, y una lista de campañas activas con su actividad de Bits y el progreso de las etapas" style="width:100%;" >}}

### Instalaciones {#installations}

Una instalación es una instancia de un proyecto de software compatible implementado en un clúster de Kubernetes. Bits Maintenance rastrea las cargas de trabajo que conforman esa instancia en conjunto. Por ejemplo, el controlador, el webhook y el inyector de autoridad de certificación (CA) implementados por un `cert-manager`release de Helm cuentan como una instalación.

### Campañas de proyecto vs. campañas de clúster {#project-campaigns-vs-cluster-campaigns}

Existen dos tipos de campañas: campañas de proyecto y campañas de clúster. Cada tipo indica el punto de partida para la campaña:

- **Campaña de proyecto**: Comience eligiendo un proyecto de software y actualice sus instalaciones en todos los clústeres o en los seleccionados.
    - Las campañas de proyecto pueden definir un [orden de despliegue][3]; por ejemplo, primero los clústeres de desarrollo, luego los de preproducción y, finalmente, los de producción.
- **Campaña de clúster**: Comience eligiendo un clúster y actualice todos los proyectos de software o los seleccionados en él.

### Crear una campaña {#create-a-campaign}

Para crear una campaña en Datadog:
1. Navegue a [{{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Campaigns{{< /ui >}}][5].
1. Haga clic en {{< ui >}}Create Campaign{{< /ui>}}.
1. Elija un [tipo de campaña](#project-campaigns-vs-cluster-campaigns): {{< ui >}}Project{{< /ui>}} o {{< ui >}}Cluster{{< /ui>}}.
1. Complete los campos obligatorios y, luego, haga clic en {{< ui >}}Create Campaign{{< /ui>}}.

## Planes {#plans}

Un plan describe la actualización de una [instalación](#installations) de un proyecto de software. Cada plan tiene varios pasos. Los pasos comunes del plan incluyen comprobaciones previas, periodos de prueba (soaks), puntos de aprobación para fusionar solicitudes de extracción y comprobaciones posteriores. Bits utiliza sus [instrucciones de actualización][7] al crear planes para adaptarlos a la forma de trabajo específica de su organización.

El [perfil operativo][4] determina si Bits necesita su aprobación antes de ejecutar un plan.

Puede ver los pasos del plan en un diagrama de flujo de trabajo interactivo:

{{< img src="bits_ai/maintenance/plan_steps.png" alt="La pestaña Steps de un plan de Bits Maintenance para actualizar AWS Load Balancer Controller de 2.17.1 a 3.4.3, que muestra un diagrama de flujo de trabajo con pasos que incluyen una comprobación previa, una solicitud de extracción de infraestructura como código (IaC), un punto de aprobación para fusionarla y un periodo de prueba" style="width:100%;" >}}

Mientras un plan espera aprobación, puede agregar [pasos personalizados](#custom-steps) y eliminar cualquier paso, excepto las comprobaciones previas y posteriores.

### Pasos personalizados {#custom-steps}

Un paso personalizado puede ser:
- **Humano**: Requiere que una persona realice una acción antes de que el plan continúe.
- **Flujo de trabajo**: Ejecuta un [Datadog Workflow][2] y espera a que se complete antes de que el plan continúe.

Datadog guarda cada paso personalizado que crea para que pueda reutilizarlo en otros planes.

Para agregar un paso personalizado a un plan:
1. Navegue a [{{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Plans{{< /ui>}}][6].
1. Seleccione un plan que esté esperando aprobación.
1. Haga clic en {{< ui >}}Revise Plan{{< /ui>}}.
1. En el diagrama interactivo del flujo de trabajo, coloque el cursor sobre una flecha y haga clic en {{< ui >}}Insert custom step{{< /ui>}}.
1. Agregue un paso personalizado existente que su equipo ya haya creado o cree uno:
    - Para agregar un paso personalizado existente, selecciónelo y luego haga clic en {{< ui >}}Add Step{{< /ui>}}.
    - Para crear un paso personalizado:
        1. Haga clic en {{< ui >}}Create Custom Step{{< /ui>}}.
        1. Seleccione {{< ui >}}Human{{< /ui>}} o {{< ui >}}Workflow{{< /ui>}} y luego complete los campos.
        1. Haga clic en {{< ui >}}Create and Add Step{{< /ui>}}.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/bits_ai/bits_maintenance/
[2]: /es/actions/workflows/
[3]: /es/bits_ai/bits_maintenance/setup/#step-5-optional-create-a-rollout-order
[4]: /es/bits_ai/bits_maintenance/setup/#step-4-recommended-create-an-operational-profile
[5]: https://app.datadoghq.com/bits-ai/maintenance/campaigns
[6]: https://app.datadoghq.com/bits-ai/maintenance/plans
[7]: /es/bits_ai/bits_maintenance/instructions_memories/#upgrade-instructions
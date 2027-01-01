---
description: Utilice la capa de Cloud Cost Management en Cloudcraft para ver los costos
  a nivel de recurso y descubrir oportunidades de ahorro directamente en sus diagramas
  de arquitectura.
further_reading:
- link: /datadog_cloudcraft/overlays/infrastructure/
  tag: Documentación
  text: Superposición de infraestructura
- link: /datadog_cloudcraft/overlays/observability/
  tag: Documentación
  text: Capa de Agent
- link: /datadog_cloudcraft/overlays/security/
  tag: Documentación
  text: Superposición de Security
- link: /cloud_cost_management/
  tag: Documentación
  text: Cloud Cost Management
title: Cloud Cost Management
---
## Descripción general {#overview}

<div class="alert alert-info">La capa de Cloud Cost Management no está disponible para cuentas de vSphere.</div>

La capa de Cloud Cost le ayuda a visualizar los costos a nivel de recurso e identificar oportunidades de ahorro dentro de sus diagramas de arquitectura en la nube. Esta capa proporciona dos vistas: [{{< ui >}}Cost{{< /ui >}}](#cost-view) y [{{< ui >}}Recommendations{{< /ui >}}](#recommendations-view).

**Nota**: Para cuentas de GCP y OCI, solo está disponible la vista de recomendaciones.

## Vista de costos {#cost-view}

La vista de costos muestra los costos de la nube a nivel de recurso de los últimos 30 días, lo que le permite comprender los patrones de gasto en toda su arquitectura.

### Filtrar por costo {#filter-by-cost}

Utilice el filtro deslizante en la parte inferior de la pantalla para establecer un rango de costos. El diagrama se actualiza dinámicamente para resaltar los recursos dentro del rango seleccionado.

También puede filtrar por región para enfocarse en partes específicas de su infraestructura.

### Detalles del recurso {#resource-details}

Haga clic en un recurso para abrir un mini panel, luego haga clic en {{< ui >}}View Full Details{{< /ui >}} para abrir el panel lateral, que muestra:

- Desglose de costos de los últimos 30 días
- Información de etiquetas asociada con el recurso
- {{< ui >}}Top Cost Changes{{< /ui >}} sección (cuando corresponda) que destaca fluctuaciones significativas en los costos

**Nota**: El rango de tiempo predeterminado es de los últimos 30 días y no se puede configurar.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_ccm_cost_view_3.png" alt="Capa de Cloud Cost Management en Cloudcraft que muestra la vista de costos con costos a nivel de recurso." style="width:100%;" >}} 

## Vista de recomendaciones {#recommendations-view}

La vista de recomendaciones muestra oportunidades de ahorro directamente en los recursos con ahorros mensuales estimados (por ejemplo, eliminar instancias de RDS sin usar, migrar clases de almacenamiento).

Utilice el filtro en la parte inferior de la pantalla para limitar las recomendaciones por:

- Rango de ahorro mensual potencial
- Tipo de recomendación: {{< ui >}}Terminate{{< /ui >}}, {{< ui >}}Migrate{{< /ui >}}, {{< ui >}}Downsize{{< /ui >}} o {{< ui >}}Purchase{{< /ui >}}

### Detalles del recurso {#resource-details-1}

Al hacer clic en un recurso se abre un mini panel. Haga clic en {{< ui >}}View Full Details{{< /ui >}} para abrir un panel lateral detallado con:

- Costos mensuales actuales y proyectados
- Una descripción de los cambios recomendados
- Acciones rápidas para crear un ticket de Jira o un caso de soporte
- Métricas y patrones de uso que explican la recomendación

Esto permite una optimización de costos más rápida y en contexto sin cambiar de vista.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_ccm_overlay_7.png" alt="Capa de Cloud Cost Management en Cloudcraft que muestra la vista de recomendaciones con las oportunidades de ahorro resaltadas." style="width:100%;" >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
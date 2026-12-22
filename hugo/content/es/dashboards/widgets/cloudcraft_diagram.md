---
description: Muestre un diagrama de arquitectura de Cloudcraft en tiempo real en sus
  paneles.
further_reading:
- link: /datadog_cloudcraft/
  tag: Documentación
  text: Cloudcraft en Datadog
- link: /datadog_cloudcraft/overlays/
  tag: Documentación
  text: Superposiciones de Cloudcraft
- link: /dashboards/graphing_json/
  tag: Documentación
  text: Creación de tableros mediante JSON
title: Widget de diagrama de Cloudcraft
widget_type: cloud_graph
---
{{< img src="/dashboards/widgets/cloudcraft/cloudcraft_widget_2.png" alt="Ejemplo de widget de diagrama de Cloudcraft que muestra un diagrama de arquitectura en la nube con la vista de versión del Agent de la superposición Observability" style="width:100%;" >}}

El widget de diagrama de Cloudcraft muestra un diagrama de arquitectura en tiempo real de su infraestructura de AWS, Azure o GCP directamente en un panel. Úselo junto con otros widgets para correlacionar el contexto de la infraestructura con métricas, registros o alertas.

## Configuración {#setup}

### Configuración {#configuration}

1. Seleccione un proveedor de nube: {{< ui >}}AWS{{< /ui >}}, {{< ui >}}Azure{{< /ui >}} o {{< ui >}}GCP{{< /ui >}}.
1. Seleccione una [superposición][1] para determinar qué información se muestra en el diagrama:
   - **Infrastructure**: Vista de alto nivel de servicios y recursos.
   - **Observability**: Indica qué hosts tienen instalado el Datadog Agent.
   - **Security**: Visibilidad de IAM, firewall y grupos de seguridad.
   - **Cost**: Rastree y optimice el gasto en recursos (solo AWS y Azure).
   - **APM**: Visualice trazas distribuidas entre recursos en la nube (solo AWS, Preview).
1. Seleccione una cuenta (AWS), suscripción (Azure) o proyecto (GCP) para diagramar.
1. Opcionalmente, filtre el diagrama por tipo de recurso, región o etiquetas. Los filtros disponibles varían según el proveedor.
1. Opcionalmente, configure **Group by** para organizar los recursos en secciones. Puede agrupar por agrupaciones nativas del proveedor o por cualquier etiqueta de recurso.
1. Ingrese un título para el widget.
1. Haga clic en {{< ui >}}Save{{< /ui >}}.

### Controles del diagrama {#diagram-controls}

Después de guardar, los siguientes controles están disponibles directamente en el widget:

| Control | Descripción |
|---------|-------------|
| Zoom in / Zoom out | Ajuste el nivel de zoom del diagrama. |
| 2D / 3D toggle | Cambie entre una proyección de arriba hacia abajo (2D) e isométrica (3D). |
| Reset view | Devuelva el diagrama a su nivel de zoom y posición predeterminados. |
| Find in diagram | Busque un recurso por nombre o ID para resaltarlo y acercarse a él. |

**Nota**: El widget de diagrama de Cloudcraft es independiente de la vista de página completa de Cloudcraft en [**Infrastructure** > **Resources** > **Cloudcraft**][2]. Los cambios o selecciones en uno no afectan al otro. Para mostrar la misma vista en el widget, configure el widget con la misma configuración de proveedor, cuenta y filtro.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/datadog_cloudcraft/overlays/
[2]: https://app.datadoghq.com/cloud-maps
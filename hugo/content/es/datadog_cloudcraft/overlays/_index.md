---
description: Utilice las superposiciones de Cloudcraft para ver su infraestructura
  desde diferentes perspectivas, incluyendo observabilidad, seguridad, gestión de
  costos e infraestructura.
further_reading:
- link: https://www.datadoghq.com/blog/cloud-architecture-diagrams-cost-compliance-cloudcraft-datadog/
  tag: Blog
  text: Planifique nuevas arquitecturas y realice un seguimiento de su huella en la
    nube con Cloudcraft (Standalone)
- link: https://www.datadoghq.com/blog/cloudcraft-observability-overlay/
  tag: Blog
  text: Identifique visualmente las brechas de observabilidad con Cloudcraft en Datadog
title: Superposiciones
---
## Descripción general {#overview}

Cloudcraft admite superposiciones que integran datos de múltiples fuentes, enriqueciendo sus diagramas con información en tiempo real. Estas vistas le permiten agrupar y filtrar recursos por atributos clave, ayudándole a enfocarse en diferentes partes de su arquitectura para la resolución de problemas, la optimización de costos o el análisis de seguridad. Cada superposición está diseñada para abordar un objetivo operativo específico, por lo que puede adaptar el diagrama a sus necesidades.

## Superposiciones disponibles {#available-overlays}

Cloudcraft proporciona las siguientes superposiciones integradas: 

- [Infrastructure][1]: Vea los recursos agrupados por cuenta, región y VPC para diagramas de arquitectura y resolución de problemas.
- [Observabilidad][2]: Vea dónde está instalado el Datadog Agent y qué funciones están habilitadas en cada servidor.
- [Security][3]: Identifique exposiciones de seguridad, configuraciones incorrectas y vulnerabilidades en su arquitectura.
- [Cloud Cost Management (CCM)][4]: Descubra oportunidades de ahorro con recomendaciones de costos mostradas directamente en los recursos.
- [Monitores][5] (Vista previa): Vea los estados de los monitores para sus recursos y servicios, e investigue los monitores que envían alertas con Bits Investigation.
- [APM][6]: Visualice trazas de APM distribuidas entre recursos en la nube en su diagrama (solo en AWS, vista previa).
- [Registros][7]: Vea y busque registros de recursos en la nube en su diagrama.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/datadog_cloudcraft/overlays/infrastructure/
[2]: /es/datadog_cloudcraft/overlays/observability/
[3]: /es/datadog_cloudcraft/overlays/security/
[4]: /es/datadog_cloudcraft/overlays/ccm/
[5]: /es/datadog_cloudcraft/overlays/monitors/
[6]: /es/datadog_cloudcraft/overlays/apm/
[7]: /es/datadog_cloudcraft/overlays/logs/
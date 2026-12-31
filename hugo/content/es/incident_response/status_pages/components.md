---
description: Agregue componentes a una página de estado para mostrar la disponibilidad
  de los servicios y funciones de los que dependen sus usuarios.
further_reading:
- link: /incident_response/status_pages/
  tag: Documentación
  text: Páginas de estado de Datadog
title: Componentes
---
{{< img src="/incident_response/status_pages/status_page_components.png" alt="Configuración de componentes de la página de estado con panel de vista previa en vivo" style="width:100%;" >}}

Los componentes son los bloques de construcción de su página de estado. Cada uno representa un servicio o función que le interesa a sus usuarios. Algunos ejemplos de componentes incluyen:
- API Gateway
- Web Dashboard
- Base de datos Clúster
- Servicios de la región de EE. UU.

Puede agregar componentes a su página de estado durante la configuración inicial o a través de la configuración de la página de estado:

1. Desde su página de estado, haga clic en **Configuración** y seleccione la pestaña **Componentes**.
1. Cree componentes individuales o un grupo de componentes relacionados. Puede asociar [avisos][1] con estos componentes para reflejar el impacto en su página de estado.
1. Seleccione un tipo de visualización:
   1. Barras y porcentaje de tiempo de actividad
   1. Solo barras
   1. Solo nombre del componente

## Jerarquía de componentes {#component-hierarchy}

Si varios avisos afectan al mismo componente, el aviso con mayor impacto tiene prioridad:
Interrupción mayor > Interrupción parcial > Rendimiento degradado > Mantenimiento > Operativo

## Estado del componente y tiempo de actividad {#component-status-and-uptime}

Cada estado de componente afecta a las barras de tiempo de actividad y al porcentaje de tiempo de actividad de manera diferente:

| Estado | Barras de tiempo de actividad | Porcentaje de tiempo de actividad |
|--------|-------------|-------------------|
| Interrupción mayor | Mostrado | Cuenta como tiempo de inactividad |
| Interrupción parcial | Mostrado | Cuenta como tiempo de inactividad |
| Rendimiento degradado | Mostrado | Sin impacto |
| Mantenimiento | Mostrado | Sin impacto |
| Operativo | Mostrado como saludable | Sin impacto |

**Nota**: La interrupción parcial y la interrupción mayor tienen el mismo peso. La duración completa en cualquiera de los estados cuenta como tiempo de inactividad en el cálculo del porcentaje de tiempo de actividad.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/incident_response/status_pages/notices/
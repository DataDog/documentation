---
description: Proporciona una vista centralizada y de autoservicio del uso y la adopción
  de Datadog.
further_reading:
- link: https://docs.datadoghq.com/account_management/audit_trail/
  tag: Documentación
  text: Datadog Audit Trail
- link: https://docs.datadoghq.com/cloud_cost_management/
  tag: Documentación
  text: Cloud Cost Management
- link: https://www.datadoghq.com/blog/governance-console/
  tag: Blog
  text: Centralice la gestión de observabilidad con Datadog Governance Console
- link: https://www.datadoghq.com/blog/datadog-governance/
  tag: Blog
  text: 'Conceptos básicos de gobernanza de Datadog: del caos a la coherencia'
- link: https://www.datadoghq.com/blog/volkswagen-organizations/
  tag: Blog
  text: Prácticas recomendadas para administrar organizaciones Datadog a escala
title: Governance Console
---
{{< callout url="/help/" header="Comience a usar Governance Console" >}}
Governance Console solo está disponible para clientes con un plan empresarial. Solicite acceso poniéndose en contacto con el soporte técnico.
{{< /callout >}}

## Descripción general {#overview}

Governance Console proporciona configuración y gobernanza centralizadas para cuentas de Datadog con varios equipos. Ofrece una vista unificada del uso, la adopción y la configuración en toda su implementación de Datadog. Governance Console aplica políticas, implementa configuraciones predeterminadas y transforma la actividad de su organización en información para la optimización. 

### Permisos requeridos {#required-permissions}

El permiso `governance_console_read` controla el acceso a Governance Console. Los usuarios con `governance_console_read` asignado a su rol pueden ver la interfaz de usuario de Governance Console y los informes e información asociados.

Los permisos específicos del producto restringen la capacidad de los usuarios para cambiar la configuración específica del producto. Por ejemplo, modificar o automatizar la configuración de métricas requiere el permiso `metric_tags_write`.

## Uso de Governance Console {#using-governance-console}

{{< img src="account_management/governance_console/governance-console-overview-3.png" alt="Página Summary de Governance Console. Muestra una sección Org Usage Summary con visualizaciones de métricas clave." style="width:100%;" >}}

### Summary {#summary}

La [página Summary][1] muestra una descripción general del uso de los productos de Datadog por parte de su organización.

### Products {#products}

La [página Products][2] muestra los productos de Datadog que utiliza su organización, con métricas relevantes para cada producto. Seleccione {{< ui >}}View Details{{< /ui >}} para ver más información sobre el uso que hace su organización de un producto en particular, incluidos los límites y las cuotas.

### Insights {#insights}

Las páginas Summary y Products muestran insights: métricas sobre cómo su organización utiliza y configura Datadog, como claves de API inactivas o monitores a los que les faltan destinatarios. Consulte [Insights de Governance Console][5] para obtener la lista completa de insights disponibles.

### Controls {#controls}

Los Controles de Gobernanza de Datadog le ayudan a implementar políticas automáticamente en su organización de Datadog mediante la identificación de desviaciones en la configuración y la notificación a los usuarios responsables. Cada control ayuda a establecer y mantener su cumplimiento con las mejores prácticas.

La [página Controls][3] muestra una lista de controles, para los cuales puede configurar la detección, la notificación y la aplicación automática. Consulte [Controles de Governance Console][4] para obtener más información.


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/governance/summary
[2]: https://app.datadoghq.com/governance/products
[3]: https://app.datadoghq.com/governance/controls
[4]: /es/account_management/governance_console/controls
[5]: /es/account_management/governance_console/insights
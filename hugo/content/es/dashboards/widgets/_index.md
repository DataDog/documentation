---
aliases:
- /es/graphing/dashboards/widgets
- /es/graphing/faq/widgets
- /es/graphing/widgets
description: Bloques de construcción de Dashboard para visualizar y correlacionar
  datos en toda la infraestructura con varios tipos de gráficos y pantallas.
further_reading:
- link: /dashboards/
  tag: Documentación
  text: Más información sobre Dashboards
- link: /dashboards/widgets/configuration
  tag: Documentación
  text: Obtenga información sobre las opciones de configuración de widgets y las mejores
    prácticas
- link: /dashboards/widgets/types/
  tag: Documentación
  text: Explore todos los tipos de widgets disponibles
title: Widgets
---
## Descripción general {#overview}

Los widgets de Dashboard son representaciones visuales de datos. Sirven como bloques de construcción para sus [paneles][2] para visualizar y correlacionar sus datos en toda su infraestructura. Pueden contener diferentes tipos de información, como gráficos, imágenes, registros y estados, para brindarle una visión general de sus sistemas y entornos.

## Comience {#get-started}

La forma más rápida de incorporar widgets relevantes para sus datos es clonar un panel de la [lista preestablecida][1], que incluye paneles creados por otros miembros de su organización y plantillas listas para usar para sus integraciones instaladas. Después de clonar un panel, puede personalizar los widgets según su caso de uso.


{{< whatsnext desc="Guías y cursos adicionales para aprender sobre widgets:" >}}
   {{< nextlink href="/getting_started/dashboards/" >}}<u>Introducción a Dashboards</u>: recorrido para crear un panel con widgets{{< /nextlink >}}
   {{< nextlink href="https://learn.datadoghq.com/courses/dashboard-graph-widgets" >}}<u>Widgets de gráficos de Dashboard</u>: curso del centro de aprendizaje que explica cómo crear, configurar y usar widgets de gráficos de panel{{< /nextlink >}}
   {{< nextlink href="https://learn.datadoghq.com/courses/intro-dashboards" >}}<u>Introducción a Dashboards</u>: curso del centro de aprendizaje que explica cómo crear un panel en un entorno sandbox{{< /nextlink >}}
{{< /whatsnext >}}

### Agregue un widget a su panel {#add-a-widget-to-your-dashboard}

Para comenzar a usar widgets en sus paneles:

1. Vaya a la [Lista de Dashboards][1] en Datadog.
2. Haga clic en {{< ui >}}New Dashboard{{< /ui >}} o seleccione un panel existente para editarlo.
3. Haga clic en {{< ui >}}Add Widget{{< /ui >}}. Elija entre una variedad de tipos de widgets, como series temporales, gráficos de barras, tablas o flujos de eventos.
4. Configure su widget:
    - Seleccione la fuente de datos: elija métricas, registros, trazas u otras fuentes de datos.
    - Personalice la visualización: ajuste la configuración de pantalla, las unidades y los marcos de tiempo para satisfacer sus necesidades.
    - Agregue contexto: use enlaces personalizados, formato condicional y agrupación para obtener información mejorada.
5. Guarde su panel y compártalo con su equipo o externamente según sea necesario.

Para obtener más información, consulte [Configuración de widgets][3] y explore los [Tipos de widgets][4] disponibles.

### Organice widgets con pestañas {#organize-widgets-with-tabs}

A medida que los paneles crecen, use pestañas para agrupar widgets en secciones con nombre. En el modo de edición, abra el menú para compartir de un widget y seleccione **Move to tab** para asignarlo a una pestaña existente o crear una nueva. Las pestañas aparecen como una barra de navegación en la parte superior del panel, lo que permite a los usuarios navegar directamente a la sección que necesitan. Para obtener más información, consulte [Pestañas][5].

## Fuentes de datos {#data-sources}

Los widgets pueden visualizar datos de múltiples fuentes de Datadog, incluyendo:

- **APM Traces**: datos de monitoreo del rendimiento de aplicaciones
- **Eventos**: eventos personalizados, despliegues y anotaciones
- **Registros**: eventos de registro, análisis de registros y métricas basadas en registros
- **Métricas**: métricas de Infrastructure, de aplicaciones y personalizadas
- **RUM**: datos de Real User Monitoring y de pruebas Synthetic
- **SLOs**: Service Level Objectives y presupuestos de error
- **Security**: señales de seguridad y datos de cumplimiento

## Casos de uso comunes {#common-use-cases}

{{% collapse-content title="Infrastructure Monitoring" level="h3" expanded=false %}}
- Use widgets de **Series temporales** para métricas de CPU, memoria y red a lo largo del tiempo
- Use widgets de **Hostmap** para visualizar el uso de recursos en toda su infraestructura
- Use los widgets de **Lista principal** para identificar los hosts o servicios que consumen más recursos
{{% /collapse-content %}}

{{% collapse-content title="Rendimiento de aplicaciones" level="h3" expanded=false %}}
- Use los widgets de **Series temporales** para realizar un seguimiento de los tiempos de respuesta, las tasas de error y el rendimiento
- Use los widgets de **Resumen de servicios** para obtener una visión general del estado de los servicios
- Use los widgets de **Mapa de topología** para visualizar las dependencias de los servicios y el flujo de datos
{{% /collapse-content %}}

{{% collapse-content title="Inteligencia empresarial" level="h3" expanded=false %}}
- Use los widgets de **Valor de consulta** para indicadores clave de rendimiento y métricas empresariales
- Use widgets de **Funnel** para realizar un seguimiento de la conversión de usuarios a través de su aplicación
- Use widgets de **Retention** para analizar la participación y la pérdida de usuarios
{{% /collapse-content %}}

{{% collapse-content title="Incident Response" level="h3" expanded=false %}}
- Use widgets de **Alert Graph** para mostrar el historial y las tendencias de las alertas
- Use widgets de **Monitor Summary** para conocer el estado actual de las alertas en toda su infraestructura
- Use widgets de **Event Stream** para el monitoreo de eventos en tiempo real
{{% /collapse-content %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dashboard/lists/preset/1
[2]: /es/dashboards/
[3]: /es/dashboards/widgets/configuration/
[4]: /es/dashboards/widgets/types/
[5]: /es/dashboards/configure/#tabs
---
aliases:
- /es/real_user_monitoring/dashboards/performance_overview_dashboard/
- /es/real_user_monitoring/dashboards/resources_dashboard
- /es/real_user_monitoring/dashboards/mobile_dashboard
- /es/real_user_monitoring/platform/dashboards/performance_overview_dashboard/
- /es/real_user_monitoring/platform/dashboards/resources_dashboard
- /es/real_user_monitoring/platform/dashboards/mobile_dashboard
- /es/real_user_monitoring/platform/dashboards/performance
description: Visualice el rendimiento de la aplicación con Dashboards que abarcan
  Core Web Vitals, tiempos de carga, rendimiento de recursos y métricas móviles.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentación
  text: Obtenga información sobre el Explorador de RUM
title: Dashboards de rendimiento
---
## Rendimiento de aplicaciones web {#web-app-performance}


El panel de rendimiento de aplicaciones web ofrece una vista panorámica de las aplicaciones web de RUM. Muestra:

- **Core Web Vitals**: 
  Para todas las vistas, se destacan KPI de navegador adicionales: Largest Contentful Paint, First Input Delay y Cumulative Layout Shift. También está disponible otra telemetría de rendimiento, como Load Time.
- **Solicitudes y recursos XHR y Fetch**:
  Para todas las vistas, identifique los cuellos de botella cuando se carga su aplicación.
- **Tareas largas**: Eventos que bloquean el hilo principal del navegador durante más de 50ms.

{{< img src="real_user_monitoring/dashboards/dashboard-performance -web-app.png" alt="Dashboard de descripción general del rendimiento de aplicaciones web de RUM listo para usar" style="width:100%" >}}

Para obtener más información sobre los datos mostrados, consulte [Datos recopilados por RUM en el navegador][1].

## Rendimiento de aplicaciones móviles {#mobile-app-performance}


El panel de rendimiento de aplicaciones móviles ofrece una descripción general de las aplicaciones móviles de RUM. Muestra:

- **Mobile Vitals**:
  Para todas las pantallas, se destacan KPI móviles adicionales: renderizaciones lentas, ticks de CPU por segundo, fotogramas congelados y uso de memoria. También está disponible otra telemetría de rendimiento, como las sesiones sin bloqueos.
- **Análisis de recursos**:
  Para todas las pantallas, identifique los cuellos de botella cuando su aplicación solicita contenido.
- **Bloqueos y errores**:
  Identifique dónde pueden surgir bloqueos y errores en su aplicación.

{{< img src="real_user_monitoring/dashboards/dashboard-performance -mobile-app.png" alt="Dashboard de descripción general del rendimiento de aplicaciones móviles de RUM listo para usar" style="width:100%" >}}

Para obtener más información sobre los datos mostrados, consulte la documentación de cada plataforma: [iOS RUM][2], [Android RUM][3], [React Native RUM][4] y [Flutter RUM][5].

## Recursos {#resources}


El panel de recursos de RUM le ayuda a identificar qué recursos tienen el mayor impacto en su aplicación. Muestra:

- **Recursos más solicitados**:
  Visualice qué recursos se cargan más y mida su tamaño y tiempo de carga.
- **Solicitudes XHR y Fetch**:
  Distribución de las solicitudes, métodos y códigos de estado de error.
- **Tiempos de carga de recursos**:
  Monitoree las tendencias en los tiempos de los recursos (DNS Lookup, Initial Connection, Time To First Byte, Download) recopilados por el SDK del navegador.
- **Recursos de terceros**:
  Comprenda cuáles de sus recursos de terceros tienen el mayor impacto en su aplicación.

{{< img src="real_user_monitoring/dashboards/dashboard-performance-resources.png" alt="Dashboard de recursos de RUM listo para usar" style="width:100%" >}}

Para obtener más información sobre los datos mostrados, consulte [Datos recopilados por RUM en el navegador][1].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /es/real_user_monitoring/setup/data_collected/?platform=ios
[3]: /es/real_user_monitoring/setup/data_collected/?platform=android
[4]: /es/real_user_monitoring/setup/data_collected/?platform=react_native
[5]: /es/real_user_monitoring/setup/data_collected/?platform=flutter
---
aliases:
- /es/real_user_monitoring/platform/dashboards/errors_dashboard
- /es/real_user_monitoring/platform/dashboards/errors
description: Monitoree y analice los errores de RUM con paneles integrales que muestran
  tendencias de errores, usuarios afectados e información de la traza de pila.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentación
  text: Obtenga información sobre el Explorador de RUM
title: Dashboards de errores
---
## Errores de aplicaciones web {#web-app-errors}


El panel de errores de aplicaciones web de RUM proporciona información sobre los errores de sus aplicaciones. Le ayuda a enfocarse en las vistas o versiones que están generando la mayor cantidad de errores. Muestra:

- {{< ui >}}Code errors{{< /ui >}}:
  Obtenga una descripción general de qué partes de su aplicación están generando la mayor cantidad de errores. Para investigar más a fondo, consulte [Error Tracking][1] para investigar errores críticos de frontend y saber cuándo aparecen nuevos errores.
- {{< ui >}}Network errors{{< /ui >}}:
  Monitoree qué recursos están generando la mayor cantidad de errores.

{{< img src="real_user_monitoring/dashboards/dashboard-errors-web.png" alt="Dashboard de errores de aplicaciones web de RUM listo para usar" style="width:100%" >}}

Para obtener más información sobre los datos mostrados, consulte [RUM Browser Data Collected][2].

## Errores y fallas de aplicaciones móviles {#mobile-app-crashes-and-errors}


El panel de fallas y errores de aplicaciones móviles de RUM proporciona información sobre los errores de sus aplicaciones móviles. Le ayuda a enfocarse en las vistas o versiones que están generando la mayor cantidad de errores. Muestra:

- {{< ui >}}Code errors{{< /ui >}}:
  Obtenga una descripción general de qué partes de su aplicación están generando la mayor cantidad de errores. Para investigar más a fondo, consulte [Error Tracking][1] para investigar errores críticos de frontend y saber cuándo aparecen nuevos errores.
- {{< ui >}}Network errors{{< /ui >}}:
  Monitoree qué recursos están generando la mayor cantidad de errores.

{{< img src="real_user_monitoring/dashboards/dashboard-errors-mobile.png" alt="Dashboard de errores de aplicaciones móviles de RUM listo para usar" style="width:100%" >}}

Para obtener más información sobre los datos mostrados, consulte la documentación de cada plataforma: [iOS RUM][3], [Android RUM][4], [React Native RUM][5] y [Flutter RUM][6].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: /es/real_user_monitoring/setup/data_collected/?platform=browser
[3]: /es/real_user_monitoring/setup/data_collected/?platform=ios
[4]: /es/real_user_monitoring/setup/data_collected/?platform=android
[5]: /es/real_user_monitoring/setup/data_collected/?platform=react_native
[6]: /es/real_user_monitoring/setup/data_collected/?platform=flutter
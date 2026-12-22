---
aliases:
- /es/real_user_monitoring/dashboards/testing_coverage
- /es/real_user_monitoring/platform/dashboards/testing_coverage
- /es/real_user_monitoring/platform/dashboards/testing_and_deployment
description: Conozca los paneles de prueba y despliegue de RUM listos para usar.
further_reading:
- link: /real_user_monitoring/
  tag: Documentación
  text: Aprenda sobre RUM y Session Replay
- link: /synthetics/browser_tests
  tag: Documentación
  text: Obtenga más información sobre las pruebas Synthetic de navegador
- link: https://www.datadoghq.com/blog/test-coverage-monitoring-datadog/
  tag: Blog
  text: Realice un seguimiento de su cobertura de pruebas con RUM y Synthetic Monitoring
title: Dashboards de pruebas y despliegue
---
## Cobertura de pruebas {#testing-coverage}


El [panel de cobertura de pruebas de aplicaciones de Synthetics y RUM][1] utiliza datos recopilados de [RUM][2] y resultados de [pruebas de navegador][3] de Synthetic para proporcionar información sobre la cobertura de pruebas general de su aplicación. 

Puede usar este panel para responder a las siguientes preguntas:

- ¿Qué se está probando y qué no en su aplicación?
- ¿Cómo identifica las secciones más populares de su aplicación para monitorearlas continuamente?
- ¿Cómo encuentra las acciones de usuario más populares en su aplicación para agregar cobertura de pruebas de navegador? 

Muestra:

- {{< ui >}}Percentage of tested actions{{< /ui >}}: Analice la cobertura de pruebas general de su aplicación.
- {{< ui >}}Untested actions{{< /ui >}}: Explore las acciones de usuario no probadas más populares con el recuento de interacciones de usuarios reales y la cantidad de acciones cubiertas en las pruebas de navegador.

{{< img src="synthetics/dashboards/testing_coverage-2.png" alt="Panel de cobertura de pruebas de Synthetics listo para usar" style="width:100%" >}}

{{< img src="synthetics/dashboards/testing_coverage_actions_tests-1.png" alt="Secciones de acciones de RUM no probadas y principales pruebas de navegador de Synthetic que cubren acciones de RUM del panel de cobertura de pruebas de Synthetics" style="width:100%" >}}

Para obtener más información sobre los datos mostrados, consulte [Datos recopilados por RUM en navegadores][2].

## Seguimiento de despliegue web {#web-deployment-tracking}

El panel de seguimiento de despliegue de aplicaciones web de RUM le ayuda a identificar cuándo un despliegue reciente está causando problemas de rendimiento o nuevos errores dentro de su aplicación. Para usar esta función, [agregue versiones de RUM a su aplicación][4]. Este panel muestra:

- {{< ui >}}Core web vitals{{< /ui >}}:
  Para todas las vistas, se destacan tres KPI de navegador: Largest Contentful Paint, First Input Delay y Cumulative Layout Shift. También hay disponible otra telemetría de rendimiento, como Load Time.
- {{< ui >}}Errors{{< /ui >}}: 
  Vea un recuento de errores, el porcentaje de vistas con errores y explore los problemas en curso.
- {{< ui >}}Browser performance telemetry{{< /ui >}}:
Compare la telemetría de rendimiento como el tiempo de carga, las sesiones, los errores y los tiempos de carga entre diferentes servicios y versiones.

{{< img src="real_user_monitoring/dashboards/dashboard-deployment-web.png" alt="Panel de despliegue web listo para usar" style="width:100%" >}}

## Seguimiento de despliegue móvil {#mobile-deployment-tracking}

El panel de seguimiento de despliegue de aplicaciones móviles de RUM le ayuda a identificar cuándo un despliegue o lanzamiento reciente está causando problemas de rendimiento o nuevos errores dentro de su aplicación móvil. Si necesita comparar versiones directamente, utilice la sección de seguimiento de despliegue de la página de resumen de RUM.

Para usar el seguimiento de despliegue, especifique una versión de la aplicación al [inicializar el SDK de Datadog][9].

Este panel muestra:

- {{< ui >}}Crashes{{< /ui >}}: 
  Revise el recuento de bloqueos por versión, la tasa de bloqueos por versión y explore los bloqueos en curso.
- {{< ui >}}Errors{{< /ui >}}:
  Revise el recuento de errores por versión, la tasa de errores por versión y explore los errores en curso.
- {{< ui >}}Mobile vitals by version{{< /ui >}}:
  Para todas las versiones, se destacan KPI móviles adicionales: renderizaciones lentas, fotogramas congelados, tiempo de inicio de la aplicación y uso de memoria.

{{< img src="real_user_monitoring/dashboards/dashboard-deployment-mobile.png" alt="Panel de despliegue móvil listo para usar" style="width:100%" >}}

Para obtener más información sobre los datos mostrados, consulte la documentación de cada plataforma: [iOS RUM][5], [Android RUM][6], [React Native RUM][7] y [Flutter RUM][8].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dash/integration/30697/synthetics---browser-test-performance
[2]: /es/real_user_monitoring/setup/data_collected/?platform=browser
[3]: /es/synthetics/browser_tests/
[4]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=browser#initialization-parameters
[5]: /es/real_user_monitoring/setup/data_collected/?platform=ios
[6]: /es/real_user_monitoring/setup/data_collected/?platform=android
[7]: /es/real_user_monitoring/setup/data_collected/?platform=react_native
[8]: /es/real_user_monitoring/setup/data_collected/?platform=flutter
[9]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=browser#initialization-parameters
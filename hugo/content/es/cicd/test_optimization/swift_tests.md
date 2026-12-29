---
aliases:
- /es/continuous_integration/guides/rum_swift_integration
- /es/continuous_integration/integrate_tests/swift_tests
- /es/continuous_integration/tests/swift_tests
- /es/tests/swift_tests/
description: Aprenda a usar Test Optimization y RUM para conectar sus resultados de
  pruebas de Swift con sesiones de aplicación y reproducciones de sesión.
further_reading:
- link: /tests
  tag: Documentación
  text: Aprenda sobre Test Optimization
- link: /real_user_monitoring/ios
  tag: Documentación
  text: Aprenda sobre el monitoreo de RUM para iOS y tvOS
title: Instrumentación de sus pruebas de Swift con RUM
---
## Descripción general {#overview}

Asegúrese de que [Test Optimization][3] ya esté configurado para Swift.

### Compatibilidad {#compatibility}

La integración de Test Optimization - RUM está disponible para estas versiones de `dd-sdk-swift-testing` y `dd-sdk-ios`:

* `dd-sdk-swift-testing` >= 2.0.0
* `dd-sdk-ios` >= 1.10.0

## Conectar pruebas de Swift y RUM {#connect-swift-tests-and-rum}

Si vincula `dd-sdk-swift-testing` para su paquete de pruebas de IU y la aplicación que se está probando está instrumentada mediante [Real User Monitoring][1], los resultados de sus pruebas y las sesiones de aplicación y reproducciones de sesión de RUM generadas se vinculan automáticamente.

Aparece una pestaña {{< ui >}}RUM Sessions{{< /ui >}} en el panel lateral de detalles de prueba de Test Optimization.

{{< img src="ci/ci-swift-rum-session-tab.png" alt="Pestaña de sesión de navegador en detalles de prueba" style="width:100%;">}}

La sesión de RUM tiene todos los datos que [RUM recopila normalmente][2] para que pueda depurar posibles problemas en sus pruebas de iOS, como el nombre de usuario o errores inesperados.

{{< img src="ci/ci-swift-rum-session-tab-errors.png" alt="Errores de la pestaña de sesión de navegador en detalles de prueba" style="width:100%;">}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/setup/install/?platform=ios
[2]: /es/real_user_monitoring/setup/data_collected/?platform=ios
[3]: /es/tests/setup/swift/
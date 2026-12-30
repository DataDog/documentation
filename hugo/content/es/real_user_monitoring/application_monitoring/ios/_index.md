---
aliases:
- /es/real_user_monitoring/ios/mobile_and_tv_monitoring
- /es/real_user_monitoring/mobile_and_tv_monitoring/ios
description: Recopile datos de RUM y Error Tracking de sus aplicaciones para plataformas
  Apple.
further_reading:
- link: /real_user_monitoring/application_monitoring/ios/advanced_configuration
  tag: Documentación
  text: Configuración avanzada de RUM para iOS
- link: https://github.com/DataDog/dd-sdk-ios
  tag: Código fuente
  text: Código fuente de dd-sdk-ios
- link: /real_user_monitoring
  tag: Documentación
  text: Explore Datadog RUM
title: Monitoreo de plataformas Apple
---
## Descripción general {#overview}

Datadog Real User Monitoring (RUM) le permite visualizar y analizar el rendimiento en tiempo real y la actividad de los usuarios individuales de su aplicación.

## Comience a monitorear aplicaciones para plataformas Apple {#start-monitoring-apple-platform-applications}

Para comenzar con RUM para plataformas Apple, cree una aplicación y configure el SDK de iOS. El SDK de iOS de Datadog cubre todas las plataformas enumeradas en [Versiones compatibles][1].

{{< whatsnext desc="Esta sección incluye los siguientes temas:">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=ios">}}<u>Configuración</u>: agregue el SDK de iOS a su aplicación, inicialícelo, configure el consentimiento de seguimiento y habilite RUM.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/ios/error_tracking">}}<u>Informes de fallos</u>: Agregue informes de fallos, obtenga trazas de la pila desofuscadas y luego pruebe su implementación.{{< /nextlink >}}
   {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_application_startups/?platform=ios">}}<u>Monitoreo del inicio de la aplicación</u>: mida el rendimiento del inicio de la aplicación en plataformas Apple, incluido el tiempo hasta la visualización inicial y el tiempo hasta la visualización completa.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=ios">}}<u>Seguimiento de la latencia de la interfaz de usuario</u>: monitoree los tiempos de las vistas y las mobile vitals para comprender el rendimiento de su aplicación desde la perspectiva del usuario.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios">}}<u>Configuración avanzada</u>: revise los parámetros de inicialización del SDK de iOS.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=ios">}}<u>Señales de frustración</u>: identifique los puntos de mayor fricción del usuario en su aplicación para plataformas Apple.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=ios">}}<u>Seguimiento de Web View</u>: Haga un seguimiento de las vistas web y elimine los puntos ciegos en sus aplicaciones móviles.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/additional_plugins/?platform=ios">}}
  <u>Bibliotecas integradas</u>: importe bibliotecas integradas que puede utilizar para sus aplicaciones para plataformas Apple.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=ios">}}
  <u>Solución de problemas</u>: resuelva problemas comunes del SDK de iOS.{{< /nextlink >}}
{{< /whatsnext >}}

[1]: /es/real_user_monitoring/setup/install/?platform=ios#supported-versions
---
aliases:
- /es/real_user_monitoring/mobile_and_tv_monitoring/android
description: Monitoree aplicaciones de Android y Android TV con RUM para visualizar
  la actividad del usuario, hacer un seguimiento del rendimiento y analizar las experiencias
  de usuario en tiempo real.
further_reading:
- link: /real_user_monitoring/application_monitoring/android/advanced_configuration
  tag: Documentación
  text: Configuración avanzada de RUM para Android
- link: https://github.com/DataDog/dd-sdk-android
  tag: Código fuente
  text: Código fuente de dd-sdk-android
- link: /real_user_monitoring
  tag: Documentación
  text: Explore Datadog RUM
title: Monitoreo de Android y Android TV
---
## Descripción general {#overview}

Datadog Real User Monitoring (RUM) le permite visualizar y analizar el rendimiento en tiempo real y la actividad de los usuarios individuales de su aplicación.

El SDK de Android de Datadog es compatible con Android 6.0+ (nivel de API 23) y Android TV. Funciona para aplicaciones de Android escritas con Java o Kotlin.

## Comience a monitorear aplicaciones de Android {#start-monitoring-android-applications}

Para comenzar con RUM para Android, cree una aplicación y configure el SDK de Android.

{{< whatsnext desc="Esta sección incluye los siguientes temas:">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=android">}}<u>Configuración</u>: Aprenda a configurar el SDK de Android, hacer un seguimiento de eventos en segundo plano y enviar datos cuando los dispositivos están sin conexión.{{< /nextlink >}}
  {{< nextlink href="/error_tracking/frontend/mobile/android">}}<u>Informes de fallas</u>: Agregue la detección de ANR y los informes de fallas, obtenga trazas de pila desofuscadas y luego pruebe su implementación.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_application_startups/?platform=android">}}<u>Monitoreo del inicio de la aplicación</u>: Mida el rendimiento del inicio de la aplicación móvil de Android, incluido el tiempo hasta la visualización inicial y el tiempo hasta la visualización completa.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android">}}<u>Seguimiento de la latencia de la interfaz de usuario</u>: Monitoree los tiempos de las vistas y los mobile vitals para comprender el rendimiento de su aplicación desde la perspectiva del usuario.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android">}}<u>Configuración avanzada</u>: Enriquezca las sesiones de usuario, administre eventos y datos, haga un seguimiento de atributos globales y widgets personalizados, revise los parámetros de inicialización, modifique o elimine eventos de RUM y más.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=android">}}<u>Señales de frustración</u>: Identifique los principales puntos de fricción para los usuarios de su aplicación de Android.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=android">}}<u>Seguimiento de Web View</u>: Haga un seguimiento de las vistas web y elimine los puntos ciegos en sus aplicaciones móviles.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/integrated_libraries/?platform=android">}}
  <u>Bibliotecas integradas</u>: Importe bibliotecas integradas para sus aplicaciones de Android y Android TV.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=android">}}
  <u>Solución de problemas</u>: Solución de problemas comunes del SDK de Android.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/android/jetpack_compose_instrumentation">}}<u>Instrumentación de Jetpack Compose</u>: Instrumente Jetpack Compose de forma manual o automática con Datadog Gradle Plugin. {{< /nextlink >}}
{{< nextlink href="/real_user_monitoring/reference/sdk_performance_impact/?platform=android">}}<u>Impacto del SDK en el rendimiento</u>: Conozca cómo el SDK afecta el rendimiento de su aplicación. {{< /nextlink >}}
{{< /whatsnext >}}
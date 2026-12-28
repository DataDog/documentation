---
aliases:
- /es/real_user_monitoring/mobile_and_tv_monitoring/kotlin_multiplatform
description: Recopile datos de RUM y Error Tracking de sus proyectos de Kotlin Multiplatform.
further_reading:
- link: /real_user_monitoring/application_monitoring/kotlin_multiplatform/advanced_configuration
  tag: Documentación
  text: Configuración avanzada de RUM para Kotlin Multiplatform
- link: https://github.com/DataDog/dd-sdk-kotlin-multiplatform
  tag: Código fuente
  text: Código fuente para dd-sdk-kotlin-multiplatform
- link: /real_user_monitoring
  tag: Documentación
  text: Explore Datadog RUM
- link: https://www.datadoghq.com/blog/kotlin-multiplatform-sdk/
  tag: Blog
  text: Optimice aplicaciones móviles multiplataforma con Datadog RUM y soporte para
    Kotlin Multiplatform
title: Monitoreo de Kotlin Multiplatform
---
## Descripción general {#overview}

Datadog Real User Monitoring (RUM) le permite visualizar y analizar el rendimiento en tiempo real y la actividad de los usuarios individuales de su aplicación.

El SDK de Datadog para Kotlin Multiplatform es compatible con Android 5.0+ (nivel de API 21) e iOS v12+.

## Comience a monitorear aplicaciones de Kotlin Multiplatform {#start-monitoring-kotlin-multiplatform-applications}

Para comenzar con RUM para Kotlin Multiplatform, cree una aplicación y configure el SDK de Kotlin Multiplatform.

{{< whatsnext desc="Esta sección incluye los siguientes temas:">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=kotlin_multiplatform">}}<u>Configuración</u>: Aprenda a configurar el SDK de Kotlin Multiplatform, hacer un seguimiento de eventos en segundo plano y enviar datos cuando los dispositivos están sin conexión.{{< /nextlink >}}
  {{< nextlink href="/error_tracking/frontend/mobile/kotlin-multiplatform">}}<u>Informes de fallos</u>: Agregue detección de ANR e informes de fallos, obtenga trazas de la pila desofuscadas y luego pruebe su implementación.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=kotlin_multiplatform">}}<u>Configuración avanzada</u>: Enriquezca las sesiones de usuario, administre eventos y datos, haga un seguimiento de atributos globales y widgets personalizados, revise los parámetros de inicialización, modifique o elimine eventos de RUM y más.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=kotlin_multiplatform">}}<u>Seguimiento de latencia de la interfaz de usuario</u>: Supervise los tiempos de las vistas y las métricas vitales móviles para comprender el rendimiento de su aplicación desde la perspectiva del usuario.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=kotlin_multiplatform">}}<u>Señales de frustración</u>: Identifique los principales puntos de fricción para los usuarios de su aplicación de Kotlin Multiplatform.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=kotlin_multiplatform">}}<u>Seguimiento de Web View</u>: Haga un seguimiento de las vistas web y elimine los puntos ciegos en sus aplicaciones móviles.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/integrated_libraries/?platform=kotlin_multiplatform">}}
  <u>Bibliotecas integradas</u>: Importe bibliotecas integradas para sus aplicaciones de Kotlin Multiplatform.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=kotlin_multiplatform">}}
  <u>Solución de problemas</u>: Solución de problemas comunes del SDK de Kotlin Multiplatform.{{< /nextlink >}}
{{< /whatsnext >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
---
aliases:
- /es/real_user_monitoring/rum_without_limits/metrics/
description: Comprenda las métricas de rendimiento predeterminadas que están disponibles
  con RUM without Limits.
further_reading:
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/
  tag: Documentación
  text: Conserve y recupere sesiones valiosas
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
  tag: Documentación
  text: Configure filtros de retención
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/control_volumes_with_quotas/
  tag: Documentación
  text: Controle volúmenes con cuotas
- link: /real_user_monitoring/guide/retention_filter_best_practices/
  tag: Guía
  text: Prácticas recomendadas para filtros de retención
title: Métricas listas para usar
---
## Descripción general {#overview}

{{< img src="real_user_monitoring/rum_without_limits/filters-rum-measure-view.png" alt="Visualización del porcentaje de sesiones sin fallos de la aplicación Android durante cuatro semanas." style="width:90%" >}}

Datadog proporciona las siguientes métricas predeterminadas para obtener una visión general completa del estado de su aplicación a lo largo del tiempo. Para ayudar a garantizar la precisión, estas métricas se calculan antes de conservar o descartar cualquier sesión. Esto significa que incluso si conserva el 0,01 % de sus sesiones, estas métricas se calculan en función del 100 % de las sesiones ingeridas. Estas métricas impulsan el [resumen de rendimiento][1] para brindarle una visión general precisa del rendimiento de sus aplicaciones.

**Notas**:
- Todas las consultas para las siguientes métricas incluyen `@session.type:user`, excepto las métricas `rum.measure.lighthouse.*`, que provienen de auditorías de pruebas Synthetic del navegador en lugar de sesiones de usuarios reales. Consulte [auditorías de Lighthouse][5].
- Algunas métricas se capturan cuando se detecta por primera vez una sesión o una vista. Otras se capturan cuando la sesión o la vista deja de estar activa. Comparar estas métricas en ventanas de tiempo cortas puede producir proporciones inesperadas. Consulte [Cuándo se calculan las métricas](#when-metrics-are-computed).

## Dimensiones {#dimensions}

Cada métrica enumera las dimensiones que puede usar para filtrarla y agruparla. La mayoría de las dimensiones tienen un límite de cardinalidad.

{{< ui >}}Default{{< /ui >}}
: Entorno, nombre de la aplicación, nombre corto de la aplicación, ID de la aplicación, versión de la aplicación, servicio, equipo, nombre del SO, versión del SO, nombre del navegador, país y tipo de sesión.

{{< ui >}}App launch{{< /ui >}}
: Entorno, nombre de la aplicación, ID de la aplicación, versión de la aplicación, servicio, equipo, nombre del SO, versión del SO, país, modelo de dispositivo, tipo de inicio, precalentado, estado de conectividad, interfaces de conectividad y tipo de sesión.

{{< ui >}}Operations{{< /ui >}}
: Entorno, nombre de la aplicación, nombre corto de la aplicación, ID de la aplicación, versión de la aplicación, servicio, equipo, nombre del navegador, país, nombre de la operación, estado de la operación, motivo del error, nombre de la vista inicial, nombre de la vista final, si es un cierre inesperado y tipo de sesión.

{{< ui >}}Journeys{{< /ui >}}
: Entorno, nombre de la aplicación, nombre corto de la aplicación, ID de la aplicación, versión de la aplicación, servicio, equipo, nombre del navegador, país, nombre del recorrido, estado del recorrido, motivo del error, ID de metadatos del recorrido y tipo de sesión.

{{< ui >}}Percentiles breakdown{{< /ui >}}
: La métrica admite consultas de percentiles (p50, p75, p90, p95, p99).

{{< ui >}}View Name{{< /ui >}}
: La métrica se puede agrupar por nombre de vista.

{{< ui >}}Error Source{{< /ui >}}, {{< ui >}}Error Category{{< /ui >}}, {{< ui >}}Is Crash{{< /ui >}}
: La métrica se puede agrupar según el origen del error, la categoría del error o si el error es un cierre inesperado.

## Métricas {#metrics}

### Métricas de sesión {#session-metrics}

Estas métricas están disponibles para aplicaciones de navegador y móviles, excepto donde se indique lo contrario.

| Métrica | Descripción | Dimensiones |
|--------|-------------|------------|
| `rum.measure.session` | Cantidad de sesiones. | Predeterminado |
| `rum.measure.session.time_spent` | Duración de la sesión. | Predeterminado, desglose de percentiles |
| `rum.measure.session.action` | Cantidad de acciones. | Predeterminado, desglose de percentiles |
| `rum.measure.session.error` | Cantidad de errores por sesión (@session.error.count). | Predeterminado, desglose de percentiles |
| `rum.measure.session.frustration` | Cantidad de señales de frustración. | Predeterminado, desglose de percentiles |
| `rum.measure.session.inactive` | Cantidad de sesiones inactivas. | Predeterminado |
| `rum.measure.session.crash_free` | Cantidad de sesiones sin cierres inesperados. **Solo para dispositivos móviles.** | Predeterminado |
| `rum.measure.session.has_replay` | Recuento de sesiones donde el SDK informó que se registraron datos de Session Replay. Para contar las sesiones cuya reproducción se puede ver, use `rum.measure.session.is_replay_available`. | Predeterminado |
| `rum.measure.session.is_replay_available` | Recuento de sesiones donde Datadog recibió y retuvo datos de Session Replay, por lo que hay una reproducción disponible para ver. | Predeterminado |
| `rum.measure.usage.quota_blocked_sessions` | Recuento de sesiones bloqueadas después de alcanzar una [cuota de retención][3]. | Predeterminado |

### Métricas de vistas {#view-metrics}

Estas métricas están disponibles para aplicaciones de navegador y móviles, excepto donde se indique lo contrario.

| Métrica | Descripción | Dimensiones |
|--------|-------------|------------|
| `rum.measure.view` | Recuento de vistas. | Predeterminado, nombre de la vista |
| `rum.measure.view.time_spent` | Tiempo dedicado a la vista actual. | Predeterminado, desglose de percentiles, nombre de la vista |
| `rum.measure.view.loading_time` | Tiempo hasta que la página está lista y no ocurre ninguna solicitud de red ni mutación del DOM. | Predeterminado, desglose de percentiles, nombre de la vista |
| `rum.measure.view.inactive` | Recuento de vistas inactivas. | Predeterminado, nombre de la vista |
| `rum.measure.view.error_free` | Recuento de vistas sin errores. | Predeterminado, nombre de la vista |
| `rum.measure.view.crash_free` | Recuento de vistas sin cierres inesperados. **Solo para dispositivos móviles.** | Predeterminado, nombre de la vista |

### Core Web Vitals {#core-web-vitals}

Estas métricas están disponibles para aplicaciones de navegador.

| Métrica | Descripción | Dimensiones |
|--------|-------------|------------|
| `rum.measure.view.largest_contentful_paint` | Momento durante la carga de la página en el que se renderiza el objeto DOM más grande del área visible (visible en la pantalla). | Predeterminado, desglose de percentiles, nombre de la vista |
| `rum.measure.view.interaction_to_next_paint` | Duración más larga entre la interacción de un usuario con la página y el siguiente renderizado. | Predeterminado, desglose de percentiles, nombre de la vista |
| `rum.measure.view.cumulative_layout_shift` | Cumulative Layout Shift. | Predeterminado, desglose de percentiles, nombre de la vista |
| `rum.measure.view.first_contentful_paint` | Tiempo en el que el navegador renderiza por primera vez cualquier texto, imagen (incluidas las imágenes de fondo), lienzo no blanco o SVG. | Predeterminado, desglose de percentiles, nombre de la vista |

### Métricas de rendimiento móvil {#mobile-performance-metrics}

Estas métricas están disponibles para aplicaciones móviles.

| Métrica | Descripción | Dimensiones |
|--------|-------------|------------|
| `rum.measure.view.interaction_to_next_view` | Tiempo entre la última interacción del usuario en la vista anterior y el inicio de la vista actual. | Predeterminado, desglose de percentiles, nombre de la vista |
| `rum.measure.view.network_settled` | Tiempo hasta que se completa toda la actividad de red crítica para la vista (Time to Network Settled). | Predeterminado, desglose de percentiles, nombre de la vista |
| `rum.measure.view.slow_rendered` | Recuento de vistas renderizadas lentamente. | Predeterminado, nombre de la vista |
| `rum.measure.view.slow_frames_rate` | Tasa de fotogramas lentos. | Predeterminado, desglose de percentiles, nombre de la vista |
| `rum.measure.view.frozen_frame` | Recuento de fotogramas congelados. | Predeterminado, nombre de la vista |
| `rum.measure.view.frozen_frames_free` | Recuento de vistas sin fotogramas congelados. | Predeterminado, nombre de la vista |
| `rum.measure.view.refresh_rate` | Promedio de la frecuencia de actualización del usuario (FPS). | Predeterminado, desglose de percentiles, nombre de la vista |
| `rum.measure.view.cpu_ticks_per_second` | Ticks de CPU por segundo. | Predeterminado, nombre de la vista |
| `rum.measure.view.memory` | Cantidad de memoria del sistema utilizada. | Predeterminado, desglose de percentiles, nombre de la vista |

### Métricas de error {#error-metrics}

Estas métricas están disponibles para aplicaciones de navegador y móviles, excepto donde se indique lo contrario.

| Métrica | Descripción | Dimensiones |
|--------|-------------|------------|
| `rum.measure.error` | Recuento de errores. | Predeterminado, fuente del error, categoría de error, es un cierre inesperado, nombre de la vista |
| `rum.measure.error.anr` | Recuento de ANR (un congelamiento en Android). **Solo para dispositivos móviles.** | Predeterminado, fuente de error |
| `rum.measure.error.hang` | Recuento de bloqueos (congelamientos en iOS). Solo cuenta los bloqueos de más de 250 ms. **Solo para dispositivos móviles.** | Predeterminado, fuente de error |
| `rum.measure.error.hang.duration` | Duración de los bloqueos (congelamientos en iOS). Solo cuenta los bloqueos de más de 250 ms. **Solo para dispositivos móviles.** | Predeterminado, fuente de error |

### Métricas de inicio de la aplicación {#application-launch-metrics}

Estas métricas están disponibles para aplicaciones móviles.

| Métrica | Descripción | Dimensiones |
|--------|-------------|------------|
| `rum.measure.app.startup_to_initial_display` | Tiempo hasta la visualización inicial durante el inicio de la aplicación. | Inicio de la aplicación, desglose de percentiles |
| `rum.measure.app.startup_to_full_display` | Tiempo hasta la visualización completa durante el inicio de la aplicación. Requiere que su aplicación informe cuándo se muestra completamente. Consulte [Seguimiento del inicio de aplicaciones][8]. | Inicio de la aplicación, desglose de percentiles, nombre de la vista |
| `rum.measure.app.startup_time` | Tiempo de inicio de la aplicación. **Obsoleto**: los SDK de Android e iOS de la versión 3.5.0 y posteriores no recopilan la acción `application_start`, por lo que esta métrica solo obtiene datos de aplicaciones que usan versiones anteriores del SDK. Use `rum.measure.app.startup_to_initial_display` y `rum.measure.app.startup_to_full_display` en su lugar. | Predeterminado, desglose de percentiles |

### Métricas de operación y recorrido {#operation-and-journey-metrics}

Estas métricas están disponibles para aplicaciones de navegador y móviles.

| Métrica | Descripción | Dimensiones |
|--------|-------------|------------|
| `rum.measure.operation` | Recuento de operaciones. Requiere que las operaciones estén instrumentadas. Consulte [Seguimiento de operaciones críticas][7]. | Operaciones |
| `rum.measure.operation.duration` | Duración de las operaciones. Requiere que las operaciones estén instrumentadas. Consulte [Seguimiento de operaciones críticas][7]. | Operaciones, desglose de percentiles |
| `rum.measure.journey` | Recuento de recorridos. Requiere [Journey Monitoring][6]. | Recorridos |
| `rum.measure.journey.duration` | Duración de los recorridos. Requiere [Journey Monitoring][6]. | Recorridos, desglose de percentiles |

### Métricas de Lighthouse {#lighthouse-metrics}

Estas métricas están disponibles para aplicaciones de navegador. Provienen de auditorías de pruebas Synthetic del navegador en lugar de sesiones de usuarios reales. Consulte [auditorías de Lighthouse][5].

| Métrica | Descripción | Dimensiones |
|--------|-------------|------------|
| `rum.measure.lighthouse.performance` | Puntuación de la categoría de rendimiento de Lighthouse (0 a 100). | Predeterminado, desglose de percentiles, nombre de la vista |
| `rum.measure.lighthouse.accessibility` | Puntuación de la categoría de accesibilidad de Lighthouse (0 a 100). | Predeterminado, desglose de percentiles, nombre de la vista |
| `rum.measure.lighthouse.best_practices` | Puntuación de la categoría de mejores prácticas de Lighthouse (0 a 100). | Predeterminado, desglose de percentiles, nombre de la vista |
| `rum.measure.lighthouse.seo` | Puntuación de la categoría SEO de Lighthouse (0 a 100). | Predeterminado, desglose de percentiles, nombre de la vista |
| `rum.measure.lighthouse.agentic` | Puntuación de la categoría Agentic de Lighthouse (0 a 100). | Predeterminado, desglose de percentiles, nombre de la vista |
| `rum.measure.lighthouse.largest_contentful_paint` | Largest Contentful Paint medido por la auditoría de Lighthouse: tiempo hasta que se renderiza el objeto DOM más grande en el viewport. | Predeterminado, desglose de percentiles, nombre de la vista |
| `rum.measure.lighthouse.first_contentful_paint` | First Contentful Paint medido por la auditoría de Lighthouse: tiempo hasta que el navegador renderiza por primera vez cualquier texto, imagen (incluidas las imágenes de fondo), canvas no blanco o SVG. | Predeterminado, desglose de percentiles, nombre de la vista |
| `rum.measure.lighthouse.total_blocking_time` | Total Blocking Time medido por la auditoría de Lighthouse: tiempo total entre First Contentful Paint y Time to Interactive durante el cual el hilo principal estuvo bloqueado el tiempo suficiente para impedir la capacidad de respuesta a las entradas. | Predeterminado, desglose de percentiles, nombre de la vista |

## Cuándo se calculan las métricas {#when-metrics-are-computed}

Las métricas se capturan en diferentes puntos del ciclo de vida de una sesión o vista:

- {{< ui >}}On detection{{< /ui >}}: `rum.measure.session` y `rum.measure.view` se capturan cuando se detecta una sesión o vista por primera vez.
- {{< ui >}}On inactivity{{< /ui >}}: Las métricas como `rum.measure.session.inactive`, `rum.measure.session.crash_free`, `rum.measure.view.inactive` y `rum.measure.view.crash_free` se capturan cuando una sesión o vista se vuelve inactiva (es decir, cuando finaliza la sesión o vista).

Debido a que una sesión o visualización que comienza en una ventana de tiempo puede terminar en otra, comparar, en ventanas de tiempo cortas, las métricas registradas en el momento de la detección con las registradas cuando la sesión o visualización queda inactiva puede producir resultados inesperados, incluidos valores de proporción superiores al 100 %.

Por ejemplo, si muchas sesiones del día anterior siguen activas y terminan durante el día actual, la cantidad de sesiones inactivas contadas hoy puede exceder la cantidad de sesiones que comenzaron hoy. Esto significa que una proporción como la tasa de sesiones sin fallas (`rum.measure.session.crash_free` / `rum.measure.session`) puede legítimamente devolver un valor superior al 100 %; este es un comportamiento esperado.

**Recomendación**: Al calcular proporciones que combinan métricas registradas en el momento de la detección y métricas registradas cuando una sesión o visualización queda inactiva, utilice una ventana de tiempo lo suficientemente grande como para abarcar tanto el inicio como el final de la mayoría de las sesiones (por ejemplo, una semana o más).

## Próximo paso {#next-step}

Si necesita métricas de rendimiento más allá de las enumeradas anteriormente, [cree métricas personalizadas][2] a partir de sus eventos de RUM. Tanto las métricas predeterminadas como las personalizadas se calculan en función del 100% del tráfico ingerido.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/performance-monitoring
[2]: /es/real_user_monitoring/measure_health_with_metrics/create_custom_metrics/
[3]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/control_volumes_with_quotas/
[5]: /es/real_user_monitoring/application_monitoring/browser/optimizing_performance/#lighthouse-audits
[6]: /es/journey_monitoring/
[7]: /es/real_user_monitoring/track_critical_operations/
[8]: /es/real_user_monitoring/setup/enable_rum/track_application_startups/
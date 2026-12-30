---
algolia:
  tags:
  - rum
  - real user monitoring
aliases:
- /es/real_user_monitoring/installation
- /es/real_user_monitoring/faq/
- /es/real_user_monitoring/rum_without_limits/
cascade:
  algolia:
    rank: 70
description: Visualice, observe y analice el rendimiento de sus aplicaciones frontend
  tal como lo experimentan sus usuarios.
disable_sidebar: true
further_reading:
- link: /real_user_monitoring/setup/
  tag: Documentación
  text: Configurar RUM
- link: /real_user_monitoring/rum_terms_and_concepts/
  tag: Documentación
  text: Términos y conceptos de RUM
- link: /real_user_monitoring/setup/data_collected/
  tag: Documentación
  text: Datos de RUM recopilados
- link: /real_user_monitoring/guide/retention_filter_best_practices/
  tag: Guía
  text: Prácticas recomendadas para filtros de retención
- link: https://learn.datadoghq.com/courses/intro-to-rum
  tag: Centro de aprendizaje
  text: Introducción a Real User Monitoring (RUM)
- link: https://learn.datadoghq.com/courses/rum-retention-filters
  tag: Centro de aprendizaje
  text: 'Laboratorio interactivo: Filtros de retención de RUM'
- link: https://dtdg.co/fe
  tag: Foundation Enablement
  text: Únase a una sesión interactiva para obtener información a través de Real User
    Monitoring (RUM)
- link: https://www.datadoghq.com/blog/rum-without-limits/
  tag: Blog
  text: 'Presentación de RUM without Limits™: capture todo, conserve lo que importa'
- link: https://www.datadoghq.com/blog/ai-summaries-and-smart-chapters/
  tag: Blog
  text: Comprenda Session Replay más rápido con resúmenes de IA y capítulos inteligentes
- link: https://www.datadoghq.com/blog/mobile-monitoring-best-practices/
  tag: Blog
  text: Mejores prácticas para el seguimiento del rendimiento de aplicaciones móviles
- link: https://www.datadoghq.com/blog/rum-product-analytics-bridging-teams
  tag: Blog
  text: 'Del rendimiento al impacto: conectando a los equipos de frontend a través
    de un contexto compartido.'
- link: https://www.datadoghq.com/blog/rum-bits-ai/
  tag: Blog
  text: Solucione problemas con investigaciones impulsadas por IA y búsquedas en Datadog
    RUM
- link: https://app.datadoghq.com/release-notes?category=Real%20User%20Monitoring
  tag: Notas de la versión
  text: ¡Eche un vistazo a los últimos lanzamientos de Datadog RUM! (Se requiere inicio
    de sesión en la aplicación)
title: RUM y Session Replay
---
{{< learning-center-callout header="Únase a una sesión de seminario web de habilitación" hide_image="true" btn_title="Registrarse" btn_url="https://www.datadoghq.com/technical-enablement/sessions/?tags.topics-0=RUM">}}
  Descubra cómo crear acciones de usuario personalizadas adaptadas a necesidades comerciales específicas, lo que permite un seguimiento preciso del comportamiento del usuario.
{{< /learning-center-callout >}}

## ¿Qué es Real User Monitoring? {#what-is-real-user-monitoring}

{{< img src="real_user_monitoring/performance-summary-browser.png" alt="RUM Dashboard" >}}

*Real User Monitoring (RUM)* de Datadog le brinda visibilidad de extremo a extremo sobre la actividad y la experiencia en tiempo real de los usuarios individuales. RUM resuelve cuatro tipos de casos de uso para el seguimiento de aplicaciones web y móviles:

* **Rendimiento**: Realice un seguimiento del rendimiento de páginas web, pantallas de aplicaciones móviles, acciones de usuario, solicitudes de red y su código frontend.
* **Gestión de errores**: Haga un seguimiento de los errores y problemas en curso, y realice un seguimiento de ellos a lo largo del tiempo y las versiones.
* **Analytics / Usage**: comprenda quién usa su aplicación (país, dispositivo, OS), siga a usuarios individuales entre sesiones y analice cómo interactúan con su aplicación (página más visitada, clics, interacciones y uso de funciones).
* **Soporte**: Recupere toda la información relacionada con una sesión de usuario para solucionar un problema (duración de la sesión, páginas visitadas, interacciones, recursos cargados y errores).

Para obtener definiciones de sesiones, vistas, acciones y otros conceptos de RUM, y para conocer los límites técnicos que se aplican a los datos de RUM, consulte [Términos y conceptos de RUM][17].

## ¿Qué es Session Replay? {#what-is-session-replay}

*Session Replay* de Datadog le permite capturar y reproducir visualmente la experiencia del usuario en su aplicación web o móvil.

Combinado con los datos de rendimiento de RUM, Session Replay es beneficioso para la identificación, reproducción y resolución de errores, y proporciona información sobre los patrones de uso y los errores de diseño de su aplicación.

## RUM without Limits {#rum-without-limits}

{{< img src="real_user_monitoring/rum_without_limits/rum-without-limits-overview.png" alt="Panel lateral de detalles de métricas de uso estimado" style="width:90%" >}}

<div class="alert alert-info">RUM without Limits se habilita automáticamente para clientes con planes de RUM sin compromiso. Si tiene un plan de RUM con compromiso, comuníquese con su equipo de cuenta o con el <a href="/help/">soporte de Datadog</a> para habilitar esta función.</div>

RUM without Limits le brinda flexibilidad sobre sus volúmenes de sesiones de RUM al desacoplar la ingesta de datos de sesión de la retención. Esto le permite:

- Establecer dinámicamente [filtros de retención][18] desde la interfaz de usuario de Datadog sin decisiones de muestreo iniciales ni cambios de código
- Retener sesiones con errores o problemas de rendimiento y descartar las menos significativas, como aquellas con pocas interacciones de usuario

Incluso si retiene solo una fracción de sus sesiones, Datadog proporciona [métricas de rendimiento][19] para todas las sesiones ingeridas. Esto le brinda una visión general precisa y a largo plazo del estado y el rendimiento de la aplicación.

**Nota**: En el modo RUM without Limits, solo puede usar los filtros predeterminados en [Performance Monitoring Summary page][1]. Esto le permite ver todo el conjunto de datos y evita métricas de rendimiento sesgadas, ya que los datos se muestrean y hay menos tags disponibles que atributos de eventos.

Para comenzar a recopilar datos de RUM, siga las [instrucciones de configuración][15].

### Configure RUM without Limits para aplicaciones nuevas {#set-up-rum-without-limits-for-new-applications}

Cuando [instale el SDK][20]:

1. Establezca `sessionSampleRate` en 100%. Datadog recomienda esta tasa para una visibilidad óptima y precisión de las métricas.
2. Elija un `sessionReplaySampleRate` que satisfaga sus necesidades de observabilidad.
3. Para aplicaciones con [integración de APM habilitada][5], configure el porcentaje de sesiones cuyos traces de backend se ingieren con `traceSampleRate` (Browser), `traceSampler` (Android) o `sampleRate` (iOS).
4. Habilite `traceContextInjection: sampled` para permitir que los SDK de backend tomen sus propias decisiones de muestreo en las sesiones para las que el SDK de RUM decida no conservar el trace.

   <div class="alert alert-danger">Los pasos 1, 3 y 4 pueden afectar la ingesta de seguimientos de APM. Para mantener estables los volúmenes de tramos ingeridos, establezca <code>traceSampleRate</code> en el valor configurado anteriormente para <code>sessionSampleRate</code>. Por ejemplo, si usted tenía <code>sessionSampleRate</code> configurado en 10% y lo aumenta a 100% para RUM without Limits, disminuya <code>traceSampleRate</code> de 100% a 10% para ingerir la misma cantidad de traces.</div>

5. Implemente su aplicación para aplicar la configuración.

### Configure RUM without Limits para aplicaciones existentes {#set-up-rum-without-limits-for-existing-applications}

Los usuarios actuales de RUM deben volver a implementar las aplicaciones para utilizar completamente RUM without Limits. Establezca la tasa de muestreo de sesión al 100 % para todas las aplicaciones.

#### Paso 1: ajustar las tasas de muestreo {#step-1-adjust-sample-rates}

Si ya recopila replays, aumentar la tasa de muestreo de sesiones requiere reducir la tasa de muestreo de replays para recopilar la misma cantidad de replays. La tasa de muestreo de replays se aplica además de la tasa de muestreo de sesiones.

Antes:

```javascript
   sessionSampleRate: 20,
   sessionReplaySampleRate: 10,
```

Después:

```javascript
   sessionSampleRate: 100,
   sessionReplaySampleRate: 2,
```

1. Navegue a [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}} > {{< ui >}}Manage Applications{{< /ui >}}][21].
1. Haga clic en la aplicación que desea migrar.
1. Haga clic en la pestaña {{< ui >}}SDK Configuration{{< /ui >}}.
1. Establezca `sessionSampleRate` en 100%.
1. Establezca `sessionReplaySampleRate` en una tasa que permita obtener la misma cantidad de replays que antes de aumentar la tasa de muestreo de sesiones.
1. Utilice el fragmento de código generado para actualizar su código fuente y vuelva a implementar sus aplicaciones para aplicar la nueva configuración.

#### Paso 2: ajustar tracing {#step-2-adjust-tracing}

Aumentar `sessionSampleRate` puede incrementar el número de tramos de APM ingeridos, porque el SDK de RUM puede anular las decisiones de muestreo de los traces de backend para correlacionarlos con las sesiones.

Para evitarlo, establezca `traceSampleRate` en un porcentaje inferior a 100% (el `sessionSampleRate` establecido anteriormente) y establezca `traceContextInjection: sampled` para permitir que los SDK de backend tomen sus propias decisiones de muestreo en las sesiones para las que el SDK de RUM decida no conservar el trace.

#### Paso 3: crear filtros de retención {#step-3-create-retention-filters}

En las aplicaciones móviles, pueden estar en uso muchas versiones al mismo tiempo. Las versiones anteriores no necesariamente envían el 100% de las sesiones, por lo que crear nuevos filtros de retención reduce los datos disponibles en Datadog para esas versiones.

Datadog recomienda crear los mismos filtros de retención para todas las versiones de la aplicación, independientemente de si la tasa de muestreo del SDK está establecida en 100% o no. Todas las sesiones valiosas se conservan, incluso si algunas sesiones de versiones anteriores no se ingieren.

Para obtener sugerencias sobre filtros de retención y casos de uso, consulte [Prácticas recomendadas de filtros de retención][22].

## Explore Datadog RUM {#explore-datadog-rum}

Acceda a RUM navegando a [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}} > {{< ui >}}Summary{{< /ui >}}][1].

Seleccione una aplicación en la navegación superior o siga las [instrucciones de configuración][15] para agregar su primera aplicación.

{{< img src="real_user_monitoring/rum-performance-application-selector.png" alt="Seleccione una aplicación RUM" >}}

**Consejo**: Para abrir RUM desde la búsqueda global de Datadog, presione <kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd> y busque `real user monitoring`.

## Resumen de RUM {#rum-summary}

| Resumen de navegador | Resumen de aplicaciones móviles |
|---------|---------|
| {{< img src="real_user_monitoring/performance-summary-browser.png" alt="Página RUM Summary de una aplicación de navegador" >}} | {{< img src="real_user_monitoring/performance-summary-mobile-2.png" alt="Página RUM Summary de una aplicación móvil" >}} | 

La página [RUM Summary][1] proporciona información relevante y práctica para aplicaciones web y móviles. Tiene una experiencia personalizada para cada plataforma que le ayuda a:

- **Céntrese en los puntos de datos clave** por plataforma, como la latencia de la interfaz de usuario para web o los bloqueos móviles
- **Monitoree el estado de la aplicación** a través de KPI conocidos, como Core Web Vitals para aplicaciones web o la tasa de bloqueos para iOS, para evaluar la confiabilidad de la aplicación
- **Profundice en las investigaciones directamente** desde widgets interactivos sin salir de la página

Para **aplicaciones web**, use la barra de búsqueda para filtrar datos, identificar páginas lentas y acceder desde la interfaz a la página [RUM Optimization][16] para mejorar Core Web Vitals.

Para **aplicaciones móviles**, revise los bloqueos recientes en la parte inferior de la página y utilice el panel lateral [Error Tracking][6] para la resolución de problemas. Use la página [RUM Optimization][16] para mejorar las métricas de inicio de la aplicación, como time to initial display (TTID) y time to full display (TTFD).

### Tableros preconfigurados {#out-of-the-box-dashboards}

Analice información sobre sus sesiones de usuario, rendimiento, aplicaciones móviles, señales de frustración, recursos de red y errores recopilados automáticamente con [tableros de RUM preconfigurados][2].

{{< img src="real_user_monitoring/rum-out-of-the-box-dashboard.png" alt="Tablero de RUM" >}}

### Explorador de RUM y visualizaciones {#rum-explorer-and-visualizations}

Vea las sesiones de usuario en segmentos, como verificar cuándo la latencia afecta a sus clientes premium, con [visualizaciones][3]. Explore datos, guarde vistas y cree [monitors][4] en sus búsquedas personalizadas.

{{< img src="real_user_monitoring/explorer/analytics/rum_analytics.mp4" alt="Análisis de RUM" video=true >}}

### Integración con registros, APM y profiler {#integration-with-logs-apm-and-profiler}

Vea sus trazas de backend, registros y métricas de infraestructura hasta la línea exacta de código que afecta el rendimiento de su aplicación, correspondiente a las experiencias de los usuarios y los problemas reportados.

{{< img src="real_user_monitoring/connect_rum_and_traces/rum_apm_logs-2.png" alt="RUM y APM" >}}

### Error Tracking y reportes de fallos {#error-tracking-and-crash-reporting}

Reciba alertas automatizadas sobre valores atípicos y grupos de errores, tiempos de espera y fallos para reducir significativamente su MTTR con [Error Tracking][6].

{{< img src="real_user_monitoring/error_tracking/errors_rum.mp4" alt="Error Tracking de RUM" video=true >}}

### Vitals web y móviles {#web-and-mobile-vitals}

Vea las puntuaciones de rendimiento y la telemetría de [browser applications][7], como Core Web Vitals y Mobile Vitals para [iOS, iPadOS, tvOS, and visionOS][8] o [Android and Android TV applications][9].

### Seguimiento de vistas web {#web-view-tracking}

Recopile información de sus aplicaciones web nativas y explore vistas híbridas con el seguimiento de vistas web para [iOS, iPadOS, and visionOS][10] o [Android and Android TV][11].

{{< img src="real_user_monitoring/webview_tracking/webview_tracking_light.png" alt="Vistas web capturadas en una sesión de usuario en el RUM Explorer" >}}

## Explore Datadog Session Replay {#explore-datadog-session-replay}

### Reproducciones de sesiones {#session-replays}

Vea [browser recordings][12] de usuarios reales interactuando con su sitio web y establezca [privacy controls][13] para su organización.

### Developer Tools {#developer-tools}

Acceda a registros, errores e información de rendimiento activados al solucionar problemas de la aplicación mediante [Browser Dev Tools][14].


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/performance-monitoring
[2]: /es/real_user_monitoring/administer_and_extend_rum/dashboards/
[3]: /es/real_user_monitoring/investigate_problems/explore_retained_data/visualize/
[4]: /es/monitors/types/real_user_monitoring/
[5]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[6]: /es/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[7]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals
[8]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=ios#mobile-vitals
[9]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#mobile-vitals
[10]: /es/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=ios
[11]: /es/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=android
[12]: /es/session_replay/
[13]: /es/session_replay/privacy_options?platform=browser
[14]: /es/session_replay/dev_tools
[15]: /es/real_user_monitoring/setup/
[16]: https://app.datadoghq.com/rum/optimization/inspect
[17]: /es/real_user_monitoring/rum_terms_and_concepts/
[18]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[19]: /es/real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/
[20]: /es/real_user_monitoring/setup/install/?platform=browser
[21]: https://app.datadoghq.com/rum/list
[22]: /es/real_user_monitoring/guide/retention_filter_best_practices/
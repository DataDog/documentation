---
aliases:
- /es/real_user_monitoring/ai_investigations/multi_view_ai_investigation/
- /es/real_user_monitoring/ai_investigations/operation_ai_investigation/
- /es/real_user_monitoring/bits_ai/optimize_performance/
description: Inicie Bits Investigations desde las tarjetas de recomendación de RUM
  para mejorar las Core Web Vitals y el estado de sus recorridos de usuario críticos.
further_reading:
- link: /real_user_monitoring/investigate_problems/troubleshoot_with_ai/
  tag: Documentación
  text: Bits en RUM
- link: /real_user_monitoring/application_monitoring/browser/optimizing_performance/
  tag: Documentación
  text: Optimización del rendimiento
- link: /real_user_monitoring/track_critical_operations/
  tag: Documentación
  text: Seguimiento de operaciones
- link: https://www.datadoghq.com/blog/rum-operations-monitoring/
  tag: Blog
  text: Monitoree el rendimiento de los pasos críticos en los recorridos de usuario
    con operaciones de RUM
title: Optimice el rendimiento con Bits AI
---
## Descripción general {#overview}

RUM analiza sus sesiones y muestra tarjetas de recomendación que señalan las mejoras de mayor impacto en sus páginas y sus recorridos de usuario críticos. Desde cualquier tarjeta, puede iniciar una [Bits Investigation][1] que analiza el problema, incluido el código responsable cuando Source Code Integration está configurada.

Puede iniciar investigaciones desde dos lugares:

- [La página Optimization](#optimization-page), para mejorar las Core Web Vitals de una página específica
- [Operations Monitoring](#operations-monitoring), para mejorar la tasa de éxito y la latencia de una operación

## Página Optimization {#optimization-page}

La [página **Optimization**][2] muestra el rendimiento de cada página de su aplicación según una métrica determinada. Para cada página y métrica, RUM muestra tarjetas de recomendación clasificadas por impacto. Cada tarjeta describe una causa probable de bajo rendimiento, como un script que bloquea la renderización, una tarea larga en el hilo principal o un recurso lento que retrasa el Largest Contentful Paint.

Puede iniciar una Bits Investigation desde las tarjetas de recomendación para las siguientes métricas:

| Plataforma | Métricas |
|---|---|
| Navegador | Largest Contentful Paint (LCP), Interaction to Next Paint (INP) |
| Móvil | Time to Initial Display (TTID) |

### Iniciar una investigación {#start-an-investigation}

1. Vaya a la [página **Optimization**][2] y seleccione una aplicación.
2. Seleccione una página y una métrica compatible.
3. En una tarjeta de recomendación, haga clic en **Investigate**.

La Bits Investigation se abre en una nueva pestaña, limitada a la página, la métrica y el intervalo de tiempo de la tarjeta.

{{< img src="real_user_monitoring/bits_ai/optimization-recommendation-cards-2.png" alt="La página Optimization para el Largest Contentful Paint de una página muestra tarjetas de recomendación clasificadas por impacto, cada una con un botón Investigate." style="width:100%;" >}}

### Qué investiga Bits {#what-bits-investigates}

Bits compara las cargas de página lentas con las rápidas y reconstruye lo que sucedió en el tiempo previo a la métrica: qué recursos se cargaron, qué scripts se ejecutaron y qué tareas largas bloquearon el hilo principal. Cuando las solicitudes de la página están [correlacionadas con trazas de APM][3], Bits sigue las solicitudes lentas hasta sus servicios de backend. Cuando la [Source Code Integration][4] está configurada, Bits vincula el problema con los archivos y funciones responsables.

{{< img src="real_user_monitoring/bits_ai/optimization-bits-investigation.png" alt="Una Bits Investigation iniciada desde una tarjeta de recomendación de Optimization concluye que el descubrimiento tardío de la imagen principal degradó el Largest Contentful Paint de la página de inicio y presenta su impacto, una cronología y los siguientes pasos sugeridos." style="width:100%;" >}}

## Operations Monitoring {#operations-monitoring}

[Operations Monitoring][5] rastrea la tasa de éxito y la latencia de los recorridos de usuario en su aplicación, como registrarse, buscar o finalizar la compra. Cuando abre una operación, RUM muestra tarjetas de recomendación clasificadas por gravedad. Cada tarjeta cubre un tipo de problema.

### Inicie una investigación {#start-an-investigation-1}

1. Vaya a [Operations Monitoring][5] y seleccione una operación.
2. En una tarjeta de recomendación, haga clic en **Investigate**. También puede hacer clic en **Investigate with Bits** en la tabla de operaciones.

La Bits Investigation se abre en una nueva pestaña, limitada a la operación, el tipo de problema y el intervalo de tiempo de la tarjeta.

{{< img src="real_user_monitoring/bits_ai/operations-recommendation-cards.png" alt="La página de una operación en Operations Monitoring, que muestra tarjetas de recomendación para errores y tiempos de espera clasificadas por gravedad, cada una con un botón Investigate." style="width:100%;" >}}

### Qué investiga Bits {#what-bits-investigates-1}

Bits adapta su análisis al tipo de problema en la tarjeta:

| Tipo de problema | Lo que examina Bits |
|---|---|
| Errores | El desglose y la tendencia de las fallas de la operación, los principales endpoints con fallas, los atributos sobrerrepresentados en ejecuciones fallidas y las trazas de backend correlacionadas. |
| Abandono | Cuánto tiempo esperaron los usuarios antes de rendirse, qué recursos seguían cargándose cuando se fueron, a dónde navegaron después y si el abandono se concentra en un navegador, dispositivo, país o versión de aplicación en particular. |
| Cierres inesperados | Trazas de pila de las sesiones afectadas y si los cierres inesperados se concentran en una versión específica de la aplicación, un dispositivo o un sistema operativo. |
| Lentitud | Una comparación de ejecuciones lentas y rápidas para determinar si el tiempo se consume en el backend, el frontend o la carga de recursos, y luego rastrear la causa hasta la traza de backend o la tarea prolongada responsable. |
| Tiempos de espera | Si una brecha de instrumentación causa los tiempos de espera, como una definición de operación que ya no coincide con una ruta renombrada o una ruta reagrupada. Bits verifica esto antes de investigar el rendimiento. |

{{< img src="real_user_monitoring/bits_ai/operations-bits-investigation.png" alt="Una Bits Investigation iniciada desde una tarjeta de recomendación de Operations Monitoring concluye que el agotamiento del límite de solicitudes de una API de pagos de terceros interrumpió el proceso de pago y presenta su impacto, una cronología y los siguientes pasos sugeridos." style="width:100%;" >}}

## Después de la investigación {#after-the-investigation}

Las investigaciones iniciadas desde RUM son Bits Investigations estándar. Usted puede:

- Encuéntrelas más tarde en la [lista de Bits Investigations][6] y compártalas con su equipo.
- [Envíe comentarios][7] que Bits tomará en cuenta en futuras investigaciones.
- Envíe la investigación a [Bits Code][8] para generar un cambio de código sugerido o abrir una solicitud de extracción.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/bits_ai/bits_investigation/
[2]: https://app.datadoghq.com/rum/optimization
[3]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[4]: /es/source_code/
[5]: /es/real_user_monitoring/track_critical_operations/
[6]: https://app.datadoghq.com/bits-ai/investigations
[7]: /es/bits_ai/bits_investigation/improve_accuracy/
[8]: /es/bits_ai/bits_code/
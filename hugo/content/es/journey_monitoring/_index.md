---
description: Haga un seguimiento y analice los flujos críticos de usuario para solucionar
  problemas de experiencia de usuario y técnicos.
further_reading:
- link: https://www.datadoghq.com/blog/journey-monitoring/
  tag: Blog
  text: Haga un seguimiento de los recorridos críticos de usuario con Datadog Journey
    Monitoring
- link: https://www.datadoghq.com/blog/coordinate-product-launches-with-datadog/
  tag: Blog
  text: Coordine los lanzamientos de productos con Datadog
title: Journey Monitoring
---
## ¿Qué es Journey Monitoring? {#what-is-journey-monitoring}

Journey Monitoring le permite hacer un seguimiento del estado de los flujos críticos de usuario, como el inicio de sesión, el proceso de pago o la transmisión de medios, todo desde un solo lugar. Para cualquier flujo, usted puede responder:

- ¿Están los usuarios experimentando fricción?
- ¿Qué tan rápido y confiable es el rendimiento?
- ¿Provienen los problemas del frontend, la red o el backend?

Un *recorrido* representa un flujo de usuario desde un inicio definido hasta un fin definido. Journey Monitoring combina datos de [Real User Monitoring (RUM)][1], [Synthetic Monitoring & Testing][2], [Product Analytics][3] y [Session Replay][4] en una vista compartida para los equipos de ingeniería, producto y operaciones.

{{< img src="journey_monitoring/journey-monitoring-map-3.png" alt="El mapa de Journey Monitoring muestra un catálogo de recorridos a la izquierda con métricas de tráfico y conversión, y un mapa de flujo visual a la derecha que muestra las rutas de los usuarios entre las vistas y acciones de la aplicación." style="width:100%;" >}}

## Requisitos previos {#prerequisites}

Journey Monitoring requiere una prueba activa o una suscripción paga a al menos uno de los siguientes productos:

- **[Product Analytics][3]**: Proporciona el volumen de inicios, el volumen de conversiones, la tasa de conversión y el tiempo promedio de conversión.
- **[RUM without Limits&trade;][5]**: Proporciona [errores de frontend][17] y datos de rendimiento de [Critical Operations][11].
- **[Synthetic Browser Tests][6] o [Synthetic Mobile Tests][7]**: Proporciona datos de tiempo de actividad de un [conjunto de pruebas Synthetic][12].

<div class="alert alert-info">Las aplicaciones con RUM habilitado tienen Product Analytics Preview activada de forma predeterminada. Preview conserva los eventos de Product Analytics durante una ventana móvil de 30 días. Deshabilitar Product Analytics también deshabilita Product Analytics Preview. Si tiene preguntas, comuníquese con el soporte de Datadog en <a href="mailto:support@datadoghq.com">support@datadoghq.com</a>.</div>

## Cómo se estructuran los recorridos {#how-journeys-are-structured}

### RUM y Product Analytics {#rum-and-product-analytics}

Si RUM está habilitado y tiene acceso a Product Analytics mediante Preview, una prueba o una suscripción paga, defina el recorrido con eventos de acción o vista. Un recorrido puede incluir [variantes][8] que representan secuencias específicas de eventos intermedios entre su inicio y su fin. Las variantes requieren una prueba o una suscripción paga de Product Analytics.

{{< img src="journey_monitoring/journey-monitoring-explainer-diagram-final.png" alt="Diagrama de un recorrido con un evento de inicio, un evento de fin y tres variantes, monitoreado por RUM y Product Analytics en el entorno en vivo y por pruebas Synthetic en el entorno sintético." style="width:100%;" >}}

### Solo Synthetics {#synthetics-only}

Si RUM y Product Analytics no están habilitados, los conjuntos de pruebas Synthetic aparecen automáticamente como recorridos. En esta configuración, el conjunto de pruebas define el recorrido. Cree otro conjunto de pruebas para agregar un recorrido.

## Comience {#get-started}

Siga [Configurar recorridos][13] para definir un recorrido basado en eventos, agregar variantes, vincular Critical Operations y agregar [Synthetic test coverage][16]. Cree un recorrido manualmente o comience desde un [recorrido sugerido][9].

## Indicadores clave de desempeño {#key-performance-indicators}

Los recorridos basados en eventos informan el [volumen de inicios, volumen de conversión, tasa de conversión y tiempo de conversión][10]. Los recorridos con cobertura Synthetic también informan el [tiempo de actividad][15]. El acceso al producto determina la fuente de datos, el período de retención y el cálculo de cada KPI.

## API {#api}

Utilice la [Journey Monitoring API][14] para consultar, crear, actualizar y eliminar recorridos.

## ¿Qué sigue? {#whats-next}

{{< whatsnext desc="Explore Journey Monitoring:" >}}
   {{< nextlink href="/journey_monitoring/configuring_journeys/" >}}<strong>Configurar recorridos</strong>: Defina un recorrido y agregue cobertura técnica.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/variants/" >}}<strong>Variants</strong>: Rastree y compare las diferentes rutas que siguen los usuarios a través de un recorrido.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/overview/" >}}<strong>Journey Overview</strong>: Comprenda el estado de un recorrido y sus relaciones con recorridos ascendentes y descendentes.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/map/" >}}<strong>Map</strong>: Visualice todos sus recorridos y sus métricas de tráfico y conversión.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/suggested_journeys/" >}}<strong>Suggested Journeys</strong>: Obtenga sugerencias de recorridos generadas automáticamente basadas en el comportamiento real del usuario en su aplicación.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/status/" >}}<strong>Status</strong>: Comprenda el estado técnico de un recorrido según Critical Operations y los objetivos de nivel de servicio (SLO) del conjunto de pruebas Synthetic.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/details_report/" >}}<strong>Details Report</strong>: Analice el tráfico, la conversión, los errores y el tiempo de actividad de un recorrido en un informe unificado.{{< /nextlink >}}
{{< /whatsnext >}}

[1]: /es/real_user_monitoring/
[2]: /es/synthetics/
[3]: /es/product_analytics/
[4]: /es/session_replay/
[5]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/
[6]: /es/synthetics/browser_tests/
[7]: /es/synthetics/mobile_app_testing/
[8]: /es/journey_monitoring/variants/
[9]: /es/journey_monitoring/suggested_journeys/
[10]: /es/journey_monitoring/details_report/#traffic-and-conversion-trends
[11]: /es/real_user_monitoring/track_critical_operations/
[12]: /es/synthetics/test_suites/
[13]: /es/journey_monitoring/configuring_journeys/
[14]: /es/api/latest/dem/
[15]: /es/journey_monitoring/details_report/#test-suite-and-journey-coverage
[16]: /es/journey_monitoring/configuring_journeys/#step-3-add-synthetic-test-coverage
[17]: /es/error_tracking/

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
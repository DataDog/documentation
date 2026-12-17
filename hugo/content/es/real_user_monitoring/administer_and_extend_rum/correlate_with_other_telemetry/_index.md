---
aliases:
- /es/real_user_monitoring/correlate_with_other_telemetry/
description: Aprenda a conectar Eventos de RUM con la telemetría recopilada por otros
  productos de Datadog.
further_reading:
- link: /logs/guide/ease-troubleshooting-with-cross-product-correlation/
  tag: Documentación
  text: Facilite la resolución de problemas con la correlación entre productos
- link: https://www.datadoghq.com/blog/unify-apm-rum-datadog/
  tag: Blog
  text: Correlacione eventos de RUM y telemetría de APM para obtener visibilidad de
    pila completa
title: Correlacionar RUM con otra telemetría
---
Correlacionar datos de varios productos de Datadog proporciona contexto para ayudar a estimar el impacto comercial y encontrar la causa raíz de un problema con unos pocos clics. Configure conexiones entre los datos entrantes para facilitar los pivots en sus exploradores y paneles.

## Correlacione RUM y Agent Observability {#correlate-rum-and-agent-observability}

Correlacione sesiones de RUM con trazas de Agent Observability para ver cómo su aplicación web interactúa con agentes de IA, desde las interacciones del usuario en el frontend hasta el procesamiento de IA en el backend. Para configurarlo, consulte [Correlacionar Agent Observability con RUM][4].

## Correlacione RUM y registros de frontend {#correlate-rum-and-frontend-logs}

Correlacione los datos recopilados de las sesiones de usuario y los eventos de vista con registros para obtener información más profunda sobre el comportamiento de la aplicación y simplificar la resolución de problemas. Para configurarlo, consulte [Correlacionar RUM y registros de frontend][1].

{{< img src="real_user_monitoring/correlate_rum_and_logs/rum_browser_logs.png" alt="Registros del navegador en una acción de RUM" style="width:100%;" >}}

## Correlacione RUM y pruebas Synthetic {#correlate-rum-and-synthetic-tests}

Siga los datos de las pruebas Synthetic directamente hasta las causas raíz investigando los eventos de RUM relacionados. [Correlacionar RUM y pruebas Synthetic][3] para tener una mejor visibilidad de sus pruebas Synthetic.

{{< img src="synthetics/guide/rum_in_synthetics/sessions_details_panel.png" alt="Panel lateral de detalles de sesiones" style="width:100%;" >}}

## Correlacione RUM y trazas {#correlate-rum-and-traces}

Para conectar eventos de RUM de frontend con trazas de backend, consulte [Rastrear trazas de frontend a backend][2].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/administer_and_extend_rum/correlate_with_other_telemetry/logs/
[2]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[3]: /es/real_user_monitoring/administer_and_extend_rum/correlate_with_other_telemetry/synthetics/
[4]: /es/real_user_monitoring/administer_and_extend_rum/correlate_with_other_telemetry/llm_observability/
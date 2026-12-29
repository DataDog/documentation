---
cascade:
  algolia:
    category: Guide
    rank: 20
    subcategory: Monitor Guides
description: Guías que cubren las mejores prácticas para monitores, su configuración,
  la solución de problemas y los casos de uso avanzados del monitoreo de Datadog.
disable_toc: true
private: true
title: Guías de monitores
---
{{< whatsnext desc="Introducción:" >}}
    {{< nextlink href="monitors/guide/monitor_best_practices" >}}Mejores prácticas de monitores{{< /nextlink >}}
    {{< nextlink href="monitors/guide/how-to-set-up-rbac-for-monitors" >}}Cómo configurar RBAC para monitores{{< /nextlink >}}
    {{< nextlink href="monitors/guide/monitor_aggregators" >}}Agregadores de monitores{{< /nextlink >}}
    {{< nextlink href="monitors/guide/history_and_evaluation_graphs" >}}Historial de monitores y gráfico de evaluación{{< /nextlink >}}
    {{< nextlink href="monitors/guide/why-did-my-monitor-settings-change-not-take-effect" >}}Los cambios en la configuración del monitor no surten efecto{{< /nextlink >}}
    {{< nextlink href="monitors/guide/recovery-thresholds" >}}Umbrales de recuperación{{< /nextlink >}}
    {{< nextlink href="monitors/guide/alert_aggregation" >}}Agregación de alertas{{< /nextlink >}}
    {{< nextlink href="monitors/guide/notification-message-best-practices" >}}Mejores prácticas para mensajes de notificación{{< /nextlink >}}
    {{< nextlink href="monitors/guide/baseline-monitors-and-bits-detection" >}}Comparar monitores de línea base y Bits Detection{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Tutorial:" >}}
    {{< nextlink href="monitors/guide/create-cluster-alert" >}}Crear alertas de clúster para monitores de métricas{{< /nextlink >}}
    {{< nextlink href="monitors/types/synthetic_monitoring" >}}Cómo crear monitores en pruebas Synthetic{{< /nextlink >}}
    {{< nextlink href="monitors/guide/reduce-alert-flapping" >}}Reducir la oscilación de alertas{{< /nextlink >}}
    {{< nextlink href="monitors/guide/clean_up_monitor_clutter" >}}Limpiar el desorden de monitores{{< /nextlink >}}
    {{< nextlink href="monitors/guide/troubleshooting-monitor-alerts" >}}Solución de problemas de alertas de monitor{{< /nextlink >}}
    {{< nextlink href="monitors/guide/troubleshooting-no-data" >}}Solución de problemas de «No Data» en monitores{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Configuración de monitor:" >}}
    {{< nextlink href="monitors/guide/best-practices-for-live-process-monitoring" >}}Prácticas recomendadas para Live Process Monitoring{{< /nextlink >}}
    {{< nextlink href="monitors/guide/non_static_thresholds" >}}Cómo monitorear umbrales no estáticos{{< /nextlink >}}
    {{< nextlink href="monitors/guide/relative-thresholds" >}}Umbrales relativos{{< /nextlink >}}
    {{< nextlink href="monitors/guide/anomaly-monitor" >}}Monitores de anomalías{{< /nextlink >}}
    {{< nextlink href="monitors/guide/monitoring-sparse-metrics" >}}Monitoreo de métricas dispersas{{< /nextlink >}}
    {{< nextlink href="monitors/guide/monitor-arithmetic-and-sparse-metrics" >}}Aritmética de monitores y métricas dispersas{{< /nextlink >}}
    {{< nextlink href="monitors/guide/monitoring-available-disk-space" >}}Monitoreo del espacio en disco disponible{{< /nextlink >}}
    {{< nextlink href="monitors/guide/adjusting-no-data-alerts-for-metric-monitors" >}}Ajuste de alertas de "No Data" para monitores de métricas{{< /nextlink >}}
    {{< nextlink href="monitors/guide/how-to-update-anomaly-monitor-timezone" >}}Cómo actualizar un monitor de detección de anomalías para tener en cuenta la zona horaria local{{< /nextlink >}}
    {{< nextlink href="/monitors/guide/custom_schedules" >}}Agregue programaciones personalizadas para ajustar las frecuencias de evaluación de los monitores{{< /nextlink >}}
    {{< nextlink href="monitors/guide/as-count-in-monitor-evaluations" >}}Evaluaciones de monitores as_count(){{< /nextlink >}}
    {{< nextlink href="monitors/guide/template-variable-evaluation" >}}Evaluación de variables de plantilla{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Tiempos de inactividad:" >}}
    {{< nextlink href="/monitors/guide/scoping_downtimes" >}}Alcance de los tiempos de inactividad{{< /nextlink >}}
    {{< nextlink href="monitors/guide/prevent-alerts-from-monitors-that-were-in-downtime" >}}Evitar alertas de monitores que estuvieron en tiempo de inactividad{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="API:" >}}
    {{< nextlink href="monitors/guide/monitor_api_options" >}}Opciones de la API de monitores{{< /nextlink >}}
    {{< nextlink href="monitors/guide/on_missing_data" >}}Migración a la configuración On Missing Data{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Casos de uso específicos:" >}}
    {{< nextlink href="monitors/guide/alert-on-no-change-in-value" >}}Alertar cuando no hay cambios en el valor{{< /nextlink >}}
    {{< nextlink href="monitors/guide/monitor-for-value-within-a-range" >}}Monitoreo de rangos{{< /nextlink >}}
    {{< nextlink href="monitors/guide/set-up-an-alert-for-when-a-specific-tag-stops-reporting" >}}Configurar una alerta para cuando una etiqueta específica deja de informar{{< /nextlink >}}
    {{< nextlink href="monitors/guide/monitor-ephemeral-servers-for-reboots" >}}Monitoree los servidores efímeros para detectar reinicios{{< /nextlink >}}
    {{< nextlink href="monitors/guide/integrate-monitors-with-statuspage" >}}Integre los monitores con Statuspage{{< /nextlink >}}
    {{< nextlink href="monitors/guide/github_gating" >}}Condicionar las implementaciones de GitHub Actions a los monitores de Datadog{{< /nextlink >}}
    {{< nextlink href="monitors/guide/add-a-minimum-request-threshold-for-error-rate-alerts" >}}Agregue un umbral mínimo de solicitudes para las alertas de tasa de error{{< /nextlink >}}
    {{< nextlink href="monitors/guide/composite_use_cases" >}}Casos de uso de monitores composite{{< /nextlink >}}
{{< /whatsnext >}}
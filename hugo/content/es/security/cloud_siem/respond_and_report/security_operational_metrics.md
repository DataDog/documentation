---
aliases:
- /es/security/cloud_siem/security_operational_metrics
disable_toc: false
further_reading:
- link: security/cloud_siem/triage_and_investigate/investigate_security_signals
  tag: Documentación
  text: Investigue las Security Signals de Cloud SIEM
- link: getting_started/dashboards
  tag: Documentación
  text: Primeros pasos con dashboards
- link: getting_started/monitors
  tag: Documentación
  text: Primeros pasos con seguimientos
- link: metrics/summary/
  tag: Documentación
  text: Obtenga más información sobre el Metrics Catalog
title: Métricas operativas de Security
---
## Descripción general {#overview}

Cloud SIEM proporciona métricas operativas de seguridad para ayudarle a determinar la eficacia de su equipo en la respuesta y resolución de amenazas de seguridad para sus entornos en la nube. Estas métricas se muestran en el [panel de Cloud SIEM][1] preconfigurado y se envían en los [informes de resumen semanal][2] de Cloud SIEM. También puede crear paneles y monitores para ellas.

{{< img src="security/security_monitoring/secops_metrics.png" alt="La sección de métricas operativas de seguridad del panel Cloud SIEM Overview" style="width:100%;" >}}

## Métricas operativas {#operational-metrics}

`datadog.security.siem_signal.time_to_detect`
: **Nombre**: Tiempo de detección (TTD)
: **Descripción**: El tiempo (en segundos) entre el momento en que se activa un registro coincidente y el momento en que se genera una señal.
: **Tipo de métrica**: [DISTRIBUTION][3]

`datadog.security.siem_signal.time_to_acknowledge`
: **Nombre**: Tiempo de reconocimiento (TTA)
: **Descripción**: El tiempo (en segundos) entre el momento en que se activa una señal y el momento en que comienza una investigación sobre la señal.
: **Tipo de métrica**: [DISTRIBUTION][3]

`datadog.security.siem_signal.time_to_investigate`
: **Nombre**: Tiempo de investigación (TTI)
: **Descripción**: El tiempo (en segundos) entre el momento en que comienza una investigación sobre la señal y el momento en que se archiva la señal.
: **Tipo de métrica**: [DISTRIBUTION][3]

`datadog.security.siem_signal.time_to_resolve`
: **Nombre**: Tiempo de resolución (TTR)
: **Descripción**: El tiempo (en segundos) que toma archivar una señal, comenzando desde el momento en que se le notifica por primera vez sobre la detección.
: **Tipo de métrica**: [DISTRIBUTION][3]

## Cómo se calculan las métricas {#how-the-metrics-are-calculated}

Las métricas TTD, TTA y TTR se calculan en función de estas marcas de tiempo:

1. La marca de tiempo (`T0`) del registro que activa una señal de seguridad.
1. La marca de tiempo (`T1`) de cuando se genera la señal.
1. La marca de tiempo (`T2`) de cuando el estado de la señal cambia a `under_review`.
1. La marca de tiempo (`T3`) de cuando el estado de la señal cambia a `archived`.

| Métrica                                                                          | Cómo se calcula la métrica |
|---------------------------------------------------------------------------------|------------------------------|
| Tiempo de detección (TTD)<br>`datadog.security.siem_signal.time_to_detect`           | `T1 - T0`                    |
| Tiempo de reconocimiento (TTA)<br>`datadog.security.siem_signal.time_to_acknowledge` | `T2 - T1`                    |
| Tiempo de investigación (TTI)<br>`datadog.security.siem_signal.time_to_investigate` | `T3 - T2`                    |
| Tiempo de resolución (TTR)<br>`datadog.security.siem_signal.time_to_resolve`         | `T3 - T1`                    |

## Explore, visualice y monitoree las métricas {#explore-visualize-and-monitor-the-metrics}

Utilice el [Metrics Catalog][3] para ver los metadatos y las etiquetas de las métricas operativas. También puede ver cuáles dashboards, notebooks, seguimientos y SLOs están utilizando esas métricas.

Utilice etiquetas para filtrar las métricas por equipos, fuentes y entornos específicos. Luego puede crear [paneles][5] para esas métricas a fin de visualizar los datos o crear [monitores][6] para alertarlo si las métricas superan un umbral especificado.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dash/integration/30378/cloud-siem-overview
[2]: https://app.datadoghq.com/security/configuration/reports
[3]: /es/metrics/types/?tab=distribution#metric-types
[4]: https://app.datadoghq.com/metric/catalog?filter=datadog.security.siem&window=604800
[5]: /es/getting_started/dashboards/
[6]: /es/getting_started/monitors/
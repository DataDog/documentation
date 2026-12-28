---
aliases:
- /es/real_user_monitoring/bits_ai/investigate_regressions/
description: Inicie una Bits Investigation a partir de una anomalía en un gráfico
  vital de RUM, o deje que Bits investigue automáticamente las alertas de seguimiento
  de RUM.
further_reading:
- link: /real_user_monitoring/investigate_problems/troubleshoot_with_ai/
  tag: Documentación
  text: Bits en RUM
- link: /bits_ai/bits_investigation/investigate_issues/
  tag: Documentación
  text: Investigue problemas con Bits Investigation
- link: /monitors/types/real_user_monitoring/
  tag: Documentación
  text: Seguimientos de RUM
- link: https://www.datadoghq.com/blog/rum-bits-ai/
  tag: Blog
  text: Solucione problemas con investigaciones y búsquedas impulsadas por IA en Datadog
    RUM
title: Investigue regresiones y Alerts con Bits AI
---
## Descripción general {#overview}

Cuando una métrica de rendimiento se degrada repentinamente, puede llegar a la causa raíz de dos maneras:

- [Investigue una anomalía](#investigate-an-anomaly-on-a-vital-chart) que RUM detecta en un gráfico de métricas vitales.
- [Habilite las investigaciones automáticas](#automatically-investigate-rum-monitor-alerts) en sus seguimientos de RUM, para que Bits comience a investigar tan pronto como un seguimiento emita una alerta.

## Investigue una anomalía en un gráfico vital {#investigate-an-anomaly-on-a-vital-chart}

RUM ejecuta la detección de anomalías en los gráficos de Core Web Vitals de la página de resumen de RUM para aplicaciones de navegador. Cuando una métrica vital se degrada inesperadamente, RUM resalta el intervalo de tiempo de la anomalía en el gráfico y muestra un botón de **Anomalía · Investigar** debajo de él.

{{< img src="real_user_monitoring/bits_ai/anomaly-investigate.png" alt="Un gráfico de First Contentful Paint con una ventana anómala resaltada en rosa y un botón de Anomalía · Investigar debajo del gráfico." style="width:50%;" >}}

Para iniciar una investigación, haga clic en **Anomalía · Investigar**. Se abre una Bits Investigation en una nueva pestaña con la métrica vital, la consulta y vista activas, el marco de tiempo del gráfico y el inicio y fin de la anomalía. Bits compara la ventana anómala con los períodos circundantes para explicar qué cambió y qué versiones, páginas o segmentos de usuarios se vieron afectados.

**Nota**: Solo se resaltan las degradaciones, como un aumento en Largest Contentful Paint o Cumulative Layout Shift. Las mejoras no se marcan como anomalías.

## Investigue automáticamente las alertas del seguimiento de RUM {#automatically-investigate-rum-monitor-alerts}

Bits Investigation es compatible con [seguimientos de RUM][1]. Incluya monitores de RUM en un contexto de Autonomous Ops para que Bits pueda clasificar sus alertas e investigar problemas que requieran atención.

Para configurar investigaciones automáticas para monitores de RUM, [cree un contexto de Autonomous Ops][2]. Elija **Watch monitor alerts** e ingrese una etiqueta o consulta que coincida con los monitores de RUM que desea que Bits vigile.

<div class="alert alert-info">Si tiene monitores inscritos individualmente en investigaciones automáticas fuera de Autonomous Ops, consulte <a href="/bits_ai/bits_settings/#legacy-monitor-investigations">Investigaciones de monitores heredados</a>.</div>

También puede iniciar una investigación manualmente desde una alerta individual de un seguimiento de RUM. Para conocer todos los puntos de entrada disponibles y las condiciones que activan las investigaciones automáticas, consulte [Investigar problemas][3].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/monitors/types/real_user_monitoring/
[2]: /es/bits_ai/bits_autonomous_operations/#create-a-scope
[3]: /es/bits_ai/bits_investigation/investigate_issues/#enable-automatic-investigations
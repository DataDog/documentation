---
aliases:
- /es/bits_ai/bits_ai_sre/investigate_alerts/
- /es/bits_ai/bits_investigation/investigate_alerts/
- /es/bits_ai/bits_ai_sre/investigate_issues/
description: Utilice Bits Investigation para investigar automáticamente las alertas
  de monitor y proporcionar un análisis de causa raíz para una resolución de incidentes
  más rápida.
further_reading:
- link: https://www.datadoghq.com/blog/bits-ai-sre-deeper-reasoning
  tag: Blog
  text: 'Conozca la nueva Bits Investigation: razonamiento más profundo, dos veces
    más rápido'
- link: https://www.datadoghq.com/blog/rum-bits-ai/
  tag: Blog
  text: Solucione problemas con investigaciones y búsquedas impulsadas por IA en Datadog
    RUM
title: Investigue problemas
---
## Inicie una Bits Investigation {#start-a-bits-investigation}

Puede configurar Bits para investigar problemas automáticamente creando un contexto de Autonomous Ops. Para obtener más detalles, consulte [Investigaciones automáticas](#enable-automatic-investigations).

También puede iniciar una investigación manualmente desde los siguientes lugares:

- [Alertas de monitor](#manual-monitor-alerts)
- [Pruebas Synthetic](#synthetic-tests)
- [Real User Monitoring](#real-user-monitoring)
- [Error Tracking](#error-tracking)
- [Bits Chat](#general-prompt)

Para iniciar investigaciones desde asistentes de IA, aplicaciones o la línea de comandos, consulte [MCP, API, CLI](/bits_ai/bits_investigation/mcp_api_cli/).

### Investigaciones automáticas {#enable-automatic-investigations}

Configure investigaciones automáticas con un contexto de [Autonomous Ops][25]. Un contexto define los recursos, las alertas de monitor o los canales de Slack que Bits supervisa, junto con la guía para clasificar e investigar problemas.

1. Vaya a [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Scopes{{< /ui >}}][5] y haga clic en {{< ui >}}Create scope{{< /ui >}}.
1. Elija el tipo de contexto y configure su cobertura. Para la cobertura basada en monitores, seleccione {{< ui >}}Watch monitor alerts{{< /ui >}} e ingrese una etiqueta o consulta para los monitores que Bits debe supervisar.
1. Agregue orientación y configure las notificaciones de Slack, luego haga clic en {{< ui >}}Create Scope{{< /ui >}}.

Para conocer todos los tipos de contexto y opciones de configuración, consulte [Crear un contexto][24]. Bits clasifica las alertas en el contexto e investiga los problemas que requieren atención. Revise los resultados en [{{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Runs{{< /ui >}}][26].

<div class="alert alert-info">Utilice <a href="https://app.datadoghq.com/bits/settings/legacy-monitor-investigations">Bits AI Settings &gt; Legacy Monitor Investigations</a> solo para administrar los monitores para los cuales habilitó previamente las investigaciones automáticas de forma individual. Utilice contextos para configurar nuevas investigaciones automáticas. Para obtener más detalles, consulte <a href="/bits_ai/bits_settings/#legacy-monitor-investigations">Investigaciones de monitores heredados</a>.</div>

### Alertas de monitor {#manual-monitor-alerts}

Puede iniciar una investigación sobre una alerta de monitor individual o un evento de advertencia desde los siguientes lugares:

- **Página de estado del monitor**: En la página de estado de un [monitor admitido](#supported-monitors), haga clic en {{< ui >}}Investigate with Bits Investigation{{< /ui >}} en la esquina superior derecha.
- **Panel lateral de eventos del monitor**: En el panel lateral de eventos de un monitor admitido, haga clic en {{< ui >}}Investigate with Bits Investigation{{< /ui >}}.
- **Slack**: En Slack, responda a una notificación de monitor con `@Datadog Investigate this alert`. Esto requiere que [conecte su espacio de trabajo de Slack a Bits Investigation][8].

<div class="alert alert-info">Para recibir los hallazgos de la investigación en Microsoft Teams, <a href="/bits_ai/bits_investigation/configure/#microsoft-teams">envíe notificaciones de monitor a un canal de Microsoft Teams</a>.</div>

#### Monitores admitidos {#supported-monitors}

Bits puede ejecutar investigaciones en los siguientes tipos de monitores:
  - Métrica
  - Anomalía
  - Pronóstico
  - Integración
  - Valor anómalo
  - Logs
  - APM (solo tipo `APM Metrics`; `Trace Analytics` no es compatible)
  - Composites. Para investigaciones automáticas:
    - Al menos un monitor secundario debe ser de un tipo admitido.
    - Los monitores secundarios de métricas y registros solo cuentan si el monitor secundario tiene una etiqueta `service`, o si su consulta filtra o agrupa por `service`.
  - SLOs
  - Pruebas de Synthetics API y Browser
  - RUM

### Pruebas Synthetic {#synthetic-tests}

Cuando un monitor de prueba Synthetic Browser o API se activa, puede iniciar una Bits investigation para identificar la causa raíz. Bits analiza los resultados y el historial de las pruebas Synthetic junto con trazas, registros y métricas. Presenta una causa raíz probable e identifica si el error refleja una regresión real o una configuración incorrecta.

#### Desde la página de detalles de la prueba Synthetic {#from-the-synthetic-test-details-page}

1. En la página [Synthetic Tests][18], abra la prueba Synthetic que desea investigar y vaya a la sección {{< ui >}}Timeline{{< /ui >}}.
1. Seleccione el evento {{< ui >}}Alert Triggered{{< /ui >}} para la ejecución de prueba fallida.
1. Haga clic en {{< ui >}}Investigate with Bits{{< /ui >}}.

La investigación se abre en una página nueva, y también puede verla desde la página de detalles de la prueba después de que se ejecute.

#### Desde un monitor sintético {#from-a-synthetic-monitor}

Los monitores sintéticos admiten los mismos puntos de entrada basados en monitores que otros tipos de monitores compatibles. Consulte [Alertas de monitor](#manual-monitor-alerts) para ver las opciones disponibles, o incluya monitores Synthetic en un contexto de Autonomous Ops para clasificar e investigar sus alertas automáticamente. Para obtener más detalles, consulte [Investigaciones automáticas](#enable-automatic-investigations).

### Real User Monitoring {#real-user-monitoring}

Puede iniciar una Bits Investigation desde varios lugares en Real User Monitoring (RUM):

- Tarjetas de recomendación en la página de **Optimización** de RUM y en Operations Monitoring. Para obtener más detalles, consulte [Optimice el rendimiento con Bits AI][19].
- El botón **Anomalía · Investigar** en un gráfico vital de RUM. Para obtener detalles, consulte [Investigar regresiones y alertas con Bits AI][20].
- Monitores RUM, que admiten los mismos puntos de entrada basados en monitores que otros tipos de monitores compatibles, incluyendo [investigaciones automáticas](#enable-automatic-investigations). Para obtener detalles, consulte [Investigar regresiones y alertas con Bits][20].

### Error Tracking {#error-tracking}

Puede iniciar una investigación de Bits desde un problema de Error Tracking. Para iniciar una investigación, haga clic en {{< ui >}}Investigate this issue{{< /ui >}} en la pestaña {{< ui >}}Review{{< /ui >}} del panel del problema. Bits analiza el error, su traza de pila y la telemetría relacionada. Si configura [Source Code Integration][17], Bits también analiza su código fuente. Luego resume la causa raíz y el impacto en el panel del problema. Para obtener detalles, consulte [Investigar errores con Bits AI][21].

### Bits Chat {#general-prompt}

En [Bits Chat][16], pídale a Bits que investigue el problema que desea solucionar. Incluya tanto contexto relevante como sea posible:
- Síntomas observados (por ejemplo, errores, latencia), incluidos los enlaces a la telemetría de Datadog que indiquen esto
- Etiquetas relevantes como servicio, aplicación o entorno que aíslen el problema
- Una ventana de tiempo

Cuanto más específico sea su prompt, más precisa y útil será la investigación.

Buenos ejemplos:
- Investigue las solicitudes a search-service en prod. Algunas solicitudes devuelven resultados vacíos cuando no deberían. El problema comenzó alrededor de las 10:00 UTC.
- Investigue qué está causando estos errores: https://app.datadoghq.com/logs?query=service%3Asearch-service%20status%3Aerror Comenzaron a aparecer hace unos 5 minutos.

Mal ejemplo:
- La aplicación es lenta. ¿Qué sucede?

También puede iniciar una investigación desde Slack.  Mencione a Datadog en un mensaje: `@Datadog Investigate high CPU in ai-gateway in prod over the last 30 minutes`. Si se invoca dentro de un hilo de Slack, Bits Investigation utiliza automáticamente todo el hilo como contexto de investigación.

## Cómo investiga Bits {#how-bits-investigates}
Cuando Bits investiga un problema, opera en un ciclo continuo de observación, razonamiento y acción. Comienza formando hipótesis sobre la posible causa raíz, luego utiliza sus herramientas para consultar datos de telemetría para validar o invalidar esas hipótesis. Cada paso se basa en hallazgos anteriores. A medida que surge nueva evidencia, Bits actualiza su comprensión, refina su razonamiento y encadena pasos de investigación adicionales, adaptándose y corrigiendo el rumbo hasta converger en la causa raíz más probable.

Bits utiliza Scout, el modelo de IA de Datadog especializado en la investigación de problemas de producción, junto con frontier models para recopilar evidencia, probar hipótesis e identificar causas raíz. Scout también ayuda a reducir el costo promedio de una investigación. Datadog gestiona la selección del modelo, por lo que no necesita completar ninguna configuración ni cambiar ninguna configuración para usar Scout. Para obtener más información, lea la [publicación del blog de Datadog que presenta Scout 1.0][27].

Al final de una investigación, Bits presenta una conclusión clara respaldada por evidencia o marca la investigación como no concluyente cuando los datos disponibles son insuficientes para respaldar una conclusión defendible.

{{< img src="bits_ai/bits_ai_sre_investigation_hypotheses.png" alt="Diagrama de flujo que muestra las hipótesis que Bits creó y probó" style="width:100%;" >}}

Cuando Bits llega a una conclusión, sugiere los siguientes pasos, como una corrección de código, una acción de triage o una acción de infraestructura. Para obtener detalles, consulte [Bits Remediation][23].

### Fuentes de datos admitidas {#supported-data-sources}
Bits utiliza las siguientes fuentes de datos durante las investigaciones:

#### Productos de Datadog {#datadog-products}
- Métricas
- Trazas de APM
- Logs
- Tableros
- Eventos
- [Change Tracking][4]
- [Código fuente][17] (solo GitHub)
- Watchdog
- Real User Monitoring
- Error Tracking
- Network Path
- Database Monitoring
- Continuous Profiler

<div class="alert alert-tip"><b>Agregar alcance de servicio:</b> Para los monitors asociados con un servicio, agregue una etiqueta de servicio al monitor, o filtre o agrupe la consulta del monitor por servicio. Esto ayuda a Bits a correlacionar los datos con mayor precisión.</div>

#### Integraciones de terceros {#third-party-integrations}
- Grafana
- Dynatrace
- Sentry
- Splunk
- ServiceNow
- Confluence

<div class="alert alert-info">
Las integraciones de terceros están en versión preliminar para todos los clientes.</div>

Para conocer las mejores prácticas sobre cómo maximizar la eficacia de las investigaciones, consulte [Fuentes de conocimiento][9].

### Modos de visualización de la investigación {#investigation-display-modes}
Existen dos modos de visualización: Pasos de la investigación y Árbol de hipótesis.

Mientras una investigación está en curso, Bits captura cada paso que realiza, incluida la forma en que evalúa la evidencia y toma decisiones, en el {{< ui >}}Investigation Steps{{< /ui >}} visualizar. Esto proporciona un registro detallado en tiempo real del proceso de razonamiento del agente.

Una vez que la investigación se completa, puede cambiar al {{< ui >}}Hypothesis Tree{{< /ui >}} visualizar para explorar una visualización estructurada basada en árbol de la ruta de investigación, lo que facilita la comprensión de los hallazgos y las conclusiones de un vistazo.


## Informes {#reports}

Los informes de investigación le permiten realizar un seguimiento del número de investigaciones realizadas a lo largo del tiempo por monitor, usuario, servicio y equipo. También puede realizar un seguimiento del tiempo medio hasta la conclusión para evaluar el impacto de Bits Investigation en su eficiencia de guardia.

[4]: /es/change_tracking
[5]: https://app.datadoghq.com/bits/autonomous-ops/scopes
[6]: https://app.datadoghq.com/monitors/manage
[8]: /es/bits_ai/bits_investigation/configure#slack
[9]: /es/bits_ai/bits_investigation/knowledge_sources/
[10]: /es/incident_response/on-call/pages/#page-from-notifications
[14]: /es/incident_response/work_management/notifications_integrations/#third-party-tickets
[15]: /es/account_management/rbac/permissions/#bits-ai
[16]: /es/bits_ai/bits_chat/
[17]: /es/source_code/#tag-your-apm-telemetry-with-git-information
[18]: https://app.datadoghq.com/synthetics/tests
[19]: /es/real_user_monitoring/investigate_problems/troubleshoot_with_ai/optimize_performance/
[20]: /es/real_user_monitoring/investigate_problems/troubleshoot_with_ai/investigate_regressions/
[21]: /es/error_tracking/bits_investigation/
[23]: /es/bits_ai/bits_remediation/
[24]: /es/bits_ai/bits_autonomous_operations/#create-a-scope
[25]: /es/bits_ai/bits_autonomous_operations/
[26]: https://app.datadoghq.com/bits/autonomous-ops/activity
[27]: https://www.datadoghq.com/blog/ai/introducing-scout-sre-specialized-model-bits-ai/

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
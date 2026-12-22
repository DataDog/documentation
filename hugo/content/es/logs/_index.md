---
algolia:
  tags:
  - logs
aliases:
- /es/guides/logs/
- /es/en/logs
- /es/logs/logging_without_limits
cascade:
  algolia:
    rank: 70
description: Configure su Datadog Agent para recopilar registros de su servidor, contenedores
  y servicios.
disable_sidebar: true
further_reading:
- link: /logs/log_collection/
  tag: Documentación
  text: Comience a recopilar sus registros
- link: https://learn.datadoghq.com/courses/intro-to-log-management
  tag: Centro de aprendizaje
  text: Introducción a Log Management
- link: https://dtdg.co/fe
  tag: Foundation Enablement
  text: Únase a una sesión interactiva para optimizar su Log Management
- link: https://www.datadoghq.com/blog/accelerate-incident-investigations-with-log-anomaly-detection/
  tag: Blog
  text: Acelere las investigaciones de incidentes con Log Anomaly Detection
- link: https://www.datadoghq.com/blog/monitor-iot-devices-at-scale-with-log-management/
  tag: Blog
  text: Monitoree sus dispositivos IoT a escala con Datadog Log Management
- link: https://www.datadoghq.com/blog/monitoring-firewall-logs-datadog/
  tag: Blog
  text: Monitoree los registros de su firewall con Datadog
- link: https://www.datadoghq.com/blog/cidr-queries-datadog-log-management/
  tag: Blog
  text: Utilice consultas con notación CIDR para filtrar sus registros de tráfico
    de red
- link: https://www.datadoghq.com/blog/monitor-1password-datadog-cloud-siem/
  tag: Blog
  text: Haga un seguimiento de 1Password con Datadog Cloud SIEM
- link: https://www.datadoghq.com/blog/filter-logs-by-subqueries-with-datadog/
  tag: Blog
  text: Filtre y correlacione registros dinámicamente mediante Subqueries.
- link: https://www.datadoghq.com/blog/monitor-dns-logs-for-network-and-security-datadog/
  tag: Blog
  text: Haga un seguimiento de los registros DNS para análisis de red y seguridad
- link: https://www.datadoghq.com/blog/archive-search/
  tag: Blog
  text: Busque en sus registros históricos de manera más eficiente con Datadog Archive
    Search
- link: https://www.datadoghq.com/blog/human-name-detection
  tag: Blog
  text: Detecte nombres de personas en registros con ML en Sensitive Data Scanner
- link: https://www.datadoghq.com/blog/monitoring-load-balancer-logs
  tag: Blog
  text: Monitoree los registros de sus balanceadores de carga de aplicaciones y de
    red.
- link: https://www.datadoghq.com/blog/boomi-observability-opentelemetry-datadog/
  tag: Blog
  text: Instrumente y haga un seguimiento de flujos de integración de Boomi con OpenTelemetry
    y Datadog
- link: https://app.datadoghq.com/release-notes?category=Log%20Management
  tag: Notas de la versión
  text: Consulte las últimas versiones de Datadog Log Management (se requiere iniciar
    sesión en la aplicación)
- link: https://www.datadoghq.com/architecture/a-guide-to-log-management-indexing-strategies-with-datadog/
  tag: Centro de arquitectura
  text: Una guía sobre estrategias de indexación para Log Management con Datadog
title: Log Management
---
{{< learning-center-callout header="Únase a una sesión de seminario web de habilitación" hide_image="true" btn_title="Registrarse" btn_url="https://www.datadoghq.com/technical-enablement/sessions/?tags.topics-0=Logs">}}
  Únase a una sesión de habilitación introductoria o intermedia para aprender cómo Datadog Log Management unifica registros, métricas y trazas en una sola vista, brindándole un contexto enriquecido para analizar los datos de registro.
{{< /learning-center-callout >}}

## Descripción general {#overview}

Registrar los aspectos importantes del funcionamiento de su sistema es crucial para mantener la infraestructura en buen estado. La infraestructura moderna tiene la capacidad de generar miles de eventos de registro por minuto. En esta situación, debe elegir qué registros enviar a una solución de gestión de registros y qué registros archivar. Sin embargo, filtrar sus registros antes de enviarlos puede generar brechas en la cobertura o la eliminación accidental de datos valiosos.

Datadog Log Management, también conocido como Datadog logs o logging, elimina estas limitaciones al desacoplar la ingesta de registros de la indexación. Esto le permite recopilar, procesar, archivar, explorar y monitorear todos sus registros de manera rentable y sin limitaciones, un enfoque conocido como Logging without Limits\*.

Logging without Limits\* permite una experiencia de resolución de problemas optimizada en el [Log Explorer][1], lo que les permite a usted y a sus equipos evaluar y solucionar rápidamente los problemas de su infraestructura. Proporciona un archivado intuitivo para apoyar a sus equipos de seguridad y TI durante auditorías y evaluaciones. Logging without Limits* también impulsa [Datadog Cloud SIEM][2], que detecta amenazas de seguridad en su entorno, sin requerir que indexe los registros.

{{< vimeo url="https://player.vimeo.com/progressive_redirect/playback/293195142/rendition/1080p/file.mp4?loc=external&signature=8a45230b500688315ef9c8991ce462f20ed1660f3edff3d2904832e681bd6000" poster="/images/poster/logs.png" >}}

</br>

## Recopilar {#collect}

Comience a [incorporar registros][4] de sus servidores, contenedores, proveedores de nube y otras fuentes para empezar a usar Datadog Log Management.

## Configure {#configure}

{{< img src="logs/lwl_marketecture_20231030.png" alt="Configure sus registros en un solo lugar" >}}

Una vez que se hayan incorporado sus registros, procéselos y enriquézcalos con canalizaciones y procesadores, controle su presupuesto de gestión de registros con índices, genere métricas a partir de los registros incorporados o gestione sus registros en archivos optimizados para el almacenamiento con [opciones de configuración de registros][5].

## Conectar {#connect}

{{< img src="/logs/connect.png" alt="Correlacione registros con métricas o trazas" style="width:80%;">}}

Aproveche los pilares de la observabilidad conectando sus registros con métricas y trazas:

- [Conecte sus registros y trazas][6] para obtener observabilidad en sus aplicaciones.
- [Correlacione sus registros y métricas][7] para obtener contexto de un problema y mapearlo a través de su servicio.

## Explorar {#explore}

Comience a explorar sus registros incorporados en el [Log Explorer][1].

**Consejo**: Para abrir el Log Explorer desde la búsqueda global de Datadog, presione <kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd> y busque `logs`.

{{< img src="/logs/explore.png" alt="Explore sus registros ingeridos" style="width:80%;">}}

- [Search][8]: Busque en todos sus registros.
- [Live Tail][9]: Vea sus registros incorporados en tiempo real en todos sus entornos.
- [Analytics][10]: Realice Log Analytics con sus registros indexados.
- [Patterns][11]: Detecte patrones de registro agrupando sus registros indexados.
- [Saved Views][12]: Utilice Saved Views para configurar automáticamente su Log Explorer.

## Mantenga los registros en su propia nube {#keep-logs-in-your-own-cloud}

Para ejecutar la ingesta, indexación y búsqueda de registros en su propia infraestructura de nube, utilice [BYOC for Logs][13]. Busque los registros BYOC en el Log Explorer.


{{< learning-center-callout header="Pruebe la Introducción a Log Management en el Learning Center" btn_title="Inscríbase ahora" btn_url="https://learn.datadoghq.com/courses/intro-to-log-management">}}
  Aprenda sin costo en capacidad de cómputo en la nube real y una cuenta de prueba de Datadog. Inscríbase hoy para obtener más información sobre la recopilación, consulta, análisis, métricas, monitoreo, procesamiento, almacenamiento y control de acceso de registros.
{{< /learning-center-callout >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
<br>
*Logging without Limits es una marca comercial de Datadog, Inc.

[1]: /es/logs/explorer/
[2]: /es/security/cloud_siem/
[4]: /es/logs/log_collection/
[5]: /es/logs/log_configuration/
[6]: /es/tracing/other_telemetry/connect_logs_and_traces/
[7]: /es/logs/guide/correlate-logs-with-metrics/
[8]: /es/logs/explorer/search_syntax/
[9]: /es/logs/live_tail/
[10]: /es/logs/explorer/analytics/
[11]: /es/logs/explorer/patterns/
[12]: /es/logs/explorer/saved_views/
[13]: /es/byoc-logs/
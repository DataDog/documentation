---
description: Aprenda a conectar datos de APM con la telemetría recopilada por otros
  productos de Datadog.
further_reading:
- link: /logs/guide/ease-troubleshooting-with-cross-product-correlation/
  tag: Documentación
  text: Facilite la resolución de problemas con la correlación entre productos
- link: https://www.datadoghq.com/blog/link-dbm-and-apm/
  tag: Blog
  text: Correlacione sin dificultades la telemetría de DBM y APM para comprender el
    rendimiento de las consultas de extremo a extremo
title: Correlacionar datos de APM con otra telemetría
---
Correlacionar datos de varios productos de Datadog proporciona contexto para ayudar a estimar el impacto comercial y encontrar la causa raíz de un problema en unos pocos clics. Configure conexiones entre los datos entrantes para facilitar cambios rápidos en sus exploradores y paneles.

## Correlacionar Database Monitoring y trazas {#correlate-database-monitoring-and-traces}

Inyecte IDs de traza en la recopilación de datos de DBM para correlacionar ambas fuentes de datos. Vea información de la base de datos en APM e información de APM en DBM para obtener una vista integral y unificada del rendimiento de su sistema. Consulte [Conectar DBM y trazas][4] para configurarlo.

{{< img src="database_monitoring/dbm_filter_by_calling_service.png" alt="Filtre sus servidores de base de datos por los servicios de APM que los llaman.">}}


## Correlacionar registros y trazas {#correlate-logs-and-traces}

Inyecte IDs de traza en los registros y aproveche el etiquetado de servicio unificado para encontrar los registros exactos asociados con un servicio y versión específicos, o todos los registros correlacionados con una traza observada. Consulte [Conectar registros y trazas][1] para configurarlo.

{{< img src="tracing/connect_logs_and_traces/logs-trace-correlation.png" alt="Conecte registros y trazas" style="width:100%;">}}

## Correlacionar RUM y trazas {#correlate-rum-and-traces}

Correlacione los datos recopilados en las vistas de front-end con las trazas y los tramos en el back-end mediante [la conexión de RUM y trazas][2]. Identifique problemas en cualquier parte de su stack y comprenda lo que experimentan sus usuarios. 

{{< img src="tracing/index/RumTraces.png" alt="Conectar sesiones de RUM y trazas" style="width:100%;">}}

## Correlacionar pruebas Synthetic y trazas {#correlate-synthetic-tests-and-traces}

Siga los datos de las pruebas Synthetic fallidas directamente hasta las causas raíz mediante el análisis de las trazas relacionadas. [Conecte Synthetics y trazas][3] para acelerar la resolución de problemas de su código.

{{< img src="tracing/index/Synthetics.png" alt="Pruebas Synthetic" style="width:100%;">}}

## Correlacionar perfiles y trazas {#correlate-profiles-and-traces}

Los datos de rendimiento del código de la aplicación que tiene habilitados tanto el rastreo como la generación de perfiles se correlacionan automáticamente, lo que le permite alternar entre ambos tipos de análisis para diagnosticar y resolver problemas. Puede pasar directamente de la información del tramo a los datos de generación de perfiles en la pestaña {{< ui >}}Profiles{{< /ui >}} y encontrar líneas de código específicas relacionadas con problemas de rendimiento. De manera similar, puede depurar endpoints lentos y que consumen muchos recursos directamente en la interfaz de usuario de Profiling. 

Lea [Investigar trazas o endpoints lentos][5] para obtener más información.

{{< img src="profiler/profiles_tab.png" alt="La pestaña Profiles muestra información de perfilado para un tramo de traza de APM" >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/other_telemetry/connect_logs_and_traces/
[2]: /es/tracing/other_telemetry/rum/
[3]: /es/synthetics/apm/
[4]: /es/database_monitoring/connect_dbm_and_apm/
[5]: /es/profiler/connect_traces_and_profiles/
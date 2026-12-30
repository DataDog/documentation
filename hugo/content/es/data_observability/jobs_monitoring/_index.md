---
aliases:
- /es/data_jobs/
description: Monitoree el rendimiento, la confiabilidad y la eficiencia de costos
  de los trabajos de procesamiento de datos en plataformas como EMR, Databricks, Dataproc
  y Kubernetes.
further_reading:
- link: /data_observability/lineage/
  tag: Documentación
  text: Linaje
- link: /data_streams
  tag: Documentación
  text: Data Streams Monitoring
- link: /data_observability/cicd/
  tag: Documentación
  text: CI/CD
- link: /monitors/types/data_observability/
  tag: Documentación
  text: Seguimiento de Data Observability
- link: https://www.datadoghq.com/blog/data-observability/
  tag: Blog
  text: Garantice la confianza en todo el ciclo de vida de los datos con Datadog Data
    Observability
- link: https://www.datadoghq.com/blog/data-pipeline-monitoring/
  tag: Blog
  text: 'Seguimiento de canalización de datos 101: seguimiento del estado y el rendimiento
    en toda la pila de datos'
- link: https://www.datadoghq.com/blog/how-to-monitor-databricks-with-datadog/
  tag: Blog
  text: Monitoree Databricks con Datadog
title: 'Data Observability: Jobs Monitoring'
---
{{< img src="data_jobs/overview_052026.png" alt="Página de descripción general de Datadog Data Observability: Jobs Monitoring" style="width:100%;" >}}

Data Observability: Jobs Monitoring proporciona visibilidad sobre el rendimiento, la confiabilidad y la eficiencia de costos de sus trabajos de procesamiento de datos, junto con la infraestructura subyacente. Data Observability: Jobs Monitoring le permite:

- Realizar un seguimiento del estado y el rendimiento de los trabajos de procesamiento de datos en sus cuentas y espacios de trabajo. Ver cuáles consumen la mayor cantidad de recursos informáticos o presentan ineficiencias.
- Utilice [monitores de trabajo][3] para recibir una alerta cuando un trabajo falle o tarde demasiado en completarse.
- Analice los detalles de ejecución del trabajo y las trazas de pila.
- Utilice [Lineage][2] para evaluar las causas en los trabajos anteriores y el impacto en los trabajos posteriores de los trabajos fallidos o retrasados.
- Correlacione métricas de infraestructura, métricas de Spark de Spark UI, registros y configuración de clústeres.
- Compare múltiples ejecuciones para facilitar la resolución de problemas y optimizar el aprovisionamiento y la configuración durante la implementación.

## Configuración {#setup}

Data Observability: Jobs Monitoring admite varias tecnologías para ejecutar trabajos. Para comenzar, seleccione su tecnología y siga las instrucciones de instalación:

{{< card-grid >}}
  {{< image-card href="/data_observability/jobs_monitoring/databricks/" src="integrations_logos/databricks.png" alt="Databricks" >}}
  {{< image-card href="/data_observability/jobs_monitoring/airflow/" src="integrations_logos/airflow.png" alt="Airflow" >}}
  {{< image-card href="/data_observability/jobs_monitoring/dbt" src="integrations_logos/dbt-cloud_large.svg" alt="dbt cloud" >}}
  {{< image-card href="/data_observability/jobs_monitoring/glue/" src="integrations_logos/amazon_glue.png" alt="AWS Glue" >}}
  {{< image-card href="/data_observability/jobs_monitoring/azure_data_factory/" src="integrations_logos/azure_data_factory.png" alt="Azure Data Factory" >}}
{{< /card-grid >}}

Data Observability: Jobs Monitoring también admite trabajos de Apache Spark en las siguientes plataformas:

{{< card-grid >}}
  {{< image-card href="/data_observability/jobs_monitoring/kubernetes/" src="integrations_logos/kubernetes.png" alt="Kubernetes" >}}
  {{< image-card href="/data_observability/jobs_monitoring/emr" src="integrations_logos/amazon_emr.png" alt="Amazon EMR" >}}
  {{< image-card href="/data_observability/jobs_monitoring/dataproc/" src="integrations_logos/google_cloud_dataproc.png" alt="GCP Dataproc" >}}
{{< /card-grid >}}

## Explore Data Observability: Jobs Monitoring {#explore-data-observability-jobs-monitoring}

### Identifique fácilmente trabajos poco confiables e ineficientes {#easily-identify-unreliable-and-inefficient-jobs}

Vea todos los trabajos en todas las cuentas y espacios de trabajo de la nube. Identifique los trabajos fallidos para tomar medidas, o encuentre trabajos con un alto porcentaje de CPU inactiva que consumen muchos recursos de cómputo y deben optimizarse.

### Reciba alertas sobre trabajos problemáticos {#receive-alerts-on-problematic-jobs}

Los Datadog monitors envían alertas cuando un trabajo falla o tarda más de lo previsto en completarse. Explore las [plantillas de monitor][1] para monitorear trabajos de datos específicos de sus integraciones instaladas.

### Analice y solucione problemas de trabajos individuales {#analyze-and-troubleshoot-individual-jobs}

Haga clic en un trabajo para ver cómo se desempeñó en múltiples ejecuciones, así como los mensajes de error de las ejecuciones fallidas.

{{< img src="data_jobs/djm_job_062024.png" alt="Página de descripción general del trabajo para el trabajo de la aplicación Spark 'product-insights'" style="width:100%;" >}}

### Analice una ejecución individual {#analyze-an-individual-run}

Al hacer clic en una ejecución se abre un panel lateral con detalles sobre cuánto tiempo se dedicó a cada trabajo y etapa de Spark, junto con un desglose del consumo de recursos y las métricas de Spark, como la CPU inactiva de los executors, el volumen de datos de entrada/salida, shuffling y disk spill. Desde este panel, puede correlacionar la ejecución con el uso de recursos de los nodos executor y driver, los registros y la configuración del trabajo y del clúster.

En la pestaña {{< ui >}}Infrastructure{{< /ui >}}, puede correlacionar la ejecución con las métricas de infraestructura.

{{< img src="data_jobs/djm_run_infra_062024.png" alt="Data Observability: Jobs Monitoring > Panel de ejecución, pestaña Infrastructure" style="width:100%;" >}}

Para una ejecución fallida, consulte la pestaña {{< ui >}}Errors{{< /ui >}} para ver la traza de pila, lo que puede ayudarle a determinar dónde y cómo ocurrió este error.

Para determinar por qué una etapa tarda mucho tiempo en completarse, puede usar la pestaña {{< ui >}}Spark Task Metrics{{< /ui >}} para ver las métricas a nivel de tarea de una etapa de Spark específica e identificar el data skew. Vea la distribución del tiempo empleado y los datos consumidos por las diferentes tareas.

{{< img src="data_jobs/djm_task_metrics.png" alt="Data Observability: Jobs Monitoring > Panel de ejecución, pestaña Spark Task Metrics" style="width:100%;" >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/templates
[2]: /es/data_observability/lineage/
[3]: /es/monitors/types/data_observability/#job-monitors
---
description: 'Habilite Data Observability: Jobs Monitoring para trabajos de AWS Glue
  con Datadog.'
further_reading:
- link: /data_jobs
  tag: Documentación
  text: 'Data Observability: Jobs Monitoring'
- link: /integrations/amazon-web-services/
  tag: Documentación
  text: Integración de AWS
- link: /monitors/types/data_observability/
  tag: Documentación
  text: Seguimiento de Data Observability
- link: https://www.datadoghq.com/blog/aws-glue-data-observability/
  tag: Blog
  text: Detecte datos obsoletos de AWS Glue antes de que afecten a su negocio
title: Jobs Monitoring para AWS Glue
---
## Descripción general {#overview}

[Data Observability: Jobs Monitoring][6] proporciona visibilidad sobre el rendimiento y la confiabilidad de sus trabajos de AWS Glue.

## Requisitos previos {#prerequisites}

Antes de comenzar, asegúrese de tener:

- Una cuenta de AWS con trabajos de Glue que desea monitorear.
- La [integración de Datadog con AWS][1] configurada para la cuenta.
- Permisos de IAM para modificar las políticas del rol de Datadog.

## Configure la cuenta de AWS {#configure-the-aws-account}

1. Navegue a [{{< ui >}}Datadog Data Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][2].
2. Haga clic en {{< ui >}}Configure{{< /ui >}} junto a AWS Glue.

   {{< img src="data_observability/aws_glue/settings-configure-button.png" alt="Opción de configuración de AWS Glue en la página de Configuración de Data Observability" style="width:100%;" >}}

3. Seleccione una cuenta de AWS existente que ya esté conectada a Datadog, o agregue una nueva. Para obtener ayuda sobre cómo agregar una cuenta nueva, consulte la [documentación de integración de AWS][1].

   {{< img src="data_observability/aws_glue/account-selection.png" alt="Menú desplegable de selección de cuenta de AWS en el flujo de configuración" style="width:100%;" >}}

## Agregue los permisos de IAM requeridos {#add-required-iam-permissions}

El rastreador de Data Observability requiere permisos adicionales para monitorear trabajos de Glue. Adjunte la siguiente política al rol de IAM de Datadog configurado para su integración de AWS:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "glue:GetCatalog",
        "glue:GetDatabase",
        "glue:GetDatabases",
        "glue:GetJobRun",
        "glue:GetJobRuns",
        "glue:GetJob",
        "glue:GetJobs",
        "glue:GetTable",
        "glue:GetTables",
        "glue:ListJobs",
        "s3:ListBucket",
        "kms:Decrypt",
        "lakeformation:GetDataAccess"
      ],
      "Resource": ["*"]
    },
    {
      "Sid": "AllowIcebergMetadataOnly",
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:GetObjectVersion"
      ],
      "Resource": [
        "arn:aws:s3:::*/metadata/*"
      ]
    }
  ]
}
```

Algunos de estos permisos están relacionados con el monitoreo de tablas Iceberg en Glue. Para obtener más detalles sobre los permisos de IAM relacionados con conjuntos de datos, consulte la [documentación de AWS Glue Data Quality Monitoring][7].

## Configure el crawler {#configure-the-crawler}

1. Seleccione las regiones de AWS donde se encuentran sus trabajos de Glue.
2. Habilite el interruptor {{< ui >}}Job Monitoring{{< /ui >}}.

   {{< img src="data_observability/aws_glue/crawler-configuration.png" alt="Configuración del crawler que muestra la selección de región y las opciones de frecuencia de sincronización" style="width:100%;" >}}

3. Haga clic en {{< ui >}}Save{{< /ui >}}.

## (Opcional) Configure los registros de trabajos de Glue {#optional-configure-glue-jobs-logs}

1. Siga [estos pasos][5] para enviar registros de AWS desde CloudWatch a Datadog.
2. Configure manualmente los activadores en **AWS CloudWatch** para capturar los registros de AWS Glue.
   De forma predeterminada, los registros de Glue se almacenan en los siguientes grupos de registros:
   - `/aws-glue/jobs/error`
   - `/aws-glue/jobs/output`
   - `/aws-glue/jobs/logs-v2`

3. **Nota**: Después de que los registros se ingieren en Datadog, el nombre del grupo de registros de CloudWatch se asigna al atributo `host` en Datadog Logs.
4. Cree un Log Index que incluya los registros cuyo atributo `host` coincida:
   - `/aws-glue/jobs/error`
   - `/aws-glue/jobs/output`
   - `/aws-glue/jobs/logs-v2`

Esto ayuda a garantizar que los registros se puedan buscar y estén disponibles en la pestaña {{< ui >}}Glue{{< /ui >}} en **Data Observability: Jobs Monitoring**.

## (Opcional) Configure las métricas de Glue {#optional-configure-glue-metrics}

Habilite el mosaico [Glue Integration][4] para recopilar métricas de Glue.
Las métricas deberían estar disponibles en la pestaña de trabajo {{< ui >}}Glue{{< /ui >}} en **Data Observability: Jobs Monitoring**.

## (Opcional) Habilite el linaje de datasets {#optional-enable-dataset-lineage}

Los trabajos de Glue que se ejecutan con el motor Spark pueden emitir eventos de OpenLineage directamente a Datadog. Esto proporciona linaje a nivel de conjunto de datos, mostrando qué conjuntos de datos lee y escribe su trabajo.

**Nota**: AWS Glue incluye el conector de Spark OpenLineage en su ruta de clases predeterminada. Para usar una versión más reciente, agregue el JAR del conector manualmente a través del parámetro del trabajo de Glue `--extra-jars` y establezca `--user-jars-first=true` para anular la versión incluida. Por ejemplo: `--extra-jars s3://<YOUR_BUCKET>/openlineage-spark-<VERSION>.jar` y `--user-jars-first true`.

### Configure la SparkSession {#configure-the-sparksession}

En el script de su trabajo de Glue, configure `SparkSession` con los siguientes ajustes:

```python
spark = SparkSession.builder \
    .config("spark.extraListeners", "io.openlineage.spark.agent.OpenLineageSparkListener") \
    .config("spark.openlineage.transport.type", "http") \
    .config("spark.openlineage.transport.url", "<DD_DATA_OBSERVABILITY_INTAKE>") \
    .config("spark.openlineage.transport.auth.type", "api_key") \
    .config("spark.openlineage.transport.auth.apiKey", "<DATADOG_API_KEY>") \
    .config("spark.redaction.regex", "(?i)secret|password|token|access[.]key|apikey") \
    .config("spark.openlineage.capturedProperties", "spark.glue.JOB_RUN_ID") \
    .getOrCreate()
```

Reemplace `<DD_DATA_OBSERVABILITY_INTAKE>` con `https://data-obs-intake.`{{< region-param key="dd_site" code="true" >}}. Reemplace `<DATADOG_API_KEY>` con su clave de API de Datadog. `spark.glue.JOB_RUN_ID` es la propiedad de configuración de Spark que AWS Glue establece automáticamente con el ID de la ejecución actual del trabajo; úsela tal cual.

### Validar {#validate}

Después de habilitar OpenLineage, abra una ejecución de trabajo en [Data Observability: Jobs Monitoring][6]. En el gráfico de llama, deberían aparecer tramos adicionales como `spark.application` o `spark.sql_job`. Las cargas útiles de estos tramos deberían ser útiles al depurar la extracción de conjuntos de datos.

## Próximos pasos {#next-steps}

El rastreador se ejecuta cada pocos minutos.
En Datadog, visualice la página [Data Observability: Jobs Monitoring][6] para ver una lista de las ejecuciones de sus trabajos de Glue después de la configuración.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/integrations/amazon-web-services/
[2]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: /es/integrations/amazon-glue/
[5]: /es/logs/guide/send-aws-services-logs-with-the-datadog-lambda-function/?tab=awsconsole
[6]: https://app.datadoghq.com/data-jobs/
[7]: /es/data_observability/quality_monitoring/data_lakes/aws_glue/?tab=specificdatabases#optional-restrict-access-to-specific-databases-and-tables
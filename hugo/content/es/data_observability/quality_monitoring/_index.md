---
aliases:
- /es/data_observability/datasets
description: Detecte retrasos en la frescura de los datos, patrones inusuales y cambios
  en las métricas a nivel de columna antes de que afecten a los sistemas posteriores.
further_reading:
- link: /data_observability/
  tag: Documentación
  text: Descripción general de Data Observability
- link: /data_observability/jobs_monitoring
  tag: Documentación
  text: Jobs Monitoring
- link: /data_observability/lineage/
  tag: Documentación
  text: Linaje
- link: /data_observability/cicd/
  tag: Documentación
  text: CI/CD
- link: /monitors/types/data_observability/
  tag: Documentación
  text: Seguimiento de Data Observability
- link: https://www.datadoghq.com/blog/data-pipeline-monitoring/
  tag: Blog
  text: 'Seguimiento de canalización de datos 101: seguimiento del estado y el rendimiento
    en toda la pila de datos'
title: Quality Monitoring
---
## Descripción general {#overview}

Quality Monitoring detecta problemas como retrasos en la frescura de los datos, patrones de datos inusuales y cambios en las métricas a nivel de columna antes de que afecten a los paneles, los modelos de aprendizaje automático u otros sistemas posteriores. Le alerta sobre posibles problemas y proporciona contexto para rastrearlos hasta los trabajos o fuentes ascendentes.

## Capacidades clave {#key-capabilities}

Con Quality Monitoring, usted puede:
- Detectar actualizaciones retrasadas y comportamientos inesperados en el conteo de filas de sus tablas
- Detectar cambios en las métricas a nivel de columna, como conteos de nulos o unicidad
- Configurar monitores utilizando umbrales estáticos o líneas base históricas
- Rastrear problemas de calidad utilizando vistas de linaje que muestran los trabajos ascendentes y el impacto posterior
- Explorar las dependencias de extremo a extremo en [Lineage][1] para identificar las causas raíz y el impacto posterior

## Fuentes de datos admitidas {#supported-data-sources}

{{< whatsnext desc="Conéctese a estos almacenes de datos:" >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/snowflake" >}}Snowflake{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/databricks" >}}Databricks{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/bigquery" >}}BigQuery{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/redshift" >}}Redshift{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/clickhouse" >}}ClickHouse Cloud{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Conéctese a estas fuentes de lagos de datos:" >}}
   {{< nextlink href="data_observability/quality_monitoring/data_lakes/aws_glue" >}}AWS Glue{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_lakes/amazon_athena" >}}Amazon Athena{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Conéctese a estas bases de datos transaccionales:" >}}
   {{< nextlink href="data_observability/quality_monitoring/transactional_databases/postgres" >}}PostgreSQL{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Intégrese con estas herramientas de transformación y orquestación:" >}}
   {{< nextlink href="data_observability/jobs_monitoring/databricks" >}}Databricks{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/airflow" >}}Airflow{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/dbt/?tab=dbtcore" >}}dbt Core{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/dbt/?tab=dbtcloud" >}}dbt Cloud{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/kubernetes" >}}Spark en Kubernetes{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/emr" >}}Spark en Amazon EMR{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/dataproc" >}}Spark en Google Dataproc{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/glue" >}}AWS Glue Jobs{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/openlineage" >}}Trabajos personalizados mediante OpenLineage{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Rastree el linaje desde estas herramientas ELT:" >}}
   {{< nextlink href="data_observability/quality_monitoring/elt/airbyte" >}}Airbyte{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/elt/fivetran" >}}Fivetran{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/elt/hightouch" >}}Hightouch{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Realice un seguimiento del impacto posterior en estas herramientas de BI:" >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/looker" >}}Looker{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/tableau" >}}Tableau{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/sigma" >}}Sigma{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/metabase" >}}Metabase{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/powerbi" >}}Power BI{{< /nextlink >}}
{{< /whatsnext >}}

## Datos enviados a Datadog {#data-sent-to-datadog}

Quality Monitoring ejecuta consultas agregadas en su almacén de datos, como `COUNT(*)`, `MAX(<timestamp_column>)`, conteos de nulos y conteos de valores distintos. Solo se envían a Datadog los valores de las métricas resultantes, no los datos a nivel de fila de sus tablas.

Los [monitores SQL personalizados][2] son la excepción, porque usted controla lo que devuelve la consulta:

- La consulta debe devolver un valor con el alias `dd_value`, y Datadog almacena ese valor. Las consultas que devuelven filas completas, como `SELECT *`, fallan en la validación y no se almacenan.
- Si la consulta incluye una cláusula `GROUP BY`, Datadog también almacena el valor de cada columna agrupada. Cada grupo se evalúa como una serie independiente.

Por ejemplo, la siguiente consulta almacena cada valor `region` distinto junto con su conteo:

```sql
SELECT region, COUNT(*) AS dd_value
FROM <database>.<schema>.orders
WHERE status = 'FAILED'
GROUP BY region
```

<div class="alert alert-warning">Si agrupa por una columna que contiene datos confidenciales, como <code>email</code> o <code>user_id</code>, esos valores se envían a Datadog. Agrupe solo por columnas que no sean confidenciales. Si su almacén admite el enmascaramiento de columnas, también puede enmascarar columnas confidenciales para que Datadog lea los valores enmascarados.</div>

La compatibilidad con el enmascaramiento de columnas varía según el almacén de datos:

| Almacén de datos | Enmascaramiento de columnas |
|---|---|
| Databricks | [Máscaras de columna de Unity Catalog][3] |
| Snowflake | [Políticas de enmascaramiento][4] (requiere Enterprise Edition o superior) |
| BigQuery | [Enmascaramiento de datos][5]. Otorgue a la cuenta de servicio de Datadog el rol de BigQuery Masked Reader. |
| Redshift | [Enmascaramiento dinámico de datos][6] |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/data_observability/lineage/
[2]: /es/monitors/types/data_observability/?tab=customsql#select-your-metric-type
[3]: https://docs.databricks.com/aws/en/data-governance/unity-catalog/filters-and-masks
[4]: https://docs.snowflake.com/en/user-guide/security-column-ddm-intro
[5]: https://docs.cloud.google.com/bigquery/docs/column-data-masking-intro
[6]: https://docs.aws.amazon.com/redshift/latest/dg/t_ddm.html
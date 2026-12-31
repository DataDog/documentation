---
aliases:
- /fr/data_observability/datasets
description: Détectez les retards de fraîcheur des données, les schémas inhabituels
  et les changements de métriques au niveau des colonnes avant qu'ils n'affectent
  les systèmes en aval.
further_reading:
- link: /data_observability/
  tag: Documentation
  text: Vue d'ensemble de Data Observability
- link: /data_observability/jobs_monitoring
  tag: Documentation
  text: Jobs Monitoring
- link: /data_observability/lineage/
  tag: Documentation
  text: Lignage
- link: /data_observability/cicd/
  tag: Documentation
  text: CI/CD
- link: /monitors/types/data_observability/
  tag: Documentation
  text: Monitor Data Observability
- link: https://www.datadoghq.com/blog/data-pipeline-monitoring/
  tag: Blog
  text: 'Notions de base en matière de surveillance des pipelines de données : suivi
    de l''état et des performances dans la pile de données'
title: Quality Monitoring
---
## Présentation {#overview}

Quality Monitoring détecte les problèmes tels que les retards de fraîcheur des données, les schémas de données inhabituels et les changements dans les métriques au niveau des colonnes avant qu'ils n'affectent les dashboards, les modèles d'apprentissage automatique ou d'autres systèmes en aval. Il vous alerte sur les problèmes potentiels et fournit un contexte pour les retracer jusqu'aux tâches ou aux sources en amont.

## Fonctionnalités clés {#key-capabilities}

Avec Quality Monitoring, vous pouvez :
- Détecter les mises à jour retardées et les comportements inattendus du nombre de lignes dans vos tables
- Mettre en évidence les changements dans les métriques au niveau des colonnes, tels que le nombre de valeurs nulles ou l'unicité
- Configurer des moniteurs à l'aide de seuils statiques ou de bases de référence historiques
- Retracer les problèmes de qualité à l'aide de vues de lignage qui montrent les tâches en amont et l'impact en aval
- Explorer les dépendances de bout en bout dans [Lineage][1] pour identifier les causes profondes et l'impact en aval

## Sources de données prises en charge {#supported-data-sources}

{{< whatsnext desc="Connectez-vous à ces entrepôts de données :" >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/snowflake" >}}Snowflake{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/databricks" >}}Databricks{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/bigquery" >}}BigQuery{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/redshift" >}}Redshift{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/clickhouse" >}}ClickHouse Cloud{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Connectez-vous à ces sources de lacs de données :" >}}
   {{< nextlink href="data_observability/quality_monitoring/data_lakes/aws_glue" >}}AWS Glue{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_lakes/amazon_athena" >}}Amazon Athena{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Connectez-vous à ces bases de données transactionnelles :" >}}
   {{< nextlink href="data_observability/quality_monitoring/transactional_databases/postgres" >}}PostgreSQL{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Intégrez ces outils de transformation et d'orchestration :" >}}
   {{< nextlink href="data_observability/jobs_monitoring/databricks" >}}Databricks{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/airflow" >}}Airflow{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/dbt/?tab=dbtcore" >}}dbt Core{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/dbt/?tab=dbtcloud" >}}dbt Cloud{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/kubernetes" >}}Spark sur Kubernetes{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/emr" >}}Spark sur Amazon EMR{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/dataproc" >}}Spark sur Google Dataproc{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/glue" >}}AWS Glue Jobs{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/openlineage" >}}Jobs personnalisés utilisant OpenLineage{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Tracez le lignage à partir de ces outils ELT :" >}}
   {{< nextlink href="data_observability/quality_monitoring/elt/airbyte" >}}Airbyte{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/elt/fivetran" >}}Fivetran{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/elt/hightouch" >}}Hightouch{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Suivez l'impact en aval dans ces outils BI :" >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/looker" >}}Looker{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/tableau" >}}Tableau{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/sigma" >}}Sigma{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/metabase" >}}Metabase{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/powerbi" >}}Power BI{{< /nextlink >}}
{{< /whatsnext >}}

## Données envoyées à Datadog {#data-sent-to-datadog}

Quality Monitoring exécute des requêtes agrégées dans votre entrepôt de données, telles que `COUNT(*)`, `MAX(<timestamp_column>)`, les nombres de valeurs nulles et les nombres de valeurs distinctes. Seules les valeurs des métriques obtenues sont envoyées à Datadog, et non les données au niveau des lignes de vos tables.

Les [moniteurs SQL personnalisés][2] font exception, car vous contrôlez ce que la requête renvoie :

- La requête doit renvoyer une valeur avec l'alias `dd_value`, et Datadog stocke cette valeur. Les requêtes qui renvoient des lignes complètes, telles que `SELECT *`, échouent à la validation et ne sont pas stockées.
- Si la requête inclut une clause `GROUP BY`, Datadog stocke également la valeur de chaque colonne regroupée. Chaque groupe est évalué comme une série distincte.

Par exemple, la requête suivante stocke chaque valeur `region` distincte avec son nombre :

```sql
SELECT region, COUNT(*) AS dd_value
FROM <database>.<schema>.orders
WHERE status = 'FAILED'
GROUP BY region
```

<div class="alert alert-warning">Si vous effectuez un regroupement par une colonne contenant des données sensibles, telles que <code>email</code> ou <code>user_id</code>, ces valeurs sont envoyées à Datadog. Effectuez uniquement des regroupements par des colonnes non sensibles. Si votre entrepôt prend en charge le masquage de colonnes, vous pouvez également masquer les colonnes sensibles afin que Datadog lise des valeurs masquées.</div>

La prise en charge du masquage de colonnes varie selon l'entrepôt :

| Entrepôt | Masquage de colonnes |
|---|---|
| Databricks | [Masques de colonne Unity Catalog][3] |
| Snowflake | [Politiques de masquage][4] (nécessite l'édition Enterprise ou supérieure) |
| BigQuery | [Masquage de données][5]. Attribuez au compte de service Datadog le rôle BigQuery Masked Reader. |
| Redshift | [Masquage dynamique des données][6] |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/data_observability/lineage/
[2]: /fr/monitors/types/data_observability/?tab=customsql#select-your-metric-type
[3]: https://docs.databricks.com/aws/en/data-governance/unity-catalog/filters-and-masks
[4]: https://docs.snowflake.com/en/user-guide/security-column-ddm-intro
[5]: https://docs.cloud.google.com/bigquery/docs/column-data-masking-intro
[6]: https://docs.aws.amazon.com/redshift/latest/dg/t_ddm.html
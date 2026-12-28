---
description: Connectez votre entrepôt de données à Datadog pour surveiller la qualité
  des données, suivre les coûts et analyser les schémas d'utilisation.
further_reading:
- link: /data_observability/
  tag: Documentation
  text: Vue d'ensemble de Data Observability
- link: /monitors/types/data_observability/
  tag: Documentation
  text: Monitor Data Observability
title: Integrations d'entrepôts de données
---
## Présentation {#overview}

Datadog Data Observability se connecte directement à votre entrepôt de données cloud pour vous aider à surveiller l'état de santé de vos données. Une fois la connexion établie, Datadog synchronise automatiquement les métadonnées et l'historique des requêtes de votre entrepôt pour détecter les problèmes de qualité, de coût, de performance et d'utilisation des données.

Utilisez ces intégrations pour :
- **Synchronisez votre schéma de données** pour maintenir Datadog en phase avec la structure de votre entrepôt
- **Créez des moniteurs de qualité des données** pour détecter les anomalies avant qu'elles n'affectent les dashboards et les modèles en aval
- **Analysez l'historique des requêtes et des jobs** pour comprendre les schémas d'utilisation, les coûts et les performances
- **Retracez le lignage au niveau des colonnes** pour cartographier les dépendances et identifier les causes profondes des problèmes de données

{{< whatsnext desc="Connectez-vous à ces entrepôts de données :" >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/snowflake" >}}Snowflake{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/databricks" >}}Databricks{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/bigquery" >}}BigQuery{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/redshift" >}}Redshift{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/clickhouse" >}}ClickHouse Cloud{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/fabric" >}}Microsoft Fabric Warehouse{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/azure_synapse" >}}Azure Synapse{{< /nextlink >}}
{{< /whatsnext >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
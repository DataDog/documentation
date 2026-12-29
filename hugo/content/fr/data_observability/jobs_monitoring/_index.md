---
aliases:
- /fr/data_jobs/
description: Surveillez les performances, la fiabilité et l'efficacité en matière
  de coûts des jobs de traitement de données sur des plateformes telles qu'EMR, Databricks,
  Dataproc et Kubernetes.
further_reading:
- link: /data_observability/lineage/
  tag: Documentation
  text: Lignage
- link: /data_streams
  tag: Documentation
  text: Data Streams Monitoring
- link: /data_observability/cicd/
  tag: Documentation
  text: CI/CD
- link: /monitors/types/data_observability/
  tag: Documentation
  text: Monitor Data Observability
- link: https://www.datadoghq.com/blog/data-observability/
  tag: Blog
  text: Assurez la confiance sur l'ensemble du cycle de vie des données avec Datadog
    Data Observability
- link: https://www.datadoghq.com/blog/data-pipeline-monitoring/
  tag: Blog
  text: 'Notions de base en matière de surveillance des pipelines de données : suivi
    de l''état et des performances dans la pile de données'
- link: https://www.datadoghq.com/blog/how-to-monitor-databricks-with-datadog/
  tag: Blog
  text: Surveiller Databricks avec Datadog
title: 'Data Observability : Jobs Monitoring'
---
{{< img src="data_jobs/overview_052026.png" alt="Page de présentation de Datadog Data Observability: Jobs Monitoring" style="width:100%;" >}}

Data Observability: Jobs Monitoring offre une visibilité sur les performances, la fiabilité et l'efficacité en matière de coûts de vos jobs de traitement de données, ainsi que sur l'infrastructure sous-jacente. Data Observability: Jobs Monitoring vous permet de :

- Suivre l'état de santé et les performances des jobs de traitement de données sur vos comptes et espaces de travail. Voir ceux qui consomment le plus de ressources de calcul ou qui présentent des inefficacités.
- Utiliser les [monitors de jobs][3] pour recevoir une alerte lorsqu'un job échoue ou prend trop de temps à se terminer.
- Analyser les détails d'exécution des jobs et les traces de pile.
- Utiliser [Lineage][2] pour évaluer les causes en amont et l'impact en aval des jobs en échec ou retardés.
- Mettre en corrélation les métriques d'infrastructure, les métriques Spark de l'interface utilisateur Spark, les logs et la configuration du cluster.
- Comparer plusieurs exécutions pour faciliter le dépannage et optimiser le provisionnement et la configuration lors du déploiement.

## Configuration {#setup}

Data Observability: Jobs Monitoring prend en charge plusieurs technologies de jobs. Pour commencer, sélectionnez votre technologie et suivez les instructions d'installation :

{{< card-grid >}}
  {{< image-card href="/data_observability/jobs_monitoring/databricks/" src="integrations_logos/databricks.png" alt="Databricks" >}}
  {{< image-card href="/data_observability/jobs_monitoring/airflow/" src="integrations_logos/airflow.png" alt="Airflow" >}}
  {{< image-card href="/data_observability/jobs_monitoring/dbt" src="integrations_logos/dbt-cloud_large.svg" alt="dbt cloud" >}}
  {{< image-card href="/data_observability/jobs_monitoring/glue/" src="integrations_logos/amazon_glue.png" alt="AWS Glue" >}}
  {{< image-card href="/data_observability/jobs_monitoring/azure_data_factory/" src="integrations_logos/azure_data_factory.png" alt="Azure Data Factory" >}}
{{< /card-grid >}}

Data Observability: Jobs Monitoring prend également en charge les jobs Apache Spark sur les plateformes suivantes :

{{< card-grid >}}
  {{< image-card href="/data_observability/jobs_monitoring/kubernetes/" src="integrations_logos/kubernetes.png" alt="Kubernetes" >}}
  {{< image-card href="/data_observability/jobs_monitoring/emr" src="integrations_logos/amazon_emr.png" alt="Amazon EMR" >}}
  {{< image-card href="/data_observability/jobs_monitoring/dataproc/" src="integrations_logos/google_cloud_dataproc.png" alt="GCP Dataproc" >}}
{{< /card-grid >}}

## Explorer Data Observability: Jobs Monitoring {#explore-data-observability-jobs-monitoring}

### Identifier facilement les jobs peu fiables et inefficaces {#easily-identify-unreliable-and-inefficient-jobs}

Affichez tous les jobs sur l'ensemble des comptes cloud et des espaces de travail. Identifiez les jobs en échec nécessitant une intervention ou repérez ceux dont le taux d'inactivité du CPU est élevé, qui consomment beaucoup de ressources de calcul et qui devraient être optimisés.

### Recevoir des alertes sur les jobs problématiques {#receive-alerts-on-problematic-jobs}

Les Datadog monitors envoient des alertes lorsqu'un job échoue ou dépasse son temps d'exécution prévu. Parcourez les [modèles de monitor][1] pour surveiller les jobs de données spécifiques à vos intégrations installées.

### Analyser et dépanner des jobs individuels {#analyze-and-troubleshoot-individual-jobs}

Cliquez sur un job pour voir ses performances sur plusieurs exécutions, ainsi que les messages d'erreur pour les exécutions ayant échoué.

{{< img src="data_jobs/djm_job_062024.png" alt="Page de vue d'ensemble du job pour le job Spark Application 'product-insights'" style="width:100%;" >}}

### Analyser une exécution individuelle {#analyze-an-individual-run}

Cliquer sur une exécution ouvre un panneau latéral détaillant le temps passé sur chaque job et chaque phase Spark, ainsi qu'une répartition de la consommation des ressources et des métriques Spark, telles que le taux d'inactivité du CPU de l'exécuteur, le volume de données en entrée et en sortie, le shuffling et le débordement sur disque. Depuis ce panneau, vous pouvez corréler l'exécution avec l'utilisation des ressources des nœuds exécuteur et pilote, les logs, ainsi que la configuration du job et du cluster.

Sur l'onglet {{< ui >}}Infrastructure{{< /ui >}}, vous pouvez corréler l'exécution aux métriques d'infrastructure.

{{< img src="data_jobs/djm_run_infra_062024.png" alt="Data Observability: Jobs Monitoring > Panneau d'exécution, onglet Infrastructure" style="width:100%;" >}}

Pour une exécution ayant échoué, consultez l'onglet {{< ui >}}Errors{{< /ui >}} pour voir la trace de pile, ce qui peut vous aider à déterminer où et comment cette défaillance s'est produite.

Pour déterminer pourquoi une phase prend beaucoup de temps à se terminer, vous pouvez utiliser l'onglet {{< ui >}}Spark Task Metrics{{< /ui >}} pour afficher les métriques au niveau des tâches pour une phase Spark spécifique, afin d'identifier une asymétrie des données. Visualisez la répartition du temps passé et des données consommées par les différentes tâches.

{{< img src="data_jobs/djm_task_metrics.png" alt="Data Observability: Jobs Monitoring > Panneau d'exécution, onglet Spark Task Metrics" style="width:100%;" >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/templates
[2]: /fr/data_observability/lineage/
[3]: /fr/monitors/types/data_observability/#job-monitors
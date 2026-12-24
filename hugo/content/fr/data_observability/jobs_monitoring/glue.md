---
description: 'Activez Data Observability : Jobs Monitoring pour les jobs AWS Glue
  avec Datadog.'
further_reading:
- link: /data_jobs
  tag: Documentation
  text: 'Data Observability : Jobs Monitoring'
- link: /integrations/amazon-web-services/
  tag: Documentation
  text: Intégration AWS
- link: /monitors/types/data_observability/
  tag: Documentation
  text: Monitor Data Observability
- link: https://www.datadoghq.com/blog/aws-glue-data-observability/
  tag: Blog
  text: Détectez les données AWS Glue obsolètes avant qu'elles n'affectent votre activité
title: Jobs Monitoring pour AWS Glue
---
## Présentation {#overview}

[Data Observability: Jobs Monitoring][6] offre une visibilité sur les performances et la fiabilité de vos jobs AWS Glue.

## Prérequis {#prerequisites}

Avant de commencer, assurez-vous de disposer des éléments suivants :

- Un compte AWS avec des jobs Glue que vous souhaitez surveiller.
- L'[intégration AWS Datadog][1] configurée pour le compte.
- Des autorisations IAM pour modifier les politiques du rôle Datadog.

## Configurez le compte AWS {#configure-the-aws-account}

1. Accédez à [{{< ui >}}Datadog Data Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][2].
2. Cliquez sur {{< ui >}}Configure{{< /ui >}} à côté d'AWS Glue.

   {{< img src="data_observability/aws_glue/settings-configure-button.png" alt="Option de configuration AWS Glue sur la page des paramètres de Data Observability" style="width:100%;" >}}

3. Sélectionnez un compte AWS existant déjà connecté à Datadog, ou ajoutez-en un nouveau. Pour obtenir de l'aide sur l'ajout d'un nouveau compte, consultez la [documentation de l'intégration AWS][1].

   {{< img src="data_observability/aws_glue/account-selection.png" alt="Menu déroulant de sélection de compte AWS dans le flux de configuration" style="width:100%;" >}}

## Ajoutez les autorisations IAM requises {#add-required-iam-permissions}

Le crawler Data Observability nécessite des autorisations supplémentaires pour surveiller les jobs Glue. Attachez la politique suivante au rôle IAM Datadog configuré pour votre intégration AWS :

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

Certaines de ces autorisations sont liées à la surveillance des tables Iceberg dans Glue. Pour plus de détails sur les autorisations IAM liées aux jeux de données, consultez la [documentation AWS Glue Data Quality Monitoring][7].

## Configurez le crawler {#configure-the-crawler}

1. Sélectionnez les régions AWS où se trouvent vos jobs Glue.
2. Activez le commutateur {{< ui >}}Job Monitoring{{< /ui >}}.

   {{< img src="data_observability/aws_glue/crawler-configuration.png" alt="Configuration du crawler affichant la sélection de la région et les options de fréquence de synchronisation" style="width:100%;" >}}

3. Cliquez sur {{< ui >}}Save{{< /ui >}}.

## (Facultatif) Configurer les logs des jobs Glue {#optional-configure-glue-jobs-logs}

1. Suivez [ces étapes][5] pour envoyer les logs AWS de CloudWatch vers Datadog.
2. Configurez manuellement les déclencheurs dans **AWS CloudWatch** pour capturer les logs AWS Glue.
   Par défaut, les logs Glue sont stockés dans les groupes de logs suivants :
   - `/aws-glue/jobs/error`
   - `/aws-glue/jobs/output`
   - `/aws-glue/jobs/logs-v2`

3. **Remarque** : une fois les logs ingérés dans Datadog, le nom du groupe de logs CloudWatch est mappé sur l'attribut `host` dans Datadog Logs.
4. Créez un index de logs incluant les logs dont l'attribut `host` correspond :
   - `/aws-glue/jobs/error`
   - `/aws-glue/jobs/output`
   - `/aws-glue/jobs/logs-v2`

Cela permet de s'assurer que les logs peuvent faire l'objet de recherches et sont disponibles dans l'onglet {{< ui >}}Glue{{< /ui >}} de **Data Observability: Jobs Monitoring**.

## (Facultatif) Configurer les métriques Glue {#optional-configure-glue-metrics}

Activez la tuile [Glue Integration][4] pour la collecte des métriques Glue.
Les métriques devraient être disponibles dans l'onglet {{< ui >}}Glue{{< /ui >}} du job, dans **Data Observability: Jobs Monitoring**.

## (Facultatif) Activer le lignage des jeux de données {#optional-enable-dataset-lineage}

Les jobs Glue exécutés avec le moteur Spark peuvent émettre des événements OpenLineage directement vers Datadog. Cela permet d'obtenir un lignage au niveau des jeux de données, en indiquant quels jeux de données votre job lit et écrit.

**Remarque** : AWS Glue inclut le connecteur Spark OpenLineage dans son chemin de classe par défaut. Pour utiliser une version plus récente, ajoutez manuellement le fichier JAR du connecteur via le paramètre de job Glue `--extra-jars` et définissez `--user-jars-first=true` pour remplacer la version fournie. Par exemple : `--extra-jars s3://<YOUR_BUCKET>/openlineage-spark-<VERSION>.jar` et `--user-jars-first true`.

### Configurer la SparkSession {#configure-the-sparksession}

Dans votre script de job Glue, configurez `SparkSession` avec les paramètres suivants :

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

Remplacez `<DD_DATA_OBSERVABILITY_INTAKE>` par `https://data-obs-intake.`{{< region-param key="dd_site" code="true" >}}. Remplacez `<DATADOG_API_KEY>` par votre clé d'API Datadog. `spark.glue.JOB_RUN_ID` est la propriété de configuration Spark automatiquement définie par AWS Glue avec l'ID d'exécution du job actuel — utilisez-la telle quelle.

### Validez {#validate}

Après avoir activé OpenLineage, ouvrez une exécution de job dans [Data Observability: Jobs Monitoring][6]. Dans le graphique en flammes, des spans supplémentaires tels que `spark.application` ou `spark.sql_job` devraient apparaître. Les charges utiles de ces spans devraient être utiles lors du débogage de l'extraction des jeux de données.

## Étapes suivantes {#next-steps}

Le crawler s'exécute à intervalles de quelques minutes.
Dans Datadog, consultez la page [Data Observability: Jobs Monitoring][6] pour voir la liste de vos exécutions de jobs Glue après la configuration.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/integrations/amazon-web-services/
[2]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: /fr/integrations/amazon-glue/
[5]: /fr/logs/guide/send-aws-services-logs-with-the-datadog-lambda-function/?tab=awsconsole
[6]: https://app.datadoghq.com/data-jobs/
[7]: /fr/data_observability/quality_monitoring/data_lakes/aws_glue/?tab=specificdatabases#optional-restrict-access-to-specific-databases-and-tables
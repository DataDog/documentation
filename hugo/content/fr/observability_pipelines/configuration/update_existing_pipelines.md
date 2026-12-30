---
aliases:
- /fr/observability_pipelines/update_existing_pipelines/
description: Découvrez comment mettre à jour et déployer des modifications apportées
  aux paramètres de source, de destination et de processeur d'un pipeline Observability
  Pipelines existant.
disable_toc: false
title: Mettre à jour des pipelines existants
---
## Présentation {#overview}

Pour les pipelines existants dans Observability Pipelines, vous pouvez mettre à jour et déployer des modifications pour les paramètres de source, les paramètres de destination et les processeurs dans l'interface utilisateur d'Observability Pipelines. Mais si vous utilisez des variables d'environnement et souhaitez mettre à jour les variables d'environnement de la source et de la destination, vous devez mettre à jour manuellement le Worker avec les nouvelles valeurs.

Ce document explique comment mettre à jour le pipeline dans l'interface utilisateur. Vous pouvez également utiliser l'API [update a pipeline][2] ou la ressource Terraform [datadog_observability_pipeline][3] pour mettre à jour les pipelines existants.

Consultez [Exporter une configuration de pipeline vers JSON ou Terraform][4] si vous souhaitez déployer par programmation un pipeline mis à jour dans l'interface utilisateur.

## Mettre à jour un pipeline existant {#update-an-existing-pipeline}

1. Accédez à [Observability Pipelines][1].
1. Sélectionnez le pipeline que vous souhaitez mettre à jour.
1. Cliquez sur {{< ui >}}Edit Pipeline{{< /ui >}} dans le coin supérieur droit.
1. Apportez des modifications au pipeline.
	- Pour examiner vos modifications avant de les déployer, consultez la section [Afficher les modifications depuis le dernier déploiement](#view-changes-since-the-last-deployment).
	- Si vous mettez à jour les paramètres de la source ou de la destination affichés dans les tuiles, ou si vous mettez à jour et ajoutez des processeurs, effectuez les modifications puis cliquez sur {{< ui >}}Next: Deploy Changes{{< /ui >}}.
	- Pour mettre à jour les variables d'environnement de la source ou de la destination, cliquez sur {{< ui >}}Go to Worker Installation Steps{{< /ui >}} et consultez [Mettre à jour les variables d'environnement de la source ou de la destination](#update-source-or-destination-environment-variables) pour obtenir des instructions.
1. Si vous ajoutez, mettez à jour ou supprimez une source, une destination ou les secrets correspondants, vous devez redémarrer le Worker à l'aide d'une commande telle que `sudo systemctl restart observability-pipelines-worker` pour que la modification prenne effet.

### Afficher les modifications depuis le dernier déploiement {#view-changes-since-the-last-deployment}

Avant de déployer, vous pouvez examiner les modifications que vous avez apportées au pipeline depuis son dernier déploiement. La vue des modifications est en lecture seule. Si le pipeline ne présente aucune modification depuis le dernier déploiement, {{< ui >}}Next: Deploy Changes{{< /ui >}} et son menu déroulant sont désactivés.

1. Cliquez sur la flèche du menu déroulant à côté de {{< ui >}}Next: Deploy Changes{{< /ui >}}.
1. Sélectionnez {{< ui >}}View changes since last deploy{{< /ui >}}.

Le graphe du pipeline s'ouvre et compare vos modifications avec la dernière version déployée (**Since Version N**). Les composants qui ont été modifiés sont étiquetés :

| Étiquette        | Description                                                                |
|--------------|----------------------------------------------------------------------------|
| **Added**    | Le composant est nouveau depuis le dernier déploiement.                            |
| **Removed**  | Le composant était présent dans la dernière version déployée, mais ne figure pas dans vos modifications. |
| **Modified** | La configuration du composant a changé depuis le dernier déploiement.           |
| **Moved**    | Le composant est présent dans les deux versions, mais à des positions différentes dans la configuration. |

{{< img src="observability_pipelines/view_changes_since_last_deploy.png" alt="Vue des modifications avec un processeur Quota et un groupe de processeurs ajoutés, un processeur Edit Fields modifié et un processeur Filter supprimé." style="width:100%;" >}}

Dans la vue des modifications, vous pouvez :

- Cliquez sur le résumé des modifications (par exemple, **2 added 1 removed 1 modified**) pour voir la liste de toutes les modifications. Utilisez le menu déroulant {{< ui >}}Show{{< /ui >}} pour filtrer la liste par composants ajoutés, supprimés ou modifiés.
- Cliquez sur l'icône **</>** sur un composant, puis cliquez sur {{< ui >}}Diff{{< /ui >}} pour comparer sa configuration avec la dernière version déployée. Cliquez sur {{< ui >}}JSON{{< /ui >}} pour voir la configuration du composant sans la comparaison.
- Cliquez sur {{< ui >}}View Diff{{< /ui >}} pour comparer la configuration JSON complète du pipeline avec la dernière version déployée. La dernière version déployée se trouve à gauche et vos modifications se trouvent à droite.
- Cliquez sur la flèche déroulante à côté de {{< ui >}}View Diff{{< /ui >}} et sélectionnez {{< ui >}}View Raw JSON{{< /ui >}} pour voir la configuration JSON complète du pipeline avec vos modifications.

Cliquez sur le **X** dans le coin supérieur droit pour fermer la vue des modifications et revenir à la modification du pipeline.

Une fois le déploiement effectué, Observability Pipelines enregistre les modifications en tant que nouvelle version du pipeline. Consultez [Historique des versions du pipeline][5] pour plus d'informations.

### Mettre à jour les variables d'environnement de la source ou de la destination {#update-source-or-destination-environment-variables}

Sur la page d'installation du Worker :
1. Sélectionnez votre plateforme dans le menu déroulant {{< ui >}}Choose your installation platform{{< /ui >}}.
1. Si vous souhaitez mettre à jour les variables d'environnement de la source, mettez à jour les informations relatives à votre source de données.
{{< tabs >}}
{{% tab "Amazon Data Firehose" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/amazon_data_firehose %}}

{{% /tab %}}
{{% tab "Amazon S3" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/amazon_s3 %}}

{{% /tab %}}
{{% tab "CrowdStrike FDR" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/crowdstrike_fdr %}}

{{% /tab %}}
{{% tab "Datadog Agent" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/datadog_agent %}}

{{% /tab %}}
{{% tab "Fluent" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/fluent %}}

{{% /tab %}}
{{% tab "Google Pub/Sub" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/google_pubsub %}}

{{% /tab %}}
{{% tab "Client HTTP" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/http_client %}}

{{% /tab %}}
{{% tab "Serveur HTTP" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/http_server %}}

{{% /tab %}}
{{% tab "Kafka" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/kafka %}}

{{% /tab %}}
{{% tab "Logstash" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/logstash %}}

{{% /tab %}}
{{% tab "MySQL" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/mysql %}}

{{% /tab %}}
{{% tab "OpenTelemetry" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/opentelemetry %}}

{{% /tab %}}
{{% tab "Prometheus" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/prometheus %}}

{{% /tab %}}
{{% tab "Socket" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/socket %}}

{{% /tab %}}
{{% tab "Splunk HEC" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_hec %}}

{{% /tab %}}
{{% tab "Splunk TCP" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_tcp %}}

{{% /tab %}}
{{% tab "SQL Server" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sql_server %}}

{{% /tab %}}
{{% tab "Sumo Logic" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sumo_logic %}}

{{% /tab %}}
{{% tab "Syslog" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/syslog %}}

{{% /tab %}}
{{% tab "WebSocket" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/websocket %}}

{{% /tab %}}
{{< /tabs >}}
1. Si vous souhaitez mettre à jour les variables d'environnement de destination, mettez à jour les informations relatives à votre destination de données.
{{< tabs >}}
{{% tab "Amazon OpenSearch" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/amazon_opensearch %}}

{{% /tab %}}
{{% tab "Amazon Security Lake" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/amazon_security_lake %}}

{{% /tab %}}
{{% tab "Azure Data Explorer" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/azure_data_explorer %}}

{{% /tab %}}
{{% tab "ClickHouse" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/clickhouse %}}

{{% /tab %}}
{{% tab "CrowdStrike NG-SIEM" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/crowdstrike_ng_siem %}}

{{% /tab %}}
{{% tab "Databricks" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/databricks_zerobus %}}

{{% /tab %}}
{{% tab "Datadog Logs" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

{{% /tab %}}
{{% tab "Datadog Metrics" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

{{% /tab %}}
{{% tab "Datadog Archives" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_amazon_s3 %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_google_cloud_storage %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_azure_storage %}}

{{% /tab %}}
{{% tab "Elasticsearch" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/elasticsearch %}}

{{% /tab %}}
{{% tab "Google Pub/Sub" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/google_pubsub %}}

{{% /tab %}}
{{% tab "Google SecOps" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/chronicle %}}

{{% /tab %}}
{{% tab "Client HTTP" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/http_client %}}

{{% /tab %}}
{{% tab "Kafka" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/kafka %}}

{{% /tab %}}
{{% tab "Microsoft Sentinel" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/microsoft_sentinel %}}

{{% /tab %}}
{{% tab "New Relic" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/new_relic %}}

{{% /tab %}}
{{% tab "OpenSearch" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/opensearch %}}

{{% /tab %}}
{{% tab "OpenTelemetry" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/opentelemetry_metrics %}}

{{% /tab %}}
{{% tab "Prometheus" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/prometheus %}}

{{% /tab %}}
{{% tab "SentinelOne" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/sentinelone %}}

{{% /tab %}}
{{% tab "Socket" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/socket %}}

{{% /tab %}}
{{% tab "Splunk HEC" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/splunk_hec %}}

{{% /tab %}}
{{% tab "Sumo Logic" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/sumo_logic %}}

{{% /tab %}}
{{% tab "Syslog" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/syslog %}}

{{% /tab %}}
{{< /tabs >}}

1. Suivez les instructions correspondant à votre environnement pour mettre à jour le Worker :
{{< tabs >}}
{{% tab "Docker" %}}

1. Cliquez sur {{< ui >}}Select API key{{< /ui >}} pour choisir la clé d'API Datadog que vous souhaitez utiliser.
1. Exécutez la commande fournie dans l'interface utilisateur pour installer le Worker. La commande est automatiquement renseignée avec les variables d'environnement que vous avez saisies précédemment.
    ```shell
    docker run -i -e DD_API_KEY=<DATADOG_API_KEY> \
        -e DD_OP_PIPELINE_ID=<PIPELINE_ID> \
        -e DD_SITE=<DATADOG_SITE> \
        -e <SOURCE_ENV_VARIABLE> \
        -e <DESTINATION_ENV_VARIABLE> \
        -p 8088:8088 \
        datadog/observability-pipelines-worker run
    ```
    **Note**: By default, the `docker run` command exposes the same port the Worker is listening on. If you want to map the Worker's container port to a different port on the Docker host, use the `-p | --publish` option:
    ```
    -p 8282:8088 datadog/observability-pipelines-worker run
    ```
1. Cliquez sur {{< ui >}}Navigate Back{{< /ui >}} pour revenir à la page de modification du pipeline d'Observability Pipelines.
1. Cliquez sur {{< ui >}}Next: Deploy Changes{{< /ui >}}.

{{% /tab %}}
{{% tab "Kubernetes" %}}

1. Téléchargez le [fichier de valeurs du chart Helm][101].
1. Cliquez sur {{< ui >}}Select API key{{< /ui >}} pour choisir la clé d'API Datadog que vous souhaitez utiliser.
1. Mettez à jour le chart Helm Datadog vers la dernière version :
    ```shell
    helm repo update
    ```
1. Exécutez la commande fournie dans l'interface utilisateur pour installer le Worker. La commande est automatiquement renseignée avec les variables d'environnement que vous avez saisies précédemment.
    ```shell
    helm upgrade --install opw \
    -f values.yaml \
    --set datadog.apiKey=<DATADOG_API_KEY> \
    --set datadog.pipelineId=<PIPELINE_ID> \
    --set <SOURCE_ENV_VARIABLES> \
    --set <DESTINATION_ENV_VARIABLES> \
    datadog/observability-pipelines-worker
    ```
1. Cliquez sur {{< ui >}}Navigate Back{{< /ui >}} pour revenir à la page de modification du pipeline d'Observability Pipelines.
1. Cliquez sur {{< ui >}}Next: Deploy Changes{{< /ui >}}.

[101]: /fr/resources/yaml/observability_pipelines/v2/setup/values.yaml

{{% /tab %}}
{{% tab "Linux (APT)" %}}

1. Cliquez sur {{< ui >}}Select API key{{< /ui >}} pour choisir la clé d'API Datadog que vous souhaitez utiliser.
1. Exécutez la commande en une étape fournie dans l'interface utilisateur pour réinstaller le Worker.

	**Remarque** : Les variables d'environnement utilisées par le Worker dans `/etc/default/observability-pipelines-worker` ne sont pas mises à jour lors des exécutions ultérieures du script d'installation. Si des modifications sont nécessaires, mettez à jour le fichier manuellement et redémarrez le Worker.

Si vous préférez ne pas utiliser le script d'installation en une ligne, suivez ces instructions étape par étape :
1. Exécutez les commandes suivantes pour mettre à jour votre dépôt `apt` local et installer la dernière version du Worker :
    ```shell
    sudo apt-get update
    sudo apt-get install observability-pipelines-worker datadog-signing-keys
    ```
1. Ajoutez vos clés, votre site (par exemple `datadoghq.com` pour US1), ainsi que les variables d'environnement source et destination au fichier d'environnement du Worker :
    ```shell
    sudo cat <<EOF > /etc/default/observability-pipelines-worker
    DD_API_KEY=<DATADOG_API_KEY>
    DD_OP_PIPELINE_ID=<PIPELINE_ID>
    DD_SITE=<DATADOG_SITE>
    <SOURCE_ENV_VARIABLES>
    <DESTINATION_ENV_VARIABLES>
    EOF
    ```
1. Redémarrez le Worker :
    ```shell
    sudo systemctl restart observability-pipelines-worker
    ```
1. Cliquez sur {{< ui >}}Navigate Back{{< /ui >}} pour revenir à la page de modification du pipeline d'Observability Pipelines.
1. Cliquez sur {{< ui >}}Next: Deploy Changes{{< /ui >}}.

{{% /tab %}}
{{% tab "Linux (RPM)" %}}

1. Cliquez sur {{< ui >}}Select API key{{< /ui >}} pour choisir la clé d'API Datadog que vous souhaitez utiliser.
1. Exécutez la commande en une étape fournie dans l'interface utilisateur pour réinstaller le Worker.

	**Remarque** : Les variables d'environnement utilisées par le Worker dans `/etc/default/observability-pipelines-worker` ne sont pas mises à jour lors des exécutions ultérieures du script d'installation. Si des modifications sont nécessaires, mettez à jour le fichier manuellement et redémarrez le Worker.

Si vous préférez ne pas utiliser le script d'installation en une ligne, suivez ces instructions étape par étape :
1. Mettez à jour vos paquets et installez la dernière version du Worker :
    ```shell
    sudo yum makecache
    sudo yum install observability-pipelines-worker
    ```
1. Ajoutez vos clés, votre site (par exemple `datadoghq.com` pour US1), ainsi que les variables d'environnement source et destination au fichier d'environnement du Worker :
    ```shell
    sudo cat <<-EOF > /etc/default/observability-pipelines-worker
    DD_API_KEY=<DATADOG_API_KEY>
    DD_OP_PIPELINE_ID=<PIPELINE_ID>
    DD_SITE=<DATADOG_SITE>
    <SOURCE_ENV_VARIABLES>
    <DESTINATION_ENV_VARIABLES>
    EOF
    ```
1. Redémarrez le Worker :
    ```shell
    sudo systemctl restart observability-pipelines-worker
    ```
1. Cliquez sur {{< ui >}}Navigate Back{{< /ui >}} pour revenir à la page de modification du pipeline d'Observability Pipelines.
1. Cliquez sur {{< ui >}}Next: Deploy Changes{{< /ui >}}.

{{% /tab %}}
{{% tab "CloudFormation" %}}

1. Sélectionnez le volume de logs attendu pour le pipeline dans le menu déroulant.
1. Sélectionnez la région AWS que vous souhaitez utiliser pour installer le Worker.
1. Cliquez sur {{< ui >}}Select API key{{< /ui >}} pour choisir la clé d'API Datadog que vous souhaitez utiliser.
1. Cliquez sur {{< ui >}}Launch CloudFormation Template{{< /ui >}} pour accéder à la console AWS afin de vérifier la configuration de la pile, puis lancez-la. Assurez-vous que les paramètres CloudFormation sont définis comme prévu.
1. Sélectionnez le VPC et le sous-réseau que vous souhaitez utiliser pour installer le Worker.
1. Examinez et cochez les cases des autorisations nécessaires pour IAM. Cliquez sur {{< ui >}}Submit{{< /ui >}} pour créer la pile. CloudFormation gère l'installation à ce stade ; les instances Worker sont lancées, le logiciel nécessaire est téléchargé et le Worker démarre automatiquement.
1. Supprimez la pile CloudFormation précédente et les ressources qui y sont associées.
1. Cliquez sur {{< ui >}}Navigate Back{{< /ui >}} pour revenir à la page de modification du pipeline Observability Pipelines.
1. Cliquez sur {{< ui >}}Next: Deploy Changes{{< /ui >}}.

{{% /tab %}}
{{< /tabs >}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /fr/api/latest/observability-pipelines/#update-a-pipeline
[3]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/observability_pipeline
[4]: /fr/observability_pipelines/configuration/export_pipeline_configuration/
[5]: /fr/observability_pipelines/configuration/version_history/
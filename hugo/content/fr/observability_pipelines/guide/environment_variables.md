---
aliases:
- /fr/observability_pipelines/environment_variables/
description: Trouvez les variables d'environnement disponibles pour les sources, les
  processeurs et les destinations d'Observability Pipelines.
disable_toc: false
title: Variables d'environnement
---
## Présentation {#overview}

Certains composants d'Observability Pipelines nécessitent la configuration de variables d'environnement. Ce document répertorie les variables d'environnement pour les différentes sources, processeurs et destinations.

**Remarque** : Lorsque vous configurez un pipeline et installez le Worker, si vous saisissez des identifiants secrets puis choisissez d'utiliser des variables d'environnement, la variable d'environnement est l'identifiant saisi précédé de `DD_OP`. Par exemple, si vous avez saisi `PASSWORD_1` pour un identifiant de mot de passe, la variable d'environnement pour ce mot de passe est `DD_OP_PASSWORD_1`.

## Variables d'environnement du composant {#component-environment-variables}

{{< tabs >}}
{{% tab "Sources" %}}

### Amazon Data Firehose {#amazon-data-firehose}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/amazon_data_firehose %}}

### Amazon S3 {#amazon-s3}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/amazon_s3 %}}

### CrowdStrike FDR {#crowdstrike-fdr}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/crowdstrike_fdr %}}

### Datadog Agent {#datadog-agent}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/datadog_agent %}}

### Fluent {#fluent}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/fluent %}}

### Google Pub/Sub {#google-pubsub}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/google_pubsub %}}

### HTTP Client {#http-client}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/http_client %}}

### HTTP Server {#http-server}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/http_server %}}

### Kafka {#kafka}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/kafka %}}

### Logstash {#logstash}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/logstash %}}

### MySQL {#mysql}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/mysql %}}

### OpenTelemetry {#opentelemetry}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/opentelemetry %}}

### Prometheus {#prometheus}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/prometheus %}}

### Socket {#socket}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/socket %}}

### Splunk HEC {#splunk-hec}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_hec %}}

### Splunk TCP {#splunk-tcp}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_tcp %}}
- Limite de connexion (facultative) :
    - Le nombre maximal de connexions à la source. Si non défini ou défini sur `0`, il n'y a aucune limite.
    - La variable d'environnement est `DD_OP_SPLUNK_TCP_CONNECTION_LIMIT`.
- Longueur maximale de trame (facultative) :
    - La longueur maximale de trame, en octets, pour un événement. Par défaut, il n'y a aucune limite.
    - La variable d'environnement est `DD_OP_SPLUNK_TCP_MAX_FRAME_LENGTH`.
- Temps d'inactivité TCP keepalive (facultatif) :
    - Le nombre de secondes pendant lesquelles une connexion peut être inactive avant que le Worker n'envoie une sonde TCP keepalive. La valeur par défaut est `60`.
    - La variable d'environnement est `DD_OP_SPLUNK_TCP_KEEPALIVE_TIME_SECS`.

### SQL Server {#sql-server}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sql_server %}}

### Sumo Logic {#sumo-logic}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sumo_logic %}}

### Syslog {#syslog}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/syslog %}}

{{% /tab %}}

{{% tab "Processeurs" %}}

### Ajoutez des variables d'environnement {#add-environment-variables}

- Liste d'autorisation
  - La liste d'autorisation est une liste, séparée par des virgules, de variables d'environnement dont vous souhaitez extraire les valeurs et les utiliser avec ce processeur.
  - Stocké dans la variable d'environnement `DD_OP_PROCESSOR_ADD_ENV_VARS_ALLOWLIST`.

### Réduire {#reduce}

- Fenêtre d'agrégation (facultative)
  - Durée pendant laquelle un processeur Reduce agrège les événements avant d'envoyer le log réduit. Voir [Définir la fenêtre d'agrégation](/observability_pipelines/processors/reduce/#set-the-aggregation-window) pour plus d'informations.
  - Stockée dans la variable d'environnement `DD_OP_REDUCE_WINDOW_SECS`.
  - Nécessite la version 2.25.0 ou ultérieure de Worker.

{{% /tab %}}
{{% tab "Destinations" %}}

### Amazon OpenSearch {#amazon-opensearch}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/amazon_opensearch %}}

### Amazon Security Lake {#amazon-security-lake}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/amazon_security_lake %}}

### Azure Data Explorer {#azure-data-explorer}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/azure_data_explorer %}}

### CrowdStrike NG-SIEM {#crowdstrike-ng-siem}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/crowdstrike_ng_siem %}}

### Databricks (Zerobus) {#databricks-zerobus}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/databricks_zerobus %}}

### Datadog APM {#datadog-apm}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

### Datadog Logs {#datadog-logs}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

### Datadog Metrics {#datadog-metrics}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

### Datadog Archives {#datadog-archives}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_amazon_s3 %}}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_google_cloud_storage %}}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_azure_storage %}}

### Elasticsearch {#elasticsearch}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/elasticsearch %}}

### Google Pub/Sub {#google-pubsub-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/google_pubsub %}}

### Google SecOps {#google-secops}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/chronicle %}}

### HTTP Client {#http-client-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/http_client %}}

### Kafka {#kafka-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/kafka %}}

### Microsoft Sentinel {#microsoft-sentinel}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/microsoft_sentinel %}}

### New Relic {#new-relic}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/new_relic %}}

### OpenSearch {#opensearch}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/opensearch %}}

### OpenTelemetry {#opentelemetry-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/opentelemetry_metrics %}}

### Prometheus {#prometheus-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/prometheus %}}

### SentinelOne {#sentinelone}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/sentinelone %}}

### Socket {#socket-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/socket %}}

### Splunk HEC {#splunk-hec-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/splunk_hec %}}

### Sumo Logic {#sumo-logic-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/sumo_logic %}}

### Syslog {#syslog-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/syslog %}}

{{% /tab %}}
{{< /tabs >}}
---
aliases:
- /fr/observability_pipelines/destinations/cloudprem/
description: Apprenez à envoyer des logs vers Datadog BYOC (Bring Your Own Cloud)
  for Logs en utilisant l'Observability Pipelines Worker.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Destination Datadog BYOC for Logs
---
{{< product-availability >}}

## Présentation {#overview}

Utilisez la destination BYOC (Bring Your Own Cloud) for Logs d'Observability Pipelines pour envoyer des logs vers Datadog BYOC for Logs.


## Prérequis {#prerequisites}

Un cluster BYOC for Logs en cours d'exécution est requis pour recevoir des logs. Pour un déploiement par Operator, créez d'abord le pipeline et sa destination, puis déployez le cluster et le Worker géré avec l'ID du pipeline. Pour un Worker géré séparément, déployez le cluster et obtenez son endpoint d'ingestion avant d'installer le Worker. Consultez les [guides d'installation de BYOC for Logs][3].

## Configuration {#setup}

Configurez la destination BYOC for Logs lorsque vous [configurez un pipeline][4]. Vous pouvez configurer un pipeline dans l'[interface utilisateur][1], en utilisant l'[API][5], ou avec [Terraform][6]. Les étapes de cette section sont configurées dans l'interface utilisateur.

### Paramètres facultatifs {#optional-settings}

#### Activer TLS {#enable-tls}

<div class="alert alert-danger">Pour la gestion des secrets : saisissez uniquement les identifiants du mot de passe de la clé TLS. Ne <b>saisissez pas</b> les valeurs réelles.</div>

{{% observability_pipelines/tls_settings %}}
- (Facultatif) Saisissez le nom du serveur pour la vérification du certificat TLS.

{{% observability_pipelines/secrets_env_var_note %}}

#### Mise en mémoire tampon {#buffering}

Après avoir sélectionné la destination BYOC for Logs dans la pipeline UI, vous pouvez configurer la mise en tampon.

{{% observability_pipelines/destination_buffer %}}

{{< img src="observability_pipelines/destinations/cloudprem_settings.png" alt="Les paramètres de la destination BYOC for Logs" style="width:35%;" >}}

## Valeurs par défaut des secrets {#secret-defaults}

Pour un Worker géré par un `DatadogBYOCCluster`, l'Operator fournit l'endpoint de l'indexeur BYOC for Logs, le site Datadog et la clé d'API partagée. Configurez la destination du pipeline avant le déploiement, puis fournissez l'ID du pipeline dans `spec.components.pipelines[].pipelineID`. Les paramètres d'endpoint manuels suivants s'appliquent aux Workers autonomes. Consultez [Installer BYOC for Logs avec le Datadog Operator][10].

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Gestion des secrets" %}}

- Identifiant de l'URL de l'endpoint BYOC for Logs :
	- Référence le endpoint d'ingestion vers lequel Observability Pipelines envoie les logs.
	- Dans votre gestionnaire de secrets :
		- Définissez l'URL du cluster, telle que `http://byoc-logs.acme.internal:7280`. **Remarque** : L'URL doit inclure le port.
		- Le Worker ajoute `/api/v2/logs` et `/api/v1/validate` à l'URL de l'endpoint ; ces endpoints doivent donc être autorisés si vous utilisez des règles de transfert ou de pare-feu.
	- L'identifiant par défaut est `DESTINATION_CLOUDPREM_ENDPOINT_URL`.
- Identifiant de la phrase secrète TLS de BYOC for Logs (lorsque TLS est activé) :
	- L'identifiant par défaut est `DESTINATION_CLOUDPREM_KEY_PASS`.

{{% /tab %}}

{{% tab "Variables d'environnement" %}}

{{< img src="observability_pipelines/destinations/cloudprem_env_vars.png" alt="La page d'installation affichant le champ de variable d'environnement BYOC for Logs" style="width:75%;" >}}

- URL de l'endpoint BYOC for Logs
	- Observability Pipelines envoie les logs vers l'endpoint d'ingestion BYOC for Logs. Définissez l'URL du cluster, telle que `http://byoc-logs.acme.internal:7280`. **Remarque** : L'URL doit inclure le port.
	- Le Worker ajoute `/api/v2/logs` et `/api/v1/validate` à l'URL de l'endpoint ; ces endpoints doivent donc être autorisés si vous utilisez des règles de transfert ou de pare-feu.
  - Stocké en tant que variable d'environnement : `DD_OP_DESTINATION_CLOUDPREM_ENDPOINT_URL`.
- Phrase secrète TLS pour BYOC for Logs (lorsque TLS est activé)
  - Stocké en tant que variable d'environnement : `DD_OP_DESTINATION_CLOUDPREM_KEY_PASS`.

{{% /tab %}}
{{< /tabs >}}

## Métriques de santé {#health-metrics}

Pour les [métriques de composant][7] et les [métriques de tampon de destination][8] émises par toutes les destinations, consultez la documentation [Pipelines Usage Metrics][9]. Pour filtrer ou regrouper par métriques de destination Datadog Logs, utilisez le tag `component_type:datadog_logs`.

## Comment fonctionne la destination {#how-the-destination-works}

### Regroupement d'événements {#event-batching}

Un lot d'événements est vidé lorsque l'un de ces paramètres est atteint. Consultez [Regroupement d'événements par destination][2] pour plus d'informations.

| Nombre maximal d'événements | Taille maximale (Mo) | Délai d'attente (secondes)   |
|----------------|-------------------|---------------------|
| 1 000          | 4,25              | 5                   |

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /fr/observability_pipelines/destinations/#event-batching
[3]: /fr/byoc-logs/install/
[4]: /fr/observability_pipelines/configuration/set_up_pipelines/
[5]: /fr/api/latest/observability-pipelines/
[6]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[7]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[8]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#destination-buffer-metrics
[9]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[10]: /fr/byoc-logs/install/datadog_operator/
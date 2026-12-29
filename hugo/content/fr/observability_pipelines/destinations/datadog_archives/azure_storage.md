---
aliases:
- /fr/observability_pipelines/destinations/azure_storage/
code_lang: azure_storage
code_lang_weight: 2
description: Apprenez à envoyer des logs vers un conteneur Azure Storage, éventuellement
  pour l'archivage et la réhydratation dans Datadog.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Destination Azure Storage (Datadog Archives)
type: multi-code-lang
---
{{< product-availability >}}

## Présentation {#overview}

Utilisez la destination Azure Storage pour envoyer des logs vers un conteneur Azure Storage. Pour l'[archivage][1] et la [réhydratation][2], consultez la section [Configurer Log Archives](#configure-log-archives). Pour interroger ces logs avec [Archive Search][18], consultez la section [Archive Search](#archive-search). Utilisez le mode {{< ui >}}Search & Rehydration{{< /ui >}} d'Archive Search lorsque vous devez réindexer les résultats pour un accès complet à la plateforme.

## Configurer Log Archives{#configure-log-archives}

Cette étape n'est requise que si vous souhaitez envoyer des logs vers Azure Storage dans un format réhydratable par Datadog pour l'[archivage][1] et la [réhydratation][2], et que vous n'avez pas encore configuré de Log Archive Datadog pour Observability Pipelines. Si vous avez déjà configuré une Log Archive Datadog ou si vous ne souhaitez pas réhydrater les logs dans Datadog, passez à [Configurez la destination de votre pipeline](#set-up-the-destination-for-your-pipeline).

Vous devez avoir installé [Azure integration][3] de Datadog pour configurer Log Archives.

#### Créer un compte de stockage {#create-a-storage-account}

Créez un [compte de stockage Azure][13] si vous n'en avez pas déjà un.

1. Accédez à [Storage accounts][14].
1. Cliquez sur **Create**.
1. Sélectionnez le nom de l'abonnement et le nom de la ressource que vous souhaitez utiliser.
1. Saisissez un nom pour votre compte de stockage.
1. Sélectionnez une région dans le menu déroulant.
1. Sélectionnez le type de compte **Standard** ou **Premium**.
1. Cliquez sur **Next**.
1. Dans la section **Blob storage**, sélectionnez **Hot** ou **Cool**.
1. Cliquez sur **Vérifier + créer**.

#### Créer un bucket de stockage {#create-a-storage-bucket}

1. Dans votre compte de stockage, cliquez sur **Containers** sous **Data storage** dans le menu de navigation de gauche.
1. Cliquez sur **+ Container** en haut pour créer un conteneur.
1. Saisissez un nom pour le nouveau conteneur. Ce nom est utilisé ultérieurement lors de la configuration de la destination Azure Storage pour Observability Pipelines.

**Remarque** : Ne définissez pas de [stratégie d'immuabilité][15], car les données les plus récentes pourraient devoir être réécrites dans de rares cas (généralement en cas de délai d'attente).

#### Connectez le conteneur Azure aux Log Archives Datadog {#connect-the-azure-container-to-datadog-log-archives}

Si vous activez Archive Search sur la destination et déployez le pipeline depuis l'UI d'Observability Pipelines, ignorez cette section.

1. Accédez à [Log Forwarding][16] dans Datadog.
1. Cliquez sur **New archive**.
1. Saisissez un nom descriptif pour l'archive.
1. Ajoutez une requête qui filtre tous les logs passant par les log pipelines afin qu'aucun de ces logs ne soit envoyé dans cette archive. Par exemple, ajoutez la requête `observability_pipelines_read_only_archive`, en supposant qu'aucun log passant par le pipeline ne possède ce tag.
1. Sélectionnez **Azure Storage**.
1. Sélectionnez le tenant et le client Azure dans lesquels se trouve votre compte de stockage.
1. Saisissez le nom du compte de stockage.
1. Saisissez le nom du conteneur que vous avez créé précédemment.
1. Saisissez éventuellement un chemin.
    - **Remarque** : Ce chemin doit être une chaîne statique. Il ne prend pas en charge la syntaxe de modèle, telle que `{{tag_name}}`. Consultez la section [Utilisation de la syntaxe de modèle pour le partitionnement dynamique](#using-template-syntax-for-dynamic-partitioning) pour plus d'informations.
1. Optionnellement, définissez des autorisations, ajoutez des tags et définissez la taille d'analyse maximale pour la réhydratation. Consultez [Advanced settings][17] pour plus d'informations.
1. Cliquez sur **Save**.

Consultez la documentation Log Archives [1] pour plus d'informations.

## Configurez la destination de votre pipeline {#set-up-the-destination-for-your-pipeline}

<div class="alert alert-danger">Pour la gestion des secrets : saisissez uniquement l'identifiant de la chaîne de connexion Azure. Ne <b>saisissez pas</b> la valeur réelle.</div>

Configurez la destination Datadog Archives - Azure Storage lorsque vous [configurez un pipeline][4]. Vous pouvez configurer un pipeline dans l'[UI][7], en utilisant l'[API][8] ou avec [Terraform][9]. Les étapes de cette section sont configurées dans l'interface utilisateur.

Après avoir sélectionné la destination Datadog Archives - Azure Storage dans le pipeline UI :

1. Saisissez l'identifiant de votre chaîne de connexion Azure. Si vous le laissez vide, le [default](#secret-defaults) est utilisé.
1. Saisissez le nom du conteneur Azure que vous avez créé précédemment.

{{% observability_pipelines/secrets_env_var_note %}}

### Paramètres facultatifs {#optional-settings}

#### Préfixe à appliquer à tous les objets clés{#prefix-to-apply-to-all-key-objects}

Saisissez un préfixe que vous souhaitez appliquer à tous les objets clés.

- Les préfixes sont utiles pour partitionner les objets. Par exemple, vous pouvez utiliser un préfixe comme clé d'objet pour stocker des objets dans un répertoire particulier. Si vous utilisez un préfixe à cette fin, il doit se terminer par `/` pour agir comme un chemin de répertoire ; une barre oblique finale `/` n'est pas ajoutée automatiquement.
- Utilisez la [syntaxe de modèle][6] pour acheminer les logs vers différentes clés d'objet en fonction de champs spécifiques dans vos logs. Consultez [Utilisation de la syntaxe de modèle pour le partitionnement dynamique](#using-template-syntax-for-dynamic-partitioning) pour plus d'informations.
	- **Remarque** : Datadog recommande de commencer vos préfixes par le nom du répertoire et sans barre oblique initiale (`/`). Par exemple, `app-logs/` ou `service-logs/`.

#### Compression {#compression}

1. Dans le menu déroulant {{< ui >}}Compression - Algorithm{{< /ui >}}, sélectionnez l'algorithme de compression pour vos logs archivés ({{< ui >}}gzip{{< /ui >}} ou {{< ui >}}zstd{{< /ui >}}). Chaque fichier gzip ou zstd est stocké en tant qu'objet unique.
    - **Remarque** : Si aucun algorithme de compression n'est spécifié, gzip avec un niveau de compression de `6` est utilisé.
1. Dans le champ {{< ui >}}Compression - Level {{< /ui >}}, vous devez saisir un niveau de compression. Datadog recommande `6` pour gzip et `3` pour zstd.

#### Mise en tampon {#buffering}

{{% observability_pipelines/destination_buffer %}}

#### Archive Search {#archive-search}

Activez {{< ui >}}Enable for Archive Search{{< /ui >}} pour rechercher dans les logs stockés avec [Archive Search][18], puis sélectionnez le client Azure que Datadog utilise pour [lire le conteneur][19]. Datadog crée le Log Archive lorsque vous déployez le pipeline depuis l'UI d'Observability Pipelines.

**Remarque** : Les [préfixes de modèle](#using-template-syntax-for-dynamic-partitioning) doivent utiliser des champs de log de premier niveau.

## Utilisation de la syntaxe de modèle pour le partitionnement dynamique {#using-template-syntax-for-dynamic-partitioning}

Lorsque vous configurez la destination Azure Storage, vous pouvez utiliser la [syntaxe de modèle][6] dans le champ {{< ui >}}Prefix{{< /ui >}}. Cela achemine les logs vers une partition spécifique en fonction d'un attribut de log. Par exemple, vos logs peuvent avoir un attribut `service` avec l'une de ces valeurs : `requests`, `web-store` et `orders-app`. Saisissez `{{service}}/` dans le champ {{< ui >}}Prefix{{< /ui >}} pour acheminer les logs vers le Log Archive correspondant à cette valeur d'attribut.

{{< img src="observability_pipelines/destinations/azure_storage_prefix_template.png" alt="La destination Azure Storage avec le champ Prefix défini sur {{service}}/." style="width:60%;" >}}

Archive Search pour les préfixes de modèle est en Preview. Pour l'utiliser, activez {{< ui >}}Enable for Archive Search{{< /ui >}} et déployez le pipeline depuis l'UI. Consultez [Rechercher dans les archives avec des chemins dynamiques][21].

## Valeurs par défaut des secrets {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Gestion des secrets" %}}

- Azure connection string identifier:
	- Référence la chaîne de connexion qui donne au Worker accès à votre conteneur Azure Storage.
	- L'identifiant par défaut est `DESTINATION_DATADOG_ARCHIVES_AZURE_BLOB_CONNECTION_STRING`.

{{% /tab %}}

{{% tab "Variables d'environnement" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_azure_storage %}}

{{% /tab %}}
{{< /tabs >}}

## Métriques de santé {#health-metrics}

Pour les [métriques de composant][10] et les [métriques de tampon de destination][11] émises par toutes les destinations, consultez la documentation [Pipelines Usage Metrics][12]. Pour filtrer ou regrouper les métriques de la destination Datadog Archives - Azure Storage, utilisez le tag `component_type:datadog_archives_azure_blob`.

## Comment fonctionne la destination {#how-the-destination-works}

### Regroupement d'événements {#event-batching}

Un lot d'événements est vidé lorsque l'un de ces paramètres est atteint. Consultez [Regroupement d'événements par destination][5] pour plus d'informations.

| Nombre maximal d'événements | Taille maximale (Mo) | Délai d'attente (secondes)   |
|----------------|-------------------|---------------------|
| Aucun           | 100               | 900                 |

[1]: /fr/logs/log_configuration/archives/
[2]: /fr/logs/log_configuration/rehydrating/
[3]: /fr/integrations/azure/#setup
[4]: /fr/observability_pipelines/configuration/set_up_pipelines/
[5]: /fr/observability_pipelines/destinations/#event-batching
[6]: /fr/observability_pipelines/destinations/#template-syntax
[7]: https://app.datadoghq.com/observability-pipelines
[8]: /fr/api/latest/observability-pipelines/
[9]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[10]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[11]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#destination-buffer-metrics
[12]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[13]: https://learn.microsoft.com/en-us/azure/storage/common/storage-account-create?tabs=azure-portal
[14]: https://portal.azure.com/#browse/Microsoft.Storage%2FStorageAccounts
[15]: https://docs.microsoft.com/en-us/azure/storage/blobs/storage-blob-immutability-policies-manage
[16]: https://app.datadoghq.com/logs/pipelines/log-forwarding
[17]: /fr/logs/log_configuration/archives/?tab=awss3#advanced-settings
[18]: /fr/logs/explorer/archive_search/
[19]: /fr/logs/explorer/archive_search/?tab=azurestorage#cloud-specific-permissions
[21]: /fr/logs/explorer/archive_search/#search-observability-pipelines-archives-with-dynamic-paths
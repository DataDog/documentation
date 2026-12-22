---
description: Apprenez à envoyer des logs vers Azure Data Explorer à l'aide de l'Observability
  Pipelines Worker.
disable_toc: false
further_reading:
- link: /observability_pipelines/
  tag: Documentation
  text: Observability Pipelines
- link: https://www.datadoghq.com/blog/adx-observability-pipelines/
  tag: Blog
  text: Envoyez des logs prêts à être interrogés vers Azure Data Explorer avec Datadog
    Observability Pipelines
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Destination Azure Data Explorer
---
{{< product-availability >}}

## Présentation {#overview}

Utilisez la destination Azure Data Explorer d'Observability Pipelines pour envoyer des logs vers [Azure Data Explorer][1] (ADX). La destination envoie des logs vers votre cluster ADX en utilisant l'ingestion en streaming ou en file d'attente. Consultez la section [Modes d'ingestion](#ingestion-modes) pour plus d'informations.

## Prérequis {#prerequisites}

Avant de configurer la destination Azure Data Explorer, vous devez disposer de :

- Un cluster ADX. Consultez [Create a cluster][2] pour plus d'informations.
- Une base de données ADX et les tableaux vers lesquels vous souhaitez envoyer des logs. Consultez [Create a database][3] et [Create a table in Azure Data Explorer][4] pour plus d'informations.
- Si vous utilisez le mode d'ingestion en streaming, vous devez disposer de :
    - L'ingestion en streaming activée sur votre cluster. Consultez [Configure streaming ingestion on your Azure Data Explorer cluster][5] pour plus d'informations.
    - Une politique d'ingestion en streaming activée sur les tableaux ou la base de données cible. Par exemple, exécutez la commande suivante pour activer l'ingestion en streaming sur un tableau :
        ```bash
        .alter table ['<TABLE_NAME>'] policy streamingingestion enable
        ```
        See [Streaming ingestion policy][6] for more information.
- (Facultatif) Un mappage d'ingestion sur le tableau cible, si vous souhaitez associer les champs de log aux colonnes du tableau. Consultez [Ingestion mappings][7] pour plus d'informations.
- Une identité Azure que le Worker utilise pour s'authentifier auprès d'ADX. L'identité doit disposer d'autorisations d'ingestion, telles que le rôle [Database Ingestor][8], sur chaque base de données vers laquelle le Worker envoie des logs.

## Configuration {#setup}

<div class="alert alert-danger">Saisissez uniquement les identifiants de l'endpoint d'ingestion Azure Data Explorer et, le cas échéant, le secret client d'authentification Azure et le mot de passe du certificat. Ne <b>saisissez pas</b> les valeurs réelles.</div>

Configurez la destination Azure Data Explorer lorsque vous [configurez un pipeline][9]. Vous pouvez configurer un pipeline dans l'[UI][10], en utilisant l'[API][11] ou avec [Terraform][12]. Les étapes de cette section sont configurées dans l'interface utilisateur.

Après avoir sélectionné la destination Azure Data Explorer dans la pipeline UI :

1. Dans le menu déroulant **Mode d'ingestion**, sélectionnez l'une des options suivantes :
    - **Streaming** (par défaut) : utilisez l'ingestion en streaming lorsque vous avez besoin d'une faible latence entre l'ingestion et la requête. Consultez la section [Ingestion en streaming](#streaming-ingestion) pour plus d'informations.
    - **Queued** : utilisez l'ingestion en file d'attente si le flux de données vers chaque tableau dépasse 4 Go par heure. Consultez la section [Ingestion en file d'attente](#queued-ingestion) pour plus d'informations.
1. Saisissez l'identifiant de votre endpoint d'ingestion Azure Data Explorer. Si vous laissez le champ de l'identifiant vide, la [valeur par défaut](#secret-defaults) est utilisée. L'endpoint auquel l'identifiant fait référence dépend du mode d'ingestion que vous avez sélectionné :
    - **Streaming** : l'URI du cluster affichée dans le portail Azure, telle que `https://<CLUSTER>.<REGION>.kusto.windows.net`.
    - **Queued** : l'URI d'ingestion de données affichée dans le portail Azure, telle que `https://ingest-<CLUSTER>.<REGION>.kusto.windows.net`.
1. Dans le champ **Database**, saisissez le nom de la base de données ADX, tel que `logs_db`.
1. Dans le champ **Table**, saisissez le nom du tableau ADX vers lequel vous souhaitez envoyer les logs, tel que `application_logs`. Ce champ prend en charge la [syntaxe de modèle][13], telle que `{{ adx.table }}`, afin que vous puissiez acheminer les logs vers différents tableaux en fonction d'un champ de log.
    - **Remarque** : Le tableau résolu doit déjà exister dans votre cluster. Si le tableau n'existe pas ou si le modèle renvoie une valeur vide ou nulle, le Worker supprime le lot de logs.
1. (Facultatif) Dans le champ **Mapping Reference**, saisissez le nom du mappage d'ingestion à utiliser, tel que `logs_json_mapping`. Ce champ prend en charge la [syntaxe de modèle][13], telle que `{{ adx.mapping }}`.
    - **Remarques** :
        - Le mappage résolu doit déjà exister dans votre cluster.
        - Si le champ est laissé vide ou si le modèle ne renvoie aucune valeur, le Worker envoie les logs sans référence de mappage. ADX ingère alors les logs tels quels.
        - Consultez [Mapping with ingestionMappingReference][14] pour plus d'informations.
1. Dans le menu déroulant **Azure Authentication**, sélectionnez la méthode d'authentification que le Worker doit utiliser.
1. Saisissez les informations d'identification pour la méthode d'authentification que vous avez sélectionnée. Consultez la section [Authentification Azure](#azure-authentication) pour connaître les champs requis par chaque méthode.

{{% observability_pipelines/secrets_env_var_note %}}

{{< img src="observability_pipelines/destinations/azure_data_explorer_settings.png" alt="La destination Azure Data Explorer avec des exemples de valeurs et la méthode d'authentification par identité de charge de travail." style="width:50%;" >}}

### Authentification Azure {#azure-authentication}

Les champs d'identification que vous remplissez dépendent de la méthode d'authentification que vous sélectionnez dans le menu déroulant **Azure Authentication**.

{{< img src="observability_pipelines/destinations/azure_data_explorer_client_secret.png" alt="Les paramètres d'authentification Azure mis en surbrillance, avec Client secret sélectionné." style="width:50%;" >}}

{{% collapse-content title="Azure CLI" level="h4" expanded=false id="azure-cli" %}}

La méthode d'authentification Azure CLI utilise les informations d'identification du compte connecté à l'[Azure CLI][17] sur le host où le Worker s'exécute. Aucun champ supplémentaire n'est requis pour configurer l'authentification Azure pour la destination Azure Data Explorer.

{{% /collapse-content %}}

{{% collapse-content title="Certificat client" level="h4" expanded=false id="client-certificate" %}}

La méthode d'authentification par certificat client utilise un ID client et un certificat d'[application Microsoft Entra (principal de service)][18]. Configurez les champs suivants :

- **Client ID** : saisissez l'ID client de votre application Microsoft Entra.
- **Tenant ID** : saisissez votre ID de locataire Microsoft Entra.
- **Certificate Path** : saisissez le chemin d'accès au fichier de certificat PKCS12 (`.pfx`) qui contient la clé privée RSA, par exemple `path/to/certificate.pfx`.
- (Facultatif) **Certificate Password** : si le certificat est protégé par un mot de passe, saisissez l'identifiant qui référence le mot de passe du certificat. Ne saisissez **pas** la valeur réelle. Si vous laissez le champ vide, la [valeur par défaut](#secret-defaults) est utilisée.

{{% /collapse-content %}}

{{% collapse-content title="Secret client" level="h4" expanded=false id="client-secret" %}}

La méthode d'authentification par secret client utilise un ID client et un secret client d'[application Microsoft Entra (principal de service)][18]. Configurez les champs suivants :

- **Client ID** : saisissez l'ID client de votre application Microsoft Entra.
- **Tenant ID** : saisissez votre ID de locataire Microsoft Entra.
- **Client Secret** : saisissez l'identifiant qui référence le secret client de votre application Microsoft Entra. Ne saisissez **pas** la valeur réelle. Si vous laissez le champ vide, la [valeur par défaut](#secret-defaults) est utilisée.

{{% /collapse-content %}}

{{% collapse-content title="Identité gérée" level="h4" expanded=false id="managed-identity" %}}

La méthode d'authentification par identité gérée utilise une [identité gérée Azure][19] affectée à la ressource sur laquelle le Worker s'exécute. Configurez les champs suivants :

- (Facultatif) **User-Assigned Managed Identity ID** : saisissez l'ID de l'identité gérée affectée par l'utilisateur à utiliser. Si vous le laissez vide, l'identité gérée affectée par le système est utilisée.
- (Facultatif) **User-Assigned Managed Identity ID Type** : sélectionnez le type d'ID que vous avez saisi pour l'identité gérée affectée par l'utilisateur : **Client ID**, **Object ID** ou **Resource ID**. La valeur par défaut est **Client ID**.

{{% /collapse-content %}}

{{% collapse-content title="Identité gérée (assertion client)" level="h4" expanded=false id="managed-identity-client-assertion" %}}

La méthode d'authentification par identité gérée (assertion client) utilise une identité gérée pour obtenir une assertion client. L'assertion client est échangée contre un jeton d'accès pour l'application cible. Configurez les champs suivants :

- **Client Assertion Client ID** : saisissez l'ID client de l'application cible.
- **Client Assertion Tenant ID** : saisissez l'ID de locataire de l'application cible.
- (Facultatif) **User-Assigned Managed Identity ID** : saisissez l'ID de l'identité gérée affectée par l'utilisateur à utiliser. Si vous le laissez vide, l'identité gérée affectée par le système est utilisée.
- (Facultatif) **User-Assigned Managed Identity ID Type** : sélectionnez le type d'ID que vous avez saisi pour l'identité gérée affectée par l'utilisateur : **Client ID**, **Object ID** ou **Resource ID**. La valeur par défaut est **Client ID**.

{{% /collapse-content %}}

{{% collapse-content title="Identité de charge de travail" level="h4" expanded=false id="workload-identity" %}}

La méthode d'authentification par identité de charge de travail utilise un jeton fédéré [Microsoft Entra Workload ID][20], tel qu'un jeton de compte de service Kubernetes, pour s'authentifier. Configurez les champs suivants :

- (Facultatif) **Client ID** : saisissez l'ID client de votre application Microsoft Entra ou de votre identité gérée. S'il est laissé vide, la variable d'environnement `AZURE_CLIENT_ID` est utilisée.
- (Facultatif) **Tenant ID** : saisissez votre ID de locataire Microsoft Entra. S'il est laissé vide, la variable d'environnement `AZURE_TENANT_ID` est utilisée.
- (Facultatif) **Token File Path** : saisissez le chemin d'accès au fichier contenant le jeton de compte de service Kubernetes, tel que `/var/run/secrets/azure/tokens/azure-identity-token`. S'il est laissé vide, la variable d'environnement `AZURE_FEDERATED_TOKEN_FILE` est utilisée.

{{% /collapse-content %}}

### Paramètres facultatifs {#optional-settings}

#### Périmètre du jeton {#token-scope}

Dans le champ **Token Scope**, saisissez le périmètre utilisé pour demander des jetons d'accès pour ADX. La valeur par défaut est `https://kusto.kusto.windows.net/.default`. Utilisez un périmètre différent uniquement si votre cluster se trouve dans un cloud souverain ou national, tel qu'Azure Government ou Azure China.

#### Compression {#compression}

Activez **Enable Compression** pour compresser les requêtes avec gzip. Vous pouvez également sélectionner le niveau de compression. S'il n'est pas défini, la valeur par défaut est 3.

#### Mise en lots {#batching}

Vous pouvez configurer la manière dont le Worker regroupe les logs en lots avant de les envoyer à ADX. Les valeurs par défaut et les limites dépendent du mode d'ingestion.

1. Dans le champ **Batch Max Bytes**, saisissez la taille maximale du lot en octets.
    - **Streaming** :
        - La valeur par défaut est de 2 Mo. La valeur maximale est de 4 Mo, ce qui correspond à la limite de taille des données d'ingestion en streaming ADX. Consultez [Considérations relatives aux performances et à l'exploitation][15] pour plus d'informations.
        - **Remarque** : Les données créées par les [stratégies de mise à jour][16] sont incluses dans la limite de taille des données d'ingestion. Datadog recommande de conserver la taille de lot par défaut de 2 Mo pour laisser de la place à ces données supplémentaires.
    - **Queued** : La valeur par défaut est de 100 Mo. La valeur maximale est de 1 Go.
1. Dans le champ **Batch Max Events**, saisissez le nombre maximal de logs dans un lot. Consultez la section [Event batching](#event-batching) pour connaître les valeurs par défaut.
1. Dans le champ **Batch Timeout**, saisissez le nombre maximal de secondes avant l'envoi d'un lot. Consultez la section [Event batching](#event-batching) pour connaître les valeurs par défaut.

#### Mise en mémoire tampon {#buffering}

{{% observability_pipelines/destination_buffer %}}

## Valeurs par défaut des secrets {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Gestion des secrets" %}}

- Identifiant de l'endpoint d'ingestion Azure Data Explorer :
    - Fait référence à l'endpoint ADX correspondant au mode d'ingestion que vous avez sélectionné :
        - Streaming : l'URI du cluster, telle que `https://<CLUSTER>.<REGION>.kusto.windows.net`.
        - Queued : l'URI d'ingestion de données, telle que `https://ingest-<CLUSTER>.<REGION>.kusto.windows.net`.
    - L'identifiant par défaut est `DESTINATION_AZURE_DATA_EXPLORER_INGESTION_ENDPOINT`.
- Identifiant du mot de passe du certificat client Azure pour la méthode d'authentification [par certificat client](#client-certificate) :
    - Référence le mot de passe du fichier de certificat PKCS12 si le certificat est protégé par mot de passe.
    - L'identifiant par défaut est `DESTINATION_AZURE_DATA_EXPLORER_CERTIFICATE_PASSWORD`.
- Identifiant de secret client Azure pour la méthode d'authentification [par secret client](#client-secret) :
    - Référence le secret client de votre application Microsoft Entra.
    - L'identifiant par défaut est `DESTINATION_AZURE_DATA_EXPLORER_CLIENT_SECRET`.

{{% /tab %}}

{{% tab "Variables d'environnement" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/azure_data_explorer %}}

{{% /tab %}}
{{< /tabs >}}

## Dépannage {#troubleshooting}

### Requêtes abandonnées en raison d'une erreur « requête incorrecte » {#requests-dropped-with-a-bad-request-error}

Si le Worker enregistre des erreurs similaires à ce qui suit, ADX a rejeté la requête avec une réponse `400 Bad Request` :

```
Not retriable; dropping the request. reason="Default retry strategy: Bad Request"
```

```
Internal log [Service call failed. No retries or retries exhausted.] has been suppressed 63 times.
```

Le Worker ne réessaie pas les réponses `400`, donc le lot est abandonné. Cette erreur se produit généralement lorsque le tableau indiqué dans le champ **Table** n'existe pas dans votre base de données ADX. Si vous utilisez la syntaxe de modèle, l'erreur se produit lorsque le tableau auquel correspond le modèle n'existe pas. Pour résoudre ce problème :

- Vérifiez que le nom du tableau est correctement orthographié et que le tableau existe dans la base de données spécifiée dans le champ **Database**.
- Si vous utilisez la syntaxe de modèle, vérifiez que les valeurs de vos logs correspondent à des tableaux qui existent dans la base de données.

### Échec du rendu du modèle {#failed-to-render-template}

Si le Worker enregistre une erreur similaire à la suivante, le Worker n'a pas pu résoudre la syntaxe de modèle dans le champ **Table** :

```
Failed to render template for "table". error=Missing fields on event: ["adx.table"] error_type="template_failed" stage="processing"
```

Cette erreur se produit lorsqu'un log ne contient pas le champ référencé dans le modèle. Le Worker ignore les logs dont la syntaxe du modèle de tableau ne peut pas être résolue. Pour résoudre ce problème, assurez-vous que tous les logs envoyés à la destination contiennent le champ référencé dans le modèle. Consultez [Syntaxe des modèles][13] pour plus d'informations.

### Limitation lors de l'envoi de logs vers de nombreux tableaux {#throttling-when-sending-logs-to-many-tables}

Si le Worker enregistre un nombre élevé d'avertissements similaires aux suivants, ADX limite les requêtes du Worker avec des réponses `429` :

```
Retrying after response.
```

```
Internal log [Retrying after response.] has been suppressed 132 times.
```

Le Worker crée un lot distinct pour chaque combinaison de tableau résolu et de référence de mappage. Si vos logs correspondent à de nombreux tableaux et références de mappage distincts, le Worker envoie simultanément de nombreuses petites requêtes à ADX. Selon la taille de votre cluster, ADX pourrait limiter ces requêtes.

Tant que votre cluster ADX reste disponible, les requêtes limitées sont réessayées, donc la perte de données est peu probable. Cependant, des taux élevés de limitation peuvent entraîner :

- Une baisse importante du débit du pipeline, qui correspond au nombre de logs passant par le pipeline par seconde.
- Une utilisation élevée du tampon. Les logs en attente d'envoi remplissent le tampon de destination, et la contre-pression se propage à la source. Lorsque le tampon source est plein, les sources basées sur le push, telles que les sources HTTP Server et Datadog Agent, rejettent les nouveaux logs. Les sources basées sur le pull cessent de récupérer de nouveaux logs.

Si vous prévoyez que votre pipeline envoie des logs vers un grand nombre de tableaux :

- [Mettez à l'échelle votre cluster ADX][21] pour gérer le volume de requêtes.
- Surveillez les métriques de votre source et les [métriques des tampons de destination][22] pour vous assurer que les tampons ne se remplissent pas, ce qui pourrait entraîner le rejet des logs à la source.

## Métriques de santé {#health-metrics}

Consultez [Métriques des tampons de destination][22] pour plus d'informations sur les métriques émises par toutes les destinations. Pour filtrer ou regrouper les métriques de la destination Azure Data Explorer, utilisez le tag `component_type:azure_data_explorer`.

## Comment fonctionne la destination {#how-the-destination-works}

### Modes d'ingestion {#ingestion-modes}

La destination Azure Data Explorer prend en charge deux modes d'ingestion : [streaming](#streaming-ingestion) et [queued](#queued-ingestion). Dans les deux modes, le Worker considère qu'un lot est livré lorsque ADX accepte la requête, et non lorsque les logs sont ingérés. Un lot livré ne signifie pas que les logs ont été ingérés avec succès ou qu'ils peuvent être interrogés. Utilisez les métriques ADX pour surveiller le statut de l'ingestion. Consultez [Rapports de statut d'ingestion Kusto.Ingest][23] pour plus d'informations.

#### Ingestion en streaming {#streaming-ingestion}

L'ingestion en streaming est le mode par défaut. Utilisez-le lorsque vous avez besoin d'une faible latence entre l'ingestion et la requête. Le Worker envoie chaque lot de logs directement à l'endpoint du cluster ADX. L'ingestion en streaming doit être activée sur votre cluster et sur les tableaux ou la base de données cibles. Consultez [Configurer l'ingestion en streaming sur votre cluster Azure Data Explorer][5] pour plus d'informations.

#### Ingestion en file d'attente {#queued-ingestion}

Utilisez l'ingestion en file d'attente si le flux de données dans chaque tableau est supérieur à 4 Go par heure. Pour chaque lot de logs, le Worker le compresse et le charge dans Azure Blob Storage. Le Worker soumet ensuite une demande d'ingestion à l'endpoint d'ingestion de données ADX. Consultez [Présentation de l'ingestion de données Azure Data Explorer][24] pour plus d'informations.

Le Worker considère qu'un lot est livré une fois que ce lot est chargé dans Azure Blob Storage et que la demande d'ingestion est soumise. Les logs envoyés avec l'ingestion en file d'attente peuvent mettre environ 5 minutes à devenir interrogeables.

### Regroupement d'événements {#event-batching}

Un lot de logs est envoyé dès que l'un de ces seuils est atteint. Le regroupement est également configurable pour cette destination. Consultez [Regroupement d'événements par destination][25] pour plus d'informations.

| Mode d'ingestion | Nombre maximal d'événements | Taille maximale (Mo) | Délai d'attente (secondes) |
|----------------|----------------|-------------------|-------------------|
| Streaming      | 1,000          | 2                 | 1                 |
| En file d'attente | Aucune limite           | 100               | 10                |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://learn.microsoft.com/en-us/azure/data-explorer/data-explorer-overview
[2]: https://learn.microsoft.com/en-us/azure/data-explorer/create-cluster-and-database#create-a-cluster
[3]: https://learn.microsoft.com/en-us/azure/data-explorer/create-cluster-and-database#create-a-database
[4]: https://learn.microsoft.com/en-us/azure/data-explorer/create-table-wizard
[5]: https://learn.microsoft.com/en-us/azure/data-explorer/ingest-data-streaming
[6]: https://learn.microsoft.com/en-us/kusto/management/streaming-ingestion-policy?view=azure-data-explorer
[7]: https://learn.microsoft.com/en-us/kusto/management/mappings?view=azure-data-explorer
[8]: https://learn.microsoft.com/en-us/kusto/access-control/role-based-access-control?view=azure-data-explorer
[9]: /fr/observability_pipelines/configuration/set_up_pipelines/
[10]: https://app.datadoghq.com/observability-pipelines
[11]: /fr/api/latest/observability-pipelines/
[12]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[13]: /fr/observability_pipelines/destinations/#template-syntax
[14]: https://learn.microsoft.com/en-us/kusto/management/mappings?view=azure-data-explorer#mapping-with-ingestionmappingreference
[15]: https://learn.microsoft.com/en-us/azure/data-explorer/ingest-data-streaming?tabs=azure-portal%2Ccsharp#performance-and-operational-considerations
[16]: https://learn.microsoft.com/en-us/kusto/management/update-policy?view=azure-data-explorer
[17]: https://learn.microsoft.com/en-us/cli/azure/authenticate-azure-cli
[18]: https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals
[19]: https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview
[20]: https://learn.microsoft.com/en-us/entra/workload-id/workload-identities-overview
[21]: https://learn.microsoft.com/en-us/azure/data-explorer/manage-cluster-horizontal-scaling
[22]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/?tab=destinations#component-metrics
[23]: https://learn.microsoft.com/en-us/kusto/api/netfx/kusto-ingest-client-status?view=azure-data-explorer
[24]: https://learn.microsoft.com/en-us/azure/data-explorer/ingest-data-overview
[25]: /fr/observability_pipelines/destinations/#event-batching
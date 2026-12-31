---
description: Découvrez comment collecter les logs CrowdStrike Falcon Data Replicator
  à l'aide de l'Observability Pipelines Worker.
disable_toc: false
further_reading:
- link: /observability_pipelines/packs/crowdstrike/
  tag: Documentation
  text: Pack CrowdStrike FDR
- link: /observability_pipelines/sources/amazon_s3/
  tag: Documentation
  text: Source Amazon S3
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Source CrowdStrike Falcon Data Replicator (FDR)
---
{{< product-availability >}}

## Présentation {#overview}

CrowdStrike Falcon Data Replicator (FDR) diffuse des données d'événement brutes depuis la plateforme CrowdStrike Falcon via un flux FDR. Le flux stocke les données soit dans un compartiment de stockage hébergé par CrowdStrike, soit dans un compartiment S3 que vous possédez. L'emplacement de stockage du flux détermine quelle source Observability Pipelines utiliser :

| Si FDR stocke les données dans               | Utilisez cette source Observability Pipelines | La source s'authentifie avec           |
|-------------------------------------|-----------------------------------------|-------------------------------------|
| Un compartiment de stockage hébergé par CrowdStrike | Source CrowdStrike FDR                  | L'ID client et le secret du flux FDR |
| Un compartiment S3 que vous possédez           | [Source Amazon S3][1]                   | Vos identifiants AWS ou un rôle IAM |

Cette page explique comment configurer la source CrowdStrike FDR pour un flux qui utilise un compartiment de stockage hébergé par CrowdStrike. Pour un flux FDR qui utilise votre propre compartiment S3, configurez la [Source Amazon S3][1] avec la file d'attente SQS qui reçoit les notifications d'événement du compartiment.

Lorsqu'un flux FDR utilise un compartiment de stockage hébergé par CrowdStrike, CrowdStrike envoie une notification à une file d'attente Amazon SQS gérée par CrowdStrike pour chaque nouveau lot de fichiers dans le compartiment. Le Worker interroge la file d'attente pour obtenir de nouveaux messages. Pour chaque nouveau message, le Worker lit et traite les fichiers associés dans le compartiment de stockage. Après avoir traité les fichiers avec succès, le Worker supprime le message de la file d'attente.

{{< img src="observability_pipelines/sources/crowdstrike_fdr_flow.png" alt="Le Worker interroge la file d'attente SQS de CrowdStrike, lit et traite les fichiers S3, puis supprime le message traité." style="width:80%;" >}}

<div class="alert alert-warning">Chaque message FDR est remis à un seul consommateur, et les messages ne peuvent pas être rejoués. Si plusieurs consommateurs lisent à partir de la même file d'attente, chacun ne reçoit qu'une partie des données. Si un autre outil lit déjà votre flux FDR, arrêtez-le avant de configurer cette source si vous souhaitez que votre pipeline reçoive toutes les données.</div>

Pour utiliser la source CrowdStrike FDR :

1. [Créez un flux CrowdStrike FDR](#create-a-crowdstrike-fdr-feed).
1. [Configurez la source CrowdStrike FDR dans Observability Pipelines](#set-up-the-crowdstrike-fdr-source-in-observability-pipelines).

**Remarque** : la source CrowdStrike FDR nécessite la version 2.26.0 ou ultérieure de Worker.

## Créer un flux CrowdStrike FDR {#create-a-crowdstrike-fdr-feed}

Pour utiliser la source CrowdStrike FDR d'Observability Pipelines, vous avez besoin d'un flux FDR qui utilise un compartiment de stockage hébergé par CrowdStrike. Comme CrowdStrike gère le compartiment et la file d'attente, la source s'authentifie avec l'ID client et le secret du flux.

Pour créer le flux :

1. Dans la console CrowdStrike Falcon, accédez à {{< ui >}}Support and resources{{< /ui >}} > {{< ui >}}Resources and tools{{< /ui >}} > {{< ui >}}Falcon data replicator{{< /ui >}}.
1. Cliquez sur {{< ui >}}Create feed{{< /ui >}}.
1. Saisissez un nom de flux et sélectionnez un statut de flux. Vous pouvez activer le flux ultérieurement depuis la page des flux FDR.
1. Pour {{< ui >}}Storage{{< /ui >}}, sélectionnez {{< ui >}}CrowdStrike-hosted storage bucket{{< /ui >}}
1. Pour les événements, sélectionnez les événements à inclure dans le flux.
1. Cliquez sur {{< ui >}}Create feed{{< /ui >}} sur la page {{< ui >}}Review{{< /ui >}}.
1. Sur la page {{< ui >}}Copy feed credentials{{< /ui >}}, copiez les valeurs du tableau suivant. Vous en aurez besoin lorsque vous [configurerez la source CrowdStrike FDR dans Observability Pipelines](#set-up-the-crowdstrike-fdr-source-in-observability-pipelines).
    <div class="alert alert-warning">CrowdStrike n'affiche le secret du flux qu'une seule fois. Copiez-le avant de fermer la page. Pour obtenir un nouveau secret, vous devez réinitialiser les identifiants du flux.</div>

    | CrowdStrike value | Observability Pipelines setting                | Default secret identifier                      |
    |-------------------|------------------------------------------------|------------------------------------------------|
    | Notifications URL | {{< ui >}}SQS Queue URL Key{{< /ui >}}         | `SOURCE_CROWDSTRIKE_FDR_SQS_URL`               |
    | Client ID         | {{< ui >}}AWS Access Key ID Key{{< /ui >}}     | `SOURCE_CROWDSTRIKE_FDR_AWS_ACCESS_KEY_ID`     |
    | Secret            | {{< ui >}}AWS Secret Access Key Key{{< /ui >}} | `SOURCE_CROWDSTRIKE_FDR_AWS_SECRET_ACCESS_KEY` |
    | Storage region    | {{< ui >}}AWS Region{{< /ui >}}                | Non applicable. Sélectionnez la région dans l'interface utilisateur.   |

Pour plus d'informations, consultez [Create an FDR feed][2] dans la documentation CrowdStrike.

## Configurer la source CrowdStrike FDR dans Observability Pipelines {#set-up-the-crowdstrike-fdr-source-in-observability-pipelines}

<div class="alert alert-danger">Pour Secrets Management : saisissez uniquement les identifiants de l'URL SQS, de l'ID de clé d'accès AWS, de la clé d'accès secrète AWS et, le cas échéant, du mot de passe de la clé TLS. Ne <b>saisissez pas</b> les valeurs réelles.</div>

Configurez cette source lorsque vous [configurez un pipeline][3]. Vous pouvez configurer un pipeline dans l'[UI][4], en utilisant l'[API][5] ou avec [Terraform][6]. Les instructions de cette section concernent la configuration de la source dans l'UI.

Après avoir sélectionné la source CrowdStrike FDR dans le pipeline UI :

1. Saisissez l'identifiant de l'URL de votre file d'attente SQS dans {{< ui >}}SQS Queue URL Key{{< /ui >}}. L'identifiant fait référence à l'URL des notifications de votre flux, telle que `https://sqs.us-west-2.amazonaws.com/123456789012/cs-example-queue`. Si vous le laissez vide, la valeur [par défaut][7] est utilisée.
1. Saisissez l'identifiant de votre ID de clé d'accès AWS dans {{< ui >}}AWS Access Key ID Key{{< /ui >}}. Si vous le laissez vide, la valeur [par défaut][7] est utilisée.
1. Saisissez l'identifiant de votre clé d'accès secrète AWS dans {{< ui >}}AWS Secret Access Key Key{{< /ui >}}. Si vous le laissez vide, la valeur [par défaut][7] est utilisée.
1. Sélectionnez la {{< ui >}}AWS Region{{< /ui >}} de votre flux FDR, par exemple `us-west-2`. Utilisez la région de stockage de la page {{< ui >}}Copy feed credentials{{< /ui >}}.

{{< img src="observability_pipelines/sources/crowdstrike_fdr_settings.png" alt="Les paramètres de la source CrowdStrike FDR avec les champs URL de file d'attente SQS, informations d'identification AWS et région, ainsi que les paramètres SQS et TLS facultatifs." style="width:45%;" >}}

{{% observability_pipelines/secrets_env_var_note %}}

### Paramètres facultatifs {#optional-settings}

#### Paramètres SQS {#sqs-settings}

- {{< ui >}}Visibility timeout{{< /ui >}} : Entrez le nombre de secondes pendant lesquelles un message SQS est masqué aux autres récepteurs pendant que le Worker traite les fichiers listés dans le message.
    - La valeur minimale est `0`. La valeur maximale est `43200` (12 heures). La valeur par défaut est `600` (10 minutes) pour la version 2.27.0 du Worker et les versions ultérieures, et `300` (5 minutes) pour les versions antérieures prises en charge.
    - Si le Worker met plus de temps que le délai d'expiration pour traiter les fichiers d'un message, le message est livré à nouveau, ce qui peut entraîner des logs en double. Augmentez la valeur du délai d'expiration de visibilité si votre flux contient des fichiers volumineux.
    - Si vous définissez ceci sur `0`, les messages sont immédiatement visibles par les autres récepteurs, ce qui peut entraîner des logs en double.
- {{< ui >}}Number of receivers{{< /ui >}} : Entrez le nombre de tâches simultanées interrogeant la file d'attente SQS.
    - La valeur minimale est `1`. La valeur par défaut est le nombre de threads Worker.
- {{< ui >}}Messages per poll{{< /ui >}} : Entrez le nombre maximal de messages SQS que le Worker peut recevoir par interrogation.
    - La valeur minimale est `1`. La valeur maximale est `10`. La valeur par défaut est `1`.

#### Configurer TLS {#configure-tls}

{{% observability_pipelines/tls_settings %}}

## Valeurs par défaut des secrets {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Gestion des secrets" %}}

- Identifiant d'URL SQS CrowdStrike FDR :
	- Référence l'URL de la file d'attente SQS gérée par CrowdStrike qui reçoit les notifications FDR, telle que `https://sqs.us-west-2.amazonaws.com/123456789012/cs-example-queue`.
	- L'identifiant par défaut est `SOURCE_CROWDSTRIKE_FDR_SQS_URL`.
- Identifiant de l'ID de clé d'accès AWS CrowdStrike FDR :
	- Référence l'ID de clé d'accès AWS pour votre flux FDR.
	- L'identifiant par défaut est `SOURCE_CROWDSTRIKE_FDR_AWS_ACCESS_KEY_ID`.
- Identifiant de la clé d'accès secrète AWS CrowdStrike FDR :
	- Référence la clé d'accès secrète AWS pour votre flux FDR.
	- L'identifiant par défaut est `SOURCE_CROWDSTRIKE_FDR_AWS_SECRET_ACCESS_KEY`.
- Identifiant de la phrase secrète TLS de CrowdStrike FDR (lorsque TLS est activé) :
	- L'identifiant par défaut est `SOURCE_CROWDSTRIKE_FDR_KEY_PASS`.

{{% /tab %}}

{{% tab "Variables d'environnement" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/crowdstrike_fdr %}}

{{% /tab %}}
{{< /tabs >}}

## Traitez les logs FDR avec le pack CrowdStrike FDR {#process-fdr-logs-with-the-crowdstrike-fdr-pack}

Une fois la source ajoutée, ajoutez le [CrowdStrike FDR pack][8] pour analyser vos événements FDR, supprimer les événements à haut volume et à faible signal, et générer des métriques.

## Métriques de santé {#health-metrics}

Pour les [métriques de composant][9] et les [métriques de tampon source][10] émises par toutes les sources, consultez la documentation sur les [Pipelines Usage Metrics][11]. Pour filtrer ou regrouper les métriques de la source CrowdStrike FDR, utilisez le tag `component_type:crowdstrike_fdr`.

### Métriques CrowdStrike FDR {#crowdstrike-fdr-metrics}

- Utilisez le tag `component_id` pour filtrer ou regrouper par composants individuels.
- Utilisez le tag `component_type` pour filtrer ou regrouper par type de source.

`pipelines.sqs_message_received_messages_total`
: **Description**: Le nombre de messages SQS reçus.
: **Type de métrique**: count

`pipelines.sqs_message_processing_succeeded_total`
: **Description**: Le nombre de messages SQS traités avec succès.
: **Type de métrique**: count

`pipelines.sqs_message_delete_succeeded_total`
: **Description**: Le nombre de suppressions réussies de messages SQS.
: **Type de métrique** : count

`pipelines.s3_object_processing_succeeded_duration_seconds`
: **Description** : Temps, en secondes, nécessaire pour traiter avec succès un objet S3.
: **Type de métrique** : distribution

`pipelines.s3_object_processing_failed_duration_seconds`
: **Description** : Temps, en secondes, nécessaire pour traiter un objet S3 ayant échoué.
: **Type de métrique** : distribution

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/observability_pipelines/sources/amazon_s3/
[2]: https://docs.crowdstrike.com/access?ft:originId=l74bb59e
[3]: /fr/observability_pipelines/configuration/set_up_pipelines/
[4]: https://app.datadoghq.com/observability-pipelines
[5]: /fr/api/latest/observability-pipelines/
[6]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[7]: #secret-defaults
[8]: /fr/observability_pipelines/packs/crowdstrike/
[9]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[10]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#source-buffer-metrics
[11]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
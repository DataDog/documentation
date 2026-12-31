---
aliases:
- /fr/observability_pipelines/destinations/datadog_archives/
code_lang: amazon_s3
code_lang_weight: 1
description: Apprenez à envoyer des logs vers Amazon S3 au format réhydratable par
  Datadog pour l'archivage et la réhydratation.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Destination Amazon S3 (Datadog Archives)
type: multi-code-lang
---
{{< product-availability >}}

## Présentation {#overview}

Utilisez la destination Archives Datadog pour envoyer des logs vers Amazon S3 pour l'[archivage][1] au format réhydratable par Datadog. Pour interroger ces logs avec [Archive Search][16], activez cette option sur la destination. Consultez la section [Archive Search](#archive-search). Utilisez le mode {{< ui >}}Search & Rehydration{{< /ui >}} d'Archive Search lorsque vous devez réindexer les résultats pour un accès complet à la plateforme.

**Remarque** : Utilisez la destination [Amazon S3][12] pour envoyer vos logs vers Amazon S3 au format JSON ou Parquet.

Vous pouvez également [acheminer les logs vers Snowflake en utilisant la destination Datadog Archives - Amazon S3](#route-logs-to-snowflake-using-the-datadog-archives-destination).

## Prérequis {#prerequisites}

Pour utiliser la destination Datadog Archives - Amazon S3, vous devez installer l'[intégration AWS][3] de Datadog afin de pouvoir configurer [Datadog Log Archives](#configure-log-archives).

## Configurer Log Archives{#configure-log-archives}

Si vous avez déjà configuré Datadog Log Archives, passez à [Configurez la destination de votre pipeline](#set-up-the-destination-for-your-pipeline).

{{% observability_pipelines/configure_log_archive/amazon_s3/instructions %}}

### Configurez une politique IAM qui autorise les Workers à écrire dans le bucket S3 {#set-up-an-iam-policy-that-allows-workers-to-write-to-the-s3-bucket}

1. Accédez à la [console IAM][11].
1. Sélectionnez **Policies** dans le menu de gauche.
1. Cliquez sur **Create policy**.
1. Cliquez sur **JSON** dans la section **Specify permissions**.
1. Copiez la politique ci-dessous et collez-la dans l'**Policy editor**. Remplacez `<MY_BUCKET_NAME_1>` et `<MY_BUCKET_NAME_1>/<MY_OPTIONAL_BUCKET_PATH_1>` par les informations du bucket S3 que vous avez créé dans la section précédente.
    ```json
    {
        "Version": "2012-10-17",
        "Statement": [
            {
                "Sid": "DatadogUploadAndRehydrateLogArchives",
                "Effect": "Allow",
                "Action": ["s3:PutObject", "s3:GetObject"],
                "Resource": "arn:aws:s3:::<MY_BUCKET_NAME_1>/<MY_OPTIONAL_BUCKET_PATH_1>/*"
            },
            {
                "Sid": "DatadogRehydrateLogArchivesListBucket",
                "Effect": "Allow",
                "Action": "s3:ListBucket",
                "Resource": "arn:aws:s3:::<MY_BUCKET_NAME_1>"
            }
        ]
    }
    ```
1. Cliquez sur **Next**.
1. Saisissez un nom de politique descriptif.
1. Ajoutez facultativement des tags.
1. Cliquez sur **Create policy**.

{{< tabs >}}
{{% tab "Docker" %}}

{{% observability_pipelines/configure_log_archive/amazon_s3/docker %}}

{{% /tab %}}
{{% tab "Amazon EKS" %}}

{{% observability_pipelines/configure_log_archive/amazon_s3/amazon_eks %}}

{{% /tab %}}
{{% tab "Linux (APT)" %}}

{{% observability_pipelines/configure_log_archive/amazon_s3/linux_apt %}}

{{% /tab %}}
{{% tab "Linux (RPM)" %}}

{{% observability_pipelines/configure_log_archive/amazon_s3/linux_rpm %}}

{{% /tab %}}
{{< /tabs >}}

### Connectez le bucket S3 à Datadog Log Archives {#connect-the-s3-bucket-to-datadog-log-archives}

Si vous activez Archive Search sur la destination et déployez le pipeline depuis l'interface utilisateur d'Observability Pipelines, ignorez cette section.

1. Accédez à Datadog [Log Forwarding][17].
1. Cliquez sur **New archive**.
1. Saisissez un nom descriptif pour l'archive.
1. Ajoutez une requête qui filtre tous les logs passant par les log pipelines afin qu'aucun de ces logs ne soit envoyé dans cette archive. Par exemple, ajoutez la requête `observability_pipelines_read_only_archive`, en supposant qu'aucun log passant par le pipeline ne possède ce tag.
1. Sélectionnez **AWS S3**.
1. Sélectionnez le compte AWS dans lequel se trouve votre bucket.
1. Saisissez le nom du bucket S3.
1. Saisissez éventuellement un chemin.
    - **Remarque** : ce chemin doit être une chaîne statique. Il ne prend pas en charge la syntaxe de modèle, telle que `{{tag_name}}`. Consultez la section [Utilisation de la syntaxe de modèle pour le partitionnement dynamique](#using-template-syntax-for-dynamic-partitioning) pour plus d'informations.
1. Cochez la déclaration de confirmation.
1. Ajoutez éventuellement des tags et définissez la taille d'analyse maximale pour la réhydratation. Consultez [Advanced settings][18] pour plus d'informations.
1. Cliquez sur **Save**.

Consultez la documentation Log Archives [1] pour plus d'informations.

## Configurez la destination de votre pipeline {#set-up-the-destination-for-your-pipeline}

Configurez la destination Datadog Archives - Amazon S3 lorsque vous [configurez un pipeline d'archives de logs][4]. Vous pouvez configurer un pipeline dans l'[UI][13], en utilisant l'[API][14] ou avec [Terraform][15]. Les étapes de cette section sont configurées dans l'interface utilisateur.

Après avoir sélectionné la destination Datadog Archives - Amazon S3 dans la pipeline UI :

1. Saisissez le nom de votre bucket S3. Si vous avez configuré Datadog Log Archives, il s'agit du nom du bucket que vous avez créé précédemment.
1. Saisissez la région AWS dans laquelle se trouve le bucket S3.
1. Saisissez le préfixe de clé.
    - Les préfixes sont utiles pour partitionner les objets. Par exemple, vous pouvez utiliser un préfixe comme clé d'objet pour stocker des objets dans un répertoire particulier. Si vous utilisez un préfixe à cette fin, il doit se terminer par `/` pour agir comme un chemin de répertoire ; une barre oblique finale `/` n'est pas ajoutée automatiquement.
    - Utilisez la [syntaxe de modèle][8] pour acheminer les logs vers différentes clés d'objet en fonction de champs spécifiques dans vos logs. Consultez [Utilisation de la syntaxe de modèle pour le partitionnement dynamique](#using-template-syntax-for-dynamic-partitioning) pour plus d'informations.
     - **Remarque** : Datadog recommande de commencer vos préfixes par le nom du répertoire et sans barre oblique initiale (`/`). Par exemple, `app-logs/` ou `service-logs/`.
1. Sélectionnez la classe de stockage pour votre bucket S3 dans le menu déroulant {{< ui >}}Storage Class{{< /ui >}}. Si vous prévoyez d'archiver et de réhydrater vos logs :
    - **Remarque** : [Archive Search][16] ne prend en charge que les [classes de stockage][9] suivantes :
        - Standard
        - Standard-IA
        - One Zone-IA
        - Glacier Instant Retrieval
        - Intelligent-Tiering, uniquement si [les niveaux d'accès aux archives asynchrones facultatifs][10] sont tous deux désactivés.
    - Si vous souhaitez réhydrater à partir d'archives dans une autre classe de stockage, vous devez d'abord les déplacer vers l'une des classes de stockage prises en charge ci-dessus.
    - Consultez la section [Exemple de configuration de destination et d'archive de logs](#example-destination-and-log-archive-setup) de cette page pour savoir comment configurer votre Log Archive en fonction de la configuration de votre destination Datadog Archives - Amazon S3.

### Paramètres facultatifs {#optional-settings}

#### Compression {#compression}

1. Dans le menu déroulant {{< ui >}}Compression - Algorithm{{< /ui >}}, sélectionnez l'algorithme de compression pour vos logs archivés ({{< ui >}}gzip{{< /ui >}} ou {{< ui >}}zstd{{< /ui >}}). Chaque fichier gzip ou zstd est stocké en tant qu'objet unique.
    - **Remarque** : Si aucun algorithme de compression n'est spécifié, gzip avec un niveau de compression de `6` est utilisé.
1. Dans le champ {{< ui >}}Compression - Level {{< /ui >}}, vous devez saisir un niveau de compression. Datadog recommande `6` pour gzip et `3` pour zstd.

#### Chiffrement côté serveur {#server-side-encryption}

Sélectionnez un type de chiffrement pour votre bucket S3 dans le menu déroulant {{< ui >}}Server-Side Encryption{{< /ui >}} ({{< ui >}}AWS KMS{{< /ui >}} ou {{< ui >}}AES256{{< /ui >}}). Si vous avez sélectionné {{< ui >}}AWS KMS{{< /ui >}}, saisissez l'ID de clé AWS KMS.

#### Authentification AWS {#aws-authentication}

Sélectionnez une option d'authentification AWS. Si vous utilisez uniquement [l'utilisateur ou le rôle que vous avez créé précédemment](#set-up-an-iam-policy-that-allows-workers-to-write-to-the-s3-bucket) pour l'authentification, ne sélectionnez pas {{< ui >}}Assume role{{< /ui >}}. Sélectionnez {{< ui >}}Assume role{{< /ui >}} uniquement si l'utilisateur ou le rôle que vous avez créé précédemment doit assumer un rôle différent pour accéder à la ressource AWS. Les autorisations du rôle assumé doivent être explicitement définies.<br>Si vous sélectionnez {{< ui >}}Assume role{{< /ui >}} :
1. Saisissez l'ARN du rôle IAM que vous souhaitez assumer.
    - **Remarque :** [L'utilisateur ou le rôle que vous avez créé précédemment](#set-up-an-iam-policy-that-allows-workers-to-write-to-the-s3-bucket) doit avoir l'autorisation d'assumer ce rôle afin que le Worker puisse s'authentifier auprès d'AWS.
1. (Facultatif) Saisissez le nom de session du rôle assumé et l'ID externe.

#### Mise en mémoire tampon {#buffering}

{{% observability_pipelines/destination_buffer %}}

#### Archive Search {#archive-search}

Activez {{< ui >}}Enable for Archive Search{{< /ui >}} pour rechercher dans les logs stockés avec [Archive Search][16], puis sélectionnez le compte AWS que Datadog utilise pour [lire le bucket][19]. Datadog crée la Log Archive lorsque vous déployez le pipeline depuis l'interface utilisateur d'Observability Pipelines.

**Remarque** : les [préfixes de modèle](#using-template-syntax-for-dynamic-partitioning) doivent utiliser des champs de log de premier niveau.

### Exemple de configuration de destination et d'archive de logs {#example-destination-and-log-archive-setup}

Si vous saisissez les valeurs suivantes pour la destination Datadog Archives - Amazon S3 :
- Bucket S3 : `test-op-bucket`
- Préfixe à appliquer à toutes les clés d'objet : `op-logs`
- Classe de stockage pour les objets créés : `Standard`

{{< img src="observability_pipelines/setup/amazon_s3_destination.png" alt="La configuration de la destination Datadog Archives - Amazon S3 avec les valeurs d'exemple" style="width:40%;" >}}

Alors voici les valeurs que vous saisissez pour configurer le bucket S3 pour Datadog Log Archives :

- Bucket S3 : `test-op-bucket`
- Chemin : `op-logs`
- Classe de stockage : `Standard`

{{< img src="observability_pipelines/setup/amazon_s3_archive.png" alt="La configuration de Datadog Log Archives avec les valeurs d'exemple" style="width:70%;" >}}

## Utilisation de la syntaxe de modèle pour le partitionnement dynamique {#using-template-syntax-for-dynamic-partitioning}

Lorsque vous configurez la destination Datadog Archives (Amazon S3), vous pouvez utiliser la [syntaxe de modèle][8] dans le champ {{< ui >}}Prefix{{< /ui >}}. Cela achemine les logs vers une partition spécifique en fonction d'un attribut de log. Par exemple, vos logs peuvent avoir des attributs `team` et `service`. Saisissez `logs/{{team}}/{{service}}/` in the {{< ui >}}Prefix{{< /ui >}} dans le champ pour acheminer chaque log en fonction de ses valeurs d'attribut. Un log avec `team:payments` and `service:checkout` is written to `logs/payments/checkout/`.

{{< img src="observability_pipelines/destinations/datadog_archives_dynamic_prefix.png" alt="La destination Datadog Archives avec le champ Prefix défini sur logs/{{team}}/{{service}}/." style="width:60%;" >}}

Archive Search pour les préfixes de modèle est en Preview. Pour l'utiliser, activez {{< ui >}}Enable for Archive Search{{< /ui >}} et déployez le pipeline depuis l'interface utilisateur. Consultez [Rechercher dans les archives avec des chemins dynamiques][21].

## Valeurs par défaut des secrets {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Gestion des secrets" %}}

Il n'y a aucun identifiant de secret à configurer.

{{% /tab %}}

{{% tab "Variables d'environnement" %}}

{{% observability_pipelines/destination_env_vars/datadog_archives_amazon_s3 %}}

{{% /tab %}}
{{< /tabs >}}

## Acheminer les logs vers Snowflake en utilisant la destination Datadog Archives - Amazon S3 {#route-logs-to-snowflake-using-the-datadog-archives-destination}

Vous pouvez acheminer les logs d'Observability Pipelines vers Snowflake en utilisant la destination Datadog Archives - Amazon S3 en configurant Snowpipe dans Snowflake pour ingérer automatiquement ces logs. Snowpipe surveille en continu votre bucket S3 pour détecter les nouveaux fichiers et les ingère automatiquement dans vos tables Snowflake, garantissant ainsi une disponibilité des données en temps quasi réel pour l'analyse ou un traitement ultérieur. Lorsque les logs sont collectés par Observability Pipelines, ils sont écrits dans un bucket S3. Pour configurer cela :
1. Configurez [Log Archives](#configure-log-archives).
1. [Configurez un pipeline][5] pour utiliser Datadog Archives - Amazon S3 comme destination de logs. Utilisez la configuration détaillée dans [Configurez la destination de votre pipeline](#set-up-the-destination-for-your-pipeline).
1. Configurez Snowpipe dans Snowflake. Consultez [Automating Snowpipe for Amazon S3][6] pour obtenir des instructions.

## Comment fonctionne la destination {#how-the-destination-works}

### Authentification AWS {#aws-authentication-1}

{{% observability_pipelines/aws_authentication/instructions %}}

#### Autorisations {#permissions}

L'Observability Pipelines Worker nécessite ces autorisations de politique pour envoyer des logs vers Amazon S3 :

- `s3:ListBucket`
- `s3:PutObject`
- `s3:GetObject`

### Regroupement d'événements {#event-batching}

Un lot d'événements est vidé lorsque l'un de ces paramètres est atteint. Consultez [Regroupement d'événements par destination][7] pour plus d'informations.

| Nombre maximal d'événements | Taille maximale (Mo) | Délai d'attente (secondes)   |
|----------------|-------------------|---------------------|
| Aucun           | 100               | 900                 |

[1]: /fr/logs/log_configuration/archives/
[2]: /fr/logs/log_configuration/rehydrating/
[3]: /fr/integrations/amazon_web_services/#setup
[4]: /fr/observability_pipelines/configuration/explore_templates/?tab=logs#archive-logs
[5]: /fr/observability_pipelines/configuration/set_up_pipelines/
[6]: https://docs.snowflake.com/en/user-guide/data-load-snowpipe-auto-s3
[7]: /fr/observability_pipelines/destinations/#event-batching
[8]: /fr/observability_pipelines/destinations/#template-syntax
[9]: /fr/logs/log_configuration/archives/?tab=awss3#storage-class
[10]: https://aws.amazon.com/s3/storage-classes/intelligent-tiering/
[11]: https://console.aws.amazon.com/iam/
[12]: /fr/observability_pipelines/destinations/amazon_s3/
[13]: https://app.datadoghq.com/observability-pipelines
[14]: /fr/api/latest/observability-pipelines/
[15]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[16]: /fr/logs/explorer/archive_search/
[17]: https://app.datadoghq.com/logs/pipelines/log-forwarding
[18]: /fr/logs/log_configuration/archives/?tab=awss3#advanced-settings
[19]: /fr/logs/explorer/archive_search/?tab=amazons3#cloud-specific-permissions
[21]: /fr/logs/explorer/archive_search/#search-observability-pipelines-archives-with-dynamic-paths
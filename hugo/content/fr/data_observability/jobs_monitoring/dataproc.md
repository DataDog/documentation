---
aliases:
- /fr/data_jobs/dataproc
description: 'Configurer Data Observability: Jobs Monitoring pour les applications
  Apache Spark sur les clusters Google Cloud Dataproc avec une clé d''API et le marquage
  des services'
further_reading:
- link: /data_jobs
  tag: Documentation
  text: 'Data Observability : Jobs Monitoring'
- link: /monitors/types/data_observability/
  tag: Documentation
  text: Monitor Data Observability
title: 'Activer Data Observability: Jobs Monitoring pour Spark sur Google Cloud Dataproc'
---
[Data Observability: Jobs Monitoring][9] offre une visibilité sur les performances et la fiabilité des applications Apache Spark sur Google Cloud Dataproc.

## Prérequis {#requirements}
Ce guide est destiné aux clusters Dataproc sur Compute Engine. Si vous utilisez Dataproc sur GKE, reportez-vous plutôt au [Guide d'installation Kubernetes][11].

[Dataproc Release 2.0.x][10] ou une version ultérieure est requise. Toutes les images standard Dataproc Debian, Rocky Linux et Ubuntu sont prises en charge.


## Configuration {#setup}

Suivez ces étapes pour activer Data Observability: Jobs Monitoring pour GCP Dataproc.

1. [Stockez votre clé d'API Datadog](#store-your-datadog-api-key-in-google-cloud-secret-manager-recommended) dans GCP Secret Manager (recommandé).
1. [Créez et configurez votre cluster Dataproc](#create-and-configure-your-dataproc-cluster).
1. [Spécifiez le marquage de service par application Spark](#specify-service-tagging-per-spark-application).

### Stocker votre clé d'API Datadog dans Google Cloud Secret Manager (recommandé) {#store-your-datadog-api-key-in-google-cloud-secret-manager-recommended}
1. Notez votre [clé d'API Datadog][1].
1. Dans [GCP Secret Manager][2], choisissez {{< ui >}}Create secret{{< /ui >}}.
   - Sous {{< ui >}}Name{{< /ui >}}, saisissez un {{< ui >}}Secret name{{< /ui >}}. Vous pouvez utiliser `dd_api_key`.
   - Sous {{< ui >}}Secret value{{< /ui >}}, collez votre clé d'API Datadog dans la zone de texte {{< ui >}}Secret value{{< /ui >}}.
      {{< img src="data_jobs/dataproc/key_value.png" alt="Une section de la page de création de secret intitulée Secret details. En haut, un champ de nom contenant dd_api_key. En bas, une zone de texte pour coller votre propre clé d'API." style="width:80%;" >}}
   - Cliquez sur {{< ui >}}Create Secret{{< /ui >}}.
1. Facultativement, sous {{< ui >}}Rotation{{< /ui >}}, vous pouvez activer la [rotation automatique][3].
1. Dans [GCP Secret Manager][2], ouvrez le secret que vous avez créé. Prenez note de l'ID de ressource, qui est au format projects/<PROJECT_NAME>/secrets/<SECRET_NAME>.
1. Assurez-vous que le compte de service utilisé par votre cluster Dataproc dispose de l'autorisation de lire le secret. Par défaut, il s'agit du `Compute Engine default service account`. Pour accorder l'accès, copiez la valeur Principal du compte de service associé et cliquez sur {{< ui >}}Grant Access{{< /ui >}} dans l'onglet {{< ui >}}Permissions{{< /ui >}} de la page du secret. Attribuez le rôle `secretmanager.secretAccessor`, ou tout autre rôle disposant de l'autorisation `secretmanager.versions.access`. Consultez la documentation sur les [rôles IAM][12] pour obtenir une description complète des rôles disponibles.

### Créer et configurer votre cluster Dataproc {#create-and-configure-your-dataproc-cluster}

Lorsque vous créez un nouveau {{< ui >}}Dataproc Cluster on Compute Engine{{< /ui >}} dans la [Google Cloud Console][4], ajoutez une action d'initialisation sur la page {{< ui >}}Customize cluster{{< /ui >}} :

1. Enregistrez le script suivant dans un bucket GCS que votre cluster Dataproc peut lire. Prenez note du chemin d'accès à ce script.

   ```shell
   #!/bin/bash

   # Set required parameter DD_SITE
   export DD_SITE={{< region-param key="dd_site" code="true" >}}

   # Définissez le paramètre requis DD_API_KEY avec la clé d'API Datadog.
   # Les commandes ci-dessous supposent que la clé d'API est stockée dans GCP Secret Manager, avec le nom de secret dd_api_key et le projet <PROJECT_NAME>.
   # IMPORTANT : Modifiez si vous choisissez de gérer et de récupérer votre secret différemment.
   # Modifiez le nom du projet, que vous pouvez trouver sur la page des secrets. L'ID de ressource est au format projects/<PROJECT_NAME>/secrets/<SECRET_NAME>.
   PROJECT_NAME=<PROJECT_NAME>
   gcloud config set project $PROJECT_NAME
   SECRET_NAME=dd_api_key
   export DD_API_KEY=$(gcloud secrets versions access latest --secret $SECRET_NAME)

   # Téléchargez et exécutez le dernier script d'initialisation
   curl -L https://install.datadoghq.com/scripts/install-dataproc.sh > djm-install-script; bash djm-install-script || true
   ```

   The script above sets the required parameters, and downloads and runs the latest init script for Data Observability: Jobs Monitoring in Dataproc. If you want to pin your script to a specific version, you can replace the filename in the URL with `install-dataproc-0.13.5.sh` to use version `0.13.5`, for example. The source code used to generate this script, and the changes between script versions, can be found on the [Datadog Agent repository][13].

   Optionally, the script can be configured by adding the following environment variable:

| Variable                 | Description                                                                                                                                                      |
|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| DD_TAGS                  | Add tags to Dataproc cluster and Spark performance metrics. Comma or space separated key:value pairs. Follow [Datadog tag conventions][15]. Example: `env:staging,team:data_engineering` |
| DD_ENV                   | Set the `env` environment tag on metrics, traces, and logs from this cluster.

[15]: /fr/getting_started/tagging/

1. On the {{< ui >}}Customize cluster{{< /ui >}} page, locate the {{< ui >}}Initialization Actions{{< /ui >}} section. Enter the path where you saved the script from the previous step.

    When your cluster is created, this initialization action installs the Datadog Agent and downloads the Java tracer on each node of the cluster.

1. **Optional**: Enable logs collection for your cluster by following the Dataproc integration [Log collection setup][14] steps. This correlates application logs to Spark job run traces.


### Specify service tagging per Spark application 

Tagging enables you to better filter, aggregate, and compare your telemetry in Datadog. You can configure tags by passing `-Ddd.service`, `-Ddd.env`, `-Ddd.version`, and `-Ddd.tags` options to your Spark driver and executor `extraJavaOptions` properties.

In Datadog, each job's name corresponds to the value you set for `-Ddd.service`.

```shell
spark-submit \
 --conf spark.driver.extraJavaOptions="-Ddd.service=<JOB_NAME> -Ddd.env=<ENV> -Ddd.version=<VERSION> -Ddd.tags=<KEY_1>:<VALUE_1>,<KEY_2:VALUE_2>" \
 --conf spark.executor.extraJavaOptions="-Ddd.service=<JOB_NAME> -Ddd.env=<ENV> -Ddd.version=<VERSION> -Ddd.tags=<KEY_1>:<VALUE_1>,<KEY_2:VALUE_2>" \
 application.jar
```

## Validation 

In Datadog, view the [Data Observability: Jobs Monitoring][8] page to see a list of all your data processing jobs.

## Troubleshooting 

{{% djm-install-troubleshooting %}}

## Configuration avancée{#advanced-configuration}

### Taguer les étendues au moment de l'exécution {#tag-spans-at-runtime}

{{% djm-runtime-tagging %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: https://console.cloud.google.com/security/secret-manager
[3]: https://cloud.google.com/secret-manager/docs/secret-rotation?_gl=1*144zyx0*_ga*MTk0ODY1OTU1OS4xNzI0NzA5NDM4*_ga_WH2QY8WWF5*MTcyNTk1MDU4Mi4yMy4xLjE3MjU5Nzk3NzUuNDEuMC4w
[4]: https://console.cloud.google.com/dataproc/
[5]: https://console.cloud.google.com/iam-admin/iam
[8]: https://app.datadoghq.com/data-jobs/
[9]: /fr/data_jobs
[10]: https://cloud.google.com/dataproc/docs/concepts/versioning/overview
[11]: https://docs.datadoghq.com/fr/data_jobs/kubernetes/
[12]: https://cloud.google.com/secret-manager/docs/access-control
[13]: https://github.com/DataDog/datadog-agent/blob/main/pkg/fleet/installer/setup/djm/dataproc.go
[14]: /fr/integrations/google_cloud_dataproc/#log-collection
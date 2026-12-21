---
aliases:
- /es/data_jobs/dataproc
description: 'Configure Data Observability: Jobs Monitoring para aplicaciones de Apache
  Spark en clústeres de Google Cloud Dataproc con configuración de clave de API y
  etiquetado de servicios.'
further_reading:
- link: /data_jobs
  tag: Documentación
  text: 'Data Observability: Jobs Monitoring'
- link: /monitors/types/data_observability/
  tag: Documentación
  text: Seguimiento de Data Observability
title: 'Habilite Data Observability: Jobs Monitoring para Spark en Google Cloud Dataproc'
---
[Data Observability: Jobs Monitoring][9] brinda visibilidad sobre el rendimiento y la confiabilidad de las aplicaciones de Apache Spark en Google Cloud Dataproc.

## Requisitos {#requirements}
Esta guía es para clústeres de Dataproc en Compute Engine. Si está utilizando Dataproc en GKE, consulte la [guía de instalación de Kubernetes][11] en su lugar.

Se requiere la [versión 2.0.x de Dataproc][10] o posterior. Se admiten todas las imágenes estándar de Dataproc de Debian, Rocky Linux y Ubuntu.


## Configuración {#setup}

Siga estos pasos para habilitar Data Observability: Jobs Monitoring para GCP Dataproc.

1. [Almacene su clave de API de Datadog](#store-your-datadog-api-key-in-google-cloud-secret-manager-recommended) en GCP Secret Manager (recomendado).
1. [Cree y configure su clúster de Dataproc](#create-and-configure-your-dataproc-cluster).
1. [Especifique el etiquetado de servicios por aplicación de Spark](#specify-service-tagging-per-spark-application).

### Almacene su clave de API de Datadog en Google Cloud Secret Manager (recomendado) {#store-your-datadog-api-key-in-google-cloud-secret-manager-recommended}
1. Tome nota de su [clave de API de Datadog][1].
1. En [GCP Secret Manager][2], elija {{< ui >}}Create secret{{< /ui >}}.
   - En {{< ui >}}Name{{< /ui >}}, ingrese un {{< ui >}}Secret name{{< /ui >}}. Puede usar `dd_api_key`.
   - En {{< ui >}}Secret value{{< /ui >}}, pegue su clave de API de Datadog en el cuadro de texto {{< ui >}}Secret value{{< /ui >}}.
      {{< img src="data_jobs/dataproc/key_value.png" alt="Una sección de la página de creación de secretos titulada \"Secret details\". En la parte superior, un campo de nombre que contiene \"dd_api_key\". En la parte inferior, un cuadro de texto para pegar su propia clave de API." style="width:80%;" >}}
   - Haga clic en {{< ui >}}Create Secret{{< /ui >}}.
1. Opcionalmente, en {{< ui >}}Rotation{{< /ui >}}, puede activar la [rotación automática][3].
1. En [GCP Secret Manager][2], abra el secreto que creó. Tome nota del ID del recurso, que tiene el formato "projects/<PROJECT_NAME>/secrets/<SECRET_NAME>".
1. Asegúrese de que la cuenta de servicio utilizada por su clúster de Dataproc tenga permiso para leer el secreto. De forma predeterminada, se usa `Compute Engine default service account`. Para otorgar acceso, copie el Principal de la cuenta de servicio asociada y haga clic en {{< ui >}}Grant Access{{< /ui >}} en la pestaña {{< ui >}}Permissions{{< /ui >}} de la página del secreto. Asigne el rol `secretmanager.secretAccessor` o cualquier otro que tenga el permiso `secretmanager.versions.access`. Consulte la documentación de [roles de IAM][12] para obtener una descripción completa de los roles disponibles.

### Cree y configure su clúster de Dataproc {#create-and-configure-your-dataproc-cluster}

Cuando cree un nuevo {{< ui >}}Dataproc Cluster on Compute Engine{{< /ui >}} en la [Google Cloud Console][4], agregue una acción de inicialización en la página {{< ui >}}Customize cluster{{< /ui >}}:

1. Guarde el siguiente script en un bucket de GCS que su clúster de Dataproc pueda leer. Tome nota de la ruta de este script.

   ```shell
   #!/bin/bash

   # Set required parameter DD_SITE
   export DD_SITE={{< region-param key="dd_site" code="true" >}}

   # Establezca el parámetro requerido DD_API_KEY con la clave de API de Datadog.
   # Los siguientes comandos presuponen que la clave de API está almacenada en GCP Secret Manager, que el secreto se llama dd_api_key y que el proyecto es <PROJECT_NAME>.
   # IMPORTANTE: Modifique los comandos si decide administrar y recuperar el secreto de otra manera.
   # Cambie el nombre del proyecto, que puede encontrar en la página de secretos. El ID del recurso tiene el formato "projects/<PROJECT_NAME>/secrets/<SECRET_NAME>".
   PROJECT_NAME=<PROJECT_NAME>
   gcloud config set project $PROJECT_NAME
   SECRET_NAME=dd_api_key
   export DD_API_KEY=$(gcloud secrets versions access latest --secret $SECRET_NAME)

   # Descargue y ejecute el script de inicio más reciente
   curl -L https://install.datadoghq.com/scripts/install-dataproc.sh > djm-install-script; bash djm-install-script || true
   ```

   The script above sets the required parameters, and downloads and runs the latest init script for Data Observability: Jobs Monitoring in Dataproc. If you want to pin your script to a specific version, you can replace the filename in the URL with `install-dataproc-0.13.5.sh` to use version `0.13.5`, for example. The source code used to generate this script, and the changes between script versions, can be found on the [Datadog Agent repository][13].

   Optionally, the script can be configured by adding the following environment variable:

| Variable                 | Description                                                                                                                                                      |
|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| DD_TAGS                  | Add tags to Dataproc cluster and Spark performance metrics. Comma or space separated key:value pairs. Follow [Datadog tag conventions][15]. Example: `env:staging,team:data_engineering` |
| DD_ENV                   | Set the `env` environment tag on metrics, traces, and logs from this cluster.

[15]: /es/getting_started/tagging/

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

## Configuración avanzada{#advanced-configuration}

### Etiquetar tramos en tiempo de ejecución {#tag-spans-at-runtime}

{{% djm-runtime-tagging %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: https://console.cloud.google.com/security/secret-manager
[3]: https://cloud.google.com/secret-manager/docs/secret-rotation?_gl=1*144zyx0*_ga*MTk0ODY1OTU1OS4xNzI0NzA5NDM4*_ga_WH2QY8WWF5*MTcyNTk1MDU4Mi4yMy4xLjE3MjU5Nzk3NzUuNDEuMC4w
[4]: https://console.cloud.google.com/dataproc/
[5]: https://console.cloud.google.com/iam-admin/iam
[8]: https://app.datadoghq.com/data-jobs/
[9]: /es/data_jobs
[10]: https://cloud.google.com/dataproc/docs/concepts/versioning/overview
[11]: https://docs.datadoghq.com/es/data_jobs/kubernetes/
[12]: https://cloud.google.com/secret-manager/docs/access-control
[13]: https://github.com/DataDog/datadog-agent/blob/main/pkg/fleet/installer/setup/djm/dataproc.go
[14]: /es/integrations/google_cloud_dataproc/#log-collection
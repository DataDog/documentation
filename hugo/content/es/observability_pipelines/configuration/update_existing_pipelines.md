---
aliases:
- /es/observability_pipelines/update_existing_pipelines/
description: Aprenda a actualizar e implementar cambios en la configuración de fuente,
  destino y procesador de una canalización de Observability Pipelines existente.
disable_toc: false
title: Actualizar canalizaciones existentes
---
## Descripción general {#overview}

Para las canalizaciones existentes en Observability Pipelines, puede actualizar e implementar cambios en la configuración de fuente, la configuración de destino y los procesadores en la interfaz de usuario de Observability Pipelines. Pero si está utilizando variables de entorno y desea actualizar las variables de entorno de fuente y destino, debe actualizar manualmente el Worker con los nuevos valores.

Este documento explica cómo actualizar la canalización en la interfaz de usuario. También puede utilizar la API [actualizar una canalización][2] o el recurso de Terraform [datadog_observability_pipeline][3] para actualizar las canalizaciones existentes.

Consulte [Exportar una configuración de canalización a JSON o Terraform][4] si desea implementar mediante programación una canalización actualizada en la interfaz de usuario.

## Actualizar una pipeline existente {#update-an-existing-pipeline}

1. Navegue a [Observability Pipelines][1].
1. Seleccione la canalización que desea actualizar.
1. Haga clic en {{< ui >}}Edit Pipeline{{< /ui >}} en la esquina superior derecha.
1. Realice cambios en la canalización.
	- Para revisar sus cambios antes de implementarlos, consulte la sección [Ver cambios desde la última implementación](#view-changes-since-the-last-deployment).
	- Si está actualizando la configuración de fuente o destino que se muestra en los mosaicos, o actualizando y agregando procesadores, realice los cambios y luego haga clic en {{< ui >}}Next: Deploy Changes{{< /ui >}}.
	- Para actualizar las variables de entorno de fuente o destino, haga clic en {{< ui >}}Go to Worker Installation Steps{{< /ui >}} y consulte [Actualizar variables de entorno de fuente o destino](#update-source-or-destination-environment-variables) para obtener instrucciones.
1. Si agrega, actualiza o elimina una fuente, un destino o los secretos correspondientes, debe reiniciar el Worker usando un comando como `sudo systemctl restart observability-pipelines-worker` para que el cambio surta efecto.

### Ver cambios desde la última implementación {#view-changes-since-the-last-deployment}

Antes de implementar, puede revisar los cambios que realizó en la canalización desde la última vez que se implementó. La vista de cambios es de solo lectura. Si la canalización no tiene cambios desde la última implementación, {{< ui >}}Next: Deploy Changes{{< /ui >}} y su menú desplegable están deshabilitados.

1. Haga clic en la flecha desplegable junto a {{< ui >}}Next: Deploy Changes{{< /ui >}}.
1. Seleccione {{< ui >}}View changes since last deploy{{< /ui >}}.

El gráfico de la canalización se abre y compara sus cambios con la última versión implementada (**Since Version N**). Los componentes que cambiaron están etiquetados:

| Etiqueta        | Descripción                                                                |
|--------------|----------------------------------------------------------------------------|
| **Added**    | El componente es nuevo desde la última implementación.                            |
| **Removed**  | El componente estaba en la última versión implementada, pero no está en sus cambios. |
| **Modified** | La configuración del componente cambió desde la última implementación.           |
| **Moved**    | El componente se encuentra en ambas versiones, pero en diferentes posiciones en la configuración. |

{{< img src="observability_pipelines/view_changes_since_last_deploy.png" alt="Vista de cambios con un procesador Quota y un grupo de procesadores agregados, un Edit Fields modificado y un procesador Filter eliminado." style="width:100%;" >}}

En la vista de cambios, puede:

- Haga clic en el resumen de cambios (por ejemplo, **2 added 1 removed 1 modified**) para ver una lista de todos los cambios. Utilice el menú desplegable {{< ui >}}Show{{< /ui >}} para filtrar la lista por componentes agregados, eliminados o modificados.
- Haga clic en el icono **</>** en un componente, luego haga clic en {{< ui >}}Diff{{< /ui >}} para comparar su configuración con la última versión implementada. Haga clic en {{< ui >}}JSON{{< /ui >}} para ver la configuración del componente sin la comparación.
- Haga clic en {{< ui >}}View Diff{{< /ui >}} para comparar la configuración JSON completa de la canalización con la última versión implementada. La última versión implementada está a la izquierda y sus cambios están a la derecha.
- Haga clic en la flecha desplegable junto a {{< ui >}}View Diff{{< /ui >}} y seleccione {{< ui >}}View Raw JSON{{< /ui >}} para ver la configuración JSON completa de la canalización con sus cambios.

Haga clic en la **X** en la esquina superior derecha para cerrar la vista de cambios y volver a editar la canalización.

Después de implementar, Observability Pipelines guarda los cambios como una nueva versión de la canalización. Consulte [Historial de versiones de la canalización][5] para obtener más información.

### Actualizar variables de entorno de fuente o destino {#update-source-or-destination-environment-variables}

En la página de instalación del Worker:
1. Seleccione su plataforma en el menú desplegable {{< ui >}}Choose your installation platform{{< /ui >}}.
1. Si desea actualizar las variables de entorno de fuente, actualice la información de su fuente de datos.
{{< tabs >}}
{{% tab "Amazon Data Firehose" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/amazon_data_firehose %}}

{{% /tab %}}
{{% tab "Amazon S3" %}}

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
{{% tab "Cliente HTTP" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/http_client %}}

{{% /tab %}}
{{% tab "Servidor HTTP" %}}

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
{{% tab "SQL Server" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sql_server %}}

{{% /tab %}}
{{% tab "Sumo Logic" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sumo_logic %}}

{{% /tab %}}
{{% tab "Syslog" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/syslog %}}

{{% /tab %}}
{{% tab "WebSocket" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/websocket %}}

{{% /tab %}}
{{< /tabs >}}
1. Si desea actualizar las variables de entorno de destino, actualice la información de su destino de datos.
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
{{% tab "Cliente HTTP" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/http_client %}}

{{% /tab %}}
{{% tab "Kafka" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/kafka %}}

{{% /tab %}}
{{% tab "Microsoft Sentinel" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/microsoft_sentinel %}}

{{% /tab %}}
{{% tab "New Relic" %}}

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
{{% tab "Sumo Logic" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/sumo_logic %}}

{{% /tab %}}
{{% tab "Syslog" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/syslog %}}

{{% /tab %}}
{{< /tabs >}}

1. Siga las instrucciones para su entorno para actualizar el Worker:
{{< tabs >}}
{{% tab "Docker" %}}

1. Haga clic en {{< ui >}}Select API key{{< /ui >}} para elegir la clave de API de Datadog que desea utilizar.
1. Ejecute el comando proporcionado en la UI para instalar el Worker. El comando se completa automáticamente con las variables de entorno que ingresó anteriormente.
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
1. Haga clic en {{< ui >}}Navigate Back{{< /ui >}} para volver a la página de edición de la canalización de Observability Pipelines.
1. Haga clic en {{< ui >}}Next: Deploy Changes{{< /ui >}}.

{{% /tab %}}
{{% tab "Kubernetes" %}}

1. Descargue el [archivo de valores del Helm chart][101].
1. Haga clic en {{< ui >}}Select API key{{< /ui >}} para elegir la clave de API de Datadog que desea utilizar.
1. Actualice el Helm chart de Datadog a la versión más reciente:
    ```shell
    helm repo update
    ```
1. Ejecute el comando proporcionado en la UI para instalar el Worker. El comando se completa automáticamente con las variables de entorno que ingresó anteriormente.
    ```shell
    helm upgrade --install opw \
    -f values.yaml \
    --set datadog.apiKey=<DATADOG_API_KEY> \
    --set datadog.pipelineId=<PIPELINE_ID> \
    --set <SOURCE_ENV_VARIABLES> \
    --set <DESTINATION_ENV_VARIABLES> \
    datadog/observability-pipelines-worker
    ```
1. Haga clic en {{< ui >}}Navigate Back{{< /ui >}} para volver a la página de edición de la canalización de Observability Pipelines.
1. Haga clic en {{< ui >}}Next: Deploy Changes{{< /ui >}}.

[101]: /es/resources/yaml/observability_pipelines/v2/setup/values.yaml

{{% /tab %}}
{{% tab "Linux (APT)" %}}

1. Haga clic en {{< ui >}}Select API key{{< /ui >}} para elegir la clave de API de Datadog que desea utilizar.
1. Ejecute el comando de un solo paso proporcionado en la UI para reinstalar el Worker.

	**Nota**: Las variables de entorno utilizadas por el Worker en `/etc/default/observability-pipelines-worker` no se actualizan en ejecuciones posteriores del script de instalación. Si se necesitan cambios, actualice el archivo manualmente y reinicie el Worker.

Si prefiere no utilizar el script de instalación de una sola línea, siga estas instrucciones paso a paso:
1. Ejecute los siguientes comandos para actualizar su repo local `apt` e instalar la versión más reciente del Worker:
    ```shell
    sudo apt-get update
    sudo apt-get install observability-pipelines-worker datadog-signing-keys
    ```
1. Agregue las variables de entorno de sus claves, del sitio (por ejemplo, `datadoghq.com` para US1), de la fuente y del destino al archivo de entorno del Worker:
    ```shell
    sudo cat <<EOF > /etc/default/observability-pipelines-worker
    DD_API_KEY=<DATADOG_API_KEY>
    DD_OP_PIPELINE_ID=<PIPELINE_ID>
    DD_SITE=<DATADOG_SITE>
    <SOURCE_ENV_VARIABLES>
    <DESTINATION_ENV_VARIABLES>
    EOF
    ```
1. Reinicie el Worker:
    ```shell
    sudo systemctl restart observability-pipelines-worker
    ```
1. Haga clic en {{< ui >}}Navigate Back{{< /ui >}} para volver a la página de edición de la canalización de Observability Pipelines.
1. Haga clic en {{< ui >}}Next: Deploy Changes{{< /ui >}}.

{{% /tab %}}
{{% tab "Linux (RPM)" %}}

1. Haga clic en {{< ui >}}Select API key{{< /ui >}} para elegir la clave de API de Datadog que desea utilizar.
1. Ejecute el comando de un solo paso proporcionado en la UI para reinstalar el Worker.

	**Nota**: Las variables de entorno utilizadas por el Worker en `/etc/default/observability-pipelines-worker` no se actualizan en ejecuciones posteriores del script de instalación. Si se necesitan cambios, actualice el archivo manualmente y reinicie el Worker.

Si prefiere no utilizar el script de instalación de una sola línea, siga estas instrucciones paso a paso:
1. Actualice sus paquetes e instale la versión más reciente del Worker:
    ```shell
    sudo yum makecache
    sudo yum install observability-pipelines-worker
    ```
1. Agregue las variables de entorno de sus claves, del sitio (por ejemplo, `datadoghq.com` para US1), de la fuente y del destino al archivo de entorno del Worker:
    ```shell
    sudo cat <<-EOF > /etc/default/observability-pipelines-worker
    DD_API_KEY=<DATADOG_API_KEY>
    DD_OP_PIPELINE_ID=<PIPELINE_ID>
    DD_SITE=<DATADOG_SITE>
    <SOURCE_ENV_VARIABLES>
    <DESTINATION_ENV_VARIABLES>
    EOF
    ```
1. Reinicie el Worker:
    ```shell
    sudo systemctl restart observability-pipelines-worker
    ```
1. Haga clic en {{< ui >}}Navigate Back{{< /ui >}} para volver a la página de edición de la canalización de Observability Pipelines.
1. Haga clic en {{< ui >}}Next: Deploy Changes{{< /ui >}}.

{{% /tab %}}
{{% tab "CloudFormation" %}}

1. Seleccione el volumen de registros esperado para la canalización en el menú desplegable.
1. Seleccione la región de AWS que desea utilizar para instalar el Worker.
1. Haga clic en {{< ui >}}Select API key{{< /ui >}} para elegir la clave de API de Datadog que desea utilizar.
1. Haga clic en {{< ui >}}Launch CloudFormation Template{{< /ui >}} para ir a AWS Console, revisar la configuración del stack y luego iniciarlo. Asegúrese de que los parámetros de CloudFormation estén configurados como se espera.
1. Seleccione la VPC y la subred que desea utilizar para instalar el Worker.
1. Revise y marque las casillas de verificación de permisos necesarios para IAM. Haga clic en {{< ui >}}Submit{{< /ui >}} para crear el stack. CloudFormation se encarga de la instalación en este punto; las instancias del Worker se inician, se descarga el software necesario y el Worker se inicia automáticamente.
1. Elimine el stack de CloudFormation anterior y los recursos asociados a él.
1. Haga clic en {{< ui >}}Navigate Back{{< /ui >}} para volver a la página de edición de la canalización de Observability Pipelines.
1. Haga clic en {{< ui >}}Next: Deploy Changes{{< /ui >}}.

{{% /tab %}}
{{< /tabs >}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /es/api/latest/observability-pipelines/#update-a-pipeline
[3]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/observability_pipeline
[4]: /es/observability_pipelines/configuration/export_pipeline_configuration/
[5]: /es/observability_pipelines/configuration/version_history/
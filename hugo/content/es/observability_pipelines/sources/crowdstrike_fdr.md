---
description: Aprenda a recopilar registros de CrowdStrike Falcon Data Replicator mediante
  el Observability Pipelines Worker.
disable_toc: false
further_reading:
- link: /observability_pipelines/packs/crowdstrike/
  tag: Documentación
  text: Paquete de CrowdStrike FDR
- link: /observability_pipelines/sources/amazon_s3/
  tag: Documentación
  text: Fuente de Amazon S3
products:
- icon: logs
  name: Registros
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Fuente de CrowdStrike Falcon Data Replicator (FDR)
---
{{< product-availability >}}

## Descripción general {#overview}

CrowdStrike Falcon Data Replicator (FDR) transmite datos de eventos sin procesar desde la plataforma CrowdStrike Falcon a través de un feed de FDR. El feed almacena los datos en un bucket de almacenamiento alojado por CrowdStrike o en un bucket de S3 de su propiedad. La ubicación de almacenamiento del feed determina qué fuente de Observability Pipelines utilizar:

| Si FDR almacena datos en               | Utilice esta fuente de Observability Pipelines | La fuente se autentica con           |
|-------------------------------------|-----------------------------------------|-------------------------------------|
| Un bucket de almacenamiento alojado por CrowdStrike | Fuente de CrowdStrike FDR                  | El ID de cliente y el secreto del feed de FDR |
| Un bucket de S3 de su propiedad           | [Fuente de Amazon S3][1]                   | Sus credenciales de AWS o un rol de IAM |

Esta página explica cómo configurar la fuente de CrowdStrike FDR para un feed que utiliza un bucket de almacenamiento alojado por CrowdStrike. Para un feed de FDR que utiliza su propio bucket de S3, configure la [fuente de Amazon S3][1] con la cola de SQS que recibe las notificaciones de eventos del bucket.

Cuando un feed de FDR utiliza un bucket de almacenamiento alojado por CrowdStrike, CrowdStrike envía una notificación a una cola de Amazon SQS administrada por CrowdStrike por cada nuevo lote de archivos en el bucket. El Worker sondea la cola en busca de nuevos mensajes. Por cada mensaje nuevo, el Worker lee y procesa los archivos asociados en el bucket de almacenamiento. Después de procesar correctamente los archivos, el Worker elimina el mensaje de la cola.

{{< img src="observability_pipelines/sources/crowdstrike_fdr_flow.png" alt="El Worker sondea la cola de SQS de CrowdStrike, lee y procesa los archivos de S3 y, luego, elimina el mensaje procesado." style="width:80%;" >}}

<div class="alert alert-warning">Cada mensaje de FDR se entrega a un solo consumidor y los mensajes no se pueden volver a reproducir. Si varios consumidores leen de la misma cola, cada uno recibe solo una parte de los datos. Si otra herramienta ya lee de su feed de FDR, deténgala antes de configurar esta fuente si desea que su canalización reciba todos los datos.</div>

Para usar la fuente de FDR de CrowdStrike:

1. [Cree un feed de FDR de CrowdStrike](#create-a-crowdstrike-fdr-feed).
1. [Configure la fuente de FDR de CrowdStrike en Observability Pipelines](#set-up-the-crowdstrike-fdr-source-in-observability-pipelines).

**Nota**: La fuente de FDR de CrowdStrike requiere la versión 2.26.0 o posterior de Worker.

## Cree un feed de FDR de CrowdStrike {#create-a-crowdstrike-fdr-feed}

Para usar la fuente de FDR de CrowdStrike de Observability Pipelines, necesita un feed de FDR que utilice un bucket de almacenamiento alojado por CrowdStrike. Debido a que CrowdStrike administra el bucket y la cola, la fuente se autentica con el ID de cliente y el secreto del feed.

Para crear el feed:

1. En la consola de CrowdStrike Falcon, navegue a {{< ui >}}Support and resources{{< /ui >}} > {{< ui >}}Resources and tools{{< /ui >}} > {{< ui >}}Falcon data replicator{{< /ui >}}.
1. Haga clic en {{< ui >}}Create feed{{< /ui >}}.
1. Ingrese un nombre de feed y seleccione un estado de feed. Puede activar el feed más tarde desde la página de feeds de FDR.
1. Para {{< ui >}}Storage{{< /ui >}}, seleccione {{< ui >}}CrowdStrike-hosted storage bucket{{< /ui >}}
1. Para los eventos, seleccione los eventos que desea incluir en el feed.
1. Haga clic en {{< ui >}}Create feed{{< /ui >}} en la página {{< ui >}}Review{{< /ui >}}.
1. En la página {{< ui >}}Copy feed credentials{{< /ui >}}, copie los valores de la siguiente tabla. Los necesitará cuando [configure la fuente de FDR de CrowdStrike en Observability Pipelines](#set-up-the-crowdstrike-fdr-source-in-observability-pipelines).
    <div class="alert alert-warning">CrowdStrike muestra el secreto del feed solo una vez. Cópielo antes de cerrar la página. Para obtener un nuevo secreto, debe restablecer las credenciales del feed.</div>

    | CrowdStrike value | Observability Pipelines setting                | Default secret identifier                      |
    |-------------------|------------------------------------------------|------------------------------------------------|
    | Notifications URL | {{< ui >}}SQS Queue URL Key{{< /ui >}}         | `SOURCE_CROWDSTRIKE_FDR_SQS_URL`               |
    | Client ID         | {{< ui >}}AWS Access Key ID Key{{< /ui >}}     | `SOURCE_CROWDSTRIKE_FDR_AWS_ACCESS_KEY_ID`     |
    | Secret            | {{< ui >}}AWS Secret Access Key Key{{< /ui >}} | `SOURCE_CROWDSTRIKE_FDR_AWS_SECRET_ACCESS_KEY` |
    | Storage region    | {{< ui >}}AWS Region{{< /ui >}}                | No aplicable. Seleccione la región en la interfaz de usuario.   |

Para obtener más información, consulte [Crear un feed de FDR][2] en la documentación de CrowdStrike.

## Configure la fuente de FDR de CrowdStrike en Observability Pipelines {#set-up-the-crowdstrike-fdr-source-in-observability-pipelines}

<div class="alert alert-danger">Para Secrets Management: ingrese solo los identificadores de la URL de SQS, el ID de clave de acceso de AWS, la clave de acceso secreta de AWS y, si corresponde, la contraseña de la clave TLS. <b>No</b> ingrese los valores reales.</div>

Configure esta fuente cuando [configure una canalización][3]. Puede configurar una canalización en la [UI][4], utilizando la [API][5] o con [Terraform][6]. Las instrucciones de esta sección son para configurar la fuente en la interfaz de usuario.

Después de seleccionar la fuente CrowdStrike FDR en la pipeline UI:

1. Ingrese el identificador para la URL de su cola SQS en {{< ui >}}SQS Queue URL Key{{< /ui >}}. El identificador hace referencia a la URL de notificaciones de su feed, como `https://sqs.us-west-2.amazonaws.com/123456789012/cs-example-queue`. Si lo deja en blanco, se utiliza el [predeterminado][7].
1. Ingrese el identificador para su ID de clave de acceso de AWS en {{< ui >}}AWS Access Key ID Key{{< /ui >}}. Si lo deja en blanco, se utiliza el [predeterminado][7].
1. Ingrese el identificador para su clave de acceso secreta de AWS en {{< ui >}}AWS Secret Access Key Key{{< /ui >}}. Si lo deja en blanco, se utiliza el [predeterminado][7].
1. Seleccione el {{< ui >}}AWS Region{{< /ui >}} de su feed de FDR, como `us-west-2`. Utilice la región de almacenamiento de la página {{< ui >}}Copy feed credentials{{< /ui >}}.

{{< img src="observability_pipelines/sources/crowdstrike_fdr_settings.png" alt="La configuración de la fuente CrowdStrike FDR con los campos de URL de cola SQS, credenciales de AWS y región, y la configuración opcional de SQS y TLS." style="width:45%;" >}}

{{% observability_pipelines/secrets_env_var_note %}}

### Configuración opcional {#optional-settings}

#### Configuración de SQS {#sqs-settings}

- {{< ui >}}Visibility timeout{{< /ui >}}: Ingrese el número de segundos que un mensaje SQS permanece oculto para otros receptores mientras el Worker procesa los archivos enumerados en el mensaje.
    - El valor mínimo es `0`. El valor máximo es `43200` (12 horas). El valor predeterminado es `600` (10 minutos) para la versión 2.27.0 del Worker y posteriores, y `300` (5 minutos) para versiones anteriores compatibles.
    - Si el Worker tarda más que el tiempo de espera en procesar los archivos de un mensaje, el mensaje se entrega de nuevo, lo que puede resultar en registros duplicados. Aumente el valor del tiempo de espera de visibilidad si su feed contiene archivos grandes.
    - Si establece esto en `0`, los mensajes serán visibles para otros receptores de inmediato, lo que puede resultar en registros duplicados.
- {{< ui >}}Number of receivers{{< /ui >}}: Ingrese el número de tareas simultáneas que sondean la cola SQS.
    - El valor mínimo es `1`. El valor predeterminado es el número de hilos del Worker.
- {{< ui >}}Messages per poll{{< /ui >}}: Ingrese el número máximo de mensajes SQS que el Worker puede recibir por sondeo.
    - El valor mínimo es `1`. El valor máximo es `10`. El valor predeterminado es `1`.

#### Configure TLS {#configure-tls}

{{% observability_pipelines/tls_settings %}}

## Valores predeterminados de Secret {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Gestión de secretos" %}}

- Identificador de URL de SQS de CrowdStrike FDR:
	- Hace referencia a la URL de la cola SQS administrada por CrowdStrike que recibe las notificaciones de FDR, como `https://sqs.us-west-2.amazonaws.com/123456789012/cs-example-queue`.
	- El identificador predeterminado es `SOURCE_CROWDSTRIKE_FDR_SQS_URL`.
- Identificador de ID de clave de acceso de AWS de CrowdStrike FDR:
	- Hace referencia al ID de clave de acceso de AWS para su feed de FDR.
	- El identificador predeterminado es `SOURCE_CROWDSTRIKE_FDR_AWS_ACCESS_KEY_ID`.
- Identificador de clave de acceso secreta de AWS de CrowdStrike FDR:
	- Hace referencia a la clave de acceso secreta de AWS para su feed de FDR.
	- El identificador predeterminado es `SOURCE_CROWDSTRIKE_FDR_AWS_SECRET_ACCESS_KEY`.
- Identificador de frase de contraseña TLS de CrowdStrike FDR (cuando TLS está habilitado):
	- El identificador predeterminado es `SOURCE_CROWDSTRIKE_FDR_KEY_PASS`.

{{% /tab %}}

{{% tab "Variables de entorno" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/crowdstrike_fdr %}}

{{% /tab %}}
{{< /tabs >}}

## Procesar registros de FDR con el paquete de CrowdStrike FDR {#process-fdr-logs-with-the-crowdstrike-fdr-pack}

Después de agregar la fuente, añada el [paquete de CrowdStrike FDR][8] para analizar sus eventos de FDR, descartar eventos de alto volumen y baja señal, y generar métricas.

## Métricas de salud {#health-metrics}

Para [métricas de componente][9] y [métricas de búfer de fuente][10] emitidas por todas las fuentes, consulte la documentación de [Pipelines Usage Metrics][11]. Para filtrar o agrupar por métricas de fuente de CrowdStrike FDR, utilice la etiqueta `component_type:crowdstrike_fdr`.

### Métricas de CrowdStrike FDR {#crowdstrike-fdr-metrics}

- Utilice la etiqueta `component_id` para filtrar o agrupar por componentes individuales.
- Use la etiqueta `component_type` para filtrar o agrupar por el tipo de fuente.

`pipelines.sqs_message_received_messages_total`
: **Descripción**: La cantidad de mensajes SQS recibidos.
: **Tipo de métrica**: conteo

`pipelines.sqs_message_processing_succeeded_total`
: **Descripción**: La cantidad de mensajes SQS procesados correctamente.
: **Tipo de métrica**: conteo

`pipelines.sqs_message_delete_succeeded_total`
: **Descripción**: La cantidad de mensajes SQS eliminados correctamente.
: **Tipo de métrica**: count

`pipelines.s3_object_processing_succeeded_duration_seconds`
: **Descripción**: Tiempo, en segundos, necesario para procesar correctamente un objeto S3.
: **Tipo de métrica**: distribución

`pipelines.s3_object_processing_failed_duration_seconds`
: **Descripción**: Tiempo, en segundos, empleado en procesar un objeto S3 sin éxito.
: **Tipo de métrica**: distribución

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/observability_pipelines/sources/amazon_s3/
[2]: https://docs.crowdstrike.com/access?ft:originId=l74bb59e
[3]: /es/observability_pipelines/configuration/set_up_pipelines/
[4]: https://app.datadoghq.com/observability-pipelines
[5]: /es/api/latest/observability-pipelines/
[6]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[7]: #secret-defaults
[8]: /es/observability_pipelines/packs/crowdstrike/
[9]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[10]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#source-buffer-metrics
[11]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
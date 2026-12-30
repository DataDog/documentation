---
description: Aprenda a enviar registros o métricas a Elasticsearch utilizando Observability
  Pipelines Worker.
disable_toc: false
products:
- icon: logs
  name: Registros
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
- icon: metrics
  name: Métricas
  url: /observability_pipelines/configuration/?tab=metrics#pipeline-types
title: Destino de Elasticsearch
---
{{< product-availability >}}

## Descripción general {#overview}

Utilice el destino de Elasticsearch de Observability Pipelines para enviar registros o métricas a Elasticsearch.

## Configuración {#setup}

<div class="alert alert-danger">Para la gestión de secretos: Solo ingrese los identificadores para la URL del punto de conexión de Elasticsearch, el nombre de usuario y la contraseña. <b>No</b> ingrese los valores reales.</div>

Configure el destino de Elasticsearch cuando [configure un pipeline][7]. Puede configurar un pipeline en la [UI][1], utilizando la [API][8] o con [Terraform][9]. Los pasos de esta sección se configuran en la interfaz de usuario.

Después de seleccionar el destino de Elasticsearch en la UI del pipeline:

1. Ingrese los identificadores para su nombre de usuario y contraseña de Elasticsearch. Si lo deja en blanco, se utiliza el [predeterminado](#secret-defaults).
1. Ingrese el identificador para la URL del punto de conexión de Elasticsearch. Si lo deja en blanco, se utiliza el [predeterminado](#secret-defaults).
1. (Opcional) Ingrese la versión de Elasticsearch.
1. En el menú desplegable {{< ui >}}Mode{{< /ui >}}, seleccione {{< ui >}}Bulk{{< /ui >}} o {{< ui >}}Data stream{{< /ui >}}.
	- {{< ui >}}Bulk{{< /ui >}} modo
		- Utiliza la [Bulk API][5] de Elasticsearch para enviar eventos por lotes directamente a un índice estándar.
		- Elija este modo cuando desee un control directo sobre la nomenclatura de índices y la gestión del ciclo de vida. Los datos se añaden al índice que especifique, y usted es responsable de manejar rollovers, eliminaciones y mapeos.
		- Para configurar el modo {{< ui >}}Bulk{{< /ui >}}:
			- (Opcional) En el campo {{< ui >}}Index{{< /ui >}}, ingrese el nombre del índice de Elasticsearch. Puede utilizar [sintaxis de plantilla][3] para enrutar dinámicamente los datos a diferentes índices según campos específicos en sus registros, por ejemplo `logs-{{service}}` or `métricas-{{service}}`.
	- {{< ui >}}Data streams{{< /ui >}} modo
		- Uses [Elasticsearch Data Streams][4] for data storage. Data streams automatically manage backing indexes and rollovers, making them ideal for time series log data.
		- Choose this mode when you want Elasticsearch to manage the index lifecycle for you. Data streams ensure smooth rollovers, Index Lifecycle Management (ILM) compatibility, and optimized handling of time-based data.
		- To configure {{< ui >}}Data streams{{< /ui >}} modo, opcionalmente especifique el nombre del flujo de datos y configure los ajustes de enrutamiento y sincronización.
			1. In the {{< ui >}}Type{{< /ui >}} campo, ingrese la categoría de los datos que se están ingiriendo, por ejemplo `logs` or `métricas`.
			1. In the {{< ui >}}Dataset{{< /ui >}} campo, especifique el formato o la fuente de datos que describe la estructura, por ejemplo `apache`.
			1. In the {{< ui >}}Namespace{{< /ui >}} campo, ingrese la agrupación para organizar sus flujos de datos, por ejemplo `production`.
			1. Enable the {{< ui >}}Auto routing{{< /ui >}} cambie para enrutar automáticamente los eventos a un flujo de datos según el contenido del evento.
			1. Enable the {{< ui >}}Sync fields{{< /ui >}} cambie para sincronizar los campos del flujo de datos con el mapeo de índices de Elasticsearch.
			- You can use [template syntax][3] for the {{< ui >}}Type{{< /ui >}}, {{< ui >}}Dataset{{< /ui >}} y {{< ui >}}Namespace{{< /ui >}} campos para construir dinámicamente el nombre del flujo de datos según campos específicos en sus registros o métricas.
			- In the UI, there is a preview of the data stream name you configured. If the fields are left blank, the default data stream name used is `logs-generic-default` for logs and `métricas-generic-default` for metrics. With the above example inputs, the data stream name that the Worker writes to is:
				- `logs-apache-production` for logs
				- `métricas-apache-production` para métricas

{{% observability_pipelines/secrets_env_var_note %}}

#### Configuración opcional {#optional-settings}

##### Habilite TLS {#enable-tls}

Cambie el interruptor a {{< ui >}}Enable TLS{{< /ui >}}.
- Si está utilizando la gestión de secretos, ingrese el identificador para la contraseña de la clave. Consulte [Valores predeterminados de secretos](#secret-defaults) para conocer el valor predeterminado que se utiliza si el campo se deja en blanco.
- Se requieren los siguientes archivos de certificado y clave para TLS:
  - `Server Certificate Path`: La ruta al archivo de certificado que ha sido firmado por su archivo raíz de Autoridad de Certificación (CA) en formato DER, PEM o CRT (X.509).
  - `CA Certificate Path`: La ruta al archivo de certificado que es su archivo raíz de Autoridad de Certificación (CA) en formato DER, PEM o CERT (X.509).
  - `Private Key Path`: La ruta al archivo de clave privada `.key` que pertenece a su ruta de certificado de servidor en formato DER, PEM o CERT (PKCS #8).
  - **Notas**:
    - El directorio de datos de configuración `/var/lib/observability-pipelines-worker/config/` se añade automáticamente a las rutas de archivo. Consulte [Advanced Worker Configurations][6] para obtener más información.
    - El archivo debe ser legible por el grupo y el usuario `observability-pipelines-worker`.

##### Compresión {#compression}

Es posible que desee utilizar la compresión si envía un gran volumen de eventos a sus clústeres de Elasticsearch.

Cambie el interruptor para habilitar {{< ui >}}Compression{{< /ui >}}. Seleccione un algoritmo de compresión (`gzip`, `snappy`, `zlib`, `zstd`) en el menú desplegable. El valor predeterminado es sin compresión.

##### Almacenamiento en búfer {#buffering}

{{% observability_pipelines/destination_buffer %}}

##### Opciones avanzadas {#advanced-options}

1. En el campo {{< ui >}}ID Key{{< /ui >}}, ingrese el nombre del campo utilizado como ID de documento en Elasticsearch.
1. En el campo {{< ui >}}Pipeline{{< /ui >}}, ingrese el nombre de una canalización de ingesta de Elasticsearch para aplicar a los eventos antes de la indexación.
1. Habilite el interruptor {{< ui >}}Retry partial failures{{< /ui >}} para reintentar una solicitud masiva fallida cuando algunos eventos en un lote fallan mientras otros tienen éxito.

## Valores predeterminados de Secret {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Gestión de secretos" %}}

- Identificador de URL del punto de conexión de Elasticsearch:
	- El identificador predeterminado es `DESTINATION_ELASTICSEARCH_ENDPOINT_URL`.
- Identificador de nombre de usuario de autenticación de Elasticsearch:
	- El identificador predeterminado es `DESTINATION_ELASTICSEARCH_USERNAME`.
- Identificador de contraseña de autenticación de Elasticsearch:
	- El identificador predeterminado es `DESTINATION_ELASTICSEARCH_PASSWORD`.

{{% /tab %}}

{{% tab "Variables de entorno" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/elasticsearch %}}

{{% /tab %}}
{{< /tabs >}}

## Cómo funciona el destino {#how-the-destination-works}

### Procesamiento por lotes de eventos {#event-batching}

Un lote de eventos se vacía cuando se cumple uno de estos parámetros. Consulte [Agrupamiento de eventos de destino][2] para obtener más información.

| Máximo de eventos | Tamaño máximo (MB) | Tiempo de espera (segundos)   |
|----------------|-------------------|---------------------|
| Ninguno           | 10                | 1                   |

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /es/observability_pipelines/destinations/#event-batching
[3]: /es/observability_pipelines/destinations/#template-syntax
[4]: https://www.elastic.co/docs/reference/fleet/data-streams
[5]: https://www.elastic.co/docs/api/doc/elasticsearch/operation/operation-bulk
[6]: /es/configuration/install_the_worker/advanced_worker_configurations/
[7]: /es/observability_pipelines/configuration/set_up_pipelines/
[8]: /es/api/latest/observability-pipelines/
[9]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
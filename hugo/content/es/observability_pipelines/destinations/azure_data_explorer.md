---
description: Aprenda a enviar registros a Azure Data Explorer utilizando Observability
  Pipelines Worker.
disable_toc: false
further_reading:
- link: /observability_pipelines/
  tag: Documentación
  text: Observability Pipelines
- link: https://www.datadoghq.com/blog/adx-observability-pipelines/
  tag: Blog
  text: Envíe registros listos para consulta a Azure Data Explorer con Datadog Observability
    Pipelines
products:
- icon: logs
  name: Registros
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Destino de Azure Data Explorer
---
{{< product-availability >}}

## Descripción general {#overview}

Utilice el destino de Azure Data Explorer de Observability Pipelines para enviar registros a [Azure Data Explorer][1] (ADX). El destino envía registros a su clúster de ADX utilizando ingesta por streaming o en cola. Consulte la sección [Modos de ingesta](#ingestion-modes) para obtener más información.

## Requisitos previos {#prerequisites}

Antes de configurar el destino de Azure Data Explorer, debe tener:

- Un clúster de ADX. Consulte [Crear un clúster][2] para obtener más información.
- Una base de datos de ADX y las tablas a las que desea enviar registros. Consulte [Crear una base de datos][3] y [Crear una tabla en Azure Data Explorer][4] para obtener más información.
- Si utiliza el modo de ingesta por streaming, debe tener:
    - Ingesta por streaming habilitada en su clúster. Consulte [Configurar la ingesta por streaming en su clúster de Azure Data Explorer][5] para obtener más información.
    - Una política de ingesta por streaming habilitada en las tablas o la base de datos de destino. Por ejemplo, ejecute el siguiente comando para habilitar la ingesta por streaming en una tabla:
        ```bash
        .alter table ['<TABLE_NAME>'] policy streamingingestion enable
        ```
        See [Streaming ingestion policy][6] for more information.
- (Opcional) Un mapeo de ingesta en la tabla de destino, si desea mapear campos de registro a columnas de tabla. Consulte [Asignaciones de ingesta][7] para obtener más información.
- Una identidad de Azure que el Worker utiliza para autenticarse en ADX. La identidad debe tener permisos de ingestión, como el rol [Database Ingestor][8], en cada base de datos a la que el Worker envíe registros.

## Configuración {#setup}

<div class="alert alert-danger">Ingrese únicamente los identificadores para el punto de conexión de ingesta de Azure Data Explorer y, si corresponde, el secreto de cliente de autenticación de Azure y la contraseña del certificado. <b>No</b> ingrese los valores reales.</div>

Configure el destino de Azure Data Explorer cuando [configure una canalización][9]. Puede configurar una canalización en el [UI][10], usando la [API][11] o con [Terraform][12]. Los pasos de esta sección se configuran en la interfaz de usuario.

Después de seleccionar el destino de Azure Data Explorer en la pipeline UI:

1. En el menú desplegable **Ingestion Mode**, seleccione una de las siguientes opciones:
    - **Streaming** (predeterminado): Utilice la ingesta por streaming cuando necesite una latencia baja entre la ingesta y la consulta. Consulte la sección [Ingesta por streaming](#streaming-ingestion) para obtener más información.
    - **Queued**: Utilice la ingesta en cola si el flujo de datos hacia cada tabla es superior a 4 GB por hora. Consulte la sección [Ingesta en cola](#queued-ingestion) para obtener más información.
1. Ingrese el identificador del punto de conexión de ingesta de Azure Data Explorer. Si deja el campo de identificador en blanco, se utiliza el [predeterminado](#secret-defaults). El punto de conexión al que hace referencia el identificador depende del modo de ingesta que haya seleccionado:
    - **Streaming**: El URI del clúster que se muestra en el portal de Azure, como `https://<CLUSTER>.<REGION>.kusto.windows.net`.
    - **Queued**: El URI de ingesta de datos que se muestra en el portal de Azure, como `https://ingest-<CLUSTER>.<REGION>.kusto.windows.net`.
1. En el campo **Database**, ingrese el nombre de la base de datos de ADX, como `logs_db`.
1. En el campo **Table**, ingrese el nombre de la tabla de ADX a la que desea enviar los registros, como `application_logs`. Este campo admite [sintaxis de plantilla][13], como `{{ adx.table }}`, por lo que puede enrutar registros a diferentes tablas según un campo de registro.
    - **Nota**: La tabla resuelta ya debe existir en su clúster. Si la tabla no existe o si la plantilla se resuelve en un valor vacío o nulo, el Worker descarta el lote de registros.
1. (Opcional) En el campo **Mapping Reference**, ingrese el nombre de la asignación de ingesta que desea utilizar, como `logs_json_mapping`. Este campo admite [sintaxis de plantilla][13], como `{{ adx.mapping }}`.
    - **Notas**:
        - La asignación resuelta ya debe existir en su clúster.
        - Si el campo se deja en blanco o la plantilla no se resuelve en un valor, el Worker envía los registros sin una referencia de asignación. ADX entonces ingiere los registros tal cual.
        - Consulte [Asignación con ingestionMappingReference][14] para obtener más información.
1. En el menú desplegable **Azure Authentication**, seleccione el método de autenticación que utilizará el Worker.
1. Ingrese las credenciales para el método de autenticación que seleccionó. Consulte la sección [Autenticación de Azure](#azure-authentication) para conocer los campos que requiere cada método.

{{% observability_pipelines/secrets_env_var_note %}}

{{< img src="observability_pipelines/destinations/azure_data_explorer_settings.png" alt="El destino de Azure Data Explorer con valores de ejemplo y el método de autenticación Workload identity." style="width:50%;" >}}

### Autenticación de Azure {#azure-authentication}

Los campos de credenciales que complete dependen del método de autenticación que seleccione en el menú desplegable **Azure Authentication**.

{{< img src="observability_pipelines/destinations/azure_data_explorer_client_secret.png" alt="Los ajustes de autenticación de Azure resaltados, con Client secret seleccionado." style="width:50%;" >}}

{{% collapse-content title="CLI de Azure" level="h4" expanded=false id="azure-cli" %}}

El método de autenticación de Azure CLI utiliza las credenciales de la cuenta que inició sesión en [Azure CLI][17] en el servidor donde se ejecuta el Worker. No se requieren campos adicionales para configurar la autenticación de Azure para el destino de Azure Data Explorer.

{{% /collapse-content %}}

{{% collapse-content title="Certificado de cliente" level="h4" expanded=false id="client-certificate" %}}

El método de autenticación de certificado de cliente utiliza un ID de cliente y un certificado de una [aplicación de Microsoft Entra (entidad de servicio)][18]. Configure los siguientes campos:

- **Client ID**: Ingrese el ID de cliente de su aplicación de Microsoft Entra.
- **Tenant ID**: Ingrese su ID de inquilino de Microsoft Entra.
- **Certificate Path**: Ingrese la ruta al archivo de certificado PKCS12 (`.pfx`) que contiene la clave privada RSA, como `path/to/certificate.pfx`.
- (Opcional) **Certificate Password**: Si el certificado está protegido con contraseña, ingrese el identificador que hace referencia a la contraseña del certificado. **No** ingrese el valor real. Si deja el campo en blanco, se utiliza el valor [predeterminado](#secret-defaults).

{{% /collapse-content %}}

{{% collapse-content title="Secreto de cliente" level="h4" expanded=false id="client-secret" %}}

El método de autenticación de secreto de cliente utiliza un ID de cliente y un secreto de cliente de una [aplicación de Microsoft Entra (entidad de servicio)][18]. Configure los siguientes campos:

- **Client ID**: Ingrese el ID de cliente de su aplicación de Microsoft Entra.
- **Tenant ID**: Ingrese su ID de inquilino de Microsoft Entra.
- **Client Secret**: Ingrese el identificador que hace referencia al secreto de cliente de su aplicación de Microsoft Entra. **No** ingrese el valor real. Si deja el campo en blanco, se utiliza el valor [predeterminado](#secret-defaults).

{{% /collapse-content %}}

{{% collapse-content title="Identidad administrada" level="h4" expanded=false id="managed-identity" %}}

El método de autenticación de identidad administrada utiliza una [identidad administrada de Azure][19] asignada al recurso donde se ejecuta el Worker. Configure los siguientes campos:

- (Opcional) **User-Assigned Managed Identity ID**: Ingrese el ID de la identidad administrada asignada por el usuario que desea utilizar. Si se deja en blanco, se utiliza la identidad administrada asignada por el sistema.
- (Opcional) **User-Assigned Managed Identity ID Type**: Seleccione el tipo de ID que ingresó para la identidad administrada asignada por el usuario: **Client ID**, **Object ID** o **Resource ID**. La opción predeterminada es **Client ID**.

{{% /collapse-content %}}

{{% collapse-content title="Identidad administrada (afirmación de cliente)" level="h4" expanded=false id="managed-identity-client-assertion" %}}

El método de autenticación de identidad administrada (afirmación de cliente) utiliza una identidad administrada para obtener una afirmación de cliente. La afirmación de cliente se intercambia por un token de acceso para la aplicación de destino. Configure los siguientes campos:

- **Client Assertion Client ID**: Ingrese el ID de cliente de la aplicación de destino.
- **Client Assertion Tenant ID**: Ingrese el ID de inquilino de la aplicación de destino.
- (Opcional) **User-Assigned Managed Identity ID**: Ingrese el ID de la identidad administrada asignada por el usuario que desea utilizar. Si se deja en blanco, se utiliza la identidad administrada asignada por el sistema.
- (Opcional) **User-Assigned Managed Identity ID Type**: Seleccione el tipo de ID que ingresó para la identidad administrada asignada por el usuario: **Client ID**, **Object ID** o **Resource ID**. El valor predeterminado es **Client ID**.

{{% /collapse-content %}}

{{% collapse-content title="Identidad de carga de trabajo" level="h4" expanded=false id="workload-identity" %}}

El método de autenticación de identidad de carga de trabajo utiliza un token federado de [Microsoft Entra Workload ID][20], como un token de cuenta de servicio de Kubernetes, para autenticarse. Configure los siguientes campos:

- (Opcional) **Client ID**: Ingrese el ID de cliente de su aplicación de Microsoft Entra o identidad administrada. Si se deja en blanco, se utiliza la variable de entorno `AZURE_CLIENT_ID`.
- (Opcional) **Tenant ID**: Ingrese su ID de inquilino de Microsoft Entra. Si se deja en blanco, se utiliza la variable de entorno `AZURE_TENANT_ID`.
- (Opcional) **Token File Path**: Ingrese la ruta al archivo que contiene el token de cuenta de servicio de Kubernetes, como `/var/run/secrets/azure/tokens/azure-identity-token`. Si se deja en blanco, se utiliza la variable de entorno `AZURE_FEDERATED_TOKEN_FILE`.

{{% /collapse-content %}}

### Configuración opcional {#optional-settings}

#### Contexto del token {#token-scope}

En el campo **Token Scope**, ingrese el contexto utilizado para solicitar tokens de acceso para ADX. El valor predeterminado es `https://kusto.kusto.windows.net/.default`. Utilice un contexto diferente solo si su clúster se encuentra en una nube soberana o nacional, como Azure Government o Azure China.

#### Compression {#compression}

Active **Enable Compression** para comprimir las solicitudes con gzip. Opcionalmente, seleccione el nivel de compresión. Si se deja sin configurar, el valor predeterminado es 3.

#### Procesamiento por lotes {#batching}

Puede configurar cómo el Worker procesa los registros por lotes antes de enviarlos a ADX. Los valores predeterminados y los límites dependen del modo de ingesta.

1. En el campo **Batch Max Bytes**, ingrese el tamaño máximo de lote en bytes.
    - **Streaming**:
        - El valor predeterminado es 2 MB. El máximo es 4 MB, que es el límite de tamaño de los datos de ingesta en streaming de ADX. Consulte [Consideraciones de rendimiento y funcionamiento][15] para obtener más información.
        - **Nota**: Los datos creados por las [políticas de actualización][16] se incluyen en el límite de tamaño de datos de ingesta. Datadog recomienda mantener el tamaño de lote predeterminado de 2 MB para dejar espacio para estos datos adicionales.
    - **Queued**: El valor predeterminado es 100 MB. El máximo es 1 GB.
1. En el campo **Batch Max Events**, ingrese la cantidad máxima de registros en un lote. Consulte la sección [Procesamiento de eventos por lotes](#event-batching) para conocer los valores predeterminados.
1. En el campo **Batch Timeout**, ingrese la cantidad máxima de segundos antes de que se vacíe un lote. Consulte la sección [Procesamiento de eventos por lotes](#event-batching) para conocer los valores predeterminados.

#### Almacenamiento en búfer {#buffering}

{{% observability_pipelines/destination_buffer %}}

## Valores predeterminados de Secret {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Gestión de secretos" %}}

- Identificador del punto de conexión de ingesta de Azure Data Explorer:
    - Hace referencia al punto de conexión de ADX para el modo de ingesta que seleccionó:
        - Streaming: El URI del clúster, como `https://<CLUSTER>.<REGION>.kusto.windows.net`.
        - Queued: El URI de ingesta de datos, como `https://ingest-<CLUSTER>.<REGION>.kusto.windows.net`.
    - El identificador predeterminado es `DESTINATION_AZURE_DATA_EXPLORER_INGESTION_ENDPOINT`.
- Identificador de contraseña del certificado de cliente de Azure para el método de autenticación [certificado de cliente](#client-certificate):
    - Hace referencia a la contraseña del archivo de certificado PKCS12 si el certificado está protegido por contraseña.
    - El identificador predeterminado es `DESTINATION_AZURE_DATA_EXPLORER_CERTIFICATE_PASSWORD`.
- Identificador de secreto de cliente de Azure para el método de autenticación [secreto de cliente](#client-secret):
    - Hace referencia al secreto de cliente de su aplicación de Microsoft Entra.
    - El identificador predeterminado es `DESTINATION_AZURE_DATA_EXPLORER_CLIENT_SECRET`.

{{% /tab %}}

{{% tab "Variables de entorno" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/azure_data_explorer %}}

{{% /tab %}}
{{< /tabs >}}

## Solución de problemas {#troubleshooting}

### Solicitudes descartadas con un error de solicitud no válida {#requests-dropped-with-a-bad-request-error}

Si el Worker registra errores similares a los siguientes, ADX rechazó la solicitud con una respuesta `400 Bad Request`:

```
Not retriable; dropping the request. reason="Default retry strategy: Bad Request"
```

```
Internal log [Service call failed. No retries or retries exhausted.] has been suppressed 63 times.
```

El Worker no reintenta las respuestas `400`, por lo que el lote se descarta. Este error ocurre normalmente cuando la tabla en el campo **Table** no existe en su base de datos ADX. Si utiliza sintaxis de plantilla, el error ocurre cuando la tabla a la que se resuelve la plantilla no existe. Para resolver este problema:

- Verifique que el nombre de la tabla esté escrito correctamente y que la tabla exista en la base de datos especificada en el campo **Database**.
- Si utiliza sintaxis de plantilla, verifique que los valores en sus registros se resuelvan en tablas que existan en la base de datos.

### Error al renderizar la plantilla {#failed-to-render-template}

Si el Worker registra un error similar al siguiente, el Worker no pudo resolver la sintaxis de plantilla en el campo **Table**:

```
Failed to render template for "table". error=Missing fields on event: ["adx.table"] error_type="template_failed" stage="processing"
```

Este error ocurre cuando un registro no tiene el campo al que se hace referencia en la plantilla. El Worker descarta los registros cuya sintaxis de plantilla de tabla no se puede resolver. Para resolver este problema, asegúrese de que todos los registros enviados al destino contengan el campo al que se hace referencia en la plantilla. Consulte [Sintaxis de plantilla][13] para obtener más información.

### Limitación de solicitudes al enviar registros a muchas tablas {#throttling-when-sending-logs-to-many-tables}

Si el Worker registra una gran cantidad de advertencias similares a las siguientes, ADX está limitando las solicitudes del Worker con respuestas `429`:

```
Retrying after response.
```

```
Internal log [Retrying after response.] has been suppressed 132 times.
```

El Worker crea un lote independiente para cada combinación de tabla resuelta y referencia de mapeo. Si sus registros se resuelven en muchas tablas y referencias de mapeo distintas, el Worker envía muchas solicitudes pequeñas al mismo tiempo a ADX. Dependiendo del tamaño de su clúster, ADX podría limitar estas solicitudes.

Mientras su clúster de ADX permanezca disponible, las solicitudes limitadas se reintentarán, por lo que es poco probable que haya pérdida de datos. Sin embargo, las altas tasas de limitación pueden causar:

- Una gran caída en el rendimiento de la canalización, que es la cantidad de registros que pasan por la canalización por segundo.
- Alta utilización del búfer. Los registros que esperan ser enviados llenan el búfer de destino y la contrapresión se propaga a la fuente. Cuando el búfer de la fuente está lleno, las fuentes basadas en inserción (push), como las fuentes HTTP Server y Datadog Agent, rechazan los nuevos registros. Las fuentes basadas en extracción (pull) dejan de extraer nuevos registros.

Si espera que su canalización envíe registros a una gran cantidad de tablas:

- [Escale su clúster de ADX][21] para manejar el volumen de solicitudes.
- Monitoree las métricas del búfer de la fuente y las [métricas del búfer de destino][22] para asegurarse de que los búferes no se llenen, lo que podría provocar que los registros sean rechazados en la fuente.

## Métricas de salud {#health-metrics}

Consulte [Métricas de búfer de destino][22] para obtener más información sobre las métricas emitidas por todos los destinos. Para filtrar o agrupar por métricas de destino de Azure Data Explorer, use la etiqueta `component_type:azure_data_explorer`.

## Cómo funciona el destino {#how-the-destination-works}

### Modos de ingesta {#ingestion-modes}

El destino de Azure Data Explorer admite dos modos de ingesta: [streaming](#streaming-ingestion) y [queued](#queued-ingestion). En ambos modos, el Worker considera que un lote se ha entregado cuando ADX acepta la solicitud, no cuando se ingieren los registros. Un lote entregado no significa que los registros se hayan ingerido correctamente o que se puedan consultar. Utilice las métricas de ADX para monitorear el estado de la ingesta. Consulte [Informes de estado de ingesta de Kusto.Ingest][23] para obtener más información.

#### Ingesta por streaming {#streaming-ingestion}

La ingesta por streaming es el modo predeterminado. Úselo cuando necesite una latencia baja entre la ingesta y la consulta. El Worker envía cada lote de registros directamente al punto de conexión del clúster de ADX. La ingesta por streaming debe estar habilitada en su clúster y en las tablas o base de datos de destino. Consulte [Configure la ingesta por streaming en su clúster de Azure Data Explorer][5] para obtener más información.

#### Ingesta en cola {#queued-ingestion}

Utilice la ingesta en cola si el flujo de datos hacia cada tabla es superior a 4 GB por hora. Para cada lote de registros, el Worker comprime el lote y lo carga en Azure Blob Storage. Luego, el Worker envía una solicitud de ingesta al punto de conexión de ingesta de datos de ADX. Consulte [Información general sobre la ingesta de datos de Azure Data Explorer][24] para obtener más información.

El Worker considera que un lote se ha entregado después de que el lote se carga en Azure Blob Storage y se envía la solicitud de ingesta. Los registros enviados con ingesta en cola pueden tardar unos 5 minutos en estar disponibles para consultas.

### Procesamiento por lotes de eventos {#event-batching}

Un lote de registros se vacía cuando se cumple uno de estos parámetros. El procesamiento por lotes también es configurable para este destino. Consulte [Agrupación de eventos de los destinos][25] para obtener más información.

| Modo de ingesta | Máximo de eventos | Tamaño máximo (MB) | Tiempo de espera (segundos) |
|----------------|----------------|-------------------|-------------------|
| En streaming      | 1000          | 2                 | 1                 |
| En cola         | Sin límite           | 100               | 10                |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://learn.microsoft.com/en-us/azure/data-explorer/data-explorer-overview
[2]: https://learn.microsoft.com/en-us/azure/data-explorer/create-cluster-and-database#create-a-cluster
[3]: https://learn.microsoft.com/en-us/azure/data-explorer/create-cluster-and-database#create-a-database
[4]: https://learn.microsoft.com/en-us/azure/data-explorer/create-table-wizard
[5]: https://learn.microsoft.com/en-us/azure/data-explorer/ingest-data-streaming
[6]: https://learn.microsoft.com/en-us/kusto/management/streaming-ingestion-policy?view=azure-data-explorer
[7]: https://learn.microsoft.com/en-us/kusto/management/mappings?view=azure-data-explorer
[8]: https://learn.microsoft.com/en-us/kusto/access-control/role-based-access-control?view=azure-data-explorer
[9]: /es/observability_pipelines/configuration/set_up_pipelines/
[10]: https://app.datadoghq.com/observability-pipelines
[11]: /es/api/latest/observability-pipelines/
[12]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[13]: /es/observability_pipelines/destinations/#template-syntax
[14]: https://learn.microsoft.com/en-us/kusto/management/mappings?view=azure-data-explorer#mapping-with-ingestionmappingreference
[15]: https://learn.microsoft.com/en-us/azure/data-explorer/ingest-data-streaming?tabs=azure-portal%2Ccsharp#performance-and-operational-considerations
[16]: https://learn.microsoft.com/en-us/kusto/management/update-policy?view=azure-data-explorer
[17]: https://learn.microsoft.com/en-us/cli/azure/authenticate-azure-cli
[18]: https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals
[19]: https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview
[20]: https://learn.microsoft.com/en-us/entra/workload-id/workload-identities-overview
[21]: https://learn.microsoft.com/en-us/azure/data-explorer/manage-cluster-horizontal-scaling
[22]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/?tab=destinations#component-metrics
[23]: https://learn.microsoft.com/en-us/kusto/api/netfx/kusto-ingest-client-status?view=azure-data-explorer
[24]: https://learn.microsoft.com/en-us/azure/data-explorer/ingest-data-overview
[25]: /es/observability_pipelines/destinations/#event-batching
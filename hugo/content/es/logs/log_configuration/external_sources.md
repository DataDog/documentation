---
description: Conecte tablas de su propia plataforma de datos para buscarlas con Federated
  Logs.
further_reading:
- link: /logs/explorer/federated_logs/
  tag: Documentación
  text: Busque fuentes externas con Federated Logs
- link: /observability_pipelines/destinations/databricks/
  tag: Documentación
  text: Envíe registros a Databricks con Observability Pipelines
- link: /integrations/clickhouse-open-source/
  tag: Documentación
  text: Integración de ClickHouse Open Source
title: Fuentes externas
---
{{< callout url="https://www.datadoghq.com/product-preview/federated-search/" btn_hidden="false" header="¡Únase a la vista previa!" >}}
Federated Logs está en vista previa. Utilice este formulario para enviar su solicitud hoy mismo.
{{< /callout >}}

## Descripción general {#overview}

Una fuente externa es una tabla que contiene registros en su propia plataforma de datos, como Databricks o ClickHouse. Después de conectarla, puede buscarla desde Log Explorer con [Federated Logs][1], sin ingerir los registros en Datadog.

## Requisitos previos {#prerequisites}

- Acceso a la vista previa de Federated Logs. Para solicitar acceso, complete el [formulario de vista previa][2].
- El permiso Logs Federated Query Write (`logs_federated_query_write`), que le permite conectar, editar y eliminar fuentes. Para obtener más información, consulte [Role Based Access Control][3].

## Configure su fuente {#set-up-your-source}

{{< tabs >}}
{{% tab "Databricks" %}}

### Requisitos previos de Databricks {#databricks-prerequisites}

- Una cuenta de [integración de Databricks][1] configurada en Datadog. Tome nota del ID de aplicación (cliente) de la entidad de servicio utilizada por la integración.
- Una tabla de Databricks, registrada en Unity Catalog, que contiene sus registros. Puede cargar registros en la tabla con cualquier herramienta, como el [destino de Databricks de Observability Pipelines][2].

### Otorgue acceso a la entidad de servicio {#grant-access-to-the-service-principal}

Datadog ejecuta consultas con la API de ejecución de sentencias SQL de Databricks, utilizando la entidad de servicio de su integración de Databricks. Use el ID de aplicación (cliente) de la entidad de servicio, no su nombre para mostrar, para `<application_id>`.

1. En la configuración de su área de trabajo de Databricks, abra la entidad de servicio, vaya a la pestaña {{< ui >}}Configurations{{< /ui >}} y seleccione {{< ui >}}Databricks SQL access{{< /ui >}}. Las nuevas entidades de servicio no heredan este derecho del grupo `users`. Para obtener más información, consulte [Administrar derechos][3] en la documentación de Databricks.
2. Otorgue a la entidad de servicio el permiso `CAN USE` en el SQL warehouse configurado en su integración de Databricks. Datadog ejecuta consultas en este warehouse. `CAN MANAGE` no es necesario.
3. Otorgue acceso de lectura a la tabla. En Databricks, abra {{< ui >}}SQL Editor{{< /ui >}} y ejecute los siguientes comandos:

   ```sql
   GRANT USE CATALOG ON CATALOG <catalog_name> TO `<application_id>`;
   GRANT USE SCHEMA ON SCHEMA <catalog_name>.<schema_name> TO `<application_id>`;
   GRANT SELECT ON TABLE <catalog_name>.<schema_name>.<table_name> TO `<application_id>`;
   ```

La página {{< ui >}}External Sources{{< /ui >}} enumera solo los catálogos, esquemas y tablas a los que tiene acceso la entidad de servicio. Las consultas consumen cómputo en su SQL warehouse.

### Tipos de columna admitidos {#supported-column-types}

| Campo de Datadog | Tipos de columna admitidos |
|---|---|
| Marca de tiempo | `timestamp`, o `string` en formato ISO 8601 |
| Identificador único (`_id`) | `string` |
| Estado | `string` |
| Mensaje, Servidor, Servicio, Fuente | `string` |
| Etiquetas | `array<string>`, con cada elemento en formato `key:value` |

No se admiten marcas de tiempo numéricas, como los valores epoch.

### Campos de fuente {#source-fields}

Cuando [conecte la fuente](#connect-a-source), seleccione {{< ui >}}Databricks{{< /ui >}} como el tipo de fuente y su cuenta de integración. Luego, seleccione el catálogo, el esquema y la tabla que contiene sus registros.

[1]: /es/integrations/databricks/
[2]: /es/observability_pipelines/destinations/databricks/
[3]: https://docs.databricks.com/aws/en/security/auth/entitlements
{{% /tab %}}
{{% tab "ClickHouse" %}}

### Requisitos previos de ClickHouse {#clickhouse-prerequisites}

- Una cuenta de la [integración de ClickHouse Open Source][1] configurada en Datadog, con {{< ui >}}Allow Federated Logs to query this cluster{{< /ui >}} habilitado. La integración funciona con clústeres de ClickHouse autogestionados y con servicios de ClickHouse Cloud.
- Una tabla de ClickHouse que contenga sus registros.

### Permita que Datadog acceda a su clúster {#allow-datadog-to-reach-your-cluster}

Datadog se conecta a la interfaz HTTPS de su clúster de ClickHouse, en la URL configurada en la cuenta de integración.

- La URL debe usar HTTPS y el servidor de la URL debe resolverse a una dirección IP pública. Datadog no se conecta a direcciones privadas o internas.
- Si su clúster solo acepta conexiones de direcciones IP conocidas, como a través de un firewall o una lista de acceso de IP de ClickHouse Cloud, permita los rangos de IP enumerados en `webhooks` en los [rangos de IP de Datadog][2] para su sitio de Datadog. Datadog envía consultas de Federated Logs desde estos rangos.

### Cree un usuario de ClickHouse {#create-a-clickhouse-user}

Datadog ejecuta consultas como el usuario configurado en la cuenta de integración. Datadog puede leer cada fila a la que este usuario tenga acceso, así que otórguele acceso de solo lectura a las tablas que desee buscar.

El usuario también debe aceptar dos configuraciones que Datadog envía con cada consulta:

- `max_execution_time`, que Datadog establece en 65 segundos. Si el usuario tiene un máximo para esta configuración, debe ser de al menos 65.
- `cancel_http_readonly_queries_on_client_close`, que detiene una consulta en ClickHouse cuando Datadog deja de esperar por ella.

Por ejemplo, los siguientes comandos crean un usuario de solo lectura que acepta ambas configuraciones y le otorgan acceso de lectura a una tabla:

```sql
CREATE USER datadog_federated_logs IDENTIFIED WITH sha256_password BY '<password>'
  SETTINGS readonly = 1,
    max_execution_time = 60 MAX 120 CHANGEABLE_IN_READONLY,
    cancel_http_readonly_queries_on_client_close CHANGEABLE_IN_READONLY;
GRANT SELECT ON <database_name>.<table_name> TO datadog_federated_logs;
```

Con `readonly = 1`, un usuario no puede cambiar ninguna configuración a menos que la configuración esté marcada como `CHANGEABLE_IN_READONLY`. Si ClickHouse rechaza cualquiera de las configuraciones para este usuario, las consultas fallan con el código de error de ClickHouse 164 (`READONLY`) o 452 (`SETTING_CONSTRAINT_VIOLATION`).

La página {{< ui >}}External Sources{{< /ui >}} enumera solo las bases de datos y tablas a las que el usuario tiene acceso. Las consultas consumen recursos en su clúster de ClickHouse.

### Tipos de columna admitidos {#supported-column-types-1}

| Campo de Datadog | Tipos de columna admitidos |
|---|---|
| Marca de tiempo | `DateTime`, `DateTime64` |
| Identificador único (`_id`) | `String`, `FixedString(N)`, `Enum8`, `Enum16` |
| Estado | `String`, `FixedString(N)`, `Enum8`, `Enum16` |
| Mensaje, Servidor, Servicio, Fuente | `String`, `FixedString(N)`, `Enum8`, `Enum16` |
| Etiquetas | `Array(String)`, con cada elemento en formato `key:value` |

También se admiten las versiones `Nullable(...)` y `LowCardinality(...)` de estos tipos. No se admiten las marcas de tiempo almacenadas como cadenas o números ni las columnas `Map`, `JSON` y `Tuple`.

### Campos de fuente {#source-fields-1}

Cuando [conecte la fuente](#connect-a-source), seleccione {{< ui >}}ClickHouse{{< /ui >}} como tipo de fuente y su cuenta de integración. Luego, seleccione la base de datos y la tabla que contiene sus registros.

[1]: /es/integrations/clickhouse-open-source/
[2]: /es/api/latest/ip-ranges/
{{% /tab %}}
{{< /tabs >}}

## Asignación de esquema {#schema-mapping}

Cuando conecta una fuente, asigna cada campo de Datadog a una columna de su tabla. Datadog lee cada fila de la tabla como un registro.

| Campo de Datadog | Obligatorio |
|---|---|
| Marca de tiempo | Sí |
| Identificador único (`_id`) | Sí |
| Estado | Sí |
| Mensaje, Servidor, Servicio, Fuente | No |
| Etiquetas | No |

Solo se enumeran las columnas con un tipo compatible para cada campo. Para conocer los tipos de columna admitidos, consulte la pestaña de su fuente en la sección [Configure su fuente](#set-up-your-source).

## Conectar una fuente {#connect-a-source}

1. Vaya a [{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > {{< ui >}}External Sources{{< /ui >}}][4] y haga clic en {{< ui >}}Connect Source{{< /ui >}}.
2. En la pestaña {{< ui >}}Source{{< /ui >}}, seleccione el tipo de fuente y la tabla que contiene sus registros. Los campos dependen de la fuente. Haga clic en {{< ui >}}Next{{< /ui >}}.
3. En la pestaña {{< ui >}}Schema Mapping{{< /ui >}}, seleccione la columna de la cual leer cada campo de Datadog. Consulte la sección [Asignación de esquema](#schema-mapping).
4. Haga clic en {{< ui >}}Save{{< /ui >}}.

Puede conectar varias tablas, cada una con su propia asignación de esquema. Después de guardar una fuente, solo puede editar su asignación de esquema. Para cambiar la cuenta de integración o la tabla, elimine la fuente y conéctela de nuevo.

Para buscar en una fuente externa, consulte [Federated Logs][1].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/logs/explorer/federated_logs/
[2]: https://www.datadoghq.com/product-preview/federated-search/
[3]: /es/account_management/rbac/
[4]: https://app.datadoghq.com/logs/external-sources
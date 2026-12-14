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
title: Fuentes externas
---
{{< callout url="https://www.datadoghq.com/product-preview/federated-search/" btn_hidden="false" header="¡Únase a la vista previa!" >}}
Federated Logs está en versión preliminar. Utilice este formulario para enviar su solicitud hoy mismo.
{{< /callout >}}

## Descripción general {#overview}

Una fuente externa es una tabla que contiene registros en su propia plataforma de datos, como Databricks. Después de conectarla, puede buscarla desde Log Explorer con [Federated Logs][1], sin ingerir los registros en Datadog.

## Requisitos previos {#prerequisites}

- Acceso a la versión preliminar de Federated Logs. Para solicitar acceso, complete el [formulario de versión preliminar][2].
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

La página {{< ui >}}External Sources{{< /ui >}} solo enumera los catálogos, esquemas y tablas a los que tiene acceso la entidad de servicio. Las consultas consumen cómputo en su SQL warehouse.

### Tipos de columna admitidos {#supported-column-types}

| Campo de Datadog | Tipos de columna admitidos |
|---|---|
| Marca de tiempo | `timestamp`, o `string` en formato ISO 8601 |
| Identificador único (`_id`) | `string` |
| Estado | `string` |
| Mensaje, Servidor, Servicio, Fuente | `string` |
| Etiquetas | `array<string>`, con cada elemento en formato `key:value` |

No se admiten marcas de tiempo numéricas, como los valores epoch.

### Campos de la fuente {#source-fields}

Cuando [conecte la fuente](#connect-a-source), seleccione {{< ui >}}Databricks{{< /ui >}} como tipo de fuente y su cuenta de integración. Luego, seleccione el catálogo, el esquema y la tabla que contiene sus registros.

[1]: /es/integrations/databricks/
[2]: /es/observability_pipelines/destinations/databricks/
[3]: https://docs.databricks.com/aws/en/security/auth/entitlements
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
---
description: Conecte ClickHouse Cloud a Datadog Data Observability para catalogar
  sus tablas, realizar un seguimiento del recuento de filas y la frescura, y ejecutar
  monitores de calidad de datos.
further_reading:
- link: /data_observability/
  tag: Documentación
  text: Descripción general de Data Observability
- link: /monitors/types/data_observability/
  tag: Documentación
  text: Monitores de Data Observability
title: ClickHouse Cloud
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
Data Observability para ClickHouse Cloud se encuentra en versión preliminar. Comuníquese con su representante de Datadog para habilitarlo en su organización.
{{< /callout >}}

## Descripción general {#overview}

La integración de ClickHouse Cloud para Data Observability conecta su servicio [ClickHouse Cloud][1] a Datadog Data Observability. Usted proporciona el punto de conexión del servicio y las credenciales para un usuario de solo lectura. Datadog lee los metadatos de las tablas del sistema de su servicio. Utiliza estos metadatos para crear un catálogo de sus bases de datos, tablas y columnas, y para realizar un seguimiento del recuento de filas, el tamaño y la frescura de cada tabla. Luego, puede crear monitores de calidad de datos en sus tablas de ClickHouse.

Esta página cubre solo los servicios de ClickHouse Cloud.

**Nota**: Esta integración es diferente de la integración de [ClickHouse Cloud][2] creada por ClickHouse, la cual envía métricas del servicio de ClickHouse Cloud a Datadog. La integración de ClickHouse Cloud para Data Observability cubre el catálogo, las métricas de calidad de datos y los monitores de calidad de datos. Puede utilizar ambas integraciones al mismo tiempo.

## Requisitos previos {#prerequisites}

Antes de comenzar, asegúrese de tener:

- Un servicio de ClickHouse Cloud con un punto de conexión HTTPS. Ejemplo: `https://<service>.<region>.<cloud_provider>.clickhouse.cloud:8443`
- Acceso de administrador a su servicio de ClickHouse Cloud para crear un rol y un usuario.
- Acceso a la versión preliminar habilitado para su organización por un representante de Datadog.

## Permitir direcciones IP de Datadog {#allow-datadog-ip-addresses}

Agregue las direcciones IP de Datadog a la IP Access List de su servicio en ClickHouse Cloud. Utilice las direcciones en la sección `webhooks` de la página [IP Ranges][3]. Sin estas direcciones, Datadog no puede conectarse a su servicio.

<div class="alert alert-warning">Los rangos de IP son diferentes para cada sitio de Datadog. En la {{< region-param key="ip_ranges_url" link="true" text="IP Ranges" >}} página, utilice el selector de sitio en la parte superior derecha para confirmar que está obteniendo las direcciones IP de la URL del punto de conexión correspondiente al sitio correcto.</div>

## Cree un usuario de Datadog en ClickHouse Cloud {#create-a-datadog-user-in-clickhouse-cloud}

Como administrador, ejecute el siguiente SQL. Crea un rol con acceso de lectura a las tablas del sistema que contienen metadatos de esquema y frescura, otorga al rol acceso a los datos que desea monitorear y crea un usuario con ese rol:

```sql
CREATE ROLE OR REPLACE DD_MONITOR;

GRANT SELECT ON system.databases TO DD_MONITOR;
GRANT SELECT ON system.tables TO DD_MONITOR;
GRANT SELECT ON system.columns TO DD_MONITOR;
GRANT SELECT ON system.parts TO DD_MONITOR;
GRANT SELECT ON information_schema.key_column_usage TO DD_MONITOR;


-- Option A: grant access to every table in a database
GRANT SELECT ON <database_name>.* TO DD_MONITOR;

-- Option B: limit access to a single table
GRANT SELECT ON <database_name>.<table_name> TO DD_MONITOR;

CREATE USER OR REPLACE datadog
IDENTIFIED BY '<password>';

GRANT DD_MONITOR TO datadog;

SET DEFAULT ROLE DD_MONITOR TO datadog;
```

Elija la concesión que coincida con los datos que desea monitorear:

- `GRANT SELECT ON <database_name>.*` otorga acceso a cada tabla en una base de datos.
- `GRANT SELECT ON <database_name>.<table_name>` limita el acceso a una sola tabla.

Reemplace `<database_name>`, `<table_name>` y `<password>` con sus propios valores. Elija una contraseña segura y guárdela de forma segura. Lo ingresará en Datadog en el siguiente paso.

Datadog solo lee metadatos de las tablas del sistema de ClickHouse. Datadog consulta los datos en sus tablas solo para ejecutar los monitores de calidad de datos que usted cree.

## Conecte su servicio a Datadog {#connect-your-service-to-datadog}

1. En Datadog, abra el [mosaico de integración de ClickHouse Cloud para Data Observability][4].
2. Ingrese lo siguiente:

    | Parámetro | Descripción |
    |---|---|
    | Account name | Un nombre para ayudarle a identificar este servicio de ClickHouse Cloud más adelante. |
    | ClickHouse Cloud HTTPS URL | La URL HTTPS de su servicio de ClickHouse Cloud, por ejemplo, `https://<service>.<region>.<cloud_provider>.clickhouse.cloud:8443`. |
    | Username | El usuario de ClickHouse con el que se autentica Datadog, por ejemplo, `datadog`. |
    | Password | La contraseña para ese usuario de ClickHouse. |
    | Tags | (Opcional) Etiquetas personalizadas aplicadas a los conjuntos de datos recopilados de este servicio. |

3. Haga clic en {{< ui >}}Save{{< /ui >}}.
4. Haga clic en {{< ui >}}Test connection{{< /ui >}}. Si la prueba falla, consulte la sección [Solución de problemas](#troubleshooting).
5. Confirme que la cuenta aparece como conectada en el mosaico.

## Qué recopila Datadog {#what-datadog-collects}

### Catalog {#catalog}

Datadog cataloga sus bases de datos, tablas y columnas, incluidos los tipos de columna. ClickHouse no tiene un nivel de esquema, por lo que las tablas aparecen directamente bajo su base de datos.

### Métricas de tabla {#table-metrics}

Datadog lee las siguientes métricas para cada tabla de las tablas del sistema de ClickHouse cada hora:

- **Recuento de filas**: El número de filas en la tabla.
- **Tamaño**: El tamaño de la tabla en bytes.
- **Frescura**: La hora del último cambio en las partes de datos de la tabla. Las fusiones y mutaciones en segundo plano también actualizan este valor, por lo que puede cambiar incluso cuando no se insertan nuevas filas.

Algunas tablas informan menos métricas:

- **Las vistas** informan solo la frescura, cuando está disponible.
- **Los motores sin recuento de filas almacenado**, como `Distributed`, la familia de motores `Log` y las vistas materializadas definidas con `TO`, no tienen un recuento de filas a partir de los metadatos. Para realizar un seguimiento del recuento de filas de estas tablas, cree un monitor, el cual cuenta las filas con una consulta.
- **Los motores externos y de streaming**, como `Kafka`, `S3Queue`, `S3`, `URL`, `MySQL`, `PostgreSQL` y `Remote`, aparecen en el catálogo, pero solo se pueden ejecutar monitores SQL personalizados en ellos.

Si su servicio está inactivo, una lectura de metadatos lo activa, lo cual puede tomar un momento y utiliza capacidad de cómputo en su servicio de ClickHouse Cloud.

## Cree seguimientos de calidad de datos {#create-data-quality-monitors}

Las tablas de ClickHouse admiten [monitores de Data Observability][5], incluidos los monitores SQL personalizados.

- **SQL personalizado**: Escriba la consulta en el dialecto SQL de ClickHouse. La consulta debe asignar un alias a su resultado numérico como `dd_value`. Otras columnas que devuelve la consulta se convierten en grupos.
- **Horario**: Los monitores se ejecutan cada hora.
- **Costo**: Las consultas de monitoreo se ejecutan en su servicio de ClickHouse Cloud y utilizan su capacidad de cómputo. Una consulta en un servicio inactivo activa el servicio.
- **Control de costos**: Usted controla el costo eligiendo qué monitores crear. Eliminar un monitor detiene sus consultas.

## Solución de problemas {#troubleshooting}

Si {{< ui >}}Test connection{{< /ui >}} falla, utilice el error para encontrar la solución:

| Error | Causa y solución |
|---|---|
| Servidor no válido | La URL no es el punto de conexión HTTPS de su servicio. Utilice `https://<service>.<region>.<cloud_provider>.clickhouse.cloud:8443`. |
| Credenciales no válidas | El nombre de usuario o la contraseña son incorrectos. Verifique las credenciales e inténtelo de nuevo. |
| Permisos no válidos o privilegios insuficientes | El usuario no tiene los permisos `DD_MONITOR`. Ejecute el SQL en [Crear un usuario de Datadog en ClickHouse Cloud](#create-a-datadog-user-in-clickhouse-cloud) de nuevo. |
| Resultado vacío | No hay tablas visibles para el usuario. Otorgue `SELECT` en las bases de datos o tablas que desea monitorear. |
| Falla de conexión | Datadog no puede comunicarse con su servicio. Agregue los rangos de IP de `webhooks` a la IP Access List de su servicio, como se describe en [Permitir direcciones IP de Datadog](#allow-datadog-ip-addresses), y verifique la URL. |
| Tiempo de espera de la conexión agotado | El servicio estaba inactivo y se está reactivando. Inténtelo de nuevo en un minuto. |
| Error del servidor | ClickHouse devolvió un error. Inténtelo de nuevo y comuníquese con [soporte de Datadog][6] si el problema persiste. |

Después de una conexión exitosa, sus tablas de ClickHouse aparecen en el [Data Observability Catalog][7] después de la primera lectura horaria de metadatos.

Si el mosaico de integración no está disponible en su organización, confirme que un representante de Datadog haya habilitado el acceso a Preview para su organización.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://clickhouse.com/cloud
[2]: /es/integrations/clickhouse-cloud/
[3]: /es/api/latest/ip-ranges/
[4]: https://app.datadoghq.com/integrations/clickhouse-cloud-data-observability
[5]: /es/monitors/types/data_observability/
[6]: /es/help/
[7]: https://app.datadoghq.com/data-obs/catalog?platform=clickhouse
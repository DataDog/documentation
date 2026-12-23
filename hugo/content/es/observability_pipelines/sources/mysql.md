---
description: Aprenda a utilizar la fuente de MySQL en una canalización de registros.
disable_toc: false
products:
- icon: logs
  name: Registros
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Fuente de MySQL
---
{{< product-availability >}}

## Descripción general {#overview}

{{< callout url="#" btn_hidden="true" header="¡Únase a la vista previa!" >}}
La fuente de MySQL está en versión preliminar. Comuníquese con su administrador de cuenta para solicitar acceso.
{{< /callout >}}

<div class="alert alert-danger">Datadog recomienda la versión 2.27.0 o posterior del Worker para la fuente de MySQL. Las consultas múltiples y el almacenamiento de puntos de control requieren la versión 2.27.0 o posterior.</div>

{{% observability_pipelines/database_source/overview source="MySQL" %}}

### Cuándo utilizar esta fuente {#when-to-use-this-source}

{{% observability_pipelines/database_source/when_to_use source="MySQL" %}}

## Cómo ejecuta consultas el Worker {#how-the-worker-runs-queries}

{{% observability_pipelines/database_source/query_types %}}

### Consultas incrementales {#incremental-queries}

Para consultas incrementales, las consultas SQL deben incluir lo siguiente para que los resultados sean coherentes:

- Una cláusula `WHERE <incremental_column> <operation> <placeholder>` para que la fuente de MySQL pueda reemplazar `placeholder` con el [valor del punto de control](#checkpoint-values) durante cada ejecución programada y recuperar los resultados más recientes.
  - `incremental_column`: Una columna con valores incrementales. Este valor debe coincidir con el valor de la columna establecido en la configuración de la fuente de MySQL.
  - `operation`: Ingrese `>`, `<`, `>=` o `<=` según su caso de uso.
  - `placeholder`: Ingrese `?`.
- Una cláusula `ORDER BY <incremental_column>` para que la base de datos devuelva las filas en el orden esperado para que la fuente de MySQL recupere los valores más recientes.

Por ejemplo, la siguiente consulta utiliza todas las opciones:

```sql
SELECT * FROM orders WHERE order_id > ? ORDER BY order_id LIMIT 500;
```

Si el último valor de punto de control es `7`, esta consulta recupera todas las filas donde el valor de la columna `order_id` es mayor que `7`.

#### Columnas incrementales {#incremental-columns}

El Worker utiliza columnas incrementales para realizar un seguimiento del progreso de cada consulta. Se admiten los siguientes tipos de columna para consultas incrementales:

- `Varchar`
- `Int`, `float`, `real`, `bigint`, `number`
- `Timestamp`
- `Datetime`

Datadog recomienda usar un identificador incremental único para la columna incremental. Si usa un identificador que no es único, como `timestamp`, podría haber:

- Pérdida de datos si usa operadores estrictos, como `>` o `<`, en su consulta.
- Datos duplicados si usa operadores inclusivos, como `>=`.

#### Valores de punto de control {#checkpoint-values}

Cada consulta incremental tiene su propio punto de control, que registra el último valor de columna incremental que envió el Worker. Mientras la consulta se ejecuta, el Worker actualiza el punto de control después de enviar cada conjunto de hasta 1 000 filas. Si una ejecución falla o agota el tiempo de espera a mitad del proceso, la siguiente ejecución se reanuda después de las últimas filas que envió el Worker.

En las versiones 2.27 y posteriores del Worker, el Worker guarda los valores del punto de control en su directorio de datos cada 5 segundos y cuando se detiene. El directorio de datos se establece mediante `DD_OP_DATA_DIR` y su valor predeterminado es `/var/lib/observability-pipelines-worker`. Después de que el Worker se reinicia o se actualiza la canalización, cada consulta se reanuda desde el valor de su punto de control guardado en lugar del valor de su punto de control inicial. Después de un apagado inesperado o un fallo, el Worker se reanuda desde el punto de control guardado.

**Notas**:

- Las versiones 2.26.x y anteriores del Worker almacenan los valores del punto de control solo en la memoria. Después de un reinicio del Worker o una actualización de la canalización, cada consulta se reinicia desde el valor de su punto de control inicial.
- Una consulta se reinicia desde el valor de su punto de control inicial si se le cambia el nombre o se modifica su columna incremental o el valor de su punto de control inicial. Cuando se elimina una consulta, se borra el valor de su punto de control guardado.
- Si el Worker no puede escribir en su directorio de datos, mantiene los valores del punto de control solo en la memoria y registra esta advertencia: `Cannot store checkpoints in the data directory, keeping them in memory.`
- En Kubernetes, los valores de punto de control persisten después de que un pod se reprograma solo si el directorio de datos está en un volumen persistente. Para habilitar volúmenes persistentes, configure `persistence.enabled: true` en el gráfico de Helm de Observability Pipelines. Consulte la sección [Persistencia y programación de pods][8] de la página Install the Worker para obtener más información.

### Consultas múltiples {#multiple-queries}

<div class="alert alert-danger">La ejecución de múltiples consultas está disponible en las versiones 2.27 y posteriores del Worker. Las versiones anteriores ejecutan solo una consulta por canalización.</div>

{{% observability_pipelines/database_source/multiple_queries source="MySQL" %}}

## Requisitos previos {#prerequisites}

Antes de configurar la fuente de MySQL, complete los siguientes requisitos previos para que Observability Pipelines pueda validar las credenciales, la conectividad y las consultas antes de usarlas. Utilice una herramienta externa a Observability Pipelines, como MySQL Workbench o una herramienta de terceros, para completar estos pasos. Consulte la sección [Herramientas externas para validar consultas](#external-tools-for-validating-queries) para conocer las herramientas recomendadas.

1. [Cree un rol de base de datos](#create-a-database-role).
1. [Valide la cadena de conexión](#validate-the-connection-string).
1. [Escriba, valide y pruebe las consultas SQL](#write-validate-and-test-sql-queries).
1. [Almacene las consultas SQL en archivos locales](#store-the-sql-queries-in-local-files).

### Cree un rol de base de datos {#create-a-database-role}

Cree un [rol][4] de base de datos para la recolección de registros, si aún no tiene uno. El rol debe:
- Tener acceso de solo lectura, sin permisos para modificar o escribir datos.
- Tener permiso para ejecutar las consultas de destino utilizadas para la recolección de registros.
- Estar limitado solo a las bases de datos, esquemas y tablas requeridos para su recolección de registros.

### Valide la cadena de conexión {#validate-the-connection-string}

La cadena de conexión debe:

- Poder autenticarse utilizando el rol del paso anterior.
- Poder conectarse correctamente a la base de datos desde el entorno en el que se ejecuta el Observability Pipelines Worker.
- Estar en el formato `mysql://<username>:<password>@<host>:<port>/<database>`, como `mysql://myUsername:myPassword@db.example.com:3306/mydatabase`.
- Utilizar el servidor, puerto, nombre de base de datos y mecanismo de autenticación correctos.
- Probarse antes de configurarla en Observability Pipelines, para evitar errores en tiempo de ejecución.

### Escriba, valide y pruebe consultas SQL {#write-validate-and-test-sql-queries}

Escriba y pruebe sus consultas SQL. Antes de configurar sus consultas en Observability Pipelines, valídelas con una [herramienta externa](#external-tools-for-validating-queries). [Almacene las consultas SQL en archivos locales](#4-store-the-sql-queries-in-local-files) para que el Worker las ejecute.

**Notas**:

- El Worker ejecuta solo consultas de solo lectura: sentencias `SELECT` y `SELECT DISTINCT`. Se rechazan las consultas que modifican datos, como `INSERT`, `UPDATE`, `DELETE` y las sentencias DDL.
- Se admiten consultas parametrizadas para la ejecución incremental. Consulte [Consultas incrementales](#incremental-queries) para obtener más información.
- Verifique que cada consulta se ejecute correctamente utilizando el rol de solo lectura y devuelva el esquema esperado.

#### Herramientas externas para validar consultas {#external-tools-for-validating-queries}

Datadog recomienda estas herramientas para validar y probar consultas:

- Herramientas de terceros:
  - DBeaver
  - DataGrip
  - TablePlus
  - DbVisualizer
- Herramienta nativa de MySQL: MySQL Workbench

### Almacene las consultas SQL en archivos locales {#store-the-sql-queries-in-local-files}

Almacene cada consulta SQL que el Worker ejecute en su propio archivo local.

**Notas**:

- Cada archivo de consulta SQL debe contener solo una consulta.
- Los archivos deben ser propiedad del grupo `observability-pipelines-worker` y del usuario `observability-pipelines-worker`, o al menos ser legibles por el grupo o el usuario.
- Los archivos deben estar en el directorio de datos de configuración, que es `/var/lib/observability-pipelines-worker/config/` de forma predeterminada. Consulte [Configuraciones avanzadas del Worker][2] para obtener más información.

## Configuración {#setup}

<div class="alert alert-danger">Para Secrets Management: solo ingrese el identificador de la cadena de conexión URI de MySQL. <b>No</b> ingrese el valor real.</div>

Complete primero los [pasos de requisitos previos](#prerequisites). Luego, configure la fuente de MySQL y sus variables de entorno cuando [configure una canalización][1]. La información siguiente se configura en la pipeline UI.

Después de seleccionar la fuente de MySQL en la pipeline UI:

1. Ingrese el identificador para su cadena de conexión URI. Si deja el campo en blanco, se utiliza el [valor predeterminado](#secret-defaults).
    - Si tiene varias fuentes de base de datos en la canalización, cada fuente debe utilizar un identificador único. Consulte [Uso de varias fuentes de base de datos en una canalización](#using-multiple-database-sources-in-a-pipeline) para obtener más información.
1. Establezca los parámetros de cada consulta SQL.
    1. Ingrese el nombre de su consulta. Los nombres de las consultas deben ser únicos dentro de cada fuente MySQL. Pueden tener hasta 64 caracteres y contener solo letras, números, guiones bajos (`_`) y guiones (`-`).
    1. Ingrese la ruta al archivo local que contiene la consulta SQL validada.
        - **Nota**: Las rutas de archivo son relativas al directorio de datos de configuración. Por ejemplo, si la ruta del archivo SQL es `/var/lib/observability-pipelines-worker/config/db_queries/query.sql`, ingrese la ruta `db_queries/query.sql`.
    1. Seleccione su tipo de consulta ({{< ui >}}Batch{{< /ui >}} o {{< ui >}}Incremental{{< /ui >}}). Consulte [Cómo ejecuta las consultas el Worker](#how-the-worker-runs-queries) para obtener más información.
        - Para {{< ui >}}Incremental{{< /ui >}}:
          1. Defina la [columna incremental](#incremental-columns).
          1. Establezca el [valor de punto de control](#checkpoint-values) inicial.
    1. Defina el horario de su consulta con sintaxis cron. Estos son ejemplos de sintaxis cron para diferentes horarios de consultas:
      | Horario de consultas             | Expresión cron |
      |----------------------------|-----------------|
      | En el minuto 17 de cada hora | `17 */1 * * *`  |
      | En el minuto 45 de cada hora | `45 * * * *`    |
      | Cada minuto               | `*/1 * * * *`   |
      | Diariamente a las 08:00             | `0 8 * * *`     |
    1. Haga clic en {{< ui >}}Add query{{< /ui >}} para agregar otra consulta. Consulte la sección [Consultas múltiples](#multiple-queries) para obtener más información.
1. (Opcional) En el campo {{< ui >}}Max connections{{< /ui >}}, ingrese el número máximo de conexiones simultáneas que el Worker puede abrir con la base de datos. Si deja el campo en blanco, el Worker utiliza una conexión por consulta, hasta 50. Consulte la sección [Consultas múltiples](#multiple-queries) para obtener más información.

{{% observability_pipelines/secrets_env_var_note %}}

## Uso de múltiples fuentes de base de datos en una canalización {#using-multiple-database-sources-in-a-pipeline}

Puede agregar múltiples fuentes de MySQL u otras fuentes de base de datos a una canalización. Cada fuente de base de datos debe usar un identificador único para su cadena de conexión URI. Si dos fuentes de base de datos usan el mismo identificador, o ambas usan el identificador predeterminado `SOURCE_DATABASE_CONNECTION_STRING`, usan la misma cadena de conexión.

Para cada fuente de base de datos, ingrese un identificador diferente en el campo de cadena de conexión URI. Luego, almacene cada cadena de conexión bajo su propio identificador:

- **Secrets Management**: Almacene cada cadena de conexión en su administrador de secretos con el identificador que ingresó, como `MYSQL_ORDERS_CONNECTION_STRING` y `MYSQL_BILLING_CONNECTION_STRING`.
- **Variables de entorno**: Establezca una variable de entorno para cada cadena de conexión. La variable de entorno es el identificador que ingresó precedido por `DD_OP_`. Por ejemplo, si ingresó `MYSQL_ORDERS_CONNECTION_STRING` y `MYSQL_BILLING_CONNECTION_STRING` como identificadores, establezca estas variables de entorno:

  ```
  DD_OP_MYSQL_ORDERS_CONNECTION_STRING=mysql://myUsername:myPassword@orders-db.example.com:3306/orders
  DD_OP_MYSQL_BILLING_CONNECTION_STRING=mysql://myUsername:myPassword@billing-db.example.com:3306/billing
  ```

## Valores predeterminados de Secret {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Gestión de secretos" %}}

- Identificador de la cadena de conexión URI de MySQL:
	- Hace referencia al URI que contiene los parámetros necesarios, como el motor de base de datos, el servidor, el puerto y las credenciales, para conectarse a una base de datos.
	- El identificador predeterminado es `SOURCE_DATABASE_CONNECTION_STRING`.

{{% /tab %}}

{{% tab "Variables de entorno" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/mysql %}}

{{% /tab %}}
{{< /tabs >}}

## Límites y requisitos {#limits-and-requirements}

### Worker y canalizaciones {#worker-and-pipelines}

#### Requisitos de ejecución de nodo único {#single-node-execution-requirements}

{{% observability_pipelines/database_source/single_node_execution source="MySQL" %}}

### Administrar credenciales e IAM externamente {#manage-credentials-and-iam-externally}

{{% observability_pipelines/database_source/manage_credentials_externally %}}

## Métricas de salud {#health-metrics}

Para [métricas de componente][5] y [métricas de búfer de fuente][6] emitidas por todas las fuentes, consulte la documentación de [Pipelines Usage Metrics][7]. Para filtrar o agrupar por métricas de fuente de base de datos, utilice la etiqueta `component_type:database`.

### Métricas de punto de control {#checkpoint-metrics}

La fuente de MySQL también emite estas métricas para cada consulta incremental y las etiqueta con `query_name`.

**Nota**: Las métricas de punto de control están disponibles para las versiones 2.27 y posteriores de Worker. Para las versiones 2.26.x y anteriores de Worker, consulte el mensaje de registro `Checkpoint updated` para obtener el valor de punto de control más reciente.

{{% observability_pipelines/database_source/checkpoint_metrics %}}

#### Monitorear el progreso del punto de control {#monitor-checkpoint-progress}

{{% observability_pipelines/database_source/monitor_checkpoint_progress %}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /es/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/
[4]: https://dev.mysql.com/doc/refman/9.2/en/create-role.html
[5]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[6]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#source-buffer-metrics
[7]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[8]: /es/observability_pipelines/configuration/install_the_worker/?platform=kubernetes#persistence-and-pod-scheduling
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

Para que los resultados de las consultas incrementales sean consistentes, las consultas SQL deben incluir lo siguiente.

- Una cláusula `WHERE <incremental_column> <operation> <placeholder>` para que la fuente de MySQL pueda reemplazar `placeholder` con el [valor de punto de control](#checkpoint-values) durante cada ejecución programada y recuperar los resultados más recientes.
  - `incremental_column`: Una columna con valores incrementales. Este valor debe ser el mismo que el valor de columna establecido en la configuración de la fuente de MySQL.
  - `operation`: Ingrese `>`, `<`, `>=` o `<=` según su caso de uso.
  - `placeholder`: Ingrese `?`.
- Una cláusula `ORDER BY <incremental_column>` para que la base de datos devuelva las filas en el orden esperado para que la fuente de MySQL recupere los valores más recientes.

Este es un ejemplo que utiliza todas las opciones: `SELECT * FROM orders WHERE order_id > ? ORDER BY order_id LIMIT 500;`. Si el último valor de punto de control es `7`, esta consulta recupera todas las filas donde el valor de la columna `order_id` es mayor que `7`.

#### Columnas incrementales {#incremental-columns}

Las columnas incrementales se utilizan para realizar un seguimiento del progreso de cada nueva consulta. Se admiten los siguientes tipos de columna para consultas incrementales:

- `Varchar`
- `Int`, `float`, `real`, `bigint`, `number`
- `Timestamp`
- `Datetime`

Datadog recomienda usar un identificador incremental único para la columna incremental. Si usa un identificador que no es único, como `timestamp`, podría haber:

- Pérdida de datos si usa operadores estrictos, como `>` o `<`, en su consulta.
- Datos duplicados si usa operadores inclusivos, como `>=`.

#### Valores de punto de control {#checkpoint-values}

Cada consulta incremental tiene su propio punto de control, que registra el último valor de la columna incremental que envió el Worker. Mientras la consulta se ejecuta, el Worker actualiza el punto de control después de enviar cada conjunto de hasta 1 000 filas. Si una ejecución falla o se agota el tiempo de espera a mitad del proceso, la siguiente ejecución se reanuda después de las últimas filas que envió el Worker.

En las versiones 2.27 y posteriores del Worker, el Worker guarda los valores de punto de control en su directorio de datos cada 5 segundos y cuando se detiene. El directorio de datos se establece mediante `DD_OP_DATA_DIR` y el valor predeterminado es `/var/lib/observability-pipelines-worker`. Después de que el Worker se reinicia o la canalización se actualiza, cada consulta se reanuda desde su valor de punto de control guardado en lugar de su valor de punto de control inicial. Después de un apagado inesperado o un bloqueo, el Worker reanuda la ejecución desde el punto de control guardado.

**Notas**:

- Las versiones 2.26.x y anteriores del Worker almacenan los valores de punto de control solo en la memoria. Después de un reinicio del Worker o una actualización de la canalización, cada consulta se reinicia desde su valor de punto de control inicial.
- Una consulta se reinicia desde su valor de punto de control inicial si la cambia de nombre o modifica su columna incremental o su valor de punto de control inicial. Cuando elimina una consulta, su valor de punto de control guardado se elimina.
- Si el Worker no puede escribir en su directorio de datos, mantiene los valores de punto de control solo en la memoria y registra esta advertencia: `Cannot store checkpoints in the data directory, keeping them in memory.`
- En Kubernetes, los valores de punto de control persisten después de que un pod se reprograma solo si el directorio de datos está en un volumen persistente. Para habilitar volúmenes persistentes, configure `persistence.enabled: true` en el gráfico de Helm de Observability Pipelines. Consulte la sección [Persistencia y programación de pods][8] de la página Instalar el Worker para obtener más información.

### Consultas múltiples {#multiple-queries}

<div class="alert alert-danger">La ejecución de consultas múltiples está disponible para las versiones 2.27 y posteriores de Worker. Las versiones anteriores ejecutan solo una consulta por canalización.</div>

Las consultas de una fuente de MySQL se ejecutan en paralelo, cada una en su propio horario, y comparten un grupo de conexiones de base de datos:

- De forma predeterminada, el grupo tiene una conexión por consulta, hasta 50 conexiones.
- Para limitar la carga en su base de datos, establezca el campo {{< ui >}}Max connections{{< /ui >}} en un valor de 1 a 50. Consulte la sección [Configuración](#setup) para obtener más información.
- Cuando se ejecutan al mismo tiempo más consultas que conexiones disponibles, una consulta espera hasta 5 minutos, el tiempo máximo de espera de la consulta, para obtener una conexión libre.
- Una fuente de MySQL puede ejecutar hasta 1000 consultas.

## Requisitos previos {#prerequisites}

Antes de configurar la fuente de MySQL, complete los siguientes requisitos previos para que Observability Pipelines pueda validar las credenciales, la conectividad y las consultas antes de usarlas. Use una [herramienta](#external-tools-for-validating-queries) externa a Observability Pipelines, como MySQL Workbench o herramientas de terceros, para completar estos pasos.

1. [Cree un rol de base de datos](#1-create-a-database-role).
1. [Valide la cadena de conexión](#2-validate-the-connection-string).
1. [Escriba, valide y pruebe las consultas SQL](#3-write-validate-and-test-sql-queries).
1. [Almacene las consultas SQL en archivos locales](#4-store-the-sql-queries-in-local-files).

### 1. Cree un rol de base de datos {#1-create-a-database-role}

Cree un [rol][4] de base de datos para la recopilación de registros, si aún no tiene uno. El rol debe:
- Tener acceso de solo lectura, sin permisos para modificar o escribir datos.
- Tener permiso para ejecutar las consultas de destino utilizadas para la recopilación de registros.
- Estar limitado solo a las bases de datos, esquemas y tablas requeridos para su recopilación de registros.

### 2. Valide la cadena de conexión {#2-validate-the-connection-string}

La cadena de conexión debe:

- Poder autenticarse utilizando el rol del paso anterior.
- Poder conectarse exitosamente a la base de datos desde el entorno en el que se ejecuta el Observability Pipelines Worker.
- Estar en el formato `mysql://<username>:<password>@<host>:<port>/<database>`, como `mysql://myUsername:myPassword@db.example.com:3306/mydatabase`.
- Utilizar el servidor, puerto, nombre de base de datos y mecanismo de autenticación correctos.
- Haberse probado antes de configurarla en Observability Pipelines para evitar errores en tiempo de ejecución.

### 3. Escriba, valide y pruebe las consultas SQL {#3-write-validate-and-test-sql-queries}

Escriba y pruebe sus consultas SQL. Valide todas las consultas SQL con una [herramienta](#external-tools-for-validating-queries) externa a Observability Pipelines antes de configurarlas en Observability Pipelines. [Almacene las consultas SQL en archivos locales](#4-store-the-sql-queries-in-local-files) para que el Worker las ejecute.

**Notas**:

- Solo se ejecutan consultas de solo lectura. Esto significa que solo se admiten las sentencias `SELECT` y `SELECT DISTINCT`. Se rechazan todas las consultas que modifican datos (`INSERT`, `UPDATE`, `DELETE`, `DDL`).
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

### 4. Almacene las consultas SQL en archivos locales {#4-store-the-sql-queries-in-local-files}

Almacene cada consulta SQL que el Worker ejecute en su propio archivo local.

**Notas**:

- Cada archivo de consulta SQL debe contener solo una consulta.
- Los archivos deben ser propiedad del grupo `observability-pipelines-worker` y del usuario `observability-pipelines-worker`, o al menos ser legibles por el grupo o el usuario.
- Los archivos deben estar en el directorio de datos de configuración, que es `/var/lib/observability-pipelines-worker/config/` de forma predeterminada. Consulte [Configuraciones avanzadas del Worker][2] para obtener más información.

## Configuración {#setup}

<div class="alert alert-danger">Para Secrets Management: solo ingrese el identificador de la cadena de conexión URI de MySQL. <b>No</b> ingrese el valor real.</div>

Complete primero los [pasos previos](#prerequisites). Luego, configure la fuente de MySQL y sus variables de entorno cuando [configure una canalización][1]. La información a continuación se configura en la pipeline UI.

Después de seleccionar la fuente de MySQL en la pipeline UI:

1. Ingrese el identificador para su cadena de conexión URI. Si lo deja en blanco, se utiliza el [predeterminado](#secret-defaults).
    - Si tiene múltiples fuentes de base de datos en la canalización, cada fuente debe usar un identificador único. Consulte [Uso de múltiples fuentes de base de datos en una canalización](#using-multiple-database-sources-in-a-pipeline) para obtener más información.
1. Establezca los parámetros de cada consulta SQL.
    1. Ingrese el nombre de su consulta. Los nombres de las consultas deben ser únicos dentro de cada fuente MySQL. Pueden tener hasta 64 caracteres y contener solo letras, números, guiones bajos (`_`) y guiones (`-`).
    1. Ingrese la ruta al archivo local que contiene la consulta SQL validada.
        - **Nota**: Todas las rutas de archivo se hacen relativas al directorio de datos de configuración. Por ejemplo, si la ruta del archivo SQL es `/var/lib/observability-pipelines-worker/config/config/db_queries/query.sql`, ingrese la ruta `/db_queries/query.sql`.
    1. Seleccione su tipo de consulta ({{< ui >}}Batch{{< /ui >}} o {{< ui >}}Incremental{{< /ui >}}). Consulte [Cómo ejecuta las consultas el Worker](#how-the-worker-runs-queries) para obtener más información.
        - Para {{< ui >}}Incremental{{< /ui >}}:
          1. Defina la [columna incremental](#incremental-columns).
          1. Establezca el [valor de punto de control](#checkpoint-values) inicial.
    1. Programe su consulta usando la sintaxis cron. Estos son ejemplos de sintaxis cron para diferentes horarios de consultas:
      | Horario de consultas             | Expresión cron |
      |----------------------------|-----------------|
      | En el minuto 17 de cada hora | `17 */1 * * *`  |
      | En el minuto 45 de cada hora | `45 * * * *`    |
      | Cada 1 min                | `*/1 * * * *`   |
      | Una vez al día a las 8 a. m.         | `0 8 * * *`     |
    1. Haga clic en {{< ui >}}Add query{{< /ui >}} para agregar otra consulta. Consulte la sección [Consultas múltiples](#multiple-queries) para obtener más información.
1. (Opcional) En el campo {{< ui >}}Max connections{{< /ui >}}, ingrese el número máximo de conexiones simultáneas que el Worker puede abrir a la base de datos. Si lo deja en blanco, el Worker usa una conexión por consulta, hasta 50. Consulte la sección [Consultas múltiples](#multiple-queries) para obtener más información.

{{% observability_pipelines/secrets_env_var_note %}}

## Uso de múltiples fuentes de base de datos en una canalización {#using-multiple-database-sources-in-a-pipeline}

Puede agregar múltiples fuentes de MySQL u otras fuentes de base de datos a una canalización. Cada fuente de base de datos debe usar un identificador único para su cadena de conexión URI. Si dos fuentes de base de datos usan el mismo identificador, o ambas usan el identificador predeterminado `SOURCE_DATABASE_CONNECTION_STRING`, usan la misma cadena de conexión.

Para cada fuente de base de datos, ingrese un identificador diferente en el campo de cadena de conexión URI. Luego, almacene cada cadena de conexión bajo su propio identificador:

- **Secrets Management**: Almacene cada cadena de conexión en su administrador de secretos con el identificador que ingresó, como `MYSQL_ORDERS_CONNECTION_STRING` y `MYSQL_BILLING_CONNECTION_STRING`.
- **Variables de entorno**: Establezca una variable de entorno para cada cadena de conexión. La variable de entorno es el identificador que ingresó precedido por `DD_OP_`. Por ejemplo, si ingresó `MYSQL_ORDERS_CONNECTION_STRING` y `MYSQL_BILLING_CONNECTION_STRING` como los identificadores, establezca estas variables de entorno:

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

- Los Observability Pipelines Workers se implementan en una arquitectura share-nothing.
- Datadog recomienda implementar canalizaciones utilizando la fuente MySQL en un solo nodo Worker. De lo contrario, corre el riesgo de extraer datos duplicados a través de múltiples Workers.

### Administre las credenciales y IAM externamente {#manage-credentials-and-iam-externally}

Los usuarios, roles y permisos de la base de datos deben crearse y administrarse fuera de Datadog.

## Métricas de salud {#health-metrics}

Para [métricas de componente][5] y [métricas de búfer de fuente][6] emitidas por todas las fuentes, consulte la documentación de [Pipelines Usage Metrics][7]. Para filtrar o agrupar por métricas de fuentes de base de datos, utilice la etiqueta `component_type:database`.

### Métricas de punto de control {#checkpoint-metrics}

La fuente MySQL también emite estas métricas para cada consulta incremental y las etiqueta con `query_name`.

**Nota**: Las métricas de punto de control están disponibles para las versiones 2.27 y posteriores de Worker. Para las versiones 2.26.x y anteriores de Worker, consulte el mensaje de registro `Checkpoint updated` para obtener el valor de punto de control más reciente.

`pipelines.database_checkpoint_value`
: El valor de punto de control más reciente. El Worker emite esta métrica solo cuando la columna incremental contiene números o marcas de tiempo. Las marcas de tiempo se reportan en segundos Unix.

`pipelines.database_checkpoint_last_updated_timestamp_seconds`
: Cuándo se actualizó por última vez el valor de punto de control, en segundos Unix.

#### Monitorear el progreso del punto de control {#monitor-checkpoint-progress}

Para recibir alertas cuando una consulta incremental deje de extraer nuevos datos, cree un [monitor de métricas][9] con el tipo de alerta **Change** en `pipelines.database_checkpoint_value`, agrupado por `query_name`. Configure el monitor para que alerte cuando el cambio durante la ventana de evaluación sea menor o igual a `0`.

Elija una ventana de evaluación más larga que el horario de su consulta y que el intervalo típico entre nuevas filas en la tabla. Para tablas que reciben datos con poca frecuencia o consultas con un horario espaciado, utilice una ventana más larga para evitar alertas falsas.

También puede configurar una alerta cuando el valor del punto de control disminuya. Una disminución significa que la consulta se reinició desde su valor de punto de control inicial, lo que puede resultar en datos duplicados. Consulte [Valores de punto de control](#checkpoint-values) para saber cuándo sucede esto.

**Nota**: `pipelines.database_checkpoint_value` solo se emite para columnas incrementales numéricas y de marca de tiempo. Para otros tipos de columna, monitoree `pipelines.database_checkpoint_last_updated_timestamp_seconds` en su lugar.

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /es/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/
[4]: https://dev.mysql.com/doc/refman/9.2/en/create-role.html
[5]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[6]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#source-buffer-metrics
[7]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[8]: /es/observability_pipelines/configuration/install_the_worker/?platform=kubernetes#persistence-and-pod-scheduling
[9]: /es/monitors/types/metric/?tab=change
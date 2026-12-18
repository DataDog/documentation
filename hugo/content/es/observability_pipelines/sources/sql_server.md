---
description: Aprenda a utilizar la fuente de Microsoft SQL Server en una canalización
  de registros.
disable_toc: false
products:
- icon: logs
  name: Registros
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Fuente de SQL Server
---
{{< product-availability >}}

## Descripción general {#overview}

{{< callout url="#" btn_hidden="true" header="¡Únase a la vista previa!" >}}
La fuente de Microsoft SQL Server se encuentra en versión preliminar. Comuníquese con su administrador de cuenta para solicitar acceso.
{{< /callout >}}

{{% observability_pipelines/database_source/overview source="SQL Server" %}}

### Cuándo utilizar esta fuente {#when-to-use-this-source}

{{% observability_pipelines/database_source/when_to_use source="SQL Server" %}}

## Cómo ejecuta las consultas el Worker {#how-the-worker-runs-queries}

{{% observability_pipelines/database_source/query_types %}}

### Consultas incrementales {#incremental-queries}

Para la consulta incremental, las consultas SQL deben incluir lo siguiente para que los resultados sean consistentes:

- Una cláusula `WHERE <incremental_column> <operation> <placeholder>` para que la fuente de SQL Server pueda reemplazar `placeholder` con el [valor de punto de control](#checkpoint-values) durante cada ejecución programada y recuperar los resultados más recientes.
  - `incremental_column`: Una columna con valores incrementales. Este valor debe ser el mismo que el valor de columna establecido en la configuración de la fuente de SQL Server.
  - `operation`: Ingrese `>`, `<`, `>=` o `<=` según su caso de uso.
  - `placeholder`: Ingrese `@P1`.
- Una cláusula `ORDER BY <incremental_column>` para que la base de datos devuelva las filas en el orden esperado para que la fuente de SQL Server recupere los valores más recientes.

Por ejemplo, la siguiente consulta utiliza todas las opciones:

```sql
SELECT TOP 500 * FROM orders WHERE order_id > @P1 ORDER BY order_id;
```

Si el último valor de punto de control es `7`, esta consulta recupera todas las filas donde el valor de la columna `order_id` es mayor que `7`.

**Notas**:

- La consulta debe usar `@P1` exactamente una vez.
- Compare `@P1` directamente con la columna incremental, como `WHERE order_id > @P1`. Si envuelve `@P1` en una expresión como `COALESCE(@P1, 0)`, la consulta fallará porque SQL Server no puede determinar el tipo de datos del parámetro.
- Otros parámetros con nombre, como `@region`, no son compatibles.

#### Columnas incrementales {#incremental-columns}

El Worker utiliza columnas incrementales para realizar un seguimiento del progreso de cada consulta. Se admiten los siguientes tipos de columna para consultas incrementales:

- `tinyint`, `smallint`, `int`, `bigint`
- `decimal`, `numeric`, `float`, `real`
- `char`, `varchar`, `nchar`, `nvarchar`
- `date`, `smalldatetime`, `datetime`, `datetime2`, `datetimeoffset`
- `rowversion` (`timestamp` es el nombre anterior de SQL Server para este tipo)
    - El [valor de punto de control](#checkpoint-values) inicial debe ser un número entero no negativo, como `0`, y no un valor hexadecimal como `0x00000000000007D1`.
    Los valores - `rowversion` aparecen como números enteros en los registros. Cuando se actualiza una fila, obtiene un nuevo `rowversion`, por lo que el Worker envía la fila de nuevo.

Datadog recomienda usar un identificador incremental único, como una columna `bigint IDENTITY` o `rowversion`, para la columna incremental. Si usa un identificador que no es único, como una marca de tiempo, podría haber:

- Pérdida de datos si usa operadores estrictos, como `>` o `<`, en su consulta.
- Datos duplicados si usa operadores inclusivos, como `>=`.

**Nota**: El Worker almacena el punto de control como un número de punto flotante. Los valores enteros mayores que 2<sup>53</sup> y los valores decimales con más de 15 dígitos significativos pueden perder precisión. Si se pierde la precisión, el Worker podría reenviar u omitir filas.

#### Valores de punto de control {#checkpoint-values}

Cada consulta incremental tiene su propio punto de control, el cual registra el último valor de columna incremental que envió el Worker. Mientras se ejecuta la consulta, el Worker actualiza el punto de control después de enviar cada conjunto de hasta 1 000 filas. Si una ejecución falla o se agota el tiempo de espera a la mitad, la siguiente ejecución se reanuda después de las últimas filas que envió el Worker.

El Worker guarda los valores de punto de control en su directorio de datos cada 5 segundos y cuando se detiene. El directorio de datos se establece mediante `DD_OP_DATA_DIR` y el valor predeterminado es `/var/lib/observability-pipelines-worker`. Después de que el Worker se reinicia o la canalización se actualiza, cada consulta se reanuda desde su valor de punto de control guardado en lugar de su valor de punto de control inicial. Después de un apagado inesperado o un bloqueo, el Worker reanuda su ejecución desde el punto de control guardado.

**Notas**:

- Una consulta se reinicia desde su valor de punto de control inicial si usted la renombra o cambia su columna incremental o su valor de punto de control inicial. Cuando usted elimina una consulta, su valor de punto de control guardado se borra.
- Si el Worker no puede escribir en su directorio de datos, mantiene los valores de punto de control solo en la memoria y registra esta advertencia: `Cannot store checkpoints in the data directory, keeping them in memory.`
- En Kubernetes, los valores de punto de control persisten después de que un pod se reprograma solo si el directorio de datos está en un volumen persistente. Para habilitar volúmenes persistentes, establezca `persistence.enabled: true` en el chart de Helm de Observability Pipelines. Consulte la sección [Persistencia y programación de pods][8] de la página de instalación del Worker para obtener más información.

### Consultas múltiples {#multiple-queries}

{{% observability_pipelines/database_source/multiple_queries source="SQL Server" %}}

## Requisitos previos {#prerequisites}

Antes de configurar la fuente de SQL Server, complete los siguientes requisitos previos para que Observability Pipelines pueda validar las credenciales, la conectividad y las consultas antes de usarlas. Utilice una herramienta externa a Observability Pipelines, como SQL Server Management Studio (SSMS) o una herramienta de terceros, para completar estos pasos. Consulte la sección [Herramientas externas para validar consultas](#external-tools-for-validating-queries) para ver las herramientas recomendadas.

1. [Cree un rol de base de datos y un usuario](#create-a-database-role-and-user).
1. [Valide la cadena de conexión](#validate-the-connection-string).
1. [Escriba, valide y pruebe las consultas SQL](#write-validate-and-test-sql-queries).
1. [Almacene las consultas SQL en archivos locales](#store-the-sql-queries-in-local-files).

### Cree un rol de base de datos y un usuario {#create-a-database-role-and-user}

1. Cree un [rol][4] de base de datos para la recopilación de registros, si aún no tiene uno. El rol debe:
    - Tener acceso de solo lectura, sin permisos para modificar o escribir datos.
    - Tener permiso para ejecutar las consultas de destino utilizadas para la recopilación de registros.
    - Estar limitado solo a las bases de datos, esquemas y tablas necesarios para su recopilación de registros.

    Por ejemplo, las siguientes instrucciones crean un rol con acceso de lectura al esquema `dbo`:

    ```sql
    CREATE ROLE opw_reader;
    GRANT SELECT ON SCHEMA::dbo TO opw_reader;
    ```
1. Cree un usuario de base de datos para el Worker:
    - **Autenticación de SQL Server**: Cree un inicio de sesión y un usuario de base de datos que sea miembro del rol. Para SQL Server local, el servidor debe usar el modo de autenticación de SQL Server y Windows.
    - **Microsoft Entra ID**: El servidor debe tener un administrador de Microsoft Entra. Cree un usuario de base de datos para la identidad de Microsoft Entra:

        ```sql
        CREATE USER [<identity>] FROM EXTERNAL PROVIDER;
        ```
1. Agregue el usuario al rol:

    ```sql
    ALTER ROLE opw_reader ADD MEMBER <user>;
    ```

### Valide la cadena de conexión {#validate-the-connection-string}

La cadena de conexión debe:

- Poder autenticarse usando el usuario del paso [Cree un rol de base de datos y un usuario](#create-a-database-role-and-user).
- Poder conectarse exitosamente a la base de datos desde el entorno en el que se ejecuta Observability Pipelines Worker.
    - El servidor que aloja al Worker debe poder acceder al puerto TCP del servidor, que es `1433` de forma predeterminada. Para Azure SQL Database, agregue una regla de firewall del servidor o use un punto de conexión privado.
- Ser una [cadena de conexión ADO.NET][3], como `Server=myServerAddress;Database=myDataBase;User Id=myUsername;Password=myPassword;Encrypt=True;TrustServerCertificate=False;`.
- Utilice el servidor, puerto, nombre de base de datos y mecanismo de autenticación correctos.
- Probarse antes de configurarla en Observability Pipelines para evitar fallos en tiempo de ejecución.

**Nota**: El cifrado está habilitado de forma predeterminada, por lo que el servidor del Worker debe confiar en el certificado TLS del servidor. Si el servidor no confía en el certificado, establezca `Server Certificate` en la cadena de conexión con la ruta del certificado del servidor. Solo para pruebas, puede establecer `TrustServerCertificate=True` en su lugar. Consulte [Campos de cadena de conexión ADO.NET admitidos](#supported-adonet-connection-string-fields) para obtener más información.

### Escriba, valide y pruebe consultas SQL {#write-validate-and-test-sql-queries}

Escriba y pruebe sus consultas SQL. Antes de configurar sus consultas en Observability Pipelines, valídelas con una [herramienta externa](#external-tools-for-validating-queries). [Almacene las consultas SQL en archivos locales](#store-the-sql-queries-in-local-files) para que el Worker las ejecute.

**Notas**:

- El Worker ejecuta solo consultas de solo lectura: sentencias `SELECT` y `SELECT DISTINCT` y expresiones de tabla comunes (`WITH ... SELECT`). Las consultas que modifican datos, como `INSERT`, `UPDATE`, `DELETE` y las sentencias DDL, se rechazan.
- Se admiten las consultas parametrizadas para la ejecución incremental. Consulte [Consultas incrementales](#incremental-queries) para obtener más información.
- Verifique que cada consulta se ejecute correctamente utilizando el rol de solo lectura y devuelva el esquema esperado.
- Para consultas incrementales, Datadog recomienda indexar la columna incremental. Sin un índice, SQL Server escanea toda la tabla en cada ejecución, lo que toma más tiempo y añade carga a la base de datos a medida que la tabla crece.

#### Herramientas externas para validar consultas {#external-tools-for-validating-queries}

Datadog recomienda estas herramientas para validar y probar consultas:

- Herramientas de terceros:
  - DBeaver
  - DataGrip
  - TablePlus
  - DbVisualizer
- Herramienta nativa de SQL Server: SQL Server Management Studio (SSMS)

### Almacene las consultas SQL en archivos locales {#store-the-sql-queries-in-local-files}

Almacene cada consulta SQL que el Worker ejecute en su propio archivo local.

**Notas**:

- Cada archivo de consulta SQL debe contener solo una instrucción, con un máximo de un punto y coma al final (`;`).
- Los archivos deben ser propiedad del grupo `observability-pipelines-worker` y del usuario `observability-pipelines-worker`, o al menos ser legibles por el grupo o el usuario.
- Los archivos deben estar en el directorio de datos de configuración, que es `/var/lib/observability-pipelines-worker/config/` de forma predeterminada. Consulte [Configuraciones avanzadas del Worker][2] para obtener más información.

## Configuración {#setup}

<div class="alert alert-danger">Para la gestión de secretos: ingrese solo los identificadores para la cadena de conexión de ADO.NET y, si corresponde, el secreto de cliente de autenticación de Azure y la contraseña del certificado. <b>No</b> ingrese los valores reales.</div>

Complete primero los [pasos de requisitos previos](#prerequisites). Luego, configure la fuente de SQL Server y sus variables de entorno cuando [configure una canalización][1]. Las instrucciones de esta sección son para configurar la fuente en la interfaz de usuario.

Después de seleccionar la fuente de SQL Server en la pipeline UI:

1. Ingrese el identificador para su cadena de conexión de ADO.NET. Si deja el campo en blanco, se utiliza el [valor predeterminado](#secret-defaults).
    - Consulte [Campos de cadena de conexión de ADO.NET admitidos](#supported-adonet-connection-string-fields) para obtener más información.
    - Si tiene varias fuentes de base de datos en la canalización, cada fuente debe usar un identificador único. Consulte [Uso de múltiples fuentes de base de datos en una canalización](#using-multiple-database-sources-in-a-pipeline) para obtener más información.
1. En el menú desplegable {{< ui >}}Authentication{{< /ui >}}, seleccione {{< ui >}}SQL Server authentication{{< /ui >}} o {{< ui >}}Microsoft Entra ID{{< /ui >}}. Si selecciona:
    - {{< ui >}}SQL Server authentication{{< /ui >}}: Su cadena de conexión debe contener un nombre de usuario y una contraseña.
    - {{< ui >}}Microsoft Entra ID{{< /ui >}}: Seleccione el método de autenticación de Azure que utilizará el Worker e ingrese sus credenciales. Consulte [Autenticación de Microsoft Entra ID](#microsoft-entra-id-authentication) para conocer los campos que requiere cada método.
        - **Nota**: La cadena de conexión no debe contener `User ID` ni `Password`. De lo contrario, la fuente fallará con el error `MSSQL auth strategy entra_id authenticates with the Azure credential: remove User ID and Password from the connection string`.
1. Establezca los parámetros de cada consulta SQL.
    1. Ingrese el nombre de su consulta. Los nombres de las consultas deben ser únicos dentro de cada fuente de SQL Server. Pueden tener hasta 64 caracteres y contener solo letras, números, guiones bajos (`_`) y guiones (`-`).
    1. Ingrese la ruta al archivo local que contiene la consulta SQL validada.
        - **Nota**: Las rutas de archivo son relativas al directorio de datos de configuración. Por ejemplo, si la ruta del archivo SQL es `/var/lib/observability-pipelines-worker/config/db_queries/query.sql`, ingrese la ruta `db_queries/query.sql`.
    1. Seleccione su tipo de consulta ({{< ui >}}Batch{{< /ui >}} o {{< ui >}}Incremental{{< /ui >}}). Consulte [Cómo ejecuta las consultas el Worker](#how-the-worker-runs-queries) para obtener más información.
        - Para {{< ui >}}Incremental{{< /ui >}}:
            1. Defina la [columna incremental](#incremental-columns).
            1. Establezca el [valor de punto de control](#checkpoint-values) inicial. Por ejemplo, `2000-01-01T00:00:00` para una columna de marca de tiempo.
    1. Defina la programación de su consulta mediante la sintaxis cron. Estos son ejemplos de sintaxis cron para diferentes horarios de consultas:
        | Horario de consulta             | Expresión cron |
        |----------------------------|-----------------|
        | En el minuto 17 de cada hora | `17 */1 * * *`  |
        | En el minuto 45 de cada hora | `45 * * * *`    |
        | Cada minuto               | `*/1 * * * *`   |
        | Diariamente a las 08:00             | `0 8 * * *`     |
    1. Haga clic en {{< ui >}}Add query{{< /ui >}} para agregar otra consulta. Consulte la sección [Consultas múltiples](#multiple-queries) para obtener más información.
1. (Opcional) En el campo {{< ui >}}Max connections{{< /ui >}}, ingrese la cantidad máxima de conexiones simultáneas que el Worker puede abrir a la base de datos. Si lo deja en blanco, la fuente utiliza una conexión por consulta, hasta 50. Consulte la sección [Consultas múltiples](#multiple-queries) para obtener más información.

{{< img src="observability_pipelines/sources/sql_server_source_config.png" alt="La configuración de la fuente de SQL Server con los campos de cadena de conexión, autenticación, consulta incremental y número máximo de conexiones." style="width:50%;" >}}

{{% observability_pipelines/secrets_env_var_note %}}

### Campos de cadena de conexión ADO.NET admitidos {#supported-adonet-connection-string-fields}

El Worker admite los siguientes campos para la cadena de conexión ADO.NET:

| Campo                      | Sinónimos                                       | Notas                                                                                         |
|----------------------------|------------------------------------------------|-----------------------------------------------------------------------------------------------|
| `Data Source`              | `Server`, `Address`, `Addr`, `Network Address` | Obligatorio. Utilice `host`, `host,port` o `tcp:host,port`. El puerto se establece de forma predeterminada en `1433`.           |
| `Initial Catalog`          | `Database`                                     |                                                                                               |
| `User ID`                  | `UID`, `User`                                  | Requerido para la autenticación de SQL Server. No debe establecerse para Microsoft Entra ID.               |
| `Password`                 | `PWD`                                          | Requerido para la autenticación de SQL Server. No debe establecerse para Microsoft Entra ID.               |
| `Encrypt`                  |                                                | `mandatory` (predeterminado; también `true` o `yes`), `optional` (también `false` o `no`), o `strict` (TDS 8.0). |
| `Trust Server Certificate` | `TrustServerCertificate`                       | Se establece de forma predeterminada en `false`. Se ignora cuando `Encrypt` es `strict`.                                      |
| `Host Name In Certificate` | `HostNameInCertificate`                        |                                                                                               |
| `Server Certificate`       | `ServerCertificate`                            | Ruta al archivo de certificado del servidor.                                                        |
| `Application Name`         | `App`                                          | Se establece de forma predeterminada en `Datadog Observability Pipelines Worker`.                                         |
| `Application Intent`       | `ApplicationIntent`                            | `ReadWrite` (predeterminado) o `ReadOnly`.                                                          |
| `Multi Subnet Failover`    | `MultiSubnetFailover`                          | Se establece de forma predeterminada en `false`.                                                                          |
| `Workstation ID`           | `WSID`                                         |                                                                                               |
| `Packet Size`              |                                                | En bytes.                                                                                     |

Por lo general, puede usar una cadena de conexión del portal de Azure tal cual.

El Worker registra una advertencia e ignora los siguientes campos de la cadena de conexión:
- Campos que no reconoce, como `Persist Security Info` o `MultipleActiveResultSets`.
- Campos cuyos valores el Worker toma de la configuración de la fuente. Estas incluyen `Connect Timeout`, `Connection Timeout`, `Timeout`, `Command Timeout`, `Pooling`, `Min Pool Size`, `Max Pool Size`, `Authentication`, `Integrated Security` y `Trusted_Connection`.
  - En la configuración de la fuente, use {{< ui >}}Max connections{{< /ui >}} para establecer el tamaño del grupo de conexiones y el menú desplegable {{< ui >}}Authentication{{< /ui >}} para seleccionar el método de autenticación. Consulte [Configuración](#setup) para obtener más información.

El Worker devuelve un error si la cadena de conexión contiene un valor no válido para `Encrypt`, `Trust Server Certificate`, `Application Intent`, `Multi Subnet Failover` o `Packet Size`.

### Autenticación de Microsoft Entra ID {#microsoft-entra-id-authentication}

Los campos de credenciales para la autenticación de Microsoft Entra ID dependen del método de autenticación de Azure que seleccione.

{{% collapse-content title="CLI de Azure" level="h4" expanded=false id="azure-cli" %}}

El método de autenticación de Azure CLI utiliza las credenciales de la cuenta con la que se inició sesión en [Azure CLI][9] en el servidor donde se ejecuta el Worker. No se requieren campos adicionales.

{{% /collapse-content %}}

{{% collapse-content title="Certificado de cliente" level="h4" expanded=false id="client-certificate" %}}

El método de autenticación de certificado de cliente utiliza un ID de cliente y un certificado de una [aplicación de Microsoft Entra (entidad de servicio)][10]. Configure los siguientes campos:

- **Client ID**: Ingrese el ID de cliente de su aplicación de Microsoft Entra.
- **Tenant ID**: Ingrese su ID de inquilino de Microsoft Entra.
- **Certificate Path**: Ingrese la ruta al archivo de certificado PKCS12 (`.pfx`) que contiene la clave privada RSA, como `path/to/certificate.pfx`.
- (Opcional) **Certificate Password**: Si el certificado está protegido con contraseña, ingrese el identificador que hace referencia a la contraseña del certificado. **No** ingrese el valor real. Si deja el campo en blanco, se utiliza el valor [predeterminado](#secret-defaults).

{{% /collapse-content %}}

{{% collapse-content title="Secreto de cliente" level="h4" expanded=false id="client-secret" %}}

El método de autenticación de secreto de cliente utiliza un ID de cliente y un secreto de cliente de una [aplicación de Microsoft Entra (entidad de servicio)][10]. Configure los siguientes campos:

- **Client ID**: Ingrese el ID de cliente de su aplicación de Microsoft Entra.
- **Tenant ID**: Ingrese su ID de inquilino de Microsoft Entra.
- **Client Secret**: Ingrese el identificador que hace referencia al secreto de cliente de su aplicación de Microsoft Entra. **No** ingrese el valor real. Si deja el campo en blanco, se utiliza el valor [predeterminado](#secret-defaults).

{{% /collapse-content %}}

{{% collapse-content title="Identidad administrada" level="h4" expanded=false id="managed-identity" %}}

El método de autenticación de identidad administrada utiliza una [identidad administrada de Azure][11] asignada al recurso donde se ejecuta el Worker. Configure los siguientes campos:

- (Opcional) **User-Assigned Managed Identity ID**: Ingrese el ID de la identidad administrada asignada por el usuario que desea utilizar. Si deja el campo en blanco, se utiliza la identidad administrada asignada por el sistema.
- (Opcional) **User-Assigned Managed Identity ID Type**: Seleccione el tipo de ID que ingresó para la identidad administrada asignada por el usuario: **Client ID**, **Object ID** o **Resource ID**. El valor predeterminado es **Client ID**.

{{% /collapse-content %}}

{{% collapse-content title="Identidad administrada (aserción de cliente)" level="h4" expanded=false id="managed-identity-client-assertion" %}}

El método de autenticación de identidad administrada (aserción de cliente) utiliza una identidad administrada para obtener una aserción de cliente. La aserción de cliente se intercambia por un token de acceso para la aplicación de destino. Configure los siguientes campos:

- **Client Assertion Client ID**: Ingrese el ID de cliente de la aplicación de destino.
- **Client Assertion Tenant ID**: Ingrese el ID de inquilino de la aplicación de destino.
- (Opcional) **User-Assigned Managed Identity ID**: Ingrese el ID de la identidad administrada asignada por el usuario que desea utilizar. Si deja el campo en blanco, se utiliza la identidad administrada asignada por el sistema.
- (Opcional) **User-Assigned Managed Identity ID Type**: Seleccione el tipo de ID que ingresó para la identidad administrada asignada por el usuario: **Client ID**, **Object ID** o **Resource ID**. El valor predeterminado es **Client ID**.

{{% /collapse-content %}}

{{% collapse-content title="Identidad de carga de trabajo" level="h4" expanded=false id="workload-identity" %}}

El método de autenticación de identidad de carga de trabajo utiliza un token federado de [Microsoft Entra Workload ID][12], como un token de cuenta de servicio de Kubernetes, para autenticarse. Configure los siguientes campos:

- (Opcional) **Client ID**: Ingrese el ID de cliente de su aplicación de Microsoft Entra o identidad administrada. Si deja el campo en blanco, se utiliza la variable de entorno `AZURE_CLIENT_ID`.
- (Opcional) **Tenant ID**: Ingrese su ID de inquilino de Microsoft Entra. Si deja el campo en blanco, se utiliza la variable de entorno `AZURE_TENANT_ID`.
- (Opcional) **Token File Path**: Ingrese la ruta al archivo que contiene el token de cuenta de servicio de Kubernetes, como `/var/run/secrets/azure/tokens/azure-identity-token`. Si deja el campo en blanco, se utiliza la variable de entorno `AZURE_FEDERATED_TOKEN_FILE`.

{{% /collapse-content %}}

## Uso de múltiples fuentes de base de datos en una canalización {#using-multiple-database-sources-in-a-pipeline}

Puede agregar múltiples fuentes de SQL Server u otras fuentes de base de datos a una canalización. Cada fuente de base de datos debe utilizar un identificador único para su cadena de conexión. Si dos fuentes de base de datos utilizan el mismo identificador, o ambas utilizan el identificador predeterminado `SOURCE_DATABASE_CONNECTION_STRING`, utilizan la misma cadena de conexión.

Para cada fuente de base de datos, ingrese un identificador diferente en el campo de cadena de conexión. Luego, almacene cada cadena de conexión bajo su propio identificador:

- **Secrets Management**: Almacene cada cadena de conexión en su gestor de secretos con el identificador que ingresó, como `SQLSERVER_ORDERS_CONNECTION_STRING` y `SQLSERVER_BILLING_CONNECTION_STRING`.
- **Variables de entorno**: Establezca una variable de entorno para cada cadena de conexión. La variable de entorno es el identificador que ingresó precedido por `DD_OP_`. Por ejemplo, si ingresó `SQLSERVER_ORDERS_CONNECTION_STRING` y `SQLSERVER_BILLING_CONNECTION_STRING` como identificadores, establezca estas variables de entorno:

  ```
  DD_OP_SQLSERVER_ORDERS_CONNECTION_STRING=Server=orders-db.example.com;Database=orders;User Id=myUsername;Password=myPassword;Encrypt=True;TrustServerCertificate=False;
  DD_OP_SQLSERVER_BILLING_CONNECTION_STRING=Server=billing-db.example.com;Database=billing;User Id=myUsername;Password=myPassword;Encrypt=True;TrustServerCertificate=False;
  ```

Si sus fuentes de SQL Server utilizan credenciales de Microsoft Entra ID diferentes, utilice también un identificador único para el secreto de cliente o la contraseña de certificado de cada fuente. De lo contrario, las fuentes utilizan el mismo secreto de cliente o la misma contraseña de certificado.

## Valores predeterminados de Secret {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Gestión de secretos" %}}

- Identificador de la cadena de conexión de ADO.NET:
	- Hace referencia a la cadena de conexión de ADO.NET que contiene los parámetros necesarios, como el servidor, el puerto, el nombre de la base de datos y las credenciales, para conectarse a una base de datos.
	- El identificador predeterminado es `SOURCE_DATABASE_CONNECTION_STRING`.
- Identificador de contraseña de certificado de cliente de Azure para el método de autenticación de [certificado de cliente](#client-certificate):
	- Hace referencia a la contraseña del archivo de certificado PKCS12 si el certificado está protegido con contraseña.
	- El identificador predeterminado es `SOURCE_DATABASE_CERTIFICATE_PASSWORD`.
- Identificador de secreto de cliente de Azure para el método de autenticación de [secreto de cliente](#client-secret):
	- Hace referencia al secreto de cliente de su aplicación de Microsoft Entra.
	- El identificador predeterminado es `SOURCE_DATABASE_CLIENT_SECRET`.

{{% /tab %}}

{{% tab "Variables de entorno" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sql_server %}}

{{% /tab %}}
{{< /tabs >}}

## Límites y requisitos {#limits-and-requirements}

### Worker y canalizaciones {#worker-and-pipelines}

#### Requisitos de ejecución de nodo único {#single-node-execution-requirements}

{{% observability_pipelines/database_source/single_node_execution source="SQL Server" %}}

### Administrar credenciales e IAM externamente {#manage-credentials-and-iam-externally}

{{% observability_pipelines/database_source/manage_credentials_externally %}}

## Métricas de salud {#health-metrics}

Para [métricas de componente][5] y las [métricas de búfer de fuente][6] emitidas por todas las fuentes, consulte la documentación de [Pipelines Usage Metrics][7]. Para filtrar o agrupar por métricas de fuente de base de datos, utilice la etiqueta `component_type:database`.

### Métricas de punto de control {#checkpoint-metrics}

La fuente de SQL Server también emite estas métricas para cada consulta incremental y las etiqueta con `query_name`.

{{% observability_pipelines/database_source/checkpoint_metrics %}}

#### Supervisar el progreso del punto de control {#monitor-checkpoint-progress}

{{% observability_pipelines/database_source/monitor_checkpoint_progress %}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /es/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/
[3]: https://learn.microsoft.com/en-us/dotnet/framework/data/adonet/connection-string-syntax
[4]: https://learn.microsoft.com/en-us/sql/t-sql/statements/create-role-transact-sql
[5]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[6]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#source-buffer-metrics
[7]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[8]: /es/observability_pipelines/configuration/install_the_worker/?platform=kubernetes#persistence-and-pod-scheduling
[9]: https://learn.microsoft.com/en-us/cli/azure/authenticate-azure-cli
[10]: https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals
[11]: https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview
[12]: https://learn.microsoft.com/en-us/entra/workload-id/workload-identities-overview
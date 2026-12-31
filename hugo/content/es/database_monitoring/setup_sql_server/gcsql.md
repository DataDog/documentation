---
description: Instale y configure Database Monitoring para SQL Server administrado
  en Google Cloud SQL
further_reading:
- link: /integrations/sqlserver/
  tag: Documentación
  text: Integración de SQL Server
- link: /database_monitoring/guide/sql_deadlock/
  tag: Documentación
  text: Configure Deadlock Monitoring
- link: /database_monitoring/guide/sql_extended_events/
  tag: Documentación
  text: Configure la recopilación de consultas completadas y errores de consultas
- link: /database_monitoring/guide/parameterized_queries/
  tag: Documentación
  text: Captura de valores de parámetros de consultas SQL
- link: /database_monitoring/guide/sql_real_execution_plans/
  tag: Documentación
  text: Recopilación de planes de ejecución reales
title: Configuración de Database Monitoring para SQL Server administrado en Google
  Cloud SQL
---
Database Monitoring proporciona una visibilidad profunda de sus bases de datos Microsoft SQL Server al exponer métricas de consultas, muestras de consultas, planes de ejecución, estados de bases de datos, conmutaciones por error y eventos.

Complete los siguientes pasos para habilitar Database Monitoring con su base de datos:

1. [Otorgue al Agent acceso a la base de datos](#grant-the-agent-access)
2. [Instale y configure el Agent](#install-and-configure-the-agent)
3. [Instale la integración de Cloud SQL](#install-the-cloud-sql-integration)

## Antes de comenzar {#before-you-begin}

Versiones de SQL Server compatibles
: 2014, 2016, 2017, 2019, 2022, 2025 (requiere Agent 7.79+)

{{% dbm-sqlserver-before-you-begin %}}

## Otorgue al Agent acceso {#grant-the-agent-access}

El Datadog Agent requiere acceso de solo lectura al servidor de base de datos para recopilar estadísticas y consultas.

Cree un usuario `datadog` [en la instancia de Cloud SQL][1].

Para mantener el acceso de solo lectura para el Agent, elimine el usuario `datadog` del `CustomerDbRootRole` predeterminado. En su lugar, otorgue solo los permisos explícitos requeridos por el Agent.

```SQL
GRANT VIEW SERVER STATE to datadog as CustomerDbRootRole;
GRANT VIEW ANY DEFINITION to datadog as CustomerDbRootRole;
ALTER SERVER ROLE CustomerDbRootRole DROP member datadog;
```

Cree el usuario `datadog` en cada base de datos de aplicación adicional:

```SQL
USE [database_name];
CREATE USER datadog FOR LOGIN datadog;
```

Esto es necesario porque Google Cloud SQL no permite otorgar `CONNECT ANY DATABASE`. El Datadog Agent necesita conectarse a cada base de datos para recopilar estadísticas de E/S de archivos específicas de la base de datos.

## Instale y configure el Agent {#install-and-configure-the-agent}

Google Cloud no otorga acceso directo al servidor, por lo que el Datadog Agent debe instalarse en un servidor independiente desde el que pueda comunicarse con el servidor de SQL Server. Existen varias opciones para instalar y ejecutar el Agent.

{{< tabs >}}
{{% tab "Servidor de Windows" %}}
Para comenzar a recopilar telemetría de SQL Server, primero [instale el Datadog Agent][1].

Cree el archivo de configuración del Agent para SQL Server `C:\ProgramData\Datadog\conf.d\sqlserver.d\conf.yaml`. Consulte el [archivo de configuración de ejemplo][2] para ver todas las opciones de configuración disponibles.

```yaml
init_config:
instances:
  - dbm: true
    host: '<HOSTNAME>,<PORT>'
    username: datadog
    password: '<PASSWORD>'
    connector: adodbapi
    provider: MSOLEDBSQL
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
    # After adding your project and instance, configure the Datadog Google Cloud (GCP) integration to pull additional cloud data such as CPU, Memory, etc.
    gcp:
      project_id: '<PROJECT_ID>'
      instance_id: '<INSTANCE_ID>'
```

Consulte la [especificación de la integración de SQL Server][3] para obtener información adicional sobre cómo configurar los campos `project_id` y `instance_id`.

Para utilizar [Windows Authentication][4], configure `connection_string: "Trusted_Connection=yes"` y omita los campos `username` y `password`.

Utilice las etiquetas `service` y `env` para vincular su telemetría de base de datos con otra telemetría a través de un esquema de etiquetado común. Consulte [Unified Service Tagging][5] sobre cómo se usan estas etiquetas en Datadog.

### Almacene su contraseña de forma segura {#securely-store-your-password}
{{% dbm-secret %}}

### Controladores compatibles {#supported-drivers}

#### Microsoft ADO {#microsoft-ado}

El proveedor [ADO][6] recomendado es [Microsoft OLE DB Driver][7]. Asegúrese de que el controlador esté instalado en el servidor donde se ejecuta el Agent.

```yaml
connector: adodbapi
adoprovider: MSOLEDBSQL19  # Replace with MSOLEDBSQL for versions 18 and lower
```

Los otros dos proveedores, `SQLOLEDB` y `SQLNCLI`, se consideran obsoletos según Microsoft y ya no deben utilizarse.

#### ODBC {#odbc}

El controlador ODBC recomendado es [Microsoft ODBC Driver][8]. A partir del Agent 7.51, ODBC Driver 18 for SQL Server se incluye en el Agent para Linux. Para Windows, asegúrese de que el controlador esté instalado en el servidor donde se ejecuta el Agent.

```yaml
connector: odbc
driver: 'ODBC Driver 18 for SQL Server'
```

Una vez completada toda la configuración del Agent, [reinicie el Datadog Agent][9].

### Validar {#validate}

[Ejecute el subcomando status del Agent][10] y busque `sqlserver` en la sección **Checks**. Navegue a la página [Databases][11] en Datadog para comenzar.


[1]: https://app.datadoghq.com/account/settings/agent/latest?platform=windows
[2]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[3]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L324-L351
[4]: https://docs.microsoft.com/en-us/sql/relational-databases/security/choose-an-authentication-mode
[5]: /es/getting_started/tagging/unified_service_tagging
[6]: https://docs.microsoft.com/en-us/sql/ado/microsoft-activex-data-objects-ado
[7]: https://docs.microsoft.com/en-us/sql/connect/oledb/oledb-driver-for-sql-server
[8]: https://docs.microsoft.com/en-us/sql/connect/odbc/download-odbc-driver-for-sql-server
[9]: /es/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[10]: /es/agent/configuration/agent-commands/#agent-status-and-information
[11]: https://app.datadoghq.com/databases
{{% /tab %}}
{{% tab "Servidor Linux" %}}
Para comenzar a recopilar telemetría de SQL Server, primero [instale el Datadog Agent][1].

En Linux, el Datadog Agent requiere además la instalación de un controlador ODBC SQL Server; por ejemplo, el [Microsoft ODBC driver][2]. Una vez instalado un controlador ODBC para SQL Server, copie los archivos `odbc.ini` y `odbcinst.ini` en la carpeta `/opt/datadog-agent/embedded/etc`.

Utilice el conector `odbc` y especifique el controlador adecuado como se indica en el archivo `odbcinst.ini`.

Cree el archivo de configuración del Agent para SQL Server `/etc/datadog-agent/conf.d/sqlserver.d/conf.yaml`. Consulte el [archivo de configuración de ejemplo][3] para ver todas las opciones de configuración disponibles.

```yaml
init_config:
instances:
  - dbm: true
    host: '<HOSTNAME>,<PORT>'
    username: datadog
    password: 'ENC[datadog_user_database_password]'
    connector: odbc
    driver: '<Driver from the `odbcinst.ini` file>'
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
    # After adding your project and instance, configure the Datadog Google Cloud (GCP) integration to pull additional cloud data such as CPU, Memory, etc.
    gcp:
      project_id: '<PROJECT_ID>'
      instance_id: '<INSTANCE_ID>'
```

Consulte la [especificación de la integración de SQL Server][4] para obtener información adicional sobre cómo configurar los campos `project_id` y `instance_id`.

Utilice las etiquetas `service` y `env` para vincular la telemetría de su base de datos con otra telemetría a través de un esquema de etiquetado común. Consulte [Unified Service Tagging][5] sobre cómo se usan estas etiquetas en Datadog.

Una vez completada toda la configuración del Agent, [reinicie el Datadog Agent][6].

### Validar {#validate-1}

[Ejecute el subcomando status del Agent][7] y busque `sqlserver` en la sección **Checks**. Navegue a la página [Databases][8] en Datadog para comenzar.


[1]: https://app.datadoghq.com/account/settings/agent/latest
[2]: https://docs.microsoft.com/en-us/sql/connect/odbc/linux-mac/installing-the-microsoft-odbc-driver-for-sql-server
[3]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[4]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L324-L351
[5]: /es/getting_started/tagging/unified_service_tagging
[6]: /es/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[7]: /es/agent/configuration/agent-commands/#agent-status-and-information
[8]: https://app.datadoghq.com/databases
{{% /tab %}}
{{% tab "Docker" %}}
Para configurar el Database Monitoring Agent que se ejecuta en un container Docker, establezca las [Autodiscovery Integration Templates][1] como etiquetas de Docker en su contenedor del Agent.

**Nota**: El Agent debe tener permiso de lectura en el socket de Docker para que funcione Autodiscovery de etiquetas.

Reemplace los valores para que coincidan con su cuenta y entorno. Consulte el [archivo de configuración de ejemplo][2] para ver todas las opciones de configuración disponibles.

```bash
export DD_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
export DD_AGENT_VERSION=<AGENT_VERSION>

docker run -e "DD_API_KEY=${DD_API_KEY}" \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -l com.datadoghq.ad.check_names='["sqlserver"]' \
  -l com.datadoghq.ad.init_configs='[{}]' \
  -l com.datadoghq.ad.instances='[{
    "dbm": true,
    "host": "<HOSTNAME>",
    "port": <SQL_PORT>,
    "connector": "odbc",
    "driver": "ODBC Driver 18 for SQL Server",
    "username": "datadog",
    "password": "<PASSWORD>",
    "tags": [
      "service:<CUSTOM_SERVICE>"
      "env:<CUSTOM_ENV>"
    ],
    "gcp": {
      "project_id": "<PROJECT_ID>",
      "instance_id": "<INSTANCE_ID>"
    }
  }]' \
  registry.datadoghq.com/agent:${DD_AGENT_VERSION}
```

Consulte la [especificación de la integración de SQL Server][3] para obtener información adicional sobre cómo configurar los campos `project_id` y `instance_id`.

Utilice las etiquetas `service` y `env` para vincular la telemetría de su base de datos con otra telemetría a través de un esquema de etiquetado común. Consulte [Unified Service Tagging][4] para saber cómo se usan estas etiquetas en Datadog.

### Validar {#validate-2}

[Ejecute el subcomando status del Agent][5] y busque `sqlserver` en la sección **Checks**. Como alternativa, vaya a la página [Databases][6] en Datadog para comenzar.

[1]: /es/agent/faq/template_variables/
[2]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[3]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L324-L351
[4]: /es/getting_started/tagging/unified_service_tagging
[5]: /es/agent/configuration/agent-commands/#agent-status-and-information
[6]: https://app.datadoghq.com/databases
{{% /tab %}}
{{% tab "Kubernetes" %}}
Si está utilizando un clúster de Kubernetes, utilice el [Datadog Cluster Agent][1] para Database Monitoring. Si las verificaciones de clúster aún no están habilitadas, [siga estas instrucciones][2] para habilitarlas antes de continuar.

### Operador {#operator}

Siga los pasos a continuación para configurar la integración de SQL Server, utilizando las [instrucciones del Operador en Kubernetes e Integrations][6] como referencia.

1. Cree o actualice el archivo `datadog-agent.yaml` con la siguiente configuración:

    ```yaml
    apiVersion: datadoghq.com/v2alpha1
    kind: DatadogAgent
    metadata:
      name: datadog
    spec:
      global:
        clusterName: <CLUSTER_NAME>
        site: <DD_SITE>
        credentials:
          apiSecret:
            secretName: datadog-agent-secret
            keyName: api-key

      features:
        clusterChecks:
          enabled: true

      override:
        nodeAgent:
          image:
            name: agent
            tag: <AGENT_VERSION>

        clusterAgent:
          extraConfd:
            configDataMap:
              sqlserver.yaml: |-
                cluster_check: true # Required for cluster checks
                init_config:
                instances:
                - host: <HOSTNAME>,<PORT>
                  username: datadog
                  password: 'ENC[datadog_user_database_password]'
                  connector: 'odbc'
                  driver: 'ODBC Driver 18 for SQL Server'
                  dbm: true
                  # Optional: For additional tags
                  tags:
                    - 'service:<CUSTOM_SERVICE>'
                    - 'env:<CUSTOM_ENV>'
                  # After adding your project and instance, configure the Datadog Google Cloud (GCP) integration to pull additional cloud data such as CPU, Memory, etc.
                  gcp:
                    project_id: '<PROJECT_ID>'
                    instance_id: '<INSTANCE_ID>'
    ```

2. Aplique los cambios al Datadog Operator utilizando el siguiente comando:

    ```shell
    kubectl apply -f datadog-agent.yaml
    ```

### Helm {#helm}

Complete los siguientes pasos para instalar el [Datadog Cluster Agent][1] en su clúster de Kubernetes. Reemplace los valores para que coincidan con su cuenta y entorno.

1. Complete las [instrucciones de instalación del Datadog Agent][3] para Helm.
2. Actualice su archivo de configuración YAML (`datadog-values.yaml` en las instrucciones de instalación del Cluster Agent) para incluir lo siguiente:
    ```yaml
    clusterAgent:
      confd:
        sqlserver.yaml: |-
          cluster_check: true
          init_config:
          instances:
          - dbm: true
            host: <HOSTNAME>,<PORT>
            username: datadog
            password: 'ENC[datadog_user_database_password]'
            connector: 'odbc'
            driver: 'ODBC Driver 18 for SQL Server'
            # Optional: For additional tags
            tags:
              - 'service:<CUSTOM_SERVICE>'
              - 'env:<CUSTOM_ENV>'
            # After adding your project and instance, configure the Datadog Google Cloud (GCP) integration to pull additional cloud data such as CPU, Memory, etc.
            gcp:
              project_id: '<PROJECT_ID>'
              instance_id: '<INSTANCE_ID>'

    clusterChecksRunner:
      enabled: true
    ```

3. Implemente el Agent con el archivo de configuración anterior desde la línea de comandos:
    ```shell
    helm install datadog-agent -f datadog-values.yaml datadog/datadog
    ```

<div class="alert alert-info">
Para Windows, añada <code>--set targetSystem=windows</code> al <code>helm install</code> comando.
</div>

### Configure con archivos montados {#configure-with-mounted-files}

Para configurar una comprobación de clúster con un archivo de configuración montado, monte el archivo de configuración en el container del Cluster Agent en la ruta: `/conf.d/sqlserver.yaml`:

```yaml
cluster_check: true  # Make sure to include this flag
init_config:
instances:
  - dbm: true
    host: <HOSTNAME>,<PORT>
    username: datadog
    password: 'ENC[datadog_user_database_password]'
    connector: 'odbc'
    driver: 'ODBC Driver 18 for SQL Server'
    # Optional: For additional tags
    tags:
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
    # After adding your project and instance, configure the Datadog Google Cloud (GCP) integration to pull additional cloud data such as CPU, Memory, etc.
    gcp:
      project_id: '<PROJECT_ID>'
      instance_id: '<INSTANCE_ID>'
```

### Configure con anotaciones de servicio de Kubernetes {#configure-with-kubernetes-service-annotations}

En lugar de montar un archivo, puede declarar la configuración de la instancia como un servicio de Kubernetes. Para configurar esta verificación para un Agent que se ejecuta en Kubernetes, cree un servicio utilizando la siguiente sintaxis:


```yaml
apiVersion: v1
kind: Service
metadata:
  name: sqlserver-datadog-check-instances
  annotations:
    ad.datadoghq.com/service.check_names: '["sqlserver"]'
    ad.datadoghq.com/service.init_configs: '[{}]'
    ad.datadoghq.com/service.instances: |
      [
        {
          "dbm": true,
          "host": "<HOSTNAME>,<PORT>",
          "username": "datadog",
          "password": "ENC[datadog_user_database_password]",
          "connector": "odbc",
          "driver": "ODBC Driver 18 for SQL Server",
          "tags": ["service:<CUSTOM_SERVICE>", "env:<CUSTOM_ENV>"],
          "gcp": {
            "project_id": "<PROJECT_ID>",
            "instance_id": "<INSTANCE_ID>"
          }
        }
      ]
spec:
  ports:
  - port: 1433
    protocol: TCP
    targetPort: 1433
    name: sqlserver
```

Consulte la [especificación de la integración de SQL Server][4] para obtener información adicional sobre cómo configurar los campos `project_id` y `instance_id`.

El Cluster Agent registra automáticamente esta configuración y comienza a ejecutar la verificación de SQL Server.

Para evitar exponer la contraseña del usuario `datadog` en texto plano, utilice el [paquete de gestión de secretos][5] del Agent y declare la contraseña utilizando la sintaxis `ENC[]`.

[1]: /es/agent/cluster_agent
[2]: /es/agent/cluster_agent/clusterchecks/
[3]: /es/containers/kubernetes/installation/?tab=helm#installation
[4]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L324-L351
[5]: /es/agent/configuration/secrets-management
[6]: /es/containers/kubernetes/integrations/?tab=datadogoperator
{{% /tab %}}
{{< /tabs >}}

## Ejemplos de configuraciones de Agent {#example-agent-configurations}
{{% dbm-sqlserver-agent-config-examples %}}

## Instale la integración de Google Cloud SQL {#install-the-google-cloud-sql-integration}

Para recopilar métricas de base de datos más completas de Google Cloud SQL, instale la [integración de Google Cloud SQL][2].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://cloud.google.com/sql/docs/sqlserver/create-manage-users#creating
[2]: /es/integrations/google_cloudsql
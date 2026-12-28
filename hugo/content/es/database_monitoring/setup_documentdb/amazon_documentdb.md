---
title: Configuración de Database Monitoring para Amazon DocumentDB
---
Database Monitoring ofrece información integral sobre sus bases de datos de Amazon DocumentDB (con compatibilidad con MongoDB) al proporcionar acceso a métricas críticas, muestras de operaciones, planes de ejecución y cambios en el estado de replicación. Para aprovechar Database Monitoring para Amazon DocumentDB, asegúrese de que el Datadog Agent esté instalado y configurado para conectarse a sus instancias de Amazon DocumentDB. Esta guía describe los pasos para configurar Database Monitoring para Amazon DocumentDB.

## Antes de comenzar {#before-you-begin}

Versiones principales de Amazon DocumentDB compatibles
: 4.0.0 (solo para Agent 7.84.x o versiones anteriores), 5.0.0<br /><br />
**Nota**: El Agent 7.85.0 y las versiones posteriores requieren Amazon DocumentDB 5.0.0 o una versión posterior. Para monitorear un clúster 4.0.0, utilice el Agent 7.84.x.

Tipos de clúster de Amazon DocumentDB compatibles
: Clústeres basados en instancias.<br /><br />
**Nota**: Amazon DocumentDB Elastic cluster no es compatible.

{{% dbm-documentdb-before-you-begin %}}

## Configuración {#setup}

Para habilitar Database Monitoring para su base de datos:

1. [Otorgue al Agent acceso a sus instancias de Amazon DocumentDB](#grant-the-agent-access-to-your-amazon-documentdb-instances)
2. [Instale y configure el Agent](#install-and-configure-the-agent)
3. [(Opcional) Instale la integración de Amazon DocumentDB](#install-the-amazon-documentdb-integration)

### Otorgue al Agent acceso a sus instancias de Amazon DocumentDB {#grant-the-agent-access-to-your-amazon-documentdb-instances}

El Datadog Agent requiere acceso de solo lectura a la instancia de Amazon DocumentDB para recopilar estadísticas y consultas.

En un shell de Mongo, autentíquese en el nodo principal del conjunto de réplicas, cree un usuario de solo lectura para el Datadog Agent en la base de datos `admin` y otorgue los permisos necesarios:

{{< code-block lang="shell" >}}

# Authenticate as the admin user.

use admin
db.auth("admin", "<YOUR_AMAZON_DOCUMENTDB_ADMIN_PASSWORD>")

# Create the user for the Datadog Agent.

db.createUser({
"user": "datadog",
"pwd": "<UNIQUE_PASSWORD>",
"roles": [
{ role: "read", db: "admin" },
{ role: "read", db: "local" },
{ role: "clusterMonitor", db: "admin" }
]
})
{{< /code-block >}}

Otorgue permisos adicionales al usuario `datadog` en las bases de datos que desea monitorear:

{{< code-block lang="shell" >}}
db.grantRolesToUser("datadog", [
{ role: "read", db: "mydatabase" },
{ role: "read", db: "myotherdatabase" }
])
{{< /code-block >}}

Como alternativa, puede otorgar el rol `readAnyDatabase` al usuario `datadog` en la base de datos `admin` para monitorear todas las bases de datos:

{{< code-block lang="shell" >}}
db.grantRolesToUser("datadog", [
{ role: "readAnyDatabase", db: "admin" }
])
{{< /code-block >}}

### Almacene su contraseña de forma segura {#securely-store-your-password}

{{% dbm-secret %}}

### Instale y configure el Agent {#install-and-configure-the-agent}

Para monitorear su clúster de Amazon DocumentDB, debe instalar y configurar el Datadog Agent en un servidor que pueda [acceder de forma remota][1] a su clúster de Amazon DocumentDB. Este servidor puede ser un servidor Linux, un contenedor Docker o un pod de Kubernetes.

#### Cree el archivo de configuración {#create-the-configuration-file}

{{% dbm-amazon-documentdb-agent-config-replica-set %}}

Si instaló la [integración de Amazon DocumentDB][3] para enriquecer las instancias
con telemetría de la integración de Amazon DocumentDB, agregue esta sección a su configuración:

```yaml
## @param aws - mapping - optional
## This block defines the configuration for Amazon DocumentDB instances.
## These values are only applied when `dbm: true` option is set.
#
aws:
    ## @param instance_endpoint - string - optional
    ## Equal to the Endpoint.Address of the instance the Agent is connecting to.
    ## This value is optional if the value of `host` is already configured to the instance endpoint.
    ##
    ## For more information on instance endpoints,
    ## see the AWS docs https://docs.aws.amazon.com/documentdb/latest/developerguide/API_Endpoint.html
    #
    instance_endpoint: <AMAZON_DOCUMENTDB_ENDPOINT>
    ## @param cluster_identifier - string - optional
    ## Equal to the cluster identifier of the instance the Agent is connecting to.
    ## This value is optional if the value of `cluster_name` is already configured to the cluster identifier.
    ##
    ## For more information on cluster identifiers,
    ## see the AWS docs https://docs.aws.amazon.com/documentdb/latest/developerguide/API_DBCluster.html
    #
    cluster_identifier: <AMAZON_DOCUMENTDB_CLUSTER_IDENTIFIER>
```

#### Configure el Agent {#set-up-the-agent}

{{< tabs >}}
{{% tab "Servidor Linux" %}}
{{% dbm-mongodb-agent-setup-linux %}}
{{% /tab %}}
{{% tab "Docker" %}}
{{% dbm-mongodb-agent-setup-docker %}}
{{% /tab %}}
{{% tab "Kubernetes" %}}
{{% dbm-mongodb-agent-setup-kubernetes %}}
{{% /tab %}}
{{< /tabs >}}

### Instale la integración de Amazon DocumentDB {#install-the-amazon-documentdb-integration}

Para recopilar métricas de base de datos más completas de Amazon DocumentDB, instale la [integración de Amazon DocumentDB][3] (opcional).

## Datos recopilados {#data-collected}

### Métricas {#metrics}

Consulte la [documentación de la integración][2] para obtener una lista completa de las métricas recopiladas por la integración.

{{% dbm-amazon-documentdb-agent-data-collected %}}

[1]: /es/account_management/api-app-keys/
[2]: /es/integrations/mongo/?tab=replicaset#metrics
[3]: /es/integrations/amazon_documentdb/
[4]: /es/integrations/amazon_documentdb/#metrics
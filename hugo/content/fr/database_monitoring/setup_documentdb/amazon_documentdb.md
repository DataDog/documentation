---
title: Configuration de Database Monitoring pour Amazon DocumentDB
---
Database Monitoring offre des informations complètes sur vos bases de données Amazon DocumentDB (avec compatibilité MongoDB) en fournissant un accès à des métriques critiques, des échantillons d'opérations, des plans d'exécution et des changements d'état de réplication. Pour tirer pleinement parti de Database Monitoring pour Amazon DocumentDB, assurez-vous que le Datadog Agent est installé et configuré pour se connecter à vos instances Amazon DocumentDB. Ce guide décrit les étapes pour configurer Database Monitoring pour Amazon DocumentDB.

## Avant de commencer {#before-you-begin}

Versions majeures d'Amazon DocumentDB prises en charge
: 4.0.0 (Agent 7.84.x ou version antérieure uniquement), 5.0.0<br /><br />
**Remarque**: L'Agent 7.85.0 et les versions ultérieures nécessitent Amazon DocumentDB 5.0.0 ou une version ultérieure. Pour surveiller un cluster 4.0.0, utilisez l'Agent 7.84.x.

Types de clusters Amazon DocumentDB pris en charge
: clusters basés sur des instances.<br /><br />
**Remarque** : le cluster Amazon DocumentDB Elastic n'est pas pris en charge.

{{% dbm-documentdb-before-you-begin %}}

## Configuration {#setup}

Pour activer Database Monitoring pour votre base de données :

1. [Accorder à l'Agent l'accès à vos instances Amazon DocumentDB](#grant-the-agent-access-to-your-amazon-documentdb-instances)
2. [Installer et configurer l'Agent](#install-and-configure-the-agent)
3. [(Facultatif) Installer l'intégration Amazon DocumentDB](#install-the-amazon-documentdb-integration)

### Accorder à l'Agent l'accès à vos instances Amazon DocumentDB {#grant-the-agent-access-to-your-amazon-documentdb-instances}

Le Datadog Agent nécessite un accès en lecture seule à l'instance Amazon DocumentDB pour collecter des statistiques et des requêtes.

Dans un shell Mongo, authentifiez-vous auprès du nœud primaire du jeu de réplicas, créez un utilisateur en lecture seule pour le Datadog Agent dans la base de données `admin` et accordez les autorisations requises :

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

Accordez des autorisations supplémentaires à l'utilisateur `datadog` dans les bases de données que vous souhaitez surveiller :

{{< code-block lang="shell" >}}
db.grantRolesToUser("datadog", [
{ role: "read", db: "mydatabase" },
{ role: "read", db: "myotherdatabase" }
])
{{< /code-block >}}

Alternativement, vous pouvez accorder le rôle `readAnyDatabase` à l'utilisateur `datadog` dans la base de données `admin` pour surveiller toutes les bases de données :

{{< code-block lang="shell" >}}
db.grantRolesToUser("datadog", [
{ role: "readAnyDatabase", db: "admin" }
])
{{< /code-block >}}

### Stockez votre mot de passe de manière sécurisée {#securely-store-your-password}

{{% dbm-secret %}}

### Installez et configurez l'Agent {#install-and-configure-the-agent}

Pour surveiller votre cluster Amazon DocumentDB, vous devez installer et configurer le Datadog Agent sur un host capable d'[accéder à distance][1] à votre cluster Amazon DocumentDB. Ce host peut être un host Linux, un conteneur Docker ou un pod Kubernetes.

#### Créez le fichier de configuration {#create-the-configuration-file}

{{% dbm-amazon-documentdb-agent-config-replica-set %}}

Si vous avez installé l'[intégration Amazon DocumentDB][3] pour enrichir les instances
avec la télémétrie de l'intégration Amazon DocumentDB, ajoutez cette section à votre configuration :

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

#### Configurez l'Agent {#set-up-the-agent}

{{< tabs >}}
{{% tab "Host Linux" %}}
{{% dbm-mongodb-agent-setup-linux %}}
{{% /tab %}}
{{% tab "Docker" %}}
{{% dbm-mongodb-agent-setup-docker %}}
{{% /tab %}}
{{% tab "Kubernetes" %}}
{{% dbm-mongodb-agent-setup-kubernetes %}}
{{% /tab %}}
{{< /tabs >}}

### Installer l'intégration Amazon DocumentDB {#install-the-amazon-documentdb-integration}

Pour collecter des métriques de base de données plus complètes à partir d'Amazon DocumentDB, installez l'[intégration Amazon DocumentDB][3] (facultatif).

## Données collectées {#data-collected}

### Métriques {#metrics}

Consultez la [documentation de l'intégration][2] pour obtenir une liste complète des métriques collectées par l'intégration.

{{% dbm-amazon-documentdb-agent-data-collected %}}

[1]: /fr/account_management/api-app-keys/
[2]: /fr/integrations/mongo/?tab=replicaset#metrics
[3]: /fr/integrations/amazon_documentdb/
[4]: /fr/integrations/amazon_documentdb/#metrics
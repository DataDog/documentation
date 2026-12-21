---
description: Déployez et gérez des clusters BYOC et des Workers Observability Pipelines
  à l'aide de la définition de ressource personnalisée DatadogBYOCCluster avec le
  Datadog Operator.
further_reading:
- link: /byoc-logs/install/datadog_operator/
  tag: Documentation
  text: Installer BYOC avec le Datadog Operator
- link: https://www.datadoghq.com/blog/simplify-byoc-cluster-operations-with-datadog-operator/
  tag: Blog
  text: Simplifier les opérations de cluster BYOC avec le Datadog Operator
title: CRD DatadogBYOCCluster
---
Pour déployer et gérer un cluster BYOC Logs et ses Workers Observability Pipelines, utilisez le Datadog Operator et la définition de ressource personnalisée (CRD) `DatadogBYOCCluster`.

## Prérequis {#prerequisites}

- [Helm][1]
- [`kubectl` CLI][2]
- [Datadog Operator][3] v1.33.0 ou version ultérieure, avec le contrôleur BYOC activé et les CRD `DatadogBYOCCluster` et `DatadogObservabilityPipelinesWorker` installées
- Un cluster Amazon EKS, un bucket S3, une base de données PostgreSQL, un rôle IAM, un espace de noms et des Secrets configurés comme décrit dans le [guide d'installation][3]
- Un pipeline Observability Pipelines créé dans Datadog, avec une source et une destination BYOC configurées

Le Datadog Operator déploie des Workers pour les pipelines existants. Il ne crée pas les définitions de pipeline, le bucket S3, la base de données PostgreSQL ou le rôle IAM.

## Configuration {#setup}

1. Créez un fichier avec la spécification de votre configuration de déploiement `DatadogBYOCCluster`.

   **Exemple** : un cluster BYOC avec un pipeline.

   Remplacez les espaces réservés par votre compte AWS, votre rôle IAM, votre bucket S3 et votre ID de pipeline. Définissez la région AWS et le site Datadog pour votre déploiement. Choisissez le nom du port source et son numéro dans [Pipelines et ports](#pipelines-and-ports). L'exemple utilise l'espace de noms et les Secrets du [guide d'installation][3].

   {{< code-block lang="yaml" filename="byoc-cluster.yaml" collapsible="true" >}}
   apiVersion: datadoghq.com/v1alpha1
   kind: DatadogBYOCCluster
   metadata:
     name: byoc-demo
     namespace: byoc
   spec:
     datadog:
       site: datadoghq.com
       apiKeySecretRef:
         name: datadog-secret
         key: api-key
     provider:
       aws:
         accountID: "<AWS_ACCOUNT_ID>"
         region: us-east-1
         irsaRoleARN: "arn:aws:iam::<AWS_ACCOUNT_ID>:role/<BYOC_ROLE>"
     components:
       metastore:
         replicas: 1
         database:
           uriSecretRef:
             name: byoc-postgres
             key: primary-uri
       indexer:
         replicas: 1
       searcher:
         replicas: 1
       compactor:
         replicas: 1
         resources:
           requests:
             cpu: "4"
             memory: 16Gi
           limits:
             memory: 16Gi
       controlPlane: {}
       janitor: {}
       pipelines:
         - name: default
           pipelineID: "<PIPELINE_ID>"
           replicas: 1
           ports:
             - name: "<SOURCE_PORT_NAME>"
               port: <SOURCE_PORT>
     nodeConfigOverrides:
       default_index_root_uri: "s3://<S3_BUCKET>/indexes"
   {{< /code-block >}}

   Consultez les [champs de configuration](#configuration-fields) pour des options supplémentaires. Dimensionnez les ressources et les réplicas pour votre charge de travail à l'aide du [guide de dimensionnement][4].

2. Déployez votre `DatadogBYOCCluster` :

   ```shell
   kubectl apply -f byoc-cluster.yaml
   ```

   Le Datadog Operator crée et gère les charges de travail du moteur et une ressource `DatadogObservabilityPipelinesWorker` pour chaque entrée dans `spec.components.pipelines`. Consultez [État et réconciliation](#status-and-reconciliation) pour inspecter le déploiement.

## Exemples supplémentaires {#additional-examples}

### Surcharges d'image {#image-overrides}

Le Datadog Operator fournit des images par défaut pour le moteur BYOC et les Workers. Une mise à niveau du Datadog Operator met également à jour ces images par défaut. Pour épingler une image, fusionnez un tag ou un condensé explicite dans `spec.imageOverrides` :

{{< code-block lang="yaml" filename="byoc-cluster.yaml" collapsible="true" >}}
spec:
  imageOverrides:
    byoc:
      tag: "<BYOC_IMAGE_TAG>"
    observabilityPipelinesWorker:
      digest: "sha256:<OPW_IMAGE_DIGEST>"
{{< /code-block >}}

Spécifiez un tag ou un condensé pour chaque image que vous épinglez. Une mise à niveau du Datadog Operator ne met pas automatiquement à jour une image explicitement épinglée. L'épinglage d'une image n'épingle pas l'autre. Une surcharge qui ne spécifie que le référentiel n'épingle pas de version.

Utilisez `repository` pour mettre en miroir les images de charge de travail et `imagePullSecrets` pour référencer les informations d'identification du registre dans l'espace de noms de la ressource. Vérifiez la compatibilité du moteur et du Worker avant de remplacer les versions.

## Champs de configuration {#configuration-fields}

Les champs suivants sont définis sous `spec`. Pour inspecter tous les champs disponibles dans la CRD installée, exécutez :

```shell
kubectl explain datadogbyoccluster.spec --recursive
```

`datadog.site`
: _chaîne_
<br/>Site Datadog partagé par le moteur et les Workers. Par défaut, `datadoghq.com` (US1) est utilisé si ce paramètre est omis.

`datadog.apiKeySecretRef`
: **requis** - _objet_
<br/>Nom et clé du Secret de clé d'API Datadog dans l'espace de noms du cluster.

`provider.aws`
: _objet_
<br/>ID de compte AWS, région et ARN de rôle IRSA facultatif. Le Datadog Operator prend en charge les déploiements AWS utilisant la connexion inversée vers Datadog.

`identity.serviceAccountName`
: _chaîne_
<br/>Compte de service existant pour les charges de travail du moteur. Si ce paramètre est omis, le Datadog Operator crée un compte de service nommé d'après le cluster.

`components`
: **requis** - _objet_
<br/>Configurations des composants du moteur et des Workers de pipeline. Consultez [Composants du moteur](#engine-components) et [Pipelines et ports](#pipelines-and-ports).

`global`
: _objet_
<br/>Étiquettes partagées, annotations, variables d'environnement, volumes, montages de volumes, tolérances, affinité, contraintes de répartition de topologie et paramètres de budget de perturbation des pods.

`nodeConfigOverrides`
: _objet_
<br/>Remplacements fusionnés dans la configuration de nœud du moteur, y compris `default_index_root_uri`.

`imageOverrides`
: _objet_
<br/>Dépôts d'images, tags, condensés, politiques d'extraction et secrets d'extraction d'images des charges de travail. Consultez [Remplacements d'image](#image-overrides).

`provider.aws.irsaRoleARN` s'applique au compte de service créé par le Datadog Operator. Pour un compte de service existant, configurez séparément son annotation IRSA et sa politique de confiance IAM. Les Workers utilisent leurs propres comptes de service ; définissez le `identity.serviceAccountName` d'un pipeline pour utiliser une identité existante.

### Composants du moteur {#engine-components}

Les entrées de composant moteur requises sont `metastore`, `indexer`, `searcher`, `controlPlane` et `janitor`. Les entrées optionnelles `compactor` et `readOnlyMetastore` activent ces charges de travail lorsqu'elles sont configurées. Chaque composant prend en charge la configuration des réplicas et des ressources, avec des paramètres supplémentaires pour le stockage et la planification.

Datadog recommande vivement d'activer `compactor` pour isoler le compactage de l'indexation et mettre à l'échelle les compacteurs indépendamment. Définissez ses demandes et limites de ressources à l'aide du [guide de dimensionnement][4].

Les metastores principal et en lecture seule nécessitent une référence de Secret de connexion à la base de données sous `database.uriSecretRef`. Le Datadog Operator déploie les charges de travail du metastore ; vous provisionnez et exploitez leurs bases de données PostgreSQL. Consultez [Réplicas de lecture du metastore][5].

### Pipelines et ports {#pipelines-and-ports}

Définissez l'ID de chaque pipeline existant dans `spec.components.pipelines[].pipelineID`. Chaque entrée crée une ressource `DatadogObservabilityPipelinesWorker` gérée et un Service nommé `<CLUSTER_NAME>-pipeline-<PIPELINE_NAME>`.

Le Datadog Operator fournit l'endpoint de destination BYOC du Worker, le site Datadog et la clé d'API partagée. Si le TLS REST du moteur est configuré, l'URL de destination utilise HTTPS. Configurez séparément les certificats et les paramètres de confiance pour cette connexion.

Les noms de port contrôlent la configuration automatique de l'adresse source. Utilisez un nom de port exact provenant du tableau suivant dans `spec.components.pipelines[].ports[].name`. Le Datadog Operator définit la variable d'environnement correspondante sur `0.0.0.0:<PORT>`, en utilisant la valeur `port` de cette entrée, et crée les ports du conteneur et du Service.

| Nom du port | Variable d'environnement de l'adresse source |
|---|---|
| `otlp-grpc` | `DD_OP_SOURCE_OTEL_GRPC_ADDRESS` |
| `otlp-http` | `DD_OP_SOURCE_OTEL_HTTP_ADDRESS` |
| `datadog-agent` | `DD_OP_SOURCE_DATADOG_AGENT_ADDRESS` |
| `splunk-tcp` | `DD_OP_SOURCE_SPLUNK_TCP_ADDRESS` |
| `splunk-hec` | `DD_OP_SOURCE_SPLUNK_HEC_ADDRESS` |
| `http-server` | `DD_OP_SOURCE_HTTP_SERVER_ADDRESS` |
| `fluent` | `DD_OP_SOURCE_FLUENT_ADDRESS` |
| `logstash` | `DD_OP_SOURCE_LOGSTASH_ADDRESS` |
| `syslog` | `DD_OP_SOURCE_SYSLOG_ADDRESS` |
| `socket` | `DD_OP_SOURCE_SOCKET_ADDRESS` |
| `aws-firehose` | `DD_OP_SOURCE_AWS_DATA_FIREHOSE_ADDRESS` |
| `sumo-logic` | `DD_OP_SOURCE_SUMO_LOGIC_ADDRESS` |
| `prom-pushgw` | `DD_OP_SOURCE_PROMETHEUS_PUSHGATEWAY_ADDRESS` |
| `prom-rem-write` | `DD_OP_SOURCE_PROMETHEUS_REMOTE_WRITE_ADDRESS` |

Si vous utilisez un nom de port en dehors de ce tableau, définissez explicitement la variable d'environnement `DD_OP_SOURCE_*_ADDRESS` de la source dans `spec.components.pipelines[].env`. La déclaration du port seul ne configure pas l'écouteur de source du Worker.

Par exemple :

| Source | Nom du port | Exemple de port |
|---|---|---:|
| OpenTelemetry gRPC | `otlp-grpc` | `4317` |
| OpenTelemetry HTTP | `otlp-http` | `4318` |
| Datadog Agent | `datadog-agent` | `8282` |

L'ajout d'un port ne crée ni ne modifie la définition de la source du pipeline dans Datadog. Faites correspondre la source du pipeline, le port du Worker et le protocole de l'expéditeur. Les services Worker utilisent une connectivité interne au cluster ; les sources de logs ont besoin d'un accès réseau à ces services.

Ajoutez d'autres entrées pour déployer plusieurs pipelines. Veillez à ce que le `name` de chaque entrée soit unique. Renommer une entrée crée une nouvelle ressource Worker et supprime l'ancienne, ce qui modifie son endpoint et le cycle de vie de son tampon.

### Ressources et stockage {#resources-and-storage}

Définissez les ressources dans `spec.components.<COMPONENT>.resources` ou dans une entrée de `spec.components.pipelines`. L'opérateur déduit les paramètres du cache et de la file d'attente du moteur à partir de la configuration des ressources et du stockage. Choisissez la capacité, les réplicas, le stockage et le placement des nœuds pour votre charge de travail. Consultez [Configuration des ressources de l'opérateur][4].

Configurez le stockage persistant pour les indexeurs, les searchers ou les Workers sous `storage.volumeClaimTemplate`. Choisissez la StorageClass et la capacité avant de créer la charge de travail. Pour la mise en tampon des Workers, configurez à la fois le tampon Observability Pipeline et le stockage persistant du Worker. Consultez [Durabilité du tampon disque][6].

## État et réconciliation {#status-and-reconciliation}

Inspectez le cluster et ses ressources Worker :

```shell
kubectl get datadogbyoccluster <CLUSTER_NAME> -n <NAMESPACE_NAME> -o yaml
kubectl get datadogobservabilitypipelinesworkers -n <NAMESPACE_NAME>
```

Dans `status.conditions`, vérifiez les éléments suivants :

- `Reconciled=True` : les ressources gérées correspondent à la configuration souhaitée.
- `Available=True` : les charges de travail du moteur configurées et les Workers gérés sont disponibles.

Vérifiez `observedGeneration`, `reason` et `message` de chaque condition. Les erreurs de configuration peuvent être signalées lors de la réconciliation après que Kubernetes a accepté la ressource. Vérifiez également la connexion Datadog et envoyez un log de test ; la disponibilité de la charge de travail à elle seule ne permet pas de vérifier l'ingestion.

Apportez des modifications au manifeste `DatadogBYOCCluster` parent. L'opérateur annule les modifications directes apportées aux ressources gérées, y compris les Workers enfants, et signale les conflits avec les ressources qu'il ne possède pas. Consultez [Dépannage BYOC][7].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://helm.sh/
[2]: https://kubernetes.io/docs/tasks/tools/install-kubectl/
[3]: /fr/byoc-logs/install/datadog_operator/
[4]: /fr/byoc-logs/operate/sizing/#operator-resource-configuration
[5]: /fr/byoc-logs/configure/metastore_read_replicas/
[6]: /fr/byoc-logs/operate/disk_buffer_durability/
[7]: /fr/byoc-logs/operate/troubleshooting/
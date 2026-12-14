---
aliases:
- /fr/cloudprem/install/custom_k8s/
description: Découvrez comment installer et configurer BYOC Logs sur n'importe quel
  cluster Kubernetes en utilisant PostgreSQL et MinIO pour le stockage d'objets
further_reading:
- link: /byoc-logs/configure/ingress/
  tag: Documentation
  text: Configurer l'entrée de BYOC Logs
- link: /byoc-logs/ingest/
  tag: Documentation
  text: Configurer l'ingestion de logs
- link: /byoc-logs/operate/troubleshooting
  tag: Documentation
  text: Dépannage de BYOC Logs
private: true
title: Installer BYOC Logs sur Kubernetes avec PostgreSQL et MinIO
---
<div class="alert alert-warning">Cette page est archivée et n'est plus maintenue. Elle utilise MinIO, dont l'édition communautaire n'est plus maintenue. Pour les méthodes d'installation prises en charge, consultez <a href="/byoc-logs/install/">Installer BYOC Logs</a>.</div>

## Présentation {#overview}

Cette documentation vous guide tout au long du processus d'installation de BYOC (Bring Your Own Cloud) Logs sur n'importe quel cluster Kubernetes en utilisant PostgreSQL pour le stockage des métadonnées et MinIO pour le stockage d'objets compatible S3.

Cette configuration est idéale pour les environnements où vous gérez votre propre infrastructure ou n'utilisez pas les services gérés d'un fournisseur cloud majeur.

## Prérequis {#prerequisites}

Avant de commencer, vérifiez que vous disposez des éléments suivants :

- **kubectl** installé et configuré pour accéder à votre cluster Kubernetes
  ```shell
  kubectl version --client
  ```

- **Helm 3.x** installé
  ```shell
  helm version
  ```

- Un **cluster Kubernetes** opérationnel (version 1.25 ou ultérieure)
  ```shell
  kubectl get nodes
  ```

- Un **compte Datadog** avec la fonctionnalité BYOC Logs activée

- Une **[clé d'API Datadog][1]**

- Une **base de données PostgreSQL** (v13 ou supérieure) accessible depuis votre cluster Kubernetes. Notez les détails de connexion suivants :
  - Host
  - Port (par défaut : `5432`)
  - Nom de la base de données
  - Nom d'utilisateur
  - Mot de passe

- Une **instance MinIO** accessible depuis votre cluster Kubernetes, avec :
  - Un bucket créé pour les données de BYOC Logs (par exemple, `byoc-logs`)
  - Une clé d'accès et une clé secrète avec des autorisations de lecture/écriture sur le bucket
  - L'URL de l'endpoint MinIO (par exemple, `http://minio.minio.svc.cluster.local:9000`)

### Vérifier la connectivité {#verify-connectivity}

Avant de continuer, vérifiez que votre cluster Kubernetes peut accéder à PostgreSQL et à MinIO.

**PostgreSQL** :

```shell
kubectl run psql-client \
  --rm -it \
  --image=bitnami/postgresql:latest \
  --command -- psql "host=<HOST> port=<PORT> dbname=<DATABASE> user=<USERNAME> password=<PASSWORD>"
```

Si l'opération réussit, vous devriez voir une invite `psql`.

**MinIO** :

```shell
kubectl run minio-client \
  --rm -it \
  --image=minio/mc:latest \
  --command -- bash -c "mc alias set myminio <MINIO_ENDPOINT> <ACCESS_KEY> <SECRET_KEY> && mc ls myminio/<BUCKET_NAME>"
```

Si l'opération réussit, la commande liste le contenu de votre bucket MinIO.

## Étapes d'installation {#installation-steps}

1. [Installer le chart Helm BYOC Logs](#install-the-byoc-logs-helm-chart)
2. [Vérifier l'installation](#verification)

## Installer le chart Helm BYOC Logs {#install-the-byoc-logs-helm-chart}

1. Ajouter et mettre à jour le dépôt Helm Datadog :
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

1. Créer un espace de noms Kubernetes pour le chart :
   ```shell
   kubectl create namespace <NAMESPACE_NAME>
   ```

   Par exemple, pour créer un espace de noms `byoc-logs` :
   ```shell
   kubectl create namespace byoc-logs
   ```

   **Remarque** : Vous pouvez définir un espace de noms par défaut pour votre contexte actuel afin d'éviter d'avoir à taper `-n <NAMESPACE_NAME>` à chaque commande :
   ```shell
   kubectl config set-context --current --namespace=byoc-logs
   ```

1. Stockez la clé d'API Datadog en tant que secret Kubernetes :

   ```shell
   kubectl create secret generic datadog-secret \
   -n <NAMESPACE_NAME> \
   --from-literal api-key="<DD_API_KEY>"
   ```

1. Stockez la chaîne de connexion à la base de données PostgreSQL en tant que secret Kubernetes :

   <div class="alert alert-danger">Si votre mot de passe contient des caractères spéciaux, encodez-les d'abord en URL. Par exemple : <code>/</code> → <code>%2F</code>, <code>+</code> → <code>%2B</code>, <code>=</code> → <code>%3D</code>.</div>

   ```shell
   kubectl create secret generic byoc-logs-metastore-uri \
   -n <NAMESPACE_NAME> \
   --from-literal QW_METASTORE_URI="postgres://<USERNAME>:<PASSWORD>@<HOST>:<PORT>/<DATABASE>"
   ```

1. Stockez les identifiants MinIO en tant que secret Kubernetes :

   ```shell
   kubectl create secret generic byoc-logs-minio-credentials \
   -n <NAMESPACE_NAME> \
   --from-literal AWS_ACCESS_KEY_ID="<MINIO_ACCESS_KEY>" \
   --from-literal AWS_SECRET_ACCESS_KEY="<MINIO_SECRET_KEY>"
   ```

1. Personnalisez le chart Helm :

   Créez un fichier `datadog-values.yaml` pour remplacer les valeurs par défaut par votre configuration personnalisée. C'est ici que vous définissez les paramètres propres à l'environnement, notamment le compte de service, la configuration de l'ingress, ainsi que les demandes et les limites de ressources.

   Tous les paramètres qui ne sont pas explicitement remplacés dans `datadog-values.yaml` retombent sur les valeurs par défaut définies dans le `values.yaml` du chart Helm.

   ```shell
   # Show default values
   helm show values datadog/cloudprem
   ```

   Voici un exemple de fichier `datadog-values.yaml` avec des valeurs de remplacement pour une configuration Kubernetes standard avec MinIO :

   {{< code-block lang="yaml" filename="datadog-values.yaml">}}
# Datadog configuration
datadog:
  # The Datadog site (https://docs.datadoghq.com/getting_started/site/) to connect to. Defaults to `datadoghq.com`.
  # site: datadoghq.com
  # The name of the existing Secret containing the Datadog API key. The secret key name must be `api-key`.
  apiKeyExistingSecret: datadog-secret

# Environment variables
# The MinIO credentials are mounted from the Kubernetes secret.
# Any environment variables defined here are available to all pods in the deployment.
environment:
  AWS_REGION: us-east-1

# Service account configuration
serviceAccount:
  create: true
  name: byoc-logs

# BYOC Logs node configuration
config:
  # A meaningful, stable name that identifies the cluster in Datadog.
  cluster_id: <CLUSTER_ID>
  # The root URI where index data is stored. This should be an S3-compatible path pointing to your MinIO bucket.
  # All indexes created in BYOC Logs are stored under this location.
  default_index_root_uri: s3://<BUCKET_NAME>/indexes
  storage:
    s3:
      endpoint: <MINIO_ENDPOINT>
      # force_path_style_access must be true for MinIO.
      force_path_style_access: true

# Metastore configuration
# The metastore is responsible for storing and managing index metadata.
# It requires a PostgreSQL database connection string to be provided by a Kubernetes secret.
# The secret should contain a key named `QW_METASTORE_URI` with a value in the format:
# postgresql://<username>:<password>@<host>:<port>/<database>
#
# The metastore connection string is mounted into the pods using extraEnvFrom to reference the secret.
metastore:
  extraEnvFrom:
    - secretRef:
        name: byoc-logs-metastore-uri
    - secretRef:
        name: byoc-logs-minio-credentials

# Indexer configuration
# The indexer is responsible for processing and indexing incoming data it receives data from various sources
# (for example, Datadog Agents, log collectors) and transforms it into searchable files called "splits"
# stored in MinIO.
#
# The indexer is horizontally scalable - you can increase `replicaCount` to handle higher indexing throughput.
# The `podSize` parameter sets vCPU, memory, and component-specific settings automatically.
# See the sizing guide for available tiers and their configurations.
indexer:
  replicaCount: 2
  podSize: xlarge
  persistentVolume:
    enabled: true
    storage: 250Gi
    storageClass: <storage class>
  extraEnvFrom:
    - secretRef:
        name: byoc-logs-minio-credentials

# Searcher configuration
# The searcher is responsible for executing search queries against the indexed data stored in MinIO.
# It handles search requests from Datadog's query service and returns matching results.
#
# The searcher is horizontally scalable - you can increase `replicaCount` to handle more concurrent searches.
# Resource requirements for searchers are highly workload-dependent and should be determined empirically.
# Key factors that impact searcher performance include:
# - Query complexity (for example, number of terms, use of wildcards or regex)
# - Query concurrency (number of simultaneous searches)
# - Amount of data scanned per query
# - Data access patterns (cache hit rates)
#
# Memory is particularly important for searchers as they cache frequently accessed index data in memory.
searcher:
  replicaCount: 2
  podSize: xlarge
  extraEnvFrom:
    - secretRef:
        name: byoc-logs-minio-credentials

# Control plane configuration
controlPlane:
  extraEnvFrom:
    - secretRef:
        name: byoc-logs-minio-credentials

# Janitor configuration
janitor:
  extraEnvFrom:
    - secretRef:
        name: byoc-logs-minio-credentials
{{< /code-block >}}

   Remplacez les espaces réservés suivants par vos valeurs réelles :
   - `<BUCKET_NAME>` : Le nom de votre bucket MinIO (par exemple, `byoc-logs`)
   - `<MINIO_ENDPOINT>` : L'URL de l'endpoint MinIO (par exemple, `http://minio.minio.svc.cluster.local:9000`)

1. Installez ou mettez à niveau le chart Helm :

   ```shell
   helm upgrade --install <RELEASE_NAME> datadog/cloudprem \
   -n <NAMESPACE_NAME> \
   -f datadog-values.yaml
   ```

## Vérification {#verification}

### Vérifier le statut du déploiement {#check-deployment-status}

Vérifiez que tous les composants BYOC Logs sont en cours d'exécution :

```shell
kubectl get pods -n <NAMESPACE_NAME>
kubectl get ingress -n <NAMESPACE_NAME>
kubectl get services -n <NAMESPACE_NAME>
```

Tous les pods doivent être dans l'état `Running` :

```
NAME                                   READY   STATUS    RESTARTS   AGE
byoc-logs-control-plane-xxx            1/1     Running   0          5m
byoc-logs-indexer-0                    1/1     Running   0          5m
byoc-logs-indexer-1                    1/1     Running   0          5m
byoc-logs-janitor-xxx                  1/1     Running   0          5m
byoc-logs-metastore-xxx                1/1     Running   0          5m
byoc-logs-metastore-yyy                1/1     Running   0          5m
byoc-logs-searcher-0                   1/1     Running   0          5m
byoc-logs-searcher-1                   1/1     Running   0          5m
```

### Vérifier la connectivité du metastore {#check-metastore-connectivity}

Vérifiez que le metastore peut se connecter à PostgreSQL en consultant ses logs :

```shell
kubectl logs -n <NAMESPACE_NAME> -l app.kubernetes.io/component=metastore --tail=50
```

Vous devriez voir des entrées de log indiquant que l'intégration au cluster et les opérations de split ont réussi, sans erreur de connexion.

### Vérifier la connectivité du stockage {#check-storage-connectivity}

Vérifiez que les indexeurs peuvent écrire sur MinIO en consultant les logs des indexeurs :

```shell
kubectl logs -n <NAMESPACE_NAME> -l app.kubernetes.io/component=indexer --tail=50
```

## Désinstallez {#uninstall}

Pour désinstaller BYOC Logs :

```shell
helm uninstall <RELEASE_NAME> -n <NAMESPACE_NAME>
```

De plus, pour supprimer le namespace et les secrets associés :

```shell
kubectl delete namespace <NAMESPACE_NAME>
```

## Étape suivante {#next-step}

**[Configurer l'ingestion de logs avec le Datadog Agent][2]** - Configurez le Datadog Agent pour envoyer les logs à BYOC Logs

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /fr/byoc-logs/ingest/agent/
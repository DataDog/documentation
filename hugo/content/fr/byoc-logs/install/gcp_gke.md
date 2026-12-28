---
aliases:
- /fr/cloudprem/install/gcp_gke/
further_reading:
- link: /byoc-logs/configure/ingress/
  tag: Documentation
  text: Configurer l'entrée de BYOC Logs
- link: /byoc-logs/ingest/
  tag: Documentation
  text: Configurer l'ingestion de logs
title: BYOC Logs sur Google Kubernetes Engine (GKE)
---
## Présentation {#overview}

Cette procédure d'installation vous guide dans le déploiement de Datadog BYOC Logs (Bring Your Own Cloud) sur Google Kubernetes Engine (GKE).

BYOC Logs sur GKE utilise les services Google Cloud suivants :
- **Google Kubernetes Engine (GKE)** : Plateforme d'orchestration de conteneurs pour exécuter les composants de BYOC Logs
- **Cloud Storage (GCS)** : Stockage d'objets pour les données de télémétrie et les index
- **Cloud SQL for PostgreSQL** : Base de données PostgreSQL gérée pour le stockage des métadonnées
- **Workload Identity** : Authentification sécurisée entre les charges de travail GKE et les services Google Cloud

## Prérequis {#prerequisites}

Avant de commencer, vérifiez que vous disposez des éléments suivants :

1. **Google Cloud CLI** installé et configuré
   ```shell
   gcloud version
   ```

2. **kubectl** installé
   ```shell
   kubectl version --client
   ```

3. **Helm 3.x** installé
   ```shell
   helm version
   ```

4. **Projet GCP** avec facturation activée
   ```shell
   gcloud config set project YOUR_PROJECT_ID
   ```

5. **Autorisations IAM requises** :
   - `roles/container.admin` (Kubernetes Engine Admin)
   - `roles/iam.serviceAccountAdmin` (Service Account Admin)
   - `roles/compute.admin` (Compute Admin)

6. **[Créez ou récupérez votre clé d'API][1]**.

7. **API activées** :
   ```shell
   gcloud services enable container.googleapis.com \
     compute.googleapis.com \
     sqladmin.googleapis.com \
     storage.googleapis.com
   ```

## Étapes d'installation {#installation-steps}

### Étape 1 : Définir des variables d'environnement {#step-1-set-environment-variables}

Définissez les variables d'environnement suivantes pour simplifier les commandes ultérieures et réduire les erreurs de copier-coller.

```shell
export PROJECT_ID="your-gcp-project-id"
export REGION="us-central1"
export CLUSTER_NAME="byoc-logs-cluster"
export DATADOG_SITE="datadoghq.com"  # or datadoghq.eu, us3.datadoghq.com, us5.datadoghq.com
export BUCKET_NAME="${PROJECT_ID}-byoc-logs"
```

### Étape 2 : Créer un cluster GKE {#step-2-create-gke-cluster}

Créez un cluster GKE avec Workload Identity activé :

```shell
gcloud container clusters create ${CLUSTER_NAME} \
  --region ${REGION} \
  --num-nodes 1 \
  --workload-pool=${PROJECT_ID}.svc.id.goog \
  --machine-type n1-standard-4
```

{{% collapse-content title="Recommandations de dimensionnement du cluster" level="h4" %}}
- **Petit (Dev/Test)** : 3 nœuds, n1-standard-4 (~100 Go/jour)
- **Moyen (Production)** : 5 nœuds, n1-standard-8 (~500 Go/jour)
- **Grand (Entreprise)** : 7+ nœuds, n1-standard-16 (~1 To+/jour)
{{% /collapse-content %}}

Obtenez les identifiants du cluster :

```shell
gcloud container clusters get-credentials ${CLUSTER_NAME} --region ${REGION}
```

Installez le plug-in d'authentification GKE :

```shell
gcloud components install gke-gcloud-auth-plugin
export USE_GKE_GCLOUD_AUTH_PLUGIN=True
```

Vérifiez l'accès au cluster :

```shell
kubectl cluster-info
kubectl get nodes
```

### Étape 3 : Créer un bucket Cloud Storage {#step-3-create-cloud-storage-bucket}

Créez un bucket GCS pour le stockage des données de BYOC Logs :

```shell
export BUCKET_NAME="byoc-logs-data-${PROJECT_ID}"

gcloud storage buckets create gs://${BUCKET_NAME} \
  --project=${PROJECT_ID} \
  --location=${REGION} \
  --uniform-bucket-level-access
```

### Étape 4 : Créer une instance Cloud SQL PostgreSQL {#step-4-create-cloud-sql-postgresql-instance}

Créez une instance Cloud SQL PostgreSQL pour le stockage des métadonnées :

```shell
# Generate a secure password
export DB_PASSWORD=$(openssl rand -base64 32)
echo "Database password: ${DB_PASSWORD}"
# Save this password securely - you'll need it later

# Create Cloud SQL instance
gcloud sql instances create byoc-logs-postgres \
  --database-version=POSTGRES_15 \
  --region=${REGION} \
  --root-password="${DB_PASSWORD}"
```

Cela peut prendre quelques minutes. Attendez que l'instance soit prête :

```shell
gcloud sql instances describe byoc-logs-postgres \
  --format="value(state)"
# Should output: RUNNABLE
```

Créez la base de données BYOC Logs :

```shell
gcloud sql databases create byoc-logs \
  --instance=byoc-logs-postgres
```

Obtenez les détails de connexion :

```shell
export DB_CONNECTION_NAME=$(gcloud sql instances describe byoc-logs-postgres \
  --format="value(connectionName)")
export DB_PUBLIC_IP=$(gcloud sql instances describe byoc-logs-postgres \
  --format="value(ipAddresses[0].ipAddress)")

echo "Connection Name: ${DB_CONNECTION_NAME}"
echo "Public IP: ${DB_PUBLIC_IP}"
```

Autorisez les nœuds GKE à se connecter à Cloud SQL :

```shell
# Get GKE node external IPs
export NODE_IPS=$(kubectl get nodes -o jsonpath='{.items[*].status.addresses[?(@.type=="ExternalIP")].address}' | tr ' ' ',')

# Authorize the IPs
gcloud sql instances patch byoc-logs-postgres \
  --authorized-networks=${NODE_IPS} \
  --quiet
```

### Étape 5 : Configurer IAM et Workload Identity {#step-5-configure-iam-and-workload-identity}

Créez un compte de service GCP pour BYOC Logs :

```shell
export SERVICE_ACCOUNT_NAME="byoc-logs-sa"

gcloud iam service-accounts create ${SERVICE_ACCOUNT_NAME} \
  --display-name="BYOC Logs Service Account" \
  --project=${PROJECT_ID}
```

Attribuez les rôles IAM nécessaires :

```shell
# Cloud SQL Client role
gcloud projects add-iam-policy-binding ${PROJECT_ID} \
  --member="serviceAccount:${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/cloudsql.client"

# Storage Object Admin role for GCS bucket
gsutil iam ch \
  serviceAccount:${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com:objectAdmin \
  gs://${BUCKET_NAME}
```

Créez un espace de noms et un compte de service Kubernetes :

```shell
kubectl create namespace datadog-byoc-logs

kubectl create serviceaccount byoc-logs-ksa \
  --namespace datadog-byoc-logs

kubectl annotate serviceaccount byoc-logs-ksa \
  --namespace datadog-byoc-logs \
  iam.gke.io/gcp-service-account=${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com
```

Associez le compte de service GCP au compte de service Kubernetes :

```shell
gcloud iam service-accounts add-iam-policy-binding \
  ${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com \
  --role=roles/iam.workloadIdentityUser \
  --member="serviceAccount:${PROJECT_ID}.svc.id.goog[datadog-byoc-logs/byoc-logs-ksa]"
```

### Étape 6 : Créer des secrets Kubernetes {#step-6-create-kubernetes-secrets}

Créez un secret pour la clé d'API Datadog :

```shell
kubectl create secret generic datadog-secret \
  --from-literal=api-key=${DD_API_KEY} \
  --namespace=datadog-byoc-logs
```

Créez un secret pour la connexion PostgreSQL :

<div class="alert alert-danger">Le mot de passe doit être encodé en URL. Par exemple : <code>/</code> → <code>%2F</code>, <code>+</code> → <code>%2B</code>, <code>=</code> → <code>%3D</code>.</div>

```shell
# URL-encode the password first
# Example: if password is "abc/def+ghi=" it becomes "abc%2Fdef%2Bghi%3D"

kubectl create secret generic byoc-logs-metastore-config \
  --from-literal=QW_METASTORE_URI="postgresql://postgres:${DB_PASSWORD}@${DB_PUBLIC_IP}:5432/byoc-logs" \
  --namespace=datadog-byoc-logs
```

### Étape 7 : Installer BYOC Logs avec Helm {#step-7-install-byoc-logs-with-helm}

Ajoutez le dépôt Helm Datadog :

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
```

Créez un fichier `values.yaml` :

Définissez votre [site Datadog][2] sur {{< region-param key="dd_site" code="true" >}}.

```yaml
# Datadog configuration
datadog:
   # The Datadog site to connect to. Defaults to `datadoghq.com`.
   # site: datadoghq.com
   # The name of the existing Secret containing the Datadog API key. The secret key name must be `api-key`.
   apiKeyExistingSecret: datadog-secret

# Service Account with Workload Identity
serviceAccount:
  create: false
  name: byoc-logs-ksa
  extraAnnotations:
    iam.gke.io/gcp-service-account: byoc-logs-sa@${YOUR_PROJECT_ID}.iam.gserviceaccount.com

# BYOC Logs node configuration
config:
  # A meaningful, stable name that identifies the cluster in Datadog.
  cluster_id: <CLUSTER_ID>
  # The root URI where index data is stored. This should be an gs path.
  # All indexes created in BYOC Logs are stored under this location.
  default_index_root_uri: gs://${BUCKET_NAME}/indexes

# Internal ingress configuration for access within the VPC
# Helm chart does not support yet GKE ingress
#
# Additional annotations can be added to customize the ALB behavior.
ingress:
  internal:
    enabled: false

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

# Indexer configuration
# The indexer is responsible for processing and indexing incoming data it receives data from various sources (for example, Datadog Agents, log collectors)
# and transforms it into searchable files called "splits" stored in S3.
#
# The indexer is horizontally scalable - you can increase `replicaCount` to handle higher indexing throughput. Resource requests and limits should be tuned based on your indexing workload.
#
# The `podSize` parameter sets vCPU, memory, and component-specific settings automatically. The default values are suitable for moderate indexing loads of up to 20 MB/s per indexer pod.
# See the sizing guide for available tiers and their configurations.
indexer:
  replicaCount: 2
  podSize: xlarge
  persistentVolume:
    enabled: true
    storage: 250Gi
    storageClass: standard-rwo

# Searcher configuration
# The `podSize` parameter sets vCPU, memory, and component-specific settings automatically.
# Choose a tier based on your query complexity, concurrency, and data access patterns.
searcher:
  replicaCount: 2
  podSize: xlarge
```

Installez BYOC Logs :

```shell
helm install byoc-logs datadog/cloudprem \
  --namespace datadog-byoc-logs \
  --values values.yaml
```

### Étape 8 : Ajouter un Ingress GCE interne {#step-8-add-internal-gce-ingress}

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: byoc-logs-internal
  namespace: datadog-byoc-logs
  annotations:
    kubernetes.io/ingress.class: "gce-internal"
spec:
  rules:
  - http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: byoc-logs-indexer
            port:
              number: 7280
```

```shell
kubectl apply -f ingress-values.yaml
```

### Étape 9 : Installer le Datadog Agent (recommandé) {#step-9-install-datadog-agent-recommended}

Installez le Datadog Agent pour collecter les métriques des composants BYOC Logs et les envoyer à Datadog.

Créez un espace de noms distinct pour le Datadog Agent :

```shell
kubectl create namespace datadog

# Copy the API key secret to the datadog namespace
kubectl get secret datadog-secret -n datadog-byoc-logs -o yaml | \
  sed 's/namespace: datadog-byoc-logs/namespace: datadog-agent/' | \
  kubectl apply -f -
```

Installez l'opérateur Datadog :

```yaml
# Datadog Agent Helm Values for GKE Autopilot
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
  namespace: datadog
spec:
  global:
    clusterName: <CLUSTER_NAME>
    site: datadoghq.com
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key
    env:
      - name: DD_LOGS_CONFIG_LOGS_DD_URL
        value: http://<RELEASE_NAME>-indexer.<NAMESPACE_NAME>.svc.cluster.local:7280
      - name: DD_LOGS_CONFIG_EXPECTED_TAGS_DURATION
        value: "1000000h"

  features:
    logCollection:
      enabled: true
      containerCollectAll: true

    dogstatsd:
        port: 8125
        useHostPort: false  # Must be false in Autopilot
        nonLocalTraffic: true

```

Installez le Datadog Agent :

```shell
kubectl apply -f datadog-operator-values.yaml
```

Vérifiez que le Datadog Agent est en cours d'exécution :

```shell
kubectl get pods -n datadog
```

Mettez à jour BYOC Logs pour envoyer des métriques au service DogStatsD du Datadog Agent. Ajoutez ceci à votre `values.yaml` :

```yaml
# DogStatsD configuration - send metrics to Datadog Agent
dogstatsdServer:
  host:
    value: "datadog-agent.datadog.svc.cluster.local"
  port: 8125
```

Mettez à jour BYOC Logs avec la nouvelle configuration :

```shell
helm upgrade byoc-logs datadog/cloudprem \
  --namespace datadog-byoc-logs \
  --values values.yaml \
  --timeout 10m
```

Vérifiez la configuration de DogStatsD :

```shell
kubectl get pod -n datadog-byoc-logs -l app.kubernetes.io/component=metastore -o jsonpath='{.items[0].spec.containers[0].env[?(@.name=="CP_DOGSTATSD_SERVER_HOST")].value}'
# Should output: datadog-agent.datadog.svc.cluster.local
```

### Étape 10 : Vérifier le déploiement {#step-10-verify-deployment}

Vérifiez le statut des pods :

```shell
kubectl get pods -n datadog-byoc-logs
```

Tous les pods doivent être à l'état `Running` avec le statut `READY` :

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

Vérifiez dans les logs du metastore que la connexion à la base de données a réussi :

```shell
kubectl logs -n datadog-byoc-logs -l app.kubernetes.io/component=metastore --tail=50
```

## Désinstallez {#uninstall}

Pour supprimer complètement BYOC Logs :

```shell
# Uninstall Helm release
helm uninstall byoc-logs --namespace datadog-byoc-logs

# Delete namespace
kubectl delete namespace datadog-byoc-logs

# Delete Cloud SQL instance
gcloud sql instances delete byoc-logs-postgres --quiet

# Delete GCS bucket
gsutil -m rm -r gs://${BUCKET_NAME}

# Delete GCP service account
gcloud iam service-accounts delete \
  ${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com \
  --quiet

# Delete GKE cluster
gcloud container clusters delete ${CLUSTER_NAME} \
  --region ${REGION} \
  --quiet
```

## Bonnes pratiques {#best-practices}

- **Utilisez Workload Identity** au lieu des clés de compte de service pour une meilleure sécurité.
- **Activez les sauvegardes Cloud SQL** pour la reprise après sinistre.
- **Utilisez des clusters GKE régionaux** pour une haute disponibilité.
- **Surveillez l'utilisation du disque** sur les nœuds d'indexation et activez la mise à l'échelle automatique.
- **Configurez des alertes** dans Datadog pour l'état de santé des composants BYOC Logs.
- **Utilisez des clusters GKE privés** pour une sécurité renforcée en production.
- **Mettez régulièrement à jour** BYOC Logs vers la dernière version pour bénéficier des correctifs et des fonctionnalités.
- **Testez la mise à l'échelle** dans un environnement de préproduction avant d'effectuer des changements en production.
- **Stockez le mot de passe de la base de données** dans Secret Manager et utilisez External Secrets Operator (ESO) ou le pilote CSI Secrets Store pour fournir le mot de passe aux pods du metastore.

## Étapes suivantes {#next-steps}

- Configurez vos applications pour envoyer la télémétrie vers BYOC Logs
- Configurez des dashboards dans Datadog pour surveiller les performances de BYOC Logs
- Examinez les métriques et les données de BYOC Logs dans votre compte Datadog
- Planifiez la capacité en fonction de votre volume de données

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /fr/getting_started/site/
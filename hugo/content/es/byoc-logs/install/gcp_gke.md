---
aliases:
- /es/cloudprem/install/gcp_gke/
further_reading:
- link: /byoc-logs/configure/ingress/
  tag: Documentación
  text: Configure la ingesta de BYOC Logs
- link: /byoc-logs/ingest/
  tag: Documentación
  text: Configurar la ingesta de registros
title: BYOC Logs en Google Kubernetes Engine (GKE)
---
## Descripción general {#overview}

Esta configuración de instalación lo guía a través de la implementación de BYOC Logs de Datadog (Bring Your Own Cloud) en Google Kubernetes Engine (GKE).

BYOC Logs en GKE utiliza los siguientes servicios de Google Cloud:
- **Google Kubernetes Engine (GKE)**: plataforma de orquestación de contenedores para ejecutar componentes de BYOC Logs
- **Cloud Storage (GCS)**: almacenamiento de objetos para datos de telemetría e índices
- **Cloud SQL for PostgreSQL**: base de datos PostgreSQL administrada para el almacenamiento de metadatos
- **Workload Identity**: autenticación segura entre cargas de trabajo de GKE y servicios de Google Cloud

## Requisitos previos {#prerequisites}

Antes de comenzar, confirme que tiene:

1. **Google Cloud CLI** instalado y configurado
   ```shell
   gcloud version
   ```

2. **kubectl** instalado
   ```shell
   kubectl version --client
   ```

3. **Helm 3.x** instalado
   ```shell
   helm version
   ```

4. **Proyecto de GCP** con facturación habilitada
   ```shell
   gcloud config set project YOUR_PROJECT_ID
   ```

5. **Permisos de IAM requeridos**:
   - `roles/container.admin` (Kubernetes Engine Admin)
   - `roles/iam.serviceAccountAdmin` (Service Account Admin)
   - `roles/compute.admin` (Compute Admin)

6. **[Cree o recupere su clave de API][1]**.

7. **APIs habilitadas**:
   ```shell
   gcloud services enable container.googleapis.com \
     compute.googleapis.com \
     sqladmin.googleapis.com \
     storage.googleapis.com
   ```

## Pasos de instalación {#installation-steps}

### Paso 1: Establecer variables de entorno {#step-1-set-environment-variables}

Establezca las siguientes variables de entorno para simplificar los comandos posteriores y reducir los errores de copiar y pegar.

```shell
export PROJECT_ID="your-gcp-project-id"
export REGION="us-central1"
export CLUSTER_NAME="byoc-logs-cluster"
export DATADOG_SITE="datadoghq.com"  # or datadoghq.eu, us3.datadoghq.com, us5.datadoghq.com
export BUCKET_NAME="${PROJECT_ID}-byoc-logs"
```

### Paso 2: Crear clúster de GKE {#step-2-create-gke-cluster}

Cree un clúster de GKE con Workload Identity habilitado:

```shell
gcloud container clusters create ${CLUSTER_NAME} \
  --region ${REGION} \
  --num-nodes 1 \
  --workload-pool=${PROJECT_ID}.svc.id.goog \
  --machine-type n1-standard-4
```

{{% collapse-content title="Recomendaciones de tamaño del clúster" level="h4" %}}
- **Pequeño (desarrollo/prueba)**: 3 nodos, n1-standard-4 (~100GB/day)
- **Mediano (producción)**: 5 nodos, n1-standard-8 (~500GB/day)
- **Grande (empresarial)**: 7+ nodos, n1-standard-16 (~1TB+/day)
{{% /collapse-content %}}

Obtenga las credenciales del clúster:

```shell
gcloud container clusters get-credentials ${CLUSTER_NAME} --region ${REGION}
```

Instale el complemento de autenticación de GKE:

```shell
gcloud components install gke-gcloud-auth-plugin
export USE_GKE_GCLOUD_AUTH_PLUGIN=True
```

Verifique el acceso al clúster:

```shell
kubectl cluster-info
kubectl get nodes
```

### Paso 3: Crear un bucket de Cloud Storage {#step-3-create-cloud-storage-bucket}

Cree un bucket de GCS para almacenar los datos de BYOC Logs:

```shell
export BUCKET_NAME="byoc-logs-data-${PROJECT_ID}"

gcloud storage buckets create gs://${BUCKET_NAME} \
  --project=${PROJECT_ID} \
  --location=${REGION} \
  --uniform-bucket-level-access
```

### Paso 4: Crear una instancia de Cloud SQL para PostgreSQL {#step-4-create-cloud-sql-postgresql-instance}

Cree una instancia de Cloud SQL para PostgreSQL para almacenar metadatos:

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

Esto puede tardar unos minutos. Espere a que la instancia esté lista:

```shell
gcloud sql instances describe byoc-logs-postgres \
  --format="value(state)"
# Should output: RUNNABLE
```

Cree la base de datos de BYOC Logs:

```shell
gcloud sql databases create byoc-logs \
  --instance=byoc-logs-postgres
```

Obtenga los detalles de conexión:

```shell
export DB_CONNECTION_NAME=$(gcloud sql instances describe byoc-logs-postgres \
  --format="value(connectionName)")
export DB_PUBLIC_IP=$(gcloud sql instances describe byoc-logs-postgres \
  --format="value(ipAddresses[0].ipAddress)")

echo "Connection Name: ${DB_CONNECTION_NAME}"
echo "Public IP: ${DB_PUBLIC_IP}"
```

Autorice a los nodos de GKE a conectarse a Cloud SQL:

```shell
# Get GKE node external IPs
export NODE_IPS=$(kubectl get nodes -o jsonpath='{.items[*].status.addresses[?(@.type=="ExternalIP")].address}' | tr ' ' ',')

# Authorize the IPs
gcloud sql instances patch byoc-logs-postgres \
  --authorized-networks=${NODE_IPS} \
  --quiet
```

### Paso 5: Configurar IAM y Workload Identity {#step-5-configure-iam-and-workload-identity}

Cree una cuenta de servicio de GCP para BYOC Logs:

```shell
export SERVICE_ACCOUNT_NAME="byoc-logs-sa"

gcloud iam service-accounts create ${SERVICE_ACCOUNT_NAME} \
  --display-name="BYOC Logs Service Account" \
  --project=${PROJECT_ID}
```

Otorgue los roles de IAM necesarios:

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

Cree el espacio de nombres y la cuenta de servicio de Kubernetes:

```shell
kubectl create namespace datadog-byoc-logs

kubectl create serviceaccount byoc-logs-ksa \
  --namespace datadog-byoc-logs

kubectl annotate serviceaccount byoc-logs-ksa \
  --namespace datadog-byoc-logs \
  iam.gke.io/gcp-service-account=${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com
```

Vincule la cuenta de servicio de GCP a la cuenta de servicio de Kubernetes:

```shell
gcloud iam service-accounts add-iam-policy-binding \
  ${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com \
  --role=roles/iam.workloadIdentityUser \
  --member="serviceAccount:${PROJECT_ID}.svc.id.goog[datadog-byoc-logs/byoc-logs-ksa]"
```

### Paso 6: Crear secretos de Kubernetes {#step-6-create-kubernetes-secrets}

Cree un secreto para la clave de API de Datadog:

```shell
kubectl create secret generic datadog-secret \
  --from-literal=api-key=${DD_API_KEY} \
  --namespace=datadog-byoc-logs
```

Cree un secreto para la conexión de PostgreSQL:

<div class="alert alert-danger">La contraseña debe estar codificada en URL. Por ejemplo: <code>/</code> → <code>%2F</code>, <code>+</code> → <code>%2B</code>, <code>=</code> → <code>%3D</code>.</div>

```shell
# URL-encode the password first
# Example: if password is "abc/def+ghi=" it becomes "abc%2Fdef%2Bghi%3D"

kubectl create secret generic byoc-logs-metastore-config \
  --from-literal=QW_METASTORE_URI="postgresql://postgres:${DB_PASSWORD}@${DB_PUBLIC_IP}:5432/byoc-logs" \
  --namespace=datadog-byoc-logs
```

### Paso 7: Instalar BYOC Logs con Helm {#step-7-install-byoc-logs-with-helm}

Agregue el repositorio de Helm de Datadog:

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
```

Cree un archivo `values.yaml`:

Establezca su [sitio de Datadog][2] en {{< region-param key="dd_site" code="true" >}}.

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

Instale BYOC Logs:

```shell
helm install byoc-logs datadog/cloudprem \
  --namespace datadog-byoc-logs \
  --values values.yaml
```

### Paso 8: Agregar el ingress interno de GCE {#step-8-add-internal-gce-ingress}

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

### Paso 9: Instalar el Datadog Agent (recomendado) {#step-9-install-datadog-agent-recommended}

Instale el Datadog Agent para recopilar métricas de los componentes de BYOC Logs y enviarlas a Datadog.

Cree un espacio de nombres independiente para el Datadog Agent:

```shell
kubectl create namespace datadog

# Copy the API key secret to the datadog namespace
kubectl get secret datadog-secret -n datadog-byoc-logs -o yaml | \
  sed 's/namespace: datadog-byoc-logs/namespace: datadog-agent/' | \
  kubectl apply -f -
```

Instale el operador de Datadog:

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

Instale el Datadog Agent:

```shell
kubectl apply -f datadog-operator-values.yaml
```

Verifique que el Datadog Agent esté en ejecución:

```shell
kubectl get pods -n datadog
```

Actualice BYOC Logs para enviar métricas al servicio DogStatsD del Datadog Agent. Agregue esto a su `values.yaml`:

```yaml
# DogStatsD configuration - send metrics to Datadog Agent
dogstatsdServer:
  host:
    value: "datadog-agent.datadog.svc.cluster.local"
  port: 8125
```

Actualice BYOC Logs con la nueva configuración:

```shell
helm upgrade byoc-logs datadog/cloudprem \
  --namespace datadog-byoc-logs \
  --values values.yaml \
  --timeout 10m
```

Verifique la configuración de DogStatsD:

```shell
kubectl get pod -n datadog-byoc-logs -l app.kubernetes.io/component=metastore -o jsonpath='{.items[0].spec.containers[0].env[?(@.name=="CP_DOGSTATSD_SERVER_HOST")].value}'
# Should output: datadog-agent.datadog.svc.cluster.local
```

### Paso 10: Verificar la implementación {#step-10-verify-deployment}

Revise el estado del pod:

```shell
kubectl get pods -n datadog-byoc-logs
```

Todos los pods deben estar en estado `Running` con estatus `READY`:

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

Revise los registros del metastore para verificar una conexión exitosa a la base de datos:

```shell
kubectl logs -n datadog-byoc-logs -l app.kubernetes.io/component=metastore --tail=50
```

## Desinstalar {#uninstall}

Para eliminar completamente BYOC Logs:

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

## Mejores prácticas {#best-practices}

- **Use Workload Identity** en lugar de claves de cuenta de servicio para una mejor seguridad.
- **Habilite las copias de seguridad de Cloud SQL** para la recuperación ante desastres.
- **Use clústeres de GKE regionales** para una alta disponibilidad.
- **Monitoree el uso del disco** en los nodos indexadores y habilite el escalado automático.
- **Configure alertas** en Datadog para el estado de los componentes de BYOC Logs.
- **Use clústeres de GKE privados** para una mayor seguridad en producción.
- **Actualice regularmente** BYOC Logs a la versión más reciente para obtener correcciones de errores y funciones.
- **Pruebe el escalado** en un entorno de pruebas antes de realizar cambios en producción.
- **Almacene la contraseña de la base de datos** en Secret Manager y utilice External Secrets Operator (ESO) o Secrets Store CSI Driver para proporcionar la contraseña a los pods de metastore.

## Próximos pasos {#next-steps}

- Configure sus aplicaciones para enviar telemetría a BYOC Logs
- Configure paneles en Datadog para monitorear el rendimiento de BYOC Logs
- Revise las métricas y los datos de BYOC Logs en su cuenta de Datadog
- Planifique la capacidad según su volumen de datos

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /es/getting_started/site/
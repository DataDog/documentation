---
aliases:
- /es/cloudprem/install/custom_k8s/
description: Aprenda a instalar y configurar BYOC Logs en cualquier clúster de Kubernetes
  usando PostgreSQL y MinIO para el almacenamiento de objetos
further_reading:
- link: /byoc-logs/configure/ingress/
  tag: Documentación
  text: Configure la ingesta de BYOC Logs
- link: /byoc-logs/ingest/
  tag: Documentación
  text: Configurar la ingesta de registros
- link: /byoc-logs/operate/troubleshooting
  tag: Documentación
  text: Solución de problemas de BYOC Logs
private: true
title: Instalar BYOC Logs en Kubernetes con PostgreSQL y MinIO
---
<div class="alert alert-warning">Esta página está archivada y ya no se mantiene. Utiliza MinIO, cuya edición comunitaria ya no recibe mantenimiento. Para conocer los métodos de instalación admitidos, consulte <a href="/byoc-logs/install/">Instalar BYOC Logs</a>.</div>

## Descripción general {#overview}

Esta documentación lo guía a través del proceso de instalación de BYOC (Bring Your Own Cloud) Logs en cualquier clúster de Kubernetes utilizando PostgreSQL para el almacenamiento de metadatos y MinIO para el almacenamiento de objetos compatible con S3.

Esta configuración es ideal para entornos donde usted administra su propia infraestructura o no utiliza los servicios administrados de un proveedor de nube importante.

## Requisitos previos {#prerequisites}

Antes de comenzar, confirme que tiene:

- **kubectl** instalado y configurado para acceder a su clúster de Kubernetes
  ```shell
  kubectl version --client
  ```

- **Helm 3.x** instalado
  ```shell
  helm version
  ```

- Un **clúster de Kubernetes** (v1.25 o superior) en funcionamiento
  ```shell
  kubectl get nodes
  ```

- Una **cuenta de Datadog** con la función BYOC Logs habilitada

- Una **[clave de API de Datadog][1]**

- Una **base de datos PostgreSQL** (v13 o superior) accesible desde su clúster de Kubernetes. Tome nota de los siguientes detalles de conexión:
  - Servidor
  - Puerto (predeterminado: `5432`)
  - Nombre de la base de datos
  - Nombre de usuario
  - Contraseña

- Una **instancia de MinIO** accesible desde su clúster de Kubernetes, con:
  - Un bucket creado para los datos de BYOC Logs (por ejemplo, `byoc-logs`)
  - Una clave de acceso y una clave secreta con permisos de lectura/escritura en el bucket
  - La URL del punto de conexión de MinIO (por ejemplo, `http://minio.minio.svc.cluster.local:9000`)

### Verificar conectividad {#verify-connectivity}

Antes de continuar, confirme que su clúster de Kubernetes pueda acceder tanto a PostgreSQL como a MinIO.

**PostgreSQL**:

```shell
kubectl run psql-client \
  --rm -it \
  --image=bitnami/postgresql:latest \
  --command -- psql "host=<HOST> port=<PORT> dbname=<DATABASE> user=<USERNAME> password=<PASSWORD>"
```

Si se ejecuta correctamente, debería ver un indicador de `psql`.

**MinIO**:

```shell
kubectl run minio-client \
  --rm -it \
  --image=minio/mc:latest \
  --command -- bash -c "mc alias set myminio <MINIO_ENDPOINT> <ACCESS_KEY> <SECRET_KEY> && mc ls myminio/<BUCKET_NAME>"
```

Si tiene éxito, el comando enumera el contenido de su bucket de MinIO.

## Pasos de instalación {#installation-steps}

1. [Instale el chart de Helm de BYOC Logs](#install-the-byoc-logs-helm-chart)
2. [Verifique la instalación](#verification)

## Instale el chart de Helm de BYOC Logs {#install-the-byoc-logs-helm-chart}

1. Agregue y actualice el repositorio de Helm de Datadog:
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

1. Cree un espacio de nombres de Kubernetes para el chart:
   ```shell
   kubectl create namespace <NAMESPACE_NAME>
   ```

   Por ejemplo, para crear un espacio de nombres `byoc-logs`:
   ```shell
   kubectl create namespace byoc-logs
   ```

   **Nota**: Puede establecer un espacio de nombres predeterminado para su contexto actual para evitar tener que escribir `-n <NAMESPACE_NAME>` con cada comando:
   ```shell
   kubectl config set-context --current --namespace=byoc-logs
   ```

1. Almacene su clave de API de Datadog como un secreto de Kubernetes:

   ```shell
   kubectl create secret generic datadog-secret \
   -n <NAMESPACE_NAME> \
   --from-literal api-key="<DD_API_KEY>"
   ```

1. Almacene la cadena de conexión de la base de datos PostgreSQL como un secreto de Kubernetes:

   <div class="alert alert-danger">Si su contraseña contiene caracteres especiales, codifíquelos primero para su uso en una URL. Por ejemplo: <code>/</code> → <code>%2F</code>, <code>+</code> → <code>%2B</code>, <code>=</code> → <code>%3D</code>.</div>

   ```shell
   kubectl create secret generic byoc-logs-metastore-uri \
   -n <NAMESPACE_NAME> \
   --from-literal QW_METASTORE_URI="postgres://<USERNAME>:<PASSWORD>@<HOST>:<PORT>/<DATABASE>"
   ```

1. Almacene las credenciales de MinIO como un secreto de Kubernetes:

   ```shell
   kubectl create secret generic byoc-logs-minio-credentials \
   -n <NAMESPACE_NAME> \
   --from-literal AWS_ACCESS_KEY_ID="<MINIO_ACCESS_KEY>" \
   --from-literal AWS_SECRET_ACCESS_KEY="<MINIO_SECRET_KEY>"
   ```

1. Personalice el chart de Helm:

   Cree un archivo `datadog-values.yaml` para sobrescribir los valores predeterminados con su configuración personalizada. Aquí se definen los ajustes específicos del entorno, como la cuenta de servicio, la configuración de Ingress, las solicitudes y los límites de recursos, entre otros.

   Cualquier parámetro que no se sobrescriba explícitamente en `datadog-values.yaml` recurre a los valores predeterminados definidos en el `values.yaml` del chart.

   ```shell
   # Show default values
   helm show values datadog/cloudprem
   ```

   El siguiente es un archivo `datadog-values.yaml` de ejemplo con anulaciones para una configuración de Kubernetes estándar con MinIO:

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

   Reemplace los siguientes marcadores de posición con sus valores reales:
   - `<BUCKET_NAME>`: El nombre de su bucket de MinIO (por ejemplo, `byoc-logs`)
   - `<MINIO_ENDPOINT>`: La URL del punto de conexión de MinIO (por ejemplo, `http://minio.minio.svc.cluster.local:9000`)

1. Instale o actualice el chart de Helm:

   ```shell
   helm upgrade --install <RELEASE_NAME> datadog/cloudprem \
   -n <NAMESPACE_NAME> \
   -f datadog-values.yaml
   ```

## Verificación {#verification}

### Verifique el estado de la implementación {#check-deployment-status}

Verifique que todos los componentes de BYOC Logs estén en ejecución:

```shell
kubectl get pods -n <NAMESPACE_NAME>
kubectl get ingress -n <NAMESPACE_NAME>
kubectl get services -n <NAMESPACE_NAME>
```

Todos los pods deberían estar en estado `Running`:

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

### Compruebe la conectividad del metastore {#check-metastore-connectivity}

Verifique que el metastore pueda conectarse a PostgreSQL comprobando sus registros:

```shell
kubectl logs -n <NAMESPACE_NAME> -l app.kubernetes.io/component=metastore --tail=50
```

Debería ver entradas de registro que indiquen que la unión al clúster y las operaciones de división se realizaron correctamente, sin errores de conexión.

### Compruebe la conectividad del almacenamiento {#check-storage-connectivity}

Verifique que los indexadores puedan escribir en MinIO comprobando los registros del indexador:

```shell
kubectl logs -n <NAMESPACE_NAME> -l app.kubernetes.io/component=indexer --tail=50
```

## Desinstalar {#uninstall}

Para desinstalar BYOC Logs:

```shell
helm uninstall <RELEASE_NAME> -n <NAMESPACE_NAME>
```

Además, para eliminar el espacio de nombres y los secretos asociados:

```shell
kubectl delete namespace <NAMESPACE_NAME>
```

## Próximo paso {#next-step}

**[Configure la ingesta de registros con el Datadog Agent][2]** - Configure el Datadog Agent para enviar registros a BYOC Logs

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /es/byoc-logs/ingest/agent/
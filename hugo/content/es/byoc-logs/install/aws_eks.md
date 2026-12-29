---
aliases:
- /es/cloudprem/configure/aws_config/
- /es/cloudprem/install/aws_eks/
description: Aprenda a instalar y configurar BYOC Logs en AWS EKS
further_reading:
- link: /byoc-logs/configure/ingress/
  tag: Documentación
  text: Configure la ingesta de BYOC Logs
- link: /byoc-logs/ingest/
  tag: Documentación
  text: Configure la ingesta de registros
title: Instale BYOC Logs en AWS EKS
---
## Descripción general {#overview}

Este documento lo guía a través del proceso de configuración de su entorno de AWS e instalación de BYOC (Bring Your Own Cloud) Logs en AWS EKS.

## Requisitos previos {#prerequisites}

Para una nueva implementación, elija uno de estos métodos:

- **[Datadog Operator][8]**: Utilice Operator v1.33.0 o posterior para administrar el motor y los Observability Pipelines Workers con un recurso `DatadogBYOCCluster`. Este método utiliza la conexión inversa a Datadog.
- **Charts de Helm**: Siga esta página para implementar el motor y luego configure la ingesta por separado.

Si necesita Ingress para una implementación con Operator, comuníquese con su representante de Datadog.

Para implementar BYOC Logs en AWS, debe configurar:
- Credenciales y autenticación de AWS.
- Selección de región de AWS.
- Permisos de IAM para el almacenamiento de objetos S3.
- Base de datos RDS PostgreSQL (recomendada).
- Clúster de EKS.
  - Consulte la documentación de [Dimensionamiento de clúster][1] para obtener pautas sobre cómo planificar sus grupos de nodos según el volumen previsto en TB/día.
- Si no está utilizando el modo automático de EKS, el [EKS Pod Identity Agent][2] y el [EBS CSI driver][3] son necesarios para utilizar volúmenes persistentes y solicitudes de volúmenes persistentes de `searcher.persistentVolume` o `indexer.persistentVolume`.

### Credenciales de AWS {#aws-credentials}

Al iniciar un nodo, BYOC Logs utiliza la cadena de proveedores de credenciales predeterminada de [AWS SDK for Rust][4] para encontrar las credenciales de AWS en este orden:

1. Variables de entorno `AWS_ACCESS_KEY_ID` y `AWS_SECRET_ACCESS_KEY`, con `AWS_SESSION_TOKEN` como una adición opcional para credenciales temporales.
2. Archivo de perfiles de credenciales, normalmente ubicado en `~/.aws/credentials` o especificado de otro modo por las variables de entorno `AWS_SHARED_CREDENTIALS_FILE` y `AWS_PROFILE` si están configuradas y no vacías.
3. Token de identidad web, cargado cuando `AWS_WEB_IDENTITY_TOKEN_FILE` y `AWS_ROLE_ARN` están configurados. Este es el mecanismo utilizado por [Roles de IAM de EKS para cuentas de servicio][5] (IRSA). Para usar IRSA, anote la cuenta de servicio BYOC con `eks.amazonaws.com/role-arn` y configure una política de confianza OIDC en el rol de IAM de destino.
4. Credenciales de contenedor de Amazon ECS, cargadas desde el contenedor de Amazon ECS si la variable de entorno `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI` está configurada.
5. Credenciales de perfil de instancia, utilizadas en instancias de Amazon EC2 y entregadas a través del servicio de metadatos de Amazon EC2.

Se devuelve un error si no se encuentran credenciales en la cadena.

### Región de AWS {#aws-region}

BYOC Logs intenta encontrar la región de AWS desde múltiples fuentes, utilizando el siguiente orden de precedencia:

1. **Variables de entorno**: Comprueba `AWS_REGION`, luego `AWS_DEFAULT_REGION`.
2. **Archivo de configuración de AWS**: Normalmente ubicado en `~/.aws/config`, o en la ruta especificada por la variable de entorno `AWS_CONFIG_FILE` (si está configurada y no vacía).
3. **Metadatos de instancia de EC2**: Utiliza la región de la instancia de Amazon EC2 que se está ejecutando actualmente.
4. **Predeterminado**: Recurre a `us-east-1` si ninguna otra fuente proporciona una región.

<div class="alert alert-warning">La región de AWS resuelta debe coincidir con la región del bucket de S3 utilizado para el almacenamiento de BYOC Logs.</div>


### Acceso de IAM para S3 {#iam-access-for-s3}

Acciones autorizadas requeridas:

- `ListBucket` (en el bucket directamente)
- `GetObject`
- `PutObject`
- `DeleteObject`
- `ListMultipartUploadParts`
- `AbortMultipartUpload`

1. Copie el siguiente JSON en un archivo, reemplazando `<S3_BUCKET_NAME>` con el nombre de su bucket:

```json
{
 "Version": "2012-10-17",
 "Statement": [
   {
     "Effect": "Allow",
     "Action": [
       "s3:ListBucket"
     ],
     "Resource": [
       "arn:aws:s3:::<S3_BUCKET_NAME>"
     ]
   },
   {
     "Effect": "Allow",
     "Action": [
       "s3:GetObject",
       "s3:PutObject",
       "s3:DeleteObject",
       "s3:ListMultipartUploadParts",
       "s3:AbortMultipartUpload"
     ],
     "Resource": [
       "arn:aws:s3:::<S3_BUCKET_NAME>/*"
     ]
   }
 ]
}
```

2. Cree la política de IAM, reemplazando `<JSON_FILENAME>` con el nombre del archivo que creó en el paso 1:

```bash
aws iam create-policy \
  --policy-name <POLICY_NAME> \
  --policy-document file://<JSON_FILENAME> \
  --region <AWS_REGION>
```

3. Obtenga el ARN de la política para la creación de roles:

```bash
POLICY_ARN=$(aws iam list-policies --query \
  "Policies[?PolicyName=='<POLICY_NAME>'].Arn" \
  --output text)
```

4. Cree el rol de IAM y la cuenta de servicio:

   El siguiente comando crea la cuenta de servicio utilizada por el ejemplo de Helm. Para una implementación de Operator, siga [Configurar el rol de IAM][9] en su lugar.

```bash
eksctl create iamserviceaccount \
  --name byoclogs \
  --namespace <NAMESPACE_NAME> \
  --cluster <CLUSTER_NAME> \
  --role-name byoclogs \
  --region <AWS_REGION> \
  --attach-policy-arn $POLICY_ARN \
  --approve
```

Esto crea un rol de IAM llamado `byoclogs` y una cuenta de servicio de Kubernetes llamada `byoclogs` en el espacio de nombres `<NAMESPACE_NAME>`. Si el espacio de nombres aún no existe, el comando lo crea.

### Cree una base de datos RDS {#create-an-rds-database}

Cree una instancia de RDS con el siguiente comando, reemplazando `<PASSWORD>` con la contraseña que desee:

```shell
aws rds create-db-instance \
  --db-instance-identifier byoclogs-demo-postgres \
  --db-instance-class db.t4g.medium \
  --engine postgres \
  --engine-version 18.3 \
  --master-username byoclogs \
  --master-user-password '<PASSWORD>' \
  --allocated-storage 20 \
  --storage-type gp3 \
  --db-subnet-group-name <DB-SUBNET-GROUP-NAME> \
  --vpc-security-group-ids <EKS-CLUSTER-SECURITY-GROUP-ID> \
  --db-name byoclogs \
  --backup-retention-period 7 \
  --region <AWS_REGION> \
  --no-multi-az
```

La bandera `--backup-retention-period 7` habilita las copias de seguridad automatizadas con un período de retención de 7 días. Habilite las copias de seguridad para la recuperación ante desastres en implementaciones de producción.

Puede recuperar información de RDS ejecutando los siguientes comandos de shell. Los siguientes comandos recuperan información para la instancia de RDS creada anteriormente:

```shell
# Get RDS instance details
RDS_INFO=$(aws rds describe-db-instances --db-instance-identifier byoclogs-demo-postgres --query 'DBInstances[0].{Status:DBInstanceStatus,Endpoint:Endpoint.Address,Port:Endpoint.Port,Database:DBName}' --output json 2>/dev/null)

STATUS=$(echo $RDS_INFO | jq -r '.Status')
ENDPOINT=$(echo $RDS_INFO | jq -r '.Endpoint')
PORT=$(echo $RDS_INFO | jq -r '.Port')
DATABASE=$(echo $RDS_INFO | jq -r '.Database')

echo ""
echo "Full URI:"
# Replace <PASSWORD> with the master-user-password you set for the instance
echo "postgres://byoclogs:<PASSWORD>@$ENDPOINT:$PORT/$DATABASE"
echo ""
```

## Pasos de instalación {#installation-steps}

Los siguientes comandos de instalación, verificación y desinstalación se aplican al chart de Helm de BYOC Logs. Para una implementación con el Datadog Operator, siga [Instalar BYOC Logs con el Datadog Operator][8].

1. [Instale el chart de Helm de BYOC Logs](#install-the-byoc-logs-helm-chart)
2. [Verifique la instalación](#verification)

## Instale el chart de Helm de BYOC Logs {#install-the-byoc-logs-helm-chart}

1. Agregue y actualice el repositorio de Helm de Datadog:
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

1. Almacene su clave de API de Datadog como un secreto de Kubernetes:

   ```shell
   kubectl create secret generic datadog-secret \
   -n <NAMESPACE_NAME> \
   --from-literal api-key="<DD_API_KEY>"
   ```

   <div class="alert alert-tip"><p>Puede establecer un espacio de nombres predeterminado para su contexto actual para evitar tener que escribir <code>-n &lt;NAMESPACE_NAME&gt;</code> con cada comando:</p>
   <pre><code>kubectl config set-context --current --namespace=&lt;NAMESPACE_NAME&gt;</code></pre></div>

1. Almacene la cadena de conexión de la base de datos PostgreSQL como un secreto de Kubernetes:
   ```shell
   kubectl create secret generic byoclogs-metastore-uri \
   -n <NAMESPACE_NAME> \
   --from-literal QW_METASTORE_URI="postgres://<USERNAME>:<PASSWORD>@<ENDPOINT>:<PORT>/<DATABASE>"
   ```

1. Personalice el chart de Helm

   Cree un archivo `datadog-values.yaml` para sobrescribir los valores predeterminados con su configuración personalizada. Aquí es donde define los ajustes específicos del entorno, como la etiqueta de la imagen, el ID de cuenta de AWS, la cuenta de servicio, la configuración de ingress, las solicitudes y límites de recursos, y más.

   <div class="alert alert-info"><p>El <code>storageClass</code> (<code>sc</code>) utilizado en el archivo de ejemplo a continuación es <code>gp3</code>, el cual no está instalado de forma predeterminada y no es el predeterminado <code>sc</code> para EKS. Para crear la clase de almacenamiento gp3, siga las instrucciones en esta <a href="https://docs.aws.amazon.com/eks/latest/userguide/create-storage-class.html">guía de AWS</a>. Si no desea establecer gp3 como predeterminado (y migrar desde gp2), establezca <code>storageclass.kubernetes.io/is-default-class: "false"</code>.</p>
   
   <p>Datadog recomienda volúmenes de almacenamiento gp3 para BYOC Logs a fin de proporcionar la flexibilidad de IOPS y rendimiento necesaria para admitir tasas de indexación más altas.</p>
   </div>

   Cualquier parámetro que no se sobrescriba explícitamente en `datadog-values.yaml` recurre a los valores predeterminados definidos [en el `values.yaml` del chart][6].

   ```shell
   # Show default values
   helm show values datadog/cloudprem
   ```

   Aquí tiene un ejemplo de un archivo `datadog-values.yaml` con sobrescrituras:

   ```yaml
   aws:
     accountId: "123456789012"

   # Environment variables
   # Any environment variables defined here are available to all pods in the deployment
   # Replace the "us-west-1" example below with your AWS region.
   environment:
     - name: AWS_REGION
       value: "us-west-1"

   # Datadog configuration
   datadog:
      # The Datadog [site](https://docs.datadoghq.com/es/getting_started/site/) to connect to. Defaults to `datadoghq.com`.
      # site: datadoghq.com
      # The name of the existing Secret containing the Datadog API key. The secret key name must be `api-key`.
      apiKeyExistingSecret: datadog-secret

   # Service account configuration
   # `serviceAccount.create: false` references the service account created with eksctl.
   # The chart uses this service account to access S3.
   serviceAccount:
     create: false
     name: byoclogs
     # eksRoleName is the name of the IAM role to use for the service account.
     # If serviceAccount.create is set to true, the following annotations will be added to the service account:
     # - eks.amazonaws.com/role-arn:arn:aws:iam::<aws.accountId>:role/<serviceAccount.eksRoleName>
     # - eks.amazonaws.com/sts-regional-endpoints:"true"
     eksRoleName: byoclogs
     extraAnnotations: {}

   # BYOC Logs node configuration
   config:
     # A meaningful, stable name that identifies the cluster in Datadog.
     cluster_id: <CLUSTER_ID>
     # The root URI where index data is stored. This should be an S3 path.
     # All indexes created in BYOC Logs are stored under this location.
     default_index_root_uri: s3://<BUCKET_NAME>/indexes

   # Internal ingress configuration for access within the VPC
   # The ingress provisions an Application Load Balancer (ALB) in AWS which is created in private subnets.
   #
   # Additional annotations can be added to customize the ALB behavior.
   ingress:
     internal:
       enabled: true
       name: byoclogs-internal
       host: byoclogs.example.internal
       extraAnnotations:
         alb.ingress.kubernetes.io/load-balancer-name: byoclogs-internal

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
           name: byoclogs-metastore-uri

   # Indexer configuration
   # The indexer is responsible for processing and indexing incoming data. It receives data from various sources (for example, Datadog Agents, log collectors)
   # and transforms it into searchable files called "splits" stored in S3.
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
       storageClass: gp3

   # Searcher configuration
   # The searcher is responsible for executing search queries against the indexed data stored in S3.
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
   ```

1. Instale o actualice el chart de Helm:

   ```shell
   helm upgrade --install <RELEASE_NAME> datadog/cloudprem \
   -n <NAMESPACE_NAME> \
   -f datadog-values.yaml
   ```

   <div class="alert alert-info">Si un pod permanece pendiente con una advertencia sobre memoria o CPU insuficiente y no hay nodos disponibles, cambie <code>indexer.podSize</code> a <code>medium</code> en <code>datadog-values.yaml</code> y ejecute el <code>helm upgrade --install</code> comando de nuevo.</div>

## Verificación {#verification}

### Verifique el estado de la implementación {#check-deployment-status}

Verifique que todos los componentes de BYOC Logs estén en ejecución:

```shell
kubectl get pods -n <NAMESPACE_NAME>
kubectl get ingress -n <NAMESPACE_NAME>
kubectl get services -n <NAMESPACE_NAME>
```

## Desinstalar {#uninstall}

Para desinstalar BYOC Logs:

```shell
helm uninstall <RELEASE_NAME> \
-n <NAMESPACE_NAME>
```

## Próximo paso {#next-step}

**[Configure la ingesta de registros con el Datadog Agent][7]** - Configure el Datadog Agent para enviar registros a BYOC Logs

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/byoc-logs/operate/sizing/
[2]: https://docs.aws.amazon.com/eks/latest/userguide/pod-id-agent-setup.html
[3]: https://docs.aws.amazon.com/eks/latest/userguide/ebs-csi.html
[4]: https://docs.aws.amazon.com/sdk-for-rust/latest/dg/credentials.html
[5]: https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html
[6]: https://github.com/DataDog/helm-charts/blob/main/charts/cloudprem/values.yaml
[7]: /es/byoc-logs/ingest/agent/
[8]: /es/byoc-logs/install/datadog_operator/
[9]: /es/byoc-logs/install/datadog_operator/#configure-the-iam-role
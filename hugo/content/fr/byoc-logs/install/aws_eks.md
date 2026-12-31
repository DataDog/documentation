---
aliases:
- /fr/cloudprem/configure/aws_config/
- /fr/cloudprem/install/aws_eks/
description: Découvrir comment installer et configurer BYOC Logs sur AWS EKS
further_reading:
- link: /byoc-logs/configure/ingress/
  tag: Documentation
  text: Configurer l'entrée de BYOC Logs
- link: /byoc-logs/ingest/
  tag: Documentation
  text: Configurer l'ingestion de logs
title: Installer BYOC Logs sur AWS EKS
---
## Présentation {#overview}

Ce document vous guide tout au long du processus de configuration de votre environnement AWS et d'installation de BYOC (Bring Your Own Cloud) Logs sur AWS EKS.

## Prérequis {#prerequisites}

Pour un nouveau déploiement, choisissez l'une de ces méthodes :

- **[Datadog Operator][8]** : Utilisez l'Operator v1.33.0 ou une version ultérieure pour gérer le moteur et les Observability Pipelines Workers avec une ressource `DatadogBYOCCluster`. Cette méthode utilise la connexion inversée vers Datadog.
- **Charts Helm** : Suivez cette page pour déployer le moteur, puis configurez l'ingestion séparément.

Si vous avez besoin d'Ingress pour un déploiement avec l'Operator, contactez votre représentant Datadog.

Pour déployer BYOC Logs sur AWS, vous devez configurer :
- Identifiants et authentification AWS.
- Sélection de la région AWS.
- Autorisations IAM pour le stockage d'objets S3.
- Base de données RDS PostgreSQL (recommandée).
- Cluster EKS.
  - Consultez la documentation [Cluster Sizing][1] pour obtenir des directives sur la planification de vos groupes de nœuds en fonction du volume de To/jour attendu.
- Si vous n'utilisez pas le mode automatique EKS, l'[EKS Pod Identity Agent][2] et le [pilote EBS CSI][3] sont requis pour utiliser des volumes persistants et des demandes de volumes persistants à partir de `searcher.persistentVolume` ou `indexer.persistentVolume`.

### Identifiants AWS {#aws-credentials}

Lors du démarrage d'un nœud, BYOC Logs utilise la chaîne de fournisseurs d'identifiants par défaut du [SDK AWS pour Rust][4] pour trouver les identifiants AWS dans cet ordre :

1. Variables d'environnement `AWS_ACCESS_KEY_ID` et `AWS_SECRET_ACCESS_KEY`, avec `AWS_SESSION_TOKEN` comme ajout optionnel pour les identifiants temporaires.
2. Fichier de profils d'identification, généralement situé à `~/.aws/credentials` ou spécifié par les variables d'environnement `AWS_SHARED_CREDENTIALS_FILE` et `AWS_PROFILE` si elles sont définies et non vides.
3. Jeton d'identité Web, chargé lorsque `AWS_WEB_IDENTITY_TOKEN_FILE` et `AWS_ROLE_ARN` sont définis. Il s'agit du mécanisme utilisé par [EKS IAM Roles for Service Accounts][5] (IRSA). Pour utiliser IRSA, annotez le compte de service BYOC avec `eks.amazonaws.com/role-arn` et configurez une politique de confiance OIDC sur le rôle IAM cible.
4. Identifiants de conteneur Amazon ECS, chargés depuis le conteneur Amazon ECS si la variable d'environnement `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI` est définie.
5. Identifiants de profil d'instance, utilisés sur les instances Amazon EC2 et fournis via le service de métadonnées Amazon EC2.

Une erreur est renvoyée si aucun identifiant n'est trouvé dans la chaîne.

### Région AWS {#aws-region}

BYOC Logs tente de trouver la région AWS à partir de plusieurs sources, en utilisant l'ordre de priorité suivant :

1. **Variables d'environnement** : Vérifie `AWS_REGION`, puis `AWS_DEFAULT_REGION`.
2. **Fichier de configuration AWS** : Généralement situé à `~/.aws/config`, ou au chemin spécifié par la variable d'environnement `AWS_CONFIG_FILE` (si elle est définie et non vide).
3. **Métadonnées d'instance EC2** : Utilise la région de l'instance Amazon EC2 en cours d'exécution.
4. **Par défaut** : Utilise `us-east-1` si aucune autre source ne fournit de région.

<div class="alert alert-warning">La région AWS résolue doit correspondre à la région du compartiment S3 utilisé pour le stockage de BYOC Logs.</div>


### Accès IAM pour S3 {#iam-access-for-s3}

Actions autorisées requises :

- `ListBucket` (directement sur le compartiment)
- `GetObject`
- `PutObject`
- `DeleteObject`
- `ListMultipartUploadParts`
- `AbortMultipartUpload`

1. Copiez le JSON suivant dans un fichier, en remplaçant `<S3_BUCKET_NAME>` par le nom de votre compartiment :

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

2. Créez la politique IAM, en remplaçant `<JSON_FILENAME>` par le nom du fichier que vous avez créé à l'étape 1 :

```bash
aws iam create-policy \
  --policy-name <POLICY_NAME> \
  --policy-document file://<JSON_FILENAME> \
  --region <AWS_REGION>
```

3. Obtenez l'ARN de la politique pour la création du rôle :

```bash
POLICY_ARN=$(aws iam list-policies --query \
  "Policies[?PolicyName=='<POLICY_NAME>'].Arn" \
  --output text)
```

4. Créez le rôle IAM et le compte de service :

   La commande suivante crée le compte de service utilisé par l'exemple Helm. Pour un déploiement avec l'Operator, suivez plutôt [Configurer le rôle IAM][9].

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

Ceci crée un rôle IAM appelé `byoclogs` et un compte de service Kubernetes appelé `byoclogs` dans l'espace de noms `<NAMESPACE_NAME>`. Si l'espace de noms n'existe pas déjà, la commande le crée.

### Créer une base de données RDS {#create-an-rds-database}

Créez une instance RDS avec la commande suivante, en remplaçant `<PASSWORD>` par le mot de passe souhaité :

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

L'indicateur `--backup-retention-period 7` active les sauvegardes automatisées avec une période de rétention de 7 jours. Activez les sauvegardes pour la reprise après sinistre dans les déploiements de production.

Vous pouvez récupérer les informations RDS en exécutant les commandes shell suivantes. Les commandes ci-dessous récupèrent les informations de l'instance RDS créée ci-dessus :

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

## Étapes d'installation {#installation-steps}

Les commandes d'installation, de vérification et de désinstallation suivantes s'appliquent au chart Helm BYOC Logs. Pour un déploiement avec le Datadog Operator, suivez [Installer BYOC Logs avec le Datadog Operator][8].

1. [Installer le chart Helm BYOC Logs](#install-the-byoc-logs-helm-chart)
2. [Vérifier l'installation](#verification)

## Installer le chart Helm BYOC Logs {#install-the-byoc-logs-helm-chart}

1. Ajouter et mettre à jour le dépôt Helm Datadog :
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

1. Stockez la clé d'API Datadog en tant que secret Kubernetes :

   ```shell
   kubectl create secret generic datadog-secret \
   -n <NAMESPACE_NAME> \
   --from-literal api-key="<DD_API_KEY>"
   ```

   <div class="alert alert-tip"><p>Vous pouvez définir un espace de noms par défaut pour votre contexte actuel afin d'éviter d'avoir à taper <code>-n &lt;NAMESPACE_NAME&gt;</code> à chaque commande :</p>
   <pre><code>kubectl config set-context --current --namespace=&lt;NAMESPACE_NAME&gt;</code></pre></div>

1. Stockez la chaîne de connexion à la base de données PostgreSQL en tant que secret Kubernetes :
   ```shell
   kubectl create secret generic byoclogs-metastore-uri \
   -n <NAMESPACE_NAME> \
   --from-literal QW_METASTORE_URI="postgres://<USERNAME>:<PASSWORD>@<ENDPOINT>:<PORT>/<DATABASE>"
   ```

1. Personnaliser le chart Helm

   Créez un fichier `datadog-values.yaml` pour remplacer les valeurs par défaut par votre configuration personnalisée. C'est ici que vous définissez les paramètres spécifiques à l'environnement tels que le tag d'image, l'ID de compte AWS, le compte de service, la configuration de l'ingress, les demandes et limites de ressources, et plus encore.

   <div class="alert alert-info"><p>Le <code>storageClass</code> (<code>sc</code>) utilisé dans l'exemple de fichier ci-dessous est <code>gp3</code>, qui n'est pas installé par défaut et n'est pas la valeur par défaut <code>sc</code> pour EKS. Pour créer la classe de stockage gp3, suivez les instructions de ce <a href="https://docs.aws.amazon.com/eks/latest/userguide/create-storage-class.html">guide AWS</a>. Si vous ne souhaitez pas définir gp3 comme valeur par défaut (et migrer depuis gp2), définissez <code>storageclass.kubernetes.io/is-default-class: "false"</code>.</p>
   
   <p>Datadog recommande les volumes de stockage gp3 pour BYOC Logs afin d'offrir la flexibilité en termes d'IOPS et de débit nécessaire pour prendre en charge des taux d'indexation plus élevés.</p>
   </div>

   Tous les paramètres qui ne sont pas explicitement remplacés dans `datadog-values.yaml` prennent les valeurs par défaut définies [dans le `values.yaml` du chart][6].

   ```shell
   # Show default values
   helm show values datadog/cloudprem
   ```

   Voici un exemple de fichier `datadog-values.yaml` avec des remplacements :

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
      # The Datadog [site](https://docs.datadoghq.com/fr/getting_started/site/) to connect to. Defaults to `datadoghq.com`.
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

1. Installez ou mettez à niveau le chart Helm :

   ```shell
   helm upgrade --install <RELEASE_NAME> datadog/cloudprem \
   -n <NAMESPACE_NAME> \
   -f datadog-values.yaml
   ```

   <div class="alert alert-info">Si un pod reste en attente avec un avertissement concernant une mémoire ou un CPU insuffisant et aucun nœud disponible, modifiez <code>indexer.podSize</code> par <code>medium</code> dans <code>datadog-values.yaml</code> et exécutez la <code>helm upgrade --install</code> commande à nouveau.</div>

## Vérification {#verification}

### Vérifier le statut du déploiement {#check-deployment-status}

Vérifiez que tous les composants BYOC Logs sont en cours d'exécution :

```shell
kubectl get pods -n <NAMESPACE_NAME>
kubectl get ingress -n <NAMESPACE_NAME>
kubectl get services -n <NAMESPACE_NAME>
```

## Désinstallez {#uninstall}

Pour désinstaller BYOC Logs :

```shell
helm uninstall <RELEASE_NAME> \
-n <NAMESPACE_NAME>
```

## Étape suivante {#next-step}

**[Configurer l'ingestion de logs avec le Datadog Agent][7]** - Configurez le Datadog Agent pour envoyer les logs à BYOC Logs

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/byoc-logs/operate/sizing/
[2]: https://docs.aws.amazon.com/eks/latest/userguide/pod-id-agent-setup.html
[3]: https://docs.aws.amazon.com/eks/latest/userguide/ebs-csi.html
[4]: https://docs.aws.amazon.com/sdk-for-rust/latest/dg/credentials.html
[5]: https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html
[6]: https://github.com/DataDog/helm-charts/blob/main/charts/cloudprem/values.yaml
[7]: /fr/byoc-logs/ingest/agent/
[8]: /fr/byoc-logs/install/datadog_operator/
[9]: /fr/byoc-logs/install/datadog_operator/#configure-the-iam-role
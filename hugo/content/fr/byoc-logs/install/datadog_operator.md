---
description: Déployez un nouveau cluster BYOC et des Observability Pipelines Workers
  sur Amazon EKS avec le Datadog Operator.
further_reading:
- link: /containers/datadog_operator/crd_byoccluster/
  tag: Documentation
  text: Configuration de DatadogBYOCCluster
- link: /containers/datadog_operator/crd_byoccluster/#image-overrides
  tag: Documentation
  text: Configurer les remplacements d'image
- link: /byoc-logs/operate/troubleshooting/
  tag: Documentation
  text: Dépannage BYOC
- link: https://www.datadoghq.com/blog/simplify-byoc-cluster-operations-with-datadog-operator/
  tag: Blog
  text: Simplifier les opérations de cluster BYOC avec le Datadog Operator
title: Installer BYOC Logs avec le Datadog Operator
---
## Présentation {#overview}

Utilisez le Datadog Operator v1.33.0 ou une version ultérieure pour déployer un nouveau cluster BYOC sur Amazon EKS. Une ressource personnalisée `DatadogBYOCCluster` déclare les composants du moteur BYOC et les Observability Pipelines Workers qui leur envoient des logs. L'opérateur crée et réconcilie leurs ressources Kubernetes, configure la connexion entre les Workers et les indexeurs et signale leur disponibilité.

Ce guide couvre les nouveaux déploiements sur AWS qui utilisent la [connexion inverse vers Datadog][1]. L'opérateur ne prend pas en charge la configuration d'Ingress BYOC. Si votre déploiement nécessite Ingress, contactez votre représentant Datadog. Pour GCP ou Azure, utilisez les [guides d'installation Helm][2].

L'opérateur utilise des images par défaut pour le moteur BYOC et les Workers. La mise à niveau de l'opérateur met également à jour ces images par défaut. Les tags ou digests d'image explicites dans `spec.imageOverrides` épinglent l'image correspondante. Voir [Remplacements d'image][3].

## Prérequis {#prerequisites}

- BYOC Logs et Observability Pipelines activés dans votre organisation Datadog. Pour demander l'accès à BYOC Logs, contactez votre équipe de compte Datadog ou le [support Datadog][22].
- Un cluster EKS qui répond aux [exigences du cluster Kubernetes BYOC][21], avec un accès `kubectl` et Helm installé.
- Un bucket S3 et une base de données PostgreSQL accessibles depuis les pods BYOC. L'opérateur ne provisionne pas ces services. Consultez les [prérequis AWS][4].
- Un rôle IAM avec les [autorisations S3 requises][5] et une politique de confiance IRSA pour le compte de service BYOC.
- Un provisionneur de volumes persistants et une StorageClass, cette dernière étant définie par défaut ou spécifiée dans les modèles de demande de volume.
- Accès sortant vers Datadog et les registres d'images, ainsi qu'une connectivité vers S3 et PostgreSQL. Les sources de logs doivent pouvoir atteindre le Service du Worker.

L'exemple utilise une réplique par composant requis. Dimensionnez les [ressources, répliques et stockage][7] pour votre charge de travail. Les paramètres omis utilisent les [valeurs par défaut de l'opérateur][7].

### Configurer le rôle IAM {#configure-the-iam-role}

Pour cet exemple, configurez le [rôle IRSA][6] pour faire confiance à `system:serviceaccount:byoc:byoc-demo` avec l'audience `sts.amazonaws.com`. Définissez son ARN dans `spec.provider.aws.irsaRoleARN`. L'opérateur crée le compte de service `byoc-demo` dans l'espace de noms `byoc`.

## Installer le Datadog Operator {#install-the-operator}

Le contrôleur BYOC est désactivé par défaut. Activez-le et installez les deux CRD `DatadogBYOCCluster` et `DatadogObservabilityPipelinesWorker`. Vous créez la ressource `DatadogBYOCCluster` ; l'opérateur crée et gère ses ressources Worker.

Ajoutez le dépôt de chart Datadog :

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
```

Pour une nouvelle installation de l'opérateur dédiée à BYOC, créez `operator-values.yaml`. Ces paramètres activent les contrôleurs et les CRD BYOC et désactivent les contrôleurs et les CRD non associés activés par défaut :

```yaml
datadogBYOCCluster:
  enabled: true
datadogAgent:
  enabled: false
datadogAgentInternal:
  enabled: false
datadogCSIDriver:
  enabled: false

datadogCRDs:
  crds:
    datadogAgents: false
    datadogMetrics: false
    datadogPodAutoscalers: false
    datadogPodAutoscalerClusterProfiles: false
    datadogMonitors: false
    datadogCSIDrivers: false
    datadogAgentInternals: false
    datadogInstrumentations: false
    datadogBYOCClusters: true
    datadogObservabilityPipelinesWorkers: true

watchNamespaces:
  - ""
```

Utilisez la version 2.33.0 ou ultérieure du chart Helm de Datadog Operator avec l'image par défaut de l'opérateur fournie par le chart. La version du chart et la version de l'image de l'opérateur sont des numéros de version distincts.

`watchNamespaces: [""]` surveille tous les espaces de noms, y compris l'espace de noms `byoc` utilisé dans ce guide. Pour restreindre le périmètre de surveillance, listez les espaces de noms à gérer, y compris `byoc`. Si vous omettez ce paramètre, l'opérateur ne surveille que son espace de noms d'installation.

Pour une nouvelle installation de l'opérateur, exécutez :

```shell
helm install datadog-operator datadog/datadog-operator \
  --version 2.33.0 \
  --namespace datadog \
  --create-namespace \
  --values operator-values.yaml
```

Si un opérateur est déjà installé, activez `datadogBYOCCluster` et les deux CRD liés au BYOC dans son fichier de valeurs existant. Mettez à niveau cette version dans son espace de noms existant. Conservez les autres contrôleurs et CRD activés. N'appliquez pas les paramètres `false` de l'exemple précédent. Incluez `byoc` dans son périmètre de surveillance. Voir [Installation de l'opérateur][9].

Vérifiez que les deux CRD sont installés et que le pod de l'opérateur est en cours d'exécution :

```shell
kubectl get crd datadogbyocclusters.datadoghq.com \
  datadogobservabilitypipelinesworkers.datadoghq.com
kubectl get pods -n datadog
```

## Créer le pipeline {#create-the-pipeline}

Créez le pipeline Observability Pipelines avant d'appliquer la ressource BYOC. L'opérateur déploie des Workers pour un pipeline existant. Il ne crée pas le pipeline.

1. Ouvrez [Observability Pipelines][10] et créez un pipeline.
2. Choisissez une [source][11].
3. Configurez tous les processeurs dont vous avez besoin ainsi qu'une [destination BYOC][12]. L'opérateur fournit l'endpoint de destination au Worker.
4. Enregistrez le pipeline et copiez son ID de pipeline. Utilisez cet ID dans `spec.components.pipelines[].pipelineID`.

## Créer l'espace de noms et les secrets {#create-the-namespace-and-secrets}

Créez l'espace de noms :

```shell
kubectl create namespace byoc
```

Stockez la clé d'API Datadog et l'URI de connexion PostgreSQL dans des Secrets dans cet espace de noms :

```shell
kubectl create secret generic datadog-secret \
  --namespace byoc \
  --from-literal=api-key='<DATADOG_API_KEY>'

kubectl create secret generic byoc-postgres \
  --namespace byoc \
  --from-literal=primary-uri='postgresql://<USERNAME>:<PASSWORD>@<HOST>:<PORT>/<DATABASE>'
```

Utilisez les paramètres de connexion à la base de données requis par votre service PostgreSQL, y compris les paramètres TLS si nécessaire. Encodez pour les URL les caractères spéciaux du nom d'utilisateur et du mot de passe.

## Créer le cluster BYOC {#create-the-byoc-cluster}

Enregistrez la configuration suivante sous `byoc-cluster.yaml`. Remplacez `<AWS_ACCOUNT_ID>`, `<BYOC_ROLE>`, `<PIPELINE_ID>` et `<S3_BUCKET>`. Définissez la région AWS pour qu'elle corresponde au bucket et définissez `spec.datadog.site` sur votre [site Datadog][13]. Remplacez `<SOURCE_PORT_NAME>` et `<SOURCE_PORT>` par le [nom du port et le port numérique][19] pour la source que vous avez configurée dans le pipeline.

```yaml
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
```

Appliquez la ressource :

```shell
kubectl apply -f byoc-cluster.yaml
```

L'opérateur définit la destination du Worker sur l'endpoint de l'indexeur du cluster. Le Worker hérite du site Datadog partagé et de la clé d'API. N'installez pas de release Helm Worker distincte pour la même entrée dans `spec.components.pipelines`.

## Vérifier le déploiement {#verify-the-deployment}

Inspectez la ressource BYOC, son Worker géré et les charges de travail :

```shell
kubectl get datadogbyoccluster byoc-demo -n byoc -o yaml
kubectl get datadogobservabilitypipelinesworkers -n byoc
kubectl get pods,services,pvc -n byoc
kubectl wait --for=condition=Available \
  datadogbyoccluster/byoc-demo -n byoc --timeout=10m
```

Vérifiez que `Reconciled` et `Available` sont `True` pour la génération actuelle de la ressource. `Available` agrège l'état de santé de la charge de travail ; il ne vérifie pas qu'un log a atteint BYOC. Si le délai d'attente est dépassé, inspectez les conditions, les événements de pod et le statut des PVC à l'aide du [guide de dépannage][14].

Dans Datadog, ouvrez la [page **BYOC Logs**][20] et confirmez que le cluster est connecté.

### Envoyer un log de test {#send-a-test-log}

Envoyez un log de test via la source configurée dans votre pipeline. Pour les sources qui envoient des logs au Worker, utilisez l'adresse de Service `byoc-demo-pipeline-default.byoc.svc.cluster.local` avec le port source et le protocole configurés. Ce Service est accessible depuis l'intérieur du cluster Kubernetes. Suivez la [documentation de la source][11] pour la configuration de l'expéditeur.

Dans [Log Explorer][15], sélectionnez l'index BYOC Logs du cluster et confirmez que le log de test apparaît.

## Configurer un déploiement de production {#configure-a-production-deployment}

- Définissez les demandes de ressources, les limites de mémoire, le nombre de réplicas et le stockage à l'aide du [guide de dimensionnement][7].
- Configurez les [tampons de Worker persistants et le temps d'arrêt][16] pour vos besoins d'ingestion.
- Configurez la [mise à l'échelle automatique][17] et la [surveillance][18]. Déployez le Datadog Agent ou DogStatsD séparément pour collecter les métriques du moteur.
- Ajoutez des composants optionnels, plusieurs pipelines et des paramètres de planification partagés à l'aide de la [référence CRD][8].
- Mettez à jour le manifeste `DatadogBYOCCluster` pour modifier les charges de travail gérées. L'Opérateur réconcilie les modifications manuelles apportées aux ressources générées avec la configuration déclarée.

## Supprimer le déploiement {#delete-the-deployment}

Arrêtez les sources de logs en amont et laissez les Workers vider leurs tampons avant de supprimer le cluster :

```shell
kubectl delete datadogbyoccluster byoc-demo -n byoc
```

L'Opérateur attend que les Workers gérés soient supprimés avant de supprimer l'indexeur. Maintenez l'Opérateur en cours d'exécution jusqu'à ce que le nettoyage soit terminé. L'ordre d'arrêt ne garantit pas que les tampons se vident pendant le délai de grâce configuré pour l'arrêt.

La suppression du cluster ne supprime pas le bucket S3 ou la base de données PostgreSQL correspondant. Inspectez les PVC restants avant tout nettoyage de stockage séparé ; ils peuvent contenir des données mises en tampon. Ne supprimez l'Opérateur qu'une fois le nettoyage de ses ressources gérées terminé et après avoir vérifié qu'aucune autre ressource n'en dépend.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/byoc-logs/introduction/network/
[2]: /fr/byoc-logs/install/
[3]: /fr/containers/datadog_operator/crd_byoccluster/#image-overrides
[4]: /fr/byoc-logs/install/aws_eks/#prerequisites
[5]: /fr/byoc-logs/install/aws_eks/#iam-access-for-s3
[6]: https://docs.aws.amazon.com/eks/latest/userguide/associate-service-account-role.html
[7]: /fr/byoc-logs/operate/sizing/#operator-resource-configuration
[8]: /fr/containers/datadog_operator/crd_byoccluster/
[9]: https://github.com/DataDog/datadog-operator/blob/main/docs/installation.md
[10]: https://app.datadoghq.com/observability-pipelines
[11]: /fr/observability_pipelines/sources/
[12]: /fr/observability_pipelines/destinations/datadog_byoc_logs/
[13]: /fr/getting_started/site/
[14]: /fr/byoc-logs/operate/troubleshooting/
[15]: https://app.datadoghq.com/logs
[16]: /fr/byoc-logs/operate/disk_buffer_durability/
[17]: /fr/byoc-logs/operate/autoscaling/#configure-autoscaling-with-the-operator
[18]: /fr/byoc-logs/operate/monitoring/
[19]: /fr/containers/datadog_operator/crd_byoccluster/#pipelines-and-ports
[20]: https://app.datadoghq.com/byoc-logs
[21]: /fr/byoc-logs/install/#kubernetes-cluster-requirements
[22]: /fr/help/
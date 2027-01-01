---
aliases:
- /fr/cloudprem/ingest_logs/observability_pipelines/
- /fr/cloudprem/ingest/observability_pipelines/
description: Configurer Observability Pipelines pour envoyer des logs vers BYOC for
  Logs avec un double envoi facultatif
further_reading:
- link: /byoc-logs/ingest_logs/datadog_agent/
  tag: Documentation
  text: Intégration du Datadog Agent
- link: /byoc-logs/ingest_logs/rest_api/
  tag: Documentation
  text: Intégration REST API
- link: /observability_pipelines/
  tag: Documentation
  text: Présentation des Observability Pipelines
- link: /observability_pipelines/destinations/datadog_byoc_logs/
  tag: Documentation
  text: Destination Datadog BYOC for Logs pour Observability Pipelines
title: Envoyer des logs vers BYOC for Logs avec Observability Pipelines
---
## Présentation {#overview}

Observability Pipelines fournit une couche intermédiaire flexible entre vos Datadog Agents et BYOC (Bring Your Own Cloud) for Logs, vous permettant de traiter, transformer et acheminer les logs avant qu'ils n'atteignent votre déploiement BYOC. Configurez Observability Pipelines pour recevoir des logs du Datadog Agent et les transférer vers BYOC.

Pour les environnements hybrides avec des logs répartis entre des centres de données sur site et le cloud, déployez un Observability Pipelines Worker dans un centre de données sur site et configurez-le pour acheminer ces logs vers le centre de données AWS qui héberge BYOC. BYOC collecte ensuite les logs transférés via le chemin d'ingestion standard. **Remarque** : Ce modèle nécessite une empreinte cloud existante et ne prend pas en charge les environnements fonctionnant entièrement sur site.

Pour configurer cette installation :

1. [**Créez et configurez le pipeline**](#create-and-configure-an-observability-pipeline) - Définissez la configuration de votre pipeline (source, processeurs, destination) dans l'interface utilisateur d'Observability Pipelines. Cela crée la définition de pipeline qui sera utilisée par le Worker.
2. [**Déployer l'Observability Pipelines Worker**](#deploy-your-observability-pipelines) - Installez le Worker avec votre configuration de pipeline en utilisant l'Operator ou une installation Helm autonome. Le Worker doit être en cours d'exécution et à l'écoute des logs avant que l'Agent puisse s'y connecter.
3. [**Configurez le Datadog Agent**](#configure-the-datadog-agent) - Indiquez à l'Agent d'envoyer les logs vers le Worker déployé. Cette étape doit être effectuée en dernier car l'Agent a besoin que l'adresse du Worker soit disponible.

## Créez et configurez une Observability Pipeline{#create-and-configure-an-observability-pipeline}

1. Accédez à [Observability Pipelines][1].
1. Sélectionnez le [**modèle Log Volume Control**][2].
1. Configurez votre pipeline :
    1. Choisissez la [**Datadog Agent** source][3].
    1. Supprimez tous les processeurs par défaut du pipeline.
    1. Sélectionnez la destination [**Datadog BYOC for Logs**][4] pour transférer les logs vers votre instance BYOC. Laissez la configuration vide.

<!-- This image shows an example with dual shipping when the instructions say log volume control -->
<!-- {{< img src="/cloudprem/ingest/observability-pipelines-cloudprem-setup.png" alt="Capture d'écran de l'interface du Log Explorer montrant comment filtrer les logs en sélectionnant l'index cloudprem dans le panneau des facettes" style="width:80%;" >}} -->


## Déployez vos Observability Pipelines {#deploy-your-observability-pipelines}

Après avoir créé votre pipeline dans l'interface utilisateur, déployez l'Observability Pipelines Worker. Le Worker exécute votre configuration de pipeline et écoute les logs provenant du Datadog Agent.

Choisissez la méthode de déploiement pour votre environnement. L'Operator gère les Workers au sein du cluster Kubernetes BYOC.

### Datadog Operator {#datadog-operator}

Pour un nouveau déploiement AWS, suivez [Installer BYOC avec le Datadog Operator][6]. L'Operator ne crée pas le pipeline dans Datadog. Créez-le d'abord et fournissez son ID dans `spec.components.pipelines[].pipelineID`.

Ajoutez l'entrée suivante à `spec.components.pipelines` dans votre manifeste `DatadogBYOCCluster`. Conservez le reste de la configuration du cluster et toute autre entrée de pipeline :

```yaml
spec:
  components:
    pipelines:
      - name: agent
        pipelineID: "<PIPELINE_ID>"
        replicas: 2
        ports:
          - name: datadog-agent
            port: 8282
```

Utilisez le nom de port exact `datadog-agent`. Cela indique à l'Operator de définir `DD_OP_SOURCE_DATADOG_AGENT_ADDRESS` sur `0.0.0.0:8282`. Un nom différent ne configure pas automatiquement cette adresse source. Pour d'autres sources, utilisez un [nom de port reconnu][7] ou définissez la variable d'environnement `DD_OP_SOURCE_*_ADDRESS` de la source dans `spec.components.pipelines[].env`.

Appliquez le manifeste complet et attendez le démarrage des charges de travail :

```shell
kubectl apply -f byoc-cluster.yaml
kubectl wait --for=condition=Available \
  datadogbyoccluster/<CLUSTER_NAME> -n <NAMESPACE_NAME> --timeout=10m
```

L'Operator crée un Worker et un Service nommés `<CLUSTER_NAME>-pipeline-<PIPELINE_NAME>`, où `<PIPELINE_NAME>` est le `name` de l'entrée du pipeline (`agent` dans cet exemple). Il fournit l'endpoint de destination de l'indexeur, le site Datadog et la clé d'API partagée. Configurez l'Agent pour utiliser `http://<CLUSTER_NAME>-pipeline-<PIPELINE_NAME>.<NAMESPACE_NAME>.svc.cluster.local:8282`. N'installez pas non plus de déploiement Helm de Worker autonome pour cette entrée de pipeline.

### Chart Helm de Worker autonome {#standalone-worker-helm-chart}

La commande Helm suivante installe ou met à jour le Worker et le configure pour recevoir des logs et les transférer vers votre indexeur BYOC.
<br>
**Remarque** : Vous avez besoin de l'`pipelineId` provenant du pipeline que vous avez créé à l'étape précédente. Cet ID relie le Worker à votre configuration de pipeline.

```shell
helm upgrade --install opw \
	-f values.yaml \
	--set datadog.apiKey=XXXXXXX \
	--set datadog.pipelineId=XXXXXXX \
	--set env[0].name=DD_OP_SOURCE_DATADOG_AGENT_ADDRESS,env[0].value='0.0.0.0:8282' \
	--set env[1].name=DD_OP_DESTINATION_CLOUDPREM_ENDPOINT_URL,env[1].value='http://<RELEASE_NAME>-indexer.<NAMESPACE_NAME>.svc.cluster.local:7280' \
	--set service.ports[0].name=dd-op-source-datadog-agent-address-port,service.ports[0].protocol=TCP,service.ports[0].port=8282,service.ports[0].targetPort=8282 \
	datadog/observability-pipelines-worker
```

Après une minute, vérifiez que les logs transitent par le pipeline et atteignent la destination BYOC for Logs. Cela indique que le Worker est en cours d'exécution et prêt à recevoir des logs, et vous pouvez procéder à la configuration de l'Agent.

## Configurez Datadog Agent{#configure-the-datadog-agent}

Une fois l'Observability Pipelines Worker déployé et en cours d'exécution, configurez votre Datadog Agent pour lui envoyer des logs. L'Agent se connecte au Worker en utilisant l'adresse de service du Worker. Pour plus d'informations, consultez [Connect the Datadog Agent to the Observability Pipelines Worker][5].

Remplacez `<WORKER_SERVICE_HOST>` par l'adresse du Service pour votre déploiement. Pour l'exemple de l'Operator dans la section précédente, utilisez `<CLUSTER_NAME>-pipeline-<PIPELINE_NAME>.<NAMESPACE_NAME>.svc.cluster.local`. Pour un Worker autonome, utilisez l'adresse de son Service.

Mettez à jour la configuration de votre Datadog Agent pour envoyer des logs à l'Observability Pipelines Worker :

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    clusterName: your-cluster
    site: datadoghq.com
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key
    env:
      - name: DD_OBSERVABILITY_PIPELINES_WORKER_LOGS_ENABLED
        value: "true"
      - name: DD_OBSERVABILITY_PIPELINES_WORKER_LOGS_URL
        value: "http://<WORKER_SERVICE_HOST>:8282"

  features:
    logCollection:
      enabled: true
      containerCollectAll: true
```

## Vérification {#verification}

Pour un Worker géré par l'Operator, inspectez sa ressource et ses logs :

```shell
kubectl get datadogobservabilitypipelinesworker <CLUSTER_NAME>-pipeline-<PIPELINE_NAME> \
  -n <NAMESPACE_NAME> -o yaml
kubectl logs statefulset/<CLUSTER_NAME>-pipeline-<PIPELINE_NAME> -n <NAMESPACE_NAME> --tail=100
```

Pour un Worker autonome, utilisez les étiquettes et l'espace de noms de son déploiement. Par exemple :

```shell
# Check Observability Pipelines worker status
kubectl get pods -l app=observability-pipelines-worker

# Check worker logs
kubectl logs -l app=observability-pipelines-worker

# Verify logs are reaching BYOC
kubectl exec -it <RELEASE_NAME>-searcher-0 -n <NAMESPACE_NAME> -- curl 'http://localhost:7280/api/v1/datadog/search?query='
```

Envoyez un log depuis l'Agent configuré, sélectionnez l'index BYOC du cluster dans Log Explorer et confirmez que le log apparaît. Un Worker prêt ne suffit pas à vérifier l'ingestion de bout en bout.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /fr/observability_pipelines/configuration/explore_templates/?tab=logs#log-volume-control
[3]: /fr/observability_pipelines/sources/datadog_agent/
[4]: /fr/observability_pipelines/destinations/datadog_byoc_logs/
[5]: /fr/observability_pipelines/sources/datadog_agent/?tab=agenthelmvaluesfile#connect-the-datadog-agent-to-the-observability-pipelines-worker
[6]: /fr/byoc-logs/install/datadog_operator/
[7]: /fr/containers/datadog_operator/crd_byoccluster/#pipelines-and-ports
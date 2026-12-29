---
description: Dépannage des problèmes liés aux conteneurs
further_reading:
- link: /containers/troubleshooting/duplicate_hosts
  tag: Documentation
  text: Hosts en double avec Kubernetes sur AWS (EC2 ou EKS)
title: Dépannage des conteneurs
---
Cette page fournit des informations de dépannage pour la surveillance des conteneurs.


Il existe trois méthodes pour déployer l'Agent :
1. En tant que [**conteneur dans un runtime**][1] 

2. Dans un **environnement cloud**, tel qu'[Amazon ECS][2], [Fargate dans un environnement Amazon ECS][3] ou [Amazon EKS][4]

3. Dans un [environnement Kubernetes][16]

Ces différentes méthodes présentent des défis de déploiement uniques. Utilisez cette page comme point de départ pour résoudre les problèmes. Si vous continuez à rencontrer des difficultés, contactez le [support Datadog][6] pour obtenir de l'aide. 

Pour plus de détails sur les mises à jour ou les changements de version de l'Agent, consultez les [notes de version][7] de Datadog.

## Problèmes généraux {#general-issues}

### Les variables d'environnement ne sont pas définies et les tags ne sont pas injectés {#environment-variables-are-not-being-set-and-tags-are-not-injected}

Un moyen utile d'injecter des [variables d'environnement][8] ou de configurer une bibliothèque DogStatsD consiste à implémenter la fonctionnalité [Admission Controller][9] sur le Cluster Agent. **Remarque** : le Cluster Agent doit être déployé et en cours d'exécution _avant_ que l'application ne soit déployée.

### Les métriques n'apparaissent pas sur la plateforme Web Datadog {#metrics-are-not-appearing-on-the-datadog-web-platform}

Vérifiez les points suivants :

- L'endpoint des métriques est exposé et accessible par l'Agent.

- Aucun proxy ni pare-feu ne risque d'empêcher l'Agent d'accéder à l'endpoint. 

- [Autodiscovery][10] est activé sur l'Agent.


### Les logs ne sont pas collectés {#logs-are-not-collected}

Il existe deux [variables d'environnement][8] qui peuvent influer sur la collecte des logs et sur les conteneurs à partir desquels ils sont collectés :

- Définissez `DD_LOGS_ENABLED` sur `true` pour collecter les logs. 
- De plus, définissez `DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL` sur `true` pour collecter tous les logs de tous les conteneurs.

Pour exclure des logs (et d'autres fonctionnalités) de la collecte, consultez le [guide de gestion de la découverte de conteneurs][11].

### Impossible de se connecter au Kubelet {#cannot-connect-to-the-kubelet}

L'erreur la plus courante qui empêche la connexion à l'API Kubelet est la vérification du certificat TLS du Kubelet.

La vérification TLS est activée par défaut et peut empêcher l'Agent de se connecter à l'API Kubelet via HTTPS. Vous pouvez désactiver la vérification TLS en utilisant des paramètres dédiés ou en définissant la variable `DD_KUBELET_TLS_VERIFY` pour tous les conteneurs dans le manifeste de l'Agent :

 - Définissez `TLS_VERIFY` sur `false`.

### Les métriques HPA n'apparaissent pas ou ne correspondent pas à la valeur attendue {#hpa-metrics-are-not-appearing-or-are-not-aligning-with-the-expected-value}

Tout d'abord, assurez-vous que le Cluster Agent est déployé et capable d'envoyer des données au Node Agent.

Ensuite, examinez la requête utilisée pour la mise à l'échelle en fonction des métriques externes dans le catalogue de métriques. Seules les requêtes valides permettent la mise à l'échelle automatique. S'il y a plusieurs requêtes, **toutes** les requêtes sont ignorées si **l'une** d'entre elles est invalide.

Lorsque vous demandez une assistance supplémentaire pour les métriques HPA, fournissez les éléments suivants au [support Datadog][6] :
  - Une sortie `describe` du manifeste HPA :
      ```
      $ kubectl describe hpa > hpa.log
      ```
  - Une sortie `describe` de la définition de ressource personnalisée DatadogMetric :
      ```
      $ kubectl describe DatadogMetric > DatadogMetric.log
      ```


## Environnement d'exécution {#runtime}

 Pour les logs, assurez-vous que `DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL` et `DD_LOGS_ENABLED` sont activés dans la commande de déploiement de l'Agent.

## Cloud {#cloud}

Assurez-vous que votre politique IAM est mise à jour.

### Les logs ne sont pas collectés dans Fargate {#logs-are-not-collected-in-fargate}

  - [ECS][12] : Assurez-vous que le routeur de logs est attaché au conteneur à partir duquel vous souhaitez collecter des logs.

  - [EKS][13] : Il existe deux méthodes courantes pour que l'Agent collecte des logs dans un environnement EKS Fargate : le transfert de logs avec CloudWatch logs et le transfert de logs via [Amazon Data Firehose][14]. L'utilisation d'Amazon Data Firehose pour collecter des logs nécessite la mise en œuvre réussie du flux de livraison Amazon Data Firehose, ainsi que certains outils de ligne de commande. 
 

## Kubernetes {#kubernetes}

### Le conteneur ne se déploie pas ou ne collecte pas de métriques {#container-not-deploying-or-collecting-metrics}

Tout d'abord, assurez-vous que votre clé d'API est valide.

Ensuite, dans votre pod du Node Agent, exécutez la commande `agent status` et examinez les résultats.

### Absence de métriques `kubeapi_server`, `kube_controller_manager` ou `etcd` {#not-getting-kubeapi-server-kube-controller-manager-or-etcd-metrics}

Sur les services gérés tels qu'Azure Kubernetes Service (AKS) et Google Kubernetes Engine (GKE), l'utilisateur ne peut pas accéder aux composants du plan de contrôle. Par conséquent, il n'est pas possible d'exécuter les vérifications `kube_apiserver`, `kube_controller_manager`, `kube_scheduler` ou `etcd` dans ces environnements.

### Les traces manquent de tags de conteneur {#traces-are-missing-container-tags}

Si les traces provenant de vos pods d'application comportent des tags de host et de span, mais aucun tag de conteneur ou de pod, tels que `container_id` ou `pod_name`, l'Agent ne peut pas identifier quel conteneur a envoyé les traces. Cela peut se produire sur des nœuds utilisant cgroup v2. Sur ces nœuds, `/proc/self/cgroup` à l'intérieur du conteneur peut ne pas inclure l'ID du conteneur, de sorte que le SDK ne peut pas l'envoyer à l'Agent.

Configurez vos pods d'application pour envoyer des traces à l'Agent via un socket de domaine Unix (UDS). Avec UDS, l'Agent identifie le processus qui a envoyé les traces et le conteneur auquel il appartient, même sur les nœuds cgroup v2. Cela nécessite :

- Agent v7.49.1 ou version ultérieure.
- L'Agent doit s'exécuter dans l'espace de noms PID du host afin de pouvoir identifier le processus émetteur. Le chart Helm Datadog le fait par défaut (`datadog.useHostPID: true`). Avec le Datadog Operator, définissez `spec.override.nodeAgent.hostPID: true` dans votre ressource `DatadogAgent`.

Pour les étapes de configuration, consultez [Kubernetes APM - Collecte de traces][17].

## ECS Fargate {#ecs-fargate}

### L'Agent Windows dépasse le délai d'attente lors du démarrage du service {#windows-agent-times-out-while-starting-service}

```text
[ENTRYPOINT][ERROR] Could not start the service: The service did not respond to the start or control request in a timely fashion.
. Error: [1053 (0x41d)]
```

Pour éviter cette erreur, assurez-vous d'avoir défini une réservation de **unités CPU** d'au moins `512` pour le Datadog Agent.

# Données de dépannage demandées par le support Datadog {#troubleshooting-data-requested-by-datadog-support}

Après avoir ouvert un ticket de support, il se peut que l'on vous demande les types d'informations suivants :

### Commande flare de l'Agent {#agent-flare}

Vous pouvez utiliser la commande [`flare`][15] pour envoyer des informations de dépannage au support Datadog.

**Commande flare du Node Agent**

```
$ kubectl exec <AGENT_POD_NAME> -it agent flare <CASE_ID> 
```

**Commande flare du Cluster Agent**

```
$ kubectl exec <CLUSTER_AGENT_POD_NAME> -it agent flare <CASE_ID>
```
 

### Sortie de la commande Describe Pod {#describe-pod-output}

Cela permet à l'équipe de savoir comment le Node Agent ou le Cluster Agent a été déployé, quels ont été les événements les plus récents pour le pod, et si certaines propriétés (telles que des tags personnalisés) ont été injectées et appliquées aux métriques du host. La section `> <FILENAME>.yaml` de la commande crée un fichier de sortie qui peut être envoyé au support Datadog en tant que pièce jointe : 

```
$ kubectl describe pod <POD_NAME> > <FILENAME>.yaml
```

### Manifeste/déploiement {#manifestdeployment}

Il s'agit du fichier utilisé pour déployer l'Agent dans votre environnement. Il indique à Datadog quels tags sont configurés, si les logs ont été activés et si certains conteneurs ont été définis comme devant être ignorés. 

Dans le cas d'un déploiement de l'Agent dans un environnement d'exécution, envoyez au support la ligne de commande utilisée pour déployer l'Agent.

Les trois méthodes de déploiement les plus courantes sont : Helm chart, DaemonSet et Operator.

### Sortie cURL {#curl-output}

Si vous constatez que des métriques sont manquantes ou inexactes, le support Datadog peut vous demander la sortie de la commande cURL exécutée par l'Agent du nœud pour tenter d'accéder à l'endpoint des métriques. Cette opération consiste à exécuter la commande dans le conteneur de l'Agent et permet au support de déterminer si l'Agent a accès aux métriques. **Remarque** : Cela n'est pas possible dans un environnement Fargate ou dans le cadre de services gérés : 

```
$ kubectl exec -it <AGENT_POD_NAME> curl -k -v ""<METRIC_ENDPOINT>""
```

```
$ docker exec -it <AGENT_CONTAINER_ID> curl -k -v "<METRIC_ENDPOINT>"
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/fr/containers/docker/?tab=standard
[2]: https://docs.datadoghq.com/fr/containers/amazon_ecs/?tab=awscli
[3]: https://docs.datadoghq.com/fr/integrations/ecs_fargate/?tab=webui#
[4]: https://docs.datadoghq.com/fr/integrations/eks_fargate
[5]: https://docs.datadoghq.com/fr/containers/kubernetes/
[6]: https://docs.datadoghq.com/fr/help/
[7]: https://app.datadoghq.com/release-notes
[8]: https://docs.datadoghq.com/fr/agent/guide/environment-variables/#overview
[9]: https://docs.datadoghq.com/fr/containers/cluster_agent/admission_controller/?tab=operator
[10]: https://docs.datadoghq.com/fr/getting_started/containers/autodiscovery/?tab=adannotationsv2agent736
[11]: https://docs.datadoghq.com/fr/agent/guide/autodiscovery-management/?tab=containerizedagent
[12]: https://docs.datadoghq.com/fr/integrations/ecs_fargate/?tab=webui#log-collection
[13]: https://docs.datadoghq.com/fr/integrations/eks_fargate/#log-collection
[14]: https://docs.datadoghq.com/fr/logs/guide/aws-eks-fargate-logs-with-kinesis-data-firehose/#overview
[15]: https://docs.datadoghq.com/fr/agent/troubleshooting/send_a_flare
[16]: https://docs.datadoghq.com/fr/containers/kubernetes/installation/?tab=operator
[17]: /fr/containers/kubernetes/apm/#configure-your-application-pods-to-submit-traces-to-datadog-agent
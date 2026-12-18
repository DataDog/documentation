---
description: Envoyez une charge contrôlée vers un endpoint d'inférence compatible
  avec OpenAI et mesurez le temps jusqu'au premier jeton, le temps par jeton de sortie
  et le débit, en regard des données des GPU et du serveur d'inférence qui ont traité
  les requêtes.
further_reading:
- link: /gpu_monitoring/inference
  tag: Documentation
  text: Surveillez les charges de travail d'inférence avec GPU Monitoring
- link: /gpu_monitoring/setup
  tag: Documentation
  text: Configurez GPU Monitoring
- link: /gpu_monitoring
  tag: Documentation
  text: En savoir plus sur ce que propose GPU Monitoring
title: Évaluer les performances des endpoints d'inférence avec GPU Monitoring
---
## Présentation {#overview}

Avant de modifier la version d'un serveur de modèle, ses paramètres de déploiement, ses noyaux ou les GPU sur lesquels il s'exécute, vous devez savoir comment la modification affecte vos utilisateurs. Les benchmarks de GPU Monitoring envoient une charge contrôlée vers un endpoint de complétion de chat compatible avec OpenAI et mesurent ce que vivent les utilisateurs: le délai avant le premier jeton, la vitesse à laquelle les jetons suivants sont transmis et le nombre de requêtes et de jetons que l'endpoint traite par seconde. Comme les exécutions sont enregistrées dans Datadog, vous pouvez consulter leurs résultats en regard de vos données sur les GPU, les serveurs d'inférence et les coûts, et comparer chaque exécution aux précédentes.

Avec les Benchmarks, vous pouvez répondre à des questions telles que :

- **Quelles sont les performances de mon endpoint sous charge ?** Mesurez le temps jusqu'au premier jeton (TTFT) et le temps par jeton de sortie pour le nombre de requêtes simultanées attendu.
- **Ma dernière modification a-t-elle amélioré ou aggravé les choses ?** Relancez le même benchmark après une modification et comparez les résultats.
- **Quelle charge mon déploiement peut-il supporter ?** Effectuez une série de tests à différents niveaux de charge pour déterminer le nombre maximal de requêtes simultanées compatible avec vos objectifs de latence.

## Prérequis {#prerequisites}

- Un endpoint d'inférence prenant en charge l'API de complétion de chat OpenAI, comme vLLM, SGLang, TensorRT-LLM ou NVIDIA Dynamo.
- Un rôle Datadog avec les autorisations de benchmark GPU :
  - `gpu_benchmarks_read` pour afficher les benchmarks, les exécutions et les balayages.
  - `gpu_benchmarks_write` pour créer, modifier et supprimer des benchmarks, et pour tester un endpoint.
  - `gpu_benchmarks_run` pour démarrer et annuler des exécutions et des balayages, qui envoient une charge vers votre endpoint.

## Où ont lieu les exécutions {#where-runs-execute}

Chaque benchmark a un emplacement, qui définit d'où provient son trafic :

Depuis Datadog
: Datadog envoie le trafic depuis sa propre infrastructure. L'endpoint doit être accessible via une connexion HTTPS publique. Utilisez cet emplacement pour les endpoints hébergés et les passerelles publiques.

Dans votre cluster Kubernetes
: Datadog crée un job Kubernetes dans votre cluster pour chaque exécution, via le Private Action Runner de votre Datadog Cluster Agent. Le job peut atteindre n'importe quel endpoint accessible à votre cluster, y compris les services internes. Voir [Exécuter des benchmarks dans votre cluster Kubernetes](#run-benchmarks-in-your-kubernetes-cluster).

## Créer un benchmark {#create-a-benchmark}

Un benchmark définit un endpoint, l'endroit où les exécutions sont effectuées et le trafic qu'elles envoient. Seul l'endpoint est requis.

### Endpoint {#endpoint}

- **URL** et **Model**: l'URL de base de l'endpoint et le nom du modèle envoyé dans les requêtes.
- **Streaming** : indique si les requêtes diffusent leurs réponses en continu. Le temps par jeton de sortie n'est mesuré que pour les réponses diffusées en continu.
- **Custom headers** (facultatif) : jusqu'à 20 en-têtes envoyés avec chaque requête, comme un en-tête `Authorization`. Les valeurs des en-têtes sont chiffrées et ne sont plus jamais affichées. Les en-têtes personnalisés ne sont disponibles que pour les exécutions depuis Datadog.

Utilisez **Test connection** pour envoyer une courte requête à l'endpoint avant d'enregistrer. Le test indique le statut HTTP, le temps jusqu'au premier jeton, la latence totale, le nombre de jetons de sortie, si la réponse a été diffusée en continu et si `/v1/models` liste le modèle. La requête de test est envoyée depuis Datadog, elle ne peut donc pas atteindre les endpoints accessibles uniquement depuis l'intérieur de votre cluster.

### Charge et invites {#load-and-prompts}

Les exécutions envoient des invites synthétiques :

| Paramètre | Description | Valeurs |
| --- | --- | --- |
| Concurrency | Nombre de requêtes en cours simultanément. | 1 à 1 024 |
| Requests | Nombre de requêtes mesurées. Chaque tour d'une conversation compte. | 1 à 10 000 |
| Warmup requests | Requêtes envoyées avant la mesure, avec leur propre niveau de concurrence. | 0 à 1 000 |
| Input and output tokens | Jetons par tour, sous forme de moyenne et d'écart-type. | Jusqu'à 1 000 000 |
| Conversations | Nombre de conversations synthétiques générées et parcourues. | 1 à 10 000 |
| Turns | Requêtes par conversation, sous forme de moyenne et d'écart-type. Les tours suivants renvoient l'historique de la conversation. | 1 à 50 |
| Random seed | Facultatif. Les exécutions avec la même graine envoient les mêmes invites, ce qui facilite la comparaison des exécutions. | Entier |

Les exécutions de Datadog peuvent à la place rejouer le scénario **AgentX**, les traces de l'agent de codage publiées par [SemiAnalysis](https://inferencex.semianalysis.com/infx/agentx), avec jusqu'à 128 sessions simultanées et une phase de profilage de 15 à 60 minutes.

Une exécution qui dure plus longtemps que la durée maximale du benchmark, jusqu'à 24 heures, est arrêtée.

### Cibles {#targets}

Optionnellement, définissez des cibles de latence pour le temps jusqu'au premier jeton et pour le temps par jeton de sortie. Chaque exécution indique ensuite la proportion de requêtes ayant atteint toutes les cibles. Les cibles ne font pas échouer une exécution.

### Déploiement de modèle {#model-deployment}

Vous pouvez aussi lier le benchmark à un déploiement de modèle que GPU Monitoring suit déjà. Les exécutions apparaissent ensuite sur la page du déploiement, et chaque exécution enregistre la configuration du déploiement au début et à la fin de l'exécution : le moteur d'inférence et sa version, les réplicas, les GPU, le parallélisme et les paramètres du moteur. Vous pouvez également commencer à partir d'un déploiement sur la [page Inference][1].

## Exécuter un benchmark et lire les résultats {#run-a-benchmark-and-read-the-results}

Lancez une exécution à partir du benchmark. Les exécutions s'effectuent de manière asynchrone, et un benchmark exécute une exécution ou un balayage à la fois. Vous pouvez annuler une exécution en cours.

Le statut d'une exécution est `queued`, `applying`, `running` ou `collecting` lorsqu'elle est en cours, et `completed`, `cancelled`, `failed`, `invalid` ou `timeout` lorsqu'elle est terminée. Une exécution ayant échoué, non valide ou ayant dépassé le délai imparti indique la raison de cet état.

Une exécution terminée indique :

- **Temps jusqu'au premier jeton** (TTFT) : p50, p90 et p99, en millisecondes.
- **Temps par jeton de sortie** (latence inter-jetons) : p50, p90 et p99, en millisecondes.
- **Débit** : jetons de sortie, jetons totaux et requêtes par seconde.
- **Requêtes respectant les cibles** : la proportion de requêtes qui ont atteint toutes les cibles, lorsque le benchmark comporte des cibles.

Chaque exécution enregistre la définition du benchmark au moment de son démarrage. La modification de l'endpoint, de l'emplacement ou de la charge crée une nouvelle version de définition, afin que vous puissiez savoir quelles exécutions sont directement comparables.

## Exécuter un balayage de charge {#run-a-load-sweep}

Un balayage de charge exécute le benchmark à plusieurs niveaux de concurrence, les uns après les autres :

Recherche
: Trouve la concurrence la plus élevée à laquelle la part des requêtes respectant vos objectifs reste au-dessus d'un seuil (95 % par défaut). Une recherche nécessite des objectifs.

Courbe
: Exécute chaque niveau de concurrence que vous listez, jusqu'à 16 niveaux, pour montrer comment la latence et le débit changent avec la charge.

Les balayages vont jusqu'à une concurrence de 1 024, ou 128 pour le scénario AgentX. Chaque étape d'un balayage est une exécution que vous pouvez ouvrir individuellement.

## Exécuter des benchmarks dans votre cluster Kubernetes {#run-benchmarks-in-your-kubernetes-cluster}

Les exécutions dans votre cluster s'effectuent en tant que Jobs Kubernetes dans l'espace de noms `datadog-gpu-benchmark`. Datadog les crée et les supprime via le [Private Action Runner](/actions/private_actions) de votre Datadog Cluster Agent. Les pods du runner n'ont pas besoin de GPU, n'appellent jamais l'API Kubernetes et signalent leur progression et leurs résultats via leurs logs.

### Prérequis {#requirements}

- Le Datadog Cluster Agent 7.85 ou version ultérieure.
- Capacité CPU pour les exécutions, en dehors de vos nœuds GPU.
- Accès réseau depuis l'espace de noms `datadog-gpu-benchmark` vers les points de terminaison que vous testez.
- Téléchargement d'images depuis les registres publics de Datadog ou depuis un miroir (voir [Utiliser un miroir d'images](#use-an-image-mirror)).

### 1. Activer le Private Action Runner dans le Cluster Agent {#1-enable-the-private-action-runner-in-the-cluster-agent}

Activez le runner et autorisez les actions utilisées par les benchmarks. Avec le chart Helm Datadog, ajoutez ce qui suit à vos valeurs :

```yaml
clusterAgent:
  privateActionRunner:
    enabled: true
    actionsAllowlist:
      - com.datadoghq.kubernetes.batch.createJob
      - com.datadoghq.kubernetes.batch.getJob
      - com.datadoghq.kubernetes.batch.deleteJob
      - com.datadoghq.kubernetes.core.listPod
      - com.datadoghq.kubernetes.core.getPodLogs
      - com.datadoghq.kubernetes.core.getConfigMap
```

### 2. Installer le chart datadog-gpu-benchmark {#2-install-the-datadog-gpu-benchmark-chart}

Le chart Helm `datadog-gpu-benchmark` donne au ServiceAccount du Cluster Agent l'autorisation de gérer les Jobs de benchmark uniquement dans l'espace de noms `datadog-gpu-benchmark`. Il crée également le ServiceAccount des pods du runner, qui ne dispose d'aucune autorisation ni d'aucun jeton.

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
helm install datadog-gpu-benchmark datadog/datadog-gpu-benchmark \
  --namespace datadog-gpu-benchmark --create-namespace \
  --set clusterAgent.namespace=<CLUSTER_AGENT_NAMESPACE> \
  --set clusterAgent.serviceAccount=<CLUSTER_AGENT_SERVICE_ACCOUNT>
```

Le ServiceAccount du Cluster Agent est `<RELEASE_NAME>-cluster-agent` lorsque vous installez l'Agent avec le chart Helm Datadog, et `<DATADOGAGENT_NAME>-cluster-agent` avec le Datadog Operator. Pour le trouver, exécutez `kubectl get serviceaccounts --all-namespaces | grep cluster-agent`.

Le chart doit être installé dans l'espace de noms `datadog-gpu-benchmark`, où Datadog crée les Jobs. Les pods du runner s'exécutent en tant qu'utilisateur non-root, sans capacités et avec un système de fichiers racine en lecture seule, afin que l'espace de noms puisse appliquer la norme Pod Security Standard `restricted` :

```shell
kubectl label namespace datadog-gpu-benchmark pod-security.kubernetes.io/enforce=restricted
```

### 3. Placer les pods du runner {#3-place-the-runner-pods}

Pour maintenir les pods du runner à l'écart de vos nœuds GPU et de vos charges de travail d'inférence, définissez `podOverrides` dans les valeurs du chart. Par exemple, pour les exécuter sur un pool de nœuds CPU dotés d'un taint :

```yaml
podOverrides:
  nodeSelector:
    node-pool: cpu
  tolerations:
    - key: dedicated
      operator: Equal
      value: benchmarks
      effect: NoSchedule
```

### Utiliser un miroir d'images {#use-an-image-mirror}

Si votre cluster ne peut pas effectuer de tirage depuis les registres publics de Datadog, créez un miroir de l'image de benchmark (`gpu-benchmark`) et définissez `podOverrides.imageRepository` sur le dépôt du miroir, sans tag ni condensé. Datadog épingle l'image par condensé, le miroir doit donc contenir exactement cette image. Définissez `podOverrides.imagePullSecrets` si votre registre nécessite des identifiants.

### Créer un benchmark qui s'exécute dans votre cluster {#create-a-benchmark-that-runs-in-your-cluster}

Lorsque vous créez le benchmark, choisissez votre cluster comme emplacement. Les points de terminaison peuvent alors être des URL internes, y compris des services `http://` dans votre cluster.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/gpu_monitoring/inference
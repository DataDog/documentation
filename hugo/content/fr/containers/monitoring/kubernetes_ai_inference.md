---
description: Utilisez la page Kubernetes Explorer de Datadog pour surveiller les charges
  de travail d'inférence IA s'exécutant sur Kubernetes.
further_reading:
- link: https://learn.datadoghq.com/courses/getting-started-k8s
  tag: Centre d'apprentissage
  text: Premiers pas avec l'observabilité Kubernetes
- link: https://www.datadoghq.com/blog/kubernetes-inference-workload-monitoring/
  tag: Blog
  text: Dépanner les charges de travail d'inférence sur Kubernetes avec Datadog
title: Surveiller les charges de travail d'inférence sur Kubernetes
---
{{< callout url="https://www.datadoghq.com/product-preview/kubernetes-inference/"
 btn_hidden="false" header="Rejoignez la Preview !">}}
Inference Workloads est en version préliminaire. Pour vous inscrire, cliquez sur <strong>Demander l'accès</strong> et remplissez le formulaire.
{{< /callout >}}

Utilisez la [vue Inference Workloads][1] dans Kubernetes Explorer pour surveiller les charges de travail d'inférence IA s'exécutant sur Kubernetes. La vue d'inférence IA offre une visibilité allant de l'endpoint aux ressources de calcul, ce qui simplifie le dépannage, l'investigation et le débogage. Utilisez-la pour surveiller les pods, déploiements et autres ressources Kubernetes pertinents. Vous pouvez également afficher les spécifications de ressources pour les pods ayant échoué au sein d'un déploiement et corréler l'activité des nœuds avec les métriques, logs et traces associés.

La vue Inference Workloads est disponible pour les charges de travail déployées avec :
- Dynamo
- KubeAI
- KServe
- Ray

Inference Workloads est inclus avec Infrastructure Monitoring.

## Prérequis {#prerequisites}

- Datadog Agent v7.86.0 ou version ultérieure avec la fonctionnalité [orchestratorExplorer][2] activée
- Cluster Agent v7.86.0 ou version ultérieure
- Le Datadog Agent et le Cluster Agent doivent tous deux être en cours d'exécution pour collecter les ressources Kubernetes

## Afficher les charges de travail d'inférence {#view-inference-workloads}

Dans Kubernetes Explorer, sélectionnez {{< ui >}}AI{{< /ui >}} > {{< ui >}}Inference Workloads{{< /ui >}}.

La vue en liste affiche les charges de travail d'inférence en cours d'exécution, avec les informations suivantes sur les ressources de chacune :

- {{< ui >}}Cluster{{< /ui >}}
- {{< ui >}}Namespace{{< /ui >}}
- {{< ui >}}Model{{< /ui >}}
- {{< ui >}}GPU Device Types{{< /ui >}}

Cliquez sur une valeur dans l'une de ces colonnes pour accéder aux options de filtrage, afficher des informations associées ou consulter le panneau de détails de la ressource.

La liste affiche également des métriques de santé et de performance pour chaque charge de travail :

- {{< ui >}}Ready{{< /ui >}} : Le nombre de pods prêts à traiter le trafic et le nombre total de pods
- {{< ui >}}Latency{{< /ui >}} : Latence moyenne de bout en bout au sein des moteurs vLLM, hors processus frontend
- {{< ui >}}Requests{{< /ui >}} : Le nombre de requêtes en cours d'exécution et le nombre total de requêtes en cours d'exécution et en attente
- {{< ui >}}Error Rate{{< /ui >}} : Pourcentage de requêtes frontend Dynamo avec un statut d'erreur (disponible uniquement pour Dynamo)

Les valeurs anormales dans ces colonnes sont mises en évidence pour signaler d'éventuelles pistes d'investigation. Les anomalies détectées incluent :

- Pods qui ne sont pas prêts à traiter le trafic
- Requêtes en attente, indiquant une saturation du moteur
- Taux d'erreur supérieurs à 1 % (jaune) et supérieurs à 5 % (rouge)

### Détails de la charge de travail {#workload-details}

Sélectionnez une charge de travail dans la liste pour afficher son panneau de détails. Le panneau de détails affiche des informations supplémentaires sur la charge de travail, notamment ses composants et les ressources associées, présentées sous forme de liste ou de carte. Il affiche également les métriques, logs et traces associés. Si vous avez activé GPU Monitoring, cliquez sur {{< ui >}}View in GPU Monitoring{{< /ui >}} pour afficher davantage de métriques de performance et de santé concernant la charge de travail. Pour configurer GPU Monitoring pour les charges de travail d'inférence, consultez [Surveiller les charges de travail d'inférence][3].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/orchestration/explorer/inferenceWorkload
[2]: /fr/containers/monitoring/kubernetes_explorer_configuration/?tab=datadogoperator
[3]: /fr/gpu_monitoring/inference/?tab=standalonevllm
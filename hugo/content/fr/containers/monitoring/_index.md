---
description: Un aperçu des fonctionnalités de l'interface utilisateur de Datadog Container
  Monitoring.
title: Container Monitoring
---
Après avoir [installé le Datadog Agent][1], vous pouvez utiliser Datadog Container Monitoring pour visualiser vos ressources de conteneur. Pour les environnements Kubernetes, vous pouvez également suivre l'utilisation des ressources, mettre à l'échelle automatiquement les charges de travail et enquêter sur les problèmes et les résoudre.

## Explorer les conteneurs {#explore-containers}

{{< img src="infrastructure/livecontainers/live-containers-overview_2.png" alt="Conteneurs en temps réel avec résumés" width="80%" >}}

Dans Datadog, [**Containers Explorer**][2] offre une visibilité en temps réel sur tous vos conteneurs. Pour configurer cette page, lisez la [documentation de Containers Explorer][3].

## Explorer les images de conteneur {#explore-container-images}

{{< img src="security/vulnerabilities/container_images.png" alt="La vue des images de conteneur mettant en évidence les vulnérabilités et la fonctionnalité de tri de la colonne des conteneurs" width="80%">}}

[**Container Images Explorer**][4] fournit des informations sur chaque image utilisée dans votre environnement pour vous aider à évaluer l'empreinte de déploiement de vos images, y compris les vulnérabilités [Cloud Security][5]. Pour configurer cette page, lisez la [documentation de Container Images Explorer][6]. 

## Explorer les ressources Kubernetes {#explore-kubernetes-resources}

{{< img src="infrastructure/livecontainers/orch_ex.png" alt="Orchestrator Explorer, affichant les pods Kubernetes." style="width:80%;">}}

[**Kubernetes Explorer**][7] vous permet de surveiller les pods, les clusters, les charges de travail et d'autres ressources Kubernetes. Pour configurer cette page, lisez la [documentation de Kubernetes Explorer][8].

### Utilisation des ressources Kubernetes {#kubernetes-resource-utilization}

Sélectionnez l'onglet [**Resource Utilization**][9] dans la section Kubernetes pour obtenir des informations sur la façon dont les ressources de calcul sont utilisées dans votre infrastructure. Pour plus d'informations, lisez la [documentation sur l'utilisation des ressources Kubernetes][10].

### Kubernetes Autoscaling {#kubernetes-autoscaling}

Sélectionnez l'onglet [**Autoscaling**][11] dans la section Kubernetes pour afficher les recommandations de mise à l'échelle et déployer la mise à l'échelle automatique. Pour plus d'informations, consultez la [documentation sur la mise à l'échelle automatique][12].

### Remédiation Kubernetes {#kubernetes-remediation}

Sélectionnez l'onglet [**Remediation**][13] dans la section Kubernetes pour examiner et corriger les erreurs avec [Bits Code][14]. Pour plus d'informations, consultez la [documentation de Bits Remediation][15].

{{< callout url="https://www.datadoghq.com/product-preview/kubernetes-remediation/"
 btn_hidden="false" header="Rejoignez la Preview !">}}
Les correctifs automatisés de Bits Remediation sont en Preview. Pour vous inscrire, cliquez sur <strong>Demander l'accès</strong> et remplissez le formulaire.
{{< /callout >}}

## Explorer les ressources Amazon Elastic Container Service (ECS) {#explore-amazon-elastic-container-service-ecs-resources}

{{< img src="infrastructure/livecontainers/orch_ecs_ex.png" alt="ECS Explorer affichant les tâches ECS." style="width:80%;">}}

[**ECS Explorer**][16] vous permet de surveiller les tâches, les services et d'autres composants Amazon ECS sur vos comptes AWS. Pour configurer cette page, consultez la [documentation d'ECS Explorer][17].


[1]: https://app.datadoghq.com/fleet/install-agent/latest?platform=overview
[2]: https://app.datadoghq.com/containers
[3]: /fr/containers/monitoring/containers_explorer/
[4]: https://app.datadoghq.com/container-images
[5]: /fr/security/cloud_security_management
[6]: /fr/infrastructure/containers/container_images/
[7]: https://app.datadoghq.com/orchestration/explorer
[8]: /fr/containers/monitoring/kubernetes_explorer
[9]: https://app.datadoghq.com/orchestration/resource/pod
[10]: /fr/infrastructure/containers/kubernetes_resource_utilization
[11]: https://app.datadoghq.com/orchestration/scaling/summary
[12]: /fr/containers/monitoring/autoscaling
[13]: https://app.datadoghq.com/orchestration/remediation
[14]: /fr/bits_ai/bits_code
[15]: /fr/containers/bits_ai_kubernetes_remediation/
[16]: https://app.datadoghq.com/orchestration/explorer/ecsTask
[17]: /fr/infrastructure/containers/amazon_elastic_container_explorer
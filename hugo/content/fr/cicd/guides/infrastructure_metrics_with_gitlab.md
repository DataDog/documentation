---
aliases:
- /fr/continuous_integration/guides/infrastructure_metrics_with_gitlab/
description: Apprenez à corréler les métriques d'infrastructure avec vos exécutions
  de jobs GitLab Autoscale.
further_reading:
- link: /continuous_integration/pipelines/gitlab
  tag: Documentation
  text: Configurer la CI Visibility sur un pipeline GitLab
- link: /continuous_integration/search/#pipeline-details-and-executions
  tag: Documentation
  text: Apprenez à rechercher et à gérer vos exécutions de pipeline.
title: Corrélation des métriques d'infrastructure avec les jobs GitLab dans Datadog
---
<div class="alert alert-info">Cette méthode s'applique uniquement aux runners utilisant les exécuteurs « Instance » ou « Docker Autoscaler ».</div>

## Présentation {#overview}

Lorsque vous cliquez sur un job GitLab dans le [CI Visibility Explorer][9], vous pouvez accéder à un onglet **Infrastructure** contenant des informations sur le host, le système, les tags du host, les métriques du host et plus encore.

{{< img src="continuous_integration/infrastructure_tab.png" alt="L'onglet Infrastructure affichant des informations sur un host et son système, ainsi que des métriques du host telles que l'utilisation du CPU et les moyennes de charge." style="width:100%;">}}

Ce guide explique comment corréler les métriques d'infrastructure avec vos jobs GitLab si vous utilisez les exécuteurs GitLab « Instance » ou « Docker Autoscaler » et la [CI Visibility][1].

## Prérequis {#prerequisites}

Le Datadog Agent doit être installé sur les machines virtuelles (VM) où les jobs GitLab seront exécutés. Il ne s'agit pas de l'endroit où l'[instance GitLab][2] ou l'exécuteur [Docker Autoscaler][3] s'exécute, mais des VM créées avec le plugin fleeting.

## S'assurer que le Datadog Agent est installé sur vos instances {#ensure-that-the-datadog-agent-is-installed-in-your-instances}

Si vous utilisez un [AWS Autoscaling Group][4], vous devez vous assurer que l'image machine configurée dans le modèle est lancée avec le [Datadog Agent][5].

Pour vérifier que vous avez effectué cette étape avec succès, vous pouvez essayer d'exécuter un job ; vous devriez voir le host apparaître sur la [page Infrastructure List][6].

Si vous utilisez AWS, assurez-vous que le nom du host est au format `“i-xxxxx”`. Si ce n'est pas le cas, vous devez vérifier que votre instance est compatible avec IMDSv1. Pour plus d'informations, consultez la [documentation officielle d'AWS][7].

Vous pouvez configurer cela dans le modèle de votre AWS Autoscaling Group. Le Datadog Agent utilise l'endpoint du service de métadonnées pour résoudre le nom du host.

## Configurer la CI Visibility et la collecte de logs pour vos jobs GitLab {#set-up-ci-visibility-and-log-collection-for-your-gitlab-jobs}

Pour obtenir des instructions sur la configuration de la CI Visibility pour vos jobs GitLab, consultez [Configurer Pipeline Visibility sur un pipeline GitLab][1].

Pour vérifier que vous avez effectué la configuration avec succès, vous pouvez essayer d'exécuter un pipeline GitLab et vérifier s'il apparaît sur la [page **Executions**][8].

Vous devez activer la collecte des logs de jobs. Vous pouvez vérifier si Datadog reçoit correctement les logs en cliquant sur l'onglet Logs de l'exécution de votre pipeline. Assurez-vous que les logs de job GitLab sont indexés et incluent des messages sous la forme `Instance <hostname> connected`. Les utilisateurs ont également besoin d'un [accès en lecture aux logs][11] pour voir l'onglet Infrastructure. Les logs de job GitLab incluent les tags `datadog.product:cipipeline` et `source:gitlab`, que vous pouvez utiliser dans les filtres [Log Indexes][10].

Une fois ces étapes terminées, vos jobs GitLab devraient être corrélés avec les métriques d'infrastructure. La corrélation s'effectue par job et non par pipeline, car différents jobs peuvent s'exécuter sur des hosts différents. L'onglet **Infrastructure** apparaît une fois le job terminé et les logs de ce job reçus par Datadog.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/continuous_integration/pipelines/gitlab
[2]: https://docs.gitlab.com/runner/executors/instance.html
[3]: https://docs.gitlab.com/runner/executors/docker_autoscaler.html
[4]: https://docs.aws.amazon.com/autoscaling/ec2/userguide/auto-scaling-groups.html
[5]: /fr/agent/
[6]: https://app.datadoghq.com/infrastructure
[7]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
[8]: https://app.datadoghq.com/ci/pipeline-executions
[9]: /fr/continuous_integration/explorer/?tab=pipelineexecutions
[10]: /fr/logs/indexes/
[11]: /fr/logs/guide/logs-rbac/
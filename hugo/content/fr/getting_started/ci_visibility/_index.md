---
algolia:
  tags:
  - pipeline visibility
  - pipelines
  - ci pipeline
description: Surveillez la santé et les performances de vos pipelines CI grâce aux
  traces, aux métriques et aux analyses afin d'optimiser la vitesse de développement
  et de réduire les coûts.
further_reading:
- link: https://www.datadoghq.com/blog/monitor-ci-pipelines/
  tag: Blog
  text: Surveiller tous vos pipelines CI avec Datadog
- link: https://www.datadoghq.com/blog/best-practices-for-ci-cd-monitoring/
  tag: Blog
  text: Meilleures pratiques pour la surveillance CI/CD
- link: /continuous_integration/pipelines
  tag: Documentation
  text: En savoir plus sur CI Pipeline Visibility
- link: /monitors/types/ci
  tag: Documentation
  text: En savoir plus sur les moniteurs de pipeline CI
- link: /account_management/billing/ci_visibility
  tag: Documentation
  text: En savoir plus sur les considérations relatives à la facturation pour CI Visibility
title: Mise en route avec CI Visibility
---
## Présentation {#overview}

CI Visibility, ou CI Pipeline Visibility, vous permet de surveiller la santé de vos pipelines CI et de visualiser les performances de vos exécutions de pipeline sous forme de traces, où les spans représentent les différents niveaux du pipeline. 

{{< img src="/getting_started/ci_visibility/pipelines_list.png" alt="Une vue en liste de vos pipelines CI dans Datadog CI Visibility" style="width:100%" >}}

Vous pouvez transférer les logs de job CI et les corréler automatiquement avec vos pipelines dans CI Visibility. Selon les fournisseurs que vous utilisez, vous pouvez activer la collecte des logs de job dans [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][1] ou dans les paramètres de votre fournisseur pour effectuer l'intégration avec Datadog.

Vous pouvez également utiliser l'interface de ligne de commande `datadog-ci` pour [tracer les commandes][2] dans vos pipelines, ainsi que les [commandes de tags et de mesures personnalisés][3] pour ajouter des tags textuels et numériques définis par l'utilisateur dans vos traces de pipeline.

CI Visibility fournit aux organisations DevOps et d'ingénierie de plateforme une surveillance complète, des analyses et la capacité d'identifier et de résoudre les goulots d'étranglement, d'optimiser l'allocation des ressources et de réduire les coûts de CI. 

En intégrant des métriques de performance, des logs et des alertes, les organisations peuvent améliorer la vitesse de développement, accroître la fiabilité de leurs pipelines et prendre des décisions basées sur les données dans des environnements cloud et auto-hébergés.

## Configurer votre fournisseur CI {#set-up-your-ci-provider}

CI Visibility suit les performances et les résultats de vos pipelines CI, et affiche les résultats une fois le pipeline terminé. 

Pour commencer à envoyer des métriques de pipeline, consultez la documentation de l'un des fournisseurs CI pris en charge par Datadog ci-dessous.

{{< card-grid card_width="200px">}}
  {{< image-card href="/continuous_integration/pipelines/awscodepipeline/" src="integrations_logos/aws-codepipeline_small.svg" alt="aws codepipeline" >}}
  {{< image-card href="/continuous_integration/pipelines/azure/" src="integrations_logos/azure-pipelines_small.svg" alt="extension Azure DevOps" >}}
  {{< image-card href="/continuous_integration/pipelines/buildkite/" src="integrations_logos/buildkite_small.svg" alt="buildkite" >}}
  {{< image-card href="/continuous_integration/pipelines/circleci/" src="integrations_logos/circleci.png" alt="CircleCI orb" >}}
  {{< image-card href="/continuous_integration/pipelines/codefresh/" src="integrations_logos/codefresh_small.svg" alt="codefresh" >}}
  {{< image-card href="/continuous_integration/pipelines/github/" src="integrations_logos/github_small.svg" alt="github actions" >}}
  {{< image-card href="/continuous_integration/pipelines/gitlab/" src="integrations_logos/gitlab-logo-100.svg" alt="gitlab" >}}
  {{< image-card href="/continuous_integration/pipelines/jenkins/" src="integrations_logos/jenkins.png" alt="jenkins" >}}
  {{< image-card href="/continuous_integration/pipelines/teamcity/" src="integrations_logos/teamcity_small.svg" alt="teamcity" >}}
  {{< image-card href="/continuous_integration/pipelines/custom/" src="integrations_logos/docs_other_ci_providers.png" alt="autres fournisseurs CI" >}}
{{< /card-grid >}}

Si votre fournisseur CI n'est pas pris en charge, vous pouvez envoyer vos événements de pipeline à Datadog par programmation. Consultez la section [Envoyer des événements de pipeline à Datadog](#send-pipeline-events-to-datadog).

Selon le ou les fournisseurs CI choisis, CI Visibility peut ne pas prendre en charge tous les niveaux de votre pipeline (phase, job, étape ou commande). Pour plus d'informations sur la façon dont CI Visibility définit un pipeline CI, consultez la [section Terminologie][4].

## Utiliser les données de pipeline CI {#use-ci-pipeline-data}

Accédez aux métriques de vos pipelines (telles que les temps de file d'attente, les durées, les centiles et les statuts) pour commencer à identifier les tendances et modèles importants à l'aide des données collectées auprès de vos fournisseurs CI. 

{{< img src="/getting_started/ci_visibility/pipelines_dashboard.png" alt="Un dashboard prêt à l'emploi avec des widgets affichant les données collectées à partir de vos pipelines, jobs et phases dans CI Visibility" style="width:100%" >}}

Vous pouvez créer des [dashboards][5] pour visualiser où se produisent les échecs dans vos pipelines, ou utiliser un [dashboard prêt à l'emploi][6] contenant des widgets alimentés par les données collectées dans CI Visibility pour visualiser l'état et les performances de vos pipelines CI, phases et jobs.

## Rechercher et gérer vos pipelines CI {#search-and-manage-your-ci-pipelines}

La [page {{< ui >}}CI Pipeline List{{< /ui >}}][7] fournit une vue complète des performances et de la fiabilité de vos pipelines CI pour la branche par défaut. Accédez à des statistiques agrégées, des tendances et des informations sur vos pipelines pour identifier et résoudre les problèmes tels que les échecs et les régressions.

Pour faciliter le dépannage et la gestion de vos pipelines, cliquez sur un pipeline pour accéder à des informations détaillées, examiner les historiques d'exécution et consulter les logs et les données de télémétrie associées. Pour plus d'informations, consultez [Rechercher et gérer les pipelines CI][8].

## Examiner les résultats dans CI Visibility Explorer {#examine-results-in-the-ci-visibility-explorer}

[CI Visibility Explorer][9] vous permet de créer des visualisations et de filtrer les spans de pipeline à l'aide des données collectées auprès de vos fournisseurs CI. Chaque exécution de pipeline est rapportée sous forme de trace, qui inclut des informations sur les phases et les jobs. 

{{< tabs >}}
{{% tab "Pipeline" %}}

Accédez à [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}CI Visibility{{< /ui >}} > {{< ui >}}Executions{{< /ui >}}][101] et sélectionnez {{< ui >}}Pipeline{{< /ui >}} pour commencer à filtrer les résultats de vos spans de pipeline. 

{{< img src="/getting_started/ci_visibility/pipeline_view.png" alt="Résultats d'exécution de pipeline dans CI Visibility Explorer filtrés sur le dépôt Shopist" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/pipeline-executions?query=ci_level%3Apipeline

{{% /tab %}}
{{% tab "Phase" %}}

Accédez à [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}CI Visibility{{< /ui >}} > {{< ui >}}Executions{{< /ui >}}][101] et sélectionnez {{< ui >}}Stage{{< /ui >}} pour commencer à filtrer les résultats de vos spans de phase. 

{{< img src="/getting_started/ci_visibility/stage_view.png" alt="Résultats de phase dans CI Visibility Explorer filtrés sur le dépôt Shopist" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/pipeline-executions?query=ci_level%3Astage

{{% /tab %}}
{{% tab "Job" %}}

Accédez à [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}CI Visibility{{< /ui >}} > {{< ui >}}Executions{{< /ui >}}][101] et sélectionnez {{< ui >}}Job{{< /ui >}} pour commencer à filtrer les résultats de vos spans de job. 

{{< img src="/getting_started/ci_visibility/job_view.png" alt="Résultats des jobs dans CI Visibility Explorer filtrés sur le dépôt Shopist" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/pipeline-executions?query=ci_level%3Ajob

{{% /tab %}}
{{% tab "Étape" %}}

Accédez à [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}CI Visibility{{< /ui >}} > {{< ui >}}Executions{{< /ui >}}][101] et sélectionnez {{< ui >}}Step{{< /ui >}} pour commencer à filtrer les résultats de vos spans d'étape. 

{{< img src="/getting_started/ci_visibility/step_view.png" alt="Résultats d'étape dans CI Visibility Explorer filtrés sur le dépôt Shopist" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/pipeline-executions?query=ci_level%3Astep

{{% /tab %}}
{{< /tabs >}}

Utilisez les [facettes][9] pour personnaliser la requête de recherche et identifier les changements dans le temps passé à chaque niveau de votre pipeline.

Une fois que vous avez cliqué sur un pipeline, vous pouvez accéder aux exécutions de pipeline individuelles listées dans la section {{< ui >}}Pipeline Executions{{< /ui >}}. Lorsque vous cliquez sur une exécution de pipeline, vous pouvez voir un graphique en flammes ou une liste de spans dans l'onglet {{< ui >}}Trace{{< /ui >}}. 

{{< img src="/getting_started/ci_visibility/executions.png" alt="Résultats d'exécution de pipeline visualisés sous forme de graphique en flammes pour le pipeline Staging Build and Test" style="width:100%" >}}

Vous pouvez identifier les goulots d'étranglement dans votre pipeline et examiner les nœuds individuels classés du plus grand au plus petit pourcentage de temps d'exécution. 

Une fois Test Optimization configuré, vous pouvez accéder aux informations sur les tests exécutés dans vos pipelines CI, y compris le statut du test (Failed, New Flaky, Passed ou Skipped), sous l'onglet {{< ui >}}Test Runs{{< /ui >}} dans le panneau latéral d'une exécution de pipeline. Pour plus d'informations, consultez la [documentation Flaky Test Management][10].

Vous pouvez accéder aux logs de pipeline ou de job sur les runners cloud et auto-hébergés et consulter des informations sur vos runners sous l'onglet {{< ui >}}Logs{{< /ui >}} dans le panneau latéral d'une exécution de pipeline.

Si vous utilisez des [fournisseurs pris en charge][11], vous pouvez corréler les métriques d'infrastructure avec vos jobs GitLab et accéder aux informations sur le host, le système, les tags du host et les métriques du host du job GitLab. Pour plus d'informations, consultez [Correlate Infrastructure Metrics with GitLab Jobs in Datadog][12].

## Envoyer des événements de pipeline à Datadog {#send-pipeline-events-to-datadog}

Pour les autres fournisseurs de pipeline et les pipelines personnalisés, vous pouvez envoyer par programmation des événements de pipeline à Datadog à l'aide de l'[API CI Visibility Pipelines][16]. Pour plus d'informations, consultez [Pipeline Data Model and Execution Types][13].

Dans la requête, fournissez les informations Git suivantes concernant le commit qui a déclenché l'exécution du pipeline : l'URL du dépôt, le SHA du commit et l'e-mail de l'auteur.

## Créer un moniteur de pipeline CI {#create-a-ci-pipeline-monitor}

Alertez les équipes concernées de votre organisation sur l'état des pipelines et les régressions de performance lorsque des échecs surviennent ou que des seuils de durée sont dépassés dans vos pipelines CI avec les [moniteurs CI][14].

{{< img src="/getting_started/ci_visibility/avg_duration_monitor.png" alt="Un moniteur de pipeline CI configuré pour déclencher une alerte lorsque la durée moyenne du pipeline Test and Deploy Cart dépasse cinq minutes au cours de la dernière journée" style="width:100%" >}}

Pour configurer un moniteur qui vous alerte au sujet de votre pipeline CI lorsque la durée moyenne au cours de la dernière journée dépasse un seuil de cinq minutes :

1. Accédez à [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][15] et sélectionnez {{< ui >}}CI{{< /ui >}}. 
1. Sélectionnez un type de moniteur courant pour les pipelines CI pour commencer, par exemple : {{< ui >}}Long Running Pipeline{{< /ui >}} pour déclencher des alertes lorsqu'un pipeline s'exécute depuis trop longtemps ou {{< ui >}}Failed Job{{< /ui >}} pour déclencher des alertes en cas d'échec de jobs, ou personnalisez votre propre requête de recherche. Dans cet exemple, saisissez `@ci.pipeline.name:test_and_deploy_cart` et sélectionnez Avg of `Duration (@duration)`.
1. Dans la section {{< ui >}}Evaluate the query over the{{< /ui >}}, sélectionnez {{< ui >}}last 1 day{{< /ui >}}. 
1. Définissez les conditions d'alerte de sorte que l'alerte se déclenche lorsque la valeur évaluée est {{< ui >}}above{{< /ui >}} le seuil, et spécifiez les valeurs des seuils d'alerte ou d'avertissement, par exemple `Alert threshold > 300000000000`.
1. Dans la section {{< ui >}}Configure notifications and automations{{< /ui >}}, configurez les paramètres de notification de votre moniteur.
1. Définissez les autorisations pour le moniteur.
1. Cliquez sur {{< ui >}}Create{{< /ui >}}.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[2]: /fr/continuous_integration/pipelines/custom_commands/
[3]: /fr/continuous_integration/pipelines/custom_tags_and_measures/
[4]: /fr/continuous_integration/pipelines/?tab=githubactions#terminology
[5]: /fr/dashboards/
[6]: https://app.datadoghq.com/dash/integration/30516/ci-visibility---pipelines-dashboard
[7]: https://app.datadoghq.com/ci/pipelines
[8]: /fr/continuous_integration/search/
[9]: /fr/continuous_integration/explorer
[10]: /fr/tests/flaky_test_management/
[11]: /fr/continuous_integration/pipelines/?tab=githubactions#supported-features
[12]: /fr/continuous_integration/guides/infrastructure_metrics_with_gitlab/
[13]: /fr/continuous_integration/guides/pipeline_data_model/
[14]: /fr/monitors/types/ci/?tab=pipelines
[15]: https://app.datadoghq.com/monitors/create
[16]: /fr/api/latest/ci-visibility-pipelines/
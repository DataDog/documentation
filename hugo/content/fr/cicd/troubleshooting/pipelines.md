---
aliases:
- /fr/continuous_integration/troubleshooting/
further_reading:
- link: /continuous_integration/tests
  tag: Documentation
  text: Apprendre à surveiller vos tests CI
- link: /continuous_integration/pipelines
  tag: Documentation
  text: Apprendre à surveiller vos pipelines CI
- link: /tests/test_impact_analysis
  tag: Documentation
  text: En savoir plus sur Test Impact Analysis
title: Dépannage de CI Visibility
---
## Présentation {#overview}

Cette page fournit des informations pour vous aider à résoudre les problèmes liés à CI Visibility. Si vous avez besoin d'aide supplémentaire, contactez le [support Datadog][2].

## Votre instance Jenkins est instrumentée, mais Datadog n'affiche aucune donnée {#your-jenkins-instance-is-instrumented-but-datadog-isnt-showing-any-data}

1. Assurez-vous qu'au moins un pipeline a terminé son exécution. Les informations d'exécution du pipeline ne sont envoyées qu'une fois le pipeline terminé.
2. Assurez-vous que le host du Datadog Agent est correctement configuré et accessible par le plugin Datadog. Vous pouvez tester la connectivité en cliquant sur le bouton {{< ui >}}Check connectivity with the Datadog Agent{{< /ui >}} dans l'interface de configuration du plugin Jenkins.
3. Recherchez d'éventuelles erreurs dans les logs Jenkins. Vous pouvez activer les logs de niveau débogage pour le plugin Datadog en [créant un fichier `logging.properties`][1] et en ajoutant la ligne : `org.datadog.level = ALL`.

## Pipeline not found {#pipeline-not-found}

Un message Pipeline not found s'affiche lorsque vous cliquez sur des données incomplètes provenant d'un pipeline en cours pour les [fournisseurs CI qui ne prennent pas en charge les pipelines `running`][15]. Les données sont reçues progressivement pour les phases, les jobs ou les commandes personnalisées. Attendez que le pipeline soit terminé et réessayez.

## Pipelines manquants sur la page Pipelines {#missing-pipelines-on-the-pipelines-page}

La page des pipelines affiche uniquement les pipelines sans informations Git ou les pipelines avec des informations Git qui appartiennent à la branche par défaut du dépôt Git.

## Phases ou jobs manquants dans les tableaux récapitulatifs {#missing-stages-or-jobs-in-summary-tables}

L'absence de phases ou de jobs sur la page {{< ui >}}Pipeline Details{{< /ui >}} peut être due à une mauvaise configuration. Assurez-vous que le nom du pipeline stocké dans les exécutions des phases ou des jobs est **identique** à celui de leur pipeline parent. Si vous utilisez des pipelines personnalisés, reportez-vous à la [spécification de l'endpoint de l'API publique][15].

## Variables manquantes dans les pipelines Gitlab {#missing-variables-in-gitlab-pipelines}

Les [variables définies par l'utilisateur dans Gitlab][16] doivent être signalées dans le champ `@ci.parameters` de CI Visibility. Cependant, ces informations ne sont présentes que dans certains cas, comme les pipelines en aval, et peuvent être manquantes dans les autres cas, car Gitlab [ne transmet pas toujours ces informations][17] à Datadog.

## Limitations concernant les pipelines en cours d'exécution {#limitations-on-running-pipelines}

### La livraison des événements de webhook n'est pas garantie par les fournisseurs de CI {#delivery-of-webhook-events-is-not-guaranteed-by-ci-providers}

La prise en charge des pipelines en cours repose sur les données envoyées par les fournisseurs CI indiquant le statut d'exécution. Si ces données ne sont pas disponibles, les exécutions marquées comme `Running` dans Datadog peuvent déjà être terminées.

### Durée maximale d'une exécution de pipeline {#maximum-duration-for-a-pipeline-execution}

Une exécution de pipeline peut conserver le statut `Running` pendant une durée maximale de trois jours. Si elle est toujours en cours après ce délai, l'exécution du pipeline n'apparaît pas dans CI Visibility. Si une exécution de pipeline se termine après trois jours, l'exécution terminée apparaît dans CI Visibility avec son statut final correspondant (`Success`, `Error`, `Canceled`, `Skipped`) et sa durée exacte.

## Limitations sur les jobs en cours {#limitations-on-running-jobs}

Les jobs qui n'ont pas encore commencé à s'exécuter n'apparaissent pas comme des jobs en cours dans CI Visibility tant que leur runner ne les a pas pris en charge. Cela inclut les jobs dans un état `Pending`, `Queued` ou `Manual`. Par exemple, un job manuel GitLab qui nécessite un déclencheur n'apparaît pas dans CI Visibility tant qu'il n'est pas déclenché et que son runner ne commence pas l'exécution.

## Limitations sur les jobs terminés issus de pipelines {#limitations-on-finished-jobs-from-pipelines}

Les données d'un job doivent être traitées dans les trois jours suivant la fin de son exécution. Si un pipeline inclut des jobs qui se terminent plus de trois jours avant la réception du pipeline, ces jobs ne sont pas traités et n'apparaissent pas dans CI Visibility.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.jenkins.io/doc/book/system-administration/viewing-logs/
[2]: /fr/help/
[3]: /fr/continuous_integration/tests/
[4]: https://app.datadoghq.com/ci/test-runs
[5]: https://app.datadoghq.com/ci/test-services
[6]: /fr/tracing/troubleshooting/tracer_debug_logs
[7]: /fr/continuous_integration/tests/containers/
[8]: /fr/continuous_integration/tests/junit_upload/?tabs=linux#collecting-environment-configuration-metadata
[9]: https://app.datadoghq.com/source-code/repositories
[10]: /fr/tests/test_impact_analysis
[11]: https://developer.harness.io/kb/continuous-integration/articles/using_git_credentials_from_codebase_connector_in_ci_pipelines_run_step/
[12]: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/syncing-a-fork#syncing-a-fork-branch-from-the-web-ui
[13]: /fr/api/latest/ci-visibility-pipelines/#send-pipeline-event
[14]: /fr/continuous_integration/tests/#supported-features
[15]: /fr/continuous_integration/pipelines/#supported-features
[16]: https://docs.gitlab.com/ee/ci/variables/#define-a-cicd-variable-in-the-gitlab-ciyml-file
[17]: https://gitlab.com/gitlab-org/gitlab/-/issues/29539
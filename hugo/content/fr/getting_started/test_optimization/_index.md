---
algolia:
  tags:
  - test visibility
  - ci test
  - ci tests
  - flaky test
  - flaky tests
  - test run
  - test runs
  - test span
  - test spans
aliases:
- /fr/getting_started/test_visibility
description: Comprenez les performances des tests et identifiez les tests instables,
  les régressions de performance et les échecs dans les environnements CI.
further_reading:
- link: https://www.datadoghq.com/blog/ci-test-visibility-with-rum/
  tag: Blog
  text: Dépanner les tests de bout en bout avec CI Test Visibility et RUM
- link: /tests/
  tag: Documentation
  text: En savoir plus sur Test Optimization
- link: /tests/flaky_test_management/
  tag: Documentation
  text: En savoir plus sur la Gestion des tests irréguliers
- link: /tests/developer_workflows
  tag: Documentation
  text: En savoir plus sur l'amélioration des flux de travail des développeurs dans
    Datadog
- link: https://learn.datadoghq.com/courses/getting-started-test-optimization
  tag: Centre d'apprentissage
  text: Démarrage avec Test Optimization
title: Démarrage avec Test Optimization
---
## Présentation {#overview}

[Test Optimization][1] vous permet de mieux comprendre votre posture de test, d'identifier les commits introduisant des tests instables, d'identifier les régressions de performance et de dépanner les échecs de test complexes. 

{{< img src="getting_started/test_visibility/list.png" alt="Liste des services de test dans Test Optimization" style="width:100%;" >}}

Vous pouvez visualiser les performances de vos exécutions de test sous forme de traces, où les spans représentent l'exécution de différentes parties du test.

Test Optimization permet aux équipes de développement de déboguer, d'optimiser et d'accélérer les tests logiciels dans les environnements CI en fournissant des informations sur les performances, l'instabilité et les échecs des tests. Test Optimization instrumente automatiquement chaque test et intègre une sélection intelligente des tests à l'aide de [Test Impact Analysis][2], améliorant ainsi l'efficacité des tests et réduisant la redondance. 

Grâce aux données de test historiques, les équipes peuvent comprendre les régressions de performance, comparer les résultats des tests des branches de fonctionnalités aux branches par défaut et établir des références de performance. En utilisant Test Optimization, les équipes peuvent améliorer leurs [flux de travail de développement][14] et continuer à produire du code de qualité. 

## Configurer un service de test {#set-up-a-test-service}

Test Optimization suit les performances et les résultats de vos tests CI et affiche les résultats des exécutions de test.

Pour commencer à instrumenter et à exécuter des tests, consultez la documentation pour l'un des langages suivants.

{{< card-grid card_width="75px" >}}
  {{< image-card href="/tests/setup/dotnet/" src="integrations_logos/dotnet_avatar.svg" alt=".net" >}}
  {{< image-card href="/tests/setup/go/" src="integrations_logos/golang-avatar.png" alt="go" >}}
  {{< image-card href="/tests/setup/java/" src="integrations_logos/java_avatar.svg" alt="java" >}}
  {{< image-card href="/tests/setup/javascript/" src="integrations_logos/javascript.png" alt="javascript" >}}
  {{< image-card href="/tests/setup/python/" src="integrations_logos/python_avatar.svg" alt="python" >}}
  {{< image-card href="/tests/setup/ruby/" src="integrations_logos/ruby_avatar.svg" alt="ruby" >}}
  {{< image-card href="/tests/setup/swift/" src="integrations_logos/swift_avatar.svg" alt="swift" >}}
  {{< image-card href="/tests/setup/junit_xml/" src="integrations_logos/junit_xml.png" alt="téléverser des tests JUnit vers Datadog" >}}
{{< /card-grid >}}

Test Optimization est compatible avec n'importe quel fournisseur CI et ne se limite pas à ceux pris en charge par CI Visibility. Pour plus d'informations sur les fonctionnalités prises en charge, consultez [Test Optimization][3].

## Utiliser les données de test CI {#use-ci-test-data}

Accédez aux métriques de vos tests (telles que les exécutions, la durée, la distribution de la durée, le taux de réussite global, le taux d'échec et plus encore) pour commencer à identifier les tendances et modèles importants en utilisant les données collectées à partir de vos tests dans les pipelines CI.

{{< img src="getting_started/test_visibility/tests_dashboard.png" alt="Dashboard Test Optimization prêt à l'emploi dans Datadog" style="width:100%;" >}}

Vous pouvez créer des [dashboards][4] pour surveiller les tests instables, les régressions de performance et les échecs de tests survenant au sein de vos tests. Vous pouvez également utiliser un [dashboard prêt à l'emploi][5] contenant des widgets alimentés par les données collectées dans Test Optimization pour visualiser l'état de santé et les performances de vos sessions de test CI, modules, collections de tests et tests.

## Gérer les tests instables {#manage-flaky-tests}

Un [test instable][6] est un test qui présente à la fois un statut de réussite et d'échec sur plusieurs exécutions de test pour le même commit. Si vous soumettez du code et l'exécutez via CI, qu'un test échoue, puis que vous l'exécutez à nouveau via CI et que le même test réussit, ce test est considéré comme peu fiable et marqué comme instable.

Vous pouvez accéder aux informations sur les tests instables dans la section {{< ui >}}Flaky Tests{{< /ui >}} de la page de présentation d'une exécution de test, ou sous forme de colonne dans votre liste de services de test sur la [page {{< ui >}}Test List{{< /ui >}}][7].

{{< img src="getting_started/test_visibility/commit_flaky_tests.png" alt="Tests instables pouvant être ignorés dans la section Commits d'une exécution de test" style="width:100%;" >}}

Pour chaque branche, la liste affiche le nombre de nouveaux tests instables, le nombre de commits rendus instables par les tests, la durée totale des tests et les détails du dernier commit de la branche. 

Average duration
: Le temps moyen nécessaire à l'exécution du test.

First flaked and Last flaked
: La date et les SHA de commit correspondant à la première et à la plus récente apparition d'un comportement instable pour ce test. 

Commits flaked
: Le nombre de commits pour lesquels le test a présenté un comportement instable. 

Failure rate
: Le pourcentage d'exécutions de test ayant échoué pour ce test depuis sa première manifestation d'instabilité. 

Trend
: Une visualisation indiquant si un test instable a été corrigé ou s'il est toujours instable.

Test Optimization affiche les graphiques suivants pour vous aider à comprendre les tendances de vos tests instables et l'impact de ces derniers dans la section {{< ui >}}Flaky Tests{{< /ui >}} d'un commit :

New Flaky Test Runs
: Fréquence de détection des nouveaux tests instables.

Known Flaky Test Runs
: Tous les échecs de test associés aux tests instables suivis. Ceci affiche chaque fois qu'un test instable échoue de manière intermittente.

Pour ignorer les nouveaux tests instables pour un commit dont vous avez déterminé que les tests instables ont été détectés par erreur, cliquez sur un test contenant une valeur {{< ui >}}New Flaky{{< /ui >}} avec une option de menu déroulant, puis cliquez sur {{< ui >}}Ignore flaky tests{{< /ui >}}. Pour plus d'informations, consultez [Gestion des tests instables][8].

## Examiner les résultats dans l'explorateur Test Optimization {#examine-results-in-the-test-optimization-explorer}

L'explorateur Test Optimization vous permet de créer des visualisations et de filtrer les spans de test à l'aide des données collectées lors de vos tests. Chaque exécution de test est rapportée sous forme de trace, qui inclut des spans supplémentaires générés par la requête de test. 

{{< tabs >}}
{{% tab "Session" %}}

Accédez à [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][101] et sélectionnez {{< ui >}}Session{{< /ui >}} pour commencer à filtrer les résultats des spans de votre session de test. 

{{< img src="/getting_started/test_visibility/session.png" alt="Résultats de session de test dans l'explorateur Test Optimization filtrés sur le dépôt Shopist" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/test-runs?query=test_level%3Asession

{{% /tab %}}
{{% tab "Module" %}}

Accédez à [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][101] et sélectionnez {{< ui >}}Module{{< /ui >}} pour commencer à filtrer les résultats des spans de votre module de test. 

{{< img src="/getting_started/test_visibility/module.png" alt="Résultats de module de test dans l'explorateur Test Optimization filtrés sur le dépôt Shopist" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/test-runs?query=test_level%3Amodule

{{% /tab %}}
{{% tab "Suite" %}}

Accédez à [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][101] et sélectionnez {{< ui >}}Suite{{< /ui >}} pour commencer à filtrer les résultats des spans de votre collection de tests. 

{{< img src="/getting_started/test_visibility/suite.png" alt="Résultats de collection de tests dans l'explorateur Test Optimization filtrés sur le dépôt Shopist" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/test-runs?query=test_level%3Asuite

{{% /tab %}}
{{% tab "Test" %}}

Accédez à [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][101] et sélectionnez {{< ui >}}Test{{< /ui >}} pour commencer à filtrer les résultats de vos spans de test. 

{{< img src="/getting_started/test_visibility/test.png" alt="Résultats de test dans l'explorateur Test Optimization filtrés sur le dépôt Shopist" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/test-runs?query=test_level%3Atest

{{% /tab %}}
{{< /tabs >}}

Utilisez les [facettes][9] pour personnaliser la requête de recherche et identifier les changements dans le temps passé à chaque niveau de votre exécution de test.

Une fois que vous avez cliqué sur un test sur la page {{< ui >}}Test List{{< /ui >}}, vous pouvez voir un graphique en flammes ou une liste de spans sur l'onglet {{< ui >}}Trace{{< /ui >}}. 

{{< img src="/getting_started/test_visibility/failed_test_trace.png" alt="Une trace de pile d'une exécution de test ayant échoué sur la page Test List" style="width:100%" >}}

Vous pouvez identifier les goulots d'étranglement dans vos exécutions de test et examiner les niveaux individuels classés du plus grand au plus petit pourcentage de temps d'exécution.

## Ajout de mesures personnalisées aux tests {#add-custom-measures-to-tests}

Vous pouvez rechercher et gérer par programmation les événements de test en utilisant l'endpoint de l'API CI Visibility Tests. Pour plus d'informations, consultez [la documentation de l'API][10].

Pour améliorer les données collectées à partir de vos tests CI, vous pouvez ajouter par programmation des tags ou des mesures (comme l'utilisation de la mémoire) directement aux spans créés lors de l'exécution des tests. Pour plus d'informations, consultez [Ajouter des mesures personnalisées à vos tests][11].

## Créer un moniteur CI {#create-a-ci-monitor}

Alertez les équipes concernées de votre organisation en cas de régression des performances des tests lorsque des échecs surviennent ou que de nouveaux tests instables apparaissent. 

{{< img src="/getting_started/test_visibility/test_monitor.png" alt="Un moniteur de test CI qui déclenche des alertes lorsque le nombre d'échecs de test dépasse un échec" style="width:100%" >}}

Pour configurer un moniteur qui alerte lorsque le nombre d'échecs de test dépasse un seuil de 1 échec :

1. Accédez à [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][12] et sélectionnez {{< ui >}}CI{{< /ui >}}. 
1. Sélectionnez un type de moniteur courant pour les tests CI pour commencer, par exemple : `New Flaky Test` pour déclencher des alertes lorsque de nouveaux tests instables sont ajoutés à votre base de code, `Test Failures` pour déclencher des alertes en cas d'échec de test, ou `Test Performance` pour déclencher des alertes en cas de régression des performances des tests, ou personnalisez votre propre requête de recherche. Dans cet exemple, sélectionnez la facette `Branch (@git.branch)` pour filtrer vos exécutions de test sur la branche `main`.
1. Dans la section `Evaluate the query over the`, sélectionnez last 15 minutes. 
1. Définissez les conditions d'alerte pour qu'elles se déclenchent lorsque la valeur évaluée est supérieure au seuil, et spécifiez des valeurs pour les seuils d'alerte ou d'avertissement, telles que `Alert threshold > 1`.
1. Définissez la notification du moniteur.
1. Définissez les autorisations pour le moniteur.
1. Cliquez sur {{< ui >}}Create{{< /ui >}}.

Pour plus d'informations, consultez la [documentation sur les moniteurs CI][13]. 

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tests/
[2]: /fr/tests/test_impact_analysis
[3]: /fr/tests/#supported-features
[4]: /fr/dashboards/
[5]: https://app.datadoghq.com/dash/integration/30897/ci-visibility---tests-dashboard
[6]: /fr/glossary/?product=ci-cd#flaky-test
[7]: https://app.datadoghq.com/ci/test-services
[8]: /fr/tests/flaky_test_management/
[8]: https://app.datadoghq.com/ci/test-runs
[9]: /fr/continuous_integration/explorer/facets/?tab=testruns
[10]: /fr/api/latest/ci-visibility-tests/
[11]: /fr/tests/guides/add_custom_measures/
[12]: https://app.datadoghq.com/monitors/create
[13]: /fr/monitors/types/ci/?tab=tests#track-new-flaky-tests
[14]: /fr/tests/developer_workflows
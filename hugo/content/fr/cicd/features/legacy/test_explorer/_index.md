---
aliases:
- /fr/tests/explorer/
description: Apprenez à rechercher et à filtrer vos exécutions de test dans le Test
  Optimization Explorer.
further_reading:
- link: /continuous_integration/tests/
  tag: Documentation
  text: Explorer les données de test pour trouver et corriger les tests problématiques
- link: https://www.datadoghq.com/blog/configure-pipeline-alerts-with-ci-monitors/
  tag: Blog
  text: Configurer les alertes de pipeline avec les moniteurs CI de Datadog
- link: /continuous_testing/guide/view-continuous-testing-test-runs-in-test-optimization/
  tag: Guide
  text: Afficher les exécutions de test de Continuous Testing dans Test Optimization
title: Test Optimization Explorer
---
## Présentation {#overview}

Le Test Optimization Explorer vous permet de [rechercher et filtrer](#search-and-filter), [visualiser](#visualize) et [exporter](#export) des exécutions de test à plusieurs niveaux en utilisant n'importe quel tag.

Accédez à [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][6] pour voir les résultats de vos exécutions de test CI aux niveaux suivants : {{< ui >}}Session{{< /ui >}}, {{< ui >}}Module{{< /ui >}}, {{< ui >}}Suite{{< /ui >}} et {{< ui >}}Test{{< /ui >}}. Chaque niveau de test représente un niveau d'agrégation différent des tests.

{{< img src="/tests/explorer/test_runs.png" text="A list of test run results in the Test Optimization Explorer" style="width:100%" >}}

## Facettes courantes {#common-facets}

Le panneau {{< ui >}}Test{{< /ui >}} sur la gauche répertorie les facettes par défaut que vous pouvez utiliser pour rechercher vos exécutions de test.

| Facette | Description |
|---|---|
| Test Status | Le résultat du test : `Passed`, `Failed` ou `Skipped`. |
| Duration | Durée nécessaire à l'exécution du test. |
| Test Service | Le [service de test][12] instrumenté avec CI Visibility. |
| Test Full Name | Identifiant d'un test incluant le nom du test, le nom de la collection de tests et la configuration ou le paramètre, le cas échéant. |
| Test Name | Un nom concis pour un cas de test. Défini dans le test lui-même. |
| Test Suite | Un [groupe de tests][13] exerçant la même unité de code selon votre langage et votre framework de test. |
| Flaky | Présente à la fois un statut de réussite et d'échec sur plusieurs exécutions de test pour le même commit. |
| Has Parameters | Indique si un test possède des paramètres : `true` ou `false`. |
| Known Flaky | Indique si un test est connu pour être instable : `true` ou `false`. <br><br>Cette exécution de test a échoué et le test est identifié comme un test instable dans la branche actuelle ou la branche par défaut. |
| Language | Le langage de programmation de la bibliothèque qui a généré le test. |
| New Flaky | Indique si ce test instable s'est déjà produit : `true` ou `false`. <br><br>L'exécution de test identifie le test comme instable dans le commit. Le test n'était pas précédemment identifié comme un test instable dans la branche actuelle ou la branche par défaut. |
| Performance Regression | Une exécution de test est marquée comme une régression lorsque sa durée est à la fois cinq fois supérieure à la moyenne et supérieure à la durée maximale du même test dans la branche par défaut. |
| Baseline Mean | Pour une régression de test, indique la durée moyenne du même test dans la branche par défaut, calculée sur la dernière semaine d'exécutions de test. |
| Baseline Standard Deviation | Pour une régression de test, indique l'écart-type des durées d'exécution du même test dans la branche par défaut, calculé sur la dernière semaine d'exécutions de test. |
| Absolute Change | Pour une régression de test, indique la variation absolue de la durée de l'exécution de test par rapport à la moyenne de référence. |
| Relative Change | Pour une régression de test, indique la variation relative de la durée de l'exécution de test par rapport à la moyenne de référence. |
| Standard Deviation Change | Indique si le test a été ajouté récemment. |
| Test Code Owners | Le nom des propriétaires du code du test, déduit de la configuration du dépôt. |
| Test Fingerprint | L'identifiant unique d'une exécution de test individuelle. |
| Test Fingerprint (FQN) | Un identifiant stable et unique pour un test (`@test.fingerprint_fqn`) sur l'ensemble de ses exécutions, dérivé d'un hachage de l'identifiant du dépôt et du nom complet (FQN) du test. Utilisez-le pour identifier systématiquement le même test au fil du temps. C'est également l'identifiant utilisé par l'[API Flaky Tests Management][19]. |
| Test Framework | Le framework sous-jacent ou l'ensemble d'outils utilisés pour créer et exécuter des tests. |
| Test Command | La commande utilisée pour exécuter les tests. |
| Test Bundle | Équivalent à un module de test. Ceci est utilisé par les anciennes versions de la bibliothèque de test Datadog. |
| Test Full Name | Le nom complet du test. |
| Test Module | Le module du test, qui varie en fonction du langage :<br><br>Dans .NET, un module de test regroupe tous les tests exécutés sous le même projet de test unitaire.<br>Dans Swift, un module de test regroupe tous les tests exécutés pour un bundle donné.<br>En JavaScript, les modules de test correspondent un à un aux sessions de test.<br>En Java, un module de test regroupe tous les tests exécutés par la même exécution de tâche Maven Surefire, Failsafe ou Gradle Test.<br>En Python, un module de test regroupe tous les tests exécutés sous le même fichier `.py` dans le cadre d'une collection de tests, généralement gérée par un framework comme `unittest` ou `pytest`.<br>En Ruby, un module de test regroupe tous les tests exécutés au sein du même fichier de test, généralement géré par un framework comme `RSpec` ou `Minitest`. |
| Test Traits | Les caractéristiques du test telles que `category:flaky`. |
| Test Type | Le type de test tel que `unit benchmark` ou `browser`. |
| RUM Active | Indique si le test a été exécuté au sein d'une session web [Real User Monitoring][14] active. |
| Is New | Indique si le test a été ajouté récemment. |
| Is Retry | Indique si le test a été exécuté à la suite d'une nouvelle tentative. |
| Code Coverage Enabled | Indique si [Test Impact Analysis][16] a activé la [Code Coverage][17] pour chaque test de la session. |
| Skipped by ITR | Nombre de tests ignorés pendant la session par Test Impact Analysis. |
| Test Skipping Enabled | Indique si la session ou le module de test peut être ignoré par Test Impact Analysis. |
| Test Skipping Type | La méthode ou les critères utilisés par Test Impact Analysis pour déterminer quels tests ignorer. |
| Test Skipped | Le nombre total de tests qui n'ont pas été exécutés pendant la session de test, ce qui peut inclure les tests configurés pour être ignorés ou définis comme des exclusions manuelles. |
| Time Saved | La durée gagnée pour la session grâce à l'utilisation de Test Impact Analysis. |
| Early Flake Detection Enabled | Indique si le test a été exécuté avec [Early Flake Detection][15]. |
| Early Flake Detection Abort Reason | Indique la raison de l'arrêt d'Early Flake Detection pour un test. |

Pour plus d'informations sur les facettes courantes que vous pouvez utiliser dans votre requête de recherche dans Test Optimization Explorer, consultez [Facettes d'exécution de test][3].

### Sessions {#sessions}

Les sessions de test constituent le niveau d'agrégation le plus élevé. Elles correspondent une à une à une commande de test, telle que `yarn test`, `mvn test` ou `dotnet test`.

Pour les téléversements de rapports JUnit, il y a 1 session par fichier de rapport téléversé.

### Module {#module}

La définition de module varie légèrement selon le langage :

* Dans .NET, un module de test regroupe tous les tests exécutés sous le même [projet de test unitaire][9].
* Dans Swift, un module de test regroupe tous les tests exécutés pour un bundle donné.
* Dans JavaScript, les modules de test correspondent un à un aux sessions de test.
* Dans Java, un module de test regroupe tous les tests exécutés par la même exécution de tâche Maven Surefire/Failsafe ou Gradle Test.
* Dans les téléversements de rapports JUnit, les modules de test correspondent un à un aux sessions de test.

Un exemple de module est `SwiftLintFrameworkTests`, qui correspond à une cible de test dans [`SwiftLint`][10].

### Collection de tests {#suite}

Une collection de tests est un groupe de tests exerçant la même unité de code.

Un exemple de collection de tests est `src/commands/junit/__tests__/upload.test.ts`, qui correspond à un fichier de test dans [`datadog-ci`][11].

Les données d'exécution de test sont disponibles dans les [dashboards][7] et les [notebooks][8], permettant aux équipes d'ingénierie de build de personnaliser leur communication sur les travaux prioritaires et les tendances CI au fil du temps.

## Rechercher et filtrer {#search-and-filter}

Vous pouvez restreindre, élargir ou réorienter votre recherche vers un sous-ensemble d'exécutions de test en cliquant sur les facettes à gauche ou en saisissant votre propre requête dans la barre de recherche. Lorsque vous sélectionnez et désélectionnez des facettes, la barre de recherche reflète automatiquement vos modifications. De même, vous pouvez modifier la requête dans la barre de recherche ou en rédiger une nouvelle pour sélectionner et désélectionner les facettes à gauche.

- Pour savoir comment rechercher des tests, consultez [Explorer][1].
- Pour savoir comment créer des requêtes, consultez [Syntaxe de recherche][2].

## Analysez {#analyze}

Regroupez les exécutions de test correspondant à votre requête en entités de niveau supérieur, telles que des champs, des modèles et des transactions, afin d'en tirer ou d'en consolider des informations. En utilisant les [facettes][3], qu'il n'est pas nécessaire de créer pour rechercher des attributs, vous pouvez effectuer les actions suivantes :

- Rechercher et suivre la progression des tests exécutés dans un pipeline CI/CD.
- Étudier chaque exécution de job CI/CD pour identifier et dépanner les exécutions de test en échec.
- Identifier les [tests instables][5] à corriger.

## Visualisez {#visualize}

Sélectionnez un type de visualisation pour afficher les résultats de vos filtres et agrégations et mieux comprendre vos exécutions de test. Par exemple, vous pouvez afficher vos résultats de test sous forme de liste pour organiser vos données de test en colonnes, ou sous forme de [graphique de série temporelle][18] pour suivre l'évolution de vos données de test CI au fil du temps.

## Export{#export}

[Exportez votre vue][4] dans Test Optimization Explorer pour la réutiliser ultérieurement ou dans différents contextes.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tests/explorer/
[2]: /fr/tests/explorer/search_syntax
[3]: /fr/tests/explorer/facets
[4]: /fr/tests/explorer/saved_views
[5]: /fr/tests/flaky_test_management
[6]: https://app.datadoghq.com/ci/test-runs
[7]: https://app.datadoghq.com/dashboard/lists
[8]: https://app.datadoghq.com/notebook/list
[9]: https://learn.microsoft.com/en-us/visualstudio/test/create-a-unit-test-project?view=vs-2022#to-create-a-unit-test-project
[10]: https://github.com/realm/SwiftLint/blob/7738f0c0a5990201ca6556bdb2f13f8e67b5191d/Package.swift#L71
[11]: https://github.com/DataDog/datadog-ci/blob/master/packages/datadog-ci/src/commands/junit/__tests__/upload.test.ts
[12]: /fr/glossary/?product=ci-cd#test-service
[13]: /fr/glossary/?product=ci-cd#test-suite
[14]: /fr/real_user_monitoring/
[15]: /fr/tests/flaky_test_management/early_flake_detection/
[16]: /fr/intelligent_test_runner/
[17]: /fr/tests/code_coverage/
[18]: https://app.datadoghq.com/ci/test-runs?viz=timeseries
[19]: /fr/api/latest/test-optimization/
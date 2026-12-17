---
aliases:
- /fr/intelligent_test_runner/how_it_works
- /fr/tests/test_impact_analysis/how_it_works/
further_reading:
- link: https://www.datadoghq.com/blog/streamline-ci-testing-with-datadog-intelligent-test-runner/
  tag: Blog
  text: Simplifiez vos tests CI à l'aide de Datadog Intelligent Test Runner
- link: https://www.datadoghq.com/blog/monitor-ci-pipelines/
  tag: Blog
  text: Surveiller tous vos pipelines CI avec Datadog
- link: /intelligent_test_runner
  tag: Documentation
  text: Découvrir Test Impact Analysis
- link: /tests
  tag: Documentation
  text: En savoir plus sur Test Optimization
title: Fonctionnement de Test Impact Analysis dans Datadog
---
## Présentation {#overview}

Test Impact Analysis est la solution d'analyse d'impact des tests de Datadog. L'analyse d'impact des tests est une technique qui a gagné en popularité au cours des dernières décennies. Cependant, elle est généralement difficile et longue à mettre en œuvre. Test Impact Analysis réduit cette complexité.

L'analyse d'impact des tests associe chaque test à l'ensemble des fichiers de code de votre dépôt qu'il utilise (couverture de code par test). Son objectif est d'ignorer les tests non affectés par les modifications de code. Cela conduit à une réduction directe du temps passé à tester en CI.

Un exemple extrême est une pull request qui modifie uniquement une coquille dans un fichier README. Pour cette PR, exécuter tous les tests n'apporte aucune valeur. Au contraire, des tests instables pourraient faire échouer votre CI, vous obligeant à relancer le pipeline, potentiellement plusieurs fois, avant la fusion. C'est une perte de temps, tant pour les développeurs que pour la CI. Avec Test Impact Analysis, une PR modifiant un fichier README ignorerait tous les tests.

## Ce qui le distingue {#what-sets-it-apart}

Certaines solutions de sélection de tests ne reposent pas sur des données de couverture de code et compensent en utilisant l'apprentissage automatique. Ces systèmes déterminent de manière probabiliste quels tests sont pertinents et peuvent ne pas détecter certains tests pertinents, ce qui entraîne des échecs de build dans votre branche par défaut. Les techniques basées sur l'apprentissage automatique nécessitent également généralement de plus longues périodes de collecte de données avant de pouvoir fonctionner. Test Impact Analysis commence à fonctionner immédiatement après la collecte d'une base de référence de couverture de code.

Bien que d'autres solutions de test calculent également l'analyse d'impact des tests en utilisant la couverture de code, elles ne prennent en compte que le diff du dernier commit lors de l'évaluation des tests à exécuter. Ce problème se pose, par exemple, avec les pull requests de GitHub, qui ne prennent en compte que le statut CI du dernier commit pour autoriser la fusion. Par conséquent, vous devez exécuter tous les commits via la CI, sans quoi vous risquez d'ignorer des tests qui auraient dû être exécutés.

Test Impact Analysis exploite les informations de couverture de code par test ainsi que les données de [Test Optimization][1] pour rechercher les tests précédents dans tous les commits passés pertinents. La configuration de Test Impact Analysis est une opération en un clic dans la plupart des langages, et les résultats sont exacts et plus précis que ceux d'autres méthodes.

## Fonctionnement de la sélection des tests {#how-test-selection-works}

Lorsque vous activez Test Impact Analysis, la couverture de code par test (ou par suite, selon le framework) est collectée de manière transparente et envoyée à Datadog.

Le backend Datadog utilise ces informations pour effectuer des recherches dans les exécutions de tests précédentes afin de déterminer si un test donné peut être ignoré. Si Datadog dispose d'un enregistrement montrant que le test a réussi pour un commit dont les fichiers couverts et les [fichiers suivis][2] sont identiques à ceux du commit actuel, le test est ignoré. Cela sert de preuve que la modification du code n'a pas eu d'impact sur le test.

{{< img src="continuous_integration/itr_test_selection_diagram.png" alt="Un diagramme de Venn expliquant ce qui permet d'ignorer un test lors du processus de sélection des tests de Test Impact Analysis" style="width:80%;">}}

La bibliothèque Datadog retire ensuite de la liste des tests ignorables ceux qui sont marqués comme non ignorables dans le code source. Elle procède ensuite à l'exécution des tests, mais demande au framework de test d'ignorer ceux qui restent dans la liste des tests ignorables.

{{< img src="continuous_integration/itr_skipped_test_run.png" alt="Un test ignoré par Test Impact Analysis" style="width:80%;">}}

Examinons un exemple spécifique :

{{< img src="continuous_integration/itr_example_3.png" alt="Un diagramme expliquant comment une pull request comportant plusieurs commits sur les branches main et feature peut produire des résultats différents selon les fichiers suivis" style="width:80%;">}}

Le diagramme ci-dessus montre une branche de développeur créée à partir de `main` et comportant plusieurs commits. À chaque commit, la CI a exécuté deux tests (A et B) avec des résultats différents.

- **Le commit 1** a exécuté les deux tests. Ce commit contenait des modifications qui ont affecté les fichiers suivis, ainsi que les fichiers couverts par A et B.
- **Le commit 2** a de nouveau exécuté les deux tests :
  - Le test A doit être exécuté car, bien que ce commit n'ait pas affecté le test A (aucun changement dans les fichiers suivis ou les fichiers couverts), aucune exécution précédente du test A n'a réussi. Test Impact Analysis ne peut donc pas garantir que ce test réussirait s'il était exécuté et ne l'ignore pas. Cette fois, le test réussit, ce qui indique qu'il s'agit d'un test instable.
  - Le test B a été exécuté parce qu'aucune de ses exécutions précédentes n'a réussi et que le commit 2 modifie des fichiers qui l'affectent.
- **Le commit 3** exécute tous les tests car un fichier suivi a été modifié.
- **Le commit 4** exécute tous les tests :
  - Le test A est exécuté car il n'existe aucune exécution de test précédente répondant à tous les critères : les exécutions de test des commits 1 et 3 ne peuvent pas être utilisées car elles ont échoué, et l'exécution de test du commit 2 ne peut pas être utilisée car des fichiers suivis ont été modifiés entre le commit 2 et le commit 4.
  - Le test B est également exécuté car il n'existe aucune exécution de test précédente répondant à tous les critères : les exécutions de test des commits 1 et 2 ne peuvent pas être utilisées car elles ont échoué, et l'exécution de test du commit 3 ne peut pas être utilisée car les fichiers couverts pour le test B ont été modifiés entre les commits 3 et 4.
- **Le commit 5** a pu ignorer un test :
  - Le test A a pu être ignoré grâce à l'exécution de test dans le commit 4. Cette exécution de test répond à tous les critères nécessaires : les fichiers suivis n'ont pas été modifiés entre les commits 4 et 5, pas plus que les fichiers affectés par le test A, et le test A a réussi dans le commit 4. Par conséquent, si le test était exécuté, il emprunterait les mêmes chemins de code que dans le commit 4 et n'apporterait aucune nouvelle information à la CI. Dans ce cas, ignorer le test A présente deux avantages : un gain de performance et une réduction des coûts, car le test n'est pas exécuté, ainsi qu'une fiabilité accrue de la CI, puisque le test A est instable.
  - Le test B a dû être exécuté car ses fichiers couverts ont été modifiés dans le commit 5.
- **Le commit 6** a pu ignorer les deux tests :
  - Le test A a pu être ignoré grâce à l'exécution de test dans le commit 4.
  - Le test B a pu être ignoré grâce à l'exécution de test dans le commit 5.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tests/
[2]: /fr/tests/test_impact_analysis/#tracked-files
---
aliases:
- /fr/continuous_integration/guides/find_flaky_tests/
- /fr/continuous_integration/guides/flaky_test_management/
- /fr/tests/guides/flaky_test_management/
- /fr/tests/flaky_test_management/
- /fr/tests/flaky_tests/
description: Identifiez les tests instables et peu fiables.
further_reading:
- link: /continuous_integration/tests/
  tag: Documentation
  text: En savoir plus sur Test Optimization
- link: https://www.datadoghq.com/knowledge-center/flaky-tests/
  tag: Centre de connaissances
  text: Présentation des tests instables
title: Travailler avec des tests instables
---
## Présentation {#overview}

Un test instable est un test qui présente à la fois un statut de réussite et d'échec sur plusieurs exécutions de test pour le même commit. Si vous créez un commit avec du code et le faites passer par la CI, qu'un test échoue, puis que vous faites à nouveau passer ce code par la CI et que le test réussit, ce test n'est pas une preuve fiable de la qualité du code.

Les tests instables introduisent des risques et de l'imprévisibilité dans votre système CI et votre produit final. Lorsque les personnes doivent se souvenir des tests instables, elles perdent confiance dans les résultats de leurs tests, et une quantité considérable de temps et de ressources est gaspillée à relancer les pipelines.

Pour chaque branche, la liste affiche le nombre de nouveaux tests instables introduits par le commit, le nombre de commits instables, la durée totale des tests et les détails du dernier commit de la branche.

Utilisez les informations suivantes pour aider à hiérarchiser les tests instables :

* {{< ui >}}Average duration{{< /ui >}} : Le temps moyen nécessaire à l'exécution du test.
* {{< ui >}}First flaked{{< /ui >}} et {{< ui >}}Last flaked{{< /ui >}} : La date et les SHA de commit correspondant à la première et à la plus récente apparition d'un comportement instable pour ce test.
* {{< ui >}}Commits flaked{{< /ui >}} : Le nombre de commits pour lesquels le test a présenté un comportement instable.
* {{< ui >}}Failure rate{{< /ui >}} : Le pourcentage d'exécutions de test ayant échoué pour ce test depuis sa première instabilité.
* {{< ui >}}Trend{{< /ui >}} : Une visualisation indiquant si un test instable a été corrigé ou s'il est toujours instable.

Une fois que vous avez identifié un test instable que vous souhaitez corriger, cliquez sur le test pour afficher des liens vers l'exécution de test ayant échoué la plus récente ou la première exécution de test instable.

{{< img src="continuous_integration/flaky_test_options.png" alt="Options avancées pour les tests instables" style="width:100%;">}}

Si un test instable n'a pas échoué au cours des 30 derniers jours, il est automatiquement supprimé du tableau. Vous pouvez également supprimer manuellement un test instable en cliquant sur l'icône de corbeille qui apparaît lorsque vous survolez la ligne du test. Il est ajouté à nouveau s'il présente un comportement instable.

## Tags liés aux tests instables {#tags-related-to-flaky-tests}

Datadog utilise des tags distincts pour classer les tests instables :

- **Flaky** (`is_flaky`) : Appliqué lorsqu'un test réussit et échoue au cours de plusieurs exécutions pour le même commit. Utilisé pour l'identification générale des tests instables.

- [**New Flaky**](#new-flaky-tests) (`is_new_flaky`) : Appliqué lorsqu'un test présente un comportement instable _pour la première fois_ dans la branche actuelle ou par défaut, alors qu'il n'avait pas été identifié précédemment comme un test instable. Utilisé pour identifier les problèmes de fiabilité des tests récemment introduits.

- [**Known Flaky**](#known-flaky-failed-tests) (`is_known_flaky`) : Appliqué lorsqu'un test en échec a déjà été identifié comme instable dans la branche actuelle ou par défaut. Utilisé pour indiquer que l'échec du test peut être dû à l'instabilité du test lui-même plutôt qu'aux modifications validées en cours de test.

## Tests instables dans la branche par défaut {#flaky-tests-in-the-default-branch}

Le tableau des tests instables pour la branche par défaut inclut les tests qui ont été instables dans la branche par défaut ainsi que tous les tests qui ont présenté une instabilité dans une branche de fonctionnalité ayant été fusionnée dans la branche par défaut.

Les tests instables provenant de branches de fonctionnalité fusionnées sont trouvés en vérifiant quels tests ont présenté une instabilité au cours des 5 000 commits les plus récents en utilisant l'historique des commits Git. L'historique des commits Git est collecté par les [bibliothèques Test Optimization][4] et téléversé avec les résultats des tests chaque fois que la phase de test d'un commit particulier est exécutée dans votre build CI.

Limitations
* Si vous effectuez un squash ou une réinitialisation et un push forcé des commits dans votre branche de fonctionnalité, les tests instables détectés dans cette branche ne sont pas affichés dans la branche par défaut car l'historique des commits a été modifié.
* Si un test instable est détecté puis corrigé dans la même branche de fonctionnalité, il apparaît toujours comme un test instable dans la branche par défaut, car la correction du test instable ne peut pas être détectée. Cependant, [vous pouvez supprimer manuellement ce test instable du tableau des tests instables][5].

### Métrique des tests instables {#flaky-test-metric}

Pour les branches par défaut, une métrique suit les tests instables au fil du temps. Cette métrique est générée toutes les 30 minutes et compte tous les tests instables présents dans la branche par défaut à ce moment-là.

Trouvez cette métrique sous le graphique {{< ui >}}Total Flaky Tests{{< /ui >}} dans la vue de la branche par défaut :

{{< img src="continuous_integration/flaky_test_metric.png" alt="Métrique des tests instables" style="width:100%;">}}

La métrique est également disponible dans le [dashboard CI Visibility - Tests][6].

## Nouveaux tests instables {#new-flaky-tests}

Les nouveaux tests instables sont des tests qui présentent un comportement instable et qui ne figuraient pas auparavant dans le tableau Flaky Tests pour la branche actuelle ou la branche par défaut du dépôt.

<div class="alert alert-info">Le tableau est limité aux 1 000 tests instables ayant le plus grand nombre de commits instables pour la période sélectionnée.</div>

1. Accédez à la page [Test Runs][2].
2. Dans la liste des facettes de la barre latérale gauche, développez la facette {{< ui >}}New Flaky{{< /ui >}} dans la section {{< ui >}}Test{{< /ui >}} et cochez `true`.
Toutes les exécutions de test ayant présenté un comportement instable pour la première fois selon la définition ci-dessus sont affichées.

### Ignorer les nouveaux tests instables détectés par erreur {#ignore-new-flaky-tests-detected-by-mistake}

Vous pouvez ignorer les nouveaux tests instables pour un commit particulier si vous déterminez que ces tests instables ont été détectés par erreur. Les tests réapparaissent si le commit présente à nouveau une instabilité.

Cliquez sur le numéro {{< ui >}}New Flaky{{< /ui >}} puis cliquez sur {{< ui >}}Ignore flaky tests{{< /ui >}}.

{{< img src="ci/ignore-new-flaky-tests.png" alt="Ignorer tous les nouveaux tests instables pour un commit" style="width:100%;">}}

## Tests échoués instables connus {#known-flaky-failed-tests}

Les tests échoués instables connus sont des tests qui présentent un comportement instable sur la branche actuelle ou la branche par défaut du dépôt. Pour ces tests, l'échec peut être dû à l'instabilité du test lui-même plutôt qu'aux modifications validées en cours de test.

1. Accédez à la page [Test Runs][2].
2. Dans la liste des facettes de la barre latérale gauche, développez la facette {{< ui >}}Known Flaky{{< /ui >}} dans la section {{< ui >}}Test{{< /ui >}} et cochez `true`.
Les exécutions de test ayant échoué et connues pour être instables selon la définition ci-dessus sont affichées.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/glossary/#flaky-test
[2]: https://app.datadoghq.com/ci/test-runs
[4]: /fr/tests/#use-ci-tests-data
[5]: /fr/tests/flaky_test_management/#ignore-new-flaky-tests-detected-by-mistake
[6]: https://app.datadoghq.com/dash/integration/ci_app_tests
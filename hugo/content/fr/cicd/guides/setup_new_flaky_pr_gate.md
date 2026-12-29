---
aliases:
- /fr/tests/guides/setup_new_flaky_pr_gate/
description: Découvrez comment configurer une New Flaky Test PR Gate.
further_reading:
- link: /tests
  tag: Documentation
  text: En savoir plus sur Test Optimization
- link: /tests/flaky_tests
  tag: Documentation
  text: En savoir plus sur les tests instables
- link: /tests/flaky_management
  tag: Documentation
  text: En savoir plus sur la Gestion des tests irréguliers
title: Configurez un New Flaky Test PR Gate.
---
## Présentation {#overview}

Une [New Flaky Test PR Gate][3] bloque les pull requests qui introduisent au moins un nouveau test instable. Cela permet d'éviter que des tests instables ne soient intégrés à votre branche par défaut.

Un nouveau test instable est un test qui :

- a été ajouté dans la branche de la pull request et n'a été exécuté dans aucune autre branche.
- a présenté un [comportement instable][2] pour la première fois.

<div class="alert alert-info"><a href="/tests/flaky_tests/early_flake_detection">Early Flake Detection</a> et la vérification automatique des correctifs avec <a href="/tests/flaky_management/#confirm-fixes-for-flaky-tests">Attempt To Fix</a> ne sont pris en charge qu'avec les bibliothèques natives, et non avec les <a href="/tests/setup/junit_xml/">envois de fichiers XML JUnit</a>. Si vous utilisez des envois de fichiers XML JUnit, vérifiez les correctifs manuellement et marquez le test comme {{< ui >}}Fixed{{< /ui >}} dans <a href="/tests/flaky_management">Flaky Tests Management</a>.</div>

Avant de commencer :

- Configurez [Test Optimization][1] pour votre langage.
- Pour améliorer la détection des nouveaux tests instables, activez [Early Flake Detection][4]. Consultez les [fonctionnalités prises en charge][5].

## Fonctionnement {#how-it-works}

Si Datadog détecte au moins un nouveau test instable dans la branche de fonctionnalité, la PR gate échoue.

## Configurez la PR gate {#set-up-the-pr-gate}

1. Accédez à [Create Rule][3] et sélectionnez {{< ui >}}New Flaky Tests{{< /ui >}}.

{{< img src="pr_gates/setup/flaky_tests.png" alt="Une règle PR Gate qui échoue lorsqu'une pull request introduit au moins un nouveau test instable." style="width:100%" >}}

2. Sélectionnez les dépôts où la règle doit être évaluée. Par défaut, elle s'applique à tous les dépôts de votre organisation.

3. **Facultatif** : activez [Early Flake Detection][4] pour améliorer la détection des nouveaux tests instables.

Une fois la PR gate créée, une nouvelle vérification de statut apparaît dans les pull requests des dépôts sélectionnés.

{{< img src="pr_gates/setup/pr_gate_preview.png" alt="Aperçu de la PR gate pour les nouveaux tests instables" style="width:100%" >}}

## Dans une pull request {#in-a-pull-request}

Les captures d'écran suivantes utilisent GitHub comme exemple. La vérification du statut et, le cas échéant, un commentaire apparaissent dans la pull request.

Si Datadog détecte un nouveau test instable, la vérification du statut échoue :

{{< img src="pr_gates/setup/failed_pr_gate.png" alt="Check de la pull request GitHub échouant car un nouveau test instable est détecté" style="width:100%" >}}

Si les [commentaires de PR][6] sont activés, Datadog ajoute un commentaire listant les nouveaux tests instables et leurs messages d'erreur :

{{< img src="pr_gates/setup/new_flaky_test_pr_comment.png" alt="Commentaire de pull request GitHub montrant le nouveau test instable" style="width:100%" >}}

Lorsque vous ouvrez la vérification ayant échoué, Datadog affiche les détails de la porte de validation de la PR dans l'interface utilisateur de Datadog :

{{< img src="pr_gates/setup/pr_gate_detail.png" alt="Vue détaillée de la porte de PR Datadog" style="width:100%" >}}

## Faire passer la PR gate {#make-the-pr-gate-pass}

La PR gate reste rouge jusqu'à ce que le test instable soit marqué comme {{< ui >}}Fixed{{< /ui >}} dans [Flaky Tests Management][9].

Il existe deux manières de marquer le nouveau test instable comme Fixed : 

1. **(Recommandé)** [Attempt To Fix][8] déclenché automatiquement
2. Marquer manuellement le test comme [Fixed][12]


### Attempt To Fix déclenché automatiquement {#automatically-triggered-attempt-to-fix}

Si le nouveau test instable est signalé par l'une des [bibliothèques natives prises en charge][7], la prochaine exécution du test après la détection déclenche automatiquement [Attempt To Fix][8]. La bibliothèque native relance le test pour vérifier si l'instabilité a été résolue. Le flux attendu est le suivant :

1. Un développeur envoie un nouveau test.
1. La CI s'exécute et le test est détecté comme nouvellement instable.
1. La PR gate New Flaky échoue.
1. Un développeur envoie un correctif.
1. La bibliothèque native relance le test nouvellement instable pour vérifier le correctif.
    - Si le correctif a fonctionné, la PR gate réussit.
    - Si le correctif n'a pas fonctionné, la PR gate échoue.

### Marquer manuellement le test comme Fixed {#manually-mark-the-test-as-fixed}

**Remarque** : Ceci n'est pas nécessaire si le test est signalé avec une [bibliothèque native prise en charge][7].

Si le nouveau test instable est signalé avec un [import de fichier XML JUnit][10], vous devez vérifier le correctif vous-même, puis marquer manuellement le test comme corrigé. Le flux attendu est le suivant :

1. Un développeur envoie un nouveau test.
1. La CI s'exécute et le test est détecté comme nouvellement instable.
1. La PR gate New Flaky échoue.
1. Un développeur envoie un correctif.
1. Vérifiez le correctif manuellement, par exemple en relançant la CI ou en utilisant des tentatives programmatiques.
    - Si le correctif a fonctionné, marquez manuellement le test comme Fixed. La PR gate réussit.
    - Si le correctif n'a pas fonctionné, continuez à itérer. La PR gate échoue.

#### Marquer manuellement le nouveau test instable comme Fixed {#how-to-manually-mark-the-new-flaky-test-as-fixed}

Dans l'interface utilisateur Datadog, suivez le lien depuis les détails de la PR gate :

{{< img src="pr_gates/setup/pr_gate_detail_test.png" alt="Vue détaillée de la PR gate Datadog avec un lien vers Flaky Tests Management" style="width:100%" >}}

Ce lien ouvre [Flaky Tests Management][9] dans l'interface utilisateur Datadog avec le test sélectionné :

{{< img src="pr_gates/setup/flaky_test_detail.png" alt="Vue de Flaky Tests Management dans Datadog avec le test sélectionné" style="width:70%" >}}

Changez le statut de {{< ui >}}Active{{< /ui >}} à {{< ui >}}Fixed{{< /ui >}} :

{{< img src="pr_gates/setup/fix_flaky_test.png" alt="Menu de statut de Flaky Tests Management dans Datadog affichant Fixed" style="width:70%" >}}

## Rendre la PR gate obligatoire dans GitHub {#require-the-pr-gate-in-github}

Si vous utilisez GitHub, vous pouvez définir la PR gate comme une vérification de statut obligatoire dans la protection des branches.

Par défaut, la PR gate est facultative, de sorte que les pull requests peuvent toujours être fusionnées lorsqu'un nouveau test instable est détecté :

{{< img src="pr_gates/setup/github_required_check.png" alt="Règle de protection des branches GitHub exigeant la vérification du statut de la PR gate" style="width:70%" >}}

Pour plus d'informations, consultez la documentation GitHub sur les [vérifications de statut][11].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tests/
[2]: /fr/tests/flaky_tests
[3]: https://app.datadoghq.com/ci/pr-gates/rule/create?dataSource=test_optimization
[4]: /fr/tests/flaky_tests/early_flake_detection
[5]: /fr/tests/#supported-features
[6]: /fr/source_code/pr-comments/
[7]: /fr/tests/#setup
[8]: /fr/tests/flaky_management/#confirm-fixes-for-flaky-tests
[9]: /fr/tests/flaky_management
[10]: /fr/tests/setup/junit_xml/
[11]: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/about-status-checks
[12]: /fr/tests/flaky_management/#change-a-flaky-tests-state
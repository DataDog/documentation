---
aliases:
- /fr/intelligent_test_runner/troubleshooting
- /fr/tests/test_impact_analysis/troubleshooting/
further_reading:
- link: /intelligent_test_runner
  tag: Documentation
  text: En savoir plus sur Test Impact Analysis
title: Dépannage de Test Impact Analysis
---
## Présentation {#overview}

Cette page fournit des informations pour vous aider à résoudre les problèmes liés à Test Impact Analysis. Si vous avez besoin d'aide supplémentaire, contactez le [support Datadog][1].

## Test Impact Analysis ne fonctionne pas {#test-impact-analysis-is-not-working}

[Test Impact Analysis][2] fonctionne en analysant votre historique de commits ainsi que les informations de couverture de code sur les exécutions de tests passées pour déterminer quels tests doivent être exécutés et lesquels peuvent être ignorés en toute sécurité. Pour que Test Impact Analysis fonctionne correctement, un minimum d'informations doit être disponible :

- `git` l'exécutable doit être disponible sur le host exécutant les tests.
- Votre dépôt doit contenir au moins deux commits dans son historique au cours du mois dernier.
- Vous devez avoir collecté la couverture de code des tests lors de commits précédents, ce qui se produit lors des exécutions de tests où Test Impact Analysis était activée.
- Votre clone git doit contenir l'historique des commits et de l'arborescence. Test Impact Analysis tente de désactiver le mode shallow des clones git qui ne contiennent pas d'historique (`git clone --depth=1`), mais cela peut ne pas fonctionner sur les anciennes versions de git. La désactivation automatique du mode shallow peut nécessiter une configuration supplémentaire chez certains fournisseurs CI (Harness CI, par exemple, nécessite une [configuration supplémentaire][3] pour s'assurer que votre pipeline peut exécuter des commandes git). Si votre job CI utilise des clones git shallow, vous pouvez le modifier pour utiliser des clones git partiels en utilisant la commande suivante : `git clone --filter=blob:none`.

En raison de ces restrictions, la première fois que vous activez Test Impact Analysis, aucun test ignoré n'apparaît et le temps d'exécution des tests peut être plus long que d'habitude, car la couverture de code est collectée automatiquement.

Test Impact Analysis ne prend en compte que l'historique des commits et les informations de couverture de code des tests du mois dernier. De plus, elle ne prend pas en compte les informations de couverture de code générées plus d'une semaine après la réalisation d'un commit.

### Moins de tests ignorés que prévu {#fewer-tests-skipped-than-expected}

Il existe des cas limites où Test Impact Analysis ignore moins de tests que prévu.

- Un historique Git volumineux peut réduire le nombre de tests ignorés, car Datadog analyse les 30 commits les plus récents. Ce nombre peut varier en fonction du volume de données de couverture de code à analyser.
- Un commit qui modifie plus de 5 000 fichiers n'est pas analysé pour son impact, donc les informations de couverture de ce commit sont ignorées.
- Un test ou une suite qui couvre plus de 16 000 fichiers n'est jamais ignoré.
- Une petite fraction des tests (environ 0,04 %) peut s'exécuter même lorsqu'ils auraient pu être ignorés.

Si vous utilisez Ruby, vous pouvez augmenter le nombre de tests ignorés en passant à une granularité au niveau de la suite : définissez `DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite`. Voir [Configuration de la parallélisation des tests][8] pour plus de détails.

Pour plus de détails sur ces comportements, voir [Limites d'échelle et de précision][7].

### Synchronisation d'un fork via l'interface utilisateur de GitHub {#synchronizing-a-fork-through-githubs-ui}

[Synchroniser un fork via l'interface utilisateur de GitHub][4] entraîne l'exécution de tous les tests pour le commit de synchronisation généré.

### Collecte des données de couverture dans la CI de GitHub Actions déclenchée par des événements de pull request {#collecting-coverages-on-github-actions-ci-triggered-by-pull-request-events}

Les tests exécutés dans la CI de GitHub Actions à l'aide du [déclencheur `pull_request`][5] peuvent ne pas être ignorés lors des commits ultérieurs sur la branche de la pull request. Le déclencheur introduit des changements au moyen d'un nouveau commit de fusion qui n'est pas pris en compte par Test Impact Analysis.

### Regrouper et fusionner vos commits {#squash-and-merge-your-commits}

L'utilisation de [squash and merge][6] pour intégrer des commits dans la branche de base entraîne la perte de l'historique git de la branche de fonctionnalité. Par conséquent, Test Impact Analysis peut ne pas ignorer les tests dans la branche de base qui ont été récemment ignorés dans la branche de fonctionnalité.

## Test Impact Analysis a ignoré un test à tort {#test-impact-analysis-incorrectly-skipped-a-test}

Test Impact Analysis effectue une analyse d'impact des tests basée sur la couverture de code pour déterminer quels tests sont impactés par un commit ou un ensemble de commits donné. Bien que cette stratégie fonctionne pour la majorité des tests, il existe des scénarios connus où Test Impact Analysis pourrait ignorer un test qui aurait dû être exécuté :

- Modifications des dépendances de bibliothèque.
- Modifications des options du compilateur.
- Modifications dans les services externes.
- Modifications des fichiers de données dans les tests pilotés par les données.

Si vous rédigez un commit qui inclut l'un de ces cas, vous pouvez forcer la désactivation de l'omission de tests dans Test Impact Analysis en ajoutant `ITR:NoSkip` (sans tenir compte de la casse) n'importe où dans votre message de commit Git.

### Paquets détectés à tort comme provenant de tiers {#packages-incorrectly-detected-as-third-party}

En Python, certains paquets, tels que `sumy` et `sendgrid`, installent des modules dans l'espace de noms du paquet `test.*` ou `tests.*`. Dans les versions de `dd-trace-py` antérieures à 3.16.1, cela peut entraîner la détection des tests comme des paquets tiers s'ils sont situés dans un dossier portant le même nom. Si vous utilisez l'un de ces paquets, les données de couverture des tests peuvent être incomplètes, ce qui peut conduire à ignorer un test alors qu'il aurait dû être exécuté. Datadog recommande de mettre à niveau `dd-trace-py` vers la version 3.16.1 ou ultérieure.

Pour éviter ce problème dans les anciennes versions de `dd-trace-py`, vous pouvez définir la variable d'environnement `DD_THIRD_PARTY_DETECTION_EXCLUDES` sur une liste de ces paquets tiers (par exemple, `DD_THIRD_PARTY_DETECTION_EXCLUDES=sumy,sendgrid`).

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/help/
[2]: /fr/tests/test_impact_analysis/
[3]: https://developer.harness.io/kb/continuous-integration/articles/using_git_credentials_from_codebase_connector_in_ci_pipelines_run_step/
[4]: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/syncing-a-fork#syncing-a-fork-branch-from-the-web-ui
[5]: https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows#pull_request
[6]: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges#squash-and-merge-your-commits
[7]: /fr/tests/test_impact_analysis/#scale-and-accuracy-limits
[8]: /fr/tests/test_parallelization/configuration/#environment-variables
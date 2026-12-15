---
aliases:
- /fr/tests/troubleshooting/
further_reading:
- link: /continuous_integration/tests
  tag: Documentation
  text: Apprendre à surveiller vos tests CI
title: Dépannage de Test Optimization
---
## Présentation {#overview}

Cette page fournit des informations pour vous aider à résoudre les problèmes liés à Test Optimization. Si vous avez besoin d'aide supplémentaire, contactez le [support Datadog][2].

## Les sessions RUM et les tests ne sont pas liés {#rum-sessions-and-tests-are-not-linked}

Si les sessions RUM et les résultats de test ne sont pas liés, vérifiez les causes suivantes :

1. Les sessions RUM générées par les tests pourraient être exclues par l'échantillonnage. Consultez les [Meilleures pratiques pour l'échantillonnage RUM][24].
2. La session RUM pourrait ne pas être vidée avant l'expiration de la période d'attente. Définissez la variable d'environnement `DD_CIVISIBILITY_RUM_FLUSH_WAIT_MILLIS` sur une valeur supérieure à la valeur par défaut de 500 millisecondes.

## Vos tests sont instrumentés, mais Datadog n'affiche aucune donnée {#your-tests-are-instrumented-but-datadog-isnt-showing-any-data}

1. Accédez à la page [{{< ui >}}Tests{{< /ui >}}][3] correspondant au langage que vous instrumentez et vérifiez que le framework de test que vous utilisez est pris en charge dans la section **Compatibility**.
2. Vérifiez si vous voyez des résultats de test dans la section [{{< ui >}}Test Runs{{< /ui >}}][4]. Si vous voyez des résultats à cet endroit, mais pas dans [{{< ui >}}Test Health{{< /ui >}}][5] lors de la consultation de la liste des dépôts ou d'un dépôt individuel, les informations Git sont manquantes. Consultez [Les données apparaissent dans Test Runs mais pas dans Test Health](#data-appears-in-test-runs-but-not-test-health) pour résoudre ce problème.
3. Si vous rapportez les données via le Datadog Agent, assurez-vous qu'il existe une [connectivité réseau][15] entre le host d'exécution de vos tests et le host et le port de l'Agent. Exécutez vos tests en définissant le nom de host approprié de l'Agent dans la variable d'environnement `DD_AGENT_HOST` et le port approprié dans la variable d'environnement `DD_TRACE_AGENT_PORT`. Vous pouvez activer le [mode débogage][6] dans le SDK pour vérifier la connectivité avec l'Agent.
4. Si vous rapportez les données directement à Datadog (« mode Agentless »), assurez-vous qu'il existe une [connectivité réseau][16] entre les hosts d'exécution des tests et les hosts de Datadog. Vous pouvez activer le [mode débogage][6] dans le SDK pour vérifier la connectivité avec Datadog.
5. Si vous ne voyez toujours aucun résultat, [contactez le support][2] pour obtenir de l'aide concernant le dépannage.

## Vous téléversez des rapports de test JUnit avec `datadog-ci`, mais certains tests, voire tous, sont absents {#you-are-uploading-junit-test-reports-with-datadog-ci-but-some-or-all-tests-are-missing}
Si vous téléversez des fichiers de rapport de test JUnit avec la CLI `datadog-ci` et que vous ne voyez pas les tests, il est probable que les tests soient écartés parce que le rapport est considéré comme incorrect.

Les aspects suivants rendent un rapport de test JUnit incorrect :
* Un horodatage des tests rapportés antérieur de plus de **71 heures** au moment où le rapport est téléversé.
* Un élément testsuite sans nom.

## Les données apparaissent dans Test Runs mais pas dans Test Health {#data-appears-in-test-runs-but-not-test-health}

Si vous pouvez voir les données de résultats de test dans l'onglet {{< ui >}}Test Runs{{< /ui >}}, mais pas dans {{< ui >}}Test Health{{< /ui >}} lors de la consultation de la liste des dépôts ou d'un dépôt individuel, les métadonnées Git (dépôt, commit ou branche) sont probablement manquantes. Pour confirmer que c'est le cas, ouvrez une exécution de test dans la section [{{< ui >}}Test Runs{{< /ui >}}][4], et vérifiez qu'il n'y a pas de `git.repository_url`, `git.commit.sha` ou `git.branch`. Si ces tags ne sont pas renseignés, rien ne s'affiche dans les sections consacrées aux dépôts de la page [{{< ui >}}Test Health{{< /ui >}}][5].

1. Les traceurs utilisent d'abord les variables d'environnement, le cas échéant, définies par le fournisseur CI pour collecter les informations Git. Consultez [Exécution de tests dans un conteneur][7] pour obtenir une liste des variables d'environnement que le SDK tente de lire pour chaque fournisseur CI pris en charge. Au minimum, cela renseigne les informations sur le dépôt, le hash de commit et la branche.
2. Ensuite, les traceurs récupèrent les métadonnées Git à l'aide du dossier `.git` local, s'il est présent, en exécutant des commandes `git`. Cela renseigne tous les champs de métadonnées Git, y compris le message de commit, l'auteur et les informations sur la personne ayant effectué le commit. Assurez-vous que le dossier `.git` est présent et que le binaire `git` est installé et dans `$PATH`. Ces informations sont utilisées pour renseigner les attributs non détectés lors de l'étape précédente.
3. Vous pouvez également fournir des informations Git manuellement à l'aide de variables d'environnement, qui remplacent les informations détectées par l'une des étapes précédentes.

   Les variables d'environnement prises en charge pour fournir des informations Git sont :

   `DD_GIT_REPOSITORY_URL` **(obligatoire)**
   : URL du dépôt où le code est stocké. Les URL HTTP et SSH sont toutes deux prises en charge.<br/>
   **Exemple** : `git@github.com:MyCompany/MyApp.git`, `https://github.com/MyCompany/MyApp.git`

   `DD_GIT_COMMIT_SHA` **(obligatoire)**
   : Hash de commit complet (SHA1 de 40 caractères).<br/>
   **Exemple** : `a18ebf361cc831f5535e58ec4fae04ffd98d8152`

   `DD_GIT_COMMIT_AUTHOR_EMAIL` **(obligatoire)**
   : E-mail de l'auteur du commit.<br/>
   **Exemple** : `john@example.com`

   `DD_GIT_COMMIT_AUTHOR_NAME`
   : Nom de l'auteur du commit.<br/>
   **Exemple** : `John Smith`

   `DD_GIT_COMMIT_AUTHOR_DATE`
   : Date de création du commit par son auteur au format ISO 8601.<br/>
   **Exemple** : `2021-03-12T16:00:28Z`

   `DD_GIT_COMMIT_COMMITTER_EMAIL`
   : Adresse e-mail de la personne ayant validé le commit.<br/>
   **Exemple** : `jane@example.com`

   `DD_GIT_COMMIT_COMMITTER_NAME`
   : Nom de la personne ayant validé le commit.<br/>
   **Exemple** : `Jane Smith`

   `DD_GIT_COMMIT_COMMITTER_DATE`
   : Date de validation du commit au format ISO 8601.<br/>
   **Exemple** : `2021-03-12T16:00:28Z`

   `DD_GIT_COMMIT_MESSAGE`
   : Message du commit.<br/>
   **Exemple** : `Set release number`

   `DD_GIT_BRANCH`
   : Branche Git testée. Laissez vide si vous fournissez des informations de tag à la place.<br/>
   **Exemple** : `develop`

   `DD_GIT_TAG`
   : Tag Git testé (le cas échéant). Laissez vide si vous fournissez des informations de branche à la place.<br/>
   **Exemple** : `1.0.1`

4. Si aucune variable d'environnement de fournisseur CI n'est trouvée, les résultats des tests sont envoyés sans métadonnées Git.

### Le temps total de test est vide {#the-total-test-time-is-empty}
Si vous ne voyez pas le temps total de test, il est probable que la visibilité au niveau de la collection de tests ne soit pas activée. Pour confirmer, vérifiez si votre langage prend en charge la visibilité au niveau de la collection de tests dans [Fonctionnalités prises en charge][14]. Si la visibilité au niveau de la collection de tests est prise en charge, mettez à jour votre traceur vers la dernière version.

Si vous ne voyez toujours pas la durée totale après la mise à jour de la version du SDK, contactez le [support Datadog][2] pour obtenir de l'aide.

### La durée totale des tests est différente de celle attendue {#the-total-test-time-is-different-than-expected}

#### Calcul de la durée totale {#how-total-time-is-calculated}
La durée totale est définie comme la somme des durées maximales des sessions de test.

1. La durée maximale d'une session de test regroupée par l'empreinte de la session de test est calculée.
2. Les durées maximales des sessions de test sont additionnées.

## Informations Git incohérentes {#inconsistent-git-information}

Les bibliothèques de test natives de Datadog renseignent les tags `git.*` à partir de deux sources :

- Les variables d'environnement du fournisseur de CI, telles que [`GITHUB_SHA`][19] dans GitHub Actions ou [`CI_COMMIT_SHA`][20] dans GitLab CI/CD. Ces valeurs sont définies au démarrage du job et ne sont pas mises à jour, même si le job modifie le checkout local ultérieurement.
- Le dépôt Git local, via l'exécutable `git`. Cela fournit des métadonnées que les variables du fournisseur de CI pourraient ne pas inclure, telles que le message de commit, l'auteur et les détails du committer. Ces métadonnées reflètent le commit extrait lors de l'exécution des tests.

Comme ces sources peuvent décrire des commits différents, les tags `git.*` rapportés peuvent être incohérents.

Dans GitHub Actions, les workflows [`pull_request`][21] définissent `GITHUB_SHA` sur le commit de fusion. Si le workflow extrait le commit de tête de la pull request avant d'exécuter les tests, `git.commit.sha` peut provenir du commit de fusion tandis que `git.commit.message` provient du commit de tête extrait. Dans les workflows `push`, une entrée [`actions/checkout` `ref`][22] personnalisée peut créer la même incohérence.

Dans les jobs GitLab CI/CD, [`GIT_CHECKOUT: "false"`][23] et un checkout manuel peuvent amener les métadonnées fournies par la CI à décrire le commit du pipeline tandis que les métadonnées Git locales décrivent le commit extrait manuellement. Des commandes telles que `git checkout`, `git switch`, `git reset --hard`, `git merge`, `git rebase` ou `git commit` avant l'exécution des tests peuvent également créer cette incohérence.

Le workflow GitHub Actions suivant peut rapporter des métadonnées Git incohérentes :

```yaml
name: test
on:
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          # GITHUB_SHA still points to the pull request merge commit.
          # The local checkout points to the pull request head commit.
          ref: ${{ github.event.pull_request.head.sha }}
      - run: npm test
        # git.commit.sha can come from GITHUB_SHA.
        # git.commit.message can come from the local Git checkout.
```

Le job GitLab CI/CD suivant peut créer une incohérence similaire :

```yaml
test:
  variables:
    # CI_COMMIT_SHA still points to the commit that created the pipeline.
    # The runner does not update the working tree automatically.
    GIT_CHECKOUT: "false"
  script:
    - git fetch origin "$CUSTOM_REF"
    # The local checkout points to CUSTOM_REF before tests run.
    - git checkout "$CUSTOM_REF"
    - npm test
    # git.commit.sha can come from CI_COMMIT_SHA.
    # Other git.* tags can come from the local Git checkout.
```

Pour rapporter des métadonnées cohérentes, définissez explicitement les [`DD_GIT_*` variables d'environnement](#data-appears-in-test-runs-but-not-test-health) pertinentes avant d'exécuter les tests. Ces variables ont priorité sur les variables du fournisseur CI et les métadonnées Git locales. Définissez-les sur les métadonnées de commit que vous souhaitez que Datadog rapporte, comme le commit qui a déclenché le job ou un commit personnalisé extrait pendant le job.

## Le nombre de tests par statut n'est pas celui attendu {#the-test-status-numbers-are-not-what-is-expected}

Le nombre de tests par statut est calculé à partir des tests uniques collectés. L'unicité d'un test est définie non seulement par sa suite et son nom, mais aussi par ses paramètres de test et ses configurations de test.

### Les nombres sont inférieurs aux attentes {#the-numbers-are-lower-than-expected}

Si les nombres sont inférieurs aux attentes, il est probable que la bibliothèque ou l'outil que vous utilisez pour collecter les données de test ne puisse pas collecter les paramètres de test et/ou certaines configurations de test.

1. Si vous importez des fichiers de rapport de test JUnit :
    1. Si vous exécutez les mêmes tests dans différentes configurations d'environnement, [assurez-vous de définir ces tags de configuration lors de l'importation][10].
    2. Si vous exécutez des tests paramétrés, il est très probable que le rapport JUnit ne contienne pas cette information. [Essayez d'utiliser une bibliothèque native pour rapporter les données de test][3].
2. Si vous ne voyez toujours pas les résultats attendus, [contactez le support Datadog][2] pour obtenir de l'aide au dépannage.

### Les nombres de tests réussis/échoués/ignorés sont différents de ce qui était attendu {#the-passedfailedskipped-numbers-are-different-than-expected}

Si le même test est collecté plusieurs fois pour le même commit mais avec un statut différent, le résultat agrégé suit l'algorithme du tableau ci-dessous :

| **Statut du test - Premier essai** | **Statut du test - Nouvel essai n° 1** | **Résultat** |
|-----------------------------|----------------------------|------------|
| `Passed`                    | `Passed`                   | `Passed`   |
| `Passed`                    | `Failed`                   | `Passed`   |
| `Passed`                    | `Skipped`                  | `Passed`   |
| `Failed`                    | `Passed`                   | `Passed`   |
| `Failed`                    | `Failed`                   | `Failed`   |
| `Failed`                    | `Skipped`                  | `Failed`   |
| `Skipped`                   | `Passed`                   | `Passed`   |
| `Skipped`                   | `Failed`                   | `Failed`   |
| `Skipped`                   | `Skipped`                  | `Skipped`  |

## La branche par défaut n'est pas correcte {#the-default-branch-is-not-correct}

### Impact sur le produit {#how-it-impacts-the-product}

La branche par défaut est utilisée pour alimenter certaines fonctionnalités des produits, à savoir :

- Liste des branches par défaut sur la page Tests : Cette liste affiche uniquement les branches par défaut. La définition d'une mauvaise branche par défaut peut entraîner des données manquantes ou incorrectes dans la liste des branches par défaut.

- New flaky tests : tests qui ne sont pas actuellement classés comme instables dans la branche par défaut. Si la branche par défaut n'est pas correctement définie, cela pourrait conduire à un nombre erroné de nouveaux tests instables détectés.

- Liste Pipelines : la liste Pipelines affiche uniquement les branches par défaut. La définition d'une mauvaise branche par défaut peut entraîner des données manquantes ou incorrectes dans la liste Pipelines.

### Corriger la branche par défaut {#how-to-fix-the-default-branch}

Si vous disposez d'un accès administrateur, vous pouvez la mettre à jour depuis [{{< ui >}}Repository Settings Page{{< /ui >}}][11].

## L'historique d'exécution n'est pas disponible pour un cas de test spécifique {#execution-history-is-not-available-for-a-specific-test-case}

Les autres symptômes du même problème sont les suivants :
- Un cas de test n'est pas classé comme instable même s'il présente une instabilité.
- Un cas de test ne peut pas être ignoré par [Test Impact Analysis][12].

Il est probable que la [configuration du cas de test][13] soit instable car un ou plusieurs paramètres de test sont non déterministes (par exemple, ils incluent la date actuelle ou un nombre aléatoire).

La meilleure façon d'y remédier est de s'assurer que les paramètres du test sont les mêmes d'un cycle à l'autre.

## Les onglets Session history, performance et code coverage n'affichent qu'une seule exécution {#session-history-performance-or-code-coverage-tab-only-show-a-single-execution}

Ceci est probablement causé par une empreinte de session de test instable. Il existe un ensemble de paramètres que Datadog vérifie pour établir une correspondance entre les sessions de test. La commande de test utilisée pour exécuter les tests en fait partie. Si la commande de test contient une chaîne qui change à chaque exécution, comme un dossier temporaire, Datadog considère que les sessions ne sont pas liées entre elles. Par exemple :

- `yarn test --temp-dir=/var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`
- `mvn test --temp-dir=/var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`
- `bundle exec rspec --temp-dir=/var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`
- `dotnet test --results-directory /var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`

Ceci peut être résolu en utilisant la variable d'environnement `DD_TEST_SESSION_NAME`. Utilisez `DD_TEST_SESSION_NAME` pour identifier un groupe de tests. Voici quelques exemples de valeurs pour ce tag :

- `unit-tests`
- `integration-tests`
- `smoke-tests`
- `flaky-tests`
- `ui-tests`
- `backend-tests`

## Test Impact Analysis ne montre aucun gain de temps {#test-impact-analysis-does-not-show-any-time-saved}

Ceci est également causé par une empreinte de session de test instable. Consultez la section [Les onglets Session history, performance et code coverage n'affichent qu'une seule exécution](#session-history-performance-or-code-coverage-tab-only-show-a-single-execution) pour plus d'informations.

## Les tags de gestion des tests instables sont manquants ou présentent un ordre inattendu dans les événements de test {#flaky-test-management-tags-are-missing-or-have-an-unexpected-order-in-test-events}

Lorsqu'on réessaie plusieurs fois un test instable sur une courte période (moins d'une seconde), les événements d'exécution de test peuvent contenir des tags `@test.is_flaky`, `@test.is_known_flaky` ou `@test.is_new_flaky` inattendus. Il s'agit d'une limitation connue qui survient en raison d'une condition de concurrence dans le système de détection des tests instables. Dans certains cas, les événements d'exécution de test peuvent être traités dans le désordre, ce qui empêche les tags de suivre l'ordre logique des événements.

## La surcharge liée à la durée de test de Vitest est élevée {#vitest-test-duration-overhead-is-high}

Par défaut, l'option [`isolate`][17] de Vitest est `true`, donc chaque fichier de test s'exécute dans son propre fork ou thread. Vitest est axé sur l'ESM et s'appuie sur [import-in-the-middle][18] pour l'instrumentation, ce qui entraîne un coût de configuration à chaque démarrage d'une suite. Avec l'isolation, ce coût de configuration est répété pour chaque fichier. L'effet est plus marqué lorsque vous disposez de nombreuses petites suites rapides, car le temps de configuration peut dominer le temps d'exécution global.

Pour réduire la surcharge, définissez `isolate: false` dans votre fichier de configuration Vitest, ou passez `--no-isolate` à la commande de test.

Pour maintenir l'isolation de Vitest activée avec une surcharge de démarrage de worker plus faible, définissez `DD_EXPERIMENTAL_TEST_OPT_VITEST_NO_WORKER_INIT=true`. Cette option est disponible dans `dd-trace` v5 (à partir de `5.111.0`) et v6 (à partir de `6.0.0`). Elle s'applique aux exécutions isolées du pool de workers Vitest avec Vitest `3.2.6` et versions ultérieures, et revient à une instrumentation de worker normale pour les configurations non prises en charge.

Comme ce mode n'initialise pas `dd-trace` dans les workers Vitest, les fonctionnalités suivantes ne sont pas prises en charge :

- Tags de test personnalisés
- Spans personnalisés :
- Corrélation de logs à partir du code de test :
- Rejeu de test échoué

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.jenkins.io/doc/book/system-administration/viewing-logs/
[2]: /fr/help/
[3]: /fr/continuous_integration/tests/
[4]: https://app.datadoghq.com/ci/test/runs
[5]: https://app.datadoghq.com/ci/test/health
[6]: /fr/tracing/troubleshooting/tracer_debug_logs
[7]: /fr/continuous_integration/tests/containers/
[8]: https://github.com/travisjeffery/timecop
[9]: https://github.com/spulec/freezegun
[10]: /fr/continuous_integration/tests/junit_upload/?tabs=linux#collecting-environment-configuration-metadata
[11]: https://app.datadoghq.com/source-code/repositories
[12]: /fr/tests/test_impact_analysis/
[13]: /fr/tests/#parameterized-test-configurations
[14]: /fr/tests/#supported-features
[15]: /fr/agent/configuration/network/
[16]: /fr/tests/network/
[17]: https://vitest.dev/config/isolate
[18]: https://github.com/nodejs/import-in-the-middle
[19]: https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
[20]: https://docs.gitlab.com/ci/variables/predefined_variables/
[21]: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request
[22]: https://github.com/actions/checkout#usage
[23]: https://docs.gitlab.com/ci/runners/configure_runners/#git-checkout
[24]: /fr/real_user_monitoring/guide/best-practices-for-rum-sampling/
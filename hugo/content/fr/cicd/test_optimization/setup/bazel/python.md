---
aliases:
- /fr/tests/setup/bazel/python/
code_lang: python
code_lang_weight: 30
description: Configurez Test Optimization pour les cibles de test Python dans Bazel.
further_reading:
- link: /tests/setup/bazel/
  tag: Documentation
  text: Configurer Test Optimization avec Bazel
- link: /tests/explorer/
  tag: Documentation
  text: Explorer les résultats de test et la performance
- link: /tests/troubleshooting/
  tag: Documentation
  text: Dépannage Test Optimization
title: Règles Bazel pour les tests Python
type: multi-code-lang
---
Datadog fournit des règles Bazel officielles pour utiliser Test Optimization avec les tests Python. Utilisez `dd_topt_py_test` pour configurer les cibles `pytest` afin de lire les métadonnées synchronisées de Test Optimization et d'écrire des charges utiles pendant l'exécution des tests Bazel.

## Compatibilité {#compatibility}

Frameworks de test pris en charge :

- `pytest`

Utilisez les versions minimales suivantes :

| Composant | Version |
|---|---|
| `datadog-rules-test-optimization` | `>=1.2.0` |
| `datadog-rules-test-optimization-python` | `>=1.2.0` |
| Exemple d'environnement d'exécution Python | `>=3.12` |

Le dépôt qui utilise la règle Bazel gère les chaînes d'outils Python, `pytest`, `ddtrace` et les fichiers de verrouillage.

## Prérequis {#prerequisites}

Avant de configurer Test Optimization pour les tests Python dans Bazel :

- Configurez une clé d'API Datadog dans votre gestionnaire de secrets CI.
- Définissez `DD_SITE` sur votre site Datadog, tel que `datadoghq.com`.
- Utilisez un espace de travail Bazel capable de résoudre le module `datadog-rules-test-optimization`.
- Ajoutez `pytest` et `ddtrace` au dépôt de dépendances Python utilisé par la cible de test.

## Ajoutez les modules {#add-modules}

Ajoutez le module principal et le module compagnon Python à `MODULE.bazel` :

```starlark
bazel_dep(name = "datadog-rules-test-optimization", version = "1.2.0")
git_override(
    module_name = "datadog-rules-test-optimization",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
)

bazel_dep(name = "datadog-rules-test-optimization-python", version = "1.2.0")
git_override(
    module_name = "datadog-rules-test-optimization-python",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
    strip_prefix = "modules/python",
)
```

Utilisez le même SHA de commit pour le module principal et le module compagnon Python.

## Utilisez le mode `WORKSPACE` {#use-workspace-mode}

Si Bzlmod est désactivé, déclarez le dépôt principal dans `WORKSPACE`. Utilisez ensuite l'assistant Python public pour déclarer le dépôt compagnon Python :

```starlark
load("@bazel_tools//tools/build_defs/repo:git.bzl", "git_repository")

git_repository(
    name = "datadog-rules-test-optimization",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
)

load(
    "@datadog-rules-test-optimization//tools/python:workspace_repositories.bzl",
    "datadog_python_test_optimization_workspace_repositories",
)

datadog_python_test_optimization_workspace_repositories(
    rto_commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
    rules_python_repo_name = "rules_python",
)
```

Le dépôt consommateur possède les chaînes d'outils Python, `pip_parse` ou `pip.parse`, `pytest`, `ddtrace` et les fichiers de verrouillage.

## Configurer les métadonnées de Test Optimization {#configure-test-optimization-metadata}

Configurez un dépôt de synchronisation dans `MODULE.bazel` :

```starlark
topt = use_extension(
    "@datadog-rules-test-optimization//tools/core:test_optimization_sync.bzl",
    "test_optimization_sync_extension",
)

topt.test_optimization_sync(
    name = "test_optimization_data",
    service = "<SERVICE_NAME>",
    runtime_name = "python",
    runtime_version = "3.12",
)

use_repo(topt, "test_optimization_data")
```

## Ajouter des cibles doctor et uploader {#add-doctor-and-uploader-targets}

Ajoutez une paire de cibles doctor et uploader. Dans les grands dépôts, placez ces cibles dans un paquet léger tel que `//tools/test_optimization`.

```starlark
load("@datadog-rules-test-optimization//tools/core:test_optimization_targets.bzl", "dd_test_optimization_targets")

dd_test_optimization_targets(
    name = "test_optimization",
    sync_repo_name = "test_optimization_data",
    expected_targets = [
        "//python/pkg:pkg_py_test",
    ],
)
```

Cette macro crée :

- `//tools/test_optimization:dd_test_optimization_doctor`
- `//tools/test_optimization:dd_upload_payloads`

## Configurer les cibles de test Python {#configure-python-test-targets}

Utilisez `dd_topt_py_test` dans les fichiers de paquet `BUILD.bazel` :

```starlark
load("@python_deps//:requirements.bzl", "requirement")
load("@datadog-rules-test-optimization-python//:topt_py_test.bzl", "dd_topt_py_test")
load("@test_optimization_data//:export.bzl", "topt_data")

py_library(
    name = "pkg_lib",
    srcs = ["main.py"],
)

dd_topt_py_test(
    name = "pkg_py_test",
    srcs = glob(["test_*.py"]),
    imports = ["example/python/pkg"],
    deps = [
        ":pkg_lib",
        requirement("ddtrace"),
        requirement("pytest"),
    ],
    topt_data = topt_data,
)
```

Par défaut, `dd_topt_py_test` utilise `runner_mode = "managed_pytest"`. Dans ce mode, la macro exécute le point d'entrée pytest fourni. Elle définit `PYTEST_ADDOPTS=--ddtrace` lorsque vous ne l'avez pas déjà configuré, et transmet le chemin des métadonnées de Test Optimization au processus de test.

## Utiliser un wrapper pytest propre au dépôt {#use-a-repository-owned-pytest-wrapper}

Utilisez `runner_mode = "consumer_runner"` lorsque votre dépôt possède déjà un wrapper de test Python :

```starlark
load("@python_deps//:requirements.bzl", "requirement")
load("@datadog-rules-test-optimization-python//:topt_py_test.bzl", "dd_topt_py_test")
load("@test_optimization_data//:export.bzl", "topt_data")
load("//tools/build:py_test.bzl", "repo_py_test")

dd_topt_py_test(
    name = "pkg_py_test",
    py_test_rule = repo_py_test,
    runner_mode = "consumer_runner",
    module_identifier = "example.python.pkg",
    srcs = glob(["test_*.py"]),
    deps = [
        requirement("ddtrace"),
        requirement("pytest"),
    ],
    topt_data = topt_data,
)
```

En mode `consumer_runner`, le wrapper propre au dépôt doit exécuter pytest et conserver l'environnement transmis par `dd_topt_py_test`. Si votre wrapper définit `PYTEST_ADDOPTS`, incluez `--ddtrace` sauf si vous désactivez intentionnellement le plugin avec `--no-ddtrace`.

## Exécuter et valider les tests {#run-and-validate-tests}

Ajoutez la configuration Bazel requise :

```text
common:test-optimization --repo_env=DD_API_KEY
common:test-optimization --repo_env=DD_SITE
common:test-optimization --repo_env=DD_GIT_REPOSITORY_URL
common:test-optimization --repo_env=DD_GIT_BRANCH
common:test-optimization --repo_env=DD_GIT_TAG
common:test-optimization --repo_env=DD_GIT_COMMIT_SHA
common:test-optimization --repo_env=DD_PR_NUMBER
test:test-optimization --remote_download_outputs=all
```

Exécutez les tests, validez les charges utiles locales, validez l'enrichissement et téléversez les données :

```bash
bazel test --config=test-optimization //python/pkg:pkg_py_test
bazel run --config=test-optimization //tools/test_optimization:dd_test_optimization_doctor
bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads -- --dry-run --validate-enrichment
DD_API_KEY=<DATADOG_API_KEY> DD_SITE=<DATADOG_SITE> bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads
```

Ne transmettez pas d'identifiants de téléversement, de points de terminaison de téléversement ou de valeurs `DD_GIT_*` via `--test_env`.

## Configuration multi-service {#multi-service-setup}

Utilisez l'extension multi-sync lorsqu'un espace de travail Bazel transmet les résultats des tests Python pour plusieurs services Datadog :

```starlark
topt = use_extension(
    "@datadog-rules-test-optimization//tools/core:test_optimization_multi_sync.bzl",
    "test_optimization_multi_sync_extension",
)

topt.test_optimization_multi_sync(
    name = "test_optimization_data",
    services = ["py-service-a", "py-service-b"],
    runtime_name = "python",
    runtime_version = "3.12",
)

use_repo(
    topt,
    "test_optimization_data",
    "test_optimization_data_py_service_a",
    "test_optimization_data_py_service_b",
)
```

Dans les cibles de test, transmettez `topt_data_by_service` et sélectionnez le service :

```starlark
load("@test_optimization_data//:export.bzl", "topt_data_by_service")

dd_topt_py_test(
    name = "pkg_py_test",
    srcs = glob(["test_*.py"]),
    imports = ["example/python/pkg"],
    deps = [
        requirement("ddtrace"),
        requirement("pytest"),
    ],
    topt_data = topt_data_by_service,
    topt_service = "py_service_a",
)
```

## Limitations connues {#known-limitations}

- [Test Impact Analysis][1] pour Bazel n'est pas pris en charge.
- La [configuration de couverture][2] automatique pour Bazel n'est pas prise en charge.
- `dd_topt_py_test` prend en charge `pytest`.
- En mode `consumer_runner`, le wrapper propre au dépôt doit exécuter pytest avec le plugin ddtrace activé.

## Dépannage {#troubleshooting}

### La cible réussit mais aucun test n'apparaît dans Datadog {#the-target-passes-but-no-tests-appear-in-datadog}

Cela peut se produire lorsqu'un wrapper personnalisé n'exécute pas pytest avec le plugin ddtrace. Cela peut également se produire lorsque le wrapper ne conserve pas l'environnement de `dd_topt_py_test`, ou utilise une cible `py_test` brute au lieu de la macro Datadog.

Pour résoudre ce problème :

1. Confirmez que la cible utilise `dd_topt_py_test`.
1. Si vous utilisez `consumer_runner`, confirmez que le wrapper exécute pytest avec `--ddtrace`.
1. Exécutez la cible doctor avant le téléversement.
1. Lancez la validation de l'enrichissement en mode simulation de la cible uploader avant le téléversement réel.

### La cible doctor signale des charges utiles manquantes {#the-doctor-reports-missing-payloads}

Cela peut se produire lorsque la cible instrumentée n'a pas été exécutée, que les sorties de test n'ont pas été téléchargées localement ou que les charges utiles n'ont pas été écrites sous `TEST_UNDECLARED_OUTPUTS_DIR`.

Pour résoudre ce problème :

1. Exécutez la cible `dd_topt_py_test` exacte avant d'exécuter doctor.
1. Pour l'exécution à distance, ajoutez `test:test-optimization --remote_download_outputs=all` à `.bazelrc`.
1. Confirmez que la cible dépend à la fois de `pytest` et de `ddtrace`.

### `consumer_runner` échoue pendant l'analyse {#consumer-runner-fails-during-analysis}

Cela peut se produire lorsque `runner_mode = "consumer_runner"` utilise la règle de base `py_test` sans exécuteur pytest propre au dépôt.

Pour résoudre ce problème, transmettez le wrapper de test Python de votre dépôt avec `py_test_rule`, transmettez un `main` explicite qui exécute pytest avec le plugin ddtrace, ou utilisez `runner_mode = "managed_pytest"`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tests/test_impact_analysis/
[2]: /fr/code_coverage/configuration/
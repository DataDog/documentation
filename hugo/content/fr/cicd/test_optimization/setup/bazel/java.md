---
aliases:
- /fr/tests/setup/bazel/java/
code_lang: java
code_lang_weight: 10
description: Configurez Test Optimization pour les cibles de test Java dans Bazel.
further_reading:
- link: /tests/setup/bazel/
  tag: Documentation
  text: Configurez Test Optimization avec Bazel
- link: /tests/explorer/
  tag: Documentation
  text: Explorer les résultats de test et la performance
- link: /tests/troubleshooting/
  tag: Documentation
  text: Dépannage Test Optimization
title: Règles Bazel pour les tests Java
type: multi-code-lang
---
Datadog fournit des règles Bazel officielles pour Test Optimization appliqué aux tests Java. Utilisez `dd_topt_java_test` pour configurer les cibles de test Java afin qu'elles s'exécutent avec le traceur Java Datadog et écrivent des charges utiles Test Optimization pendant l'exécution des tests Bazel.

## Compatibilité {#compatibility}

Utilisez les versions minimales suivantes :

| Composant | Version |
|---|---|
| `datadog-rules-test-optimization` | `>=1.2.0` |
| `datadog-rules-test-optimization-java` | `>=1.2.0` |
| Exemple de runtime Java | `>=17` |
| `dd-java-agent` exemple | `>=1.60.0` |

La règle Bazel de Datadog est la méthode officielle pour configurer Test Optimization pour les tests Java exécutés avec Bazel.

## Prérequis {#prerequisites}

Avant de configurer Test Optimization pour les tests Java dans Bazel :

- Configurez une clé d'API Datadog dans votre coffre de secrets CI.
- Définissez `DD_SITE` sur votre site Datadog, tel que `datadoghq.com`.
- Utilisez un espace de travail Bazel capable de résoudre le module `datadog-rules-test-optimization`.
- Rendez le JAR `dd-java-agent` disponible pour Bazel.

## Ajoutez les modules {#add-modules}

Ajoutez le module principal et le module compagnon Java à `MODULE.bazel` :

```starlark
bazel_dep(name = "datadog-rules-test-optimization", version = "1.2.0")
git_override(
    module_name = "datadog-rules-test-optimization",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
)

bazel_dep(name = "datadog-rules-test-optimization-java", version = "1.2.0")
git_override(
    module_name = "datadog-rules-test-optimization-java",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
    strip_prefix = "modules/java",
)
```

Utilisez le même SHA de commit pour le module principal et le module Java compagnon.

## Utiliser le mode `WORKSPACE` {#use-workspace-mode}

Si Bzlmod est désactivé, déclarez le dépôt principal dans `WORKSPACE`. Utilisez ensuite l'assistant Java public pour déclarer le dépôt Java compagnon :

```starlark
load("@bazel_tools//tools/build_defs/repo:git.bzl", "git_repository")

git_repository(
    name = "datadog-rules-test-optimization",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
)

load(
    "@datadog-rules-test-optimization//tools/java:workspace_repositories.bzl",
    "datadog_java_test_optimization_workspace_repositories",
)

datadog_java_test_optimization_workspace_repositories(
    rto_commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
    rules_java_repo_name = "rules_java",
)
```

Le dépôt consommateur possède les règles Java, les chaînes d'outils Java, les dépendances du framework de test et l'artefact `dd-java-agent`.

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
    runtime_name = "java",
    runtime_version = "17",
)

use_repo(topt, "test_optimization_data")
```

Déclarez le JAR `dd-java-agent` comme dépendance de fichier Bazel. La macro `dd_topt_java_test` nécessite une étiquette `agent_jar` :

```starlark
http_file = use_repo_rule("@bazel_tools//tools/build_defs/repo:http.bzl", "http_file")

http_file(
    name = "dd_java_agent",
    downloaded_file_path = "dd-java-agent.jar",
    urls = ["https://repo1.maven.org/maven2/com/datadoghq/dd-java-agent/1.60.0/dd-java-agent-1.60.0.jar"],
)
```

## Ajouter des cibles doctor et uploader {#add-doctor-and-uploader-targets}

Ajoutez une paire doctor et uploader. Dans les grands dépôts, placez ces cibles dans un paquet léger tel que `//tools/test_optimization`.

```starlark
load("@datadog-rules-test-optimization//tools/core:test_optimization_targets.bzl", "dd_test_optimization_targets")

dd_test_optimization_targets(
    name = "test_optimization",
    sync_repo_name = "test_optimization_data",
    expected_targets = [
        "//java/pkg:pkg_java_test",
    ],
)
```

Cette macro crée :

- `//tools/test_optimization:dd_test_optimization_doctor`
- `//tools/test_optimization:dd_upload_payloads`

## Configurer les cibles de test Java {#configure-java-test-targets}

Utilisez `dd_topt_java_test` dans les fichiers du paquet `BUILD.bazel` :

```starlark
load("@datadog-rules-test-optimization-java//:topt_java_test.bzl", "dd_topt_java_test")
load("@test_optimization_data//:export.bzl", "topt_data")

java_library(
    name = "pkg_lib",
    srcs = ["Hello.java"],
)

dd_topt_java_test(
    name = "pkg_java_test",
    srcs = ["HelloTest.java"],
    deps = [":pkg_lib"],
    test_class = "com.example.pkg.HelloTest",
    stage_sources = True,
    topt_data = topt_data,
    agent_jar = "@dd_java_agent//file",
)
```

La macro injecte le traceur Java Datadog avec `-javaagent` et ajoute le JAR de l'agent aux données d'exécution des tests. Elle active également Test Optimization pour le processus de test Java et configure l'écriture des charges utiles sous forme de fichiers JSON sous `TEST_UNDECLARED_OUTPUTS_DIR`.

### Paramètres optionnels {#optional-parameters}

`dd_topt_java_test` accepte les paramètres optionnels suivants :

| Paramètre | Par défaut | Description |
|---|---|---|
| `stage_sources` | `false` | Lorsque `true`, place les `srcs` directs de la cible dans les fichiers d'exécution des tests afin que le traceur Java puisse renseigner les tags `test.source.file`, `test.source.start` et `test.source.end`. Sans cela, les tests réussissent toujours et téléversent des charges utiles, mais les métadonnées de localisation de la source sont absentes. |
| `java_test_rule` | `java_test` | Remplace la règle `java_test` sous-jacente. Définissez ceci uniquement lorsque vous encapsulez une macro de test personnalisée. Voir [Utiliser un wrapper Java propre au dépôt](#use-a-repository-owned-java-wrapper). |

## Utiliser un wrapper Java propre au dépôt {#use-a-repository-owned-java-wrapper}

Si votre dépôt possède déjà un wrapper de test Java, transmettez-le avec `java_test_rule` :

```starlark
load("@datadog-rules-test-optimization-java//:topt_java_test.bzl", "dd_topt_java_test")
load("@test_optimization_data//:export.bzl", "topt_data")
load("//tools/build:java_test.bzl", "repo_java_test")

dd_topt_java_test(
    name = "pkg_java_test",
    srcs = ["HelloTest.java"],
    deps = [":pkg_lib"],
    test_class = "com.example.pkg.HelloTest",
    java_test_rule = repo_java_test,
    stage_sources = True,
    topt_data = topt_data,
    agent_jar = "@dd_java_agent//file",
)
```

Le wrapper du dépôt doit préserver les valeurs `env`, `jvm_flags`, `data`, `tags` et visibility transmises par `dd_topt_java_test`, et il doit exécuter un véritable processus de test Java. Conservez les indicateurs de fonctionnalité, la planification, la politique de test instable et la sélection de framework spécifiques au dépôt dans la couche wrapper.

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

Exécutez les tests, validez les charges utiles locales, validez l'enrichissement et téléversez :

```bash
bazel test --config=test-optimization //java/pkg:pkg_java_test
bazel run --config=test-optimization //tools/test_optimization:dd_test_optimization_doctor
bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads -- --dry-run --validate-enrichment
DD_API_KEY=<DATADOG_API_KEY> DD_SITE=<DATADOG_SITE> bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads
```

Ne transmettez pas d'identifiants de téléversement, de points de terminaison de téléversement ou de valeurs `DD_GIT_*` via `--test_env`.

## Configuration multi-service {#multi-service-setup}

Utilisez l'extension multi-sync lorsqu'un espace de travail Bazel signale des tests Java pour plus d'un service Datadog :

```starlark
topt = use_extension(
    "@datadog-rules-test-optimization//tools/core:test_optimization_multi_sync.bzl",
    "test_optimization_multi_sync_extension",
)

topt.test_optimization_multi_sync(
    name = "test_optimization_data",
    services = ["java-service-a", "java-service-b"],
    runtime_name = "java",
    runtime_version = "17",
)

use_repo(
    topt,
    "test_optimization_data",
    "test_optimization_data_java_service_a",
    "test_optimization_data_java_service_b",
)
```

Dans les cibles de test, transmettez `topt_data_by_service` et sélectionnez le service :

```starlark
load("@test_optimization_data//:export.bzl", "topt_data_by_service")

dd_topt_java_test(
    name = "pkg_java_test",
    srcs = ["HelloTest.java"],
    test_class = "com.example.pkg.HelloTest",
    stage_sources = True,
    topt_data = topt_data_by_service,
    topt_service = "java_service_a",
    agent_jar = "@dd_java_agent//file",
)
```

## Limitations connues {#known-limitations}

- [Test Impact Analysis][1] pour Bazel n'est pas pris en charge.
- `dd_topt_java_test` nécessite une étiquette `agent_jar`.
- La [configuration de couverture][2] automatique pour Bazel n'est pas prise en charge.

## Dépannage {#troubleshooting}

### La cible de test échoue car `agent_jar` ne contient pas {#the-test-target-fails-because-agent-jar-is-missing}

Cela peut se produire lorsque `dd_topt_java_test` ne reçoit pas d'étiquette pointant vers le JAR du traceur Java Datadog.

Pour résoudre ce problème, déclarez le JAR avec `http_file`, `maven_install` ou un filegroup appartenant au dépôt, et transmettez l'étiquette à `agent_jar`.

### Les tests s'exécutent mais Datadog n'affiche pas les résultats {#tests-run-but-datadog-does-not-show-results}

Cela peut se produire lorsque la cible de test utilise la règle brute `java_test`. Cela peut également se produire lorsque les fichiers de charge utile n'ont pas été téléchargés localement ou lorsque l'outil d'envoi n'a pas reçu les données de contexte synchronisées.

Pour résoudre ce problème :

1. Confirmez que la cible utilise `dd_topt_java_test`.
1. Pour l'exécution à distance, ajoutez `test:test-optimization --remote_download_outputs=all` à `.bazelrc`.
1. Exécutez la cible doctor avant l'envoi.
1. Exécutez la validation de l'enrichissement en mode simulation de l'outil d'envoi avant l'envoi réel.

### Le doctor signale des métadonnées Git manquantes {#the-doctor-reports-missing-git-metadata}

Cela peut se produire lorsque les métadonnées de l'URL du dépôt, du SHA de commit, de la branche ou du tag ne sont pas disponibles lors de la synchronisation des métadonnées.

Pour résoudre ce problème, transmettez les métadonnées Git via `--repo_env`, et non `--test_env`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tests/test_impact_analysis/
[2]: /fr/code_coverage/configuration/
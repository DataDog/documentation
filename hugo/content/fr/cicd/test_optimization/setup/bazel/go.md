---
aliases:
- /fr/tests/setup/bazel/go/
code_lang: go
code_lang_weight: 60
description: Configurez Test Optimization pour les cibles de test Go dans Bazel.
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
title: Règles Bazel pour les tests Go
type: multi-code-lang
---
Datadog fournit des règles Bazel officielles pour Test Optimization des tests Go. Les règles construisent chaque test instrumenté avec un SDK Go que [`ddtest instrument`][3] prépare. Votre module Go ne nécessite aucune dépendance Datadog dans `go.mod`, et l'instrumentation ne nécessite aucune installation de Go sur le host. Le bootstrap guidé écrit un wrapper `dd_go_test` local qui appelle la macro `dd_topt_go_test` de Datadog avec les paramètres par défaut recommandés pour Test Optimization. Utilisez `dd_go_test` dans les fichiers de package `BUILD.bazel` après avoir exécuté le bootstrap. Utilisez `dd_topt_go_test` directement lorsque vous maintenez votre propre wrapper.

## Compatibilité {#compatibility}

Frameworks de test pris en charge :

- `testing` package
Suites - [Testify][4]

Utilisez les versions minimales suivantes :

| Composant | Version |
|---|---|
| `datadog-rules-test-optimization` | `>=2.0.0` |
| `datadog-rules-test-optimization-go` | `>=2.0.0` |
| `rules_go` | `>=0.59.0` |
| Go | `>=1.25.0` |
| `github.com/DataDog/dd-trace-go/v2`, si votre projet en dépend | `>=2.10.0` |

Les règles épinglent la version `ddtest` qu'elles utilisent, vous n'avez donc pas besoin d'installer `ddtest`.

## Prérequis {#prerequisites}

Avant de configurer Test Optimization pour les tests Go dans Bazel :

- Configurez une clé d'API Datadog dans votre magasin de secrets CI.
- Définissez `DD_SITE` sur votre site Datadog, tel que `datadoghq.com`.
- Utilisez un espace de travail Bazel capable de résoudre le module `datadog-rules-test-optimization`.
- Utilisez des modules Go pour le paquet Go en cours de test.

## Ajoutez les modules {#add-modules}

Ajoutez le module principal, le module compagnon Go et `rules_go` à `MODULE.bazel` :

```starlark
bazel_dep(name = "datadog-rules-test-optimization", version = "2.0.0")
archive_override(
    module_name = "datadog-rules-test-optimization",
    urls = ["https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz"],
    sha256 = "2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f",
    strip_prefix = "rules_test_optimization-2.0.0",
)

bazel_dep(name = "datadog-rules-test-optimization-go", version = "2.0.0")
archive_override(
    module_name = "datadog-rules-test-optimization-go",
    urls = ["https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz"],
    sha256 = "2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f",
    strip_prefix = "rules_test_optimization-2.0.0/modules/go",
)

bazel_dep(name = "rules_go", version = "0.60.0")
```

Utilisez la même archive et la même somme de contrôle pour le module principal et le module compagnon Go.

## Utiliser le mode `WORKSPACE` {#use-workspace-mode}

Si Bzlmod est désactivé, déclarez `rules_go` en amont comme `io_bazel_rules_go`, puis le dépôt principal. Utilisez l'assistant Go public pour déclarer le dépôt compagnon Go. Après la configuration `rules_go`, appelez `topt_go_ddtest_workspace_repositories` pour déclarer le SDK Go instrumenté et enregistrer ses chaînes d'outils :

```starlark
load("@bazel_tools//tools/build_defs/repo:http.bzl", "http_archive")

http_archive(
    name = "io_bazel_rules_go",
    integrity = "sha256-htPcj1nSU1JPkzqvLzwFiWywtgX8NbRgwLSwOZlhJMY=",
    urls = ["https://github.com/bazel-contrib/rules_go/releases/download/v0.60.0/rules_go-v0.60.0.zip"],
)

http_archive(
    name = "datadog-rules-test-optimization",
    urls = ["https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz"],
    sha256 = "2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f",
    strip_prefix = "rules_test_optimization-2.0.0",
)

load(
    "@datadog-rules-test-optimization//tools/go:workspace_repositories.bzl",
    "datadog_go_test_optimization_workspace_repositories",
)

datadog_go_test_optimization_workspace_repositories(
    rto_commit = "4ee137661f3c1c5360cf5e9a35b286f280837779",
    datadog_fetch = "archive",
    rto_archive_url = "https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz",
    rto_archive_sha256 = "2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f",
    rto_archive_prefix = "rules_test_optimization-2.0.0",
)

load("@io_bazel_rules_go//go:deps.bzl", "go_register_toolchains", "go_rules_dependencies")

go_rules_dependencies()

load("@rules_shell//shell:repositories.bzl", "rules_shell_dependencies", "rules_shell_toolchains")

rules_shell_dependencies()

rules_shell_toolchains()

go_register_toolchains(version = "1.25.0")

load(
    "@datadog-rules-test-optimization-go//:topt_go_ddtest_repository.bzl",
    "topt_go_ddtest_workspace_repositories",
)

topt_go_ddtest_workspace_repositories(go_version = "1.25.0")
```

Les dépôts du SDK Go instrumenté chargent `rules_go` sous le nom `io_bazel_rules_go`, donc l'assistant échoue avec tout autre nom. Pour générer le reste de la configuration, exécutez le bootstrap avec `--workspace-mode`, comme décrit dans [Grands dépôts](#large-repositories).

## Exécuter le bootstrap guidé {#run-guided-bootstrap}

Pour un espace de travail Go à service unique, exécutez le bootstrap guidé :

```bash
bazel run @datadog-rules-test-optimization-go//:dd_topt_go_bootstrap -- \
  --guided \
  --service <SERVICE_NAME> \
  --runtime-version 1.25.0 \
  --write-bazelrc
```

Le bootstrap crée des cibles de wrapper locales et une configuration `.bazelrc` gérée nommée `test-optimization`. Il ne modifie pas votre module Go et n'exécute pas de commandes Go.

Le bootstrap ajoute également un bloc géré à `MODULE.bazel` qui sélectionne le SDK Go à instrumenter. `--runtime-version` définit la version Go de ce SDK :

```starlark
topt_go_ddtest = use_extension(
    "@datadog-rules-test-optimization-go//:topt_go_ddtest_extension.bzl",
    "topt_go_ddtest",
)
topt_go_ddtest.sdk(go_version = "1.25.0")
```

Si vous n'utilisez pas le bootstrap, ajoutez ces lignes au fichier `MODULE.bazel` situé à la racine, et configurez la synchronisation des métadonnées, la configuration Bazel `test-optimization`, ainsi que les cibles doctor et uploader comme décrit dans la [référence d'installation][5]. Pour lire la version Go à partir d'un fichier `go.mod` à la place, utilisez `topt_go_ddtest.sdk(go_mod = "//:go.mod")`. Le répertoire du fichier `go.mod` doit être un paquet Bazel.

Si votre module Go se trouve sous la racine de l'espace de travail, transmettez son chemin :

```bash
bazel run @datadog-rules-test-optimization-go//:dd_topt_go_bootstrap -- \
  --guided \
  --service <SERVICE_NAME> \
  --runtime-version 1.25.0 \
  --go-module-dir path/to/go-module \
  --write-bazelrc
```

## Configurer les cibles de test {#configure-test-targets}

Une fois que le bootstrap a écrit le wrapper local, utilisez le wrapper `dd_go_test` généré dans les fichiers de paquet `BUILD.bazel`. Le wrapper appelle `dd_topt_go_test` :

```starlark
load("@rules_go//go:def.bzl", "go_library")
load("//tools/build:dd_go_test.bzl", "dd_go_test")

go_library(
    name = "pkg_lib",
    srcs = ["main.go"],
)

dd_go_test(
    name = "pkg_go_test",
    srcs = ["main_test.go"],
    embed = [":pkg_lib"],
)
```

En mode `WORKSPACE`, chargez `go_library` depuis `@io_bazel_rules_go//go:def.bzl`.

Utilisez `embed = [":pkg_lib"]` afin que la macro puisse déduire le chemin d'importation Go à partir des fournisseurs `rules_go` et sélectionner les métadonnées Test Optimization correspondantes pour chaque module.

Si vous utilisez un wrapper manuel au lieu du bootstrap guidé, appelez `dd_topt_go_test` :

```starlark
load("@rules_go//go:def.bzl", "go_library")
load("@datadog-rules-test-optimization-go//:topt_go_test.bzl", "dd_topt_go_test")
load("@test_optimization_data//:export.bzl", "topt_data")

go_library(
    name = "pkg_lib",
    srcs = ["main.go"],
)

dd_topt_go_test(
    name = "pkg_go_test",
    srcs = ["main_test.go"],
    embed = [":pkg_lib"],
    topt_data = topt_data,
)
```

## Exécuter et valider les tests {#run-and-validate-tests}

Exécutez les tests avec la configuration Bazel générée. La configuration compresse les sorties de test, de sorte que doctor et uploader les lisent via le fichier d'événement de build de l'exécution de test :

```bash
BEP_FLAGS="--bep-json=$PWD/bep.json --freshness-source=bep --freshness-mode=required --artifact-source=bep --artifact-staging-dir=$PWD/.topt/artifacts"
bazel test --config=test-optimization --build_event_json_file="$PWD/bep.json" //...
bazel run --config=test-optimization //:dd_test_optimization_doctor -- $BEP_FLAGS
bazel run --config=test-optimization //:dd_upload_payloads -- $BEP_FLAGS --dry-run --validate-enrichment
DD_API_KEY=<DATADOG_API_KEY> DD_SITE=<DATADOG_SITE> bazel run --config=test-optimization //:dd_upload_payloads -- $BEP_FLAGS
```

Doctor et uploader n'acceptent que les résultats des tests qui ont été exécutés lors de cette invocation. Si chaque résultat de test provient du cache Bazel, l'outil doctor signale qu'il n'y a rien de nouveau à valider.

Vous n'avez pas besoin de définir manuellement les variables d'exécution de Test Optimization. La macro `dd_topt_go_test` les ajoute à la cible de test générée, notamment :

`DD_CIVISIBILITY_ENABLED`
: Active Test Optimization pour le processus de test Go.

`DD_TEST_OPTIMIZATION_MANIFEST_FILE`
: Indique au processus de test Go où trouver les métadonnées synchronisées de Test Optimization.

`DD_TEST_OPTIMIZATION_PAYLOADS_IN_FILES`
: Configure les charges utiles pour qu'elles soient écrites en tant que fichiers JSON sous `TEST_UNDECLARED_OUTPUTS_DIR`.

Si vous passez un attribut `env` à `dd_topt_go_test`, gardez ces variables réservées pour la macro.

## Grands dépôts {#large-repositories}

Pour les grands dépôts WORKSPACE, utilisez le bootstrap `--workspace-mode` pour afficher la configuration complète du dépôt. Conservez votre déclaration `io_bazel_rules_go`, et utilisez le reste à la place du bloc dans [Utiliser le mode `WORKSPACE`](#use-workspace-mode), car l'assistant échoue si le dépôt compagnon Go est déjà déclaré. La sortie n'inclut pas les appels `rules_shell`, donc gardez-les après `go_rules_dependencies()` :

```bash
bazel run @datadog-rules-test-optimization-go//:dd_topt_go_bootstrap -- \
  --workspace-mode \
  --print-workspace-snippet \
  --service <SERVICE_NAME> \
  --runtime-version 1.25.0 \
  --sync-repo-name test_optimization_data \
  --rto-commit 4ee137661f3c1c5360cf5e9a35b286f280837779 \
  --datadog-fetch archive \
  --rto-archive-url https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz \
  --rto-archive-sha256 2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f \
  --rto-archive-prefix rules_test_optimization-2.0.0
```

Ensuite, exécutez le bootstrap sans `--print-workspace-snippet` pour créer la structure locale. Bootstrap ne modifie pas `WORKSPACE` :

```bash
bazel run @datadog-rules-test-optimization-go//:dd_topt_go_bootstrap -- \
  --workspace-mode \
  --service <SERVICE_NAME> \
  --runtime-version 1.25.0 \
  --sync-repo-name test_optimization_data \
  --write-bazelrc \
  --write-wrapper-template \
  --wrapper-file dd_go_test.bzl
```

Bootstrap ne crée pas les cibles doctor et uploader dans ce mode. Définissez une paire dans un paquet léger tel que `//tools/test_optimization`, et utilisez ces étiquettes au lieu des cibles racine dans [Exécuter et valider les tests](#run-and-validate-tests). Utilisez `--write-root-targets` uniquement dans les petits dépôts qui conservent ces cibles dans le fichier `BUILD` racine.

Conservez la planification spécifique au dépôt, les balises, la politique relative aux tests instables, les valeurs par défaut de Docker et les contraintes de plateforme dans votre wrapper local. Le wrapper optimisé ne devrait gérer que la configuration de Test Optimization.

### Instrumenter un SDK Go existant {#instrument-an-existing-go-sdk}

Par défaut, les règles téléchargent le SDK Go officiel pour chaque plateforme d'exécution. Pour instrumenter un SDK que votre dépôt déclare déjà, associez chaque plateforme d'exécution à un fichier à la racine de ce SDK. Définissez `go_version` sur la version de ce SDK :

```starlark
topt_go_ddtest.sdk(
    base_sdk_roots = {"linux_amd64": "@<GO_SDK_REPOSITORY>//:ROOT"},
    exec_platforms = ["linux_amd64"],
    go_version = "1.25.0",
)
```

Si le SDK utilise des expériences Go, listez-les dans `experiments`. En mode `WORKSPACE`, passez les mêmes arguments à `topt_go_ddtest_workspace_repositories`.

### Ajouter des variantes de SDK {#add-sdk-variants}

Un test instrumenté construit toutes les cibles Go dont il dépend avec un SDK instrumenté, y compris les binaires dans `data` et les outils d'exécution. Le SDK par défaut s'applique aux cibles qui ne définissent pas de `sdk_version` et aux valeurs qui correspondent à son `go_version`, telles que `1`, `1.25` et `1.25.0`.

Si une cible dont dépend un test instrumenté sélectionne un autre SDK, tel que `go_cross_binary(sdk_version = "1.25.0fips")`, ajoutez une variante de SDK avec le même `sdk_version` :

```starlark
topt_go_ddtest.sdk(
    experiments = ["boringcrypto"],
    go_version = "1.25.0",
    sdk_version = "1.25.0fips",
)
```

En mode `WORKSPACE`, passez les variantes à `topt_go_ddtest_workspace_repositories` :

```starlark
topt_go_ddtest_workspace_repositories(
    go_version = "1.25.0",
    sdk_variants = [{
        "experiments": ["boringcrypto"],
        "go_version": "1.25.0",
        "sdk_version": "1.25.0fips",
    }],
)
```

## Migrer depuis Orchestrion {#migrate-from-orchestrion}

Les versions précédentes des règles instrumentaient les tests Go avec Orchestrion et un fork `rules_go`. Pour migrer un espace de travail vers `ddtest instrument` :

1. Supprimez les attributs `orchestrion_mode` et `orchestrion_pin_files` des appels à `dd_topt_go_test` et des wrappers. Les compilations échouent avec un message de migration tant que ces attributs sont définis.
1. Supprimez la surcharge `rules_go` qui pointe vers le fork, ainsi que l'extension `orchestrion` avec son dépôt `rules_go_orchestrion_tool`. En mode `WORKSPACE`, déclarez `rules_go` en amont, supprimez les arguments `rules_go_fetch`, `rules_go_upstream` et `rules_go_variant` de l'assistant Go, puis supprimez l'appel `dd_topt_go_orchestrion_tool_repo`.
1. Supprimez `orchestrion.tool.go` et `orchestrion.yml`, ainsi que les dépendances Orchestrion et `dd-trace-go` dans `go.mod` qui ne servaient qu'à fixer des versions.
1. Mettez à jour les modules comme indiqué dans [Ajouter des modules](#add-modules), et relancez le bootstrap sans les options qui ont été supprimées, telles que `--dd-trace-go-version` et `--orchestrion-version`. Le bootstrap remplace le bloc Orchestrion géré dans `MODULE.bazel`. En mode `WORKSPACE`, appelez `topt_go_ddtest_workspace_repositories` comme indiqué dans [Utiliser le mode `WORKSPACE`](#use-workspace-mode).
1. Si une version antérieure a généré un script de validation, régénérez-le en relançant le bootstrap avec `--write-validation-script`. L'ancien script interroge une cible du fork `rules_go` et se termine avant l'exécution de vos tests.
1. Si vous lisez des clés `bazel.go.orchestrion.*` à partir des métadonnées de la cible, lisez plutôt `bazel.go.instrumentation.*` et `bazel.go.sdk.*`.

## Limitations connues {#known-limitations}

- La [Test Impact Analysis][1] pour Bazel n'est pas prise en charge.
- La [configuration automatique de la couverture][2] pour Bazel n'est pas prise en charge.
- Avec Bzlmod, `rules_go` `0.65.0` fait passer `golang.org/x/mod` et `golang.org/x/sys` dans `go_deps` à des versions nécessitant Go 1.26. Si une cible en dépend et que votre SDK Go est en version 1.25, utilisez `rules_go` `0.64.2` ou une version antérieure.

## Dépannage {#troubleshooting}

### L'outil de diagnostic signale des charges utiles manquantes {#the-doctor-reports-missing-payloads}

Cela peut se produire lorsque la cible de test instrumentée n'a pas été exécutée. Cela peut également se produire lorsque les sorties de test n'ont pas été téléchargées localement, ou lorsque la cible de test utilise la règle `go_test` brute au lieu du wrapper Datadog.

Pour résoudre ce problème :

1. Exécutez la cible `dd_go_test` ou `dd_topt_go_test` exacte avant d'exécuter l'outil de diagnostic.
1. Pour l'exécution à distance, ajoutez `test:test-optimization --remote_download_outputs=all` à `.bazelrc`.
1. Vérifiez que la commande de test inclut `--config=test-optimization`. Sans cette configuration, le wrapper génère une règle `go_test` brute.

### L'outil de diagnostic signale `full_bundle_no_match` {#the-doctor-reports-full-bundle-no-match}

Cela peut se produire lorsque la macro ne peut pas mapper la cible de test Go vers un bundle de métadonnées par module.

Pour résoudre ce problème, privilégiez `go_library` et `embed = [":pkg_lib"]` afin que la macro puisse déduire le même chemin d'importation que celui utilisé par `rules_go`. Utilisez `module_label_override` uniquement lorsque l'étiquette du module attendue est connue.

### Le test échoue avec `need a Go SDK to instrument` {#the-test-fails-with-need-a-go-sdk-to-instrument}

Cela peut se produire lorsque le module racine n'a pas de tag `topt_go_ddtest.sdk(...)`. Les tags des autres modules sont ignorés.

Pour résoudre ce problème, ajoutez le tag comme indiqué dans [Exécuter le bootstrap guidé](#run-guided-bootstrap). En mode `WORKSPACE`, appelez `topt_go_ddtest_workspace_repositories`.

### La compilation échoue avec `No instrumented Go SDK matches sdk_version` {#the-build-fails-with-no-instrumented-go-sdk-matches-sdk-version}

Cela peut se produire lorsqu'une cible dont dépend un test instrumenté sélectionne un `sdk_version` qu'aucun SDK instrumenté ne prend en charge.

Pour résoudre ce problème, ajoutez une variante de SDK avec ce `sdk_version`. Consultez [Ajouter des variantes de SDK](#add-sdk-variants).

### La récupération échoue avec `base SDK` et `go_version` {#the-fetch-fails-with-base-sdk-and-go-version}

Cela peut se produire lorsque le SDK dans `base_sdk_roots` a une version différente de `go_version`, par exemple après qu'une directive `go` a changé dans `go.mod`.

Pour résoudre ce problème, définissez `go_version` sur la version du SDK de base, ou pointez `base_sdk_roots` vers un SDK de cette version.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tests/test_impact_analysis/
[2]: /fr/code_coverage/configuration/
[3]: /fr/tests/setup/go/
[4]: https://github.com/stretchr/testify
[5]: https://github.com/DataDog/rules_test_optimization/blob/v2.0.0/docs/Installation_Reference.md
---
aliases:
- /fr/continuous_integration/setup_tests/go
- /fr/continuous_integration/tests/go
- /fr/continuous_integration/tests/setup/go
- /fr/tests/setup/go/
code_lang: go
code_lang_weight: 10
further_reading:
- link: /continuous_integration/tests/containers/
  tag: Documentation
  text: Transmettre des variables d'environnement pour des tests dans Containers
- link: /continuous_integration/tests
  tag: Documentation
  text: Explorer les résultats de test et la performance
- link: /tests/test_impact_analysis/go
  tag: Documentation
  text: Accélérez vos jobs de test avec Test Impact Analysis
- link: /continuous_integration/troubleshooting/
  tag: Documentation
  text: Dépannage de CI Visibility
title: Tests de Go
type: multi-code-lang
---
## Compatibilité {#compatibility}

Frameworks de test pris en charge :

- `testing` package
- Suites [Testify][3]

`ddtest instrument` nécessite une chaîne d'outils Go 1.25 ou ultérieure et fonctionne sous Linux, macOS et Windows. Le fichier `go.mod` de votre projet peut déclarer Go 1.21 ou ultérieur. Si votre projet dépend de `github.com/DataDog/dd-trace-go/v2`, utilisez la version v2.10.0 ou ultérieure.

<div class="alert alert-info">Si vous utilisez Bazel pour exécuter des tests Go, utilisez les Datadog <a href="/tests/setup/bazel/go/">règles Bazel pour les tests Go</a>.</div>

## Configuration de la méthode de rapport {#configuring-reporting-method}

Pour transmettre les résultats des tests à Datadog, configurez la manière dont `ddtest instrument` les envoie :

{{< tabs >}}

{{% tab "Fournisseur CI avec prise en charge de l'auto-instrumentation" %}}
{{% ci-autoinstrumentation %}}
{{% /tab %}}

{{% tab "Fournisseur CI cloud" %}}
{{% ci-agentless %}}
{{% /tab %}}

{{% tab "Fournisseur CI sur site" %}}
{{% ci-agent %}}
{{% /tab %}}

{{< /tabs >}}

## Installation de ddtest {#installing-ddtest}

`ddtest` est un outil de ligne de commande Datadog. Sa commande `ddtest instrument` ajoute Test Optimization aux tests Go au moment de la compilation, sans ajouter de dépendances à votre projet ni modifier votre code source ou votre fichier `go.mod`.

Installez `ddtest` à partir de sa [dernière version][1] :

```bash
curl -fsSL https://github.com/DataDog/ddtest/releases/latest/download/install.sh | bash
```

Dans PowerShell, exécutez :

```powershell
irm https://github.com/DataDog/ddtest/releases/latest/download/install.ps1 | iex
```

Les scripts d'installation placent l'exécutable dans `~/.local/bin` et le vérifient à l'aide du fichier `SHA256SUMS` de la version publiée. Ajoutez ce répertoire à votre `PATH`. Dans GitHub Actions, les scripts l'ajoutent pour les étapes suivantes.

Pour fixer une version en CI, transmettez `--version` :

```bash
curl -fsSL https://github.com/DataDog/ddtest/releases/latest/download/install.sh | bash -s -- --version v1.14.0
```

## Instrumentation des tests {#instrumenting-tests}

Pour configurer `ddtest instrument`, définissez les variables d'environnement suivantes avant de lancer le processus de test. Pour les exécuteurs de tests parallèles, définissez-les sur le processus parent afin que chaque worker en hérite.

`DD_SERVICE` (Optionnel)
: Nom du service ou de la bibliothèque à tester.<br/>
**Par défaut**: Le nom du dépôt

`DD_ENV` (Facultatif)
: Nom de l'environnement où les tests sont exécutés.<br/>
**Par défaut**: `(empty)`<br/>
**Exemples**: `local`, `ci`

`DD_CIVISIBILITY_AGENTLESS_ENABLED=true` (Requis pour le mode Agentless)
: Activez le mode Agentless pour envoyer les résultats des tests directement à Datadog.<br/>
**Par défaut**: `false`

`DD_API_KEY` (Requis pour le mode Agentless)
: La clé d'API Datadog utilisée pour authentifier les téléchargements des résultats de test. Cette variable n'active pas le mode Agentless.<br/>
**Par défaut** : `(empty)`

`DD_SITE` (Optionnel pour le mode Agentless)
: Le [site Datadog][2] vers lequel télécharger les résultats de test. Définissez cette configuration lorsque vous utilisez un site autre que US1.<br/>
**Par défaut** : `datadoghq.com`

`DD_TRACE_AGENT_URL` (Uniquement lors de l'utilisation du Datadog Agent)
: L'URL du Datadog Agent pour la collecte des traces, sous la forme `http://hostname:port`.<br/>
**Par défaut** : `http://localhost:8126`

`DD_TEST_SESSION_NAME` (Optionnel)
: Identifie un groupe de tests, tel que `unit-tests`, `integration-tests` ou `smoke-tests`.<br/>
**Par défaut**: Le nom du job CI et la commande de test, ou la commande de test si le nom du job CI n'est pas disponible.<br/>
**Exemple**: `unit-tests`, `integration-tests`, `smoke-tests`

Ajoutez `ddtest instrument` devant votre commande `go test`, depuis le module Go que vous souhaitez tester :

```bash
ddtest instrument go test -race ./...
```

La commande conserve la sortie, le code de sortie et le cache de test de `go test`. Un package dont le résultat provient du cache de test Go ne transmet pas de résultats de test. Pour transmettre les résultats de chaque test à chaque exécution, ajoutez `-count=1` :

```bash
ddtest instrument go test -count=1 ./...
```

Pour plus d'options, consultez la [documentation `ddtest instrument`][4].

### Encapsuleurs de test {#test-wrappers}

Si vous exécutez des tests avec gotestsum, ajoutez `ddtest instrument` devant la commande gotestsum :

```bash
ddtest instrument gotestsum --format testname -- ./...
ddtest instrument go tool gotestsum -- ./...
```

Pour d'autres commandes qui exécutent `go test`, telles que `make` ou un script, utilisez l'option `--go-shim` :

```bash
ddtest instrument --go-shim make test
```

Avec `--go-shim`, seule une commande `go` trouvée sur `PATH` transmet les résultats des tests. Un script qui exécute `$GOROOT/bin/go` par son chemin complet ou qui définit son propre `PATH` exécute `go test` sans Test Optimization.

### Migration depuis Orchestrion {#migrating-from-orchestrion}

Si vous exécutez des tests avec `orchestrion go test`, remplacez la commande par `ddtest instrument go test`. Si vous utilisez Orchestrion uniquement pour Test Optimization, vous pouvez également supprimer le fichier `orchestrion.tool.go` et retirer la dépendance à Orchestrion de `go.mod`.

Si vous utilisez également Orchestrion pour tracer l'application testée, mettez d'abord à niveau `github.com/DataDog/dd-trace-go/v2` vers la version v2.10.0 ou ultérieure. Conservez Orchestrion et ajoutez `ddtest instrument` devant la commande :

```bash
ddtest instrument orchestrion go test ./...
```

`ddtest instrument` transmet les résultats des tests, et Orchestrion instrumente l'application. Par défaut, les spans `dd-trace-go` créés pendant un test rejoignent la trace du test et sont envoyés uniquement à Test Optimization. Pour les envoyer également à l'APM, définissez `DD_CIVISIBILITY_APM_SPANS_ENABLED=true`.

## Limitations connues {#known-limitations}

- Une commande `go test` qui désigne directement des fichiers de test, telle que `go test foo_test.go`, s'exécute sans instrumentation et affiche un avertissement.
- Les tests de la bibliothèque standard Go ne sont pas pris en charge.

[1]: https://github.com/DataDog/ddtest/releases/latest
[2]: /fr/getting_started/site/
[3]: https://github.com/stretchr/testify
[4]: https://github.com/DataDog/ddtest/tree/main/ddto#readme

## Pour aller plus loin {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}
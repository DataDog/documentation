---
aliases:
- /fr/continuous_integration/intelligent_test_runner/go/
- /fr/continuous_integration/intelligent_test_runner/setup/go/
- /fr/intelligent_test_runner/setup/go
- /fr/tests/test_impact_analysis/setup/go/
code_lang: go
code_lang_weight: 0
further_reading:
- link: /continuous_integration/tests
  tag: Documentation
  text: Explorer les résultats de test et la performance
- link: /continuous_integration/troubleshooting/
  tag: Documentation
  text: Dépannage de CI Visibility
title: Test Impact Analysis pour Go
type: multi-code-lang
---
## Compatibilité {#compatibility}

Test Impact Analysis nécessite `ddtest >= 1.14.0`.

## Configuration {#setup}

### Test Optimization {#test-optimization}

Avant de configurer Test Impact Analysis, configurez [Test Optimization for Go][1]. Si vous transmettez des données via l'Agent, utilisez v6.40 ou une version ultérieure, ou v7.40 ou une version ultérieure.

{{% ci-itr-activation-instructions %}}

## Exécuter les tests avec Test Impact Analysis activé {#run-tests-with-test-impact-analysis-enabled}

Une fois la configuration terminée, exécutez vos tests en utilisant `ddtest instrument go test` avec les options de couverture de code suivantes :

```bash
ddtest instrument go test -cover -covermode=count -coverpkg=./... ./...
```

1. `-cover` : La fonctionnalité Test Impact Analysis utilise le processeur de couverture de code intégré de Go, vous devez donc activer la collecte de la couverture de code dans la commande `go test`.

2. `-covermode` : doit être `count` ou `atomic`. Comme `set` n'est pas pris en charge, le paramétrage de cette valeur désactive Test Impact Analysis.

3. `-coverpkg` : l'analyse de couverture de code pour chaque test doit être configurée pour s'appliquer à toutes les dépendances de package et non uniquement au package testé. De cette façon, si une dépendance change, vous pouvez suivre le test affecté par ce changement. Si vous exécutez la commande de test depuis la racine du projet (là où se trouve le fichier go.mod), vous pouvez utiliser le caractère générique `./...`. Sinon, vous devez lister manuellement toutes les dépendances de package séparées par des virgules (`pattern1, pattern2, pattern3, ...`). Pour cela, vous pouvez utiliser la commande `go list ./...` pour obtenir tous les noms de package.

<div class="alert alert-danger">Une valeur -coverpkg incorrecte affecte la capacité de Test Impact Analysis à suivre correctement la couverture des tests.</div>

## Désactiver l'omission pour des tests spécifiques {#disable-skipping-for-specific-tests}

Vous pouvez remplacer le comportement de Test Impact Analysis et empêcher l'omission de tests spécifiques. Ces tests sont appelés tests non omissibles.

### Pourquoi rendre des tests non omissibles {#why-make-tests-unskippable}

Test Impact Analysis utilise les données de couverture de code pour déterminer si les tests doivent être omis ou non. Dans certains cas, ces données peuvent ne pas être suffisantes pour prendre cette décision.

Voici quelques exemples de workflows disponibles :

- Tests qui lisent des données à partir de fichiers texte.
- Tests qui interagissent avec des API en dehors du code testé (telles que des API REST distantes).
- Désigner des tests comme non omissibles garantit que Test Impact Analysis les exécute indépendamment des données de couverture.

### Marquer des tests comme non omissibles {#marking-tests-as-unskippable}

#### Cas de test individuel {#individual-test-case}

Ajoutez le commentaire `//dd:test.unskippable` à votre cas de test pour le marquer comme non omissible.

```go
import (
	"testing"
)

//dd:test.unskippable
func TestMyCustomTest(t *testing.T) {
  ...
}

```

#### Collection de tests ;{#test-suite}

Ajoutez le commentaire `//dd:suite.unskippable` au début du fichier pour le marquer comme non omissible.

Si une suite est marquée comme non omissible, aucun des cas de test de cette suite ne peut être omis par Test Impact Analysis.

```csharp
import (
	"testing"
)

//dd:suite.unskippable

func TestMyCustomTest(t *testing.T) {
  ...
}

func TestMyCustomTest2(t *testing.T) {
  ...
}
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /fr/continuous_integration/tests/go
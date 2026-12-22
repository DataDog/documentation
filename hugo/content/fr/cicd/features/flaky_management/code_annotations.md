---
aliases:
- /fr/tests/flaky_management/code_annotations/
description: Protégez des tests individuels contre la mise en quarantaine, la désactivation
  et les nouvelles tentatives automatiques de Datadog grâce à des annotations de code.
further_reading:
- link: /tests/flaky_management/
  tag: Documentation
  text: Gérer les tests instables
- link: /tests/flaky_tests/auto_test_retries/
  tag: Documentation
  text: Configurer Auto Test Retries
- link: /tests/flaky_tests/early_flake_detection/
  tag: Documentation
  text: Configurer Early Flake Detection
title: Annotations de code de test
---
## Présentation {#overview}

Utilisez des annotations de code pour exclure des tests individuels de l'automatisation Datadog. Par exemple, protégez un test critique contre la mise en quarantaine ou la désactivation, ou empêchez Datadog de relancer un test ayant des effets secondaires.

Les annotations de code de test prises en charge incluent :
| Annotation | Effet |
|------------|--------|
| Empêcher la suppression des échecs | Remplace les états {{< ui >}}Quarantined{{< /ui >}} et {{< ui >}}Disabled{{< /ui >}} dans [Flaky Test Management][8]. Avec cette annotation, un test désactivé continue de s'exécuter et les échecs d'un test en quarantaine continuent de faire échouer la compilation. Cette annotation n'affecte pas les nouvelles tentatives. |
| Désactiver les nouvelles tentatives automatiques | Exclut un test des nouvelles tentatives [Auto Test Retries][1], [Early Flake Detection][2] et [Attempt to Fix][3] de Datadog. Les nouvelles tentatives explicites configurées dans le framework de test restent disponibles. |

Appliquez chaque annotation indépendamment ou combinez-les pour exclure un test des deux comportements.

## Prérequis {#prerequisites}


Les annotations nécessitent que [Test Optimization][4] soit configuré avec un SDK Datadog pour votre framework de test. Elles ne fonctionnent pas avec les [envois de rapports XML JUnit][9], car le SDK applique les annotations pendant l'exécution des tests, tandis que l'envoi d'un rapport XML JUnit a lieu une fois les tests terminés.

## Périmètre des annotations de code de test {#scope-of-test-code-annotations}

Les annotations de code sont prises en charge pour JavaScript/TypeScript et Ruby. Les autres langues ne sont pas prises en charge.

Les annotations de code de test respectent les règles de périmètre suivantes :

- Une annotation n'affecte que l'automatisation que la bibliothèque Datadog prend en charge pour ce framework.
- Les annotations s'appliquent aux déclarations de test individuelles. Une annotation sur une déclaration paramétrée s'applique à chaque cas de test généré.
- Les annotations préservent les tests ignorés par le framework, les filtres de test et le comportement en cas d'échec attendu.
- Les annotations ne remplacent pas [Test Impact Analysis][5]. Un test ou un fichier exclu par Test Impact Analysis reste exclu.
- Les annotations ne désactivent ni la découverte des tests ni le signalement des tests instables.
- Les annotations ne prennent effet que dans le code source des tests. La définition manuelle d'un tag d'annotation `test.test_management.*` sur un span ne modifie pas l'exécution du test.
- Les annotations contrôlent l'exécution sans modifier l'état configuré du test dans Flaky Tests Management.

## Configuration spécifique au langage {#language-specific-setup}

{{< tabs >}}
{{% tab "JavaScript/TypeScript" %}}

### Exigences du SDK {#sdk-requirements}

Utilisez une version `dd-trace` prise en charge :

| Ligne de version | Version minimale |
|--------------|-----------------|
| v5 | [5.136.0][8] |
| v6 | [6.25.0][9] |

Configurez [Test Optimization pour JavaScript et TypeScript][10] pour le framework de test.

### Noms d'annotation {#annotation-names}

`dd-trace` fournit une fonction utilitaire pour chaque annotation :

- `preventFailureSuppression`
- `noAutoRetry`

Cucumber.js utilise les tags de scénario `@datadog_prevent_failure_suppression` et `@datadog_no_auto_retry` au lieu de fonctions utilitaires.

### Annoter les rappels de test {#annotate-test-callbacks}

Importez `preventFailureSuppression` et `noAutoRetry` depuis `dd-trace/ci/test-annotations` et enveloppez le rappel de test. Par exemple, avec Jest :

```javascript
const { preventFailureSuppression, noAutoRetry } = require('dd-trace/ci/test-annotations')

test('critical behavior', preventFailureSuppression(noAutoRetry(() => {
  expect(2 + 2).toBe(4)
})))
```

Utilisez les mêmes fonctions utilitaires sur les rappels transmis aux déclarations de test Mocha, Vitest, Cypress, Playwright et WebdriverIO Mocha ou Jasmine. Appliquez-les au rappel transmis à `test.each` ou à une autre déclaration paramétrée pour annoter chaque cas généré. L'importation des fonctions utilitaires n'initialise pas le traceur ; configurez séparément l'instrumentation de Test Optimization.

Pour Playwright, enveloppez le rappel qui déclare les fixtures de test :

```javascript
import { test, expect } from '@playwright/test'
import { preventFailureSuppression, noAutoRetry } from 'dd-trace/ci/test-annotations'

test('critical behavior', preventFailureSuppression(noAutoRetry(async ({ page }) => {
  await page.setContent('<h1>Checkout</h1>')
  await expect(page.getByRole('heading')).toHaveText('Checkout')
})))
```

### Annoter les scénarios Cucumber.js {#annotate-cucumberjs-scenarios}

Utilisez des tags de scénario natifs au lieu d'envelopper les définitions d'étape :

```gherkin
@datadog_prevent_failure_suppression @datadog_no_auto_retry
Scenario: Critical behavior
  Given a customer has items in their cart
  When the customer completes checkout
  Then the order is confirmed
```

Les tags sur un `Scenario Outline` s'appliquent à chaque exemple.

### Exigences du framework {#framework-requirements}

Pour les frameworks de test et les versions pris en charge, consultez [Compatibilité de Test Optimization][13].

Les nouvelles tentatives explicites du framework, telles que `jest.retryTimes`, les nouvelles tentatives de Mocha, les paramètres de nouvelle tentative de Playwright et `--retry` de Cucumber.js, restent disponibles lorsque `noAutoRetry` est présent.

Dans les groupes sériels Playwright, `noAutoRetry` exclut le groupe entier des nouvelles tentatives de Datadog afin que les tests s'exécutent avec leurs prérequis. Les paramètres de nouvelle tentative explicites de Playwright continuent de s'appliquer.

[8]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.136.0
[9]: https://github.com/DataDog/dd-trace-js/releases/tag/v6.25.0
[10]: /fr/tests/setup/javascript/
[13]: /fr/tests/setup/javascript/#compatibility

{{% /tab %}}

{{% tab "Ruby" %}}

### Exigences du SDK {#sdk-requirements-1}

Utilisez la version [1.43.0][11] ou ultérieure de la gem `datadog-ci`. Configurez [Test Optimization pour Ruby][12] et chargez l'instrumentation Datadog avant de définir les tests.

### Noms des annotations {#annotation-names-1}

`datadog-ci` fournit une annotation pour chaque comportement :

- `datadog_prevent_failure_suppression`
- `datadog_no_auto_retry`

### RSpec {#rspec}

Ajoutez des métadonnées à l'exemple de test :

```ruby
RSpec.describe "Critical behavior" do
  it "checks a critical behavior", datadog_prevent_failure_suppression: true, datadog_no_auto_retry: true do
    expect(2 + 2).to eq(4)
  end
end
```

### Minitest {#minitest}

Appliquez les déclarations après avoir défini la méthode de test :

```ruby
class CriticalTest < Minitest::Test
  def test_critical_behavior
    assert_equal 4, 2 + 2
  end

  datadog_prevent_failure_suppression :test_critical_behavior
  datadog_no_auto_retry :test_critical_behavior
end
```

Les noms de méthodes non définis sont ignorés avec un avertissement.

### Cucumber {#cucumber}

Utilisez des tags natifs sur un scénario ou un Scenario Outline :

```gherkin
@datadog_prevent_failure_suppression @datadog_no_auto_retry
Scenario: Critical behavior
  Given a customer has items in their cart
  When the customer completes checkout
  Then the order is confirmed
```

Les tags sur un `Scenario Outline` s'appliquent à chaque exemple.

[11]: https://github.com/DataDog/datadog-ci-rb/releases/tag/v1.43.0
[12]: /fr/tests/setup/ruby/

{{% /tab %}}
{{< /tabs >}}

## Rechercher les exécutions de tests annotées {#find-annotated-test-runs}

Pour afficher les exécutions de tests avec des annotations, effectuez une recherche dans le [Test Optimization Explorer][7] avec :

- `@test.test_management.prevent_failure_suppression:true`
- `@test.test_management.no_auto_retry:true`

Datadog signale chaque annotation sous la forme `true` lorsqu'elle est présente et omet son tag lorsqu'elle est absente. Les tests ignorés signalés incluent également des annotations lorsque l'instrumentation les détecte.

Les tags de Flaky Tests Management continuent de décrire les états attribués, même lorsqu'une annotation modifie le comportement d'exécution. Par exemple, un test avec l'annotation **Empêcher la suppression des échecs** peut conserver `test.test_management.is_quarantined:true` alors que son échec fait toujours échouer la commande de test.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tests/flaky_tests/auto_test_retries/
[2]: /fr/tests/flaky_tests/early_flake_detection/
[3]: /fr/tests/flaky_management/#confirm-fixes-for-flaky-tests
[4]: /fr/tests/setup/
[5]: /fr/tests/test_impact_analysis/
[7]: /fr/tests/explorer/
[8]: /fr/tests/flaky_management/#change-a-flaky-tests-state
[9]: /fr/tests/setup/junit_xml/
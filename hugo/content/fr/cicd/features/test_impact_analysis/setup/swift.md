---
aliases:
- /fr/continuous_integration/intelligent_test_runner/swift/
- /fr/continuous_integration/intelligent_test_runner/setup/swift/
- /fr/intelligent_test_runner/setup/swift
- /fr/tests/test_impact_analysis/setup/swift/
code_lang: swift
code_lang_weight: 40
further_reading:
- link: /tests
  tag: Documentation
  text: Explorer les résultats de test et la performance
- link: /tests/troubleshooting/
  tag: Documentation
  text: Dépannage de Test Optimization
title: Test Impact Analysis pour Swift
type: multi-code-lang
---
## Compatibilité {#compatibility}

Test Impact Analysis n'est pris en charge que sur [`dd-sdk-swift-testing`][1] dans les versions `2.2.0`+.

### Swift Testing {#swift-testing}

Test Impact Analysis prend en charge le framework Swift Testing uniquement en mode série. La parallélisation doit être désactivée :

- Dans Xcode, désactivez l'exécution parallèle dans les paramètres de votre plan de test ou de votre schéma.
- Lors de l'exécution avec Swift Package Manager, transmettez l'indicateur `--no-parallel` :

```shell
swift test --no-parallel
```

Le SDK détecte automatiquement si la parallélisation est désactivée et active Test Impact Analysis pour Swift Testing en conséquence. Pour ignorer cette détection, définissez la variable d'environnement `DD_SWIFT_TESTING_TEST_IMPACT_ANALYSIS_ENABLED` sur `true` ou `false`.

## Configuration {#setup}

### Test Optimization {#test-optimization}

Avant de configurer Test Impact Analysis, configurez [Test Optimization for Swift][2]. L'option {{< ui >}}code coverage{{< /ui >}} doit également être activée dans les paramètres de test de votre schéma ou plan de test, ou `--enable-code-coverage` doit être ajouté à votre commande de test Swift (si vous utilisez une cible SPM).

Si vous transmettez des données via l'Agent, utilisez la v6.40 ou une version ultérieure, ou la v7.40 ou une version ultérieure.

{{% ci-itr-activation-instructions %}}

## Exécuter les tests avec Test Impact Analysis activé {#run-tests-with-test-impact-analysis-enabled}

Une fois la configuration terminée, exécutez vos tests comme vous le faites habituellement.

## Désactivation de l'omission pour des tests spécifiques {#disabling-skipping-for-specific-tests}

Vous pouvez modifier le comportement de Test Impact Analysis pour empêcher l'omission de certains tests. Ces tests sont appelés tests non omissibles.

### Pourquoi rendre des tests non omissibles ? {#why-make-tests-unskippable}

Test Impact Analysis utilise les données de couverture du code pour déterminer si les tests doivent être omis ou non. Dans certains cas, ces données ne suffisent pas à déterminer si les tests doivent être omis.

Voici quelques exemples de workflows disponibles :

* Tests qui lisent des données à partir de fichiers texte
* Tests qui interagissent avec des API en dehors du code testé (telles que des API REST distantes)
* Tests qui exécutent des processus externes
* Tests qui dépendent d'un état global partagé (par exemple, des caches créés par un test ou un processus différent)
* Tests qui utilisent des processus créés par fork (la couverture du code par test ne concerne que le processus principal)
* Tests d'intégration qui utilisent capybara ou selenium-webdriver

Désigner des tests comme non omissibles garantit que Test Impact Analysis les exécute quelles que soient les données de couverture.

### Marquer des tests comme non omissibles {#marking-tests-as-unskippable}

{{< tabs >}}
{{% tab "XCTest" %}}

```swift
import XCTest
import DatadogSDKTesting

class SomeTestCase: XCTestCase {
  func testMethod() {}
}

extension SomeTestCase: ExtendableTaggedType {
  static func extendableTypeTags() -> ExtendableTypeTags {
    withTagger { tagger in
      // Mark all class unskippable
      tagger.set(type: .tiaSkippable, to: false)
      // Set only one method unskippable
      tagger.set(instance: .tiaSkippable, to: false, method: #selector(testMethod))
    }
  }
}
```

{{% /tab %}}
{{% tab "Swift Testing" %}}

```swift
import Testing
import DatadogSDKTesting

// Mark an entire suite as unskippable
@Suite(.tags(.dd.tia.unskippable))
struct SomeSuite {
  @Test func testMethod() {}
}

// Mark only a specific test as unskippable
@Suite
struct SomeSuite {
  @Test(.tags(.dd.tia.unskippable))
  func testMethod() {}
}
```

{{% /tab %}}
{{< /tabs >}}

### Désactivation temporaire de Test Impact Analysis {#temporarily-disabling-test-impact-analysis}

Test Impact Analysis peut être désactivé localement en définissant la variable d'environnement `DD_TEST_IMPACT_ANALYSIS_ENABLED` sur `false` ou `0`.

`DD_TEST_IMPACT_ANALYSIS_ENABLED` (Optionnel)
: Activer les fonctionnalités de couverture et d'omission de tests de Test Impact Analysis<br />
**Par défaut** : `(true)`

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-swift-testing
[2]: /fr/tests/setup/swift
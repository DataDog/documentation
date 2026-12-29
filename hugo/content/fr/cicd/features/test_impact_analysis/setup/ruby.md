---
aliases:
- /fr/intelligent_test_runner/setup/ruby
- /fr/tests/test_impact_analysis/setup/ruby/
code_lang: ruby
code_lang_weight: 20
further_reading:
- link: /tests
  tag: Documentation
  text: Explorer les résultats de test et la performance
- link: /tests/troubleshooting/
  tag: Documentation
  text: Dépannage Test Optimization
title: Test Impact Analysis pour Ruby
type: multi-code-lang
---
## Compatibilité {#compatibility}

Test Impact Analysis n'est pris en charge que dans les versions et frameworks de test suivants :

* `datadog-ci >= 1.0`
* `Ruby >= 2.7`
* `rspec >= 3.0.0`
* `minitest >= 5.0.0`
* `cucumber >= 3.0.0`

## Configuration {#setup}

### Test Optimization {#test-optimization}

Avant de configurer Test Impact Analysis, configurez [Test Optimization for Ruby][1]. Si vous transmettez des données via l'Agent, utilisez la v6.40 ou une version ultérieure, ou la v7.40 ou une version ultérieure.

{{% ci-itr-activation-instructions %}}

## Exécuter les tests avec Test Impact Analysis activé {#run-tests-with-test-impact-analysis-enabled}

Une fois la configuration terminée, exécutez vos tests comme vous le faites habituellement.

## Limitations connues {#known-limitations}

Test Impact Analysis utilise les données de couverture de code pour déterminer si les tests doivent être ignorés ou non. Dans certaines situations, les données de couverture de code ne suffisent pas à elles seules pour déterminer s'il faut ignorer un test.

### Limitations de la couverture {#coverage-limitations}

Les limitations suivantes s'appliquent à la manière dont la couverture de code est collectée :

* **Les fichiers non-Ruby ne sont pas suivis par défaut** : les modifications apportées aux fichiers non-Ruby tels que les fixtures, la configuration YAML, les fichiers de traduction i18n ou d'autres fichiers de données ne sont pas détectées par la couverture de code. Les tests qui lisent des données à partir de ces fichiers peuvent être ignorés par erreur lorsque ces fichiers sont modifiés.
* **Hooks au niveau de la collection de tests** : la couverture de code des hooks au niveau de la collection de tests (par exemple, `before(:all)` ou `before(:context)` dans RSpec) est attribuée à l'ensemble de la collection de tests plutôt qu'aux tests individuels. Cela peut affecter les décisions d'omission pour les tests qui dépendent de la configuration effectuée dans ces hooks.
* **Processus forqués** : la couverture de code par test ne collecte la couverture que pour le processus principal. Pour les tests qui lancent des processus enfants ou utilisent une exécution dans un processus forké, la couverture du code exécuté dans ces processus n'est pas collectée.

### Dépendances externes {#external-dependencies}

Les tests qui interagissent avec des systèmes externes peuvent être ignorés par erreur :

* Tests qui effectuent des appels vers des API ou services externes (tels que des API REST distantes)
* Tests qui exécutent des processus externes ou des commandes shell
* Tests qui dépendent d'un état partagé global (par exemple, des caches, des bases de données ou des fichiers créés par un test ou un processus différent)

### Recommandations {#recommendations}

Lorsque vous rencontrez ces limitations, envisagez les approches suivantes :

* **Marquer les tests comme non ignorables** : pour les tests qui effectuent des appels externes, forquent des processus ou dépendent d'un état partagé global, [marquez-les comme non ignorables](#marking-tests-as-unskippable) afin qu'ils s'exécutent toujours.
* **Ajouter des fichiers impactés personnalisés** : si vous pouvez déterminer quels fichiers non Ruby affectent un test ou une suite, [associez ces fichiers au test ou à la suite](#add-custom-impacted-files). Lorsqu'un de ces fichiers est modifié, Test Impact Analysis exécute les tests associés au lieu d'exécuter l'ensemble des tests.
* **Configurer les fichiers suivis** : si un fichier non Ruby peut affecter de nombreux tests et que vous ne pouvez pas l'associer à des tests ou suites spécifiques, ajoutez le fichier à votre [configuration des fichiers suivis][2]. Cela entraîne l'exécution de tous les tests lorsque le fichier est modifié.

## Ajouter des fichiers impactés personnalisés {#add-custom-impacted-files}

Les fichiers impactés personnalisés sont pris en charge dans `datadog-ci >= 1.36.0`.

La couverture de code Ruby ne peut pas observer les fichiers exécutés en dehors du processus Ruby. Par exemple, un test Capybara peut charger du JavaScript, du TypeScript ou des modèles dans un navigateur. Si l'un de ces fichiers est modifié sans qu'un fichier Ruby couvert ne le soit, Test Impact Analysis pourrait ignorer un test affecté par la modification.

Enregistrez ces dépendances en tant que fichiers impactés personnalisés pour les associer à un test ou à une suite. Cela fournit à Test Impact Analysis des données de couverture plus complètes tout en préservant les économies liées à l'omission des tests non liés.

### Ajouter des fichiers pour un test {#add-files-for-a-test}

Appelez `Datadog::CI.active_test.add_impacted_files` depuis un hook `before` ou `after`. Utilisez cette API pour les fichiers qui affectent un test individuel. L'exemple RSpec suivant enregistre les fichiers frontend collectés depuis le navigateur :

```ruby
RSpec.configure do |config|
  config.after do
    loaded_frontend_files = javascript_files_loaded_by_browser.map do |path|
      File.expand_path(path, Dir.pwd)
    end

    Datadog::CI.active_test&.add_impacted_files(loaded_frontend_files)
  end
end
```

### Ajouter des fichiers pour une suite {#add-files-for-a-suite}

Appelez `Datadog::CI.active_test_suite.add_impacted_files` pour les fichiers qui affectent chaque test d'une suite, comme la configuration frontend partagée :

```ruby
RSpec.configure do |config|
  config.before(:context) do
    Datadog::CI.active_test_suite&.add_impacted_files(
      [
        "app/frontend/test_setup.js",
        "app/frontend/components/shared_layout.tsx"
      ]
    )
  end
end
```

Test Impact Analysis utilise l'omission au niveau du test par défaut. Dans ce mode, ajoutez les fichiers au niveau de la suite avant le démarrage du premier test de la suite. Pour RSpec, utilisez un hook `before(:context)`. L'ajout de fichiers au niveau de la suite après le démarrage d'un test déclenche une `RuntimeError`.

### Exigences relatives aux chemins de fichiers {#file-path-requirements}

Passez un tableau de chemins à `add_impacted_files`. Chaque appel ajoute des fichiers à ceux déjà enregistrés. Datadog supprime les chemins en double lorsqu'il envoie les données de couverture.

Les chemins doivent être résolus à l'intérieur du dépôt Git et utiliser l'un de ces formats :

* Un chemin relatif depuis la racine du dépôt, tel que `app/frontend/components/checkout.tsx`.
* Un chemin absolu vers un fichier à l'intérieur du dépôt.

Les chemins ne doivent pas contenir de segments `.` ou `..` redondants. Si un collecteur renvoie des chemins relatifs au répertoire de travail du processus, convertissez-les en chemins absolus normalisés avec `File.expand_path(path, Dir.pwd)`. Datadog ignore les chemins absolus en dehors du dépôt. Les fichiers n'ont pas besoin d'exister lorsque vous les enregistrez.

## Tests système Rails {#rails-system-tests}

Test Impact Analysis prend en charge les tests système Rails qui utilisent `ActionDispatch::SystemTestCase` ou `ApplicationSystemTestCase`, tant que le serveur s'exécute dans le même processus que le code de test. C'est le comportement par défaut dans les tests système Rails.

## Tests non ignorables {#unskippable-tests}

Vous pouvez modifier le comportement de Test Impact Analysis et empêcher que certains tests soient ignorés. Ces tests sont appelés tests non ignorables.

### Marquage des tests comme non ignorables {#marking-tests-as-unskippable}

{{< tabs >}}
{{% tab "RSpec" %}}
Pour empêcher RSpec d'ignorer des tests dans un bloc spécifique, ajoutez la clé de métadonnée `datadog_itr_unskippable` avec la valeur `true`. Ajoutez la clé à n'importe quel bloc `describe`, `context` ou `it`. Cela marque tous les tests de ce bloc comme non ignorables.

```ruby
# mark the whole file as unskippable
RSpec.describe MyClass, datadog_itr_unskippable: true do
  describe "#my_method" do
    context "when called without arguments" do
      it "works" do
      end
    end
  end
end

# mark one test as unskippable
RSpec.describe MyClass do
  describe "#my_method" do
    context "when called without arguments" do
      it "works", datadog_itr_unskippable: true do
      end
    end
  end
end

# mark specific block as unskippable
RSpec.describe MyClass do
  describe "#my_method", datadog_itr_unskippable: true do
    context "when called without arguments" do
      it "works" do
      end
    end
  end
end
```

{{% /tab %}}
{{% tab "Cucumber" %}}
Pour marquer l'intégralité d'un fichier de fonctionnalité comme non ignorable dans Cucumber, utilisez le tag `@datadog_itr_unskippable`. Cela empêche Test Impact Analysis d'ignorer les scénarios définis dans ce fichier de fonctionnalité.

Pour rendre uniquement certains scénarios non ignorables, appliquez ce tag directement aux scénarios souhaités.

```ruby
@datadog_itr_unskippable
Feature: Unskippable feature
  Scenario: Say greetings
    When the greeter says greetings
    Then I should have heard "greetings"

Feature: An unskippable scenario

  @datadog_itr_unskippable
  Scenario: Unskippable scenario
    When the ITR wants to skip this scenario
    Then it will never be skipped

  Scenario: Skippable scenario
    When the ITR wants to skip this scenario
    Then it will be skipped
```

{{% /tab %}}
{{% tab "Minitest" %}}
Pour rendre une sous-classe Minitest entière non ignorable, utilisez la méthode `datadog_itr_unskippable`. Si vous souhaitez marquer certains tests de la sous-classe comme non ignorables, fournissez les noms de ces méthodes de test en tant qu'arguments à l'appel de la méthode `datadog_itr_unskippable`.

```ruby
# mark the whole class unskippable
class MyTest < Minitest::Test
  datadog_itr_unskippable

  def test_my_method
  end
end

# here only test1 and test2 are unskippable
class MyTest < Minitest::Test
  datadog_itr_unskippable "test1", "test2"

  def test1
  end

  def test2
  end

  def test3
  end
end
```

{{% /tab %}}
{{< /tabs >}}

### Désactivation temporaire de Test Impact Analysis {#temporarily-disabling-test-impact-analysis}

Test Impact Analysis peut être désactivé localement en définissant la variable d'environnement `DD_CIVISIBILITY_ITR_ENABLED` sur `false` ou `0`.

`DD_CIVISIBILITY_ITR_ENABLED` (Optionnel)
: Activer les fonctionnalités de couverture de Test Impact Analysis et d'omission de tests<br />
**Par défaut** : `(true)`

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tests/setup/ruby
[2]: /fr/tests/test_impact_analysis/#tracked-files
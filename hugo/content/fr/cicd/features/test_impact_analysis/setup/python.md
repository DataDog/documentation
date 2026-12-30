---
aliases:
- /fr/continuous_integration/intelligent_test_runner/python/
- /fr/continuous_integration/intelligent_test_runner/setup/python/
- /fr/intelligent_test_runner/setup/python
- /fr/tests/test_impact_analysis/setup/python/
code_lang: python
code_lang_weight: 30
further_reading:
- link: /continuous_integration/tests
  tag: Documentation
  text: Explorer les résultats de test et la performance
- link: /continuous_integration/troubleshooting/
  tag: Documentation
  text: Dépannage de CI Visibility
title: Test Impact Analysis pour Python
type: multi-code-lang
---
## Compatibilité {#compatibility}

Test Impact Analysis n'est pris en charge que dans les versions et frameworks de test suivants :

* `pytest>=7.2.0`
  * Depuis `ddtrace>=2.1.0`.
  * Depuis `Python>=3.7`.
  * Nécessite `coverage>=5.5`.
  * Incompatible avec `pytest-cov` (voir [limitations connues](#known-limitations))
* `unittest`
  * Depuis `ddtrace>=2.2.0`.
  * Depuis `Python>=3.7`.
* `coverage`
  * Incompatible pour la collecte de couverture (voir [limitations connues](#known-limitations))

## Configuration {#setup}

### Test Optimization {#test-optimization}

Avant de configurer Test Impact Analysis, configurez [Test Optimization for Python][1]. Si vous transmettez des données via l'Agent, utilisez la v6.40 ou une version ultérieure, ou la v7.40 ou une version ultérieure.

{{% ci-itr-activation-instructions %}}

### Dépendances requises {#required-dependencies}

Test Impact Analysis nécessite le package [`coverage`][2].

Installez le package dans votre environnement de test CI en le spécifiant dans le fichier de dépendances approprié, par exemple, ou en utilisant `pip` :

{{< code-block lang="shell" >}}
pip install coverage
{{< /code-block >}}

Consultez [les limitations connues](#known-limitations) si vous utilisez déjà le package `coverage` ou un plugin comme `pytest-cov`.

## Exécution des tests avec Test Impact Analysis activé {#running-tests-with-test-impact-analysis-enabled}

Test Impact Analysis est activé lorsque vous exécutez des tests avec l'intégration Datadog active. Exécutez vos tests avec la commande suivante :

{{< tabs >}}

{{% tab "Pytest" %}}

{{< code-block lang="shell" >}}
DD_ENV=ci DD_SERVICE=my-python-app pytest --ddtrace
{{< /code-block >}}

{{% /tab %}}

{{% tab "Unittest" %}}

{{< code-block lang="shell" >}}
DD_ENV=ci DD_SERVICE=my-python-app ddtrace-run python -m unittest
{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

### Désactivation temporaire de Test Impact Analysis {#temporarily-disabling-test-impact-analysis}

Test Impact Analysis peut être désactivé localement en définissant la variable d'environnement `DD_CIVISIBILITY_ITR_ENABLED` sur `false` ou `0`.

`DD_CIVISIBILITY_ITR_ENABLED` (Optionnel)
: Activer les fonctionnalités de collecte de couverture et d'omission de tests de Test Impact Analysis<br />
**Par défaut** : `(true)`

Exécutez la commande suivante pour désactiver Test Impact Analysis :

{{< tabs >}}

{{% tab "Pytest" %}}

{{< code-block lang="shell" >}}
DD_ENV=ci DD_SERVICE=my-python-app DD_CIVISIBILITY_ITR_ENABLED=false pytest --ddtrace
{{< /code-block >}}

{{% /tab %}}

{{% tab "Unittest" %}}

{{< code-block lang="shell" >}}
DD_ENV=ci DD_SERVICE=my-python-app DD_CIVISIBILITY_ITR_ENABLED=false ddtrace-run python -m unittest
{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

## Désactivation de l'omission pour des tests spécifiques {#disabling-skipping-for-specific-tests}

Vous pouvez modifier le comportement de Test Impact Analysis et empêcher l'omission de tests spécifiques. Ces tests sont appelés tests non omissibles.

### Pourquoi rendre des tests non omissibles ? {#why-make-tests-unskippable}

Test Impact Analysis utilise les données de couverture de code pour déterminer si les tests doivent être omis ou non. Dans certains cas, ces données peuvent ne pas suffire à décider si les tests doivent être omis.

Voici quelques exemples de workflows disponibles :

* Tests qui lisent des données à partir de fichiers texte
* Tests qui interagissent avec des API en dehors du code testé (telles que des API REST distantes)

Désigner des tests comme non omissibles garantit que Test Impact Analysis les exécute indépendamment des données de couverture.


{{< tabs >}}

{{% tab "Pytest" %}}

### Compatibilité {#compatibility-1}

Les tests non omissibles sont pris en charge dans les versions suivantes :

* `pytest`
  * Depuis `ddtrace>=1.19.0`.

### Marquage des tests comme non omissibles {#marking-tests-as-unskippable}

Vous pouvez utiliser la marque [`skipif` mark][2] de [`pytest`][1] pour empêcher Test Impact Analysis d'omettre des tests ou des modules individuels. Spécifiez le `condition` comme `False`, et le `reason` comme `"datadog_itr_unskippable"`.

#### Tests individuels {#individual-tests}

Les tests individuels peuvent être marqués comme non omissibles à l'aide du décorateur `@pytest.mark.skipif` comme suit :

```python
import pytest

@pytest.mark.skipif(False, reason="datadog_itr_unskippable")
def test_function():
    assert True
```
#### Modules {#modules}

Les modules peuvent être ignorés en utilisant la [`pytestmark` variable globale][3] comme suit :

```python
import pytest

pytestmark = pytest.mark.skipif(False, reason="datadog_itr_unskippable")

def test_function():
    assert True
```

**Remarque** : cela ne remplace ni les autres marques `skip` ni les marques `skipif` dont le `condition` est évalué à `True`.

[1]: https://pytest.org/
[2]: https://docs.pytest.org/en/latest/reference/reference.html#pytest-mark-skipif-ref
[3]: https://docs.pytest.org/en/latest/reference/reference.html#globalvar-pytestmark

{{% /tab %}}

{{% tab "Unittest" %}}

### Compatibilité {#compatibility-2}

Les tests non omissibles sont pris en charge dans les versions suivantes :

* `unittest`
  * Depuis `ddtrace>=2.2.0`.

### Marquage des tests comme non omissibles dans `unittest` {#marking-tests-as-unskippable-in-unittest}

Vous pouvez utiliser la marque [`skipif` mark][2] de [`unittest`][1] pour empêcher Test Impact Analysis d'omettre des tests individuels. Spécifiez le `condition` comme `False`, et le `reason` comme `"datadog_itr_unskippable"`.

#### Tests individuels {#individual-tests-1}

Les tests individuels peuvent être marqués comme non omissibles à l'aide du décorateur `@unittest.skipif` comme suit :

```python
import unittest

class MyTestCase(unittest.TestCase):
  @unittest.skipIf(False, reason="datadog_itr_unskippable")
  def test_function(self):
      assert True
```


L'utilisation de `@unittest.skipif` ne remplace aucun autre marqueur `skip`, ni aucun marqueur `skipIf` dont le `condition` vaut `True`.

[1]: https://docs.python.org/3/library/unittest.html
[2]: https://docs.python.org/3/library/unittest.html#unittest.skipIf

{{% /tab %}}

{{< /tabs >}}

## Limitations connues {#known-limitations}

### Collecte de la couverture de code {#code-coverage-collection}

#### Interaction avec les outils de couverture {#interaction-with-coverage-tools}

Les données de couverture peuvent sembler incomplètes lorsque Test Impact Analysis est activé. Les lignes de code qui seraient normalement couvertes par des tests ne le sont pas lorsque ces tests sont omis.

#### Interaction avec le package de couverture {#interaction-with-the-coverage-package}

Test Impact Analysis utilise l'API du package [`coverage`][2] pour collecter la couverture du code. Les données provenant de `coverage run` ou de plugins comme `pytest-cov` sont incomplètes en raison de l'utilisation par `ddtrace` de la classe `Coverage`.

Certaines conditions de concurrence peuvent provoquer des exceptions lors de l'utilisation de plugins `pytest` tels que `pytest-xdist` qui modifient l'ordre d'exécution des tests ou introduisent une parallélisation.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/continuous_integration/tests/python
[2]: https://pypi.org/project/coverage/
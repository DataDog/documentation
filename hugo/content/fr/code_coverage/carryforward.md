---
description: Réutilisez les données de couverture des commits ancêtres lorsque tous
  les jobs CI ne sont pas exécutés, afin que la couverture totale reste précise sur
  chaque pull request.
further_reading:
- link: /code_coverage
  tag: Documentation
  text: Code Coverage
- link: /code_coverage/setup
  tag: Documentation
  text: Configurez Code Coverage
- link: /code_coverage/configuration
  tag: Documentation
  text: Configurez Code Coverage
- link: /code_coverage/flags
  tag: Documentation
  text: Organisez les données de couverture avec des flags
title: Report de Code Coverage
---
## Présentation {#overview}

Dans les grands dépôts, les pipelines CI n'exécutent souvent qu'un sous-ensemble des jobs de test pertinents pour les fichiers modifiés dans une pull request. Par exemple, une PR qui ne concerne que le code frontend peut ignorer les tests unitaires et les tests d'intégration backend. Lorsque cela se produit, seuls certains rapports de couverture sont téléversés pour le commit, et la métrique de couverture totale chute car les données des jobs ignorés sont manquantes.

Le report résout ce problème. Lorsqu'un rapport de couverture est manquant pour un commit, Datadog réutilise le rapport correspondant le plus récent provenant d'un commit ancêtre afin que la couverture totale reflète le résultat qui aurait été obtenu si chaque job CI avait été exécuté.

Le report fonctionne au niveau de l'[indicateur][1]. Pour chaque indicateur pour lequel aucun rapport n'a été téléversé sur le commit cible, Datadog parcourt les ancêtres du commit et réutilise le dernier rapport tagué avec cet indicateur.

{{< img src="code_coverage/carryforward_overview.png" alt="Diagramme montrant le commit A avec deux rapports téléversés et le commit B avec un rapport téléversé et un rapport reporté depuis le commit A." style="width:80%" >}}

## Prérequis {#prerequisites}

Le report s'appuie sur les [indicateurs de Code Coverage][1]. Effectuez les opérations suivantes avant d'activer le report :

- Taguez chaque rapport de couverture avec un ou plusieurs indicateurs à l'aide de l'option `--flags` sur `datadog-ci coverage upload`. Consultez [Taguer les rapports de couverture avec des indicateurs][2].
- Utilisez un ensemble stable d'indicateurs pour toutes les exécutions CI. Les mêmes indicateurs doivent être produits chaque fois que les tests correspondants ou le code testé changent. Si votre CI distribue les tests de manière aléatoire entre les workers ou génère un ensemble de rapports différent à chaque exécution, les résultats du report ne sont pas significatifs.

Pour satisfaire à l'exigence de cohérence, attribuez un job CI à chaque rapport de couverture. Par exemple, utilisez des jobs distincts pour les tests unitaires, les tests d'intégration backend et les tests d'interface utilisateur, chaque job taguant son rapport avec un indicateur stable.

## Activer le report {#enable-carryforward}

Le report est configuré dans le fichier `code-coverage.datadog.yml` à la racine de votre dépôt.

### Activer le report pour tous les indicateurs {#enable-carryforward-for-all-flags}

Définissez le champ `carryforward` de niveau supérieur sur `true` pour activer le report pour chaque indicateur du dépôt :

{{< code-block lang="yaml" filename="code-coverage.datadog.yml" >}}
schema-version: v1
carryforward: true
{{< /code-block >}}

### Activer le report pour des indicateurs spécifiques {#enable-carryforward-for-specific-flags}

Pour activer le report uniquement pour un sous-ensemble d'indicateurs, laissez le champ `carryforward` de niveau supérieur non défini (ou `false`) et activez le report pour chaque indicateur concerné à l'aide du mappage `flags` :

{{< code-block lang="yaml" filename="code-coverage.datadog.yml" >}}
schema-version: v1
flags:
  unit-tests:
    carryforward: true
  integration-tests:
    carryforward: true
{{< /code-block >}}

### Désactiver le report pour des indicateurs spécifiques {#disable-carryforward-for-specific-flags}

Lorsque le report est activé au niveau du dépôt, vous pouvez le désactiver pour des indicateurs individuels. Ceci est utile pour les suites de tests instables ou les types de rapports pour lesquels il n'est pas approprié de réutiliser les données des commits ancêtres :

{{< code-block lang="yaml" filename="code-coverage.datadog.yml" >}}
schema-version: v1
carryforward: true
flags:
  nightly-tests:
    carryforward: false
{{< /code-block >}}

Dans cet exemple, le report s'applique à chaque indicateur sauf `nightly-tests`.

## Fonctionnement du report {#how-carryforward-works}

Lorsqu'un nouveau commit est envoyé vers un dépôt où le report est activé, Datadog suit les étapes suivantes :

1. Recherche dans les ancêtres du commit.
2. Pour chaque indicateur pour lequel le report est activé, trouve le rapport le plus récent tagué avec cet indicateur.
3. Réutilise les données de couverture de ces rapports issus des commits ancêtres pour le nouveau commit, jusqu'à ce qu'un nouveau rapport soit téléversé pour l'indicateur.

Les données reportées sont automatiquement remplacées dès qu'un rapport réel est téléversé pour le même indicateur sur le nouveau commit. La couverture totale fusionnée sur le commit reflète toujours une combinaison des éléments suivants :

- Nouveaux rapports téléversés pour le commit
- Rapports reportés pour les indicateurs pour lesquels aucun nouveau rapport n'a été téléversé

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/code_coverage/flags
[2]: /fr/code_coverage/flags#add-flags-to-coverage-reports
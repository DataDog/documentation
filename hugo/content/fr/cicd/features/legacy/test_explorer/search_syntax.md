---
aliases:
- /fr/tests/explorer/search_syntax/
description: Apprenez à rechercher toutes vos exécutions de test dans Test Optimization
  Explorer.
further_reading:
- link: /getting_started/search/
  tag: Documentation
  text: Bien démarrer avec la recherche en texte intégral dans Datadog
- link: /tests/explorer/facets
  tag: Documentation
  text: En savoir plus sur les facettes
title: Syntaxe de recherche dans Test Optimization Explorer
---
## Présentation {#overview}

Une requête de filtre est composée de termes et d'opérateurs.

Il existe deux types de termes :

* Un **terme unique** est un mot seul tel que `test` ou `hello`.

* Une **séquence** est un groupe de mots entouré de guillemets doubles, tel que `"hello dolly"`.

Pour combiner plusieurs termes dans une requête complexe, vous pouvez utiliser l'un des opérateurs booléens suivants (sensibles à la casse) :

| **Opérateur** | **Description**                                                                                        | **Exemple**                  |
|--------------|--------------------------------------------------------------------------------------------------------|------------------------------|
| `AND`        | **Intersection** : les deux termes figurent dans les événements sélectionnés (si aucun opérateur n'est ajouté, AND est utilisé par défaut) | authentication AND failure   |
| `OR`         | **Union** : l'un ou l'autre des termes est contenu dans les événements sélectionnés                                             | authentication OR password   |
| `-`          | **Exclusion** : le terme suivant n'est PAS dans l'événement (s'applique à chaque recherche de texte brut individuelle)                                                  | authentication AND -password |

## Recherche sur les attributs et les tags {#search-on-attributes-and-tags}

Il n'est pas nécessaire de définir une facette pour effectuer une recherche sur des attributs et des tags. Pour effectuer une recherche sur un attribut spécifique, ajoutez `@` pour préciser que vous effectuez une recherche sur un attribut. Les recherches d'attributs sont sensibles à la casse. Utilisez la recherche en texte libre pour obtenir des résultats insensibles à la casse. 

Par exemple, si vous vous intéressez à l'attribut `git.repository.name` et que vous souhaitez filtrer sur la valeur `Datadog/documentation`, utilisez `@git.repository.id:"github.com/Datadog/documentation"`.

Lorsque vous recherchez une valeur d'attribut qui contient des caractères spéciaux, vous devez utiliser des caractères d'échappement ou des guillemets. Par exemple, pour un attribut `my_attribute` avec la valeur `hello:world`, effectuez la recherche en utilisant : `@my_attribute:hello\:world` ou `@my_attribute:"hello:world"`.

Pour faire correspondre un seul caractère spécial ou espace, utilisez le caractère générique `?`. Par exemple, pour un attribut `my_attribute` avec la valeur `hello world`, effectuez la recherche en utilisant : `@my_attribute:hello?world`.

Pour plus d'informations sur les tags, consultez [Utilisation des tags][2].

## Wildcards {#wildcards}

### Caractère générique multi-caractères {#multi-character-wildcard}

Pour effectuer une recherche par caractères génériques multi-caractères, utilisez le symbole `*` comme suit :

* `service:web*` correspond à tout message de log dont le service commence par `web`.
* `web*` correspond à tous les messages de log commençant par `web`.
* `*web` correspond à tous les messages de log se terminant par `web`.

Les recherches par wildcard fonctionnent avec cette syntaxe au sein des tags et des attributs (facettés ou non). Cette requête renvoie tous les services qui se terminent par la chaîne `mongo` :
<p> </p>
<p></p>

```
test.service:*mongo
```

### Caractère générique de recherche {#search-wildcard}

Lors de la recherche d'un attribut ou d'une valeur de tag qui contient des caractères spéciaux ou nécessite des caractères d'échappement ou des guillemets doubles, utilisez le caractère générique `?` pour faire correspondre un seul caractère spécial ou espace. Par exemple, pour rechercher un attribut `my_attribute` avec la valeur `hello world` : `@my_attribute:hello?world`.
<p> </p>

## Valeurs numériques {#numerical-values}

Afin d'effectuer une recherche sur un attribut numérique, [ajoutez-le d'abord en tant que facette][1]. Vous pouvez ensuite utiliser des opérateurs numériques (`<`, `>`, `<=` ou `>=`) pour effectuer une recherche sur des facettes numériques.

Par exemple, pour récupérer toutes les exécutions de test ayant une durée supérieure à une semaine, utilisez : `@duration:>=7days`.

## Tags {#tags}

Vos exécutions de test héritent des tags des [hôtes][3] et des [intégrations][4] qui les génèrent. Ils peuvent être utilisés dans la recherche ainsi que comme facettes :

* `test` recherche la chaîne « test ».
* `env:(prod OR test)` correspond à toutes les exécutions de test avec le tag `env:prod` ou le tag `env:test`.
* `(env:prod AND -version:beta)` correspond à toutes les exécutions de test qui contiennent le tag `env:prod` et qui ne contiennent pas le tag `version:beta`.

Si vos tags ne suivent pas les [bonnes pratiques en matière de tags][5] et n'utilisent pas la syntaxe `key:value`, utilisez cette requête de recherche : `tags:<MY_TAG>`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tests/explorer/facets
[2]: /fr/getting_started/tagging/using_tags
[3]: /fr/infrastructure
[4]: /fr/integrations
[5]: /fr/getting_started/tagging/#define-tags
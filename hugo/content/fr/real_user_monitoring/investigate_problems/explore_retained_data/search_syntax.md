---
aliases:
- /fr/real_user_monitoring/explorer/search_syntax/
description: Apprenez la syntaxe de recherche de RUM Explorer, y compris les termes,
  les opérateurs et la logique booléenne, pour créer des requêtes complexes pour le
  filtrage d'événements.
further_reading:
- link: /getting_started/search/
  tag: Documentation
  text: Bien démarrer avec la recherche en texte intégral dans Datadog
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: Documentation
  text: Rechercher des événements
title: Recherche de syntaxe
---
## Présentation {#overview}

Une requête est composée de termes et d'opérateurs.

Il existe deux types de termes :

* Un **terme unique** est un mot seul tel que `test` ou `hello`.

* Une **séquence** est un groupe de mots entouré de guillemets doubles, tel que `"hello dolly"`.

Pour combiner plusieurs termes dans une requête complexe, vous pouvez utiliser l'un des opérateurs booléens suivants :

| **Opérateur** | **Description**                                                                                       |
|--------------|-------------------------------------------------------------------------------------------------------|
| `AND`        | **Intersection** : Les deux termes figurent dans les vues sélectionnées (si aucun opérateur n'est ajouté, AND est utilisé par défaut). |
| `OR`         | **Union** : Un des deux termes figure dans les vues sélectionnées.                                             |
| `-`          | **Exclusion** : Le terme suivant n'est pas présent dans la vue.                                                  |

## Saisie semi-automatique {#autocomplete}

Utilisez la fonctionnalité de saisie semi-automatique de la barre de recherche pour compléter vos requêtes avec des valeurs existantes.

{{< img src="real_user_monitoring/explorer/search/search_bar_autocomplete2.png" alt="Saisie semi-automatique de la barre de recherche" style="width:90%;" >}}

## Échapper les caractères spéciaux {#escape-special-characters}

La recherche sur une valeur de facette contenant des caractères spéciaux nécessite l'utilisation de caractères d'échappement ou de guillemets doubles. Les caractères suivants sont considérés comme spéciaux : : `?`, `>`, `<`, `:`, `=`,`"`, `~`, `/` et `\` ; ils doivent être échappés à l'aide du caractère `\`.

La même logique s'applique aux espaces dans les noms de facettes de vues. Les facettes de vues ne doivent pas contenir d'espaces, mais si c'est le cas, les espaces doivent être échappés. 

Par exemple, si une facette est nommée `user.first name`, effectuez une recherche de facette en échappant l'espace: `@user.first\ name:myvalue`.

## Wildcards {#wildcards}

Pour effectuer une recherche par caractères génériques multi-caractères, utilisez le symbole `*`. Par exemple, `@http.url:https:\/\/*` correspond à toutes les vues dont l'URL commence par `https://`.

## Valeurs numériques {#numerical-values}

Utilisez `<`, `>`, `<=` ou `>=` pour effectuer une recherche sur des attributs numériques. Par exemple, récupérez toutes les sessions avec plus de cinq erreurs: `@session.error.count:>5`.

Vous pouvez rechercher un attribut numérique dans une plage spécifique. Par exemple, récupérez toutes les sessions avec un nombre d'erreurs compris entre trois et dix : `@session.error.count:[3 TO 10]`.

## Exemples de recherche {#search-examples}

`@view.url_path:"/department/sofas"`
: Recherche toutes les vues contenant `/department/sofas` dans l'attribut `@view.path`.

`@view.url_path:\/department\/sofas\/*`
: Recherche toutes les vues contenant une valeur dans l'attribut `view.path` qui commence par `/department/sofas/`.

`@view.loading_time:[1s TO 3s] @view.url_path:\/department\/sofas\/*`
: Recherche toutes les vues avec un `loading_time` compris entre une et trois secondes avec une valeur dans l'attribut `@view.url_path` qui commence par `/department/sofas/`.

## Recherches enregistrées {#saved-searches}

Les [Saved Views][1] contiennent votre requête de recherche, vos colonnes, votre ordre de tri, votre plage temporelle et vos facettes.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/saved_views
---
aliases:
- /fr/developers/integrations/check_references/
description: Découvrez les différents actifs à inclure lors de la préparation d'une
  intégration Datadog.
further_reading:
- link: https://github.com/DataDog/documentation/blob/master/CONTRIBUTING.md
  tag: Code source
  text: Directives de contribution pour le site de documentation
- link: /extend/integrations/
  tag: Documentation
  text: Découvrez comment créer une intégration basée sur un Agent ou une API
- link: /extend/integrations/api_integration/
  tag: Documentation
  text: Découvrez comment utiliser OAuth pour les intégrations basées sur une API
title: Références pour les ressources d'intégration
---
## Présentation {#overview}

Cette page vous guide à travers les fichiers que vous devez remplir afin de créer une offre sur la [page **Integrations**][12] ou la [page **Marketplace**][9]. 

<div class="alert alert-info">Certains fichiers s'appliquent uniquement aux intégrations héritées qui n'ont <em>pas</em> été créées à l'aide de l'Integration Developer Platform.</div>

## Fichier de configuration {#configuration-file}

Lors de la préparation d'une nouvelle intégration, vous devez inclure un exemple de configuration contenant les options nécessaires et des valeurs par défaut raisonnables. L'exemple de fichier de configuration — qui, dans ce cas, est situé à `<CHECK_NAME>/datadog_checks/<CHECK_NAME>/data/conf.yaml.example` — comporte deux éléments de haut niveau : `init_config` et `instances`. 

La configuration sous `init_config` est appliquée globalement à l'intégration et est utilisée dans chaque instanciation de l'intégration, tandis que tout ce qui se trouve dans `instances` est spécifique à une instanciation donnée.

Les blocs de configuration dans l'une ou l'autre section prennent la forme suivante :

```yaml
## @<COMMAND> [- <ARGS>]
## <DESCRIPTION LINE 1>
## <DESCRIPTION LINE 2>
#
<KEY>: <VALUE>
```

Les blocs de configuration suivent quelques directives :

- Les descriptions ne doivent pas être vides.
- Suivez toujours ce format : `<THIS_IS_A_PLACEHOLDER>` pour les espaces réservés. Pour plus d'informations, consultez les [directives de contribution du site de documentation][1].
- Par défaut, **aucun** paramètre obligatoire n'est commenté.
- Tous les paramètres optionnels sont commentés par défaut.
- Si un espace réservé a une valeur par défaut pour une intégration (comme l'endpoint de statut d'une intégration), il peut être utilisé à la place d'un espace réservé générique.

### `@param` spécification {#param-specification}

Vous pouvez utiliser la commande `@param` pour décrire des blocs de configuration et fournir une documentation pour votre configuration. 

`@param` est implémenté en utilisant l'une des formes suivantes :

```text
@param <name> - <type> - required
@param <name> - <type> - optional
@param <name> - <type> - optional - default: <defval>
```

**Arguments** :

- `name` : le nom du paramètre, tel que `search_string` (obligatoire).
- `type` : le type de données de la valeur du paramètre (obligatoire).
          Les valeurs possibles incluent les suivantes : _boolean_, _string_, _integer_, _double_, _float_, _dictionary_, _list\*_ et _object\*_.
- `defval` : Valeur par défaut pour le paramètre ; peut être vide (optionnel).

`list` et les variables `object` s'étendent sur plusieurs lignes et ont des règles spéciales.

- Dans un `list`, les éléments individuels ne sont pas documentés avec la spécification `@param`.
- Dans un `object`, vous pouvez choisir de documenter les éléments individuellement avec la spécification `@param` ou d'avoir une description commune de haut niveau suivant la spécification de l'objet lui-même.

### Paramètres optionnels {#optional-parameters}

Un paramètre optionnel doit être commenté par défaut. Avant chaque ligne sur laquelle s'étend le paramètre, ajoutez `#` avec la même indentation que la spécification `@param`.

### Commentaires de bloc {#block-comments}

Vous pouvez ajouter un commentaire de bloc n'importe où dans le fichier de configuration avec les règles suivantes :

- Les commentaires commencent par `##`.
- Les commentaires doivent être indentés comme n'importe quelle variable (le tiret ne compte pas).

Pour plus d'informations sur la syntaxe YAML, consultez l'[article Wikipédia sur YAML][2]. Vous pouvez également explorer l'[analyseur YAML en ligne][3].

## Fichier manifeste {#manifest-file}

Chaque offre sur la [page **Integrations**][4] ou la [page **Marketplace**][11] contient un fichier `manifest.json` qui définit les paramètres de fonctionnement, le positionnement au sein de l'écosystème d'intégration Datadog plus large, ainsi que des métadonnées supplémentaires.

{{% integration-assets-reference %}}

### Tags de classification {#classifier-tags}

Vous pouvez définir plusieurs catégories et préciser les types de données envoyées ou interrogées pour l'intégration à l'aide du paramètre `classifier_tags`.

Vous trouverez ci-dessous la liste complète des tags de classification pour le fichier `manifest.json` : 

{{< integration_categories >}}

## Fichier de check de service {#service-check-file}

Le fichier `service_check.json` décrit les checks de service effectués par l'intégration.

Vous trouverez ci-dessous la liste complète des attributs obligatoires pour le fichier `service_checks.json` : 

| Attribut       | Description                                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `agent_version` | Version minimale de l'Agent prise en charge.                                                                                           |
| `integration`   | Le nom de l'intégration qui émet ce check de service. Doit être le `tile.title` non normalisé provenant de `manifest.json`.   |
| `check`         | Nom du check de service. Il doit être unique.                                                                              |
| `statuses`      | Liste des différents statuts du check, à choisir parmi `ok`, `warning` et `critical`. `unknown` est également une possibilité.   |
| `groups`        | [Tags][8] envoyés avec le check de service.                                                                                     |
| `name`          | Nom affiché du check de service. Le nom affiché doit être explicite et unique parmi toutes les intégrations.       |
| `description`   | Description du check de service.                                                                                           |


## Fichier de métadonnées des métriques {#metrics-metadata-file}

Le fichier `metadata.csv` décrit toutes les métriques qui peuvent être collectées par l'intégration.

Vous trouverez ci-dessous la liste complète des attributs obligatoires et optionnels pour le fichier `metadata.csv` : 

| Nom de la colonne     | Obligatoire ou optionnel | Description                                                                                                                                                                                                                                                                                                                             |
| --------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `metric_name`   | Obligatoire          | Nom de la métrique.                                                                                                                                                                                                                                                                                                                     |
| `metric_type`   | Obligatoire          | Le type de la métrique, qui détermine la manière dont Datadog traite et stocke les données. Pour obtenir la liste complète des types pris en charge, consultez [Types dans l'application Datadog][6].                                                                                                                                                                                                                                                                                                                |
| `interval`      | Optionnel           | Intervalle de collecte de la métrique en secondes.                                                                                                                                                                                                                                                                                            |
| `unit_name`     | Optionnel           | Unité de la métrique. Pour obtenir la liste complète des unités prises en charge, consultez [Unités des métriques][7].                                                                                                                                                                                                                                                                              |
| `per_unit_name` | Optionnel           | S'il existe une sous-division d'unité, telle que `request per second`.                                                                                                                                                                                                                                                                               |
| `description`   | Optionnel           | Description de la métrique.                                                                                                                                                                                                                                                                                                              |
| `orientation`   | Obligatoire          | Définissez la valeur sur `1` si la métrique est censée augmenter, comme `myapp.turnover`. Définissez la valeur sur `0` si les variations de la métrique ne sont pas pertinentes. Définissez la valeur sur `-1` si la métrique est censée diminuer, comme `myapp.latency`.                                                                                                                                                         |
| `integration`   | Obligatoire          | Le nom de l'intégration qui émet la métrique. Doit être la version normalisée du `tile.title` provenant du fichier `manifest.json`. Tous les caractères autres que les lettres, les traits de soulignement, les tirets et les chiffres sont convertis en traits de soulignement. Par exemple : `Openstack Controller` -> `openstack_controller`, `ASP.NET` -> `asp_net` et `CRI-o` -> `cri-o`. |
| `short_name`    | Obligatoire          | Une version abrégée et compréhensible par un humain du nom de la métrique. Ne répétez pas le nom de l'intégration. Par exemple, `postgresql.index_blocks_hit` devrait être raccourci en `idx blks hit`.                                                                                                                                                                                                                                                                                                     |
| `curated_metric`| Optionnel           | Indique quelles métriques d'une intégration sont dignes d'intérêt pour un type donné (`cpu` et `memory` sont tous deux acceptés). Celles-ci sont affichées dans l'interface utilisateur au-dessus des autres métriques d'intégration. |
| `sample_tags` | Optionnel           | Liste d'exemples de tags associés à la métrique, séparés par des virgules (sans espaces) et placés entre guillemets. Par exemple, `"host,region,deployment"`. |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/documentation/blob/master/CONTRIBUTING.md#code-substitution
[2]: https://en.wikipedia.org/wiki/YAML
[3]: http://yaml-online-parser.appspot.com/
[4]: https://docs.datadoghq.com/fr/integrations/
[5]: https://www.uuidgenerator.net
[6]: https://docs.datadoghq.com/fr/metrics/types/?tab=distribution#submission-types-and-datadog-in-app-types
[7]: https://docs.datadoghq.com/fr/metrics/units/#unit-list
[8]: https://docs.datadoghq.com/fr/getting_started/tagging/
[9]: https://app.datadoghq.com/marketplace/
[10]: https://docs.datadoghq.com/fr/extend/datadog_apps/
[11]: https://docs.datadoghq.com/fr/extend/integrations/marketplace_offering
[12]: https://app.datadoghq.com/integrations
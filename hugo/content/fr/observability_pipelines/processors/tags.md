---
aliases:
- /fr/observability_pipelines/processors/tag_control/logs/
description: Apprenez à utiliser le processeur de tags pour exclure ou inclure des
  tags spécifiques dans le tableau de tags Datadog pour les logs provenant du Datadog
  Agent.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Processeur de tags
---
{{< product-availability >}}

## Présentation {#overview}

Pour les logs provenant du Datadog Agent, utilisez ce processeur pour exclure ou inclure des tags spécifiques dans le tableau de tags Datadog (`ddtags`). Les tags exclus ou non inclus sont supprimés et peuvent réduire votre volume de logs sortants.

Le processeur fait correspondre les tags par clé uniquement. Lorsque vous excluez ou incluez une clé de tag, tous les tags avec cette clé sont supprimés ou conservés, indépendamment de leurs valeurs. Par exemple, exclure la clé de tag `env` supprime `env:prod`, `env:staging` et `env` du tableau `ddtags`.

La correspondance des clés de tag est exacte et sensible à la casse. Par exemple, la clé de tag `env` ne correspond pas à `Env:prod`. Si un tag contient plusieurs deux-points, la clé de tag est tout ce qui précède le premier deux-points. Par exemple, la clé de tag pour `a:b:c` est `a`.

**Note** : ce processeur conserve ou supprime uniquement les tags qui existent déjà dans le tableau `ddtags`. Il n'ajoute pas de nouveaux tags ou de nouveaux attributs à un log. Pour ajouter un nouvel attribut à un log, utilisez le processeur [Edit Fields][2].

## Configuration {#setup}

Pour configurer le processeur :

1. Définissez un {{< ui >}}filter query{{< /ui >}}. Consultez [Logs Search Syntax][1] pour plus d'informations.
   - Seuls les logs correspondant au filtre sont traités.
   - Tous les logs, qu'ils correspondent ou non à la requête de filtrage, sont envoyés à l'étape suivante du pipeline.
1. (Facultatif) Collez un exemple de tableau de tags Datadog dans le champ {{< ui >}}Input Datadog Tags array{{< /ui >}}, tel que `["env:prod", "service:web", "team"]`. Le processeur extrait les clés de tag du tableau (`env`, `service` et `team` dans cet exemple) et les liste afin que vous puissiez les sélectionner à l'étape suivante. Les valeurs de tag dans le tableau ne sont pas utilisées, et le tableau ne filtre pas les tags par paires `key:value` spécifiques.
1. Dans la section {{< ui >}}Configure tags{{< /ui >}}, choisissez si vous souhaitez {{< ui >}}Exclude tags{{< /ui >}} ou {{< ui >}}Include tags{{< /ui >}}. Ensuite, sélectionnez les clés de tag que vous souhaitez configurer dans la liste, ou ajoutez des clés de tag manuellement. **Remarque** : Vous pouvez sélectionner jusqu'à 100 clés de tag.

## Dépannage {#troubleshooting}

### Tags non filtrés et erreur enregistrée par le Worker {#tags-are-not-filtered-and-the-worker-logs-an-error}

Le processeur filtre uniquement `ddtags` lorsque sa valeur est un tableau de chaînes, tel que `["env:prod", "team"]`. Si `ddtags` est un autre type de données, ou un tableau contenant un élément qui n'est pas une chaîne, le processeur laisse l'intégralité de la valeur `ddtags` inchangée. Le log est toujours envoyé à l'étape suivante du pipeline. Le Worker enregistre l'erreur suivante :

```
Failed to apply datadog tags processing, leaving value as is.
```

L'erreur inclut la raison `Value at source must be an array of strings.` et incrémente la métrique `component_errors_total` avec le tag `error_code:did_not_apply_datadog_tags_processing`.

Pour résoudre ce problème, vérifiez si un processeur situé plus tôt dans le pipeline, tel que [Edit Fields][2] ou [Custom Processor][3], modifie le champ `ddtags`.

### Passage de certains logs sans modification ni erreur {#some-logs-pass-through-unchanged-without-an-error}

Si un log ne possède pas de champ `ddtags`, le processeur ignore le log sans consigner d'erreur. Les logs qui ne proviennent pas du Datadog Agent ne possèdent généralement pas de champ `ddtags`. Les logs qui ne correspondent pas à la requête de filtre du processeur sont également envoyés à l'étape suivante sans modification.

### Suppression de tous les tags d'un log {#all-tags-are-removed-from-a-log}

Si vous sélectionnez {{< ui >}}Include tags{{< /ui >}} et qu'un log ne possède aucune des clés de tag sélectionnées, le processeur supprime tous les tags du log. Le champ `ddtags` du log devient un tableau vide (`[]`). Le log est toujours envoyé à l'étape suivante du pipeline. Vérifiez que les clés de tag sélectionnées correspondent exactement aux clés de tag de vos logs, en respectant la casse.

### Ajout manuel d'une clé de tag impossible {#you-cant-add-a-tag-key-manually}

Si vous ne pouvez pas ajouter une clé de tag dans la section {{< ui >}}Configure tags{{< /ui >}}, c'est que la clé contient des caractères non valides. Les clés de tag ne peuvent contenir que des lettres ASCII, des chiffres, des traits de soulignement (`_`), des traits d'union (`-`), des points (`.`) et des barres obliques (`/`). Les clés de tag ne peuvent pas être vides ni contenir de deux-points ou d'espaces. Par exemple, saisissez `env` au lieu de `env:prod`.

[1]: /fr/observability_pipelines/search_syntax/logs/
[2]: /fr/observability_pipelines/processors/edit_fields/
[3]: /fr/observability_pipelines/processors/custom_processor/
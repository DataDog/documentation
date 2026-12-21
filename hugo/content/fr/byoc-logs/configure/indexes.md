---
aliases:
- /fr/cloudprem/configure/retention/
- /fr/cloudprem/configure/indexes/
description: Apprenez à configurer plusieurs index avec des filtres personnalisés
  et des politiques de rétention pour votre cluster BYOC for Logs
further_reading:
- link: /byoc-logs/configure/pipelines/
  tag: Documentation
  text: Configurer les Pipelines de traitement
- link: /byoc-logs/operate/search_logs/
  tag: Documentation
  text: Rechercher des logs
title: Index
---
Par défaut, un cluster BYOC (Bring Your Own Cloud) for Logs stocke tous les logs dans un index unique avec une politique de rétention unique. Avec plusieurs index, vous pouvez segmenter les logs en définissant des requêtes de filtrage et en attribuant une période de rétention différente à chaque index. Par exemple, vous pouvez conserver les logs d'audit pendant 1 an tout en ne gardant les logs de débogage que pendant 3 jours.

Pour afficher et gérer vos index BYOC, accédez à la [page BYOC for Logs][1] dans Datadog. Sélectionnez un cluster et cliquez sur {{< ui >}}View Indexes{{< /ui >}} pour accéder à la configuration de l'index.

{{< img src="cloudprem/indexes/indexes_configuration.png" alt="Page de configuration des index BYOC montrant trois index avec des filtres et des périodes de rétention" style="width:80%;">}}

## Filtres d'index {#indexes-filters}

Lorsqu'un log est ingéré, BYOC évalue le filtre de chaque index de haut en bas et achemine le log vers le **premier index correspondant**. Cela signifie que l'ordre des index est important :

- Placez les index avec des filtres plus spécifiques au-dessus des index avec des filtres plus larges. Par exemple, `source:security env:production` doit apparaître au-dessus de `source:security`.
- Un index fourre-tout avec un filtre `*` en bas garantit qu'aucun log n'est perdu.
- Un log correspond au plus à un index.

Vous pouvez réorganiser les index à tout moment en faisant glisser les lignes ou en utilisant l'action {{< ui >}}Move to{{< /ui >}}.

## Rétention par index {#retention-per-index}

Chaque index possède sa propre période de rétention, qui détermine la durée de stockage des logs avant leur suppression automatique.

<div class="alert alert-info">Si vous effectuez une mise à niveau depuis une version précédente de BYOC, la rétention d'index configurée via l'interface utilisateur Datadog prévaut sur la rétention globale définie dans les valeurs du chart Helm.</div>

## Recherche dans les index {#searching-across-indexes}

Pour interroger les logs stockés dans BYOC, sélectionnez un ou plusieurs index BYOC dans le [Log Explorer][2]. Vous pouvez sélectionner un index spécifique pour affiner votre recherche, ou sélectionner tous les index d'un cluster pour effectuer une recherche parmi eux. Depuis la page de configuration de l'index, utilisez {{< ui >}}View in Log Explorer{{< /ui >}} pour ouvrir une vue filtrée pour un index donné.

Pour plus d'informations, consultez [Rechercher dans BYOC for Logs][3].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/byoc-logs
[2]: /fr/logs/explorer/
[3]: /fr/byoc-logs/operate/search_logs
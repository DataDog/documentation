---
aliases:
- /fr/cloudprem/operate/search_logs/
description: Apprenez à interroger et à analyser vos données BYOC Logs dans Datadog
further_reading:
- link: /byoc-logs/ingest/
  tag: Documentation
  text: Ingérer des logs dans BYOC Logs
- link: /byoc-logs/operate/troubleshooting/
  tag: Documentation
  text: Dépannage de BYOC Logs
- link: /byoc-logs/guides/query_logs_with_ddsql/
  tag: Documentation
  text: Interroger les BYOC Logs avec DDSQL dans les Notebooks
- link: /logs/explorer/search_syntax/
  tag: Documentation
  text: Syntaxe de recherche de logs
- link: https://www.datadoghq.com/blog/byoc-cross-cluster-queries/
  tag: Blog
  text: Unifiez les données sur Datadog BYOC avec des requêtes inter-clusters pour
    les équipes et les agents IA
title: Rechercher dans BYOC Logs
---
## Explorer les BYOC Logs dans le Log Explorer {#explore-byoc-logs-in-log-explorer}

Les noms d'index BYOC (Bring Your Own Cloud) Logs suivent ce format :

```text
byoc--<cluster_id>--<index_name>
```

Pour effectuer une recherche dans vos index BYOC Logs :

1. Accédez au [Datadog Log Explorer][1].
2. Dans le panneau des facettes à gauche, sous {{< ui >}}BYOC INDEXES{{< /ui >}}, sélectionnez un ou plusieurs index pour effectuer une recherche.

Vous pouvez sélectionner un index spécifique pour affiner votre recherche, ou sélectionner tous les index d'un cluster pour effectuer une recherche parmi eux.

Vous pouvez également rechercher un index spécifique depuis la barre de recherche en utilisant son nom qualifié. Par exemple, pour rechercher l'index `application` dans `cluster-1` :

```text
index:byoc--cluster-1--application
```

## Effectuer une recherche sur plusieurs clusters BYOC Logs {#search-across-byoc-logs-clusters}

Utilisez le Log Explorer, les dashboards, les monitors de logs ou l'API Logs publique pour effectuer une recherche sur plusieurs clusters BYOC Logs avec une seule requête. Les résultats des clusters sélectionnés sont combinés.

### Utilisez le Log Explorer {#use-log-explorer}

Dans la barre de recherche du [Log Explorer][1], faites précéder chaque ID de cluster par `byoc--`. Groupez les ID entre parenthèses après `index:`, séparés par `OR`. Par exemple :

```text
index:(byoc--cluster-1 OR byoc--cluster-2)
```

Remplacez `cluster-1` et `cluster-2` par les ID de vos clusters BYOC Logs.

Les logs correspondants provenant des clusters sélectionnés apparaissent dans une liste unique. Les modifications apportées aux filtres de recherche et à la plage temporelle s'appliquent à tous les clusters sélectionnés.

### Utiliser des dashboards et des monitors de logs {#use-dashboards-and-log-monitors}

Saisissez une requête inter-clusters, telle que `index:(byoc--cluster-1 OR byoc--cluster-2)`, dans la requête de recherche de logs d'un [widget de dashboard][3] ou d'un [monitor de logs][4].

- Dans les dashboards, visualisez les logs sur plusieurs clusters BYOC Logs, par exemple pour suivre les erreurs d'un service entre différentes régions.
- Dans les monitors de logs, alertez sur les conditions qui concernent plusieurs clusters BYOC Logs.

### Utilisez l'API Logs {#use-the-logs-api}

Envoyez une requête au [endpoint de recherche de logs][2] (`POST /api/v2/logs/events/search`). Définissez `filter.query` sur une requête qui spécifie plusieurs clusters BYOC Logs. Par exemple :

```json
{
  "filter": {
    "from": "now-15m",
    "to": "now",
    "query": "index:(byoc--cluster-1 OR byoc--cluster-2)"
  }
}
```

## Interroger les BYOC Logs avec DDSQL {#query-byoc-logs-with-ddsql}

Dans les [Datadog Notebooks][5], vous pouvez interroger les index BYOC Logs avec [DDSQL][6] (Preview). Ajoutez une cellule de source de données Logs nommée `app_logs` avec une requête telle que `index:byoc--cluster-1--application`, puis interrogez la cellule par son nom depuis une cellule d'analyse SQL. Par exemple :

```sql
SELECT service, COUNT(*) AS events
FROM app_logs
GROUP BY service
ORDER BY events DESC
```

Pour les étapes de configuration et d'autres exemples de requêtes, consultez [Interroger les BYOC Logs avec DDSQL dans les Notebooks][7].

## Limitations de recherche {#search-limitations}

Vous ne pouvez pas interroger les index de BYOC Logs avec d'autres index de logs Datadog. De plus, Flex Logs n'est pas pris en charge avec BYOC Logs.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs
[2]: /fr/api/latest/logs/#search-logs
[3]: /fr/dashboards/widgets/
[4]: /fr/monitors/types/log/
[5]: /fr/notebooks/advanced_analysis/
[6]: /fr/ddsql_reference/
[7]: /fr/byoc-logs/guides/query_logs_with_ddsql/
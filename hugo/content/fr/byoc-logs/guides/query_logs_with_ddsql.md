---
description: Apprenez à interroger les logs stockés dans des index BYOC for Logs avec
  DDSQL dans les Datadog Notebooks.
further_reading:
- link: /ddsql_reference/
  tag: Documentation
  text: Référence DDSQL
- link: /notebooks/advanced_analysis/
  tag: Documentation
  text: Fonctionnalités d'analyse dans les Notebooks
- link: /byoc-logs/operate/search_logs/
  tag: Documentation
  text: Rechercher dans BYOC for Logs
title: Interroger BYOC for Logs avec DDSQL dans les Notebooks
---
<div class="alert alert-info">La prise en charge de DDSQL pour BYOC for Logs est en version Preview.</div>

## Présentation {#overview}

Utilisez [DDSQL][1] dans les [Datadog Notebooks][2] pour exécuter des requêtes SQL sur des logs stockés dans des index BYOC (Bring Your Own Cloud) for Logs. Avec DDSQL, vous pouvez :

- Agréger, regrouper et classer les données de logs
- Appliquer des fonctions de chaîne de caractères, de temps et de réseau
- Utiliser des fonctions de fenêtre
- Joindre des logs provenant de plusieurs clusters BYOC dans une seule requête

## Prérequis {#prerequisites}

- Un déploiement BYOC en cours d'exécution avec des logs ingérés.
- Accès aux [Datadog Notebooks][3].
- Le nom de votre index BYOC, au format `byoc--<CLUSTER_NAME>--<INDEX_NAME>`. Vous pouvez le trouver dans le [Log Explorer][4] sous {{< ui >}}BYOC INDEXES{{< /ui >}}.

## Interroger des logs BYOC {#query-byoc-logs}

Pour interroger des logs BYOC avec DDSQL, ajoutez une cellule de source de données qui sélectionne les logs de votre index BYOC. Ensuite, interrogez cette cellule à partir d'une cellule d'analyse.

### Ajouter une source de données BYOC {#add-a-byoc-logs-data-source}

1. Dans un notebook, tapez `/datasource` et appuyez sur <kbd>Enter</kbd>, ou cliquez sur la vignette {{< ui >}}Data Source{{< /ui >}} en bas de la page.
1. Sélectionnez {{< ui >}}Logs{{< /ui >}} comme source de données.
1. Dans la barre de recherche, saisissez une requête qui inclut votre index BYOC. Par exemple :

   ```text
   index:byoc--cluster-1--application service:(checkout OR payments)
   ```

   Pour interroger tous les index d'un cluster, utilisez `index:byoc--<CLUSTER_NAME>`.
1. Donnez à la cellule un nom court, tel que `app_logs`. Utilisez ce nom comme nom de tableau dans les requêtes SQL.

Ajoutez une cellule de source de données distincte pour chaque ensemble de logs que vous souhaitez interroger ou joindre. Les exemples sur cette page utilisent deux sources de données :

| Nom de la source de données | Requête | Attributs utilisés dans les exemples |
|------------------|-------|-----------------------------|
| `app_logs` | `index:byoc--cluster-1--application` | `@latency_ms` |
| `access_logs` | `index:byoc--cluster-2--access` | `@status_code`, `@duration_ms`, `@url`, `@user_agent` |

### Rédiger une requête SQL {#write-a-sql-query}

1. Dans un notebook, saisissez `/sql` et appuyez sur <kbd>Enter</kbd>, ou cliquez sur la vignette {{< ui >}}SQL Query{{< /ui >}} en bas de la page.
1. Rédigez votre requête. Utilisez le nom de la cellule de source de données comme nom de tableau.
1. Cliquez sur {{< ui >}}Run{{< /ui >}}.

Référencez les attributs réservés, tels que `timestamp`, `host`, `service`, `status` et `message`, par leur nom. Référencez les autres attributs entre guillemets doubles avec le préfixe `@`, tels que `"@latency_ms"`. Par exemple :

```sql
SELECT service, COUNT(*) AS events
FROM app_logs
GROUP BY service
ORDER BY events DESC
```

## Exemples de requêtes {#example-queries}

Pour obtenir la liste complète de la syntaxe et des fonctions prises en charge, consultez la [référence DDSQL][1].

Les exemples suivants utilisent les cellules de source de données `app_logs` et `access_logs` décrites dans la section [Ajouter une source de données BYOC](#add-a-byoc-logs-data-source). Remplacez les noms de tableau et d'attribut par les vôtres.

### Statistiques de latence par service {#latency-statistics-per-service}

Utilisez cette requête pour comparer les latences moyennes et maximales, ainsi que les percentiles de latence, entre les services.

```sql
SELECT service,
       COUNT(*) AS events,
       ROUND(AVG("@latency_ms"), 2) AS avg_ms,
       MAX("@latency_ms") AS max_ms,
       APPROX_PERCENTILE(0.95) WITHIN GROUP (ORDER BY "@latency_ms") AS p95_ms,
       APPROX_PERCENTILE(0.99) WITHIN GROUP (ORDER BY "@latency_ms") AS p99_ms
FROM app_logs
GROUP BY service
ORDER BY p99_ms DESC
```

### Regrouper les logs par latence {#bucket-logs-by-latency}

Utilisez cette requête pour regrouper les logs par plages de latence et compter les logs dans chaque plage.

```sql
SELECT CASE
         WHEN "@latency_ms" < 10 THEN 'a. under 10ms'
         WHEN "@latency_ms" < 100 THEN 'b. 10-100ms'
         WHEN "@latency_ms" < 1000 THEN 'c. 100ms-1s'
         ELSE 'd. over 1s'
       END AS latency_bucket,
       COUNT(*) AS events
FROM app_logs
GROUP BY CASE
         WHEN "@latency_ms" < 10 THEN 'a. under 10ms'
         WHEN "@latency_ms" < 100 THEN 'b. 10-100ms'
         WHEN "@latency_ms" < 1000 THEN 'c. 100ms-1s'
         ELSE 'd. over 1s'
       END
ORDER BY latency_bucket
```

### Taux d'erreur serveur par service {#server-error-rate-per-service}

Utilisez cette requête pour déterminer quels services renvoient la plus grande part de réponses 5xx.

```sql
SELECT service,
       COUNT(*) AS requests,
       SUM(CASE WHEN "@status_code" >= 500 THEN 1 ELSE 0 END) AS server_errors,
       ROUND(100.0 * SUM(CASE WHEN "@status_code" >= 500 THEN 1 ELSE 0 END) / COUNT(*), 2) AS error_pct
FROM access_logs
GROUP BY service
ORDER BY error_pct DESC
```

### Volume de logs par minute {#log-volume-per-minute}

Utilisez cette requête pour compter les logs par intervalles d'une minute et repérer les pics ou les chutes de volume.

```sql
SELECT DATE_TRUNC('minute', timestamp) AS minute,
       COUNT(*) AS events
FROM app_logs
GROUP BY DATE_TRUNC('minute', timestamp)
ORDER BY minute
```

### Classer les requêtes par agent utilisateur {#classify-requests-by-user-agent}

Utilisez cette requête pour regrouper les requêtes par type de client, comme les robots ou les appareils mobiles, en fonction de l'agent utilisateur.

```sql
SELECT CASE
         WHEN REGEXP_LIKE("@user_agent", 'bot|crawl|spider', 'i') THEN 'bot'
         WHEN REGEXP_LIKE("@user_agent", 'Android', 'i') THEN 'android'
         WHEN REGEXP_LIKE("@user_agent", 'iPhone|iPad', 'i') THEN 'ios'
         ELSE 'other'
       END AS client_type,
       COUNT(*) AS requests
FROM access_logs
GROUP BY CASE
         WHEN REGEXP_LIKE("@user_agent", 'bot|crawl|spider', 'i') THEN 'bot'
         WHEN REGEXP_LIKE("@user_agent", 'Android', 'i') THEN 'android'
         WHEN REGEXP_LIKE("@user_agent", 'iPhone|iPad', 'i') THEN 'ios'
         ELSE 'other'
       END
ORDER BY requests DESC
```

### Trois principaux hôtes par service {#top-three-hosts-per-service}

Utilisez cette requête pour classer les hôtes par volume de logs au sein de chaque service et renvoyer les trois premiers.

```sql
SELECT service, host, events
FROM (
  SELECT service,
         host,
         COUNT(*) AS events,
         ROW_NUMBER() OVER (PARTITION BY service ORDER BY COUNT(*) DESC) AS rn
  FROM app_logs
  GROUP BY service, host
) AS ranked
WHERE rn <= 3
ORDER BY service, events DESC
```

### Joindre les logs de deux clusters BYOC {#join-logs-from-two-byoc-logs-clusters}

Utilisez cette requête pour comparer la latence des applications d'un cluster au taux d'erreurs HTTP côté serveur d'un autre cluster.

```sql
SELECT a.service,
       ROUND(a.avg_latency_ms, 2) AS app_avg_latency_ms,
       x.server_error_pct
FROM (SELECT service, AVG("@latency_ms") AS avg_latency_ms
      FROM app_logs
      GROUP BY service) AS a
INNER JOIN
     (SELECT service,
             ROUND(100.0 * SUM(CASE WHEN "@status_code" >= 500 THEN 1 ELSE 0 END) / COUNT(*), 2) AS server_error_pct
      FROM access_logs
      GROUP BY service) AS x
  ON a.service = x.service
ORDER BY x.server_error_pct DESC
```

### Combiner des requêtes avec une expression de table commune {#combine-queries-with-a-common-table-expression}

Utilisez une expression de table commune (CTE) pour définir un résultat intermédiaire et l'interroger par son nom. Cette requête ne conserve que les services ayant plus de 100 logs.

```sql
WITH per_service AS (
  SELECT service, COUNT(*) AS events, AVG("@latency_ms") AS avg_ms
  FROM app_logs
  GROUP BY service
)
SELECT service, events, ROUND(avg_ms, 2) AS avg_ms
FROM per_service
WHERE events > 100
ORDER BY events DESC
```

## Limites et recommandations {#limitations-and-recommendations}

- Les champs calculés en ligne ne sont pas pris en charge. Pour dériver des valeurs, utilisez des expressions SQL dans une cellule d'analyse, telles que des instructions `CASE` ou des calculs arithmétiques.
- Les fonctions d'expression régulière et `UNNEST` peuvent dépasser le délai d'exécution sur des champs volumineux, tels que `message`. Appliquez-les à des attributs plus courts, tels que des URL ou des agents utilisateur.
- Pour utiliser des fonctions d'adresse réseau sur un attribut d'adresse IP, convertissez d'abord l'attribut en `inet`. Par exemple : `CAST("@client_ip" AS inet) << CAST('10.0.0.0/8' AS inet)`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/ddsql_reference/
[2]: /fr/notebooks/advanced_analysis/
[3]: https://app.datadoghq.com/notebook/list
[4]: https://app.datadoghq.com/logs
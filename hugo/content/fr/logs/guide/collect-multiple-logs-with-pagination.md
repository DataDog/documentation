---
further_reading:
- link: /logs/log_configuration/processors
  tag: Documentation
  text: Découvrez comment traiter vos logs
- link: /logs/log_configuration/parsing
  tag: Documentation
  text: En savoir plus sur le parsing
- link: /logs/live_tail/
  tag: Documentation
  text: Fonctionnalité de suivi en direct de Datadog
- link: /logs/explorer/
  tag: Documentation
  text: Découvrir comment explorer vos logs
- link: /logs/logging_without_limits/
  tag: Documentation
  text: Journalisation sans limites*
title: Collectez plusieurs logs avec la pagination
---
## Présentation {#overview}

Pour récupérer une liste de logs plus longue que le nombre maximal de logs que l'[Logs API][1] renvoie dans une réponse, utilisez la pagination. Le maximum est de `1000` logs pour l'API v1 et de `5000` logs pour l'API v2.

Vous pouvez récupérer des logs depuis votre site Datadog en envoyant une requête POST à l'endpoint d'API approprié. Assurez-vous de remplacer `<DATADOG_SITE>` dans l'URL par le domaine réel de votre site Datadog (`{{< region-param key="dd_site" >}}`).

{{< tabs >}}

{{% tab "API v1" %}}

Commencez par créer une requête pour récupérer vos logs pour un contexte donné, par exemple, pour une requête donnée dans un intervalle de temps défini :

```bash
curl -X POST "https://api.<DATADOG_SITE>/api/v1/logs-queries/list" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_CLIENT_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_CLIENT_APP_KEY}" \
-d '{
        "limit": 50,
        "query": "*",
        "sort": "desc",
        "time": {
            "from": "2019-08-06T00:00:00Z",
            "to": "2019-08-07T00:00:00Z"
        }
    }'
```

Exemple de résultat :

```json
{
  "logs": ["(...)"],
  "nextLogId": "AAAAAAAAAAAAAAAABBBBBBBBBBBBBBCCCCCCCCCCDDDDDDDDDD",
  "status": "done",
  "requestId": "cDdWYB0tAm1TYHFsQVZ2R05QWm9nQXx5cFM4aExkLVFPNlhZS21RTGxTUGZ3"
}
```

Le paramètre `logs` est un tableau d'objets Log et contient au maximum le nombre de logs défini par le paramètre `limit` de votre requête. Ce paramètre est égal à `50` par défaut, mais peut être configuré jusqu'à `1000`. Si le nombre de logs correspondant à votre requête est supérieur à `limit`, alors le paramètre `nextLogId` n'est pas égal à `null`.

**Lorsque le paramètre `nextLogId` renvoie une valeur autre que `null`, cela indique que la requête que vous avez saisie correspond à plus de logs que ceux renvoyés**.

Pour récupérer la page de logs suivante, renvoyez votre requête, mais cette fois avec le paramètre `startAt` qui prend la valeur `nextLogId` de l'appel précédent :

```bash
curl -X POST "https://api.<DATADOG_SITE>/api/v1/logs-queries/list" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_CLIENT_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_CLIENT_APP_KEY}" \
-d '{
        "limit": 1000,
        "query": "*",
        "startAt": "AAAAAAAAAAAAAAAABBBBBBBBBBBBBBCCCCCCCCCCDDDDDDDDDD",
        "sort": "desc",
        "time": {
            "from": "2019-08-06T00:00:00Z",
            "to": "2019-08-07T00:00:00Z"
        }
    }'
```

Ce qui renvoie ces résultats :

```json
{
  "logs": ["(...)"],
  "nextLogId": "EEEEEEEEEEEEEEEEFFFFFFFFFFFFFFGGGGGGGGGGHHHHHHHHHH",
  "status": "done",
  "requestId": "YVhETk5jQy1TQkDFSFjqU3fhQMh5QXx6M2pSUlA1ODhXNk5PT2NOSUVndThR"
}
```

Pour voir toutes les pages de vos logs, continuez à renvoyer votre requête en attribuant au paramètre `startAt` la valeur `nextLogId` de l'appel précédent. Lorsque le `nextLogId` renvoie `null`, vous avez récupéré toutes les pages de logs associées à votre requête.

**Notes** : Pour un meilleur contrôle des résultats de pagination, utilisez un paramètre `time` absolu - n'utilisez pas le mot-clé `now`.

{{% /tab %}}

{{% tab "API v2" %}}
Commencez par créer une requête pour récupérer vos logs pour un contexte donné, par exemple, pour une requête donnée dans un intervalle de temps défini :

```bash
curl -X POST "https://api.<DATADOG_SITE>/api/v2/logs/events/search" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_CLIENT_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_CLIENT_APP_KEY}" \
-d '{
      "filter":
              {
                "from": "2019-08-06T00:00:00Z",
                "to": "2019-08-07T00:00:00Z",
                "query": "@datacenter:us @role:db"
               },
      "page":
              {
                  "limit":50
        }
}'
```
Exemple de résultat :

```json
{
  "meta": {
    "page": {
      "after": "eyJhZnRlciI6IkFRQUFBWE4tV0ZVbzZFRGRnZ0FBQUFCQldFNHRWMFpwVG1jelgwRTJURjlaVjBGQlFRIn0"
    }
  },
  "data": [
    {
      "attributes": {"..."},
      "id": "AQAAAXN-WFUo6EDdggAAAABBWE4tV0ZpTmczX0E2TF9ZV0FBQQ",
      "type": "log"
    }
  ],
  "links": {
    "next": "https://api.datadoghq.com/api/v2/logs/events?filter%5Bto%5D=1595552587369&page%5Bcursor%5D=eyJhZnRlciI6IkFRQUFBWE4tV0ZVbzZFRGRnZ0FBQUFCQldFNHRWMFpwVG1jelgwRTJURjlaVjBGQlFRIn0&page%5Blimit%5D=1&filter%5Bfrom%5D=1595552579929"
  }
}
```
Le paramètre `data` est un tableau d'objets Log et contient au maximum le nombre de logs défini par le paramètre `limit` de votre requête. Ce paramètre est égal à `10` par défaut, mais peut être configuré jusqu'à `5000`.

Pour voir la page suivante de vos logs, continuez à renvoyer votre requête, mais incluez le paramètre `cursor` en lui attribuant la valeur `after` de l'appel précédent. Lorsque vous voyez que `data` renvoie `null`, vous avez récupéré toutes les pages de logs associées à votre requête.

```bash
curl -X POST https://api.<DATADOG_SITE>/api/v2/logs/events/search \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_CLIENT_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_CLIENT_APP_KEY}" \
-d '{
      "filter":
              {
                "from": "2019-08-06T00:00:00Z",
                "to": "2019-08-07T00:00:00Z",
                "query": "@datacenter:us @role:db"
               },
      "page":
              {
                  "cursor": "eyJhZnRlciI6IkFRQUFBWE4tV0ZVbzZFRGRnZ0FBQUFCQldFNHRWMFpwVG1jelgwRTJURjlaVjBGQlFRIn0",
                  "limit": 50
        }
}'
```
Ce qui renvoie ces résultats :

```json
{
  "meta": {
    "page": {
      "after": "eyJhZnRlciI6IkFRQUFBWE4tV0VsdzZFRGRnUUFBQUFCQldFNHRWMFV5UzJjelgwRTJURjlaY1d0QlFRIn0"
    }
  },
  "data": [
    {
      "attributes": {"..."},
      "id": "AQAAAXN-WElw6EDdgQAAAABBWE4tV0UyS2czX0E2TF9ZcWtBQQ",
      "type": "log"
    }
  ],
  "links": {
    "next": "https://api.datadoghq.com/api/v2/logs/events?filter%5Bto%5D=1595552587369&page%5Bcursor%5D=eyJhZnRlciI6IkFRQUFBWE4tV0VsdzZFRGRnUUFBQUFCQldFNHRWMFV5UzJjelgwRTJURjlaY1d0QlFRIn0&page%5Blimit%5D=10&filter%5Bfrom%5D=1595552579929"
  }
}
```

{{% /tab %}}

{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

*Logging without Limits est une marque déposée de Datadog, Inc.

[1]: /fr/api/v1/logs/#get-a-list-of-logs
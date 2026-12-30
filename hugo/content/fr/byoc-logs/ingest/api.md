---
aliases:
- /fr/cloudprem/ingest_logs/rest_api/
- /fr/cloudprem/ingest/api/
description: Découvrir comment intégrer BYOC for Logs à l'aide d'appels directs à
  l'API
further_reading:
- link: /byoc-logs/ingest_logs/datadog_agent/
  tag: Documentation
  text: Intégration du Datadog Agent
- link: /byoc-logs/ingest_logs/observability_pipelines/
  tag: Documentation
  text: Intégration Observability Pipelines
title: Envoyer des logs vers BYOC for Logs avec l'API REST
---
## Présentation {#overview}

Vous pouvez envoyer des logs vers BYOC (Bring Your Own Cloud) for Logs à l'aide d'appels API REST directs. Cette méthode est utile pour les intégrations personnalisées ou les scripts qui ne peuvent pas utiliser un Datadog Agent ou Observability Pipelines.

## API Datadog Logs {#datadog-logs-api}

**Endpoint** : `POST /api/v2/logs`<br>
**Content-Type** : `application/json`<br>
**Authentification** : clé d'API Datadog

```shell
curl -X POST "http://<RELEASE_NAME>-indexer.<NAMESPACE_NAME>.svc.cluster.local:7280/api/v2/logs" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: your-datadog-api-key" \
  -d '[
    {
      "message": "User login successful",
      "level": "info",
      "timestamp": "2024-01-15T10:30:00Z",
      "service": "auth-service",
      "host": "web-01",
      "tags": ["authentication", "success"]
    }
  ]'
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
---
aliases:
- /es/cloudprem/ingest_logs/rest_api/
- /es/cloudprem/ingest/api/
description: Aprenda a integrarse con BYOC for Logs mediante llamadas directas a la
  API
further_reading:
- link: /byoc-logs/ingest_logs/datadog_agent/
  tag: Documentación
  text: Integración del Datadog Agent
- link: /byoc-logs/ingest_logs/observability_pipelines/
  tag: Documentación
  text: Integración de Observability Pipelines
title: Envíe registros a BYOC for Logs con la API REST
---
## Descripción general {#overview}

Puede enviar registros a BYOC (Bring Your Own Cloud) for Logs mediante llamadas directas a la API REST. Este método es útil para integraciones personalizadas o scripts que no pueden usar un Datadog Agent u Observability Pipelines.

## API de Datadog Logs {#datadog-logs-api}

**Punto de conexión**: `POST /api/v2/logs`<br>
**Content-Type**: `application/json`<br>
**Autenticación**: clave de API de Datadog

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

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
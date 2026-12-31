---
aliases:
- /fr/cloudprem/ingest/
description: Configurer les sources de logs pour envoyer des données vers votre déploiement
  BYOC for Logs
title: Configurez l'ingestion de logs
---
## Présentation {#overview}

Après avoir installé et configuré BYOC (Bring Your Own Cloud) for Logs, vous devez configurer l'ingestion de logs pour commencer à envoyer des données de logs depuis vos applications et votre infrastructure. BYOC prend en charge plusieurs méthodes d'ingestion pour s'adapter à différentes architectures et exigences.

## Format de log pris en charge {#supported-log-format}

BYOC accepte les logs sous forme d'**objets JSON** envoyés à l'endpoint `/api/v2/logs`. Chaque corps de requête doit être un tableau JSON d'objets de log :

```json
[
  {"message": "First log entry", "service": "my-app", "level": "info"},
  {"message": "Second log entry", "service": "my-app", "level": "error"}
]
```

<div class="alert alert-info">
<strong>Le format NDJSON (JSON délimité par des retours à la ligne) n'est pas pris en charge.</strong> Si votre source de logs envoie un objet JSON par ligne sans encapsulation dans un tableau, utilisez Observability Pipelines pour reformater la charge utile avant de l'envoyer vers BYOC.
</div>

## Méthodes d'ingestion de logs {#log-ingestion-methods}

{{< whatsnext desc="Choisissez la méthode d'ingestion appropriée en fonction de votre infrastructure et de vos besoins :">}}
   {{< nextlink href="/byoc-logs/ingest/agent/" >}}Datadog Agent{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/ingest/observability_pipelines/" >}}Observability Pipelines{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/ingest/api/" >}}Intégration REST API{{< /nextlink >}}
{{< /whatsnext >}}

## Chemins d'ingestion supplémentaires {#additional-ingestion-paths}

### Datadog Lambda Forwarder {#datadog-lambda-forwarder}

Le [Datadog Lambda Forwarder][1] peut envoyer des logs AWS CloudWatch vers BYOC en définissant la variable d'environnement `DD_URL` sur votre endpoint BYOC :

```
DD_URL=<BYOC_LOGS_HOST>
```

Le Forwarder envoie les logs vers `https://<DD_URL>:443/api/v2/logs`. 

**Remarque :** La validation de la clé d'API (`/api/v1/validate`) est envoyée à Datadog SaaS (contrôlée par `DD_API_URL`), et non à BYOC. Cela signifie que vous avez besoin d'une clé d'API Datadog valide même lors du transfert vers BYOC.

### OpenTelemetry {#opentelemetry}

BYOC peut recevoir des logs provenant de collecteurs OpenTelemetry via Observability Pipelines. Consultez [Envoyer des logs OTel vers BYOC avec Observability Pipelines][2] pour obtenir les instructions de configuration.

[1]: /fr/serverless/libraries_integrations/forwarder/
[2]: /fr/byoc-logs/guides/send_otel_logs_observability_pipelines/
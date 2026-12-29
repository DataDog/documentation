---
aliases:
- /es/cloudprem/ingest/
description: Configure las fuentes de registros para enviar datos a su implementación
  de BYOC for Logs
title: Configure la ingesta de registros de BYOC Logs.
---
## Descripción general {#overview}

Después de instalar y configurar BYOC (Bring Your Own Cloud) for Logs, debe configurar la ingesta de registros para comenzar a enviar datos de registro desde sus aplicaciones e infraestructura. BYOC admite múltiples métodos de ingesta para adaptarse a diferentes arquitecturas y requisitos.

## Formato de registro admitido {#supported-log-format}

BYOC acepta registros como **objetos JSON** enviados al punto de conexión `/api/v2/logs`. Cada cuerpo de solicitud debe ser un arreglo JSON de objetos de registro:

```json
[
  {"message": "First log entry", "service": "my-app", "level": "info"},
  {"message": "Second log entry", "service": "my-app", "level": "error"}
]
```

<div class="alert alert-info">
<strong>NDJSON (JSON delimitado por nuevas líneas) no es compatible.</strong> Si su fuente de registros envía un objeto JSON por línea sin incluirlo en un arreglo, utilice Observability Pipelines para reformatear la carga útil antes de enviarla a BYOC.
</div>

## Métodos de ingesta de registros {#log-ingestion-methods}

{{< whatsnext desc="Elija el método de ingesta adecuado según su infraestructura y sus requisitos:">}}
   {{< nextlink href="/byoc-logs/ingest/agent/" >}}Datadog Agent{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/ingest/observability_pipelines/" >}}Observability Pipelines{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/ingest/api/" >}}Integración de REST API{{< /nextlink >}}
{{< /whatsnext >}}

## Rutas de ingesta adicionales {#additional-ingestion-paths}

### Datadog Lambda Forwarder {#datadog-lambda-forwarder}

El [Datadog Lambda Forwarder][1] puede enviar registros de AWS CloudWatch Logs a BYOC configurando la variable de entorno `DD_URL` con su punto de conexión de BYOC:

```
DD_URL=<BYOC_LOGS_HOST>
```

El Forwarder envía registros a `https://<DD_URL>:443/api/v2/logs`. 

**Nota:** La validación de la clave de API (`/api/v1/validate`) se envía a Datadog SaaS (controlada por `DD_API_URL`), no a BYOC. Esto significa que necesita una clave de API de Datadog válida incluso al reenviar a BYOC.

### OpenTelemetry {#opentelemetry}

BYOC puede recibir registros de colectores de OpenTelemetry a través de Observability Pipelines. Consulte [Enviar registros OTel a BYOC con Observability Pipelines][2] para obtener instrucciones de configuración.

[1]: /es/serverless/libraries_integrations/forwarder/
[2]: /es/byoc-logs/guides/send_otel_logs_observability_pipelines/
---
aliases:
- /es/serverless/google_cloud_run/containers_sidecar/
further_reading:
- link: https://www.datadoghq.com/blog/pubsub-cloud-run-tracing
  tag: Blog
  text: Rastree cargas de trabajo de Google Pub/Sub en Cloud Run con Datadog
title: Instrumentación con sidecar
type: multi-code-lang
---
Primero, configure la [integración de Datadog-Google Cloud][1] para recopilar métricas y registros de los servicios de Google Cloud. Recuerde agregar el `cloud asset viewer` rol a su cuenta de servicio y habilitar la API de Cloud Asset Inventory en Google Cloud.

Luego, seleccione su entorno de ejecución a continuación para obtener instrucciones sobre cómo instrumentar su aplicación:

{{% container-languages path="google_cloud_run/containers/sidecar" %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/integrations/google-cloud-platform/
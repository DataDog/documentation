---
title: Instrumentación de Cloud Run Jobs
type: multi-code-lang
---
Primero, configure la [integración de Datadog con Google Cloud][1] para recopilar métricas y registros de los servicios de Google Cloud. Recuerde agregar el rol `cloud asset viewer` a su cuenta de servicio y habilitar la API de Cloud Asset Inventory en Google Cloud.

Luego, seleccione su entorno de ejecución a continuación para obtener instrucciones sobre cómo instrumentar su aplicación:

{{% container-languages path="google_cloud_run/jobs" jobs="true" %}}

[1]: /es/integrations/google-cloud-platform/
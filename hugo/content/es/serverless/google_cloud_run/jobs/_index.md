---
title: Instrumentación de Cloud Run Jobs
type: multi-code-lang
---
Primero, configure la [integración de Datadog con Google Cloud][1] para recopilar métricas y registros de los servicios de Google Cloud. Recuerde agregar el rol `cloud asset viewer` a su cuenta de servicio y habilitar la API de Cloud Asset Inventory en Google Cloud.

Luego, instrumente su aplicación con una agent skill o manualmente.

Para usar una agent skill, pegue este prompt en su asistente de codificación, como Claude Code, Cursor o Codex, desde el directorio de su proyecto:

{{< code-block lang="text" >}}
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-instrument-cloud-run/SKILL.md, set up Datadog Serverless Monitoring for my Cloud Run jobs.
{{< /code-block >}}

La agent skill detecta sus trabajos de Cloud Run y aplica la configuración In-Container a la imagen de cada trabajo. Edita su código y configuración, pero no realiza la implementación.

Para instrumentar manualmente, seleccione su entorno de ejecución a continuación:

{{% container-languages path="google_cloud_run/jobs" jobs="true" %}}

[1]: /es/integrations/google-cloud-platform/
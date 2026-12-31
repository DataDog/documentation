---
further_reading:
- link: /integrations/google-cloud-run/
  tag: Documentación
  text: Integración con Google Cloud Run
- link: https://www.datadoghq.com/blog/collect-traces-logs-from-cloud-run-with-datadog/
  tag: Blog
  text: Recopile trazas, registros y métricas personalizadas de los servicios de Cloud
    Run
- link: /serverless/google_cloud_run/containers/in_container/
  tag: Documentación
  text: Instrumente su contenedor utilizando el enfoque in-container
- link: /serverless/google_cloud_run/containers/sidecar/
  tag: Documentación
  text: Instrumente su contenedor con el enfoque sidecar
- link: https://www.datadoghq.com/blog/instrument-cloud-run-with-datadog-sidecar/
  tag: Blog
  text: Instrumente las aplicaciones de Google Cloud Run con el nuevo sidecar del
    Datadog Agent
- link: /mcp_server/tools/#serverless_onboarding
  tag: Documentación
  text: 'Datadog MCP Server: herramienta serverless_onboarding'
title: Elección de un método de instrumentación para Containers
---
## Incorporación mediante agentes {#set-up-with-agentic-onboarding}

Utilice la incorporación mediante agentes para configurar el monitoreo de sus contenedores de Cloud Run con asistencia de IA. La incorporación mediante agentes detecta los marcos de trabajo de su proyecto, aplica la configuración necesaria en el lugar y verifica que los datos fluyan. Tres rutas complementarias utilizan la misma cuenta de Datadog:

- **Pup CLI**: Ejecute `pup setup` desde su terminal. No necesita su propio asistente de codificación o modelo de IA, por lo que la configuración no utiliza los tokens de su modelo.
- **Agent skill**: Proporcione a su asistente de codificación, como Claude Code, Cursor o Codex, un prompt que lo dirija a una skill de Datadog. No necesita el servidor MCP.
- **MCP Server**: Configúrelo desde su IDE a través de un asistente de codificación como Claude Code o Cursor.

{{< tabs >}}
{{% tab "CLI de Pup" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Esta función no es compatible con el <a href="/getting_started/site">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Ejecute `pup setup` en el directorio de su proyecto (requiere Node.js 22+). Vincula su cuenta de Datadog y luego instrumenta su servicio de Cloud Run:

```shell
npx @datadog/pup setup --product serverless --serverless-compute-type=gcp-cloud-run
```

Omita `--product` para ejecutar de forma interactiva, o agregue `--site` para dirigirse a su sitio de Datadog.

{{% /tab %}}
{{% tab "Agent skill" %}}

Pegue este prompt en su asistente de codificación, como Claude Code, Cursor o Codex, desde el directorio de su proyecto:

{{< code-block lang="text" >}}
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-instrument-cloud-run/SKILL.md, set up Datadog Serverless Monitoring for my Cloud Run services.
{{< /code-block >}}

La skill detecta cómo se despliegan sus servicios (Terraform, YAML de servicio o despliegues con gcloud y desde el código fuente) y aplica la configuración de Datadog correspondiente: el módulo de Terraform, el sidecar YAML, Datadog CLI o In-Container. Edita su código y configuración, pero no despliega los cambios, y solicita confirmación antes de que Datadog CLI realice cambios en los recursos activos.

{{% /tab %}}
{{% tab "MCP Server" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Esta función no es compatible con el <a href="/getting_started/site">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Utilice la herramienta [`serverless_onboarding`](https://docs.datadoghq.com/es/agentic_onboarding/?tab=serverlessmonitoring#mcp-server) del servidor Datadog MCP para configurar el monitoreo de sus contenedores de Cloud Run con asistencia de IA. Después de conectarse, pruebe con un mensaje como:

```
Help me monitor my GCP Cloud Run services with Datadog using Terraform.
```

{{% /tab %}}
{{< /tabs >}}

## Instrumentación manual {#manual-instrumentation}
Para instrumentar sus contenedores de Google Cloud Run con Datadog, elija una de las dos opciones:

{{% gcr-container-options %}}

- [**In-Container**][1]: Envuelve su contenedor de aplicación con el Datadog Agent. Elija esta opción para una configuración más sencilla, menor sobrecarga de costos y envío directo de registros.
- [**Sidecar**][2]: Implementa el Datadog Agent en un contenedor separado junto a su contenedor de aplicación. Elija esta opción si tiene varios contenedores en un solo servicio, si prefiere un aislamiento estricto del Datadog Agent o si tiene cargas de trabajo sensibles al rendimiento.

### Comparación: Instrumentación In-Container frente a sidecar {#comparison-in-container-versus-sidecar-instrumentation}

| Aspecto                        | In-Container                                               | Sidecar                                                                                                                                                      |
|-------------------------------|----------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Implementación                    | Un contenedor (su aplicación, envuelta con el Datadog Agent) | Dos contenedores (su aplicación, Datadog Agent)                                                                                                                    |
| Cambios en la imagen                 | Aumenta el tamaño de la imagen de la aplicación.                                | Sin cambios en la imagen de la aplicación.                                                                                                                                      |
| Sobrecarga de costos                 | Menor que sidecar (sin contenedor adicional).                  | vCPU/memoria adicional. La sobreasignación del sidecar desperdicia costos; la subasignación conduce a un escalado prematuro.                                                       |
| Registro                       | Acceso directo a stdout/stderr.                             | Volumen compartido + enrutamiento de la biblioteca de registro a un archivo de registro. Los errores no detectados requieren un manejo adicional, ya que no son manejados automáticamente por su biblioteca de registro. |
| Aislamiento de fallas             | En casos raros, los errores del Datadog Agent pueden afectar su aplicación.   | Las fallas del Datadog Agent están aisladas.                                                                                                                           |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/serverless/google_cloud_run/containers/in_container
[2]: /es/serverless/google_cloud_run/containers/sidecar
[3]: /es/agentic_onboarding/
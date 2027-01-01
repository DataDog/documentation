---
aliases:
- /es/serverless/installation/installing_the_library/
- /es/serverless/installation
- /es/serverless/aws_lambda/installation
further_reading:
- link: /serverless/configuration/
  tag: Documentación
  text: Configurar Serverless Monitoring
- link: /integrations/amazon_lambda/
  tag: Documentación
  text: Integración con AWS Lambda
- link: https://learn.datadoghq.com/courses/visibility-aws-lambda
  tag: Centro de aprendizaje
  text: Configurar AWS Lambda para Serverless Monitoring con Datadog
- link: /mcp_server/tools/#serverless_onboarding
  tag: Documentación
  text: 'Datadog MCP Server: herramienta serverless_onboarding'
title: Instrumentar aplicaciones de AWS Lambda
---
## Descripción general {#overview}

Instrumente sus aplicaciones de AWS Lambda con Datadog Lambda Extension para recopilar trazas, métricas mejoradas y métricas personalizadas. Datadog Lambda Extension es análoga al uso de Datadog Agent y los SDK de Datadog para infraestructura basada en servidor y aplicaciones.

{{< img src="serverless/serverless_tracing_installation_instructions.png" alt="Un diagrama que muestra cómo Datadog recibe telemetría de su aplicación de AWS Lambda instrumentada. Su aplicación Lambda, instrumentada con Datadog Lambda Library, envía registros, trazas, métricas mejoradas y métricas personalizadas a Datadog Lambda Extension, que luego envía estos datos a Datadog." style="width:100%;" >}}

## Inicio rápido {#quick-start}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Esta función no es compatible con el <a href="/getting_started/site">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Para comenzar, [regístrese para obtener una cuenta de Datadog][1] si aún no tiene una. Luego, siga el [flujo de instalación en la aplicación en Fleet Automation][8] para AWS Lambda para instrumentar sus funciones Lambda. Esta configuración de inicio rápido permite que sus funciones envíen métricas, registros y trazas en tiempo real a Datadog.

Hay una aplicación de muestra [disponible en GitHub][6] con instrucciones sobre cómo implementar con múltiples entornos de ejecución y herramientas de infraestructura como código.

El proceso de inicio rápido configura sus funciones Lambda sobre la marcha. Para instrumentar funciones Lambda de forma permanente, consulte las secciones a continuación para la incorporación mediante agentes o la instrumentación manual.

## Incorporación mediante agentes {#set-up-with-agentic-onboarding}

Utilice la incorporación mediante agentes para configurar el monitoreo de sus funciones Lambda con asistencia de IA. La incorporación mediante agentes detecta los marcos de trabajo de su proyecto, aplica la configuración necesaria en el lugar y verifica que los datos fluyan. Tres rutas complementarias utilizan la misma cuenta de Datadog:

- **Pup CLI**: Ejecute `pup setup` desde su terminal. No necesita su propio asistente de codificación o modelo de IA, por lo que la configuración no utiliza los tokens de su modelo.
- **Agent skill**: Proporcione a su asistente de codificación, como Claude Code, Cursor o Codex, un prompt que lo dirija a una skill de Datadog. No necesita el servidor MCP.
- **MCP Server**: Configúrelo desde su IDE a través de un asistente de codificación como Claude Code o Cursor.

{{< tabs >}}
{{% tab "CLI de Pup" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Esta función no es compatible con el <a href="/getting_started/site">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Ejecute `pup setup` en el directorio de su proyecto (requiere Node.js 22+). Vincula su cuenta de Datadog y luego instrumenta su función Lambda:

```shell
npx @datadog/pup setup --product serverless --serverless-compute-type=aws-lambda
```

Omita `--product` para ejecutar de forma interactiva, o agregue `--site` para dirigirse a su sitio de Datadog.

{{% /tab %}}
{{% tab "Agent skill" %}}

Pegue este prompt en su asistente de codificación, como Claude Code, Cursor o Codex, desde el directorio de su proyecto:

{{< code-block lang="text" >}}
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-instrument-lambda/SKILL.md, set up Datadog Serverless Monitoring for my AWS Lambda functions.
{{< /code-block >}}

La skill detecta cómo se despliegan sus funciones (Serverless Framework, AWS SAM, AWS CDK, Terraform, SST v3 o Datadog CLI) y aplica la configuración de Datadog correspondiente. Edita su código y configuración, pero no realiza el despliegue, y solicita confirmación antes de que Datadog CLI realice cambios en los recursos activos.

{{% /tab %}}
{{% tab "MCP Server" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Esta función no es compatible con el <a href="/getting_started/site">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Utilice la herramienta [`serverless_onboarding`](https://docs.datadoghq.com/es/agentic_onboarding/?tab=serverlessmonitoring#mcp-server) del servidor de Datadog MCP para configurar el monitoreo para sus funciones Lambda con asistencia de IA. Después de conectarse, pruebe con un mensaje como:

```
Help me monitor my AWS Lambda functions with Datadog.
```

{{% /tab %}}
{{< /tabs >}}

## Instrumentación manual {#manual-instrumentation}

{{< card-grid card_width="30%" image_width="200" >}}
  {{< image-card href="/serverless/installation/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/serverless/installation/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/serverless/installation/ruby/" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/serverless/installation/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/serverless/installation/go/" src="integrations_logos/go-metro.png" alt="Go" >}}
  {{< image-card href="/serverless/installation/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
{{< /card-grid >}}

## Requisitos de memoria {#memory-requirements}

Datadog Lambda Extension y el SDK de Datadog se ejecutan dentro de su función, por lo que se suman a la memoria que utiliza cada invocación. La sobrecarga varía según el entorno de ejecución. Por ejemplo, en Python, la extensión y el SDK utilizan en conjunto alrededor de 70 MB. Datadog no cambia el tamaño de memoria ni el tiempo de espera de su función. Una función con poco margen, como una que utiliza el valor predeterminado de AWS de 128 MB, puede quedarse sin memoria o agotar el tiempo de espera después de instrumentarla.

Datadog recomienda un tamaño de memoria de al menos 256 MB para las funciones instrumentadas. Si una función tiene menos de 256 MB de memoria, aumente su tamaño de memoria antes de instrumentarla. Después de instrumentar la función, verifique su uso de memoria y duración.

Las siguientes herramientas de instalación muestran una advertencia cuando instrumentan una función que tiene menos de 256 MB de memoria. Las herramientas aún instrumentan la función. Para silenciar la advertencia después de confirmar que una función tiene suficiente margen, utilice la opción para su herramienta:

| Herramienta | Opción para silenciar la advertencia | Predeterminado |
|---|---|---|
| [Datadog CLI][10] (`datadog-ci lambda instrument`) indicador | `--suppress-low-memory-warning`, o `"suppressLowMemoryWarning": true` en la sección `lambda` del archivo de configuración `datadog-ci.json` | `false` |
| [Plugin de Serverless Framework][11] configuración | `suppressLowMemoryWarning: true` bajo `custom.datadog` | `false` |
| [Construct de AWS CDK][12] (`DatadogLambda`) propiedad | `suppressLowMemoryWarning: true` (`suppress_low_memory_warning=True` en Python) | `false` |
| [Macro de CloudFormation][13] parámetro | `suppressLowMemoryWarning: true`, o la variable de entorno `DD_SUPPRESS_LOW_MEMORY_WARNING=true` en la función de macro | `false` |
| [Módulo de Terraform][14] (`terraform-aws-lambda-datadog`) variable | `suppress_low_memory_warning = true` | `false` |

El módulo de Terraform reporta la advertencia como una advertencia de verificación de Terraform. La macro de CloudFormation no puede devolver advertencias a la implementación, por lo que escribe la advertencia en los registros de CloudWatch de la función de macro.

Si una función no establece un tamaño de memoria, el constructo de AWS CDK, la macro de CloudFormation y el módulo de Terraform utilizan el valor predeterminado de AWS de 128 MB y muestran la advertencia. Serverless Framework utiliza un tamaño de memoria predeterminado de 1024 MB, por lo que el plugin de Serverless Framework no muestra la advertencia para estas funciones.

[La instrumentación remota][5] no advierte sobre las funciones con menos de 256 MB de memoria ni las omite. Para dejar estas funciones sin instrumentar, no las seleccione.

## Configuraciones avanzadas {#advanced-configurations}

Una vez que haya terminado con la instrumentación y haya configurado la recopilación de telemetría, puede usar [Configure Serverless Monitoring for AWS Lambda][3] para:

- conectar sus métricas, trazas y registros mediante etiquetas
- recopilar telemetría de recursos de AWS como API Gateway, AppSync y Step Functions
- capturar las cargas útiles de solicitud y respuesta para invocaciones individuales de Lambda
- vincular errores de sus funciones Lambda con su código fuente
- filtrar o depurar información confidencial de registros o trazas

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/signup/
[3]: /es/serverless/aws_lambda/configuration/
[4]: /es/serverless/aws_lambda/fips-compliance/
[5]: /es/serverless/aws_lambda/remote_instrumentation
[6]: https://github.com/DataDog/serverless-sample-app
[8]: https://app.datadoghq.com/fleet/install-agent/latest?platform=lambda
[9]: /es/mcp_server/tools/#serverless_onboarding
[10]: /es/serverless/libraries_integrations/cli/
[11]: /es/serverless/libraries_integrations/plugin/
[12]: /es/serverless/libraries_integrations/cdk/
[13]: /es/serverless/libraries_integrations/macro/
[14]: https://github.com/DataDog/terraform-aws-lambda-datadog
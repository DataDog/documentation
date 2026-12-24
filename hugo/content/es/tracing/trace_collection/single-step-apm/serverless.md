---
code_lang: serverless
code_lang_weight: 40
further_reading:
- link: /tracing/trace_collection/single-step-apm/compatibility/
  tag: Documentación
  text: Compatibilidad de la instrumentación de un solo paso
- link: /tracing/metrics/runtime_metrics/
  tag: Documentación
  text: Habilitar métricas de tiempo de ejecución
- link: /getting_started/tagging/unified_service_tagging/
  tag: Documentación
  text: Unified Service Tagging
title: Instrumentación de APM de un solo paso en Serverless
type: multi-code-lang
---
## Descripción general {#overview}

<div class="alert alert-info">La instrumentación de un solo paso para plataformas serverless está en versión preliminar.</div>

En las plataformas serverless compatibles, la instrumentación de un solo paso (SSI) utiliza la CLI de Datadog, Terraform o AWS CDK para agregar el sidecar del Datadog Agent e instalar el SDK de Datadog. No necesita cambiar el código de la aplicación ni reconstruir las imágenes de contenedor.

{{< skill-callout
    title="Configure APM con un Agent"
    text="Install the `dd-apm` skill in your AI coding agent for guided APM setup."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

## Habilite APM en sus aplicaciones {#enable-apm-on-your-applications}

<div class="alert alert-info">Antes de continuar, confirme que su entorno sea compatible revisando la <a href="/tracing/trace_collection/single-step-apm/compatibility/?tab=serverless">guía de compatibilidad de SSI</a>.</div>

Seleccione su plataforma serverless para obtener instrucciones de configuración:

{{< tabs >}}
{{% tab "Amazon ECS Fargate" %}}

### CLI de Datadog {#datadog-cli}

Almacene su [clave de API de Datadog][101] en AWS Secrets Manager, luego ejecute la [CLI de Datadog][102] desde [AWS CloudShell][106] o una shell local con credenciales de AWS:

```shell
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest ecs-fargate instrument \
  --task-definition <TASK_DEFINITION> \
  --region <AWS_REGION> \
  --api-key-secret-arn <SECRET_ARN> \
  --tracing inject \
  --language <LANGUAGE>
```

Establezca `DD_SITE` en {{< region-param key="dd_site" code="true" >}} (se establece de forma predeterminada en `datadoghq.com`). Pase `--ecs-service <SERVICE_NAME>` y `--cluster <CLUSTER_NAME>` para implementar la nueva revisión de definición de tarea en su servicio. Omita `--language` para habilitar la autodetección de múltiples lenguajes.

### Terraform {#terraform}

Utilice el [módulo de Terraform para Amazon ECS Fargate de Datadog][103] (`v1.3.0` o posterior) con `dd_apm` y `dd_apm_instrumentation`. Establezca `dd_site` en {{< region-param key="dd_site" code="true" >}}:

```hcl
module "ecs_fargate_task" {
  source  = "DataDog/ecs-datadog/aws//modules/ecs_fargate"
  version = "~> 1.3"

  dd_api_key = var.dd_api_key
  dd_site    = "<DATADOG_SITE>"
  dd_apm = {
    enabled = true
  }
  dd_apm_instrumentation = {
    language = "python" // java, js, dotnet, python, ruby, or php
  }

  family                = "<TASK_FAMILY>"
  container_definitions = jsonencode([/* ... */])
}
```

### AWS CDK {#aws-cdk}

Utilice [`datadog-cdk-constructs-v2`][104] (`v5.3.0` o posterior) con `apmInstrumentation`. Establezca `site` en {{< region-param key="dd_site" code="true" >}}:

```typescript
import { ContainerImage } from "aws-cdk-lib/aws-ecs";
import { DatadogECSFargate, TracerLanguage } from "datadog-cdk-constructs-v2";

const ecsDatadog = new DatadogECSFargate({
  apiKeySecret: secret,
  site: "<DATADOG_SITE>",
});

const taskDefinition = ecsDatadog.fargateTaskDefinition(
  this,
  "DatadogTask",
  { /* FargateTaskDefinitionProps */ },
  {
    apm: { isEnabled: true },
    apmInstrumentation: {
      language: TracerLanguage.NODEJS, // JAVA, NODEJS, DOTNET, PYTHON, RUBY, or PHP
    },
  },
);

taskDefinition.addContainer("app", {
  image: ContainerImage.fromRegistry("<CONTAINER_IMAGE>"),
});
```

Para obtener la configuración completa, los permisos de IAM, la recopilación de registros y las opciones de configuración, consulte la [documentación de Amazon ECS en AWS Fargate][105].

[101]: https://app.datadoghq.com/organization-settings/api-keys
[102]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-ecs-fargate
[103]: https://registry.terraform.io/modules/DataDog/ecs-datadog/aws/latest/submodules/ecs_fargate
[104]: https://github.com/DataDog/datadog-cdk-constructs/tree/main/src/ecs/fargate
[105]: /es/integrations/ecs_fargate/
[106]: https://console.aws.amazon.com/cloudshell/home

{{% /tab %}}

{{% tab "Google Cloud Run" %}}

### CLI de Datadog {#datadog-cli-1}

Después de implementar su servicio de Cloud Run, ejecute la [CLI de Datadog][201] desde [Google Cloud Shell][205] o una shell local con credenciales de GCP:

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest cloud-run instrument \
  -p <GCP_PROJECT> \
  -r <GCP_REGION> \
  -s <SERVICE_NAME> \
  --tracing inject \
  --language <LANGUAGE>
```

Establezca `DD_SITE` en {{< region-param key="dd_site" code="true" >}} (se establece de forma predeterminada en `datadoghq.com`). Omita `--language` para habilitar la autodetección de múltiples lenguajes.

### Terraform {#terraform-1}

Utilice el [módulo de Terraform para Cloud Run de Datadog][202] (`v2.3.0` o posterior) con `datadog_apm_instrumentation`. Establezca `datadog_site` en {{< region-param key="dd_site" code="true" >}}:

```hcl
module "cloud_run_service" {
  source  = "DataDog/cloud-run-datadog/google"
  version = "~> 2.3"

  name     = "<SERVICE_NAME>"
  location = "<GCP_REGION>"

  datadog_api_key = var.dd_api_key
  datadog_site    = "<DATADOG_SITE>"
  datadog_apm_instrumentation = {
    language = "python" // java, js, dotnet, python, ruby, or php
  }

  template = {
    containers = [{
      image = "<CONTAINER_IMAGE>"
      ports = {
        container_port = 8080 // Replace with your application's port
      }
    }]
  }
}
```

De forma predeterminada, SSI en Cloud Run copia el rastreador en un volumen en memoria, lo que añade una sobrecarga de memoria por instancia y un retraso en el arranque en frío. Para usar un volumen de disco efímero de 10 GiB en su lugar, establezca `--tracer-volume-medium disk` en la CLI o `volume_medium = "DISK"` en `datadog_apm_instrumentation`. Los volúmenes de disco efímero requieren el entorno de ejecución de segunda generación y la etapa de lanzamiento `BETA`.

Para obtener la configuración completa, los requisitos previos y los detalles por lenguaje, consulte la [documentación de instrumentación sidecar de Google Cloud Run][203] y la [documentación de funciones de Cloud Run][204].

[201]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-cloud-run
[202]: https://registry.terraform.io/modules/DataDog/cloud-run-datadog/google/latest
[203]: /es/serverless/google_cloud_run/containers/sidecar/
[204]: /es/serverless/google_cloud_run/functions/
[205]: https://shell.cloud.google.com/

{{% /tab %}}

{{% tab "Azure Container Apps" %}}

### CLI de Datadog {#datadog-cli-2}

Ejecute la [CLI de Datadog][301] desde [Azure Cloud Shell][304] o una shell local autenticada con Azure (por ejemplo, después de `az login`):

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest container-app instrument \
  --subscription-id <SUBSCRIPTION_ID> \
  --resource-group <RESOURCE_GROUP> \
  --name <CONTAINER_APP_NAME> \
  --tracing inject \
  --language <LANGUAGE>
```

Establezca `DD_SITE` en {{< region-param key="dd_site" code="true" >}} (se establece de forma predeterminada en `datadoghq.com`). Omita `--language` para habilitar la detección automática de múltiples lenguajes.

### Terraform {#terraform-2}

Utilice el [módulo de Terraform para Azure Container Apps de Datadog][302] (`v1.3.0` o posterior) con `datadog_apm_instrumentation`. Establezca `datadog_site` en {{< region-param key="dd_site" code="true" >}}:

```hcl
module "container_app" {
  source  = "DataDog/container-app-datadog/azurerm"
  version = "~> 1.3"

  name                         = "<CONTAINER_APP_NAME>"
  resource_group_name          = "<RESOURCE_GROUP>"
  container_app_environment_id = azurerm_container_app_environment.example.id
  revision_mode                = "Single"

  datadog_api_key = var.dd_api_key
  datadog_site    = "<DATADOG_SITE>"
  datadog_apm_instrumentation = {
    language = "python" // java, js, dotnet, python, ruby, or php
  }

  template = {
    container = [{
      name   = "main"
      image  = "<CONTAINER_IMAGE>"
      cpu    = 0.5
      memory = "1Gi"
    }]
  }
}
```

La instrumentación automática puede aumentar los retrasos en el arranque en frío cuando su Container App se escala a cero. Para conocer los pasos completos de configuración e integración con Azure, consulte la [documentación de Azure Container Apps][303].

[301]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-container-app
[302]: https://registry.terraform.io/modules/DataDog/container-app-datadog/azurerm/latest
[303]: /es/serverless/azure_container_apps/
[304]: https://portal.azure.com/#cloudshell/

{{% /tab %}}

{{% tab "Azure App Service (Linux Code)" %}}

Utilice la CLI de Datadog para configurar SSI en Azure App Service. No se admiten Terraform ni Bicep.

Ejecute la [CLI de Datadog][401] desde [Azure Cloud Shell][403] o una shell local autenticada con Azure (por ejemplo, después de `az login`):

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest aas instrument \
  -s <SUBSCRIPTION_ID> \
  -g <RESOURCE_GROUP> \
  -n <APP_SERVICE_NAME> \
  --apm-enabled
```

Establezca `DD_SITE` en {{< region-param key="dd_site" code="true" >}} (se establece de forma predeterminada en `datadoghq.com`). La CLI detecta la pila de tiempo de ejecución configurada de su aplicación web (`linuxFxVersion`) e instala el SDK de Datadog correspondiente a través del sitio SCM (Kudu) de la aplicación. La instrumentación persiste a través de las implementaciones de código.

La instrumentación automática puede aumentar los tiempos de implementación en Azure App Service. Para obtener la configuración completa, los requisitos previos y las instrucciones de instrumentación manual, consulte la [documentación de Azure App Service - Linux Code][402].

[401]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-aas
[402]: /es/serverless/azure_app_service/linux_code/
[403]: https://portal.azure.com/#cloudshell/

{{% /tab %}}
{{< /tabs >}}

### Inyección de un solo lenguaje y de múltiples lenguajes {#single-language-and-multi-language-injection}

En plataformas de contenedores (Amazon ECS Fargate, Google Cloud Run y Azure Container Apps), un contenedor `datadog-tracer` copia el SDK en un volumen compartido antes de que se inicie su aplicación:

- **Inyección de un solo lenguaje (recomendada)**: Especifique el lenguaje con `--language` en la CLI de Datadog, `language` en Terraform o `TracerLanguage` en AWS CDK. La inyección de un solo lenguaje copia una imagen de rastreador de un solo lenguaje para reducir la latencia de inicio y la sobrecarga de memoria. La inyección de un solo lenguaje también le permite fijar la versión del rastreador (`--tracer-version`, `tracer_version` o `tracerVersion`) o seleccionar `musl` para imágenes basadas en Alpine (`--tracer-libc`, `tracer_libc` o `tracerLibc`).
- **Detección automática de múltiples lenguajes (solo CLI de Datadog)**: Omita `--language` con `--tracing inject` para copiar una imagen composite del rastreador que detecta el entorno de ejecución al iniciarse. La detección automática evita especificar un lenguaje por servicio, a costa de una imagen más grande, una mayor sobrecarga de memoria y arranques en frío más lentos.

Go no es compatible con SSI en plataformas serverless. Instale `dd-trace-go` en la imagen de su aplicación en su lugar.

## Verifique la instalación {#verify-the-installation}

1. Confirme que su definición de tarea, revisión o aplicación web actualizada esté implementada y en ejecución.
1. Envíe tráfico a su aplicación.
1. Confirme que su servicio y sus trazas aparecen en la [página de servicios de APM][1].

## Configurar etiquetas de servicio unificadas {#configure-unified-service-tags}

Las etiquetas de servicio unificadas (UST) correlacionan trazas, métricas y registros en todo Datadog. Configure `service`, `env` y `version` con su herramienta de instrumentación (`--service` o `--service-tag`, `--env` y `--version` en la CLI de Datadog, o los parámetros equivalentes de Terraform y AWS CDK). Consulte [Unified Service Tagging][2].

## Habilitar productos y funciones que dependen del SDK {#enable-sdk-dependent-products-and-features}

Después de que SSI cargue el SDK de Datadog, habilite productos adicionales que dependan del SDK configurando variables de entorno en su contenedor de aplicación o aplicación web:

{{< ssi-products >}}

## Eliminar la instrumentación de APM de un solo paso {#remove-single-step-apm-instrumentation}

Para eliminar tanto la instrumentación de APM de un solo paso como el sidecar del Datadog Agent:
- **Datadog CLI**: Ejecute el comando `uninstrument` correspondiente (`ecs-fargate uninstrument`, `cloud-run uninstrument`, `container-app uninstrument` o `aas uninstrument`) con los mismos especificadores de destino.
- **Terraform o AWS CDK**: Reemplace el módulo o constructo de Datadog con el recurso de nube subyacente y vuelva a desplegar.

## Cambiar a la instrumentación manual del SDK {#switch-to-manual-sdk-instrumentation}

Para configuraciones avanzadas como la [instrumentación personalizada][4] o para reducir la sobrecarga de inicio, desactive la inyección automática del SDK e [instale el SDK de Datadog manualmente][5]. El sidecar del Datadog Agent permanece en su lugar y continúa recibiendo trazas de su aplicación. Para desactivar la inyección del SDK:

| Plataforma | Datadog CLI | Terraform o AWS CDK |
| --- | --- | --- |
| **Amazon ECS Fargate** | Vuelva a ejecutar `ecs-fargate instrument` sin `--tracing inject` (o con `--tracing manual`) y despliegue la nueva revisión | Elimine `dd_apm_instrumentation` (Terraform) o `apmInstrumentation` (CDK) y vuelva a desplegar |
| **Google Cloud Run** | Vuelva a ejecutar `cloud-run instrument` con `--tracing manual` | Elimine `datadog_apm_instrumentation` y ejecute `terraform apply` |
| **Azure Container Apps** | Vuelva a ejecutar `container-app instrument` con `--tracing manual` | Elimine `datadog_apm_instrumentation` y ejecute `terraform apply` |
| **Azure App Service (Linux Code)** | Vuelva a ejecutar `aas instrument` sin `--apm-enabled` | No aplicable |

## Solución de problemas {#troubleshooting}

Si las trazas no aparecen en unos minutos:
- En plataformas de contenedores, inspeccione los registros del contenedor `datadog-tracer` y del contenedor sidecar del Datadog Agent para detectar errores de copia o de inicio.
- En Azure App Service (Linux Code), verifique que el sitio SCM (Kudu) de la aplicación sea accesible y revise los registros de la aplicación.
- Revise la [guía de solución de problemas de SSI][3].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/apm/services
[2]: /es/getting_started/tagging/unified_service_tagging/
[3]: /es/tracing/trace_collection/single-step-apm/troubleshooting/
[4]: /es/tracing/trace_collection/custom_instrumentation/
[5]: /es/tracing/trace_collection/dd_libraries/
---
aliases:
- /es/agentic_onboarding/setup/
- /es/product_analytics/agentic_onboarding/
- /es/real_user_monitoring/application_monitoring/agentic_onboarding/
- /es/security/application_security/agentic_onboarding/
description: Configure Datadog con la CLI de Pup, el Datadog MCP Server o las habilidades
  para agentes de codificación de IA.
further_reading:
- link: https://github.com/datadog-labs/agent-skills
  tag: GitHub
  text: Habilidades de Datadog para agentes de IA
- link: https://www.datadoghq.com/blog/serverless-agentic-onboarding/
  tag: Blog
  text: Instrumente aplicaciones Serverless con Agentic Onboarding.
- link: https://www.datadoghq.com/blog/agentic-onboarding/
  tag: Blog
  text: Permita que su agente de IA configure Datadog con Agentic Onboarding
title: Agentic Onboarding
---
## Descripción general {#overview}

Agentic Onboarding is a set of AI-driven tools that automate instrumentación de Datadog for your applications and infrastructure:

- [CLI de Pup](#pup-cli): Configure Datadog desde una terminal con `pup setup`, sin un asistente de codificación.
- [Datadog MCP Server](#mcp-server): Configure Datadog a través de un asistente de codificación (como Claude Code o Cursor), que maneja la detección y configuración del framework desde su IDE.
- [Habilidades para agentes](#agent-skills): Agregue instrucciones de Datadog a su agente de codificación para que pueda configurar Datadog a partir de un objetivo expresado en lenguaje sencillo y realizar otras tareas de Datadog.

Estas rutas son complementarias y utilizan la misma cuenta de Datadog. Por ejemplo, puede instalar el Datadog MCP Server en su IDE y ejecutar la CLI en una terminal.

## CLI de Pup {#pup-cli}

La [CLI de Pup][20] configura Datadog desde su terminal. No necesita su propio asistente de codificación o modelo de IA, por lo que la configuración no utiliza los tokens de su modelo. Utilice la CLI cuando:

- No tiene acceso a su propio asistente de codificación o modelo de IA.
- No quiere gastar los tokens de su modelo en la configuración.
- No quiere instalar un servidor MCP.
- Necesita crear una cuenta de Datadog, algo que la configuración mediante MCP no admite.

La CLI de Pup puede:

- Crear una cuenta de Datadog de principio a fin desde la terminal
- Vincular una cuenta de Datadog existente a su entorno local
- Instrumentar infraestructura local como código (Terraform, Helm, Kustomize, Ansible, Pulumi, manifiestos de Kubernetes sin procesar, archivos de Docker Compose) editando archivos en el lugar
- Instrumentar código de aplicación local agregando la inicialización y configuración del SDK para los frontends y backends compatibles

### Requisitos previos {#prerequisites}

- Node.js 22 o posterior. `pup setup` ejecuta el paquete de configuración de Datadog con `npx`, por lo que necesita Node.js incluso si instaló Pup con Homebrew o un binario precompilado.

### Productos compatibles {#supported-products}

La CLI de Pup puede configurar los siguientes productos. Pase el valor de la columna `--product` a la opción `--product`:

| Product | `--product` |
|---------|------------|
| Agent Observability | `llm-obs` |
| Amazon ECS | `ecs` |
| App and API Protection | `app_and_api_protection` |
| Code Coverage | `ci_code_coverage` |
| Docker | `docker` |
| Error Tracking | `error-tracking` |
| Infrastructure Monitoring (Kubernetes) | `infra-monitoring` |
| Linux | `linux` |
| OpenTelemetry | `otel` |
| Product Analytics | `product-analytics` |
| Real User Monitoring (RUM) | `rum` |
| Serverless Monitoring | `serverless` |
| Studio | `studio` |
| Test Optimization | `test-optimization` |

#### Opciones específicas del producto {#product-specific-flags}

Algunos productos aceptan opciones adicionales y opcionales junto con `--product`. Cada opción toma un valor:

| `--product` | Opciones |
|-------------|-------|
| `ci_code_coverage`, `llm-obs`, `serverless`, `test-optimization` | `--api-key`: Clave de API de Datadog. |
| `docker` | `--products`: Productos separados por comas para habilitar: `infra`, `apm`, `logs`. El valor predeterminado son los tres.<br>`--library-versions`: Versiones de la biblioteca de Tracer, como `java:v1,python:v4`.<br>`--env`: Etiqueta de entorno. Establece `DD_ENV`. |
| `ecs` | `--ecs-launch-type`: `fargate` o `ec2`.<br>`--ecs-deployment-method`: `cli`, `terraform`, `cdk` o `cloudformation`. |
| `error-tracking`, `product-analytics`, `rum`, `studio` | `--rum-application-id` (alias: `--app-id`): ID de aplicación de RUM. |
| `infra-monitoring` | `--enabled-products` (alias: `--k8s-products`): Productos separados por comas para habilitar, como `infrastructure,logs,apm,otel`.<br>`--k8s-distro`: Distribución de Kubernetes, como `gke`, `eks`, `aks` o `minikube`.<br>`--k8s-cluster-name`: Nombre del clúster.<br>`--k8s-env-name`: Etiqueta de entorno.<br>`--k8s-library-versions`: Versiones de la biblioteca de Tracer, como `java:v1,python:v4`.<br>`--k8s-target-namespaces`: Espacios de nombres separados por comas para incluir.<br>`--k8s-disabled-namespaces`: Espacios de nombres separados por comas para excluir.<br>`--k8s-registry`: Registro de contenedores para imágenes de Datadog, como un espejo o un registro privado. |
| `linux` | `--products`: Productos separados por comas para habilitar: `infra`, `apm`, `logs`, `otel`. El valor predeterminado es `infra,apm,logs`.<br>`--env`: Etiqueta de entorno. Establece `DD_ENV`. |
| `llm-obs` | `--llm-obs-app`: Nombre de la aplicación LLM. Establece `DD_LLMOBS_ML_APP`. |
| `product-analytics`, `rum` | `--rum-client-token`: Token de cliente RUM. |
| `rum` | `--rum-framework`: `react`, `vue`, `angular`, `nextjs`, `browser`, `react-native` o `expo`. |
| `serverless` | `--serverless-compute-type`: `aws-lambda`, `gcp-cloud-run`, `gcp-cloud-run-functions` o `azure-container-apps`.<br>`--serverless-runtime`: `nodejs`, `python`, `java`, `ruby`, `dotnet`, `go` o `php` (`php` solo es compatible con Cloud Run y Container Apps).<br>`--development-framework`: `aws-cdk`, `aws-sam`, `serverless-framework`, `terraform`, `ci` o `other`.<br>`--use-otel true`: Instrumente con el SDK de OpenTelemetry y envíe los datos directamente a la ingesta OTLP de Datadog. |

Por ejemplo:

```shell
npx @datadog/pup setup --site datadoghq.com --product ecs --ecs-launch-type fargate --ecs-deployment-method terraform
```

### Ejecute el comando de configuración {#run-the-setup-command}

Ejecute `pup setup` con `npx`, pasando `--site` para apuntar a su [sitio de Datadog][16] ({{< region-param key=dd_site code="true" >}}). No necesita instalar Pup primero, porque `npx` lo descarga. Si Pup ya está [instalado][20], ejecute `pup setup` directamente en lugar de `npx @datadog/pup setup`, usando las mismas opciones.

Si ha iniciado sesión con [`pup auth login`][22], `pup setup` utiliza ese inicio de sesión.

Tiene dos opciones, dependiendo de si ya tiene una cuenta de Datadog:

   {{< tabs >}}
   {{% tab "Configuración interactiva" %}}
1. Utilice esta opción si no tiene una cuenta de Datadog, o si desea que la CLI recomiende productos basados en el análisis de su código. La CLI lo guía a través de la configuración de la cuenta, el análisis del repositorio y las recomendaciones de productos.

   ```shell
   npx @datadog/pup setup --site datadoghq.com
   ```
   Reemplace el valor de `--site` con el sitio de Datadog para su cuenta: ({{< region-param key=dd_site code="true" >}}).

1. Presione <kbd>Enter</kbd> en la pantalla de bienvenida y elija si tiene una cuenta de Datadog. Se abre un navegador para OAuth (o para la creación de una cuenta si aún no tiene una). Complete el flujo y otorgue acceso a su cuenta de Datadog.
1. Ingrese la ruta al repositorio que desea instrumentar.
1. Con su consentimiento, la CLI analiza el repositorio en modo de solo lectura para detectar su stack.
1. Según el stack detectado, la CLI recomienda hasta tres productos de Datadog compatibles. Las recomendaciones están seleccionadas de forma predeterminada. Deseleccione recomendaciones individuales, confirme la selección o elija **Ver todas las opciones de configuración** para usar la lista completa de opciones de configuración en su lugar.
   
   {{% /tab %}}
   
   {{% tab "Configuración directa" %}}
1. Utilice esta opción si ya tiene una cuenta de Datadog y sabe qué producto desea instalar. Agregue la bandera `--product` para ir directamente a la configuración y omitir el análisis del repositorio y las recomendaciones de productos.

   ```shell
   npx @datadog/pup setup --site datadoghq.com --product <PRODUCT>
   ```

   - Reemplace el valor de `--site` con el sitio de Datadog para su cuenta: ({{< region-param key=dd_site code="true" >}}).
   - Reemplace `<PRODUCT>` con uno de los productos enumerados en la sección [Productos compatibles](#supported-products).
   - Si lo desea, agregue cualquiera de las [opciones específicas del producto](#product-specific-flags) para ese producto.

1. Presione <kbd>Enter</kbd> en la pantalla de bienvenida y elija si tiene una cuenta de Datadog. Se abre un navegador para OAuth (o para la creación de una cuenta si aún no tiene una). Complete el flujo y otorgue acceso a su cuenta de Datadog.

   {{% /tab %}}
   {{< /tabs >}}

#### Configure y verifique su configuración {#configure-and-verify-your-setup}

1. Si la CLI no puede generar recomendaciones o no encuentra una coincidencia sólida para su repositorio, lo dirige a la lista completa de opciones de configuración.
   {{< img src="agentic_onboarding/product-selection.png" alt="CLI menu 'What would you like to set up?' agrupados por infraestructura y Backend monitoring, Frontend Monitoring, LLM-Based applications y CI Testing." style="width:80%;" >}}
1. La CLI detecta los frameworks de su proyecto, aplica la configuración requerida y aprovisiona las variables de entorno necesarias. El progreso se informa etapa por etapa.
   {{< img src="agentic_onboarding/setup-example.png" alt="CLI que muestra 'Instrumenting your app, etapa 1 de 3: Datadog RUM (Real User Monitoring)' con pasos de progreso." style="width:80%;" >}}
1. Cuando se completa la configuración, la CLI lista los productos que instrumentó y proporciona enlaces a la interfaz de usuario de Datadog para verificar los datos entrantes.

1. Commit los cambios en su repositorio. Puede editar las variables de entorno de Datadog (claves de API, ID de aplicación) para su entorno específico.

Una vez que la CLI finaliza, consulte la sección [Próximos pasos](#next-steps) para confirmar que los datos están fluyendo.

### Modo headless {#headless-mode}

El modo headless está diseñado para configuraciones desatendidas. Un agente de codificación de IA, un trabajo de CI o un script pueden ejecutar la CLI directamente en su repositorio y completar la instrumentación de Datadog por sí mismos. No es necesario que una persona esté presente para aprobar mensajes o realizar elecciones interactivas.

El modo sin interfaz se activa automáticamente cuando un [agente de codificación de IA compatible][21] inicia `pup setup`, o cuando no hay una terminal interactiva, como en un trabajo de CI. Para habilitarlo manualmente, agregue `--headless`:

```shell
DD_API_KEY=<API_KEY> DD_APP_KEY=<APP_KEY> \
  npx @datadog/pup setup \
  --headless \
  --site datadoghq.com \
  --product rum
```

En el modo sin interfaz:

- `--site` es opcional. Si lo omite, `pup setup` utiliza la variable de entorno `DD_SITE`, luego el sitio de su sesión de Pup o de su archivo de configuración, y después `datadoghq.com`.
- `--product` es opcional. Si lo omite, `pup setup` analiza el repositorio y configura el producto más recomendado. Para ver las recomendaciones sin cambiar nada, agregue `--recommend-only`; el comando las muestra en formato JSON y termina.

El modo sin interfaz inicia sesión con la primera de estas opciones que esté disponible:

1. Su inicio de sesión de Pup, o la variable de entorno `DD_ACCESS_TOKEN`. Si alguno está presente, `pup setup` ignora `DD_API_KEY` y `DD_APP_KEY`.
1. Las [variables de entorno][19] `DD_API_KEY` y `DD_APP_KEY`. Proporcione ambas variables juntas.
1. OAuth del navegador. El comando de configuración abre un navegador para que pueda iniciar sesión. Este es el único paso del modo sin interfaz que requiere la intervención del usuario y necesita un callback de localhost. En máquinas remotas o ejecuciones totalmente desatendidas, utilice una de las otras opciones.

Al ejecutar `pup setup` en modo sin interfaz, usted confirma que la carga del código fuente y la ejecución automática de comandos están autorizadas para el proyecto de destino. Esto se aplica tanto si agrega `--headless` como si el modo sin interfaz se activa automáticamente.

## MCP Server {#mcp-server}

El Datadog MCP Server expone el conjunto de herramientas `onboarding` a cualquier asistente de codificación compatible con MCP. Después de instalar y autenticar el servidor, instrumenta un proyecto escribiendo un one-line prompt. El Agent lee su código, llama a las herramientas MCP (con su permiso), aplica cambios y verifica el resultado.

### Prerequisites {#prerequisites-1}

- Un asistente de codificación compatible con MCP, como [Claude Code][17] o [Cursor][18]
- Una cuenta de Datadog

### Frameworks soportados {#supported-frameworks}

| Product | Frameworks |
|---------|------------|
| Error Tracking, RUM, Product Analytics | Android, Angular, iOS, Next.js, React, Svelte, Vanilla JS, Vue |
| Kubernetes Observability | Helm, Kustomize, raw manifests, Terraform, Pulumi, Ansible (en GKE, EKS, AKS, minikube y otros como kind, k3s y OpenShift) |
| Docker Observability | `docker-compose` and sidecar (`docker run`) deployments; Terraform, Ansible, and other IaC (Pulumi, CloudFormation, Puppet, Chef) |
| Linux Observability | Terraform, Ansible, other IaC (Pulumi, CloudFormation, Puppet, Chef), and plain-shell install |
| Serverless Monitoring (AWS Lambda) | AWS SAM, AWS CDK, Serverless Framework, Terraform, `datadog-ci lambda instrument` |
| Serverless Monitoring (GCP Cloud Run and Cloud Run Functions) | Terraform, `gcloud run deploy`, Cloud Run YAML, Dockerfile, Gen 2 `gcloud functions deploy` |
| Serverless Monitoring (Azure Container Apps) | Terraform, Bicep, ARM template, `azure.yaml` (azd), `az containerapp` CLI |
| Agent Observability | OpenAI, Anthropic, LangChain, Vercel AI SDK (auto-detected from project dependencies) |
| OpenTelemetry | Node.js / server-side TS, Browser JS / React / Vite, Python (Django, Flask, FastAPI), Java, Go |
| App and API Protection | Python, Node.js, Java, Go, Ruby, .NET, PHP, and proxies (Envoy, HAProxy) for Linux, Windows, Kubernetes, Docker, GCP Cloud Run, and AWS Lambda, AWS Fargate/ECS |
| Code Coverage, Test Optimization | Jest, Vitest, Mocha, Playwright, Cypress, pytest, unittest, JUnit, TestNG, RSpec, minitest, xUnit, NUnit, MSTest v2, `go test`, XCTest / Swift Testing |

### Paso 1: Instalar el MCP Server {#step-1-install-the-mcp-server}

{{< tabs >}}
{{% tab "Claude Code" %}}
En una sesión activa de Claude Code, ejecute:

   <pre><code>claude mcp add --transport http datadog-onboarding-{{< region-param key="dd_datacenter_lowercase" >}} "{{< region-param key="mcp_server_endpoint" >}}?toolsets=onboarding"</code></pre>
{{% /tab %}}

{{% tab "Cursor" %}}
**Option 1: Install deeplink (recommended)**

Haga clic en el install deeplink para su [sitio de Datadog][1], luego confirme {{< ui >}}Install{{< /ui >}} para el `datadog-onboarding-{{< region-param key="dd_datacenter_lowercase" >}}` server cuando Cursor se abra.

   <pre><code>{{< region-param key="cursor_mcp_install_deeplink" >}}</code></pre>

**Option 2: Manual configuration**

Add the Datadog MCP Server to `~/.cursor/mcp.json`:

<pre><code>{
  "mcpServers": {
    "datadog-onboarding-{{< region-param key="dd_datacenter_lowercase" >}}": {
      "url": "{{< region-param key="mcp_server_endpoint" >}}?toolsets=onboarding"
    }
  }
}</code></pre>

[1]: /es/getting_started/site/

{{% /tab %}}

{{% tab "Other MCP clients" %}}

Cualquier MCP client que admita transporte HTTP puede conectarse al Datadog MCP Server. Apúntelo al punto de conexión de su [Datadog site][1]:

   <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=onboarding</code></pre>

[1]: /es/getting_started/site/

{{% /tab %}}
{{< /tabs >}}

### Paso 2: Autenticar el MCP Server {#step-2-authenticate-the-mcp-server}

1. Después de instalar el MCP Server, su coding assistant le pedirá que se autentique. Presione <kbd>Enter</kbd> para abrir la pantalla de OAuth de Datadog en su navegador.
1. Una vez completada la autenticación, elija {{< ui >}}Open{{< /ui >}} para volver a su IDE y otorgar al MCP Server acceso a su cuenta de Datadog.
1. Confirme que las herramientas MCP aparezcan bajo el `datadog-onboarding-{{< region-param key="dd_datacenter_lowercase" >}}` server.

### Paso 3: Instrumente su proyecto {#step-3-instrument-your-project}

Envíe el prompt que corresponda al producto que desea configurar:

{{< tabs >}}
{{% tab "Error Tracking" %}}
{{< code-block lang="text" >}}Add Datadog Error Tracking to my project{{< /code-block >}}
{{% /tab %}}

{{% tab "Real User Monitoring" %}}
{{< code-block lang="text" >}}Add Datadog Real User Monitoring to my project{{< /code-block >}}
{{% /tab %}}

{{% tab "Product Analytics" %}}
{{< code-block lang="text" >}}Add Datadog Product Analytics to my project{{< /code-block >}}
{{% /tab %}}

{{% tab "Infrastructure Monitoring" %}}

**Kubernetes**
{{< code-block lang="text" >}}Add Datadog for Kubernetes to my project{{< /code-block >}}

**Docker**
{{< code-block lang="text" >}}Add Datadog for Docker to my project{{< /code-block >}}

{{% /tab %}}

{{% tab "App and API Protection" %}}
{{< code-block lang="text" >}}Add Datadog App and API Protection to my project{{< /code-block >}}
{{% /tab %}}

{{% tab "Serverless Monitoring" %}}

**AWS Lambda**
{{< code-block lang="text" >}}Add Datadog for AWS Lambda to my project{{< /code-block >}}

{{< code-block lang="shell" >}}npx @datadog/pup setup --product serverless --serverless-compute-type=aws-lambda{{< /code-block >}}

**Contenedores de GCP Cloud Run**
{{< code-block lang="text" >}}Add Datadog for GCP Cloud Run containers to my project{{< /code-block >}}

{{< code-block lang="shell" >}}npx @datadog/pup setup --product serverless --serverless-compute-type=gcp-cloud-run{{< /code-block >}}

**Funciones de GCP Cloud Run**
{{< code-block lang="text" >}}Add Datadog for GCP Cloud Run functions to my project{{< /code-block >}}

{{< code-block lang="shell" >}}npx @datadog/pup setup --product serverless --serverless-compute-type=gcp-cloud-run-functions{{< /code-block >}}

**Azure Container Apps**
{{< code-block lang="text" >}}Add Datadog for Azure Container Apps to my project{{< /code-block >}}

{{< code-block lang="shell" >}}npx @datadog/pup setup --product serverless --serverless-compute-type=azure-container-apps{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

El agente detecta su stack, solicita permiso antes de cada llamada a la herramienta, aplica cambios localmente (sin hacer commit de ellos) e imprime los pasos de verificación.

Una vez que el agente termine, haga commit de los cambios en su repositorio y establezca cualquier variable de entorno nueva (claves de API, IDs de aplicación) en su entorno de producción. Luego, consulte la sección [Próximos pasos](#next-steps) para confirmar que los datos están fluyendo.

## Agent skills {#agent-skills}

Las habilidades de agente son instrucciones que enseñan a un agente de programación con IA cómo completar tareas de Datadog. Úselas para configurar Datadog a partir de un objetivo en lenguaje sencillo, como "monitoree esta aplicación", o para tareas como buscar registros y crear monitores.

Comience con la habilidad `dd-orchestrator`. Recomienda productos de Datadog para su proyecto, le muestra un plan de configuración y lleva a cabo el plan después de que usted lo apruebe.

**Nota**: La habilidad `dd-orchestrator` está en versión beta.

### Requisitos previos {#prerequisites-2}

- Un agente de programación que admita habilidades, como Claude Code, Codex, Cursor o Gemini CLI
- Node.js 22.20 o posterior, para instalar habilidades con `npx`
- Python 3, para la habilidad `dd-orchestrator`

Algunos pasos de configuración también utilizan herramientas para su entorno, como `kubectl` y Helm para Kubernetes, Terraform para integraciones en la nube o la [Pup CLI][20].

### Instale el orquestador {#install-the-orchestrator}

Ejecute este comando desde el directorio de su proyecto:

```shell
npx skills add datadog-labs/agent-skills --skill dd-orchestrator --full-depth
```

Cuando se le solicite, seleccione su agente y elija si desea instalar la habilidad para este proyecto o para todos los proyectos. No necesita instalar otras habilidades. El orquestador obtiene las habilidades que necesita durante la configuración.

Para confirmar la instalación, ejecute `npx skills list` y verifique que `dd-orchestrator` aparezca en el resultado.

### Configure Datadog con el orquestador {#set-up-datadog-with-the-orchestrator}

1. Abra su proyecto en su agente de programación.
1. Pídale al agente que configure Datadog:

   ```text
   Use the dd-orchestrator skill to set up Datadog for this project.
   ```

   Para elegir los productos usted mismo, nómbrelos en el prompt. Por ejemplo: "Use la habilidad dd-orchestrator para configurar APM y RUM".
1. Inicie sesión en Datadog o cree una cuenta cuando se le solicite. Si `DD_API_KEY`, `DD_APP_KEY` y `DD_SITE` ya están configurados, el orquestador ofrece usarlos.
1. Revise el plan. Enumera los productos a configurar, los pasos a ejecutar, las elecciones que debe hacer y los productos que no puede configurar por usted. Apruebe el plan para iniciar la configuración.
1. Cuando finalice la configuración, lea el resumen. Enumera lo que cambió, los pasos que le quedan por hacer y enlaces para confirmar que los datos llegan a Datadog.
1. Revise los cambios y haga commit de ellos en su repositorio. Si el orquestador guardó las claves de API en un archivo `.env`, también agregó `.env` a su archivo `.gitignore`.

Para iniciar sesión sin un navegador, como en una máquina remota, configure `DD_API_KEY`, `DD_APP_KEY` y `DD_SITE` antes de comenzar, y solicite una configuración no interactiva en su prompt. El orquestador aún le pide que apruebe el plan.

Algunas páginas de productos incluyen un prompt o comando de instalación listo para usar, como [RUM Browser Monitoring][24] y [Single Step APM Instrumentation][25].

Luego, consulte la sección [Próximos pasos](#next-steps) para confirmar que los datos están fluyendo.

### Use otras habilidades {#use-other-skills}

El orquestador usa otras habilidades según sea necesario. También puede instalar una habilidad por separado para una tarea específica. Las habilidades cubren áreas como la instalación del Agent, APM, RUM y los SDK móviles, Agent Observability, integraciones en la nube, Cloud Cost Management, registros, monitores, Audit Trail y Test Optimization.

Para ver el nombre de cada habilidad, ejecute:

```shell
npx skills add datadog-labs/agent-skills --list --full-depth
```

Para instalar una habilidad, ejecute el siguiente comando con su nombre, luego haga referencia a la habilidad en su prompt:

```shell
npx skills add datadog-labs/agent-skills --skill <SKILL_NAME> --full-depth
```

Para leer el código fuente de una habilidad o contribuir, consulte el [repositorio de habilidades del agente][23].

### Actualice o elimine habilidades {#update-or-remove-skills}

Para actualizar sus habilidades instaladas, ejecute:

```shell
npx skills update
```

Para eliminar una habilidad, ejecute:

```shell
npx skills remove <SKILL_NAME>
```

## Próximos pasos {#next-steps}

Confirme que los datos fluyen en Datadog UI para el producto que configuró:

- [Error Tracking][6]
- [App and API Protection][11]
- [RUM > Applications][7]
- [APM > Services][12]
- [Infraestructura > Hosts][8]
- [Serverless > Functions][9]
- [Logs > Live Tail][10]


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[6]: https://app.datadoghq.com/error-tracking
[7]: https://app.datadoghq.com/rum/list
[8]: https://app.datadoghq.com/infrastructure
[9]: https://app.datadoghq.com/functions
[10]: https://app.datadoghq.com/logs/livetail
[11]: https://app.datadoghq.com/security/appsec
[12]: https://app.datadoghq.com/apm/services
[16]: /es/getting_started/site/
[17]: https://claude.com/product/claude-code
[18]: https://cursor.com/
[19]: /es/account_management/api-app-keys/
[20]: /es/cli/
[21]: /es/cli/#agent-mode
[22]: /es/cli/#authentication
[23]: https://github.com/datadog-labs/agent-skills
[24]: /es/real_user_monitoring/application_monitoring/browser/
[25]: /es/tracing/trace_collection/single-step-apm/
---
description: Conecte cuentas de proveedor y endpoints personalizados a AI Gateway,
  descubra o agregue modelos y verifique solicitudes con credenciales de Datadog.
further_reading:
- link: /ai_gateway/
  tag: Documentación
  text: AI Gateway
title: Conecte proveedores a AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway está en versión preliminar.
{{< /callout >}}

Un proveedor de AI Gateway conecta una cuenta de integración de Datadog a un conjunto de modelos. Las aplicaciones llaman a esos modelos con credenciales de Datadog en lugar de recibir las credenciales del proveedor de origen.

Cree proveedores separados cuando las cargas de trabajo necesiten diferentes cuentas del proveedor de origen, regiones o políticas de acceso. Asigne a cada proveedor un slug estable: quienes realizan las llamadas incluyen ese slug en el identificador del modelo.

## Requisitos previos {#prerequisites}

- [Acceso a AI Gateway][providers-1] para la organización de Datadog.
- Los permisos `ai_gateway_config_read` y `ai_gateway_config_write` para configurar proveedores y modelos.
- Una cuenta de integración configurada para el proveedor. Para crear o actualizar cuentas con clave de API, solicite **Integrations Manage** (`manage_integrations`). La configuración de la integración en la nube requiere permisos independientes para la [configuración de AWS, Azure y Google Cloud][providers-9].
- Credenciales del proveedor de origen que puedan **invocar modelos**, no solo consultar el uso o las métricas. Complete las aprobaciones requeridas para acceder a los modelos en la cuenta del proveedor de origen.
- Un [token de acceso personal o token de acceso de servicio][providers-2] para la verificación. Tanto su principal como el contexto de la credencial deben permitir `ai_gateway_usage`.

## Elija una cuenta de proveedor {#choose-a-provider-account}

El selector de cuentas ofrece los proveedores disponibles para la organización. Las capacidades de los proveedores y modelos varían; verifique las operaciones en el modelo seleccionado antes de elegir una API.

| Proveedor | Configuración de cuenta y conexión |
|---|---|
| OpenAI | Cuenta de integración de OpenAI con una clave de API que permite llamar a los modelos requeridos. |
| Anthropic | Cuenta de integración de Anthropic con una clave de API que permite llamar a los modelos requeridos. |
| Azure OpenAI | Cuenta de integración de Azure OpenAI configurada con el nombre del recurso, la clave de API, el ID de implementación y la versión de la API. |
| Amazon Bedrock | Cuenta de integración de AWS habilitada para Bedrock. Seleccione la **Region** utilizada para la inferencia. |
| Vertex AI | Cuenta de integración de Google Cloud con acceso a Vertex AI. Seleccione el **Proyecto** y la **Location** utilizados para la inferencia. |
| Azure AI Foundry | Registro de aplicación de integración de Azure y un **Foundry resource ID**. Consulte la sección [Azure AI Foundry](#azure-ai-foundry). |
| Baseten | Cuenta de integración de Baseten con una clave de API autorizada para llamar a Baseten Model APIs. Una clave solo para métricas es insuficiente. |
| Fireworks AI | Cuenta de integración y clave de API de Fireworks AI. |
| Together AI | Cuenta de integración y clave de API de Together AI. |
| TypeSafe | Cuenta de integración y clave de API de TypeSafe para modelos de System One, los cuales responden preguntas tipadas sobre el estado suministrado en lugar de generar texto de conversación. |
| Custom Provider | Cuenta de integración que contiene una URL base de API HTTPS, una clave de API y cualquier encabezado personalizado requerido. Consulte la sección [Puntos de conexión personalizados](#custom-endpoints). |

### Agregar una cuenta de integración {#add-an-integration-account}

En el selector {{< ui >}}Account{{< /ui >}} del formulario del proveedor, seleccione una cuenta existente o abra {{< ui >}}+ Add new account{{< /ui >}} y elija el proveedor. Guarde la configuración de integración y luego regrese a la configuración de AI Gateway.

Algunas cuentas utilizan una página de integración independiente:

- **Vertex AI** abre la [integración de Google Cloud][providers-3], donde usted configura una cuenta de servicio con acceso a Vertex AI.
- **Baseten** abre la integración de Baseten, donde usted configura una clave con permiso para llamar a Model APIs.
- **Azure AI Foundry** ofrece {{< ui >}}+ Set up the Azure integration{{< /ui >}}. Complete la [configuración de integración de Azure][providers-4], regrese al formulario y seleccione el registro de la aplicación.

Las credenciales de integración permanecen separadas de la credencial de Datadog que la aplicación utiliza para llamar a AI Gateway. Rote las credenciales del servicio de origen en la configuración de integración.

## Agregar un proveedor {#add-a-provider}

1. Vaya a [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Models{{< /ui >}} > {{< ui >}}Provider accounts{{< /ui >}}][providers-5] y haga clic en {{< ui >}}New provider account{{< /ui >}}.
2. En {{< ui >}}Details{{< /ui >}}, seleccione la cuenta de integración del proveedor y complete su configuración de conexión. Consulte la sección [Elegir una cuenta de proveedor](#choose-a-provider-account).
3. Ingrese un nombre para mostrar y un slug único, como `production-openai`. El slug se convierte en parte de cada solicitud directa a un modelo. La cuenta conectada y el slug no se pueden cambiar después de la creación.
4. En {{< ui >}}Models{{< /ui >}}, revise {{< ui >}}Discovered models{{< /ui >}}. AI Gateway habilita automáticamente los modelos descubiertos en el proveedor. Quienes hacen las solicitudes solo pueden usarlos después de que usted otorgue acceso en el paso {{< ui >}}Access{{< /ui >}}. [Agregue modelos manualmente](#add-a-model-manually) si el proveedor no devuelve un modelo que usted necesite.
5. Revise el multiplicador de costo. El multiplicador de costo escala los precios detectados automáticamente, y un precio de modelo personalizado tiene prioridad sobre él. Después de crear el proveedor, confirme los precios en [{{< ui >}}Models{{< /ui >}} > {{< ui >}}Model catalog{{< /ui >}}][providers-6] antes de confiar en los informes de gastos o presupuestos.
6. En {{< ui >}}Access{{< /ui >}}, elija quién puede llamar a los modelos del proveedor. La opción predeterminada, {{< ui >}}Decide later{{< /ui >}}, crea el proveedor sin otorgar acceso a nadie: las solicitudes devuelven HTTP `403` con `no_permitted_target` hasta que una política de acceso o la política predeterminada cubra los modelos del proveedor. Consulte [Controlar el acceso a modelos][providers-7].
7. En {{< ui >}}Review{{< /ui >}}, verifique la cuenta, el slug, los modelos y las asignaciones de acceso, luego haga clic en {{< ui >}}Create provider{{< /ui >}}.
8. Abra el proveedor guardado y [verifique una solicitud de modelo](#verify-the-connection).

La detección no es una prueba de inferencia completa. Por ejemplo, Vertex AI puede listar un catálogo de modelos públicos sin permiso para invocar modelos en el proyecto seleccionado. La detección de implementaciones de Azure también puede tener éxito sin permisos de inferencia suficientes.

<!-- vale Datadog.headings = NO -->
### Azure AI Foundry {#azure-ai-foundry}
<!-- vale Datadog.headings = YES -->

Azure AI Foundry utiliza el registro de aplicaciones de la integración de Azure. Es un tipo de cuenta independiente de Azure OpenAI.

Antes de crear el proveedor, otorgue al registro de la aplicación:

- **Monitoring Reader** en la suscripción de Azure, para detectar implementaciones.
- **Foundry User** (llamado **Azure AI User** en inquilinos más antiguos) en el recurso de Foundry, para invocar modelos.

En el portal de Azure, abra el recurso de Foundry, luego **Overview > JSON View > Resource ID**. Ingrese ese valor en {{< ui >}}Foundry resource ID{{< /ui >}}. Su formato es:

```text
/subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<RESOURCE_GROUP>/providers/Microsoft.CognitiveServices/accounts/<RESOURCE_NAME>
```

Utilice el ID del recurso principal, sin una ruta `/projects/<PROJECT_NAME>` al final. Los ID de proyecto basados en hubs bajo `Microsoft.MachineLearningServices/workspaces` no son compatibles.

El formulario genera comandos de asignación de roles de la CLI de Azure para la cuenta y el recurso seleccionados. Ejecútelos con una identidad de Azure autorizada para asignar esos roles. Los cambios de roles pueden tardar unos minutos en aplicarse. Verifique tanto la detección como la inferencia después de que surtan efecto.

### Puntos de conexión personalizados {#custom-endpoints}

Utilice **Custom Provider** para puntos de conexión que acepten solicitudes de OpenAI Chat Completions, OpenAI Responses, Anthropic Messages o System One. Estas son las operaciones disponibles en el formulario de AI Gateway.

Los puntos de conexión personalizados se autentican mediante una clave de API usada como token de portador. El campo {{< ui >}}Provider{{< /ui >}} en el editor de cuentas solo completa una URL base predeterminada. AI Gateway no lo utiliza para elegir un formato de solicitud o método de autenticación: seleccione los formatos de solicitud en {{< ui >}}Supported operations{{< /ui >}} en el paso 6.

1. En el selector de cuentas, seleccione {{< ui >}}+ Add new account{{< /ui >}} > {{< ui >}}Custom Provider{{< /ui >}}.
2. Ingrese un {{< ui >}}Name{{< /ui >}} y seleccione una etiqueta {{< ui >}}Provider{{< /ui >}}. El editor de cuentas ofrece OpenAI, Anthropic, Gemini, Azure OpenAI, `AWS Bedrock` y Custom. Seleccione los formatos de solicitud reales por separado en el paso 6.
3. Establezca {{< ui >}}Base URL{{< /ui >}} en la URL base de la API HTTPS, incluyendo la ruta base requerida, por ejemplo `https://llm.example.com/v1`. AI Gateway descubre modelos llamando a `GET <BASE_URL>/models`, por lo que el punto de conexión debe implementar la API de OpenAI [List models](https://platform.openai.com/docs/api-reference/models/list) y devolver `{"object": "list", "data": [{"id": "<MODEL_ID>", ...}]}`. Si no lo hace, [agregue sus modelos manualmente](#add-a-model-manually).
4. Ingrese la {{< ui >}}API Key{{< /ui >}} ascendente. Si se muestra el selector {{< ui >}}Authentication{{< /ui >}}, seleccione {{< ui >}}API key{{< /ui >}} para esta configuración.
5. Agregue cualquier {{< ui >}}Custom Headers{{< /ui >}} requerido por el punto de conexión, luego haga clic en {{< ui >}}Save{{< /ui >}}.
6. De vuelta en el formulario de proveedor de AI Gateway, seleccione la cuenta guardada. En {{< ui >}}Supported operations{{< /ui >}}, seleccione los formatos de solicitud que acepta este punto de conexión.
7. Revise la detección y cualquier modelo manual, luego complete la creación del proveedor.

Las operaciones seleccionadas se convierten en los valores predeterminados para los modelos detectados y los modelos manuales recién agregados. Declarar una operación no agrega soporte al punto de conexión ascendente. Pruebe cada formato de solicitud que necesite la aplicación.

## Identifique modelos en las solicitudes {#identify-models-in-requests}

AI Gateway distingue el identificador de modelo orientado al llamador del identificador enviado al sistema ascendente:

| Configuración | Propósito | Ejemplo |
|---|---|---|
| Slug del proveedor | Identifica la cuenta del proveedor de AI Gateway. | `production-openai` |
| ID del modelo | Identifica un modelo dentro de ese proveedor de AI Gateway. | `approved-model` |
| ID del modelo del proveedor | Identifica el modelo o despliegue del proveedor de origen. Se establece de forma predeterminada en **ID del modelo** cuando está vacío. | `deployment-name` |

Para esos valores de ejemplo, la aplicación envía:

```json
{"model": "production-openai/approved-model"}
```

AI Gateway envía `deployment-name` como identificador del modelo del proveedor de origen. Utilice el `<PROVIDER_SLUG>/<MODEL_ID>` completo del catálogo de AI Gateway, en lugar de solo el identificador del proveedor de origen.

### Agregar un modelo manualmente {#add-a-model-manually}

AI Gateway descubre los modelos de un proveedor a partir de su lista de modelos. Agregue un modelo manualmente cuando un modelo que el proveedor ofrece no se encuentre en esa lista. Por ejemplo, OpenAI ofrece `codex-auto-review`, el modelo que utiliza Codex para revisiones automáticas, pero no lo incluye en su API de modelos.

1. En la etapa de {{< ui >}}Models{{< /ui >}} del proveedor, bajo {{< ui >}}Manually add model{{< /ui >}}, haga clic en {{< ui >}}Add model{{< /ui >}}.
2. Ingrese un {{< ui >}}Model ID{{< /ui >}} único dentro del proveedor.
3. Ingrese {{< ui >}}Provider model ID{{< /ui >}} si difiere del ID del modelo. Para Vertex AI, el campo es {{< ui >}}Provider resource path{{< /ui >}} y recibe la ruta del modelo del publicador. No incluya el proyecto o la ubicación, porque AI Gateway los agrega desde la configuración de conexión del proveedor:

   ```text
   publishers/google/models/<PUBLISHER_MODEL_ID>
   ```

4. Seleccione las operaciones admitidas que acepta el modelo del proveedor de origen y, a continuación, guarde el proveedor.
5. Verifique el estado de habilitación del modelo en la sección {{< ui >}}Models{{< /ui >}} del proveedor y su precio en el catálogo de modelos. Envíe una solicitud para verificar la asignación.

Una entrada manual no otorga acceso al modelo del proveedor de origen ni acceso a AI Gateway a quien envía la solicitud. Configure ambos antes de probarlo.

## Verifique la conexión {#verify-the-connection}

1. Abra el proveedor guardado. En {{< ui >}}How to call this provider{{< /ui >}}, seleccione un modelo y un formato de solicitud para ver un ejemplo generado.
2. Ejecute el ejemplo con la credencial de Datadog de la aplicación y el punto de conexión de AI Gateway para el [sitio de Datadog][providers-8] correcto. Para un modelo que admite Chat Completions:

   ```shell
   curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/chat/completions" \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
     -d '{"
       "model": "<PROVIDER_SLUG>/<MODEL_ID>",
       "messages": [{"role": "user", "content": "Reply with hello."}]
     }'
   ```

3. Confirm a successful model response. Click {{< ui >}}View in Traces{{< /ui >}} and find the matching AI Gateway request by timestamp, caller, provider, and model.
4. Confirm the served destination and token usage. If the request succeeds but spend is missing, check model pricing separately.
5. Repeat with each operation the application uses. Success with one API does not verify another API, region, or model.

## Use subscription providers 

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Los proveedores de suscripción están en versión preliminar. Para habilitarlos en su organización, comuníquese con su gerente de éxito del cliente.
{{< /callout >}}

Con un proveedor de suscripción, los usuarios ejecutan Claude Code y Codex a través de AI Gateway en sus propias suscripciones de Claude o ChatGPT en lugar de usar una clave de API. Cada usuario inicia sesión en el agente de codificación con su propia cuenta, y Anthropic u OpenAI factura el uso a la suscripción de ese usuario. AI Gateway aplica políticas de acceso y límites de frecuencia, atribuye cada solicitud al usuario de Datadog que la envió y registra la solicitud en Agent Observability.

Los proveedores de suscripción admiten los siguientes agentes de codificación:

| Agente de codificación | Proveedor | Suscripción requerida |
|---|---|---|
| Claude Code | Anthropic | Claude Pro, Max, Team o Enterprise |
| Codex | OpenAI | Un plan de ChatGPT que incluya Codex |

**Nota**: Las credenciales de la API de Anthropic Console no proporcionan acceso a una suscripción de Claude. Las solicitudes enviadas con una clave de API de Anthropic se facturan por token.

Cada usuario se autentica en AI Gateway con su propio [token de acceso personal][subscription-1] de Datadog en el encabezado `dd-application-key`, no con una clave de API o una clave de aplicación. Para obtener detalles sobre cómo funcionan los encabezados, consulte la sección [Autenticar solicitudes](/ai_gateway/requests/#authenticate-requests).

### Crear un proveedor de suscripción {#create-a-subscription-provider}

1. Vaya a [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Models{{< /ui >}} > {{< ui >}}Provider accounts{{< /ui >}}][subscription-2] y haga clic en {{< ui >}}New provider account{{< /ui >}}.
2. En el paso {{< ui >}}Details{{< /ui >}}, seleccione {{< ui >}}Use each person's own subscription instead of an integration account{{< /ui >}}. No puede cambiar esta configuración después de crear el proveedor.
3. En {{< ui >}}Vendor{{< /ui >}}, seleccione {{< ui >}}Anthropic{{< /ui >}} para Claude Code o {{< ui >}}OpenAI{{< /ui >}} para Codex. Para admitir ambos agentes de codificación, cree un proveedor de suscripción para cada proveedor.
4. Ingrese un nombre de proveedor y un slug único. Claude Code y Codex envían este slug en el encabezado `x-ai-gateway-provider` para enrutar las solicitudes a este proveedor.
5. Opcional: en el paso {{< ui >}}Models{{< /ui >}}, agregue modelos para establecer precios personalizados para estimaciones de costos o para limitar el acceso a modelos específicos. Si no agrega modelos, los usuarios pueden usar cualquier modelo que incluya su suscripción.
6. En el paso {{< ui >}}Access{{< /ui >}}, elija quién puede usar el proveedor. Consulte [Otorgar acceso a un proveedor de suscripción](#grant-access-to-a-subscription-provider).
7. Revise la configuración y haga clic en {{< ui >}}Create provider{{< /ui >}}.

Después de crear el proveedor, ábralo para copiar su configuración de Claude Code o la configuración de Codex.

### Otorgar acceso a un proveedor de suscripción {#grant-access-to-a-subscription-provider}

Para usar un proveedor de suscripción, un usuario necesita acceso a través de la [política predeterminada](/ai_gateway/access_control/#default-policy) o una [política de acceso](/ai_gateway/access_control/#access-policies). Otorgue acceso en el paso {{< ui >}}Access{{< /ui >}} del proveedor cuando cree el proveedor. Para otorgar acceso más tarde, vaya a [{{< ui >}}Policies{{< /ui >}} > {{< ui >}}Org defaults{{< /ui >}}][subscription-5] o [{{< ui >}}Policies{{< /ui >}} > {{< ui >}}Model access{{< /ui >}}][subscription-4]. Elija qué modelos cubre el acceso:

- {{< ui >}}All models{{< /ui >}}: Cualquier modelo que incluya la suscripción de cada usuario. En una política, seleccione el proveedor en sí en lugar de modelos individuales.
- {{< ui >}}Specific models{{< /ui >}}: Solo los modelos seleccionados, incluso si la suscripción de un usuario incluye más. Esta opción aparece después de que agrega modelos al proveedor. En una política, seleccione los modelos individuales.

Una solicitud de un modelo al que un usuario no tiene acceso devuelve HTTP `403` con el código de error `no_permitted_target` y el mensaje `access denied: model "<PROVIDER_SLUG>/<MODEL_ID>" is not allowed by your access policies`.

### Configure Claude Code {#set-up-claude-code}

Dirija Claude Code a AI Gateway y luego inicie sesión con su cuenta de Claude:

<div class="alert alert-warning">Antes de iniciar sesión, elimine <code>ANTHROPIC_API_KEY</code> y <code>ANTHROPIC_AUTH_TOKEN</code> en su entorno y en la configuración de Claude Code, y elimine el <code>apiKeyHelper</code> ajuste. Revise todas las fuentes de configuración, incluidas las configuraciones administradas. Estas fuentes de credenciales pueden anular el inicio de sesión de su suscripción. Las solicitudes enviadas con una clave de API de Anthropic se facturan por token.</div>

1. Agregue lo siguiente a su archivo de configuración de usuario de Claude Code, `~/.claude/settings.json`. No lo agregue a un archivo de configuración de proyecto que vaya a incorporar al control de versiones. Reemplace `<PERSONAL_ACCESS_TOKEN>` con su [token de acceso personal][subscription-1] de Datadog, y `<PROVIDER_SLUG>` con el slug del proveedor de suscripción de Anthropic.

   ```json
   {
     "env": {
       "ANTHROPIC_BASE_URL": "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai",
       "ANTHROPIC_CUSTOM_HEADERS": "dd-application-key: <PERSONAL_ACCESS_TOKEN>\nx-ai-gateway-provider: <PROVIDER_SLUG>"
     }
   }
   ```

   AI Gateway reads your personal access token from the `dd-application-key` header and removes the token before it forwards the request to Anthropic. The `x-ai-gateway-provider` header routes every request to the subscription provider. For more about these headers, see the [Authenticate requests](/ai_gateway/requests/#authenticate-requests) section.

   To use environment variables instead, set `ANTHROPIC_BASE_URL` and `ANTHROPIC_CUSTOM_HEADERS`, with each header in `ANTHROPIC_CUSTOM_HEADERS` on its own line.

2. Start Claude Code, run `/login`, and sign in with your Claude account (not an Anthropic Console account).

To run Claude Code without an interactive sign-in, run `claude setup-token`, then set the `CLAUDE_CODE_OAUTH_TOKEN` environment variable to the token that it prints. Store the token as a secret.

### Set up Codex 

Add AI Gateway as a model provider in Codex, then sign in with your ChatGPT account:

1. Add the following to your Codex configuration file, `~/.codex/config.toml`. Place `model_provider` before the first table in the file. Replace `<PROVIDER_SLUG>` with the slug of the OpenAI subscription provider.

   ```toml
   model_provider = "datadog"

   [model_providers.datadog]
   name = "Datadog AI Gateway"
   base_url = "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1"
   wire_api = "responses"
   requires_openai_auth = true
   env_http_headers = { "DD-APPLICATION-KEY" = "DD_PAT" }
   http_headers = { "x-ai-gateway-provider" = "<PROVIDER_SLUG>" }
   ```

   With `requires_openai_auth = true`, Codex sends your ChatGPT credentials in the `Authorization` header. Codex reads your personal access token from the `DD_PAT` environment variable and sends it in the `dd-application-key` header. AI Gateway removes the token before it forwards the request. For more about these headers, see the [Authenticate requests](/ai_gateway/requests/#authenticate-requests) section.

2. Set the `DD_PAT` environment variable to your Datadog [personal access token][subscription-1].
3. Run `codex login` and sign in with your ChatGPT account. To sign in from another device, such as your phone, run `codex login --device-auth`.

### Verify subscription traffic 

1. Send a prompt from Claude Code or Codex.
2. Go to [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][subscription-3] and find the request under the subscription provider. To inspect its span, click a bar and select {{< ui >}}View traces{{< /ui >}}, or click a row in a ranking.
3. Confirm that the usage appears on the usage page of your Claude or ChatGPT plan.

### How AI Gateway handles subscription traffic 

- **Billing**: Anthropic or OpenAI bills each request to the subscription of the user who sent it. A subscription provider has no integration account, so AI Gateway never sends your organization's provider credentials with subscription traffic.
- **Models**: Without models on the provider, the vendor decides which models each user can use, based on their plan. Claude Code and Codex show their built-in model lists, which can include models that a user's access does not allow.
- **Cost**: Traces record an API-equivalent cost for models with a price, using any custom price you set. Models you don't add to the provider have no price and are recorded as unpriced. The recorded cost is not your subscription bill.
- **Budgets**: [Budgets](/ai_gateway/spend_controls/#set-budgets) don't count or block subscription traffic. If you select {{< ui >}}Track existing usage for current period{{< /ui >}} when you create a budget, its starting spend can include earlier subscription traffic.
- **Rate limits**: A [rate limit](/ai_gateway/spend_controls/#set-rate-limits) that matches subscription traffic counts it together with other matching traffic. In Enforce mode, the rate limit rejects subscription requests over the limit.
- **Routing rules**: A [routing rule](/ai_gateway/routing/) cannot include a subscription provider, and a destination for a [model served by any provider](/ai_gateway/routing/#model-served-by-any-provider) skips subscription providers. Instead, Claude Code and Codex pin the provider with the `x-ai-gateway-provider` header.
- **Request formats**: An Anthropic subscription provider serves only Anthropic Messages, including token counting. An OpenAI subscription provider serves only OpenAI Responses, and sends requests to ChatGPT, not to the OpenAI API. A request in another format returns HTTP `400` with the `unsupported_operation` error code. AI Gateway never sends a subscription sign-in to another vendor.
- **Credentials**: AI Gateway does not check which vendor credential a client sends to a subscription provider. If a client sends an API key, such as `ANTHROPIC_API_KEY`, the vendor bills that key per token.
- **Activity**: On the [{{< ui >}}Overview{{< /ui >}}][subscription-3] page, subscription traffic appears with all other traffic. Filter by the subscription provider to see it separately. A vendor `401` or `429` response, such as for an expired sign-in or an exceeded plan limit, counts as a provider error.

### Troubleshoot subscription providers 

To check your setup without using a subscription, send a request without a sign-in to an Anthropic subscription provider. This request checks your personal access token, the provider slug, and access. Replace `<MODEL_ID>` with a Claude model ID that your access allows:

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/messages" \
  -H "Content-Type: application/json" \
  -H "anthropic-version: 2023-06-01" \
  -H "dd-application-key: <PERSONAL_ACCESS_TOKEN>" \
  -H "x-ai-gateway-provider: <PROVIDER_SLUG>" \
  -d '{"model": "<MODEL_ID>", "max_tokens": 16, "messages": [{"role": "user", "content": "Woof!"}]}'
```

If your setup is correct, Anthropic returns HTTP `401` with an `authentication_error`. This response is expected: AI Gateway accepted and forwarded the request, and Anthropic rejected it because the request has no subscription credentials. You are not billed for the request.

| Symptom | Cause | Fix |
|---|---|---|
| The subscription option doesn't appear, or creating the provider returns HTTP `403` with `subscription_providers_disabled`. | Subscription providers are not enabled for your organization. | Contact your Customer Success Manager. |
| A request returns HTTP `403` with `no_permitted_target`. | The user's access does not include the provider or the model. | Grant access to the whole provider or to the model. See [Grant access to a subscription provider](#grant-access-to-a-subscription-provider). |
| Claude Code shows `Failed to authenticate.` followed by `access denied: model "<PROVIDER_SLUG>/<MODEL_ID>" is not allowed by your access policies`. | AI Gateway denied the model. Claude Code adds `Failed to authenticate.` to every `403` response, so the error is not a sign-in problem. | Grant access to the model or to the whole provider. |
| A request returns HTTP `400` with `model_not_found`. | The `x-ai-gateway-provider` slug doesn't match a configured provider. | Check the slug on the provider's page. |
| A request returns HTTP `400` with `unsupported_operation`. | The request used an API that the subscription provider doesn't serve. | Use Anthropic Messages with an Anthropic subscription provider, and OpenAI Responses with an OpenAI subscription provider. |
| Anthropic or OpenAI returns HTTP `401` during a session. | The subscription sign-in is missing or expired. | Sign in again: run `/login` in Claude Code, or run `codex login`. |
| Usage is billed per token instead of to the subscription. | Claude Code sends an API credential from `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, or `apiKeyHelper`. | Remove the setting, then sign in with `/login`. |
| Saving a routing rule fails with `is a subscription provider, which callers reach by pinning it rather than through a routing rule`. | Routing rules cannot include a subscription provider. | Remove the provider from the rule. Claude Code and Codex pin the provider with the `x-ai-gateway-provider` header. |
| Codex logs `failed to refresh available models`. | AI Gateway does not return Codex's model list. | No action is needed. Codex uses its built-in model list. |

## Manage providers 

AI Gateway supports these model families on each provider. It also supports custom OpenAI-compatible endpoints.

| Model family | OpenAI | Anthropic | Google Cloud Vertex AI | Amazon Bedrock | Azure OpenAI |
|---|:---:|:---:|:---:|:---:|:---:|
| OpenAI GPT | {{< X >}} | | | {{< X >}} | {{< X >}} |
| Anthropic Claude | | {{< X >}} | {{< X >}} | {{< X >}} | |
| Gemini | | | {{< X >}} | | |

Los modelos Gemini solo están disponibles a través de proveedores de Google Cloud Vertex AI. AI Gateway no admite Gemini API (`generativelanguage.googleapis.com`) como proveedor ni Gemini Interactions API en Vertex AI.

Abra un proveedor de la lista para revisar su conexión, modelos, solicitudes generadas y tráfico. Haga clic en {{< ui >}}Edit provider{{< /ui >}} para cambiar su nombre de visualización o la configuración del modelo. Administre el acceso de quienes realizan solicitudes mediante políticas de acceso.

El slug, el tipo de proveedor, la cuenta de integración y la configuración de conexión no se pueden cambiar después de crear el proveedor. Para cambiar a una cuenta de integración o slug diferente, cree otro proveedor, verifíquelo y luego actualice las aplicaciones dependientes y las reglas de enrutamiento. Antes de eliminar un proveedor, revise el impacto en las dependencias que se muestra en la confirmación. Un modelo de decisión elige el destino para una regla de enrutamiento inteligente. Si una regla utiliza este proveedor como su modelo de decisión, seleccione otro modelo de decisión antes de eliminar el proveedor.

### Diagnostique problemas de conexión {#diagnose-connection-problems}

| Síntoma | Verificación |
|---|---|
| La cuenta falta o no está disponible. | Verifique que esté guardada en la misma organización de Datadog, habilitada para la integración y disponible para esta carga de trabajo. |
| La detección de modelos falla. | Abra los detalles de estado del proveedor. Revise el estado del proveedor de origen y la solución sugerida, luego use {{< ui >}}Open integration{{< /ui >}} para actualizar las credenciales cuando estén disponibles. |
| La detección funciona, pero la inferencia falla. | Verifique los permisos para invocar el servicio de origen, las aprobaciones de modelos, la configuración de implementación, la región y el proyecto. Para Foundry, confirme ambos roles de Azure. |
| Se solicita el modelo incorrecto. | Compare AI Gateway Model ID con Provider model ID o la ruta del recurso de Vertex. |
| AI Gateway devuelve HTTP `401` o `403`. | Verifique `ai_gateway_usage`, el contexto de las credenciales y la política de acceso para el modelo o la ruta solicitados. |
| Un formato de solicitud falla. | Verifique las operaciones admitidas del modelo y las capacidades del punto de conexión ascendente. |

El estado del proveedor se actualiza después de la sincronización del modelo o de las solicitudes de AI Gateway. Revise la marca de tiempo y los detalles del error, y verifique una solicitud real después de corregir la conexión.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[providers-1]: /ai_gateway/getting_started/#prerequisites
[providers-2]: /ai_gateway/requests/#authenticate-requests
[providers-3]: /integrations/google_cloud_platform/
[providers-4]: /integrations/azure/
[providers-5]: https://app.datadoghq.com/llm/gateway/providers
[providers-6]: https://app.datadoghq.com/llm/gateway/model-catalog
[providers-7]: /ai_gateway/access_control/
[providers-8]: /getting_started/site/
[providers-9]: /account_management/rbac/permissions/#integrations
[subscription-1]: /account_management/personal-access-tokens/
[subscription-2]: https://app.datadoghq.com/llm/gateway/providers
[subscription-3]: https://app.datadoghq.com/llm/gateway
[subscription-4]: https://app.datadoghq.com/llm/gateway/access
[subscription-5]: https://app.datadoghq.com/llm/gateway/governance/general
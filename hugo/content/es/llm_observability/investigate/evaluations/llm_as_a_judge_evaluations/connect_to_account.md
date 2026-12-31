---
aliases:
- /es/llm_observability/evaluations/custom_llm_as_a_judge_evaluations/connect_to_account/
- /es/llm_observability/configure/evaluations/llm_as_a_judge_evaluations/connect_to_account/
description: Cómo conectarse a su cuenta de proveedor de LLM para realizar evaluaciones
  basadas en un LLM como juez
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: Documentación
  text: Obtenga información sobre los evaluadores personalizados que utilizan un LLM
    como juez
title: Conecte su cuenta de proveedor de LLM
---
Configure el proveedor de LLM que desea usar para las evaluaciones bring-your-own-key (BYOK). Solo tiene que completar este paso una vez.

{{< tabs >}}
{{% tab "OpenAI" %}}

<div class="alert alert-danger">Si está sujeto a HIPAA, usted es responsable de asegurarse de conectarse únicamente a una cuenta de OpenAI que esté sujeta a un acuerdo de asociado comercial (BAA) y que cumpla con todos los requisitos para el cumplimiento de HIPAA.</div>

Conecte su cuenta de OpenAI a Agent Observability con su clave de API de OpenAI.

1. En Datadog, navegue a [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Seleccione {{< ui >}}Connect{{< /ui >}} en el mosaico de OpenAI.
1. Siga las instrucciones en el mosaico.
   - Proporcione su clave de API de OpenAI. Asegúrese de que esta clave tenga el permiso {{< ui >}}write{{< /ui >}} para {{< ui >}}model capabilities{{< /ui >}}.
1. Habilite {{< ui >}}Use this API key to evaluate your LLM applications{{< /ui >}}.
1. Agent Observability requiere que el punto de conexión de API `complete/chat` esté disponible para el modelo seleccionado. Consulte la [página de descripción general de modelos de OpenAI][3] para obtener detalles sobre qué modelos admiten este punto de conexión.

{{< img src="llm_observability/configuration/openai-tile.png" alt="El mosaico de configuración de OpenAI en Agent Observability. Enumera las instrucciones para configurar OpenAI y proporcionar su clave de API de OpenAI." style="width:100%;" >}}

Agent Observability no admite [residencia de datos][2] para OpenAI.

[1]: https://app.datadoghq.com/llm/settings/integrations
[2]: https://platform.openai.com/docs/guides/your-data#which-models-and-features-are-eligible-for-data-residency
[3]: https://developers.openai.com/api/docs/models
{{% /tab %}}
{{% tab "Azure OpenAI" %}}

<div class="alert alert-danger">Si está sujeto a HIPAA, usted es responsable de asegurarse de conectarse únicamente a una cuenta de Azure OpenAI que esté sujeta a un acuerdo de asociado comercial (BAA) y que cumpla con todos los requisitos para el cumplimiento de HIPAA.</div>

Conecte su cuenta de Azure OpenAI a Agent Observability con su clave de API de OpenAI. Datadog recomienda encarecidamente utilizar el modelo `GPT-4o mini` para las evaluaciones. La versión del modelo seleccionada debe ser compatible con [salida estructurada][8] y Chat Completions API debe estar disponible. Consulte una [lista completa de modelos compatibles][9].

1. En Datadog, navegue a [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Seleccione {{< ui >}}Connect{{< /ui >}} en el mosaico de Azure OpenAI.
1. Siga las instrucciones en el mosaico.
   - Proporcione su clave de API de Azure OpenAI. Asegúrese de que esta clave tenga el permiso {{< ui >}}write{{< /ui >}} para {{< ui >}}model capabilities{{< /ui >}}.
   - Proporcione Resource Name, Deployment ID y la versión de la API para completar la integración.

{{< img src="llm_observability/configuration/azure-openai-tile.png" alt="El mosaico de configuración de Azure OpenAI en Agent Observability. Enumera las instrucciones para configurar Azure OpenAI y proporcionar su clave de API, Resource Name, Deployment ID y API Version." style="width:100%;" >}}

[1]: https://app.datadoghq.com/llm/settings/integrations
[8]: https://learn.microsoft.com/en-us/azure/ai-foundry/openai/how-to/structured-outputs
[9]: https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/models-sold-directly-by-azure?tabs=global-standard-aoai%2Cglobal-standard&pivots=azure-openai
{{% /tab %}}
{{% tab "Anthropic" %}}

<div class="alert alert-danger">Si está sujeto a HIPAA, usted es responsable de asegurarse de conectarse únicamente a una cuenta de Anthropic que esté sujeta a un acuerdo de asociado comercial (BAA) y que cumpla con todos los requisitos para el cumplimiento de HIPAA.</div>

Conecte su cuenta de Anthropic a Agent Observability con su clave de API de Anthropic.

1. En Datadog, navegue a [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Seleccione {{< ui >}}Connect{{< /ui >}} en el mosaico de Anthropic.
1. Siga las instrucciones en el mosaico.
   - Proporcione su clave de API de Anthropic. Asegúrese de que esta clave tenga el permiso {{< ui >}}write{{< /ui >}} para {{< ui >}}model capabilities{{< /ui >}}.

{{< img src="llm_observability/configuration/anthropic-tile.png" alt="El mosaico de configuración de Anthropic en Agent Observability. Enumera las instrucciones para configurar Anthropic y proporcionar su clave de API de Anthropic." style="width:100%;" >}}

[1]: https://app.datadoghq.com/llm/settings/integrations
{{% /tab %}}
{{% tab "Amazon Bedrock" %}}

<div class="alert alert-danger">Si está sujeto a HIPAA, usted es responsable de asegurarse de conectarse únicamente a una cuenta de Amazon Bedrock que esté sujeta a un acuerdo de asociado comercial (BAA) y que cumpla con todos los requisitos para el cumplimiento de HIPAA.</div>

Conecte su cuenta de Amazon Bedrock a Agent Observability con su cuenta de AWS.

1. En Datadog, navegue a [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Seleccione {{< ui >}}Connect{{< /ui >}} en el mosaico de Amazon Bedrock.
1. Siga las instrucciones en el mosaico.

   {{< img src="llm_observability/configuration/amazon-bedrock-tile.png" alt="El mosaico de configuración de Amazon Bedrock en Agent Observability. Enumera las instrucciones para configurar Amazon Bedrock." style="width:100%;" >}}

4. Asegúrese de configurar el rol {{< ui >}}Invoke models from Amazon Bedrock{{< /ui >}} para ejecutar evaluaciones. Puede encontrar más detalles sobre la acción InvokeModel en la [documentación de referencia de la API de Amazon Bedrock][2].


   {{< img src="llm_observability/configuration/amazon-bedrock-tile-step-2.png" alt="El segundo paso para configurar Amazon Bedrock requiere que los usuarios agreguen permisos a la cuenta de integración." style="width:100%;" >}}

[1]: https://app.datadoghq.com/llm/settings/integrations
[2]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_InvokeModel.html
{{% /tab %}}

{{% tab "GCP Vertex AI" %}}

<div class="alert alert-danger">Si está sujeto a HIPAA, usted es responsable de asegurarse de conectarse únicamente a una cuenta de Google Cloud Platform que esté sujeta a un acuerdo de asociado comercial (BAA) y que cumpla con todos los requisitos para el cumplimiento de HIPAA.</div>

Conecte Vertex AI a Agent Observability con su cuenta de Google Cloud Platform.

1. En Datadog, navegue a [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. En el mosaico de Google Cloud Vertex AI, haga clic en {{< ui >}}Connect{{< /ui >}} para agregar una nueva cuenta de GCP, o haga clic en {{< ui >}}Configure{{< /ui >}} junto a donde aparecen sus cuentas existentes para comenzar el proceso de incorporación.
   - Verá todas las cuentas de GCP conectadas a Datadog en esta página. Sin embargo, aún debe completar el proceso de incorporación de una cuenta para usarla en Agent Observability.
1. Siga las instrucciones de incorporación para configurar su cuenta.
   - Agregue el rol [{{< ui >}}Vertex AI User{{< /ui >}}][2] a su cuenta y habilite [{{< ui >}}Vertex AI API{{< /ui >}}][3].

{{< img src="llm_observability/configuration/vertex-ai-pint.png" alt="El flujo de trabajo de incorporación de Vertex AI. Siga los pasos para configurar su cuenta de servicio de GCP con los permisos de Vertex AI correctos para su uso con Agent Observability." style="width:100%;" >}}

**Nota**: Cuando ejecuta evaluaciones, el selector de ubicación ofrece opciones de región única, multirregión y globales. Para obtener detalles sobre cada opción, consulte la [documentación de ubicaciones de Vertex AI de Google][4].

[1]: https://app.datadoghq.com/llm/settings/integrations
[2]: https://docs.cloud.google.com/vertex-ai/docs/general/access-control#aiplatform.user
[3]: https://console.cloud.google.com/apis/library/aiplatform.googleapis.com
[4]: https://docs.cloud.google.com/gemini-enterprise-agent-platform/resources/locations
{{% /tab %}}

{{% tab "Baseten" %}}

Conecte su cuenta de Baseten a Agent Observability con su clave de API de Baseten. La clave debe poder llamar a Baseten Model APIs (`https://inference.baseten.co/v1`). Las implementaciones dedicadas no son compatibles.

1. En Datadog, navegue a [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Seleccione {{< ui >}}Connect{{< /ui >}} en el mosaico de Baseten.
1. Siga las instrucciones en el mosaico.
   - Proporcione su clave de API de Baseten.

[1]: https://app.datadoghq.com/llm/settings/integrations
{{% /tab %}}

{{% tab "Fireworks AI" %}}

Conecte su cuenta de Fireworks AI a Agent Observability con su clave de API de Fireworks AI.

1. En Datadog, navegue a [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Seleccione {{< ui >}}Connect{{< /ui >}} en el mosaico de Fireworks AI.
1. Siga las instrucciones en el mosaico.
   - Proporcione su clave de API de Fireworks AI.

[1]: https://app.datadoghq.com/llm/settings/integrations
{{% /tab %}}

{{% tab "Together AI" %}}

Conecte su cuenta de Together AI a Agent Observability con su clave de API de Together AI.

1. En Datadog, navegue a [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Seleccione {{< ui >}}Connect{{< /ui >}} en el mosaico de Together AI.
1. Siga las instrucciones en el mosaico.
   - Proporcione su clave de API de Together AI.

[1]: https://app.datadoghq.com/llm/settings/integrations
{{% /tab %}}

{{% tab "Proveedor personalizado" %}}
<div class="alert alert-danger">Si usted está sujeto a HIPAA, es responsable de asegurarse de conectarse únicamente a un proveedor personalizado que esté sujeto a un business associate agreement (BAA) y que cumpla con todos los requisitos de cumplimiento de HIPAA.</div>

El punto de conexión de su proveedor personalizado debe ser compatible con la [especificación de la API de OpenAI][2].

Conecte su proveedor personalizado a Agent Observability con su URL base, una forma de autenticarse y encabezados opcionales. Datadog puede autenticarse con una clave de API o con tokens de acceso de OAuth 2.0 de corta duración de su proveedor de identidad.

1. En Datadog, navegue a [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1].
1. Seleccione el mosaico {{< ui >}}Custom Provider for Agent Observability{{< /ui >}}.
1. Haga clic en la pestaña {{< ui >}}Configure{{< /ui >}} y luego haga clic en {{< ui >}}New{{< /ui >}} para crear un proveedor.
1. Siga las instrucciones en el mosaico.
   - Ingrese un nombre para su proveedor.
   - Seleccione su proveedor.
   - Proporcione su URL base.
   - Elija un método de autenticación y proporcione sus credenciales, como se describe a continuación.
   - Opcionalmente, agregue cualquier encabezado.

#### Autentíquese con una clave de API {#authenticate-with-an-api-key}

Seleccione {{< ui >}}API key{{< /ui >}} y proporcione su clave de API. Datadog la envía a su proveedor como `Authorization: Bearer <API_KEY>`.

#### Autentíquese con credenciales de cliente de OAuth 2.0 {#authenticate-with-oauth-20-client-credentials}

<div class="alert alert-info">La autenticación con credenciales de cliente de OAuth 2.0 está en Preview. Comuníquese con su representante de Datadog para solicitar acceso.</div>

Algunos proveedores, como los AI gateways, aceptan tokens de acceso de OAuth 2.0 de su proveedor de identidad (IdP). Para estos proveedores, Datadog puede obtener tokens de corta duración mediante el [client credentials grant][3] en lugar de usar una clave de API estática. Datadog se autentica en el punto de conexión de tokens de su IdP con un ID de cliente y un secreto de cliente. Almacena en caché el token de acceso hasta poco antes de que expire y lo envía a su proveedor como `Authorization: Bearer <ACCESS_TOKEN>`. El secreto del cliente se envía solo a la URL de token de su IdP, nunca a su proveedor.

Seleccione {{< ui >}}OAuth 2.0 client credentials{{< /ui >}} y proporcione:

- {{< ui >}}Token URL{{< /ui >}}: El punto de conexión de tokens de su IdP. Debe usar HTTPS.
- {{< ui >}}Client ID{{< /ui >}} y {{< ui >}}Client secret{{< /ui >}}: Las credenciales de la aplicación que representa a Datadog en su IdP.
- {{< ui >}}Scope{{< /ui >}} (opcional): Contextos separados por espacios que requiere su proveedor.
- {{< ui >}}Audience{{< /ui >}} (opcional): Solo para los IdP que requieren un parámetro `audience`.

Cuando guarda el proveedor, Datadog solicita un token de acceso y llama al punto de conexión `/models` de su proveedor para verificar la conexión.

Para rotar el secreto del cliente, genere un nuevo secreto en su IdP, actualícelo en Datadog y luego desactive el secreto anterior. Para revocar el acceso de Datadog, desactive la aplicación en su IdP. Los tokens de acceso que ya se emitieron siguen siendo válidos hasta que expiran, así que mantenga corta la duración de los tokens.

##### Ejemplo de Okta {#okta-example}

El client credentials grant en un servidor de autorización personalizado de Okta requiere un plan de Okta que lo admita.

1. En Okta, vaya a {{< ui >}}Security{{< /ui >}} > {{< ui >}}API{{< /ui >}} > {{< ui >}}Authorization Servers{{< /ui >}} y utilice un servidor de autorización personalizado cuya audiencia coincida con lo que valida su proveedor. Su URL de token es `<ISSUER>/v1/token`.
1. En la pestaña {{< ui >}}Scopes{{< /ui >}} del servidor de autorización, agregue un contexto para el acceso del proveedor, como `gateway.invoke`. Okta requiere al menos un contexto para las solicitudes de credenciales de cliente.
1. Vaya a {{< ui >}}Applications{{< /ui >}} > {{< ui >}}Create App Integration{{< /ui >}}, seleccione {{< ui >}}API Services{{< /ui >}} y seleccione {{< ui >}}Use Okta-generated client ID{{< /ui >}}.
   - En {{< ui >}}Client Credentials{{< /ui >}}, establezca {{< ui >}}Client authentication{{< /ui >}} en {{< ui >}}Client secret{{< /ui >}}.
   - En {{< ui >}}General Settings{{< /ui >}}, desactive {{< ui >}}Require Demonstrating Proof of Possession (DPoP) header in token requests{{< /ui >}}.
   - Copie el ID de cliente y el secreto de cliente.
1. En la pestaña {{< ui >}}Access Policies{{< /ui >}} del servidor de autorización, agregue una política asignada a la aplicación, con una regla que permita el tipo de concesión {{< ui >}}Client Credentials{{< /ui >}} y el contexto del paso 2.
1. En Datadog, ingrese la URL del token, el ID de cliente, el secreto de cliente y el contexto. Deje {{< ui >}}Audience{{< /ui >}} vacío.

[1]: https://app.datadoghq.com/llm/settings/integrations
[2]: https://platform.openai.com/docs/api-reference/introduction
[3]: https://datatracker.ietf.org/doc/html/rfc6749#section-4.4
{{% /tab %}}
{{< /tabs >}}

Si su proveedor de LLM restringe las direcciones IP, puede obtener los rangos de IP requeridos visitando la [documentación de rangos de IP de Datadog][2], seleccionando su `Datadog Site`, pegando la URL de `GET` en su navegador y copiando la sección `webhooks`.

[1]: https://app.datadoghq.com/llm/settings/integrations
[2]: /es/api/latest/ip-ranges/
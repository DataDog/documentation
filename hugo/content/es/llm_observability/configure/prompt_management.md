---
aliases:
- /es/llm_observability/monitoring/prompt_management/
- /es/llm_observability/instrument/prompt_management/
- /es/llm_observability/instrument/agentic/prompt_management/
- /es/llm_observability/instrumentation/agentic/prompt_management/
description: Cree, gestione las versiones y recupere prompts gestionados en sus aplicaciones
  con Prompt Management.
further_reading:
- link: /llm_observability/instrument/prompt_tracking
  tag: Documentación
  text: Prompt Tracking
- link: /llm_observability/improve/playground
  tag: Documentación
  text: Área de pruebas
- link: /llm_observability/improve/online_experiments/prompt_experimentation/
  tag: Documentación
  text: Prompt Experimentation
- link: /llm_observability/instrument/sdk/?tab=python
  tag: Documentación
  text: SDK de Agent Observability
- link: /llm_observability/data_governance/access_control/
  tag: Documentación
  text: Data Access Control en Agent Observability
- link: https://www.datadoghq.com/blog/agent-observability-prompt-management/
  tag: Blog
  text: Gestione y despliegue prompts de LLM con Datadog
title: Prompt Management
---
## Descripción general {#overview}

Prompt Management proporciona un registro centralizado para los prompts utilizados por sus aplicaciones de LLM. En lugar de codificar plantillas de prompts en el código de la aplicación o en archivos de configuración, cree, version y actualice prompts a través de Agent Observability, y luego recupérelos en tiempo de ejecución.

La recuperación de prompts y Prompt Tracking son independientes: puede recuperar un prompt gestionado sin habilitar Agent Observability, pero Agent Observability debe estar habilitado para crear spans de LLM y asociarles metadatos de prompts.

Después de crear versiones de prompts, utilice [Prompt Experimentation][10] para compararlas con una prueba A/B o implemente una progresivamente con un Guarded Rollout.

Utilice [Prompt Tracking][1] para ver qué prompt gestionado se utilizó en cada llamada de LLM. Consulte [Track prompt usage](#track-prompt-usage) para la configuración.

## Requisitos previos {#prerequisites}

{{< agent-only >}}
Para la integración de la aplicación, complete la [instrumentación](/llm_observability/instrument.md) y cualquier intercambio de contexto solicitado antes de añadir Prompt Management opcional. Si el usuario proporcionó un ID de prompt, un entorno y nombres de variables, utilícelos sin pedir confirmación ni preguntar si desea habilitar Prompt Management de nuevo.

Inspeccione el lenguaje de la aplicación, el administrador de paquetes, el flujo de trabajo de configuración y gestión de secretos, el comando de inicio, la instrumentación existente, el proveedor de LLM, la construcción de prompts y el punto donde se llama al proveedor. Si el lenguaje de la aplicación no está cubierto aquí, consulte la documentación de su SDK para obtener soporte de recuperación en tiempo de ejecución. Si no es compatible, utilice [Prompt Tracking](/llm_observability/instrument/prompt_tracking.md); no implemente un cliente HTTP directo ni reescriba la aplicación en otro lenguaje.

Conserve el proveedor, el modelo, el comportamiento empresarial, el administrador de paquetes y el flujo de trabajo de inicio. Si hay varios puntos posibles de uso de prompts o de llamada al proveedor, pregunte cuál modificar y espere una respuesta.

Siga los límites de propiedad del repositorio. Si una biblioteca se encarga de la construcción de prompts, pero una aplicación host no disponible se encarga de la configuración, los secretos, la instrumentación o el inicio, implemente solo los cambios que correspondan a la biblioteca. No invente la configuración de la aplicación host ni inicialice el rastreo dentro de la biblioteca. Informe sobre el trabajo pendiente en la aplicación host y solicite esa aplicación solo cuando deba realizarse allí un cambio requerido.

Trate las claves de API y de aplicación suministradas como secretos. Configúrelas mediante la configuración existente que no esté incluida en el repositorio o mediante el flujo de trabajo existente de gestión de secretos, sin pedirle al usuario que las ingrese de nuevo. No las repita en el código, en archivos bajo control de versiones, en registros ni en la respuesta final. Nunca coloque sus valores en argumentos de comandos o patrones de búsqueda. Verifique que los secretos no estén bajo control de versiones utilizando rutas de archivo, `git status` y `git diff`, sin buscar valores literales. No imprima ni vuelva a leer una copia local que contenga credenciales de una tarea suministrada en la conversación.
{{< /agent-only >}}

{{< tabs >}}
{{% tab "Python" %}}

### Versiones admitidas {#supported-versions}

- Python 3.9 o posterior
- `ddtrace` versión 4.13.0 o posterior

### Credenciales {#credentials}

#### Recuperar prompts {#retrieve-prompts}

Necesita su [sitio de Datadog][2] y las credenciales requeridas para su método de recuperación:

- **Recuperar el prompt desplegado de un entorno directamente desde Datadog**: Proporcione una [clave de API][3] y una [clave de aplicación][4]. La clave de aplicación requiere los permisos `llm_observability_read`, `feature_flag_config_read` y `feature_flag_environment_config_read`.
- **Recuperar a través del Agent**: Proporcione una clave de API. Siga la sección [Configurar la recuperación de prompts](#configure-prompt-retrieval).
- **Recuperar una versión exacta o la más reciente**: Proporcione una clave de API, incluso cuando la aplicación utilice un Agent.

#### Gestionar prompts {#manage-prompts}

Para crear, actualizar o eliminar prompts a través de la API o el SDK, proporcione una clave de API y una clave de aplicación. La clave de aplicación requiere `llm_observability_read`, `feature_flag_config_read`, `feature_flag_environment_config_read`, `llm_observability_write` y `feature_flag_config_write`.

[2]: /es/getting_started/site/
[3]: /es/account_management/api-app-keys/#api-keys
[4]: /es/account_management/api-app-keys/#application-keys
{{% /tab %}}
{{% tab "Node.js" %}}

### Versiones admitidas {#supported-versions-1}

- Node.js 18 o posterior para `dd-trace` 5.x, o 22 o posterior para 6.x
- `dd-trace` versión 5.128.0 o posterior en la línea de lanzamiento 5.x, o 6.17.0 o posterior

### Credenciales {#credentials-1}

#### Recuperar prompts {#retrieve-prompts-1}

Necesita su [sitio de Datadog][2] y las credenciales requeridas para su método de recuperación:

- **Recuperar el prompt desplegado de un entorno directamente desde Datadog**: Proporcione una [clave de API][3] y una [clave de aplicación][4]. La clave de aplicación requiere los permisos `llm_observability_read`, `feature_flag_config_read` y `feature_flag_environment_config_read`.
- **Recuperar a través del Agent**: No se requiere ninguna clave cuando la recuperación se realiza correctamente a través del Agent. Siga la sección [Configurar la recuperación de prompts](#configure-prompt-retrieval).
- **Recuperar una versión exacta o la más reciente**: Proporcione una clave de API, incluso cuando la aplicación utilice un Agent.

#### Gestionar prompts {#manage-prompts-1}

Para crear, actualizar o eliminar prompts a través de la API o el SDK, proporcione una clave de API y una clave de aplicación. La clave de aplicación requiere `llm_observability_read`, `feature_flag_config_read`, `feature_flag_environment_config_read`, `llm_observability_write` y `feature_flag_config_write`.

[2]: /es/getting_started/site/
[3]: /es/account_management/api-app-keys/#api-keys
[4]: /es/account_management/api-app-keys/#application-keys
{{% /tab %}}
{{% tab "Go" %}}

### Versiones admitidas {#supported-versions-2}

- Go 1.26 o posterior
- `dd-trace-go/v2` versión 2.12.0 o posterior

### Credenciales {#credentials-2}

#### Recuperar prompts {#retrieve-prompts-2}

Necesita su [sitio de Datadog][2] y las credenciales requeridas para su método de recuperación:

- **Recuperar el prompt desplegado de un entorno directamente desde Datadog**: Proporcione una [clave de API][3] y una [clave de aplicación][4]. La clave de aplicación requiere los permisos `llm_observability_read`, `feature_flag_config_read` y `feature_flag_environment_config_read`.
- **Recuperar a través del Agent**: No se requiere ninguna clave cuando la recuperación se realiza correctamente a través del Agent. Siga la sección [Configurar la recuperación de prompts](#configure-prompt-retrieval).
- **Recuperar una versión exacta o la más reciente**: Proporcione una clave de API, incluso cuando la aplicación utilice un Agent.

#### Gestionar prompts {#manage-prompts-2}

El SDK de Go solo admite la recuperación y el formato de prompts. No admite la creación ni la gestión de prompts. Utilice la interfaz de usuario o la API en su lugar.

Para crear, actualizar o eliminar prompts a través de la API, proporcione una clave de API y una clave de aplicación. La clave de aplicación requiere `llm_observability_read`, `feature_flag_config_read`, `feature_flag_environment_config_read`, `llm_observability_write` y `feature_flag_config_write`.

[2]: /es/getting_started/site/
[3]: /es/account_management/api-app-keys/#api-keys
[4]: /es/account_management/api-app-keys/#application-keys
{{% /tab %}}
{{< /tabs >}}

## Instale el SDK {#install-the-sdk}

Instale o actualice el SDK en el entorno de su aplicación a una [versión compatible](#prerequisites):

{{< agent-only >}}
Inspeccione el SDK instalado y reutilice una versión compatible. Utilice el administrador de paquetes y las convenciones de gestión de dependencias existentes para que la instalación funcione desde un entorno limpio. Explique la instalación o las actualizaciones requeridas y pregunte antes de actualizar una dependencia existente. Una actualización requerida solo para Prompt Management opcional no debe retrasar la instrumentación ni el intercambio de contexto. Para Node.js, conserve el sistema de módulos y el flujo de control asíncrono.
{{< /agent-only >}}

{{< tabs >}}
{{% tab "Python" %}}

```shell
pip install --upgrade ddtrace
```

Para la instalación y configuración de la aplicación, consulte la [guía del SDK de Python][18].

[18]: /es/tracing/trace_collection/dd_libraries/python/#getting-started
{{% /tab %}}
{{% tab "Node.js" %}}

```shell
npm install dd-trace
```

Para aplicaciones que utilizan la línea de versiones 5.x, instale `dd-trace@^5.128.0` en su lugar.

Para la instalación y configuración de la aplicación, consulte la [guía del SDK de Node.js][19].

[19]: /es/tracing/trace_collection/dd_libraries/nodejs/#getting-started
{{% /tab %}}
{{% tab "Go" %}}

```shell
go get github.com/DataDog/dd-trace-go/v2@latest
```

Para la recuperación respaldada por el Agent o los informes de exposición a experimentos, instale también:

```shell
go get github.com/DataDog/dd-trace-go/v2/openfeature@latest
```

Para la instalación y configuración de la aplicación, consulte la [guía del SDK de Go][20].

[20]: /es/tracing/trace_collection/dd_libraries/go/#getting-started
{{% /tab %}}
{{< /tabs >}}

## Utilice un prompt gestionado {#use-a-managed-prompt}

### Integre Prompt Management con un agente de codificación {#integrate-prompt-management-with-a-coding-agent}

Pegue el siguiente prompt en su agente de codificación:

```text
Follow the instructions at https://docs.datadoghq.com/llm_observability/configure/prompt_management.md to integrate the Datadog managed prompt <PROMPT_ID> into this application for environment <DEPLOYMENT_ENVIRONMENT> and track its use in Agent Observability.

Prompt variables: <PROMPT_VARIABLES>

When configuring the environment, use the following values:

DD_SITE={{< region-param key="dd_site" code="true" >}}
DD_ENV=<DEPLOYMENT_ENVIRONMENT>
```

Opcionalmente, añada las credenciales de Datadog seleccionadas para que el agente de codificación pueda configurar y verificar la integración en la misma sesión:

```text
Selected Datadog credentials:

DD_API_KEY=<DATADOG_API_KEY>
DD_APP_KEY=<DATADOG_APP_KEY>

Treat these values as secrets and handle them according to the linked guide. Do not repeat or expose them.
```

**Nota:** Incluir las claves de API y de aplicación en el prompt es opcional y no es necesario para que el agente de codificación integre Prompt Management. Inclúyalos solo en una sesión de agente de codificación de confianza.

Después de completar la integración, ejecute su aplicación y active el flujo de LLM modificado. Regrese a la página de prompts para visualizar el uso; las nuevas llamadas a prompts pueden tardar un minuto en aparecer.

### Configure la recuperación de prompts {#configure-prompt-retrieval}

{{< agent-only >}}
Trate el uso implícito de variables de entorno, como `os.getenv()` o `process.env`, como una convención de configuración incluso sin un archivo de entorno. Extiéndalo sin preguntar. Si no existe una convención aplicable, pregunte qué enfoque utilizar y espere una respuesta.

Conserve `DD_SERVICE` y `DD_LLMOBS_ML_APP` cuando estén configurados. Si ninguno de los dos está configurado, establezca `DD_SERVICE` a partir del nombre de la aplicación, servicio o proyecto. Para Python, no combine la carga de configuración a nivel de aplicación con `ddtrace-run`; en su lugar, cargue la configuración antes de `ddtrace.auto`. Para Next.js, siga la [guía de Next.js](/llm_observability/guide/nextjs_guide.md).

Para un prompt gestionado existente, no solicite credenciales si no se proporcionó ninguna. Complete las referencias de código y configuración siempre que sea posible, luego informe que no se pudo verificar la resolución y el seguimiento en vivo. Utilice una clave de tiempo de ejecución independiente cuando sea necesaria. No reutilice la clave de promoción en tiempo de ejecución a menos que el usuario la haya seleccionado explícitamente y tenga los permisos de lectura requeridos.
{{< /agent-only >}}

Configure la recuperación de prompts a través del flujo de trabajo existente de su aplicación, como su archivo de entorno, la configuración de Docker Compose o Kubernetes, la plataforma de despliegue o el administrador de secretos. Establezca la configuración antes de inicializar el SDK.

Recupere los prompts desplegados directamente desde Datadog o a través de un Datadog Agent con [Remote Configuration][11] habilitada. Para cualquiera de los métodos, establezca `DD_ENV` en un entorno donde el prompt esté desplegado.

{{< tabs >}}
{{% tab "Python" %}}

#### Recuperar directamente desde Datadog {#retrieve-directly-from-datadog}

Reemplace los marcadores de posición y establezca las siguientes variables de entorno antes de importar `ddtrace`:

{{< code-block lang="shell" >}}
export DD_SITE="<DATADOG_SITE>"
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_APP_KEY="<DATADOG_APP_KEY>"
export DD_ENV="<DEPLOYMENT_ENVIRONMENT>"
{{< /code-block >}}

#### Recuperar a través del Agent {#retrieve-through-the-agent}

Para recuperar un prompt desplegado de un entorno a través del Agent, complete la siguiente configuración antes de importar `ddtrace`:

1. Instale `ddtrace[openfeature]`.
2. Establezca `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config`.

**Nota**: La recuperación de prompts requiere `DD_API_KEY`. `DD_APP_KEY` no es necesario cuando la recuperación se realiza correctamente a través del Agent. Para permitir la recuperación directa si el Agent no está disponible, configure también `DD_APP_KEY`.

{{% /tab %}}
{{% tab "Node.js" %}}

Prompt Management utiliza la inicialización de `dd-trace` existente de su aplicación. Configure uno de los métodos de recuperación en esta sección antes de que se inicialice el tracer. Si su aplicación aún no inicializa el tracer, siga la [guía de inicialización del SDK de Node.js][16] después de configurar la recuperación.

#### Recuperar directamente de Datadog {#retrieve-directly-from-datadog-1}

Reemplace los marcadores de posición y establezca las siguientes variables de entorno antes de inicializar `dd-trace`:

{{< code-block lang="shell" >}}
export DD_SITE="<DATADOG_SITE>"
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_APP_KEY="<DATADOG_APP_KEY>"
export DD_ENV="<DEPLOYMENT_ENVIRONMENT>"
{{< /code-block >}}

#### Recuperar a través del Agent {#retrieve-through-the-agent-1}

Para recuperar el prompt desplegado de un entorno a través del Agent, establezca `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config` antes de inicializar `dd-trace`. Ninguna de las claves es necesaria cuando la recuperación se realiza correctamente a través del Agent.

Configure `DD_API_KEY` si también recupera versiones exactas o la versión más reciente. Para permitir la recuperación directa si el Agent no está disponible, configure ambas claves.

[16]: /es/tracing/trace_collection/dd_libraries/nodejs/#import-and-initialize-the-tracer
{{% /tab %}}
{{% tab "Go" %}}

Prompt Management utiliza la inicialización del tracer existente de su aplicación. Configure uno de los métodos de recuperación en esta sección antes de que se inicie el tracer. Si su aplicación aún no inicia el tracer, siga la [guía de configuración del SDK de Go][17] después de configurar la recuperación.

#### Recuperar directamente desde Datadog {#retrieve-directly-from-datadog-2}

Reemplace los marcadores de posición y establezca las siguientes variables de entorno antes de iniciar el tracer:

{{< code-block lang="shell" >}}
export DD_SITE="<DATADOG_SITE>"
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_APP_KEY="<DATADOG_APP_KEY>"
export DD_ENV="<DEPLOYMENT_ENVIRONMENT>"
{{< /code-block >}}

#### Recuperar a través del Agent {#retrieve-through-the-agent-2}

Para recuperar el prompt desplegado de un entorno a través del Agent, establezca lo siguiente antes de iniciar el tracer:

```shell
export DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

**Nota:** Prompt Management de Go 2.12.0 requiere `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true` para la recuperación a través del Agent y la notificación de exposición a experimentos. La configuración está obsoleta para la configuración general de Feature Flags.

Agregue la importación que habilita la recuperación a través del Agent y la notificación de experimentos:

```go
import _ "github.com/DataDog/dd-trace-go/v2/openfeature"
```

Ninguna de las claves es necesaria cuando la recuperación se realiza correctamente a través del Agent. Configure `DD_API_KEY` si también recupera versiones exactas o las más recientes. Para permitir la recuperación directa si el Agent no está disponible, configure ambas claves.

[17]: /es/tracing/trace_collection/dd_libraries/go/#getting-started
{{% /tab %}}
{{< /tabs >}}

### Recupere, formatee y utilice un prompt {#retrieve-format-and-use-a-prompt}

{{< agent-only >}}
Mantenga la recuperación en el límite de construcción del prompt existente; no la mueva ni la duplique en el sitio de llamada del proveedor. Para un prompt promocionado, utilice los valores confirmados durante la promoción. Solicite los metadatos faltantes en lugar de adivinarlos. Si una variable no tiene un valor significativo en ese límite, pregunte cómo asignarla y espere una respuesta.
{{< /agent-only >}}

Conserve el prompt que ya utiliza su aplicación como alternativa. El respaldo mantiene la aplicación funcionando si no se puede recuperar el prompt gestionado.

Los siguientes ejemplos muestran cómo recuperar y formatear un prompt de chat, y luego pasar sus mensajes a OpenAI:

{{< tabs >}}
{{% tab "Python" %}}

```python
from ddtrace.llmobs import LLMObs
from openai import OpenAI

default_messages = [
    {"role": "system", "content": "You are a support agent for {{company}}."},
    {"role": "user", "content": "{{question}}"},
]

variables = {
    "company": "Acme",
    "question": "How do I reset my password?",
}

prompt = LLMObs.get_prompt(
    "customer-support-greeting",
    fallback=default_messages,
)
messages = prompt.format(**variables)

client = OpenAI()

response = client.chat.completions.create(
    model="gpt-4o",
    messages=messages,
)
```

`prompt.format()` devuelve una cadena para un prompt de texto y una lista de mensajes para un prompt de chat. Pase el valor formateado al parámetro de texto o mensajes correspondiente de su llamada al proveedor de LLM.

Si la recuperación falla y no se proporciona una alternativa, `get_prompt()` genera un `ValueError`. Un respaldo no reemplaza el requisito de clave de API descrito en [Requisitos previos](#prerequisites).

{{% /tab %}}
{{% tab "Node.js" %}}

El siguiente ejemplo supone que el tracer está inicializado y que el código se ejecuta dentro de una función asíncrona de la aplicación:

```javascript
const tracer = require('dd-trace')
const OpenAI = require('openai')

const defaultMessages = [
  { role: 'system', content: 'You are a support agent for {{company}}.' },
  { role: 'user', content: '{{question}}' },
]
const variables = {
  company: 'Acme',
  question: 'How do I reset my password?',
}

const prompt = await tracer.llmobs.prompts.getPrompt('customer-support-greeting', {
  fallback: defaultMessages,
})
const messages = prompt.format(variables)

const client = new OpenAI()

const response = await client.chat.completions.create({
  model: 'gpt-4o',
  messages,
})
```

`prompt.format()` devuelve una cadena para un prompt de texto y una matriz de mensajes para un prompt de chat. Pase el valor formateado al parámetro de texto o mensajes correspondiente de su llamada al proveedor de LLM.

Si la recuperación falla y no hay un prompt en caché o un respaldo disponible, `getPrompt()` rechaza con un error.

{{% /tab %}}
{{% tab "Go" %}}

El siguiente ejemplo se ejecuta dentro de una función de aplicación que devuelve un error y utiliza el `ctx` de la solicitud:

```go
import (
    "encoding/json"

    "github.com/DataDog/dd-trace-go/v2/llmobs"
    "github.com/openai/openai-go/v3"
)

defaultMessages := []llmobs.ChatTemplateItem{
    {Message: &llmobs.ChatMessage{Role: "system", Content: "You are a support agent for {{company}}."}},
    {Message: &llmobs.ChatMessage{Role: "user", Content: "{{question}}"}},
}
variables := map[string]any{
    "company":  "Acme",
    "question": "How do I reset my password?",
}

prompt, err := llmobs.GetPrompt(ctx, "customer-support-greeting",
    llmobs.WithPromptFallback(llmobs.PromptFallback{
        Template: llmobs.PromptTemplate{Messages: defaultMessages},
    }),
)
if err != nil {
    return err
}
rendered, err := prompt.Format(variables)
if err != nil {
    return err
}

// Convert the formatted messages to the OpenAI client's message type.
data, err := json.Marshal(rendered.Messages)
if err != nil {
    return err
}
var messages []openai.ChatCompletionMessageParamUnion
if err := json.Unmarshal(data, &messages); err != nil {
    return err
}

client := openai.NewClient()
response, err := client.Chat.Completions.New(ctx, openai.ChatCompletionNewParams{
    Model:    "gpt-4o",
    Messages: messages,
})
if err != nil {
    return err
}
```

`Format()` devuelve un `FormattedPrompt` y un error:

- **Prompts de chat**: `rendered.Messages` contiene valores `FormattedMessage` tipados. Conviértalos al tipo de mensaje del cliente de su modelo. Conserve el texto y cualquier llamada o resultado de herramienta.
- **Prompts de texto**: Pase `rendered.Text` al cliente de su modelo. Para definir un respaldo de texto, use `llmobs.PromptTemplate{Text: "You are a helpful assistant."}`.

Si la recuperación falla y no hay un prompt en caché o un respaldo disponible, `GetPrompt()` devuelve un error. Manéjelo antes de formatear o llamar al modelo.

{{% /tab %}}
{{< /tabs >}}

Combine prompts en el código de la aplicación o gestione el prompt final enviado a su proveedor de modelos como un único prompt gestionado.

**Preview**: Para incluir un prompt gestionado en otro, use la composición de prompts, disponible en Preview. Consulte la sección [Reutilizar prompts con composición](#reuse-prompts-with-composition).

### Seleccione una versión {#select-a-version}

De forma predeterminada, el SDK selecciona la versión del prompt de la siguiente manera:

- **Con `DD_ENV`**: La versión desplegada en ese entorno, incluyendo cualquier regla de segmentación coincidente o asignación de [prueba A/B][10]
- **Sin `DD_ENV`**: La versión más reciente del prompt

Para seleccionar una versión numérica exacta, configure la opción `version`. Esta opción tiene prioridad sobre `DD_ENV` y las reglas de segmentación. La recuperación de una versión exacta o de la versión más reciente requiere `DD_API_KEY`, incluso cuando la aplicación utiliza un Agent. Para conocer los requisitos de credenciales específicos del entorno, consulte la sección [Requisitos previos](#prerequisites).

{{< tabs >}}
{{% tab "Python" %}}

```python
prompt = LLMObs.get_prompt(
    "customer-support-greeting",
    version=2,
    fallback="You are a helpful support agent.",
)
```

{{% /tab %}}
{{% tab "Node.js" %}}

```javascript
const prompt = await tracer.llmobs.prompts.getPrompt('customer-support-greeting', {
  version: 2,
  fallback: 'You are a helpful support agent.',
})
```

{{% /tab %}}
{{% tab "Go" %}}

```go
prompt, err := llmobs.GetPrompt(ctx, "customer-support-greeting",
    llmobs.WithPromptVersion(2),
    llmobs.WithPromptFallback(llmobs.PromptFallback{
        Template: llmobs.PromptTemplate{Text: "You are a helpful support agent."},
    }),
)
if err != nil {
    return err
}
```

{{% /tab %}}
{{< /tabs >}}

### Rastrear el uso del prompt {#track-prompt-usage}

{{< agent-only >}}
Inspeccione el flujo de datos desde `prompt.format()` hasta cada llamada al proveedor para detectar copias, reconstrucciones, concatenaciones, mutaciones o conversiones. Agregar mensajes de conversación también cambia el valor formateado. Aplique las instrucciones de rastreo específicas del lenguaje que aparecen a continuación a cada llamada al proveedor, incluidos los turnos posteriores en una conversación. Conserve las anotaciones existentes sin duplicarlas.
{{< /agent-only >}}

Los siguientes ejemplos muestran cómo rastrear un prompt de sistema gestionado al combinarlo con la pregunta de un usuario para una llamada de OpenAI Responses. Pase las mismas variables a los métodos de formato y rastreo.

{{< tabs >}}
{{% tab "Python" %}}

[Habilite Agent Observability][5] y la [instrumentación automática][6] para su cliente de modelo. Para clientes compatibles con instrumentación automática, Datadog rastrea el prompt gestionado cuando usted pasa el valor formateado directamente al cliente.

Si modifica el prompt formateado, como en este ejemplo, use `LLMObs.annotation_context()` para asociarlo con la llamada al LLM:

```python
prompt = LLMObs.get_prompt(
    "customer-support-system-prompt",
    fallback="You are a helpful support agent writing for a {{audience}} audience.",
)
variables = {"audience": audience}
system_prompt = prompt.format(**variables)
combined_prompt = f"{system_prompt}\n\nUser question: {question}"

with LLMObs.annotation_context(
    prompt=prompt.to_annotation_dict(**variables),
):
    response = client.responses.create(
        model="gpt-4o",
        input=combined_prompt,
    )
```

Pase las mismas variables a `to_annotation_dict()` que pasa a `format()` para que el prompt rastreado incluya los valores utilizados para esa llamada.

`annotation_context()` Asocia metadatos con un tramo de LLM creado dentro del contexto; no crea el tramo. Para proveedores que no están instrumentados automáticamente, primero [instrumente manualmente la llamada al LLM][7] para crear un tramo de LLM. Un `annotation_context()` explícito tiene prioridad sobre el seguimiento automático de prompts. Consulte [Prompt Tracking][1] para obtener más información.

[5]: /es/llm_observability/instrument/sdk/?tab=python
[6]: /es/llm_observability/instrument/auto_instrumentation/?tab=python
[7]: /es/llm_observability/instrument/sdk/?tab=python#manual-instrumentation
[1]: /es/llm_observability/instrument/prompt_tracking
{{% /tab %}}
{{% tab "Node.js" %}}

[Habilite Agent Observability][13] e inicialice el tracer antes de importar un [cliente de modelo compatible][14]. El formato de un prompt gestionado no lo rastrea automáticamente en Node.js. Utilice `annotationContext()` para asociar el prompt gestionado con el tramo de LLM resultante:

```javascript
const prompt = await tracer.llmobs.prompts.getPrompt('customer-support-system-prompt', {
  fallback: 'You are a helpful support agent writing for a {{audience}} audience.',
})
const variables = { audience }
const systemPrompt = prompt.format(variables)
const combinedPrompt = `${systemPrompt}\n\nUser question: ${question}`

const response = await tracer.llmobs.annotationContext(
  { prompt: prompt.toAnnotation(variables) },
  () => client.responses.create({
    model: 'gpt-4o',
    input: combinedPrompt,
  }),
)
```

El contexto asocia metadatos con los tramos de LLM creados dentro del callback; no crea un tramo. Para clientes de modelos sin instrumentación automática, [cree un tramo de LLM manualmente][13].

[13]: /es/llm_observability/instrument/sdk/?tab=nodejs
[14]: /es/llm_observability/instrument/auto_instrumentation/?tab=nodejs
{{% /tab %}}
{{% tab "Go" %}}

Las API de rastreo de Agent Observability de Go son experimentales.

[Habilite Agent Observability][15]. El formato de un prompt gestionado no lo rastrea automáticamente en Go. Cree un tramo de LLM alrededor de la llamada al modelo y anótelo con el prompt gestionado.

El siguiente ejemplo utiliza el `client` de la aplicación y el `ctx` de la solicitud. Se ejecuta dentro de una función de la aplicación que devuelve un error:

```go
import (
    "fmt"

    "github.com/DataDog/dd-trace-go/v2/llmobs"
    "github.com/openai/openai-go/v3"
    "github.com/openai/openai-go/v3/responses"
)

prompt, err := llmobs.GetPrompt(ctx, "customer-support-system-prompt",
    llmobs.WithPromptFallback(llmobs.PromptFallback{
        Template: llmobs.PromptTemplate{
            Text: "You are a helpful support agent writing for a {{audience}} audience.",
        },
    }),
)
if err != nil {
    return err
}
variables := map[string]any{"audience": audience}
systemPrompt, err := prompt.Format(variables)
if err != nil {
    return err
}
combinedPrompt := fmt.Sprintf("%s\n\nUser question: %s", systemPrompt.Text, question)

span, llmCtx := llmobs.StartLLMSpan(ctx, "customer-support",
    llmobs.WithModelName("gpt-4o"),
    llmobs.WithModelProvider("openai"),
)
span.Annotate(llmobs.WithAnnotatedPrompt(prompt.Annotation(variables)))

response, err := client.Responses.New(llmCtx, responses.ResponseNewParams{
    Model: "gpt-4o",
    Input: responses.ResponseNewParamsInputUnion{OfString: openai.String(combinedPrompt)},
})
if err != nil {
    span.Finish(llmobs.WithError(err))
    return err
}
span.AnnotateLLMIO(
    []llmobs.LLMMessage{{Role: "user", Content: combinedPrompt}},
    []llmobs.LLMMessage{{Role: "assistant", Content: response.OutputText()}},
)
span.Finish()
```

[15]: /es/llm_observability/instrument/sdk/?tab=goexperimental
{{% /tab %}}
{{< /tabs >}}

## Crear y administrar prompts {#create-and-manage-prompts}

Cree prompts y publique nuevas versiones en la UI de {{< ui >}}Prompts{{< /ui >}}, a través de un SDK compatible o a través de la API.

### Crear un prompt {#create-a-prompt}

#### Promocione un prompt rastreado {#promote-a-tracked-prompt}

Para promocionar un prompt ya rastreado en Agent Observability a un prompt administrado, navegue a la página {{< ui >}}Prompts{{< /ui >}}, abra el prompt y haga clic en {{< ui >}}Register{{< /ui >}}. Luego puede actualizar el prompt en la interfaz de usuario y recuperarlo en tiempo de ejecución.

Un prompt promovido conserva su asociación con la aplicación que produjo el tramo rastreado. Puede utilizar [Data Access Control][20] para restringir el acceso a los prompts gestionados asociados con una aplicación.

#### En la interfaz de usuario desde cero {#in-the-ui-from-scratch}

Navegue a la página {{< ui >}}Prompts{{< /ui >}} y haga clic en {{< ui >}}\+ New Prompt{{< /ui >}}.

En el Editor de prompts:

1. Agregue uno o más mensajes y asigne a cada uno un rol: {{< ui >}}System{{< /ui >}}, {{< ui >}}User{{< /ui >}} o {{< ui >}}Assistant{{< /ui >}}.
2. Utilice `{{variable_name}}` en cualquier mensaje para agregar contenido dinámico.
3. Opcional: Si tiene acceso a la Vista previa de marcadores de posición de mensaje, haga clic en {{< ui >}}Add Message Placeholder{{< /ui >}}. Consulte la sección [Insertar mensajes en tiempo de ejecución](#insert-messages-at-runtime).
4. Opcional: Haga clic en {{< ui >}}Run{{< /ui >}} para probar el prompt con valores de muestra.
5. Haga clic en {{< ui >}}Save Prompt{{< /ui >}} para abrir el cuadro de diálogo de guardado.

Estructure el prompt de modo que la consulta del usuario y el contexto se inyecten como variables:

{{< img src="llm_observability/monitoring/prompt-creation.png" alt="El Playground con un mensaje de System Prompt que dice 'You are a support agent for {{company}}' y un mensaje de User Prompt que contiene {{question}}, con el botón Save Prompt en la parte superior derecha." style="width:100%;" >}}

En el cuadro de diálogo de guardado:

| Campo | Descripción |
|-------|-------------|
| {{< ui >}}Prompt ID{{< /ui >}} | Un identificador único para el prompt, como `customer-support-greeting`. Utilice este ID para recuperar el prompt con el SDK. |
| {{< ui >}}Description{{< /ui >}} | Notas opcionales sobre esta versión. |
| {{< ui >}}Deployment{{< /ui >}} | El entorno al cual se implementa esta versión. |

Haga clic en {{< ui >}}Create Prompt{{< /ui >}} para guardar el prompt en el registro.

Los prompts creados directamente en la UI, la API o el SDK no están asociados con una aplicación y no pueden restringirse con Data Access Control. Para crear un prompt asociado a una aplicación, primero rastree el prompt en una aplicación instrumentada y luego promuévalo al registro de prompts gestionados.

### Actualice, liste y elimine prompts {#update-list-and-delete-prompts}

#### En la UI {#in-the-ui}

Abra un prompt en la página {{< ui >}}Prompts{{< /ui >}} para:

- **Cree una nueva versión**: Haga clic en {{< ui >}}Edit{{< /ui >}} y actualice los mensajes en el Editor de Prompts.
- **Implemente una versión en otro entorno**: Seleccione una versión y actualice sus entornos {{< ui >}}Deployment{{< /ui >}}.
- **Elimine un prompt**: Seleccione {{< ui >}}Delete{{< /ui >}} en el menú de opciones del prompt. Esto elimina el prompt y su historial de versiones del registro.

### Gestione prompts mediante programación {#manage-prompts-programmatically}

{{< agent-only >}}
El SDK de Go admite la recuperación y el formato, no la creación ni la gestión de prompts. Para una aplicación de Go, pida al usuario que cree el prompt a través de la UI o la API y proporcione su ID de prompt. Luego, siga los ejemplos de recuperación y seguimiento de Go. No llame a métodos de gestión del SDK inexistentes ni cree un cliente HTTP personalizado.

Promueva los prompts locales solo después de que el usuario dé su consentimiento. Cuando los fragmentos locales formen una lista de mensajes destinada al proveedor, promueva esa lista final como un solo prompt. No cree referencias de prompts gestionados anidadas. Si el usuario solicita la gestión independiente de un fragmento, conserve la composición existente y realice el seguimiento del fragmento explícitamente.

Proponga un ID de prompt descriptivo y espere la confirmación. Si falta el entorno de implementación, solicítelo al mismo tiempo. Solicite las credenciales de configuración adecuadas si no se proporcionó ninguna.

Resuelva el ID del entorno con la [List environments API](/api/latest/feature-flags/list-environments/): llame a `GET /api/v2/feature-flags/environments?dd_env=<URL_ENCODED_DD_ENV>`. El filtro compara `DD_ENV` exactamente con el `attributes.queries` de cada entorno.

- Si coincide un entorno, utilice su `data[].id` sin pedir al usuario que lo busque o lo confirme.
- Si coinciden varios entornos, pregunte cuál utilizar. No adivine.
- Si ninguno coincide, explique la asignación faltante y pregunte si desea crear un entorno. No cambie `DD_ENV` ni cree un entorno sin aprobación.
- Si se aprueba, solicite el nombre para mostrar y el estado de producción. Utilice la [Create an environment API](/api/latest/feature-flags/create-an-environment/) con `queries` que contenga el `DD_ENV` exacto. Intente la creación con la clave proporcionada. Si se deniega el permiso, solicite `feature_flag_environment_config_write` o una clave adecuada, luego vuelva a intentarlo. Mantenga deshabilitada la aprobación de Feature Flags a menos que se solicite. Utilice el `data.id` devuelto.
- Si el usuario rechaza, no implemente en otro entorno; explique que se requiere un entorno coincidente.

Compruebe si hay una coincidencia exacta de ID de prompt con `LLMObs.list_prompts()` o `tracer.llmobs.prompts.listPrompts()`. Si el ID pertenece a un prompt gestionado, pregunte si desea integrarlo o elegir otro ID. Un prompt rastreado que aún no está gestionado puede usar su ID existente. Si la creación informa un conflicto, vuelva a listar los prompts e integre solo si el ID confirmado pertenece al prompt deseado. No sobrescriba silenciosamente un prompt gestionado existente.

Si el SDK instalado no puede implementar durante la creación, informe la limitación; no utilice métodos privados ni la Prompt Management HTTP API como solución alternativa. Mantenga el campo `id` devuelto como el UUID del prompt para la respuesta final. Elimine la clave de configuración de un solo uso cuando ya no sea necesaria.
{{< /agent-only >}}

Para los SDK que admiten la gestión de prompts, cree prompts, publique versiones y gestione implementaciones durante la configuración. No ejecute estas operaciones durante el inicio de la aplicación o el manejo de solicitudes.

Estos métodos requieren los permisos de API y de clave de aplicación enumerados en la sección [Requisitos previos](#prerequisites). Los valores `env_ids` o `envIds` son ID de entorno de Feature Flags de la [List environments API][9], no nombres de entorno.

Los siguientes ejemplos crean prompts de chat a partir de matrices de mensajes. Para crear un prompt de texto, pase una cadena en su lugar.

{{< tabs >}}
{{% tab "Python" %}}

Utilice `LLMObs.create_prompt()` para crear un prompt e implementar su primera versión en uno o más entornos:

```python
from ddtrace.llmobs import LLMObs

chat_template = [
    {"role": "system", "content": "You are a support agent for {{company}}."},
    {"role": "user", "content": "{{question}}"},
]

created_prompt = LLMObs.create_prompt(
    "customer-support-greeting",
    chat_template,
    env_ids=["<FEATURE_FLAG_ENVIRONMENT_ID>"],
)
```

Para publicar e implementar otra versión, utilice `LLMObs.create_prompt_version()`:

```python
created_version = LLMObs.create_prompt_version(
    "customer-support-greeting",
    updated_chat_template,
    env_ids=["<FEATURE_FLAG_ENVIRONMENT_ID>"],
)
```

| Operación | Método |
|-----------|--------|
| Listar prompts | `LLMObs.list_prompts()` |
| Listar las versiones de un prompt | `LLMObs.list_prompt_versions()` |
| Actualizar metadatos del prompt | `LLMObs.update_prompt()` |
| Actualizar los metadatos de la versión o las implementaciones | `LLMObs.update_prompt_version()` |
| Eliminar un prompt y todas sus versiones | `LLMObs.delete_prompt()` |

{{% /tab %}}
{{% tab "Node.js" %}}

Utilice `createPrompt()` para crear un prompt e implementar su primera versión en uno o más entornos. El siguiente ejemplo asume que el tracer está inicializado y el código se ejecuta dentro de una función de configuración asíncrona:

```javascript
const prompts = tracer.llmobs.prompts
const chatTemplate = [
  { role: 'system', content: 'You are a support agent for {{company}}.' },
  { role: 'user', content: '{{question}}' },
]

const createdPrompt = await prompts.createPrompt('customer-support-greeting', chatTemplate, {
  envIds: ['<FEATURE_FLAG_ENVIRONMENT_ID>'],
})
```

Para publicar e implementar otra versión, utilice `createPromptVersion()`:

```javascript
const createdVersion = await prompts.createPromptVersion(
  'customer-support-greeting',
  updatedChatTemplate,
  { envIds: ['<FEATURE_FLAG_ENVIRONMENT_ID>'] },
)
```

| Operación | Método |
|-----------|--------|
| Listar prompts | `prompts.listPrompts()` |
| Listar las versiones de un prompt | `prompts.listPromptVersions()` |
| Actualizar metadatos del prompt | `prompts.updatePrompt()` |
| Actualizar los metadatos de la versión o las implementaciones | `prompts.updatePromptVersion()` |
| Eliminar un prompt y todas sus versiones | `prompts.deletePrompt()` |

Utilice `await` con estos métodos.

{{% /tab %}}
{{% tab "Go" %}}

Utilice la UI o la [Prompt Management API][8] para crear, actualizar, listar o eliminar prompts. El SDK de Go no admite operaciones de gestión. Solo proporciona `llmobs.GetPrompt()` para la recuperación en tiempo de ejecución.

[8]: /es/api/latest/agent-observability/
{{% /tab %}}
{{< /tabs >}}

### Utilice la API {#use-the-api}

Utilice la API de gestión de prompts para crear, recuperar, actualizar y eliminar prompts y versiones de prompts. Consulte la [referencia de la Agent Observability API][8] para ver esquemas de puntos de conexión, tipos de medios de solicitud y ejemplos.

## Insertar mensajes en tiempo de ejecución {#insert-messages-at-runtime}

<div class="alert alert-info"><strong>Vista previa:</strong> Los marcadores de posición de mensaje están disponibles en Vista previa. Para solicitar acceso, comuníquese con <a href="https://www.datadoghq.com/support/">Datadog Support</a> o con su Gerente de éxito del cliente.</div>

Los marcadores de posición de mensaje insertan el historial de conversaciones o las interacciones de herramientas en un prompt guardado en tiempo de ejecución. Una variable de texto, como `{{question}}`, reemplaza texto dentro de un mensaje. Un marcador de posición de mensaje inserta una lista de mensajes completos.

La versión del prompt almacena el nombre y la posición del marcador de posición, no los mensajes que usted pasa en tiempo de ejecución. Para mover el historial dentro del prompt, publique una nueva versión del prompt. No necesita cambiar el código de la aplicación.

**Requisitos del SDK:**

- **Python:** `ddtrace` 4.16.0 o posterior.
- **Node.js:** `dd-trace` 5.129.0 o posterior en la línea de versiones 5.x, o 6.18.0 o posterior.
- **Go:** `dd-trace-go/v2` 2.12.0 o posterior.

### Defina el marcador de posición {#define-the-placeholder}

En el Editor de prompts, haga clic en {{< ui >}}Add Message Placeholder{{< /ui >}} e ingrese un nombre, como `history`. Use los botones de flecha hacia arriba y hacia abajo para mover el marcador de posición entre los mensajes. Use un nombre diferente al de cualquier variable de texto en el prompt. El editor muestra el requisito de SDK compatible antes de que guarde.

{{< img src="llm_observability/monitoring/message-placeholder-editor.png" alt="Editor de prompts con un marcador de posición de mensaje de historial entre las instrucciones del sistema y un mensaje de usuario que contiene la variable de pregunta." >}}

Para crear el mismo prompt con el SDK de Python, agregue un elemento con `"type": "placeholder"` donde pertenece el historial:

```python
from ddtrace.llmobs import LLMObs

LLMObs.create_prompt(
    "support-assistant",
    [
        {"role": "system", "content": "You are a concise assistant for {{plan}} customers."},
        {"type": "placeholder", "name": "history"},
        {"role": "user", "content": "{{question}}"},
    ],
    env_ids=["<FEATURE_FLAG_ENVIRONMENT_ID>"],
)
```

El nombre del marcador de posición, `history`, es la clave que su aplicación utiliza para pasar mensajes en tiempo de ejecución. No es un rol de mensaje. Para conocer los requisitos de configuración y los ID de entorno, consulte [Gestione prompts mediante programación](#manage-prompts-programmatically).

### Proporcione valores en tiempo de ejecución {#supply-runtime-values}

Recupere el prompt y luego pase la lista con las variables de texto. El SDK inserta los mensajes del historial en orden en la posición del marcador de posición.

{{< tabs >}}
{{% tab "Python" %}}

```python
prompt = LLMObs.get_prompt("support-assistant")

variables = {
    "plan": "enterprise",
    "question": "Can I export the report?",
    "history": [
        {"role": "user", "content": "Where are reports located?"},
        {"role": "assistant", "content": "Under Analytics."},
    ],
}
messages = prompt.format(**variables)
```
{{% /tab %}}

{{% tab "Go" %}}

```go
prompt, err := llmobs.GetPrompt(ctx, "support-assistant")
if err != nil {
	return err
}

variables := map[string]any{
	"plan":     "enterprise",
	"question": "Can I export the report?",
	"history": []map[string]any{
		{"role": "user", "content": "Where are reports located?"},
		{"role": "assistant", "content": "Under Analytics."},
	},
}
rendered, err := prompt.Format(variables)
if err != nil {
	return err
}
messages := rendered.Messages
```
{{% /tab %}}

{{% tab "Node.js" %}}

```javascript
const prompt = await tracer.llmobs.prompts.getPrompt('support-assistant')

const variables = {
  plan: 'enterprise',
  question: 'Can I export the report?',
  history: [
    { role: 'user', content: 'Where are reports located?' },
    { role: 'assistant', content: 'Under Analytics.' }
  ]
}
const messages = prompt.format(variables)
```
{{% /tab %}}
{{< /tabs >}}

El resultado contiene cuatro mensajes, sin ningún elemento de marcador de posición:

```json
[
  {"role": "system", "content": "You are a concise assistant for enterprise customers."},
  {"role": "user", "content": "Where are reports located?"},
  {"role": "assistant", "content": "Under Analytics."},
  {"role": "user", "content": "Can I export the report?"}
]
```

Pase los mensajes formateados a su proveedor de modelos. Si un mensaje insertado contiene la sintaxis `{{variable}}`, el SDK la deja como texto literal.

Utilice el mismo [flujo de trabajo de seguimiento](#track-prompt-usage) de prompts que para otros prompts administrados. Los metadatos del prompt conservan la definición del marcador de posición en lugar de sus valores en tiempo de ejecución; los mensajes expandidos siguen la configuración existente de captura de entrada y privacidad.

### Incluya interacciones de herramientas {#include-tool-interactions}

Un marcador de posición también puede insertar llamadas a herramientas y respuestas de herramientas. Utilice el formato de mensaje de su proveedor de modelos. Por ejemplo, en el formato de Chat Completions de OpenAI, establezca el `tool_call_id` de cada respuesta de herramienta en el `id` de su llamada de herramienta:

```python
variables["history"] = [
    {
        "role": "assistant",
        "tool_calls": [{
            "id": "call_1",
            "type": "function",
            "function": {"name": "get_plan", "arguments": "{}"},
        }],
    },
    {"role": "tool", "tool_call_id": "call_1", "content": "enterprise"},
]
messages = prompt.format(**variables)
```

El SDK inserta estos mensajes sin cambios. Su aplicación ejecuta la herramienta y proporciona su respuesta.

### Requisitos y límites de los marcadores de posición de mensajes {#message-placeholder-requirements-and-limits}

- Pase una lista para cada marcador de posición. Una lista vacía (`[]`) no inserta mensajes.
- Los mensajes insertados pueden contener texto, llamadas de herramientas del asistente o respuestas de herramientas. El SDK no ejecuta herramientas ni valida campos específicos del proveedor.
- Si un prompt usa el mismo nombre de marcador de posición más de una vez, cada aparición inserta la misma lista. Diferentes nombres de marcador de posición pueden recibir diferentes listas.
- Los marcadores de posición anidados y el contenido multimodal, como imágenes o audio, no son compatibles.

## Configuración de versión de prompt {#version-prompt-configuration}

Almacene la configuración junto con su prompt para que pueda actualizar y revertir ambos como una sola versión. Utilice la configuración para:

- **Configuración del modelo**, como `model` y `temperature`.
- **Esquemas de salida estructurada**, como `response_format`.
- **Definiciones de herramientas**, como `tools` y `tool_choice`.

La configuración es un objeto JSON cuyos campos usted define. Su aplicación lee y aplica estos ajustes; Datadog no los aplica automáticamente a las ejecuciones en Playground ni a las llamadas al modelo. No almacene secretos en la configuración.

### Agregue configuración {#add-configuration}

1. En la página {{< ui >}}Prompts{{< /ui >}}, haga clic en {{< ui >}}New Prompt{{< /ui >}} y escriba su plantilla.
2. Haga clic en {{< ui >}}Save Prompt{{< /ui >}}. Ingrese un ID de prompt, expanda {{< ui >}}Configuration (optional){{< /ui >}} y agregue la configuración:

   ```json
   {
     "model": "<MODEL_NAME>",
     "temperature": 0.2
   }
   ```

3. Reemplace `<MODEL_NAME>` con un modelo que admita esta configuración, luego haga clic en {{< ui >}}Create prompt{{< /ui >}}.

El editor requiere un objeto JSON válido. Su texto de ejemplo es un marcador de posición, no una configuración guardada.

{{< img src="llm_observability/monitoring/create-prompt-configuration-document-extractor.png" alt="Cuadro de diálogo Crear nuevo prompt con la sección Configuración opcional expandida, que muestra la configuración del modelo, la temperatura y el formato de respuesta JSON." style="width:100%;" >}}

### Actualizar configuración {#update-configuration}

1. Abra una versión de prompt y seleccione la pestaña {{< ui >}}Configuration{{< /ui >}}.
2. Haga clic en {{< ui >}}Update configuration{{< /ui >}} y edite la configuración.
3. Haga clic en {{< ui >}}Save version{{< /ui >}}. Para inspeccionar la diferencia antes de guardar, haga clic primero en {{< ui >}}Review changes{{< /ui >}}.

{{< img src="llm_observability/monitoring/configuration-tab-app-configured-cropped.png" alt="Pestaña de configuración que muestra la configuración del modelo guardada y el botón Actualizar configuración." style="width:100%;" >}}

Esto crea una versión sin sobrescribir la original. Utilice {{< ui >}}Compare{{< /ui >}} para inspeccionar los cambios de configuración.

Implemente la versión en un entorno cuando esté lista. Las aplicaciones que recuperan ese entorno reciben su plantilla y configuración seleccionadas juntas. Para revertir ambas, implemente una versión anterior. Guardar por sí solo no cambia la versión que sirve un entorno.

### Utilice la configuración en su aplicación {#use-configuration-in-your-application}

Recupere el prompt implementado en el entorno de su aplicación y luego pase su configuración al cliente de su modelo.

**Requisitos del SDK:**

- **Python:** `ddtrace` 4.16.0 o posterior.
- **Node.js:** `dd-trace` 5.129.0 o posterior en la línea de versiones 5.x, o 6.18.0 o posterior.
- **Go:** `dd-trace-go/v2` 2.12.0 o posterior.

Estos ejemplos utilizan un prompt llamado `summarizer` con la configuración que se muestra arriba.

{{< tabs >}}
{{% tab "Python" %}}

Acceda a la configuración a través de `prompt.config`:

```python
from ddtrace.llmobs import LLMObs

prompt = LLMObs.get_prompt("summarizer")
config = prompt.config

model = config["model"]
temperature = config.get("temperature", 0.2)
```

Utilice estos valores junto con `prompt.format(...)` en su [llamada al modelo](#retrieve-format-and-use-a-prompt).

{{% /tab %}}
{{% tab "Node.js" %}}

Con `dd-trace` inicializado, acceda a `prompt.config` dentro del código de su aplicación asíncrona:

```javascript
const prompt = await tracer.llmobs.prompts.getPrompt('summarizer')
const config = prompt.config

const model = config.model
const temperature = config.temperature ?? 0.2
```

Pase estos valores a su cliente de modelo existente junto con el prompt formateado.

{{% /tab %}}
{{% tab "Go" %}}

El siguiente ejemplo accede a `prompt.Config()` en un controlador de solicitudes o función de aplicación:

```go
prompt, err := llmobs.GetPrompt(ctx, "summarizer")
if err != nil {
    return err
}
config := prompt.Config()

model := config["model"].(string)
temperature, ok := config["temperature"].(float64)
if !ok {
    temperature = 0.2
}
```

Pase estos valores a su cliente de modelo junto con los mensajes devueltos por `prompt.Format(...)`.

{{% /tab %}}
{{< /tabs >}}

**Creación de API:** También puede crear prompts y versiones con el [Prompt Management API][8]. Omitir `config` crea una configuración vacía para un nuevo prompt o hereda la configuración más reciente para una nueva versión. Envíe `{}` para borrarlo.

## Reutilice prompts con composición {#reuse-prompts-with-composition}

<div class="alert alert-info"><strong>Vista previa:</strong> La composición de prompts está disponible en Vista previa. Para solicitar acceso, comuníquese con <a href="https://www.datadoghq.com/support/">Datadog Support</a> o con su Gerente de éxito del cliente.</div>

La composición de prompts permite que un prompt incluya a otro, por lo que puede reutilizar instrucciones compartidas sin copiarlas. Por ejemplo, un asistente de soporte y un asistente de facturación pueden incluir la misma política de respuesta. Puede incluir otro prompt de dos maneras:

- **Mensajes de chat**: Incluya algunos o todos los mensajes de un prompt de chat.
- **Texto**: Inserte el contenido de un prompt de texto dentro de un mensaje.

Cada inclusión apunta a una versión exacta. Publicar una nueva versión del prompt incluido no cambia los prompts que ya lo incluyen.

### Incluir mensajes de chat {#include-chat-messages}

#### En la UI {#in-the-ui-1}

El siguiente ejemplo agrega una política de respuesta compartida a un prompt de asistente de soporte.

1. Guarde un prompt con el ID `response-policy` y un {{< ui >}}System{{< /ui >}} mensaje: `Answer concisely. If you do not know the answer, say so.`
2. En la página {{< ui >}}Prompts{{< /ui >}}, haga clic en {{< ui >}}New Prompt{{< /ui >}}. En el Editor de prompts, haga clic en {{< ui >}}Include Prompt{{< /ui >}}, seleccione `response-policy` la versión 1 y haga clic en {{< ui >}}Add prompt{{< /ui >}}.
3. Después del prompt incluido, agregue un {{< ui >}}User{{< /ui >}} mensaje que contenga `{{question}}`. If the editor added empty messages, remove them.
4. Click {{< ui >}}Save{{< /ui >}}, ingrese `support-assistant-composed` como el ID del prompt y haga clic en {{< ui >}}Create prompt{{< /ui >}}.

{{< img src="llm_observability/monitoring/prompt-composition-example.png" alt="El Playground muestra la versión 1 de response-policy incluida como un mensaje de sistema, seguido de un mensaje de usuario que contiene la variable de pregunta." style="width:100%;" >}}

Su prompt ahora contiene:

```text
System: Answer concisely. If you do not know the answer, say so.
User: {{question}}
```

Su aplicación [recupera y formatea el prompt](#retrieve-format-and-use-a-prompt) como de costumbre. El prompt recuperado ya contiene los mensajes incluidos, por lo que no necesita obtener `response-policy` por separado.

De forma predeterminada, una inclusión agrega todos los mensajes del prompt incluido, en orden. Para incluir solo algunos mensajes, reordenarlos o repetir uno, haga clic en {{< ui >}}Included Prompt{{< /ui >}} en el Editor de prompts y seleccione {{< ui >}}Customize messages{{< /ui >}}. La personalización no cambia el prompt incluido.

#### Con la API {#with-the-api}

Utilice un objeto `include` en `template.messages` para hacer referencia a una versión específica de un prompt de chat. Este ejemplo asume un prompt de chat `response-policy` con una versión 1. Para crear un prompt que lo incluya, envíe este cuerpo JSON a `POST /api/v2/llm-obs/v1/prompts`:

```json
{
  "data": {
    "type": "prompt-templates",
    "attributes": {
      "prompt_id": "support-assistant-composed",
      "template": {
        "messages": [
          { "include": { "prompt_id": "response-policy", "version": 1 } },
          { "role": "user", "content": "{{question}}" }
        ]
      }
    }
  }
}
```

Para opciones de autenticación y selección de mensajes, consulte [Crear un prompt de Agent Observability][21].

### Incluir texto en un mensaje {#include-text-in-a-message}

Para reutilizar una frase en lugar de mensajes completos, haga clic en {{< ui >}}Include Prompt{{< /ui >}}, seleccione un prompt de texto y una versión, y haga clic en {{< ui >}}Insert text{{< /ui >}}. La referencia se agrega al final del último mensaje editable. Muévalo a donde lo necesite.

Por ejemplo, si la versión 1 de `response-style` contiene `Answer concisely.`, escriba:

```text
{{>response-style version=1}} Answer {{question}}.
```

La plantilla resuelta es:

```text
Answer concisely. Answer {{question}}.
```

La referencia se resuelve exactamente en el texto incluido, sin espacios ni saltos de línea adicionales. Especifique siempre una versión. Sin una, `{{>response-style}}` permanece como texto literal, no como una inclusión. Al crear un prompt sin acceso a Vista previa, las referencias en línea permanecen como texto literal. Las versiones compuestas guardadas anteriormente siguen siendo utilizables.

En las solicitudes de API, utilice la misma sintaxis en un `template` de texto o en el `content` de un mensaje de chat.

### Revisar y actualizar inclusiones {#review-and-update-includes}

En una versión guardada, {{< ui >}}Prompt Template{{< /ui >}} muestra las referencias que usted creó. {{< ui >}}Resolved Prompt{{< /ui >}} muestra los mensajes expandidos, antes de que se completen las variables de tiempo de ejecución.

Cuando una política compartida cambia, utilice su pestaña {{< ui >}}Used By{{< /ui >}} para encontrar los prompts que la referencian. Abra un prompt consumidor, reemplace la inclusión con la nueva versión de fuente, luego pruebe, guarde y despliegue el prompt actualizado. Las versiones existentes mantienen su contenido original, incluso si el origen se elimina posteriormente.

## Uso avanzado {#advanced-usage}

### Servir varias versiones desde un mismo entorno {#serve-multiple-versions-from-one-environment}

Prompt Management se basa en Feature Flags de Datadog. Cada entorno resuelve las llamadas de recuperación de prompts a una versión predeterminada y también puede servir una versión diferente para las llamadas que coincidan con una regla de segmentación.

Por ejemplo, despliegue una versión de prompt inestable para un subconjunto de usuarios en `production` con una regla de segmentación, mientras que todos los demás siguen recibiendo la versión estable:

{{< tabs >}}
{{% tab "Python" %}}

```python
# DD_ENV=production
prompt = LLMObs.get_prompt(
    "my-prompt",
    tag="unstable",
    fallback="You are a helpful assistant.",
)
```

{{% /tab %}}
{{% tab "Node.js" %}}

```javascript
// DD_ENV=production
const prompt = await tracer.llmobs.prompts.getPrompt('my-prompt', {
  attributes: { tag: 'unstable' },
  fallback: 'You are a helpful assistant.',
})
```

{{% /tab %}}
{{% tab "Go" %}}

```go
// DD_ENV=production
prompt, err := llmobs.GetPrompt(ctx, "my-prompt",
    llmobs.WithPromptTargetingAttributes(map[string]any{"tag": "unstable"}),
    llmobs.WithPromptFallback(llmobs.PromptFallback{
        Template: llmobs.PromptTemplate{Text: "You are a helpful assistant."},
    }),
)
if err != nil {
    return err
}
```

{{% /tab %}}
{{< /tabs >}}

Para configurar esto:

1. En la lista de versiones del prompt, coloque el cursor sobre un entorno y haga clic en {{< ui >}}Targeting Rules{{< /ui >}}.

   {{< img src="llm_observability/monitoring/prompt-environment-targeting-rules-link.png" alt="Un panel de entorno que muestra el entorno que actualmente sirve una versión de prompt, con un enlace a Reglas de segmentación." style="width:60%;" >}}

2. Haga clic en {{< ui >}}Add Targeting Rule{{< /ui >}}.

   {{< img src="llm_observability/monitoring/prompt-targeting-rules-default-version.png" alt="El panel Reglas de segmentación para un entorno, que muestra la versión predeterminada que se sirve cuando no hay reglas que coincidan y un botón Agregar regla de segmentación." style="width:100%;" >}}

3. Defina el filtro de la regla. Por ejemplo, haga coincidir las llamadas que pasen el atributo `tag=unstable` y establezca la variante resultante en la versión de prompt inestable.

   {{< img src="llm_observability/monitoring/prompt-targeting-rule-tag-filter.png" alt="El generador de filtros de reglas de segmentación, que hace coincidir un atributo de etiqueta establecido en inestable." style="width:100%;" >}}

4. Guarde la regla. Las llamadas con `tag=unstable` se resuelven en la versión coincidente; todas las demás llamadas recurren a la versión predeterminada.

Pase los atributos utilizados por su regla de segmentación, como se muestra en los ejemplos de código anteriores. Utilice valores de cadena, numéricos o booleanos. Las llamadas que no pasan un atributo coincidente continúan resolviéndose en la versión predeterminada del entorno.

Para recuperar una versión exacta independientemente de cualquier regla de segmentación, pase `version` como se describe en [Seleccione una versión](#select-a-version).

Para medir qué versión tiene un mejor rendimiento, o para implementar una versión gradualmente con comprobaciones de regresión automáticas, consulte [Prompt Experimentation][10].

{{< agent-only >}}
## Verifique la integración {#verify-the-integration}

Utilice el flujo de trabajo existente de la aplicación para comprobaciones locales que no realicen solicitudes externas. No consulte a Datadog ni utilice métodos del SDK para leer tramos a fin de verificar el seguimiento de prompts.

Si la verificación requiere ejecutar la aplicación, realizar una solicitud al proveedor, incurrir en costos, emitir telemetría u otro efecto secundario externo, solicite la aprobación del comando exacto a través del entorno de codificación o pregunte al usuario y espere. La aprobación de la ejecución de una herramienta cuenta como confirmación. No finalice simplemente proporcionando el comando. Si se aprueba, ejecute la llamada al proveedor modificada utilizando el flujo de trabajo normal de la aplicación. Si se rechaza, proporcione el comando o la acción exacta necesaria.

Informe si la aplicación se ejecutó y si hubo errores de autenticación, autorización, recuperación o seguimiento. No afirme que el seguimiento del lado de Datadog fue verificado a menos que el usuario lo confirme. Pida al usuario que, si es necesario, active el flujo modificado, vuelva a la página del prompt y espere un breve momento a que aparezca el uso.

Después de la promoción, incluya `https://<APPLICATION_HOST>/llm/prompts/<PROMPT_UUID>` utilizando el UUID devuelto. Para un prompt existente, incluya el enlace cuando se conozcan su UUID y servidor. Obtenga el servidor de `DD_SITE`: `app.datadoghq.com` para `datadoghq.com`, `app.datadoghq.eu` para `datadoghq.eu`, `app.ddog-gov.com` para `ddog-gov.com` y `DD_SITE` mismo para otros sitios compatibles. Si no se sabe con certeza cuál es el servidor, identifique el prompt por su ID de prompt y pida al usuario que lo abra desde Prompt Management; no adivine una URL.
{{< /agent-only >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/llm_observability/instrument/prompt_tracking
[2]: /es/getting_started/site/
[3]: /es/account_management/api-app-keys/#api-keys
[4]: /es/account_management/api-app-keys/#application-keys
[5]: /es/llm_observability/instrument/sdk/?tab=python
[6]: /es/llm_observability/instrument/auto_instrumentation/?tab=python
[7]: /es/llm_observability/instrument/sdk/?tab=python#manual-instrumentation
[8]: /es/api/latest/agent-observability/
[9]: /es/api/latest/feature-flags/list-environments/
[10]: /es/llm_observability/improve/online_experiments/prompt_experimentation/
[11]: /es/remote_configuration/
[20]: /es/llm_observability/data_governance/access_control/#managed-prompts
[21]: /es/api/latest/agent-observability/create-an-agent-observability-prompt/
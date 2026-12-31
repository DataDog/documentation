---
description: Elija un punto de conexión de AI Gateway, un formato de solicitud compatible
  y un identificador de modelo.
further_reading:
- link: /ai_gateway/
  tag: Documentación
  text: AI Gateway
title: Enviar solicitudes a través de AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway está en versión preliminar.
{{< /callout >}}

Cada solicitud a AI Gateway necesita una credencial de Datadog, la URL base de su sitio de Datadog y un identificador de modelo. Para ver un ejemplo de solicitud completo, consulte [Introducción](/ai_gateway/getting_started/#send-a-request). Para configurar un cliente específico, como Claude Code, Codex o un SDK, consulte [Conectar aplicaciones](/ai_gateway/applications/).

## Autenticar solicitudes {#authenticate-requests}

AI Gateway acepta las siguientes credenciales de Datadog. La cuenta de usuario o la cuenta de servicio y el contexto de la credencial deben permitir `ai_gateway_usage`.

Para Claude Code y Codex, [Trajectory](/ai_gateway/applications/#connect-claude-code-and-codex-with-trajectory) le permite iniciar sesión en Datadog, por lo que no necesita un token de larga duración para ellos.

| Credencial | Encabezados de solicitud |
|---|---|
| [Token de acceso personal][requests-1] | `Authorization: Bearer <PERSONAL_ACCESS_TOKEN>` |
| [Token de acceso personal][requests-1], para agentes de codificación que iniciaron sesión con una [suscripción](/ai_gateway/providers/#use-subscription-providers) | `dd-application-key: <PERSONAL_ACCESS_TOKEN>` |
| [Token de acceso de servicio (SAT)][requests-2] | `Authorization: Bearer <SERVICE_ACCESS_TOKEN>` |
| [Workload Identity Federation][requests-3] token | `Authorization: Bearer <WIF_TOKEN>` |

Los agentes de codificación que iniciaron sesión con una suscripción envían dos encabezados:

- `Authorization`: La credencial de suscripción, que AI Gateway transmite al proveedor de la suscripción.
- `dd-application-key`: Su token de acceso personal de Datadog, que AI Gateway utiliza para autenticarlo.

A pesar de su nombre, `dd-application-key` requiere un token de acceso personal, no una clave de aplicación.

Para cargas de trabajo de servicio, utilice un token de acceso de servicio. Para cargas de trabajo que se ejecutan en AWS, puede [autenticarse con Workload Identity Federation](/ai_gateway/applications/#authenticate-aws-workloads-with-workload-identity-federation) en su lugar, sin secretos de Datadog que almacenar o rotar. Almacene las credenciales en el administrador de secretos de su aplicación y manténgalas fuera del control de versiones y de los registros.

## URL base {#base-url}

Envíe las solicitudes a la URL base de su sitio de Datadog, seguida de la ruta del [formato de solicitud](#supported-request-formats):

```text
https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1
```

Los clientes que añaden `/v1` a la URL base por sí mismos, como Claude Code y el SDK de Anthropic, utilizan `https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai` en su lugar.

Las URL de esta página coinciden con el sitio seleccionado en el selector {{< ui >}}Datadog Site{{< /ui >}}. Para encontrar su sitio, consulte [Sitios de Datadog][12].

## Encabezados de solicitud {#request-headers}

AI Gateway lee estos encabezados de solicitud. Los clientes los configuran a través de sus propios ajustes de encabezado, como `ANTHROPIC_CUSTOM_HEADERS` en Claude Code, `http_headers` en Codex o `default_headers` en un SDK.

| Encabezado | Requerido | Propósito |
|---|---|---|
| `Authorization: Bearer <TOKEN>` | Sí | Su credencial de Datadog. Consulte [Autenticar solicitudes](#authenticate-requests). |
| `dd-application-key: <PERSONAL_ACCESS_TOKEN>` | Para agentes de suscripción | Su token de acceso personal de Datadog, cuando `Authorization` lleva una credencial de [suscripción](/ai_gateway/providers/#use-subscription-providers). |
| `x-ai-gateway-provider: <PROVIDER_SLUG>` | No | Envía un ID de modelo sin su prefijo de proveedor a este proveedor. Se ignora para modelos `router/<RULE_SLUG>`. |
| `x-ai-gateway-team: <TEAM_SLUG>` | No | Atribuye la solicitud a un equipo al que pertenece. Consulte [Seleccionar un equipo](/ai_gateway/applications/#select-a-team). |
| `x-dd-tag-ml_app: <APPLICATION_NAME>` | No | Nombra la aplicación en Agent Observability. Consulte [Atribuir solicitudes a una aplicación](/ai_gateway/applications/#attribute-requests-to-an-application). |
| `x-dd-tag-<KEY>: <VALUE>` | No | Agrega una etiqueta personalizada que los presupuestos, los límites de tasa y las anulaciones de captura de datos pueden usar como criterio de coincidencia. |
| `x-session-id: <SESSION_ID>` | No | Identifica la conversación, de modo que el enrutamiento la mantenga en un solo destino. Los agentes de codificación envían sus propios IDs de sesión. Consulte [Sesiones](/ai_gateway/routing/#sessions). |

## Formatos de solicitud admitidos {#supported-request-formats}

Agregue una de las siguientes rutas a la [URL base](#base-url). Las operaciones disponibles dependen del modelo y de la cuenta del proveedor; la página del proveedor muestra las operaciones y ejemplos de solicitud para su cuenta.

| Formato de solicitud | Método y ruta | Notas |
|---|---|---|
| OpenAI Responses | `POST /responses` | |
| OpenAI Chat Completions | `POST /chat/completions` | |
| Anthropic Messages | `POST /messages` | |
| Gemini generateContent | `POST /publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:generateContent`, o `:streamGenerateContent` para transmitir | También aceptado bajo `/ai/v1beta1`. Consulte [API nativas de Gemini y de decisión](#native-gemini-and-decision-apis). |
| Gemini rawPredict | `POST /publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:rawPredict`, o `:streamRawPredict` para transmitir | cuerpo de Anthropic Messages, para modelos Claude en Vertex AI. No traducido. Consulte [API nativas de Gemini y de decisión](#native-gemini-and-decision-apis). |
| Decisions | `POST /decisions` | |
| System One | `POST /systemone` | |

Un formato que AI Gateway acepta todavía debe ser compatible con el proveedor y el modelo que atienden la solicitud. AI Gateway traduce entre algunos formatos, pero no todos los formatos se traducen entre sí. Consulte las operaciones enumeradas para el modelo en su página de proveedor y vea [traducción de API](#api-translation).

Una solicitud en el formato Anthropic Messages debe incluir el encabezado `anthropic-version`. AI Gateway agrega el encabezado solo cuando traduce una solicitud de otro formato a Messages.

## Seleccionar un modelo {#select-a-model}

Establezca uno de los siguientes valores en el campo `model` del cuerpo de la solicitud:

- `<PROVIDER_SLUG>/<MODEL_ID>` para llamar a un modelo en un proveedor específico.
- `router/<RULE_SLUG>` para dejar que una [regla de enrutamiento](/ai_gateway/routing/) elija el destino.

### Listar modelos disponibles {#list-available-models}

Para ver qué valores puede usar para `model`, llame a `GET /ai/v1/models`. AI Gateway devuelve los modelos y las reglas de enrutamiento que permiten sus [políticas de acceso](/ai_gateway/access_control/), en el formato de lista de OpenAI.

```shell
curl "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/models?category=language" \
  -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>"
```

```json
{
  "object": "list",
  "data": [
    {
      "id": "<PROVIDER_SLUG>/<MODEL_ID>",
      "object": "model",
      "created": 1795500000,
      "owned_by": "openai",
      "category": "language",
      "metadata": {
        "source": { "provider": "openai", "model_id": "<MODEL_ID>" },
        "status": "available",
        "capabilities": { "reasoning": true, "tool_call": true, "structured_output": true },
        "modalities": { "input": ["text", "image"], "output": ["text"] },
        "limits": { "context_window_tokens": 400000, "max_output_tokens": 128000 },
        "reasoning": { "controls": [{ "type": "effort", "effort_levels": ["low", "medium", "high"] }] }
      }
    },
    {
      "id": "router/<RULE_SLUG>",
      "object": "model",
      "created": 1795500000,
      "owned_by": "router",
      "category": "language"
    }
  ]
}
```

Pase el `id` de una entrada como `model`. `created` es una marca de tiempo de Unix, en segundos. Cada modelo tiene una `category`, que indica el tipo de tarea para la que sirve. Las reglas de enrutamiento siempre son `language`. Para filtrar la lista, pase una o más categorías separadas por comas, por ejemplo, `?category=language,fine_tune`. Una categoría desconocida devuelve HTTP `400`. Sin `category`, AI Gateway devuelve todos los modelos que puede usar.

{{% collapse-content title="Categorías de modelos" level="h4" %}}

| Categoría | Modelos |
|---|---|
| `language` | Generación de texto general, incluidas las reglas de enrutamiento |
| `fine_tune` | Modelos ajustados que su organización de OpenAI entrenó |
| `checkpoint` | Puntos de control guardados durante el ajuste de un modelo |
| `image` | Generación de imágenes |
| `video` | Generación de video |
| `tts` | Texto a voz |
| `transcription` | Voz a texto |
| `realtime` | Audio en tiempo real o en vivo |
| `embedding` | Modelos que convierten texto en vectores numéricos, para búsquedas y comparaciones de similitud |
| `search` | Búsqueda e investigación profunda |
| `moderation` | Clasificadores de moderación y seguridad |
| `other` | Modelos conocidos que no generan contenido, como modelos de decisión, reclasificadores, modelos de finalización heredados o modelos de uso de computadora |
| `unknown` | Modelos que AI Gateway no puede clasificar |

{{% /collapse-content %}}

{{% collapse-content title="Campos de metadatos del modelo" level="h4" %}}

El objeto `metadata` aparece cuando AI Gateway tiene metadatos para el modelo. AI Gateway omite los campos que no tienen un valor conocido.

| Campo | Tipo | Descripción |
|---|---|---|
| `source.provider` | cadena | Proveedor que ofrece el modelo. |
| `source.model_id` | cadena | ID del modelo en el proveedor. |
| `source.revision` | cadena | Revisión de la fuente de metadatos. |
| `source.observed_at` | cadena | Cuándo leyó AI Gateway los metadatos por última vez, en formato RFC 3339. |
| `status` | cadena | `available` cuando los metadatos están completos, `partial` cuando faltan algunos campos. |
| `display_name` | cadena | Nombre del modelo legible para las personas. |
| `description` | cadena | Descripción del modelo. |
| `kind` | cadena | Tipo de modelo reportado por la fuente de metadatos. |
| `family` | cadena | Familia del modelo. |
| `lifecycle` | cadena | Etapa de lanzamiento, como `deprecated`. |
| `knowledge_cutoff` | cadena | Fecha de corte de los datos de entrenamiento, como `YYYY-MM-DD` o `YYYY-MM`. |
| `release_date` | cadena | Fecha de lanzamiento, como `YYYY-MM-DD` o `YYYY-MM`. |
| `last_updated` | cadena | Fecha en la que se actualizó el modelo por última vez, como `YYYY-MM-DD` o `YYYY-MM`. |
| `open_weights` | booleano | Si los pesos del modelo son públicos. |
| `capabilities.attachment` | booleano | Si el modelo acepta archivos adjuntos. |
| `capabilities.reasoning` | booleano | Si el modelo admite razonamiento. |
| `capabilities.interleaved_reasoning` | booleano | Si el modelo puede razonar entre llamadas a herramientas. |
| `capabilities.tool_call` | booleano | Si el modelo admite llamadas a herramientas. |
| `capabilities.structured_output` | booleano | Si el modelo admite salida estructurada. |
| `capabilities.temperature` | booleano | Si el modelo acepta una configuración de `temperature`. |
| `modalities.input` | arreglo de cadenas | Tipos de entrada, como `text` o `image`. |
| `modalities.output` | arreglo de cadenas | Tipos de salida. |
| `limits.context_window_tokens` | entero | Ventana de contexto, en tokens. |
| `limits.max_input_tokens` | entero | Máximo de tokens de entrada. |
| `limits.max_output_tokens` | entero | Máximo de tokens de salida. |
| `reasoning.controls[].type` | cadena | `toggle` (activado o desactivado), `effort` (niveles de esfuerzo) o `budget_tokens` (un presupuesto de tokens). |
| `reasoning.controls[].effort_levels` | arreglo de cadenas | Niveles de esfuerzo aceptados para los controles de `effort`. |
| `reasoning.controls[].min_budget_tokens` | entero | Presupuesto mínimo de razonamiento para los controles de `budget_tokens`. Un valor de `-1` significa que el modelo establece el presupuesto. |
| `reasoning.controls[].max_budget_tokens` | entero | Presupuesto máximo de razonamiento para los controles de `budget_tokens`. |
| `reference_pricing[].component` | cadena | Parte de la solicitud a la que se aplica un precio, como `input` o `output`. |
| `reference_pricing[].amount` | cadena | Precio, como una cadena decimal. |
| `reference_pricing[].currency` | cadena | Siempre `USD`. |
| `reference_pricing[].unit` | cadena | Siempre `million_tokens`. |
| `reference_pricing[].mode` | cadena | Modo de precios, como `standard`. |
| `reference_pricing[].service_tier` | cadena | Nivel de servicio del proveedor al que se aplica el precio. |
| `reference_pricing[].context_min_tokens` | entero | Tamaño de contexto más pequeño al que se aplica este precio. |
| `reference_pricing[].context_max_tokens` | entero | Tamaño de contexto máximo al que se aplica este precio. Si está ausente, no hay límite superior. |

El arreglo `reference_pricing` enumera los precios publicados del proveedor. Cuando usted [establece un precio personalizado](/ai_gateway/spend_controls/#set-a-custom-price), AI Gateway lo utiliza en su lugar para presupuestos y límites de tasa.

{{% /collapse-content %}}

## Traducción de API {#api-translation}

La traducción de API permite que una aplicación mantenga su API de inferencia mientras llama a un modelo que admite otra API. Por ejemplo, un cliente de Responses puede llamar a un modelo que acepte Anthropic Messages, y un cliente de Messages puede llamar a un modelo que acepte Responses.

AI Gateway traduce la solicitud y devuelve la respuesta en la API del cliente, incluyendo las llamadas a herramientas y los eventos enviados por el servidor (SSE) compatibles. La traducción admite un subconjunto de cada API. Verifique la configuración, las herramientas y el historial de conversaciones que utiliza su aplicación antes de cambiar su modelo de destino.

### Elija un destino compatible {#choose-a-compatible-target}

1. [Configure un proveedor][translation-1] y revise las operaciones enumeradas para el modelo.
2. [Autentíquese][translation-2] con un token de Datadog que tenga `ai_gateway_usage` y acceso al modelo o a la regla de enrutamiento.
3. Mantenga el punto de conexión de AI Gateway y el formato de solicitud del cliente. Establezca `model` en `<PROVIDER_SLUG>/<MODEL_ID>` o `router/<RULE_SLUG>`.
4. Utilice la siguiente tabla para comprobar si AI Gateway puede traducir a la operación de un destino.

| API de solicitud del cliente | API de destino admitidas mediante traducción |
|---|---|
| OpenAI Responses | Anthropic Messages, OpenAI Chat Completions, Google `generateContent` |
| OpenAI Chat Completions | OpenAI Responses, Anthropic Messages, Google `generateContent` |
| Anthropic Messages | OpenAI Responses, OpenAI Chat Completions |
| Google `generateContent` | OpenAI Responses, OpenAI Chat Completions |

La traducción se selecciona según la compatibilidad con la API, y no según el nombre del proveedor. Un modelo Gemini expuesto a través de un punto de conexión de Chat Completions compatible con OpenAI puede aceptar una solicitud de Chat Completions directamente. Messages y Google `generateContent` no se traducen directamente entre sí.

Si un destino admite la API del cliente, AI Gateway utiliza esa API directamente. Para una solicitud de Messages a un destino que admite tanto Responses como Chat Completions, AI Gateway prefiere Responses para preservar la continuación del razonamiento admitida. Otros destinos de traducción se consideran en el orden de la lista de operaciones admitidas del catálogo de modelos. Revise las operaciones del modelo en su [configuración de proveedor][translation-1]. Esto es independiente del orden de respaldo de una regla de enrutamiento.

Una [regla de enrutamiento][translation-3] puede seleccionar otro destino si una operación o configuración de solicitud no se puede traducir. Cada intento comienza con la solicitud original del cliente. Si ningún destino acepta la operación o la configuración, AI Gateway devuelve HTTP `400` con el código de error `unsupported_operation` y una explicación del campo relevante.

### Envíe una solicitud traducida {#send-a-translated-request}

Reemplace el identificador del modelo con un destino configurado y utilice el servidor correspondiente a su [sitio de Datadog][translation-4]. El siguiente ejemplo envía Responses a un destino que admite Anthropic Messages:

```shell
curl -i "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/responses" \
  -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -H "x-dd-tag-ml_app: translation-test" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "input": "Reply with exactly: Gateway connected.",
    "max_output_tokens": 128,
    "store": false
  }'
```

La respuesta utiliza el formato de Responses. Para solicitar SSE, agregue `"stream": true` al cuerpo y utilice `curl -N -i`. Inspeccione el cuerpo de la respuesta y verifique el encabezado de respuesta `X-Ai-Gateway-Translation-Warnings` para obtener advertencias de traducción.

Las credenciales del proveedor permanecen configuradas en el proveedor de AI Gateway. La aplicación envía su token de Datadog a AI Gateway.

### Comprobar compatibilidad de funciones {#check-feature-compatibility}

Entre las funciones admitidas más comunes se incluyen el texto del usuario y del asistente, las instrucciones del sistema, las funciones personalizadas, la elección de herramientas, las llamadas a herramientas y sus resultados. La compatibilidad con imágenes depende de la ruta de traducción. Los límites de salida, la temperatura, top-p, los controles de razonamiento y la salida JSON dependen del par de API y del modelo.

| Función | Qué comprobar |
|---|---|
| Historial de conversaciones almacenado | Proporcione el historial completo admitido con cada solicitud. La traducción no resuelve `previous_response_id` ni las conversaciones almacenadas en el servidor. |
| Ejecución en segundo plano y plantillas de prompt | Resuelva las plantillas en la aplicación y utilice inferencia síncrona o SSE. Los trabajos en segundo plano no se traducen. |
| Múltiples candidatos, audio y video | Estas funciones están fuera del subconjunto de traducción admitido. |
| Esfuerzo de razonamiento | Los valores se asignan cuando son compatibles, pero el modelo de destino debe aceptar el nivel solicitado. Un presupuesto explícito de tokens de pensamiento no es equivalente a un nivel de esfuerzo de razonamiento. |
| Configuración específica del proveedor | Los ajustes como la configuración de seguridad de Google, el contenido almacenado en caché o top-k pueden fallar cuando el destino no tiene una asignación admitida. Una asignación no admitida no implica que el modelo de destino carezca de la capacidad. |
| Herramientas alojadas | La compatibilidad depende del par de API. La búsqueda web alojada se traduce entre Responses y Messages con la configuración de búsqueda admitida. Otras herramientas del lado del servidor, la compactación y los puntos de conexión de conteo de tokens entre API no son compatibles. |
| Búsqueda alojada en destinos que no pueden ejecutarla, como Chat o destinos de Google | Se omite una herramienta de búsqueda declarada con `web_search_omitted`; una elección de herramienta que requiere búsqueda alojada hace que falle la traducción. Revise las advertencias antes de confiar en la búsqueda. |
| Metadatos de respuesta | La traducción de Google `generateContent` rechaza `metadata` de Responses no vacías, el campo `user` y el campo `safety_identifier`. El contexto de correlación del cliente en `client_metadata` es independiente y se omite de las solicitudes traducidas de Google y Chat. |

La configuración deshabilitada o vacía, como `background: false`, `include: []` y `truncation: "disabled"`, se acepta sin el encabezado de solicitud `X-Ai-Gateway-Allow-Lossy-Translation` ni una advertencia de traducción. No habilitan el servicio correspondiente. La configuración significativa no admitida devuelve un error específico del campo.

#### Herramientas e historial de conversaciones {#tools-and-conversation-history}

La aplicación ejecuta herramientas del lado del cliente y devuelve cada resultado utilizando el identificador de llamada correspondiente. AI Gateway traduce la representación de red; no ejecuta estas herramientas.

Las herramientas personalizadas de formato libre de Responses, incluido Codex `apply_patch`, pueden dirigirse a Messages, Chat Completions o Google `generateContent`. AI Gateway representa cada herramienta personalizada como una función con un argumento de cadena y luego restaura la llamada a la herramienta personalizada para el cliente de Responses. Se conservan los espacios de nombres de herramientas y las asociaciones de llamada/resultado.

Las gramáticas de herramientas de Lark o de expresiones regulares se convierten en instrucciones para herramientas sin que se aplique la gramática. AI Gateway informa `custom_tool_grammar_relaxed`. En destinos de Messages, los mensajes con rol de desarrollador que aparecen después de mensajes de usuario o asistente se convierten en instrucciones del sistema. Esto cambia su posición y prioridad de rol y produce `developer_messages_normalized`. Las instrucciones de desarrollador que aparecen solo antes del primer mensaje de usuario o asistente no producen esa advertencia.

Conserve el historial del asistente, las llamadas a herramientas y los resultados de las herramientas admitidos entre turnos. Las solicitudes de Messages que terminan en un prellenado del asistente se rechazan para la traducción. No asuma que todas las funciones del cliente funcionan porque una solicitud de solo texto tiene éxito.

#### Continuación del razonamiento {#reasoning-continuation}

El historial de razonamiento es específico de su modelo y destino de origen. Conserve los datos de continuación opacos devueltos por AI Gateway sin editarlos.

- **Responses a Messages:** Envíe `"include": ["reasoning.encrypted_content"]` para recibir datos de razonamiento reutilizables en solicitudes posteriores. Incluya los elementos de razonamiento devueltos en el historial de la siguiente solicitud. Si no se solicita esa inclusión, el historial de razonamiento se omite al reutilizar la conversación y se informa como `reasoning_history_omitted`.
- **Messages a Responses:** Conserve los bloques de pensamiento y las firmas devueltos al enviar turnos posteriores.
- **Responses a Google:** Conserve sin cambios el elemento de continuación devuelto y los elementos de salida asociados; luego añada los resultados de la herramienta o el siguiente turno del usuario.
- **Destinos ordinarios de Chat Completions:** El razonamiento oculto del modelo no se devuelve como historial de razonamiento reutilizable en solicitudes posteriores. Los resúmenes solicitados de Responses o la salida de razonamiento cifrado se omiten con advertencias; la traducción falla si el historial de razonamiento no es compatible. Los modelos Gemini expuestos a través de un punto de conexión de Chat Completions compatible con OpenAI pueden conservar el estado de continuación de Google.

Mantenga el destino estable para los turnos que dependen de la continuación del razonamiento. Un cambio de enrutamiento a otro proveedor o modelo puede invalidar los datos de continuación existentes y hacer que una solicitud falle. Pruebe un bucle de herramientas completo con la configuración de destino y enrutamiento que utiliza su aplicación.

#### Salida estructurada {#structured-output}

Para las solicitudes de Responses dirigidas a Messages o Chat Completions, `text.format.strict: true` admite un subconjunto limitado de JSON Schema. AI Gateway valida el JSON de respuesta contra el esquema original antes de devolver una respuesta estructurada exitosa.

Los esquemas admitidos utilizan una raíz de objeto, tipos explícitos o `anyOf`, objetos cerrados con `additionalProperties: false`, enumeraciones escalares, propiedades, campos obligatorios y un único esquema para los elementos de las matrices. También se validan las longitudes de cadena, los límites y múltiplos numéricos, y las longitudes de matriz. Se rechazan las referencias, las restricciones de formato o de expresiones regulares, otros combinadores y las palabras clave no admitidas.

Los límites incluyen un formato de 64 KiB, 16 niveles de esquema, 256 nodos de esquema, 16 ramas `anyOf`, 256 valores de enumeración y 1 MiB de JSON de respuesta. Para las transmisiones, solo se envían metadatos del ciclo de vida antes de la validación; la respuesta, el razonamiento y la salida de la herramienta esperan la validación final. Esto añade latencia. La negativa, el truncamiento, un JSON no válido o una violación del esquema devuelven un error. AI Gateway no repara la respuesta.

Las garantías estrictas de salida estructurada no se trasladan a Google `generateContent`. Un esquema no estricto puede convertirse cuando sea compatible, pero sin ofrecer la misma garantía.

### Manejar advertencias de traducción {#handle-translation-warnings}

Inspeccione el encabezado de respuesta `X-Ai-Gateway-Translation-Warnings` para solicitudes almacenadas en búfer y de transmisión. Las advertencias identifican los ajustes que se omitieron, normalizaron o relajaron. La advertencia depende del par de API y de los ajustes que se utilizaron.

| Advertencia | Significado |
|---|---|
| `parallel_tool_calls_relaxed` | La solicitud optó por permitir múltiples llamadas a funciones en un destino de Google. |
| `custom_tool_grammar_relaxed` | La gramática de una herramienta personalizada se incluye como instrucciones, pero no se exige su cumplimiento. |
| `developer_messages_normalized` | Los mensajes con rol de desarrollador posteriores a los mensajes de usuario o asistente se convirtieron en instrucciones del sistema de Messages. |
| `max_output_tokens_defaulted` | Una solicitud de Responses omitió su límite de tokens de salida, por lo que AI Gateway proporcionó un límite para Messages a partir de los metadatos del modelo o de un valor predeterminado. Establezca el límite explícitamente para controlarlo. |
| `cache_control_omitted` | Los puntos de interrupción de caché de prompts de Anthropic no pudieron representarse en Responses. El almacenamiento en caché automático del proveedor es independiente. |
| `prompt_cache_key_omitted` | El destino no recibe la clave de caché de prompts de la API de la fuente. |
| `reasoning_summary_omitted` | Un destino de Chat convencional no devuelve el resumen de razonamiento visible solicitado. |
| `reasoning_encrypted_content_omitted` | Un destino de Chat convencional no devuelve la continuación de razonamiento cifrada. |
| `web_search_omitted` | La API seleccionada no puede ejecutar la herramienta de búsqueda declarada que aloja el proveedor. |

Una solicitud exitosa sin advertencia no establece una equivalencia de API completa. Por ejemplo, los puntos de interrupción de caché de Anthropic se omiten sin aviso al dirigirse a Chat Completions.

#### Flexibilizar la restricción de llamada única para destinos de Google {#relax-the-single-call-restriction-for-google-targets}

Una solicitud con `parallel_tool_calls: false` y herramientas invocables no puede traducirse a Google `generateContent` manteniendo intacta la garantía de llamada única. De forma predeterminada, AI Gateway rechaza esa traducción si ningún destino nativo la acepta. Una solicitud sin herramientas, o con `tool_choice: "none"`, no necesita flexibilización.

Si su aplicación puede manejar múltiples llamadas en un turno, agregue el siguiente encabezado de solicitud:

```text
X-Ai-Gateway-Allow-Lossy-Translation: parallel_tool_calls
```

Cuando AI Gateway relaja la restricción, la respuesta incluye:

```text
X-Ai-Gateway-Translation-Warnings: parallel_tool_calls_relaxed
```

La opción para habilitar esta función solo acepta `parallel_tool_calls`. Esta opción no permite ignorar todos los campos no admitidos. Se rechazan los valores booleanos, los comodines, las políticas repetidas y los encabezados repetidos. AI Gateway devuelve cada llamada; la aplicación debe manejar cada una y enviar su resultado.

Responses to Messages conserva la restricción de llamada única sin esta opción. Las solicitudes nativas conservan su configuración original.

### Manejar fallos de streaming {#handle-streaming-failures}

Lea el flujo hasta su evento terminal. Un `200` HTTP puede preceder a un fallo reportado más adelante en el flujo. La salida parcial no es una respuesta completa.

| API de cliente | Fallo después de que el streaming ha comenzado |
|---|---|
| Anthropic Messages | Un evento `event: error`. |
| Chat Completions de OpenAI | Un fragmento `data: {"error": ...}` sin un marcador de éxito `[DONE]`. `error.code` es un estado HTTP expresado como número entero; `error.metadata.reason` contiene el código de error como cadena de texto. |
| OpenAI Responses | Un evento `response.failed`. |
| Google `generateContent` | Un fragmento de datos SSE con un objeto `error` de nivel superior. Inspeccione sus campos numéricos `code`, canónicos `status` y `message`. |

Por ejemplo, un error de streaming de Google puede contener:

```text
data: {"error":{"code":503,"status":"UNAVAILABLE","message":"The upstream service is unavailable."}}
```

Para un error HTTP ascendente traducido, AI Gateway conserva el estado y los encabezados relevantes, como `Retry-After`, y muestra el error en la API del cliente. Los flujos nativos conservan el comportamiento de error del proveedor.

### Verifique la traducción para su aplicación {#verify-translation-for-your-application}

1. Comience con una solicitud de texto en la API de su cliente, enviada al modelo de destino, con un límite explícito de tokens de salida.
2. Verifique el formato de respuesta y los encabezados de advertencia de traducción.
3. Pruebe las funciones que utiliza su aplicación: una respuesta transmitida, un ciclo completo de llamada/resultado de herramienta, salida estructurada y continuación de razonamiento cuando corresponda.
4. Abra [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][translation-5], luego siga el rastro hasta Agent Observability. Confirme el proveedor y el modelo utilizados. La facturación utiliza el uso reportado por el proveedor.
5. Si utiliza alternativas, pruebe cada destino con la misma configuración de solicitud e historial. Una solicitud exitosa a un destino no garantiza que los demás sean compatibles.

Consulte [Solución de problemas de AI Gateway][translation-6] para errores de autenticación, acceso al modelo y operación.
## API nativas de Gemini y de decisión {#native-gemini-and-decision-apis}

Utilice una API nativa cuando su aplicación necesite su formato de solicitud y respuesta. AI Gateway acepta solicitudes de Gemini generateContent, Gemini rawPredict, OpenAI Decisions y Baseten System One, además de OpenAI Responses, Chat Completions y Anthropic Messages.

OpenAI Decisions y Baseten System One son API de decisión: evalúan una entrada frente a preguntas con nombre y devuelven una respuesta tipada para cada pregunta.

### Antes de comenzar {#before-you-begin}

- Complete la [configuración de AI Gateway][inference_apis-1] y configure un modelo de proveedor que admita la operación que desea llamar. Verifique las operaciones admitidas por el modelo en su configuración de proveedor.
- Tenga un token de acceso personal o un token de acceso de servicio de Datadog cuyo principal y contexto permitan `ai_gateway_usage`.
- Confirme que una [política de acceso][inference_apis-2] permita el modelo de proveedor o la regla de enrutamiento.
- Revise la [captura de datos][inference_apis-3] antes de enviar contenido confidencial.

Use el nombre de servidor de su [sitio de Datadog][inference_apis-4]. Reemplace los marcadores de posición en estos ejemplos con valores de su proveedor de AI Gateway y la configuración del modelo. Cargue su token de Datadog desde su administrador de secretos en `DD_AI_GATEWAY_TOKEN`.

### Elija un punto de conexión {#choose-an-endpoint}

Las siguientes rutas comienzan en el servidor `https://ai-gateway.{{< region-param key="dd_site" code="true" >}}`. They already include `/ai/v1`, así que no las añada a la URL base de AI Gateway:

| API | Ruta de AI Gateway | Selección de modelo | Streaming |
|---|---|---|---|
| Gemini generateContent | `POST /ai/v1/publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:generateContent` | Slug del proveedor y ID del modelo en la URL | Use `:streamGenerateContent` para streaming. |
| Gemini rawPredict | `POST /ai/v1/publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:rawPredict` | Slug del proveedor y ID del modelo en la URL | Use `:streamRawPredict` para streaming. |
| OpenAI Decisions | `POST /ai/v1/decisions` | `model` en el cuerpo | Respuesta sin streaming. |
| System One | `POST /ai/v1/systemone` | `model` en el cuerpo | Respuesta sin streaming. |

Gemini rawPredict sirve modelos Claude en Vertex AI: el cuerpo de la solicitud utiliza el formato Anthropic Messages, y AI Gateway no lo traduce. Para Gemini, AI Gateway también acepta las rutas `/ai/v1beta1/publishers/...`. Encuentre su modelo en {{< ui >}}Model Catalog{{< /ui >}} y verifique sus operaciones admitidas en la configuración del proveedor antes de elegir un punto de conexión.

Para usar una regla de enrutamiento con OpenAI Decisions o System One, establezca `model` en `router/<RULE_SLUG>`. Para Gemini, use `/ai/v1/publishers/router/models/<RULE_SLUG>:generateContent` o su variante de streaming. Los destinos de la regla deben admitir la operación solicitada.

Esta guía cubre los puntos de conexión de la tabla. Las solicitudes nativas conservan sus campos específicos del proveedor, como herramientas y opciones de almacenamiento en caché. Siga la referencia del proveedor para el esquema de solicitud y los campos admitidos.

<!-- vale Datadog.headings = NO -->
### Llame a Gemini generateContent {#call-gemini-generatecontent}
<!-- vale Datadog.headings = YES -->

El segmento del editor de la URL es su **slug de proveedor de AI Gateway**, como `production-vertex`. Utilice el ID de modelo canónico de la configuración de modelo de ese proveedor. No sustituya el nombre literal del editor `google` a menos que también sea su slug de proveedor de AI Gateway. Por ejemplo:

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:generateContent" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "contents": [{
      "role": "user",
      "parts": [{"text": "Explain a rolling request limit in one sentence."}]
    }]
  }'
```

Mantenga la estructura `contents` y `parts` de Gemini. El modelo se selecciona en la URL, por lo que este ejemplo no utiliza un campo `model` al estilo de OpenAI en el cuerpo. La respuesta conserva el formato de Gemini.

Para streaming, use `:streamGenerateContent`. La opción `-N` deshabilita el almacenamiento en búfer de salida de curl para que los eventos aparezcan a medida que llegan:

```shell
curl -N -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:streamGenerateContent" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "contents": [{
      "role": "user",
      "parts": [{"text": "Explain a rolling request limit in one sentence."}]
    }]
  }'
```

AI Gateway solicita eventos enviados por el servidor al proveedor ascendente; no necesita agregar `?alt=sse` a la URL de AI Gateway. Consulte la [referencia de inferencia de Gemini][inference_apis-5] para conocer los campos de solicitud del proveedor.

<!-- vale Datadog.headings = NO -->
### Llame a OpenAI Decisions {#call-openai-decisions}
<!-- vale Datadog.headings = YES -->

Utilice la API de Decisions para evaluar la entrada compartida frente a preguntas tipadas. Seleccione un modelo cuya configuración de AI Gateway admita OpenAI Decisions y anteponga el slug del proveedor de AI Gateway a su ID de modelo:

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/decisions" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "input": "I was charged twice for my order.",
    "questions": [{
      "type": "choice",
      "name": "department",
      "instructions": "Select the team that should handle this request.",
      "choices": [{"value": "billing"}, {"value": "technical"}]
    }]
  }'
```

Lea la respuesta correspondiente en la matriz `answers` de la respuesta. El campo `name` de la pregunta identifica su respuesta. Consulte la [guía de OpenAI Decisions][inference_apis-6] para conocer los tipos de preguntas y la entrada aceptada.

<!-- vale Datadog.headings = NO -->
### Llame a System One {#call-system-one}
<!-- vale Datadog.headings = YES -->

Utilice System One con un punto de conexión configurado de Baseten o TypeSafe, o con un punto de conexión personalizado compatible que admita esta operación. System One utiliza `state` y un mapa de `questions` con nombre, que es una carga útil diferente a la de OpenAI Decisions. Por ejemplo:

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/systemone" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "state": "Please refund the duplicate charge.",
    "questions": {
      "department": {
        "type": "choice",
        "instructions": "Select the team that should handle this request.",
        "criteria": {
          "billing": "Billing, payments, and refunds",
          "technical": "Technical support"
        }
      }
    }
  }'
```

No configure `stream: true`. AI Gateway rechaza las solicitudes de System One con streaming. Para un punto de conexión personalizado compatible, AI Gateway añade `/systemone` a la URL base configurada del proveedor para formar el punto de conexión ascendente.

AI Gateway conserva el formato de respuesta nativo y utiliza el uso de tokens reportado para la contabilidad. No traduce las solicitudes de System One a solicitudes de OpenAI Decisions ni viceversa. Consulte la [referencia de System One][inference_apis-7] para obtener detalles sobre la carga útil ascendente.

### Verifique una solicitud {#verify-a-request}

1. Envíe una solicitud inofensiva con la operación que su modelo admite.
2. Confirme que la respuesta utilice el formato nativo esperado.
3. Abra [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][inference_apis-8] y seleccione el intervalo de tiempo que contiene su solicitud.
4. Haga clic en el modelo o en una barra de solicitud para abrir {{< ui >}}Traces{{< /ui >}} con los filtros correspondientes.
5. Abra el tramo de AI Gateway. Verifique el proveedor y el modelo utilizados, el uso de tokens, los errores y el contenido capturado de acuerdo con la configuración de captura de datos efectiva.

### Solucione problemas de solicitudes {#troubleshoot-requests}

Para errores de AI Gateway, inspeccione el encabezado de respuesta `X-Ai-Gateway-Error-Code`. Los errores de validación del proveedor pueden usar diferentes mensajes y formatos de respuesta.

| Respuesta o síntoma | Qué verificar |
|---|---|
| No se encuentra el modelo o proveedor de Gemini | Use el slug del proveedor de AI Gateway en el segmento del editor y el ID del modelo que pertenece a ese proveedor. |
| HTTP `400`, `unsupported_operation` | Verifique las operaciones admitidas del modelo configurado y use el punto de conexión correspondiente. |
| Se rechaza una carga útil de decisión | Haga coincidir el esquema del punto de conexión: OpenAI Decisions usa `input` y una matriz de preguntas; System One usa `state` y un mapa de preguntas. Lea el mensaje de validación del proveedor para obtener detalles. |
| System One HTTP `400`, `bad_request`, `invalid request body` | Envíe un objeto JSON válido con los campos de solicitud de System One. |
| System One HTTP `400`, `bad_request`, `System One does not support streaming` | Elimine `stream: true` y consuma la respuesta sin streaming. |
| Se deniega la solicitud | Verifique el contexto del token, el acceso al modelo, los presupuestos, los límites de tasa y el [código de error de AI Gateway][inference_apis-9]. |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[12]: /es/getting_started/site/

[translation-1]: /ai_gateway/providers/#add-a-provider
[translation-2]: /ai_gateway/requests/#authenticate-requests
[translation-3]: /ai_gateway/routing/
[translation-4]: /getting_started/site/
[translation-5]: https://app.datadoghq.com/llm/gateway
[translation-6]: /ai_gateway/troubleshooting/
[inference_apis-1]: /ai_gateway/getting_started/
[inference_apis-2]: /ai_gateway/access_control/
[inference_apis-3]: /ai_gateway/security/#configure-data-capture
[inference_apis-4]: /getting_started/site/
[inference_apis-5]: https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/inference
[inference_apis-6]: https://developers.openai.com/api/docs/guides/decisions
[inference_apis-7]: https://docs.baseten.co/reference/inference-api/system-one
[inference_apis-8]: https://app.datadoghq.com/llm/gateway
[inference_apis-9]: /ai_gateway/troubleshooting/#error-codes
[requests-1]: /account_management/personal-access-tokens/
[requests-2]: /account_management/service-access-tokens/
[requests-3]: /account_management/workload_identity_federation/
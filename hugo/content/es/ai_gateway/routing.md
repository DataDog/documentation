---
description: Cree alias de modelo estables, divida el tráfico por sesión, permita
  que un modelo de decisión elija los destinos y configure alternativas con las reglas
  de enrutamiento de AI Gateway.
further_reading:
- link: /ai_gateway/
  tag: Documentación
  text: AI Gateway
- link: /llm_observability/instrument/sdk/#tracking-user-sessions
  tag: Documentación
  text: Realice un seguimiento de las sesiones de usuario en Agent Observability
title: Enrutar solicitudes con AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway está en Preview.
{{< /callout >}}

Antes de comenzar, revise los [requisitos previos de AI Gateway](/ai_gateway/getting_started/#prerequisites).

Una regla de enrutamiento proporciona a los llamadores un valor de modelo `router/<RULE_SLUG>` estable mientras la regla selecciona el destino. Use una regla de enrutamiento para cambiar modelos o proveedores sin cambiar el código de la aplicación y para agregar destinos de respaldo.

## Crear una regla de enrutamiento {#create-a-routing-rule}

1. Vaya a [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Routing{{< /ui >}}][7] y haga clic en {{< ui >}}New routing rule{{< /ui >}}.
2. Ingrese un slug usando letras minúsculas, números y guiones, hasta 128 caracteres. No puede cambiar el slug después de crear la regla. La página muestra el identificador `router/<RULE_SLUG>` resultante.
3. Configure el primer paso de enrutamiento. Seleccione un modelo, use {{< ui >}}Weighted{{< /ui >}} para asignar cuotas de tráfico entre [sesiones](#sessions), use {{< ui >}}Smart{{< /ui >}} para permitir que un modelo de decisión elija un destino para cada sesión (consulte [Pasos de enrutamiento Smart](#smart-routing-steps)), o seleccione {{< ui >}}Another route{{< /ui >}} para vincular una regla de enrutamiento. Un destino de modelo puede usar una cuenta de proveedor específica o cualquier proveedor configurado que proporcione ese modelo.
4. Opcional: agregue pasos de respaldo en orden de prioridad.
5. Revise la etapa {{< ui >}}Access{{< /ui >}} y elija quién puede llamar a la regla de enrutamiento. El valor predeterminado, {{< ui >}}Decide later{{< /ui >}}, no otorga acceso: las solicitudes a la regla devuelven HTTP `403` con `no_permitted_target` hasta que una política de acceso incluya la regla. Consulte [Controlar el acceso al modelo](/ai_gateway/access_control/).
6. Revise y guarde la regla, luego copie su identificador en el campo `model` de sus solicitudes.

Configure la [captura de datos](/ai_gateway/security/#configure-data-capture) a través de los valores predeterminados de la organización y las anulaciones con ámbito en {{< ui >}}Policies{{< /ui >}}.

## Modelo ofrecido por cualquier proveedor {#model-served-by-any-provider}

Un modelo ofrecido por cualquier proveedor configurado considera a todos los proveedores habilitados en su organización que ofrecen ese modelo. Un llamador que tiene acceso a la regla de enrutamiento puede usar todos los proveedores a los que llega la regla, sin acceso directo a esos modelos. Para permitir que los llamadores usen un modelo solo a través de una regla de enrutamiento, por ejemplo una que limita el esfuerzo de razonamiento, otorgue [acceso](/ai_gateway/access_control/) a la regla y no al modelo. AI Gateway prueba los proveedores en orden de slug y envía a cada uno su ID de modelo de proveedor.

## Comportamiento de respaldo {#fallback-behavior}

AI Gateway prueba el siguiente proveedor o destino de respaldo cuando el actual no puede atender la solicitud o devuelve HTTP `401`, `402`, `403`, `408`, `429` o `5xx`. Una respuesta exitosa, o cualquier otra respuesta `4xx` (como `400`, `404` o `422`), se devuelve al llamador. Si todos los intentos devuelven uno de los estados de respaldo, el llamador recibe la última de esas respuestas. Si ningún destino puede atender la solicitud, la solicitud falla.

El respaldo se aplica antes de que comience una respuesta. Si una respuesta en streaming falla después de haber comenzado, AI Gateway no la reintenta en otro destino.

Los [presupuestos](/ai_gateway/spend_controls/#set-budgets) en modo Block se verifican por destino. Si un presupuesto bloquea un destino, AI Gateway recurre al siguiente. Si los presupuestos bloquean todos los destinos, AI Gateway devuelve HTTP `402` hasta que se restablezca la ventana de presupuesto.

Los [límites de frecuencia](/ai_gateway/spend_controls/#set-rate-limits) en modo Enforce también se verifican por destino. Un límite de frecuencia que se aplica a un modelo o proveedor hace que AI Gateway recurra al siguiente destino. Un límite de frecuencia que se aplica a todos los destinos, como un límite para toda la organización, devuelve HTTP `429`.

Si los destinos están bloqueados por diferentes razones, como un presupuesto en uno y un límite de frecuencia en otro, AI Gateway devuelve HTTP `400` con `no_eligible_target`.

## Pasos de enrutamiento Smart {#smart-routing-steps}

Un paso {{< ui >}}Smart{{< /ui >}} permite que un modelo de decisión elija el destino para cada sesión según la primera solicitud del usuario. Por ejemplo, envíe preguntas rápidas a un modelo rápido y de bajo costo, y el trabajo de codificación complejo a uno más potente.

### Crear un paso Smart {#create-a-smart-step}

1. En el primer paso de una regla de enrutamiento, seleccione {{< ui >}}Smart{{< /ui >}}. Una regla puede tener un paso Smart y debe ser el primero.
2. En {{< ui >}}Classifier{{< /ui >}}, seleccione un {{< ui >}}Decision model{{< /ui >}} y su cuenta. La lista muestra los modelos que admiten una [API de decisión](/ai_gateway/requests/#native-gemini-and-decision-apis).
3. Opcional: agregue una {{< ui >}}Context prompt{{< /ui >}} que informe al modelo de decisión sobre el tráfico, como quién lo envía y cómo elegir entre los destinos.
4. Agregue de 1 a 9 destinos. Para cada uno, seleccione un modelo, una cuenta y un nivel de razonamiento opcional, y escriba una rúbrica de hasta 300 caracteres que indique cuándo elegirlo, por ejemplo, "preguntas rápidas sobre hechos y reescrituras breves".
5. Seleccione el {{< ui >}}Catch-all destination{{< /ui >}} y establezca el {{< ui >}}Confidence threshold{{< /ui >}}.
6. Use {{< ui >}}Try it{{< /ui >}} para ver a qué destino se dirigirían los mensajes de muestra y con qué nivel de confianza.
7. Opcional: agregue pasos de respaldo.

### Cómo elige un destino un paso Smart {#how-a-smart-step-chooses-a-destination}

Cuando una solicitud llega al paso Smart, AI Gateway envía al modelo de decisión los mensajes del usuario del turno inicial de la conversación (hasta 4 000 caracteres), el prompt de contexto y las rúbricas. Las notas que los agentes de codificación agregan a los mensajes del usuario se eliminan primero. El modelo de decisión se ejecuta en la cuenta del proveedor que seleccionó para él. El modelo de decisión elige un destino, o ninguno.

AI Gateway utiliza el destino general cuando el modelo de decisión no elige ninguno de los destinos, cuando la confianza de la elección está por debajo del umbral o cuando el modelo de decisión genera un error, rechaza la solicitud o supera el tiempo de espera.

Un paso Smart decide una vez por sesión. [La fijación de sesión](#session-pinning) mantiene la sesión en el destino que la atendió, por lo que las solicitudes posteriores omiten el modelo de decisión. Los subagentes comienzan en el destino de su sesión principal. Una solicitud sin un ID de sesión se identifica por su [huella digital del prompt](#prompt-fingerprints), por lo que un paso Smart sigue decidiendo una vez por conversación. Las solicitudes de OpenAI Responses que continúan el historial almacenado no tienen huella digital, por lo que, sin un ID de sesión, cada una de ellas se clasifica nuevamente.

Si el destino elegido falla, AI Gateway intenta el destino general y luego los pasos de respaldo. Nunca intenta destinos que el modelo de decisión no eligió.

Las llamadas de decisión se ejecutan en su cuenta de proveedor y cuentan para sus [presupuestos y límites de frecuencia](/ai_gateway/spend_controls/). Los spans de la solicitud en Agent Observability registran la decisión en las etiquetas `classified_routing.*`: el resultado, el destino elegido y su confianza.

<div class="alert alert-warning">Un paso Smart optimiza el costo y la calidad. No es un control de seguridad, privacidad o cumplimiento. El contenido de una solicitud puede influir en qué destino elige el modelo de decisión, por ejemplo, un mensaje que afirma ser una tarea de programación de gran envergadura, y la elección se aplica entonces a toda la sesión y a sus subagentes. Agregue solo destinos que sean aceptables para todos los que puedan usar la regla de enrutamiento. Para controlar qué modelos manejan datos confidenciales, use <a href="/ai_gateway/access_control/">políticas de acceso</a>, <a href="/ai_gateway/security/#configure-data-capture">configuraciones de captura de datos</a> y <a href="/ai_gateway/security/#apply-guardrails">guardrails</a>.</div>

## Sessions {#sessions}

Una sesión es el conjunto de solicitudes que pertenecen a una conversación o a una ejecución de agente. Una regla de enrutamiento utiliza la sesión de cada solicitud para mantener la conversación en un destino, de modo que la caché de prompts del proveedor se mantenga preparada y los turnos que dependen del estado del lado del proveedor lleguen al destino que lo contiene:

- Un [paso de enrutamiento ponderado](#weighted-routing-steps) divide las sesiones entre destinos, no las solicitudes individuales.
- Un [paso de enrutamiento Smart](#smart-routing-steps) elige un destino una vez por sesión.
- [La fijación de sesión](#session-pinning) recuerda el destino que atendió la sesión y envía sus solicitudes posteriores allí.

AI Gateway también agrupa las solicitudes de una sesión como una sola sesión en Agent Observability. Consulte [Observar la actividad de AI Gateway](/ai_gateway/observability/).

Envíe un ID de sesión con el encabezado de solicitud `x-session-id`. Claude Code, Codex y varios otros agentes de codificación envían sus propios ID de sesión, por lo que no necesita configurar el encabezado para ellos. Sin ningún ID de sesión, AI Gateway identifica la conversación mediante una [huella digital de prompt](#prompt-fingerprints).

### Establezca la sesión para una solicitud {#set-the-session-for-a-request}

Agregue el encabezado `x-session-id` con un valor que identifique la conversación y envíe el mismo valor en cada solicitud de esa conversación:

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
  -H "x-session-id: 3f6c1e9a-8d2b-4c4e-9a31-5b7d0e2f4a18" \
  -d '{"model": "router/<RULE_SLUG>", "messages": [{"role": "user", "content": "Woof!"}]}'
```

Un ID de sesión válido:

- Tiene una longitud de 1 a 256 bytes después de eliminar los espacios y tabulaciones iniciales y finales.
- Es UTF-8 válido y no contiene caracteres de control ASCII.
- Se envía en exactamente un encabezado `x-session-id`. Si una solicitud repite el encabezado, AI Gateway ignora todos sus valores, incluso si son idénticos.

AI Gateway trata un ID de sesión como un valor opaco. No divide el valor por comas y no reenvía el encabezado `x-session-id` al proveedor del modelo.

Los ID de sesión están limitados a su organización de Datadog. Dentro de una organización, cada solicitud que envía el mismo ID de sesión pertenece a la misma sesión, quienquiera que la envíe. Utilice un valor que sea único para la conversación, como un UUID, en lugar de un nombre de usuario o una cadena fija.

### Señales de sesión {#session-signals}

AI Gateway lee la sesión de la primera señal válida en el siguiente orden:

| Orden | Señal | Enviada por |
|---|---|---|
| 1 | `x-session-id` encabezado | Su aplicación, OpenCode 1.17 y versiones posteriores, Kilo Code 7 y los clientes que siguen la convención `x-session-id` de OpenRouter |
| 2 | `x-claude-code-session-id` encabezado. Para un subagente, combinado con el encabezado `x-claude-code-agent-id`. | Claude Code, incluidas las aplicaciones creadas con Claude Agent SDK |
| 3 | `client_metadata.session_id` en el cuerpo de la solicitud, o `client_metadata.thread_id` cuando `session_id` está ausente. Solo solicitudes de OpenAI Responses. | Codex |
| 4 | `x-dd-tag-client_session_id` encabezado, enviado exactamente una vez | Cualquier cliente |
| 5 | `x-session-affinity` encabezado | OpenCode 1.4 a 1.16, Kilo Code 7, y, cuando la opción `compat.sendSessionAffinityHeaders` del modelo está configurada, pi y OpenClaw en solicitudes de OpenAI Chat Completions y Anthropic Messages |
| 6 | `session-id` encabezado, o `session_id` encabezado cuando `session-id` está ausente o no es válido. Solo solicitudes de OpenAI Responses. | pi, los proveedores de OpenAI de Roo Code y OpenCode, y OpenClaw cuando la opción `compat.sendSessionIdHeader` del modelo está configurada |
| 7 | `x-litellm-session-id` encabezado | OpenHands SDK |

Las señales de encabezado siguen las mismas reglas que `x-session-id`: cada una debe enviarse exactamente una vez, con un valor válido. Una señal faltante o no válida no rechaza la solicitud. AI Gateway la ignora y verifica la siguiente señal. AI Gateway no lee `x-client-request-id`, porque ese encabezado identifica una sola solicitud en lugar de una sesión.

El mismo valor produce la misma sesión, independientemente de la señal que lo transporte. Por ejemplo, `x-session-id: abc` y `x-dd-tag-client_session_id: abc` nombran la misma sesión.

Notas sobre clientes específicos:

- **Claude Code** envía `x-claude-code-session-id` en cada solicitud de una sesión, incluidas las solicitudes en segundo plano. Las solicitudes de subagentes conservan el ID de sesión del agente principal y añaden `x-claude-code-agent-id`, por lo que cada subagente tiene su propia sesión para el enrutamiento y la fijación. En Agent Observability, las solicitudes de subagentes aparecen en la sesión del padre.
- **Codex** mantiene el mismo `client_metadata.session_id` durante los turnos de una sesión y cuando se reanuda una sesión, y lo cambia cuando se inicia una nueva.
- **Otros clientes** que pueden añadir encabezados de solicitud pueden enviar `x-session-id`, por ejemplo, Qwen Code con su configuración `customHeaders`. Utilice un valor que sea único para cada conversación: si cada conversación envía el mismo valor, todas comparten una sola sesión.

Si usted establece `x-session-id` para un agente de codificación, por ejemplo en la configuración `ANTHROPIC_CUSTOM_HEADERS` de Claude Code, ese valor tiene prioridad sobre la propia señal del agente. Todas las solicitudes, incluidas las solicitudes de subagentes, comparten entonces esa única sesión.

### Solicitudes sin un ID de sesión {#requests-without-a-session-id}

Si una solicitud no contiene una señal de sesión válida, AI Gateway identifica la conversación mediante una huella digital de su inicio: sus herramientas, instrucciones del sistema y primer mensaje.

- [Los pasos de enrutamiento ponderados](#weighted-routing-steps) ordenan los destinos según la huella digital de la apertura. Cada turno de una conversación mantiene la misma apertura, por lo que la conversación permanece en un solo destino.
- [La fijación de sesión](#session-pinning) y [los pasos de enrutamiento inteligente](#smart-routing-steps) identifican el primer turno por su apertura, y los turnos posteriores por la apertura más la primera respuesta del modelo. Las conversaciones que se abren de la misma manera se separan después de su primer turno. El segundo turno comienza en el destino que atendió al primero.

#### Huellas digitales de prompts {#prompt-fingerprints}

<div class="alert alert-info">

Una **huella digital** identifica una apertura, no una conversación. Las conversaciones con aperturas idénticas comparten un destino ponderado, incluso cuando no están relacionadas. Por ejemplo, un trabajo por lotes que envía el mismo prompt del sistema y el mismo primer mensaje para cada elemento los envía todos al mismo destino. Un cambio en la apertura, como una herramienta añadida o un prompt del sistema editado, produce una nueva huella digital, y la conversación puede moverse a otro destino. AI Gateway no almacena el contenido de la apertura: la huella digital es un hash limitado a su organización.

</div>

Las solicitudes de OpenAI Responses que continúan el historial almacenado, con `previous_response_id` o `conversation`, solo llevan el nuevo turno, por lo que no tienen huella digital. Sin un ID de sesión, utilizan el orden configurado del paso y no están fijadas.

El tramo de la solicitud en Agent Observability no tiene sesión, a menos que la solicitud envíe un encabezado `x-dd-tag-session_id`. Consulte [Sesiones y etiquetas de solicitud](#sessions-and-request-tags).

Para mantener separadas las conversaciones no relacionadas, envíe a cada una su propio `x-session-id`.

### Desactivar el enrutamiento de sesión {#opt-out-of-session-routing}

Para enrutar una solicitud sin afinidad de sesión o fijación de sesión, envíe el encabezado `x-session-id` con un valor vacío. Con curl, `-H "x-session-id;"` envía un encabezado vacío.

Un encabezado `x-session-id` vacío es diferente a no tener encabezado. Para el enrutamiento, AI Gateway no recurre a ninguna otra señal de sesión ni a la huella digital del contenido inicial. Los pasos ponderados utilizan su orden configurado y la fijación de sesión no se aplica.

### Pasos de enrutamiento ponderados {#weighted-routing-steps}

En un paso {{< ui >}}Weighted{{< /ui >}} de una regla de enrutamiento, las ponderaciones dividen las sesiones entre destinos, no las solicitudes individuales. AI Gateway calcula un orden de los destinos del paso a partir de la sesión y las ponderaciones. La misma sesión siempre obtiene el mismo orden, por lo que sus solicitudes comienzan en el mismo destino y reutilizan su caché de prompts.

Por ejemplo, con el destino A con una ponderación de 70 y el destino B con una ponderación de 30, aproximadamente el 70% de las sesiones comienzan en A y el 30% comienzan en B. Las ponderaciones son relativas: 7 y 3 producen la misma división que 70 y 30. Debido a que cada sesión tiene su propio volumen, la división de solicitudes, tokens o gastos puede diferir de las ponderaciones.

Cuando el primer destino devuelve un [estado de respaldo](#fallback-behavior), AI Gateway intenta con el siguiente destino en el orden de la sesión, y luego con los pasos posteriores de la regla. Sin fijación de sesión, la siguiente solicitud de la sesión comienza de nuevo en el primer destino de la sesión.

El orden ponderado se aplica a las solicitudes de OpenAI Chat Completions, OpenAI Responses, Anthropic Messages y Gemini. Otras operaciones utilizan el orden configurado del paso.

Una solicitud sin un ID de sesión se ordena por su [huella digital de prompt](#prompt-fingerprints). Para usar el orden configurado del paso para una solicitud en su lugar, [desactive el enrutamiento de sesión](#opt-out-of-session-routing).

Las solicitudes de OpenAI Responses necesitan una señal de sesión para el orden ponderado. Sin una, un paso ponderado utiliza su orden configurado, por lo que cada solicitud de este tipo comienza en el primer destino listado en el paso. La excepción es una solicitud que establece `store` en `false` y no hace referencia a ningún estado almacenado: sin `previous_response_id`, sin `conversation` y sin ningún elemento de entrada que haga referencia a un elemento almacenado. Dicha solicitud puede ordenarse por su huella digital de contenido inicial.

Sin la fijación de sesión, los cambios en un paso ponderado, como nuevos pesos o un destino agregado o eliminado, pueden mover las sesiones activas a otro destino. Mover una sesión puede provocar un fallo de caché del prompt o una solicitud fallida cuando la conversación depende del estado del proveedor.

### Fijación de sesión {#session-pinning}

La fijación de sesión recuerda qué destino atendió una sesión y envía las solicitudes posteriores de la sesión a ese mismo lugar. Se aplica a las solicitudes que invocan una regla de enrutamiento (`router/<RULE_SLUG>`) y tienen un ID de sesión o una [huella digital del prompt](#prompt-fingerprints). Las solicitudes a un modelo específico (`<PROVIDER_SLUG>/<MODEL_ID>`) no se fijan porque solo tienen un destino.

AI Gateway mantiene un registro por sesión, regla de enrutamiento y formato de solicitud. El mismo ID de sesión utilizado con dos reglas de enrutamiento, o tanto con `/chat/completions` como con `/responses`, tiene un registro independiente para cada caso.

Un registro se crea con la primera respuesta exitosa de la sesión y expira 4 horas después de la última respuesta exitosa de la sesión. Cada respuesta exitosa reinicia el plazo de 4 horas. Las solicitudes fallidas no lo extienden ni lo acortan, y una sesión que sigue teniendo éxito permanece fijada sin una duración máxima.

Una sesión fijada se encuentra en uno de dos estados:

| Estado | Cuándo | Enrutamiento |
|---|---|---|
| Preferido | La sesión no mantiene estado del lado del proveedor. | AI Gateway intenta primero el destino fijado. Si devuelve un estado que activa el respaldo, AI Gateway continúa siguiendo el orden habitual de la regla, omitiendo el destino fijado. |
| Con estado persistente | Una solicitud de la sesión contenía o podría haber creado un estado del proveedor. | AI Gateway envía todas las solicitudes de la sesión únicamente al destino fijado y nunca recurre a otro destino. |

Una sesión pasa a tener estado persistente cuando una solicitud exitosa puede dejar un estado que solo su destino puede usar y sigue en ese estado hasta que vence su registro. Algunos ejemplos incluyen:

- Solicitudes de OpenAI Responses que almacenan respuestas (`store` es `true` o se omite), hacen referencia a `previous_response_id`, a un `conversation` o a un elemento almacenado, o solicitan razonamiento cifrado.
- Solicitudes de Anthropic Messages con pensamiento extendido habilitado o que contienen bloques de pensamiento, herramientas de búsqueda web en servidor o ejecución de código, un contenedor de ejecución de código o archivos cargados.
- Solicitudes de Gemini con un `thinkingConfig`, firmas de pensamiento, una referencia a `cachedContent` o una referencia a un archivo de la API de Files o de Cloud Storage.
- Solicitudes que hacen referencia a archivos cargados o audio almacenado por ID.
- Solicitudes traducidas entre formatos de API, cuando AI Gateway devuelve un estado de razonamiento que solo el destino original puede leer.

La mayoría de las sesiones de Agents de codificación pasan a tener estado después de su primera respuesta, porque los Agents de codificación utilizan pensamiento extendido, respuestas almacenadas o razonamiento cifrado.

#### Fijación de sesión, ponderaciones y respaldo {#pinning-weights-and-fallback}

- **Cambios de ponderación y orden**: Cambiar las ponderaciones o el orden de una regla de enrutamiento no mueve las sesiones fijadas. Las sesiones nuevas y las sesiones cuyo registro ha expirado utilizan la nueva configuración.
- **Respaldo en una sesión preferida**: Si el destino fijado falla y otro destino atiende la solicitud, la sesión se mueve al destino que la atendió, donde su caché de prompts ya está preparada. La sesión permanece allí después de que el destino original se recupera, hasta que su registro expira o un respaldo posterior la mueve de nuevo.
- **Errores en una sesión con estado**: Si el destino fijado devuelve un error, AI Gateway devuelve ese error en lugar de recurrir al respaldo. Un [presupuesto](/ai_gateway/spend_controls/#set-budgets) en modo Block o un [límite de frecuencia](/ai_gateway/spend_controls/#set-rate-limits) en modo Enforce que bloquea el destino fijado devuelve su respuesta `402` o `429`, incluso cuando otro destino se encuentra dentro de sus límites.
- **Destino fijado ya no disponible**: Si el destino de una sesión con estado se elimina de la regla de enrutamiento, ya no está permitido por una [política de acceso](/ai_gateway/access_control/) o ya no admite el formato de la solicitud, AI Gateway devuelve HTTP `409` con el código de error `session_destination_unavailable`. Consulte [Destino de sesión no disponible](#session-destination-unavailable).

Si AI Gateway no puede leer o escribir el registro de una sesión, enruta la solicitud como si la fijación de sesión estuviera desactivada y no hace que la solicitud falle.

Una sesión identificada por su huella digital de prompt puede ser compartida por conversaciones que comienzan de la misma manera. Para dicha sesión, una solicitud que no conlleva estado del lado del proveedor trata un registro con estado como una preferencia: intenta primero el destino fijado y conserva la opción de respaldo. Por lo tanto, una nueva conversación que se abre como una anterior nunca es rechazada con `session_destination_unavailable`.

#### Destino de sesión no disponible {#session-destination-unavailable}

AI Gateway devuelve este error cuando el destino fijado de una sesión con estado ya no puede atenderla:

| Campo | Valor |
|---|---|
| Estado HTTP | `409`. Para Gemini, el estado de error es `ABORTED`. |
| `X-Ai-Gateway-Error-Code` encabezado | `session_destination_unavailable` |
| `X-Should-Retry` encabezado | `false`. Los SDK de OpenAI y Anthropic, que reintentan las respuestas `409` de forma predeterminada, leen este encabezado y no realizan reintentos. |
| Mensaje de error | `this conversation is bound to a provider destination that is no longer available; start a new conversation or session` |

Reintentar la misma solicitud devuelve el mismo error. Para recuperarse, inicie una nueva conversación con un nuevo ID de sesión. El registro caduca 4 horas después de la última respuesta exitosa de la sesión, y las solicitudes de la sesión utilizan entonces el enrutamiento ordinario. Una solicitud que conlleva el estado del destino anterior, como un `previous_response_id`, aún puede fallar en el nuevo destino.

### Sesiones y etiquetas de solicitud {#sessions-and-request-tags}

Las sesiones y las `x-dd-tag-<KEY>` etiquetas de solicitud realizan trabajos diferentes:

| | Sesión (`x-session-id`) | Etiquetas de solicitud (`x-dd-tag-<KEY>`) |
|---|---|---|
| Propósito | Identifica una conversación o ejecución de Agent | Etiqueta el tráfico con sus propias dimensiones, como un equipo, un Agent o un entorno |
| Enrutamiento | Determina el orden ponderado, Smart routing y la fijación de sesión | Sin efecto |
| [Presupuestos](/ai_gateway/spend_controls/#set-budgets), [límites de tasa](/ai_gateway/spend_controls/#set-rate-limits) y [anulaciones de captura de datos](/ai_gateway/security/#configure-data-capture) | No se usan para buscar coincidencias | Se buscan coincidencias mediante filtros de etiquetas personalizadas |
| Agent Observability | Agrupa las solicitudes en una sesión | Añade las etiquetas al tramo de la solicitud |

Una sesión no tiene su propio presupuesto ni límite de tasa. Para limitar el gasto o el tráfico de una carga de trabajo, envíe una etiqueta de solicitud, como `x-dd-tag-eval_run: <RUN_ID>`, y cree un presupuesto o límite de tasa que la filtre.

Dos etiquetas de solicitud tienen un significado de sesión:

`x-dd-tag-client_session_id`
: Una señal de sesión, cuarta en orden de precedencia. Consulte [Señales de sesión](#session-signals). También se registra como una etiqueta de solicitud.

`x-dd-tag-session_id`
: Establece la sesión del tramo de la solicitud en Agent Observability cuando la solicitud no tiene ninguna otra señal de sesión. No afecta el enrutamiento ni la fijación de sesión. Para enrutar por sesión, utilice `x-session-id`.

### Ejemplo: una sesión por rol de agente {#example-one-session-per-agent-role}

Un arnés de evaluación, como un benchmark de agentes, a menudo llama a modelos en varios roles para una tarea: el agente bajo prueba, un simulador de usuario y un revisor o juez. Si todos los roles envían el mismo ID de sesión, sus solicitudes comparten una sesión:

- Comparten un destino ponderado y un registro de fijación, por lo que una solicitud con estado de un rol puede vincular a los demás a su destino y dejarlos sin opción de respaldo.
- Sus solicitudes aparecen como una sola sesión en Agent Observability, mezclando la conversación del agente con la del simulador y la del revisor.

Si los roles no envían ningún ID de sesión, AI Gateway distingue sus conversaciones solo por sus [huellas digitales de prompt](#prompt-fingerprints), y Agent Observability no muestra ninguna sesión para ellos.

Asigne a cada rol en cada tarea su propio ID de sesión y agregue etiquetas de solicitud para las dimensiones a las que desea asignar un presupuesto o por las que desea filtrar. El siguiente ejemplo utiliza el SDK de Python de OpenAI:

```python
import os
import uuid

from openai import OpenAI

client = OpenAI(
    base_url="https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1",
    api_key=os.environ["DATADOG_ACCESS_TOKEN"],
)

RUN_ID = uuid.uuid4().hex


def complete(role, task_id, trial, messages):
    return client.chat.completions.create(
        model="router/<RULE_SLUG>",
        messages=messages,
        extra_headers={
            # One session per run, task, trial, and role
            "x-session-id": f"{RUN_ID}:{task_id}:{trial}:{role}",
            # Tags for budgets, rate limits, and filtering
            "x-dd-tag-eval_run": RUN_ID,
            "x-dd-tag-eval_role": role,
        },
    )


# Each role keeps its own session for the whole task
complete("agent", task_id, trial, agent_messages)
complete("user_simulator", task_id, trial, simulator_messages)
complete("reviewer", task_id, trial, reviewer_messages)
```

Con esta configuración:

- La conversación de cada rol tiene su propio destino, caché de prompts y registro de fijación.
- Agent Observability muestra una sesión separada para cada rol de cada tarea.
- Un presupuesto o límite de tasa con el filtro de etiqueta personalizada `eval_run:<RUN_ID>` cubre toda la ejecución, y uno con `eval_role:agent` cubre solo las solicitudes del agente.

Las sesiones de la misma regla de enrutamiento se distribuyen de forma independiente, por lo que en un paso ponderado, el agente y el simulador de usuario de una tarea pueden comenzar en destinos diferentes. Para enviar cada rol a un modelo específico, asigne a cada rol su propia regla de enrutamiento o modelo.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[7]: https://app.datadoghq.com/llm/gateway/routing
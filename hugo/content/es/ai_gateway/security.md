---
description: Aplique barreras de seguridad al tráfico de AI Gateway y controle el
  contenido de los prompts y las respuestas registrados mediante valores predeterminados
  y anulaciones de captura de datos.
further_reading:
- link: /ai_gateway/
  tag: Documentación
  text: AI Gateway
- link: /llm_observability/data_governance/access_control/
  tag: Documentación
  text: Data Access Control en Agent Observability
title: Security y captura de datos en AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway está en versión preliminar.
{{< /callout >}}

Antes de comenzar, revise los [requisitos previos de AI Gateway](/ai_gateway/getting_started/#prerequisites).

## Aplique barreras de seguridad {#apply-guardrails}

Las barreras de seguridad evalúan el tráfico de LLM compatible en AI Gateway. Las barreras de seguridad funcionan mediante [políticas de AI guard][ai_guard-1]: una barrera de seguridad adjunta una política de AI guard a todo el tráfico o a una regla de enrutamiento. Use **Monitor only** para observar las decisiones de política y luego seleccione **Block unsafe** para aplicarlas. La política define lo que detecta AI guard; la barrera de seguridad define qué tráfico evalúa y cómo maneja AI Gateway el resultado.

Para el tráfico de AI Gateway, la **AI Gateway Action** de la barrera de seguridad controla si una `DENY` detiene la solicitud, independientemente del **Enforcement mode** de la política. Una barrera de seguridad de **Monitor only** permite que la solicitud continúe incluso cuando la política está configurada en **Block unsafe**. Una barrera de seguridad de **Block unsafe** bloquea una `DENY` incluso cuando la política está configurada en **Monitor only**.

Comience con una barrera de seguridad en una regla de enrutamiento de prueba antes de aplicar una política en toda la organización.

### Requisitos previos {#prerequisites}

- Complete los [requisitos previos de AI Gateway][ai_guard-2] y configure un modelo o regla de enrutamiento accesible.
- Las barreras de seguridad están habilitadas por organización durante la versión preliminar. Si {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Guardrails{{< /ui >}} no está visible, comuníquese con su Gerente de Éxito del Cliente.
- Para administrar las barreras de seguridad, cuente con los permisos `ai_gateway_config_read` y `ai_gateway_config_write`. Para adjuntar una política a una regla de enrutamiento, también necesita acceso de View y Edit a esa regla.
- Para seleccionar una política, cuente con **AI Guard View** (`ai_guard_view`). Para crear o editar una política, también debe contar con **AI Guard Write** (`ai_guard_write`). Consulte [permisos de AI guard][ai_guard-3].
- La **misma credencial utilizada para llamar a AI Gateway** debe permitir tanto **AI Gateway Usage** (`ai_gateway_usage`) como **AI Guard Evaluate** (`ai_guard_evaluate`). Tanto el usuario o la cuenta de servicio que realiza la llamada como el contexto de la credencial deben permitir estas acciones. Los permisos de un administrador no otorgan acceso de evaluación a la credencial de una aplicación.

### Elija el contexto de la barrera de seguridad {#choose-the-guardrail-scope}

| Destino | Tráfico evaluado |
|---|---|
| **Todo** | Todas las solicitudes de AI Gateway sin una barrera de seguridad específica de la ruta. Esta es la configuración predeterminada de la organización. |
| **Ruta** | Solicitudes enviadas a la regla de enrutamiento seleccionada, como `router/support-assistant`. |

Una barrera de seguridad específica de la ruta reemplaza la configuración predeterminada de la organización para esa ruta. Las políticas no se acumulan. La regla de enrutamiento solicitada originalmente por quien realiza la llamada determina la barrera de seguridad. Esta selección también se aplica a las reglas de enrutamiento anidadas y a los destinos de respaldo.

### Cree una barrera de seguridad {#create-a-guardrail}

1. Vaya a [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Guardrails{{< /ui >}}][ai_guard-4] y haga clic en {{< ui >}}New guardrail{{< /ui >}}.
2. En {{< ui >}}Target{{< /ui >}}, seleccione {{< ui >}}Everything{{< /ui >}}, o seleccione {{< ui >}}Route{{< /ui >}} y elija una regla de enrutamiento.
3. Seleccione un {{< ui >}}Existing policy{{< /ui >}}. Para crear una política:
   1. Ingrese un {{< ui >}}New policy name{{< /ui >}}. Los nombres de las políticas de AI Gateway utilizan el prefijo `datadog-ai-gateway.`.
   2. Haga clic en {{< ui >}}Create in AI Guard{{< /ui >}} para abrir el editor de políticas.
   3. Configure y guarde la política. Para la configuración de detección, consulte [Configurar políticas de AI Guard][ai_guard-1].
   4. Regrese al formulario de la barrera de seguridad, haga clic en {{< ui >}}Refresh policy list{{< /ui >}} y seleccione la política guardada.
4. En {{< ui >}}AI Gateway Action{{< /ui >}}, seleccione explícitamente {{< ui >}}Monitor only{{< /ui >}} o {{< ui >}}Block unsafe{{< /ui >}}. El formulario utiliza {{< ui >}}Block unsafe{{< /ui >}} de forma predeterminada.
5. Haga clic en {{< ui >}}Attach policy{{< /ui >}}. Revise el destino y la política guardados y luego siga los pasos de la sección [Verificar la barrera de seguridad](#verify-the-guardrail).

Para cambiar una barrera de seguridad, vuelva a adjuntar una política al mismo destino. La nueva barrera de seguridad reemplaza a la anterior. Permita que los cambios de configuración se propaguen antes de verificar nuevas solicitudes.

### Elija una acción {#choose-an-action}

| Acción | Comportamiento |
|---|---|
| **Monitor only** | Evalúa de forma asíncrona el contenido admitido del prompt. Las denegaciones de política y los hallazgos de datos confidenciales no bloquean la solicitud del modelo. Las respuestas no se evalúan. |
| **Block unsafe** | Evalúa el contenido admitido del prompt antes de llamar al modelo. Las denegaciones de política bloquean la solicitud. También evalúa la salida exitosa de Chat Completions almacenada en búfer antes de devolverla. |

Para una barrera de seguridad creada en la interfaz de usuario de AI Gateway, **Block unsafe** también bloquea los hallazgos de datos confidenciales. Rechaza las solicitudes cuando un tiempo de espera del evaluador, un error de red o un error del servidor impiden la evaluación. **Monitor only** permite que estos hallazgos y las fallas de disponibilidad del evaluador no bloqueen las solicitudes.

Las barreras de seguridad creadas fuera de la interfaz de usuario de AI Gateway pueden tener diferentes configuraciones guardadas para datos confidenciales o errores del evaluador. Volver a adjuntar la política en la interfaz de usuario aplica el comportamiento descrito anteriormente.

En **Block unsafe**, otros errores también pueden impedir que las solicitudes se completen. Estos incluyen errores de permisos de evaluación, contenido no admitido, resultados no válidos, cargas útiles de evaluación demasiado grandes y límites de tasa del evaluador. Una evaluación fallida es diferente de una denegación de política. Consulte la sección [Solución de problemas](#troubleshooting).

### Cobertura de evaluación {#evaluation-coverage}

| API de solicitud | Evaluación de prompts | Evaluación de respuestas |
|---|---|---|
| Chat Completions de OpenAI | Contenido de conversación en texto plano admitido para solicitudes almacenadas en búfer y de transmisión. | Salida almacenada en búfer exitosa en **Block unsafe**. |
| OpenAI Responses | Se admiten la entrada explícita de texto sin formato y las instrucciones para solicitudes almacenadas en búfer y de transmisión continua. | No se evalúa. |
| Anthropic Messages | Se admite la entrada de texto para solicitudes almacenadas en búfer y de transmisión continua. | No se evalúa. |
| Gemini nativo | No se evalúa. | No se evalúa. |

La salida transmitida no se evalúa. AI guard no evalúa las definiciones de herramientas, las llamadas a herramientas ni los resultados de herramientas para las solicitudes de AI Gateway. Una solicitud que solo contiene contenido de herramientas puede omitir la evaluación porque no tiene texto compatible. Los medios no compatibles, como imágenes o audio, pueden causar un rechazo en **Block unsafe**.

Una respuesta exitosa del modelo por sí sola no prueba que AI guard haya evaluado la solicitud. Verifique el tramo de AI Gateway correspondiente para ver si la evaluación se completó.

#### Escaneo de datos confidenciales {#sensitive-data-scanning}

Configure el [escaneo de datos confidenciales][ai_guard-5] en la política de AI guard. Para una barrera de protección creada en la interfaz de usuario de AI Gateway, **Monitor only** registra los hallazgos sin bloquear, y **Block unsafe** bloquea los hallazgos de datos confidenciales.

Las barreras de protección no ocultan contenido. Una solicitud permitida no es una solicitud con contenido oculto. AI guard [ocultamiento de datos confidenciales][ai_guard-9] admite llamadas directas al SDK y la API HTTP. AI Gateway no aplica esas ocultaciones al contenido que reenvía.

#### Captura y evaluación de datos {#data-capture-and-evaluation}

[Captura de datos de AI Gateway][ai_guard-6] controla el contenido del prompt y la respuesta registrados en Agent Observability. **Metadata only** no deshabilita las barreras de protección: AI Gateway sigue enviando contenido compatible a AI guard para su evaluación. Elija la configuración de captura y la acción de la barrera de protección por separado.

### Verifique la barrera de protección {#verify-the-guardrail}

Utilice contenido sintético y una regla de enrutamiento aislada. Evite cambiar una barrera de protección de toda la organización para probar su aplicación.

1. Cree una política dedicada de AI guard. Agregue una [regla personalizada][ai_guard-7] que deniegue una palabra clave de prueba inofensiva como `gatewayguardtest` en el último mensaje evaluado.
2. Adjunte la política a la ruta de prueba con **Monitor only** seleccionado explícitamente.
3. Envíe una solicitud de Chat Completions almacenada en búfer a la ruta de prueba utilizando la credencial de la aplicación:

   ```shell
   curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/chat/completions" \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
     -d '{"
       "model": "router/<TEST_ROUTE_SLUG>",
       "stream": false,
       "messages": [{"role": "user", "content": "Reply with hello."}]
     }'
   ```

4. Confirm the request succeeds. In [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][ai_guard-8], follow the request into Agent Observability and check that prompt evaluation completed with an `ALLOW` decision.
5. Change the last message to `Reply briefly to gatewayguardtest.` and repeat the request. Confirm that the model request continues and prompt evaluation completes with `DENY`. A skipped or failed evaluation does not verify monitoring.
6. Change the guardrail action to **Block unsafe**, save, and repeat the keyword request. For this Chat Completions request, expect HTTP `422` and `guardrail_violation` in both the `X-Ai-Gateway-Error-Code` header and the response's `error.code`. Confirm a completed prompt denial in the matching span.
7. Repeat the harmless request and confirm it still succeeds. This distinguishes selective enforcement from a credential, model-access, or evaluator failure.
8. Remove the temporary rule. To return the target to its previous behavior, attach the policy again with the original action.

Match the route, caller, and timestamp when reviewing evaluation evidence. For streaming, Responses, and Anthropic traffic, verify prompt coverage separately; this procedure does not prove output evaluation for those request types.

### Troubleshooting 

| Symptom | Check |
|---|---|
| The policy is missing from the selector. | Confirm **AI Guard View**, check the `datadog-ai-gateway.` policy-name prefix, and refresh the policy list after saving in AI Guard. |
| Evaluation fails for an application's credential. | Confirm that both the principal and credential scope permit `ai_gateway_usage` and `ai_guard_evaluate`. |
| A request succeeds without an evaluation. | Check the requested route's effective guardrail, supported API and content, and whether the evaluation completed asynchronously. Without a guardrail, AI Guard does not evaluate the request. |
| A request returns `guardrail_violation`. | AI Guard denied evaluated content, or a sensitive-data finding triggered blocking. Inspect the evaluation decision. |
| A request returns `guardrail_unavailable`. | AI Gateway could not complete a required evaluation. Check permission, payload, supported content, and evaluator availability. This code does not mean that unsafe content was detected. |
| A monitoring request is refused. | Check for errors resolving the guardrail or policy. **Monitor only** allows findings from an evaluated policy; it does not bypass configuration errors or other AI Gateway controls. |

When a guardrail refuses an AI Gateway request, OpenAI-compatible requests return HTTP `422` and native Anthropic requests return HTTP `400`. Inspect `X-Ai-Gateway-Error-Code` to distinguish a policy violation from an unavailable evaluation.

## Configure data capture 

AI Gateway records supported inference requests in Agent Observability. Requests rejected before processing, such as authentication failures or malformed request bodies, might not appear there. The data capture mode controls whether a span includes prompt and response content.

There are two capture modes. **Metadata only** can optionally add *capture items*, which are the only extra detail it records. Each item is either *structure* (the shape of the conversation, such as which tools were called and the role of each message) or *counts* (numbers, such as how many tool calls happened or how large the tool results were). No item records conversation text.

| Mode | What is recorded |
|---|---|
| Metadata only (default) | Request and response metadata, such as the model, provider, status, latency, token usage, and cost. No prompt or response content. Optional capture items add structure and counts. |
| Full capture | Everything in Metadata only, plus prompt, response, reasoning, and tool content (tool arguments and results). All capture items apply. |

When a request has no capture setting, or AI Gateway can't read the configuration, the request uses Metadata only with no capture items.

In every mode, a span also records the request's tag values, the caller's email, and, for a failed provider call, the provider's error message.

### Capture items 

Capture items apply only under Metadata only. An item can require other items, because it already reveals what those items record. When you select an item in the UI, AI Gateway also selects what it requires, and clearing an item clears the items that depend on it. The API rejects a set that breaks a dependency.

| Item | Kind | What it adds to the span | Requires |
|---|---|---|---|
| Tool usage counts (`tool_usage`) | Counts | The `tool_call_count` and `tool_result_count` metrics. | None |
| Tool output size (`tool_output_size`) | Counts | The `tool_output_estimated_tokens` and `tool_output_avg_estimated_tokens` metrics, and `tool_output_tokens` on each tool span. | Tool usage counts |
| Tool names (`tool_names`) | Structure | Each tool call and result, with its tool name, ID, and type. No arguments or result text. | Tool usage counts |
| Conversation shape (`conversation_shape`) | Structure | Every message with its role, and no text. | Tool usage counts |
| Input size by role (`input_size_by_role`) | Counts | An `input_estimated_tokens_<ROLE>` metric for each role, such as `system`, `user`, `assistant`, and `tool`. | Tool output size |
| Available tools (`available_tools`) | Structure | The names of the tools the request offered. No descriptions or schemas. | None |
| Generation settings (`generation_settings`) | Counts and structure | Numeric and enumerated settings, such as temperature, max tokens, top p, reasoning effort, and the finish reason. | None |

The following never reach a span under Metadata only, whichever items you select:

- Message, system prompt, and reasoning text
- Tool arguments and tool result text
- Tool descriptions and schemas
- Message IDs, and role names that a caller defined
- Parameters that can carry text, such as stop sequences, response schemas, tool choice, and logit bias

AI Gateway keeps a tool name, ID, or type only if it looks like an identifier (up to 128 letters, digits, and `_.:/-`). It keeps an enumerated request setting only if it is a value a provider defines.

Token counts for these items are estimates at 4 bytes per token, not tokenizer counts, and they don't replace the provider's usage and cost metrics. Tool calls are counted in the response. Tool results are counted since the model's previous turn, so summing a trace counts each result once. If AI Gateway can't decode a request or response, it reports no counts for that side instead of zeros.

AI Gateway also writes the item metrics to span metadata as `capture.<METRIC>`, for example `@meta.metadata.capture.tool_call_count`. The span's `capture.mode` and `capture.metadata` fields record the mode and the items that applied.

### What appears in Agent Observability spans 

| Span detail | Metadata only | Metadata only with items | Full capture |
|---|---|---|---|
| Model, provider, status, latency | {{< X >}} | {{< X >}} | {{< X >}} |
| Uso de tokens y costos | {{< X >}} | {{< X >}} | {{< X >}} |
| Recuentos de llamadas y resultados de herramientas | | Tool usage counts | {{< X >}} |
| Tamaño de salida de la herramienta | | Tool output size | {{< X >}} |
| Nombres e ID de herramientas | | Tool names | {{< X >}} |
| Roles de mensaje sin texto | | Conversation shape | {{< X >}} |
| Tamaño de entrada por rol | | Input size by role | {{< X >}} |
| Nombres de herramientas disponibles | | Available tools | {{< X >}} |
| Configuración de generación | | Generation settings | {{< X >}} |
| Texto de prompt, respuesta y razonamiento | | | {{< X >}} |
| Argumentos y resultados de herramientas | | | {{< X >}} |

### Establezca el valor predeterminado de la organización y las anulaciones {#set-the-organization-default-and-overrides}

Establezca el modo predeterminado de la organización y los elementos en {{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Org defaults{{< /ui >}}. Para seleccionar elementos de Metadata only, seleccione {{< ui >}}Metadata only{{< /ui >}} y abra {{< ui >}}Customize{{< /ui >}}.

Para aplicar un modo diferente o elementos diferentes a las solicitudes seleccionadas, cree una anulación en {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Data capture{{< /ui >}}. Una anulación tiene un nombre, filtros de solicitud, un modo y, en Metadata only, sus propios elementos. Una anulación no hereda los elementos del valor predeterminado de la organización: una anulación configurada en Metadata only sin elementos no registra ningún elemento, incluso si el valor predeterminado de la organización selecciona algunos.

Una anulación puede coincidir con un usuario, equipo, modelo, proveedor o etiqueta personalizada. Cada filtro en una anulación debe coincidir, y cada filtro toma un valor. Para hacer coincidir alternativas, cree anulaciones separadas. Las etiquetas personalizadas coinciden con el valor exacto del encabezado `x-dd-tag-<KEY>`, incluyendo mayúsculas y minúsculas. Una clave de etiqueta debe comenzar con una letra minúscula y contener solo letras minúsculas, dígitos, guiones bajos, puntos, barras diagonales o guiones. AI Gateway ignora un encabezado con cualquier otra clave, por lo que una anulación en esa clave no coincide. Los filtros de modelo y proveedor coinciden con el destino real, incluidos los destinos alcanzados a través de reglas de enrutamiento y opciones de respaldo.

Una anulación de captura de equipo requiere el encabezado `x-ai-gateway-team: <TEAM_SLUG>` para seleccionar ese equipo. A diferencia de los presupuestos de equipo y los límites de frecuencia, una anulación de captura de equipo no coincide con una solicitud basada únicamente en la membresía del equipo.

#### Precedencia {#precedence}

1. Si ninguna anulación coincide, se aplican el modo y los elementos predeterminados de la organización.
2. Si alguna anulación coincidente es Metadata only, la solicitud utiliza Metadata only, incluso si el valor predeterminado de la organización u otra anulación coincidente es Full capture.
3. En Metadata only, un elemento se aplica solo si todas las anulaciones de Metadata only coincidentes lo seleccionan. Las anulaciones de Full capture no restringen los elementos.
4. Si todas las anulaciones coincidentes son de Full capture, la solicitud utiliza Full capture.

Habilitar Full capture o realizar un cambio que pueda ampliar Full capture a más tráfico requiere que confirme el cambio. Cambiar solo elementos de Metadata only nunca requiere confirmación.

#### Ejemplo {#example}

Una organización tiene como valor predeterminado Metadata only con {{< ui >}}Tool usage counts{{< /ui >}}. Un equipo de plataforma desea el contenido completo para su propia depuración, pero quiere que el tráfico de un cliente regulado permanezca redactado. Cree las siguientes anulaciones:

| Anulación | Filtros | Modo | Elementos |
|---|---|---|---|
| `platform-debug` | Equipo: `platform` | Full capture | Ninguno |
| `regulated` | Etiqueta personalizada: `customer=acme` | Metadata only | Tool usage counts, Tool output size |

| Solicitud | Modo y elementos |
|---|---|
| De otro equipo sin etiqueta | Metadata only, Tool usage counts (valor predeterminado de la organización) |
| Equipo `platform`, sin etiqueta | Full capture (`platform-debug`) |
| Equipo `platform`, etiqueta `customer=acme` | Metadata only, Tool usage counts y Tool output size. Ambas anulaciones coinciden y prevalece la anulación de Metadata only. Las anulaciones de Full capture no limitan los elementos. |
| Otro equipo, etiqueta `customer=acme` | Metadata only, Tool usage counts y Tool output size (`regulated`) |

Envíe el encabezado `x-ai-gateway-team: platform` para que coincida con el filtro de equipo y `x-dd-tag-customer: acme` para que coincida con la etiqueta.

Antes de enviar prompts o respuestas confidenciales, verifique el modo que se aplica a la solicitud:

1. Revise el valor predeterminado de la organización y cualquier anulación de captura coincidente.
2. Envíe una solicitud de prueba inofensiva con el mismo llamador, selección de equipo, etiquetas personalizadas y modelo o regla de enrutamiento que la carga de trabajo.
3. Abra el tramo de AI Gateway de la solicitud y revise los campos registrados.

### Restrinja quién puede ver el contenido capturado {#restrict-who-can-view-captured-content}

La captura de datos controla lo que registra AI Gateway. No controla quién puede leerlo: cualquier persona de su organización que pueda ver las trazas de Agent Observability puede abrir un tramo de AI Gateway y leer los prompts y respuestas que capturó.

Para mantener Full capture para una carga de trabajo y limitar quién puede leer sus tramos, coloque esos tramos en un [Restricted Dataset](/llm_observability/data_governance/access_control/) con Data Access Control. La captura sigue funcionando y los usuarios fuera de los equipos o roles que usted autorice no pueden ver los tramos.

Un Restricted Dataset selecciona tramos mediante una etiqueta. Elija la etiqueta que marca la carga de trabajo:

| Límite | Cómo lo establece la carga de trabajo | Notas |
|---|---|---|
| Nombre de la aplicación (`ml_app`) | Envíe `x-dd-tag-ml_app: <APPLICATION_NAME>` con cada solicitud. Consulte [Atribuir solicitudes a una aplicación](/ai_gateway/applications/#attribute-requests-to-an-application). | Recomendado. Sin el encabezado, los tramos de AI Gateway utilizan `datadog-ai-gateway`, o el nombre de la aplicación que realiza la llamada cuando esta propaga el contexto de trazas de Agent Observability. Un filtro `ml_app` también es el único que restringe las configuraciones del evaluador y los prompts administrados de la aplicación. |
| Otra etiqueta de tramo | Envíe `x-dd-tag-<KEY>: <VALUE>`, por ejemplo `x-dd-tag-data_scope: restricted`. | Restringe solo las trazas. Data Access Control utiliza una clave de etiqueta para cada tipo de telemetría, por lo que esto solo funciona si todos los datasets de Agent Observability de su organización utilizan esa clave. Si alguno ya utiliza `ml_app`, utilice el nombre de la aplicación en su lugar. |

Para configurar la restricción:

1. Elija la etiqueta y el valor, y envíe el encabezado desde cada solicitud en la carga de trabajo. Utilice letras minúsculas, dígitos, guiones y guiones bajos en el valor.
2. Cree el Restricted Dataset en [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Data Access Control{{< /ui >}}](https://app.datadoghq.com/organization-settings/data-access-controls). Seleccione Agent Observability como producto, ingrese la etiqueta y el valor, y otorgue acceso a los equipos o roles que necesiten leer los tramos. Para crear un Restricted Dataset, se requiere el rol Datadog Admin o el permiso `user_access_manage`. Si no tiene ninguno de los dos, envíe al administrador de su organización la etiqueta, su valor y los equipos o roles a los que se debe conceder acceso.
3. Envíe una solicitud de prueba y, a continuación, confirme con un usuario que no pertenezca a los equipos ni tenga los roles a los que se concedió acceso que el tramo no sea visible. Un Restricted Dataset cuyo filtro no coincide con ningún tramo no restringe nada y no muestra ninguna advertencia.

El acceso se concede a equipos y roles, no a usuarios individuales. Para limitar el acceso a un usuario, conceda acceso a un equipo que solo tenga a ese miembro y que no permita que nadie de la organización se una.

Tenga en cuenta lo siguiente:

- **Solo se restringen las solicitudes etiquetadas.** Una solicitud que omite el encabezado se registra bajo la aplicación predeterminada y permanece visible para todos los que pueden ver las trazas. Para evitar registrar contenido fuera del límite, mantenga el valor predeterminado de la organización en Metadata only y cree una anulación de Full capture para el mismo usuario, equipo o etiqueta personalizada que la carga de trabajo restringida.
- **Otros productos necesitan su propia restricción.** Si la aplicación que realiza la llamada también envía los mismos prompts y respuestas a las trazas de APM o a las métricas personalizadas, por ejemplo, a través de OpenTelemetry, cree Restricted Datasets con límites coincidentes para esos productos. Consulte [Data Access Control](/account_management/rbac/data_access/#agent-observability).
- **Los monitores leen todos los datos.** Un monitor evalúa los datos con acceso total, así que revise quién puede crear monitores con datos de Agent Observability.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[ai_guard-1]: /security/ai_guard/policies/
[ai_guard-2]: /ai_gateway/getting_started/#prerequisites
[ai_guard-3]: /security/ai_guard/setup/#permissions
[ai_guard-4]: https://app.datadoghq.com/llm/gateway/guardrails
[ai_guard-5]: /security/ai_guard/policies/#sensitive-data-scanning
[ai_guard-6]: /ai_gateway/security/#configure-data-capture
[ai_guard-7]: /security/ai_guard/policies/#custom-rules
[ai_guard-8]: https://app.datadoghq.com/llm/gateway
[ai_guard-9]: /security/ai_guard/sensitive_data_redaction/
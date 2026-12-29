---
description: Revise las solicitudes, tokens, gastos, errores y latencia de AI Gateway,
  luego inspeccione las solicitudes en Agent Observability.
further_reading:
- link: /ai_gateway/
  tag: Documentación
  text: AI Gateway
title: Observe la actividad de AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway está en versión preliminar.
{{< /callout >}}

<!-- vale Datadog.words_case_insensitive = NO -->

La página [{{< ui >}}Overview{{< /ui >}}][3] tiene dos pestañas para el rango de tiempo seleccionado:

- {{< ui >}}Cost{{< /ui >}}: costo total con cobertura de precios, límites de presupuesto alcanzados y llamadas a LLM, además del uso por costo, tokens o llamadas a LLM. Vea el uso por día, o desglosado por usuario, equipo o aplicación.
- {{< ui >}}Operations{{< /ui >}}: llamadas fallidas, cuentas de proveedor o modelos con fallas, categorías de error, latencia a lo largo del tiempo y por modelo, y métricas de caché de prompts del proveedor. {{< ui >}}Cache hit rate{{< /ui >}} es la cantidad de tokens de entrada leídos de la caché dividida por el total de tokens de entrada. {{< ui >}}Cache reuse{{< /ui >}} es la cantidad de lecturas de caché por escritura de caché.

La pestaña Overview cuenta las llamadas a LLM. Cada reintento o intento de respaldo es una llamada.

<!-- vale Datadog.words_case_insensitive = YES -->

Los gráficos desglosan las solicitudes y el costo por modelo o proveedor.

Para investigar una solicitud:

1. Seleccione un rango de tiempo que contenga la solicitud.
2. Utilice el desglose de modelo o proveedor para encontrar el tráfico afectado.
3. Haga clic en una barra o un error y seleccione {{< ui >}}View traces{{< /ui >}}, o haga clic en una fila en una clasificación. La página {{< ui >}}Traces{{< /ui >}} se abre con filtros ya establecidos para esa selección.
4. Para una solicitud fallida, revise su tipo de error y traza, y la tasa de error del proveedor, antes de cambiar una regla de enrutamiento o un proveedor.

Para conocer las métricas y etiquetas disponibles, consulte [Métricas de AI Gateway][16].

## Atribuya y correlacione solicitudes {#attribute-and-correlate-requests}

Atribuya el tráfico de AI Gateway a la aplicación que lo envió, añada dimensiones para el análisis de costos y políticas, y conecte las solicitudes con las trazas de Agent existentes. Las etiquetas de aplicación, la identidad del emisor, la selección de equipo, las sesiones y los tramos principales de las trazas tienen propósitos diferentes.

### Antes de comenzar {#before-you-begin}

- Complete la [configuración de AI Gateway][correlation-1] y confirme que su emisor puede enviar una solicitud.
- Revise la [captura de datos][correlation-2]. La atribución y las métricas operativas siguen siendo útiles cuando no se registra el contenido del prompt ni de la respuesta.
- Si desea que un tramo de AI Gateway esté anidado bajo un tramo de Agent existente, instrumente al emisor con [Agent Observability][correlation-3] y propague su contexto.

### Elija los encabezados de atribución {#choose-attribution-headers}

| Encabezado | Propósito |
|---|---|
| `x-dd-tag-ml_app` | Establezca el nombre de la aplicación en Agent Observability. |
| `x-dd-tag-<KEY>` | Añada una dimensión personalizada, como `project` o `workflow`, para filtrar y hacer coincidir los alcances de las políticas. |
| `x-ai-gateway-team` | Seleccione un equipo al que pertenezca el emisor autenticado para la contabilidad y las políticas con alcance de equipo. |
| `x-session-id` | Asocie las solicitudes relacionadas con una sesión. |
| Encabezados de traza distribuida | Continúe el contexto de traza del emisor, incluido el contexto del tramo principal de Agent Observability cuando esté disponible. |

La credencial autenticada de Datadog determina la identidad del emisor. Establecer una etiqueta no suplanta a un usuario ni otorga acceso al modelo. La selección de equipo tampoco otorga acceso al modelo.

Utilice valores estables y no confidenciales para las etiquetas y sesiones. Evite prompts, direcciones de correo electrónico, credenciales y otros datos confidenciales en estos encabezados.

### Atribuya las solicitudes a una aplicación {#attribute-requests-to-an-application}

Establezca `x-dd-tag-ml_app` en las solicitudes de la misma aplicación. Sin un nombre de aplicación explícito o un contexto de aplicación propagado, las trazas de AI Gateway aparecen bajo `datadog-ai-gateway`.

La siguiente solicitud también agrega una etiqueta `project` personalizada. Cargue su token de Datadog desde su administrador de secretos en `DD_AI_GATEWAY_TOKEN`:

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/responses" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -H "x-dd-tag-ml_app: support-assistant" \
  -H "x-dd-tag-project: gateway-verification" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "input": "Reply with one word: ready."
  }'
```

Utilice el nombre de servidor de AI Gateway para su [sitio de Datadog][correlation-4] y un modelo o una regla de enrutamiento que el emisor pueda usar.

No utilice `x-dd-tag-model` ni `x-dd-tag-provider` para describir un destino solicitado. AI Gateway reserva estas dimensiones y registra el modelo y el proveedor realmente utilizados.

Las claves personalizadas deben comenzar con una letra minúscula, seguida de letras minúsculas, dígitos, guiones bajos, puntos, barras diagonales o guiones (`^[a-z][a-z0-9_./-]*$`). Para las claves de encabezado, evite las barras diagonales porque los nombres de encabezado HTTP no las permiten. No se define un límite de longitud separado para las claves de etiqueta; los límites de tamaño de encabezado HTTP siguen aplicándose. Las claves en el espacio de nombres reservado `_dd.*` se ignoran.

### Seleccione un equipo {#select-a-team}

Agregue el siguiente encabezado con el slug de un equipo al que pertenezca el emisor:

```text
x-ai-gateway-team: <TEAM_SLUG>
```

La selección afecta qué presupuestos de equipo y límites de tasa se aplican, así como la captura de datos. Las políticas personales y de toda la organización aún pueden aplicarse.

Sin este encabezado, una solicitud puede coincidir con los presupuestos y límites de tasa de cada equipo al que pertenece directamente quien realiza la llamada. Su costo total cuenta contra el presupuesto de cada equipo coincidente. Una anulación de captura de datos de equipo requiere una selección explícita con el encabezado. Consulte los [errores de selección de equipo][correlation-5] si el slug no es válido o quien realiza la llamada no es miembro.

### Propague el contexto de traza {#propagate-trace-context}

Configure la instrumentación de Datadog de quien realiza la llamada para inyectar el contexto activo en la solicitud saliente de AI Gateway. Quien realiza la llamada debe tener un tramo de Agent Observability activo, como un tramo de agente o de flujo de trabajo, cuando llama a AI Gateway. Para los pasos de configuración, consulte [Trazado distribuido][correlation-8]. Conserve todos los encabezados que el propagador produzca a través de proxies y clientes HTTP.

AI Gateway acepta la propagación de trazas de Datadog y W3C Trace Context. Para anidar un tramo de AI Gateway bajo un tramo de Agent Observability, el contexto propagado debe incluir tanto el ID de traza de Agent Observability como el ID de tramo principal. Un nombre de aplicación o un ID de traza de APM por sí solos no establecen un tramo principal de Agent Observability. Sin ese contexto, cada solicitud de AI Gateway inicia su propia traza. Para agrupar las solicitudes de una ejecución, asígnelas a una sesión.

Una solicitud que puede llamar a más de un modelo, como una regla de Smart Routing o una regla con opciones de respaldo, produce una traza con un tramo de flujo de trabajo. La decisión de enrutamiento, la llamada al modelo enrutado y cualquier intento de respaldo aparecen como hijos de ese tramo.

Si su integración ya tiene una traza y un tramo principal de Agent Observability pero no utiliza la propagación de trazas distribuidas, envíe ambos ID como encabezados de solicitud:

```text
x-dd-tag-llmobs_trace_id: <EXISTING_LLMOBS_TRACE_ID>
x-dd-tag-llmobs_parent_id: <EXISTING_LLMOBS_PARENT_SPAN_ID>
```

Utilice ID de un tramo existente en la misma organización de Datadog. No genere IDs no relacionados para cada llamada HTTP. AI Gateway ignora un par incompleto o mal formado. Cuando también está presente un contexto válido del tramo principal de Agent Observability propagado de forma distribuida, ese contexto tiene prioridad sobre estas dos etiquetas.

Un `x-dd-tag-ml_app` explícito anula un nombre de aplicación transportado en el contexto propagado. Utilice un nombre de aplicación consistente cuando desee ver juntos los tramos del emisor y los de AI Gateway.

### Asocie una sesión {#associate-a-session}

Envíe el mismo valor de `x-session-id` para las solicitudes en una conversación o ejecución de agente. Utilice un valor distinto para sesiones independientes:

```text
x-session-id: gateway-verification-session
```

Envíe un valor de `x-session-id`. Utilice UTF-8 válido sin caracteres de control y manténgalo dentro de 256 bytes. Los valores no válidos pueden impedir la asociación de la sesión.

Una sesión agrupa la actividad relacionada en Agent Observability. En una regla de enrutamiento, también mantiene la conversación en un solo destino. Consulte [Sesiones](/ai_gateway/routing/#sessions). Una sesión no establece un tramo principal de traza ni otorga acceso.

### Siga una solicitud conocida {#follow-a-known-request}

Utilice la descripción general para revisar el volumen de solicitudes, el uso de tokens, el costo, los errores y la latencia. Para localizar una solicitud específica:

1. Envíe una solicitud inofensiva con un nombre de aplicación y un valor de una etiqueta personalizada reservado para la verificación.
2. Abra [trazas de Agent Observability][correlation-traces].
3. Seleccione el rango de tiempo que contiene su solicitud.
4. Filtre por su aplicación y etiqueta personalizada.
5. Confirme el solicitante y el destino que atendió la solicitud.
6. Si proporcionó un contexto principal, abra la traza para confirmar que la actividad de AI Gateway aparece bajo el elemento principal previsto.
7. Si proporcionó una sesión, confirme que la solicitud esté asociada con ella.
8. Compruebe que el contenido registrado coincida con la configuración efectiva de captura de datos. Una solicitud que solo contiene metadatos debe seguir teniendo información operativa, sin el texto del prompt ni de la respuesta.

Una regla de enrutamiento puede producir varios intentos de proveedor a través de reintentos o alternativas. Inspeccione el intento que proporcionó la respuesta al comparar el alias solicitado con el proveedor y el modelo reales. Para definiciones agregadas, consulte [Métricas de AI Gateway][correlation-7].

### Solucionar problemas de atribución {#troubleshoot-attribution}

| Síntoma | Verificación |
|---|---|
| La solicitud aparece bajo la aplicación predeterminada | Verifique que el encabezado de la aplicación llegue a AI Gateway y que esté viendo el rango de tiempo correcto. |
| El solicitante no es el usuario esperado | Verifique qué credencial de Datadog envía realmente la aplicación. Las etiquetas del solicitante no cambian la autenticación. |
| La contabilidad del equipo es inesperada | Revise el equipo seleccionado, las membresías directas y todos los presupuestos o límites de tasa que correspondan. |
| La actividad de AI Gateway aparece en una traza separada | Confirme que existe el elemento principal activo de Agent Observability y que el ID de traza, el ID de tramo principal y el contexto distribuido completo llegan a AI Gateway. |
| Falta la etiqueta | Verifique la clave y el valor, evite las dimensiones reservadas y confirme que su cliente envía el encabezado. |
| Falta el texto del prompt o de la respuesta | Verifique la política de captura efectiva antes de considerar que la falta de contenido es un problema de atribución. |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: https://app.datadoghq.com/llm/gateway
[16]: /es/llm_observability/investigate/metrics/#gateway-metrics

[correlation-1]: /ai_gateway/getting_started/
[correlation-2]: /ai_gateway/security/#configure-data-capture
[correlation-3]: /llm_observability/instrument/
[correlation-4]: /getting_started/site/
[correlation-5]: /ai_gateway/troubleshooting/#error-codes
[correlation-traces]: https://app.datadoghq.com/llm/traces
[correlation-7]: /llm_observability/investigate/metrics/#gateway-metrics
[correlation-8]: /llm_observability/instrument/sdk/#distributed-tracing
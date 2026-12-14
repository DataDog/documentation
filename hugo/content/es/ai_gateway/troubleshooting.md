---
description: Diagnostique errores de autenticación, límites de gasto y de tasa, modelos
  no disponibles, trazas faltantes y errores de Gateway.
further_reading:
- link: /ai_gateway/
  tag: Documentación
  text: AI Gateway
title: Solucione problemas de AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway está en versión preliminar.
{{< /callout >}}

## Respuestas 401 o 403 {#401-or-403-responses}

- Confirme que la credencial sea válida para la misma organización y sitio de Datadog que la URL base.
- Confirme que el usuario o la cuenta de servicio y el contexto de la credencial permitan `ai_gateway_usage`.
- Confirme que una política de acceso o la política predeterminada permitan que ese usuario o cuenta de servicio utilice el modelo o la regla de enrutamiento solicitados.
- Envíe un token de acceso personal o un token de acceso de servicio en el encabezado `Authorization: Bearer`. Escriba el esquema exactamente como `Bearer`, y no envíe el token en el encabezado `x-api-key`.
- Para un Agent de codificación que haya iniciado sesión con una [suscripción](/ai_gateway/providers/#use-subscription-providers), envíe un token de acceso personal, no una clave de aplicación, en el encabezado `dd-application-key`.
- Una respuesta `401` o `403` también puede provenir del proveedor del modelo, por ejemplo, cuando se revoca una clave del proveedor. Esa respuesta tiene el cuerpo del proveedor y ningún encabezado `X-Ai-Gateway-Error-Code`. Revise la cuenta de integración del proveedor.

## Respuestas 402 {#402-responses}

Los presupuestos en modo Block bloquearon todos los destinos para la solicitud. Revise los filtros, el gasto registrado y el período del presupuesto en la página [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Budgets{{< /ui >}}][9]. AI Gateway recurre a otra opción cuando un presupuesto bloquea un destino y queda otro destino disponible.

## Respuestas 429 {#429-responses}

- Si la respuesta incluye `X-Ai-Gateway-Error-Code: gateway_rate_limit`, un [límite de tasa](/ai_gateway/spend_controls/#set-rate-limits) de AI Gateway en modo Enforce rechazó la solicitud. Utilice el encabezado `X-Ai-Gateway-Ratelimit-Id` para encontrar la regla en la página [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Rate limits{{< /ui >}}][15]. Vuelva a intentarlo una vez transcurrido el período indicado en `Retry-After`.
- Si la respuesta incluye `X-Ai-Gateway-Error-Code: gateway_concurrency_limit`, su organización tiene demasiadas solicitudes de AI Gateway en curso al mismo tiempo. Vuelva a intentarlo una vez transcurrido el tiempo indicado en `Retry-After`.
- Si la respuesta no incluye `X-Ai-Gateway-Error-Code`, el proveedor del modelo devolvió el `429`. Verifique los límites de tasa del proveedor para su cuenta, o agregue un [destino de respaldo](/ai_gateway/routing/#fallback-behavior) en otro proveedor.

## Modelo no disponible {#model-unavailable}

- Verifique el valor exacto de `<PROVIDER_SLUG>/<MODEL_ID>` o `router/<RULE_SLUG>`.
- Confirme que el modelo se haya detectado o agregado manualmente en el proveedor y que sea compatible con la operación que invocó.
- Confirme que una política de acceso o la política predeterminada permitan el acceso a ese proveedor y modelo.

Es posible que un modelo disponible en el proveedor ascendente no esté habilitado en su proveedor de AI Gateway.

## Solicitud no visible en Agent Observability {#request-not-visible-in-agent-observability}

Confirme el intervalo de tiempo y la organización, y que la solicitud haya llegado a AI Gateway. Verifique el estado HTTP y el cuerpo de la respuesta. AI Gateway no escribe un tramo para una solicitud que rechaza antes de seleccionar un destino: errores de autenticación, solicitudes con formato incorrecto, un modelo desconocido (`model_not_found`), un encabezado `x-ai-gateway-team` rechazado y una regla de enrutamiento que el emisor no puede usar. Un tramo puede tardar hasta un minuto en aparecer. Los tramos incluyen el contenido del prompt y la respuesta solo cuando la captura completa se aplica a la solicitud.

## Códigos de error {#error-codes}

Los errores que genera AI Gateway incluyen el encabezado de respuesta `X-Ai-Gateway-Error-Code`. Para OpenAI y Anthropic, el mismo código se encuentra en el campo `error.code` del cuerpo de la respuesta. Para Gemini, lea el código del encabezado. El `error.code` de Gemini es el estado HTTP numérico.

Dos casos no incluyen encabezado de código de error. Los errores de autenticación devuelven HTTP `401` con el cuerpo `{"errors": ["Unauthorized"]}`. En una solicitud transmitida, un error que ocurre después de que AI Gateway ha iniciado la respuesta llega como un evento de error en la transmisión.

Una respuesta `4xx` o `5xx` del proveedor mantiene su estado original y no incluye `X-Ai-Gateway-Error-Code`. En una solicitud traducida, AI Gateway devuelve el cuerpo del error en el formato de la API a la que llamó. De lo contrario, el cuerpo es el del propio proveedor. Esas respuestas no se enumeran a continuación.

La siguiente lista muestra el estado HTTP que AI Gateway devuelve con cada valor `X-Ai-Gateway-Error-Code` y lo que significa el código. Cuando una entrada enumera tres estados HTTP, se aplican a OpenAI, Anthropic y Gemini, en ese orden.

`invalid_gateway_team`
: HTTP `400`. `x-ai-gateway-team` está vacío, repetido o no es un slug de equipo de Datadog válido.

`gateway_team_forbidden`
: HTTP `403`. El solicitante no es miembro del equipo de Datadog seleccionado.

`gateway_team_user_required`
: HTTP `403`. La selección de equipo requiere una identidad de usuario de Datadog. Un token de acceso de servicio sin contexto de usuario no puede seleccionar un equipo.

`gateway_team_unavailable`
: HTTP `503`. No se pudo verificar la membresía del equipo de Datadog. Vuelva a intentar la solicitud.

`gateway_rate_limit`
: HTTP `429`. Se excedió un [límite de tasa](/ai_gateway/spend_controls/#set-rate-limits) del gateway. La respuesta también establece `Retry-After`, `X-Ai-Gateway-Ratelimit-Id` y `X-Ai-Gateway-Ratelimit-{Limit,Remaining,Reset}-<METRIC>`. Para los rechazos correspondientes a ventanas más largas, `X-Ai-Gateway-Ratelimit-Window` identifica la ventana. Una respuesta `429` del proveedor no incluye `X-Ai-Gateway-Error-Code`.

`gateway_concurrency_limit`
: HTTP `429`. Su organización tiene demasiadas solicitudes de AI Gateway en curso al mismo tiempo. La respuesta establece `Retry-After`. Vuelva a intentarlo cuando finalice una solicitud.

`rate_limit_pricing_unavailable`
: HTTP `400`. Se aplica un límite de gasto por unidad de tiempo coincidente en modo Enforce, pero AI Gateway no tiene precio para el modelo de destino. OpenAI, Anthropic y Gemini devuelven HTTP `400`; Gemini utiliza el estado canónico `FAILED_PRECONDITION`. Establezca un precio utilizable para un modelo facturado por token en [{{< ui >}}Model Catalog{{< /ui >}}][11]. También puede elegir un modelo con precio o cambiar el límite de tasa al modo Alert.

`budget_exceeded`
: HTTP `402`. Se agotó un presupuesto de AI Gateway coincidente para el período actual. OpenAI, Anthropic y Gemini devuelven HTTP `402`. En Gemini, el estado canónico es `FAILED_PRECONDITION`. No vuelva a intentar automáticamente. Aumente el presupuesto o espere a que se restablezca la ventana.

`budget_pricing_unavailable`
: HTTP `400`. Se aplica un presupuesto coincidente en modo Block, pero AI Gateway no tiene un precio para el modelo de destino, por lo que no puede contabilizar el costo de la solicitud. Establezca un precio personalizado para el modelo en [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Models{{< /ui >}} > {{< ui >}}Model catalog{{< /ui >}}][11], o cambie el presupuesto al modo Alert-only.

`model_not_found`
: HTTP `400`. El identificador del modelo, enrutador o proveedor de la solicitud no corresponde a ningún destino conocido. Verifique si hay un modelo desconocido, un slug de proveedor o una regla de enrutamiento, o un identificador vacío o con formato incorrecto. El `message` indica si al modelo le falta el prefijo `<PROVIDER_SLUG>/` o `router/`. De lo contrario, no indica qué identificador falló. Este código también se devuelve cuando un slug de proveedor del prefijo del modelo o del encabezado `x-ai-gateway-provider` no está configurado. Los clientes que ya manejan el código `model_not_found` de OpenAI siguen funcionando.

`bad_request`
: HTTP `400`. Una solicitud mal formada que AI Gateway rechazó antes del envío, como un cuerpo JSON no válido, un filtro de categoría no válido o una acción desconocida. Use `message` para ver cuál.

`request_too_large`
: HTTP `413`. El cuerpo de la solicitud excede el límite de 64 MiB.

`unsupported_operation`
: HTTP `400`. Ningún destino elegible admite la operación solicitada, por ejemplo, un campo de Responses que ningún traductor puede asignar.

`websocket_not_supported`
: HTTP `426`. Se rechazó una solicitud `GET /responses`, como una conexión WebSocket de Codex. AI Gateway ofrece OpenAI Responses solo a través de `POST /responses`. Las respuestas pueden almacenarse en búfer o transmitirse con `stream: true`. En Codex, configure `supports_websockets=false` para el proveedor de AI Gateway.

`session_destination_unavailable`
: HTTP `409`. La sesión de la solicitud está anclada a un destino que ya no puede servirla, por ejemplo, porque el destino se eliminó de la regla de enrutamiento. La respuesta establece `X-Should-Retry: false`. Inicie una nueva conversación con un nuevo ID de sesión. Consulte [Destino de sesión no disponible](/ai_gateway/routing/#session-destination-unavailable).

`no_eligible_target`
: HTTP `400`. Todos los destinos fueron rechazados por diferentes motivos. Por ejemplo, uno excede el presupuesto y otro tiene límite de tasa, no tiene precio o no está permitido. Verifique los presupuestos, los límites de tasa, los precios y el acceso para cada destino de la regla de enrutamiento.

`no_permitted_target`
: HTTP `403`. Todos los destinos elegibles fueron denegados por una política de acceso. El componente que realiza la llamada no puede acceder a ninguno de ellos sin un cambio de política. No vuelva a intentarlo.

`zdr_no_eligible_target`
: HTTP `400`. Su organización requiere retención de datos cero y ninguno de los destinos elegibles de la solicitud califica para ello. Este es un problema de configuración. No vuelva a intentarlo. Este código se aplica únicamente a organizaciones con la retención de datos cero habilitada.

`zdr_requirement_unavailable`
: HTTP `503` (OpenAI) / `504` (Anthropic) / `503` (Gemini). No se pudo leer el requisito de retención de datos cero. Esto es transitorio. Vuelva a intentar la solicitud. Este código se aplica únicamente a organizaciones con la retención de datos cero habilitada.

`guardrail_violation`
: HTTP `422` (OpenAI) / `400` (Anthropic). Un guardrail en modo Block unsafe rechazó la solicitud o su respuesta. Consulte [Aplicar guardrails](/ai_gateway/security/#apply-guardrails).

`guardrail_unavailable`
: HTTP `422` (OpenAI) / `400` (Anthropic). AI guard no pudo evaluar una solicitud que cubre un guardrail en modo Block unsafe. Consulte [Aplicar guardrails](/ai_gateway/security/#apply-guardrails).

`config_error`
: HTTP `500`. Una regla de enrutamiento está mal configurada: un ciclo de resolución, un límite de expansión o una regla no válida. Comuníquese con el [soporte de Datadog][14].

`upstream_timeout`
: HTTP `504` (OpenAI, Anthropic y Gemini). Se intentó con todos los destinos ascendentes elegibles y el último intento no respondió a tiempo.

`upstream_unreachable`
: HTTP `500` / `500` / `503`. La conexión con el proveedor falló (fue rechazada, se restableció, o hubo un error de DNS o TLS) o se interrumpió a mitad de la respuesta.

`provider_credentials_error`
: HTTP `500` / `500` / `503`. AI Gateway no pudo cargar o aplicar las credenciales del proveedor configuradas para su organización. Este no es el token de acceso personal ni el token de acceso de servicio de Datadog. Revise la cuenta de integración del proveedor.

`upstream_error`
: HTTP `500` / `500` / `503`. Cualquier otra falla ascendente antes de una respuesta del proveedor. También se utiliza cuando todos los destinos fallaron sin un código más específico.

`internal_error`
: HTTP `500`. Un error interno no clasificado. Comuníquese con el [soporte de Datadog][14] e incluya los encabezados de respuesta, la marca de tiempo y el identificador del modelo. No envíe el encabezado `Authorization`.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[9]: https://app.datadoghq.com/llm/gateway/budgets
[11]: https://app.datadoghq.com/llm/gateway/model-catalog
[14]: https://www.datadoghq.com/support/
[15]: https://app.datadoghq.com/llm/gateway/rate-limits
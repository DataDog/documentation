---
description: Configure presupuestos y límites de frecuencia de solicitudes, revise
  el tráfico coincidente y monitoree el gasto y el uso.
further_reading:
- link: /ai_gateway/
  tag: Documentación
  text: AI Gateway
title: Controle el gasto y el uso de AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway está en versión preliminar.
{{< /callout >}}

Antes de comenzar, revise los [requisitos previos de AI Gateway](/ai_gateway/getting_started/#prerequisites).

## Establecer presupuestos {#set-budgets}

Un presupuesto rastrea el gasto del tráfico coincidente de AI Gateway durante un día, una semana o un mes según el calendario UTC. Puede bloquear solicitudes cuando se alcanza el límite.

1. Vaya a [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Budgets{{< /ui >}}][9] y haga clic en {{< ui >}}New budget{{< /ui >}}.
2. Elija el tráfico que desea hacer coincidir. Seleccione {{< ui >}}Everything{{< /ui >}} para realizar un seguimiento de todo el gasto de AI Gateway, o haga coincidir un usuario, equipo, modelo, proveedor o etiqueta personalizada. Envíe una etiqueta personalizada en un encabezado de solicitud `x-dd-tag-<KEY>: <VALUE>`, por ejemplo `x-dd-tag-ai_agent: claudecode`. Una solicitud coincide con el presupuesto cuando incluye todos los filtros que seleccionó. El formulario estima las coincidencias históricas y enlaza a los spans coincidentes en Agent Observability.
3. Ingrese un límite de gasto y seleccione una ventana de {{< ui >}}Daily{{< /ui >}}, {{< ui >}}Weekly{{< /ui >}} o {{< ui >}}Monthly{{< /ui >}}. La ventana sigue el calendario UTC.
4. Revise {{< ui >}}Track existing usage for current period{{< /ui >}}, que se selecciona de forma predeterminada cuando está disponible para la configuración del presupuesto. Incluye el uso coincidente y con precio ya registrado en Agent Observability durante la ventana actual, incluido el uso anterior a la creación del presupuesto. Después de guardar el presupuesto, verifique su gasto inicial. Las solicitudes aún en curso o el uso aún no registrado podrían estar ausentes de ese monto inicial. Desmarque la opción para contar solo el gasto posterior a la creación del presupuesto.
5. Elija un modo de aplicación y un umbral de advertencia, luego guarde el presupuesto.

| Modo de aplicación | Comportamiento |
|---|---|
| Block | Las solicitudes coincidentes se rechazan con HTTP `402` hasta que se restablezca la ventana. |
| Alert-only | Las solicitudes continúan. El monitor `AI Gateway budget: <BUDGET_NAME>` alerta en el umbral de advertencia y en el límite. |

Cuando un presupuesto se limita a un [equipo de Datadog][13], se aplica a las solicitudes de los miembros de ese equipo. El equipo no debe permitir la membresía abierta: la API rechaza un equipo de membresía abierta y un selector por equipo no coincide con uno. Para seleccionar un equipo, envíe `x-ai-gateway-team: <TEAM_SLUG>` con el slug de un equipo al que pertenezca el autor de la llamada. El encabezado determina qué presupuestos de equipo se aplican; también se aplican los presupuestos personales y de toda la organización que coincidan. Una solicitud sin el encabezado coincide con los presupuestos de cada equipo al que pertenece directamente el autor de la llamada, y su costo total se contabiliza en cada uno de ellos. La selección de equipo no otorga acceso al modelo. Consulte [Códigos de error](/ai_gateway/troubleshooting/#error-codes) para selecciones de equipo no válidas o no autorizadas.

Datadog crea un [monitor][10] llamado `AI Gateway budget: <BUDGET_NAME>` para cada presupuesto y notifica al creador del presupuesto en el umbral de advertencia y cuando se alcanza el límite. En la página de detalles del presupuesto, haga clic en el icono del monitor junto a {{< ui >}}Warning threshold{{< /ui >}} para cambiar los destinatarios y el mensaje.

La lista de presupuestos muestra los presupuestos activos, el gasto rastreado, los presupuestos en riesgo y el gasto **Untracked** que no coincide con un presupuesto. Un presupuesto creado en la interfaz de usuario incluye el uso coincidente anterior del período actual cuando se selecciona {{< ui >}}Track existing usage for current period{{< /ui >}}, que es el valor predeterminado. Un presupuesto creado a través de la API solo contabiliza el gasto posterior a su creación, a menos que configure `track_existing`. Utilice los filtros Team, User, Model, Provider y Tag para revisar la cobertura.

### Requisitos previos del presupuesto {#budget-prerequisites}

- [Acceso a AI Gateway y un proveedor configurado][budgets-2].
- El permiso `ai_gateway_config_read` para inspeccionar presupuestos y `ai_gateway_config_write` para cambiarlos.
- [Credenciales de Datadog API][budgets-3] para los ejemplos de la API. El principal y el contexto de la clave de aplicación deben permitir los permisos requeridos.
- Un modelo con un precio utilizable. La aplicación del presupuesto requiere que AI Gateway calcule el costo de la solicitud. Consulte el precio en el [Model Catalog][budgets-4].

### Elija una asignación compartida o por valor {#choose-a-shared-or-per-value-allowance}

El selector de un presupuesto define tanto el tráfico al que se aplica como la forma en que agrupa los gastos. La [API de AI Gateway][budgets-5] admite las siguientes dimensiones de selector:

| Dimensión | Coincide con |
|---|---|
| `user_id` | El ID del usuario autenticado. |
| `team_id` | Un ID de equipo de Datadog coincidente. La selección de equipo sigue las [reglas del encabezado de equipo de AI Gateway][budgets-1]. |
| `model` | El modelo de destino resuelto, incluido un destino seleccionado mediante enrutamiento o respaldo. |
| `provider` | El proveedor de destino resuelto. |
| `tag:<KEY>` | Una etiqueta de solicitud personalizada, como `tag:project` para el encabezado `x-dd-tag-project`. |

Cada entrada del selector debe coincidir. Dentro de una entrada, `values` acepta cualquiera de los valores enumerados. Con `per_value: true`, omita `values` para aceptar cualquier valor presente de esa dimensión. Se ignora una entrada que no tiene ni `values` ni `per_value: true`, y un selector sin entradas restantes coincide con todo el tráfico.

Establezca `per_value` para controlar cómo se comparte la asignación:

| Configuración | Resultado para un presupuesto mensual de $100 |
|---|---|
| Todas las entradas usan `per_value: false` | Todo el tráfico coincidente comparte $100. |
| `user_id` usa `per_value: true` | Cada usuario coincidente tiene $100. |
| `user_id` y `tag:project` usan `per_value: true` | Cada combinación distinta de usuario y proyecto tiene $100. |
| `tag:project` filtra por `search`, y `user_id` usa `per_value: true` | Cada usuario tiene $100 para el tráfico etiquetado como `project:search`. |

Una asignación separada es una **instancia** del presupuesto. La capacidad base de un presupuesto por valor es la asignación para cada instancia, no un límite de gasto total para el presupuesto. Agregue un presupuesto compartido separado si también necesita un límite general.

Una solicitud a la que le falta una dimensión por valor no coincide con ese presupuesto. Por ejemplo, un presupuesto dividido por `tag:project` no cubre las solicitudes sin `x-dd-tag-project`. Revise el gasto no rastreado y agregue un presupuesto compartido para cubrirlo cuando sea necesario.

#### Crear asignaciones mensuales independientes {#create-independent-monthly-allowances}

Los montos de la API usan microcentavos: **$1 = 100 000 000 microcentavos**. Reemplace las credenciales antes de ejecutar el ejemplo. El selector de sitio actualiza el servidor de la API. La siguiente solicitud crea una asignación mensual de $100 para cada usuario que envíe solicitudes etiquetadas como `project:search`:

```shell
curl -X POST "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/budgets" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  -d '{
    "data": {
      "type": "budgets",
      "attributes": {
        "name": "Monthly search allowance per user",
        "selector": [
          {"dim": "tag:project", "values": ["search"], "per_value": false},
          {"dim": "user_id", "per_value": true}
        ],
        "capacity_microcents": 10000000000,
        "window_policy": "MONTHLY",
        "warning_threshold": 0.9,
        "enforcement": "NOTIFY"
      }
    }
  }'
```

Use `DAILY`, `WEEKLY` o `MONTHLY` para `window_policy`. `NOTIFY` (Alert-only en la UI) mantiene el flujo de solicitudes cuando se agota una asignación. `BLOCK` (Block en la UI) rechaza las nuevas solicitudes coincidentes con HTTP `402`. Comience con `NOTIFY` y revise la cobertura antes de cambiar a `BLOCK`.

En el cuerpo de la solicitud:

- `enforcement` es obligatorio y no tiene un valor predeterminado.
- `warning_threshold` es una fracción mayor que `0` y como máximo `1`. El valor predeterminado es `0.9` (90 %).
- `per_value` y `track_existing` se establecen de forma predeterminada en `false` cuando se omiten.

Para incluir el uso coincidente anterior del mismo período contable, establezca `track_existing: true`. Esto incluye el uso con precio asignado registrado en Agent Observability, con un monto inicial distinto para cada instancia. Verifique el gasto resultante después de la creación. Las solicitudes en curso o el uso aún no registrado pueden estar ausentes. El uso financiado por suscripción está excluido.

El uso histórico no se puede importar para selectores que dependen de etiquetas eliminadas o reemplazadas en tramos registrados, como `tag:env` o `tag:ml_app`. Esto también se aplica a las claves de etiqueta personalizadas que comienzan con `gateway.`. Use etiquetas personalizadas específicas de la aplicación, como `project`, para la contabilidad histórica.

La API también rechaza valores de filtro vacíos y listas por valor con valores que los tramos registrados no pueden distinguir, como `Prod` y `prod`. Los selectores de equipo requieren datos contables históricos completos del equipo. Si la validación no puede confirmar estos requisitos, la API devuelve HTTP `400` para `track_existing` antes de guardar la creación o actualización. Esta verificación se aplica a los presupuestos basados en selectores. En otros casos, una importación fallida aún devuelve éxito y el presupuesto comienza en cero, así que verifique el gasto inicial.

### Inspeccione las instancias de presupuesto {#inspect-budget-instances}

Guarde el ID de presupuesto devuelto en la creación. Enumere sus instancias:

```shell
curl "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/budgets/<BUDGET_ID>/instances" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>"
```

Para cada instancia, revise `split_dims`, `spend_microcents` y `effective_capacity_microcents`. Copie `instance_key` de esta respuesta al ajustar una instancia; no lo construya a partir de valores de dimensión.

Use `GET /api/v2/budgets/<BUDGET_ID>/instances/summary` para el gasto agregado y los conteos de instancias que se acercan o exceden su asignación. Use el parámetro de consulta `window` para inspeccionar una ventana de contabilidad anterior. Consulte la [referencia de la API][budgets-5] para filtros y paginación.

### Ajuste un presupuesto activo {#adjust-an-active-budget}

Elija si un cambio debe afectar la asignación base para períodos futuros o solo el período activo.

| Objetivo | Operación de API | Efecto |
|---|---|---|
| Cambiar la asignación base | `PATCH /api/v2/budgets/<BUDGET_ID>` con `capacity_microcents` | Cambia la capacidad para períodos futuros. |
| Dar capacidad temporal a una instancia | `POST /api/v2/budgets/<BUDGET_ID>/instances/capacity` con `instance_key`, `capacity_microcents` y, opcionalmente, `reason` | Cambia solo la asignación del período activo de esa instancia. |
| Cambiar todas las instancias existentes para este período | `PATCH /api/v2/budgets/<BUDGET_ID>/current-period` con `capacity_microcents` y, opcionalmente, `reason` | Anula el período activo. Para un presupuesto por valor, afecta solo a las instancias existentes. |
| Restablecer el gasto de una instancia | `POST /api/v2/budgets/<BUDGET_ID>/instances/reset` con `instance_key` y, opcionalmente, `reason` | Restablece el gasto del período activo de esa instancia y registra el ajuste. |
| Restablecer el gasto de todas las instancias activas | `POST /api/v2/budgets/<BUDGET_ID>/current-period/reset` con, opcionalmente, `reason` | Restablece el gasto de las instancias activas y registra el ajuste. |

Una anulación del período activo vence cuando termina el período; el siguiente período utiliza la asignación base. Restablecer el gasto de una instancia cambia la contabilidad del presupuesto, no las solicitudes subyacentes ni los cargos del proveedor. Incluya un motivo para explicar el ajuste.

Un presupuesto de contexto fijo utiliza los campos `user_id`, `team_id` o `tags` de la API sin un `selector`. Tiene una asignación compartida. Para estos presupuestos, `apply_to_current_period: true` en una actualización de definición también cambia la asignación activa. Los presupuestos basados en selectores rechazan esta opción; utilice las operaciones de período o de instancia en su lugar. Una anulación para todas las instancias existentes devuelve HTTP `409` si aún no existen instancias.

La política de contexto y ventana no se puede cambiar en un presupuesto existente. Cree un reemplazo cuando cualquiera de los dos cambie. Eliminar un presupuesto lo archiva y conserva el historial del período.

### Verifique la cobertura y la aplicación {#verify-coverage-and-enforcement}

Utilice una etiqueta de prueba dedicada y una pequeña asignación para verificar la configuración antes de aplicarla al tráfico de producción.

1. Envíe una solicitud con la etiqueta que coincide con el presupuesto. Confirme que la solicitud tiene éxito y que su costo aparece en la instancia esperada.
2. Para un presupuesto por valor, envíe solicitudes de dos usuarios diferentes que coincidan o con dos valores de etiqueta diferentes que coincidan. Confirme que aparecen como instancias separadas.
3. Envíe una solicitud sin la etiqueta de división. Confirme que no cuenta para ese presupuesto, luego verifique si un presupuesto compartido lo cubre.
4. En el modo Alert-only (`NOTIFY`), confirme que las solicitudes continúan después de que se agota una asignación. En el modo Block (`BLOCK`), confirme que una nueva solicitud coincidente devuelve HTTP `402` con `budget_exceeded`.
5. Confirme que otra instancia con capacidad disponible aún puede enviar solicitudes, a menos que también se agote un presupuesto compartido separado.

Una solicitud cuenta para cada presupuesto coincidente. Una asignación personal disponible no permite eludir una asignación agotada del equipo o de la organización. Las respuestas que ya están en curso pueden completarse después de alcanzar una asignación. AI Gateway verifica un presupuesto antes de una solicitud y registra el costo después de que se completa la respuesta, por lo que la solicitud que alcanza el límite y las solicitudes que se ejecutan al mismo tiempo pueden hacer que el gasto supere el límite. El tráfico de proveedores de suscripción y las operaciones que no se miden por tokens, como la búsqueda web y el conteo de tokens, no se cuentan ni se bloquean. Si AI Gateway no puede completar una verificación de presupuesto, permite la solicitud.

### Solucionar problemas de contabilización del presupuesto {#troubleshoot-budget-accounting}

| Síntoma | Verificación |
|---|---|
| El gasto no aparece en una instancia | Verifique el emisor, la selección del equipo, la ortografía de la etiqueta y cada entrada del selector. Verifique los precios del modelo y dé tiempo para que aparezcan las solicitudes completadas. |
| Todos los emisores consumen la misma asignación | Verifique que la dimensión que debe tener asignaciones independientes utilice `per_value: true`. |
| Una asignación cambió para el próximo período, pero no para este | Actualice la instancia activa o el período contable por separado de la capacidad base. |
| Una solicitud falla con `budget_pricing_unavailable` | Establezca un precio utilizable para un modelo facturado por token en el [Model Catalog][budgets-4], elija un modelo con precio o cambie a Alert-only (`NOTIFY`). |
| El gasto agregado excede la capacidad base | Para un presupuesto por valor, compare cada instancia con su propia capacidad efectiva. La capacidad base no es el límite total. |

## Establecer límites de tasa {#set-rate-limits}

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Los límites de tasa están en Preview. Para habilitarlos para su organización, comuníquese con su gerente de éxito del cliente.
{{< /callout >}}

Un límite de tasa restringe las solicitudes de AI Gateway que coincidan, los tokens de entrada, los tokens de salida o el gasto durante una ventana móvil. Utilice los límites de tasa para proteger la cuota del proveedor de agentes o scripts descontrolados, compartir capacidad entre equipos o limitar el tráfico a un modelo costoso. [Los presupuestos](/ai_gateway/spend_controls/#set-budgets) limitan el gasto durante un día, una semana o un mes; los límites de tasa limitan el tráfico durante un período móvil de un minuto. Las ventanas de más de un minuto, hasta 24 horas, se habilitan por organización durante Preview. Para solicitarlos, comuníquese con su gerente de éxito del cliente.

### Crear un límite de tasa {#create-a-rate-limit}

1. Vaya a [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Rate limits{{< /ui >}}][15] y haga clic en {{< ui >}}New rate limit{{< /ui >}}.
2. Elija el tráfico que desea hacer coincidir. Deje el contexto vacío para cubrir todo el tráfico de AI Gateway en su organización, o haga coincidir un usuario, equipo, modelo, proveedor o etiqueta personalizada. Envíe una etiqueta personalizada en un encabezado de solicitud `x-dd-tag-<KEY>: <VALUE>`. Una solicitud coincide con el límite de tasa cuando incluye todos los filtros que seleccionó.
3. Establezca al menos un límite: {{< ui >}}Requests / minute{{< /ui >}}, {{< ui >}}Input tokens / minute{{< /ui >}} o {{< ui >}}Output tokens / minute{{< /ui >}}.
4. Elija un modo y luego guarde el límite de tasa.

| Modo | Comportamiento |
|---|---|
| Alerta | Las solicitudes que exceden el límite continúan. El límite de tasa muestra el estado {{< ui >}}Would limit{{< /ui >}}. Este es el modo predeterminado. |
| Aplicar | Las nuevas solicitudes que exceden el límite se rechazan con HTTP `429`. Las respuestas de transmisión que ya están en curso finalizan. Si una regla de enrutamiento tiene otro destino que no coincide con el límite de tasa, AI Gateway recurre a ese destino en su lugar. |

Comience en modo Alerta y revise el límite de tasa durante unos días antes de cambiar al modo Aplicar. El estado {{< ui >}}Would limit{{< /ui >}} refleja solo el minuto móvil actual, así que utilice el monitor del límite de tasa y su recuento de solicitudes limitadas en los últimos 15 minutos.

### Cómo se cuentan los límites de tasa {#how-rate-limits-are-counted}

- Los límites por minuto se aplican a una ventana móvil de 60 segundos. También hay ventanas más largas disponibles. Consulte [Elija la métrica y la ventana](#choose-the-metric-and-window).
- Una regla compartida agrupa el tráfico coincidente en una asignación. Por ejemplo, una regla de equipo compartida de 600 solicitudes por minuto le da a todo el equipo 600 solicitudes. Las reglas por valor le dan a cada valor coincidente su propia asignación.
- Una solicitud se contabiliza para cada límite de tasa que le corresponda. AI Gateway la acepta solo si cada límite de tasa coincidente en modo Aplicar tiene capacidad disponible.
- Los tokens y el costo cuentan cuando se completa una respuesta, por lo que las solicitudes que ya están en curso pueden exceder un límite.
- Un límite de tasa que se aplica a un [equipo de Datadog][13] afecta a las solicitudes que seleccionan ese equipo con el encabezado `x-ai-gateway-team: <TEAM_SLUG>`. Use el slug de un equipo al que pertenezca el llamador. Sin el encabezado, se aplica a las solicitudes de usuarios que pertenecen directamente al equipo.
- Si una solicitud recurre a otro destino, se contabiliza una vez para cada límite de tasa.
- Si AI Gateway no puede completar una verificación de límite de tasa, permite la solicitud.
- Su organización puede tener hasta 100 límites de tasa activos. Los cambios se aplican en unos pocos segundos.
- Si AI Gateway no puede verificar un límite de tasa, acepta la solicitud.

Los límites de tasa de AI Gateway son independientes de los límites de tasa de su proveedor de modelos. Una solicitud puede mantenerse por debajo de cada límite de tasa de AI Gateway y aun así recibir un `429` del proveedor.

### Respuestas limitadas por tasa {#rate-limited-responses}

Cuando un límite de tasa en modo Aplicar rechaza una solicitud, AI Gateway devuelve HTTP `429` con el código de error `gateway_rate_limit`. La respuesta utiliza el formato de error de la API a la que llamó (OpenAI, Anthropic o Gemini). La respuesta incluye estos encabezados:

| Encabezado | Valor |
|---|---|
| `Retry-After` | Segundos hasta que la solicitud esté dentro del límite de tasa. |
| `X-Ai-Gateway-Error-Code` | `gateway_rate_limit`. Un `429` del proveedor no incluye este encabezado. |
| `X-Ai-Gateway-Ratelimit-Id` | El ID del límite de tasa que rechazó la solicitud. |
| `X-Ai-Gateway-Ratelimit-Window` | La ventana móvil más larga que se excedió, como `1h`. Ausente cuando un límite por minuto rechazó la solicitud. |
| `X-Ai-Gateway-Ratelimit-Limit-<METRIC>` | La asignación que se excedió. |
| `X-Ai-Gateway-Ratelimit-Remaining-<METRIC>` | `0`. |
| `X-Ai-Gateway-Ratelimit-Reset-<METRIC>` | Tiempo hasta que la solicitud se ajuste al límite, por ejemplo `12s`. |

`<METRIC>` es `Requests`, `Input-Tokens`, `Output-Tokens` o `Cost`, dependiendo de qué límite se haya excedido. `Cost` Los valores de los encabezados están en microcentavos ($1 = 100 000 000 microcentavos). Por ejemplo, una solicitud que excede un límite de solicitudes por minuto devuelve `X-Ai-Gateway-Ratelimit-Limit-Requests`.

Los clientes que reintentan en `429` deben esperar la duración de `Retry-After` antes de volver a intentar.

### Monitorear el uso del límite de tasa {#monitor-rate-limit-usage}

La lista de límites de tasa muestra el uso durante la ventana móvil de un minuto y el estado de cada regla. También muestra las solicitudes limitadas en los últimos 15 minutos. El conteo incluye las solicitudes que recurrieron a otro destino. El uso se vuelve naranja al 80 % de un límite y rojo cuando se alcanza el límite.

| Estado | Significado |
|---|---|
| Dentro del límite | El uso está por debajo del 80 % de cada límite. |
| Cerca del límite | El uso está al 80 % o más de al menos un límite. |
| Limitando | Un límite de tasa en modo Aplicar ha alcanzado su capacidad y rechaza nuevas solicitudes. |
| Limitaría | Un límite de tasa en modo Alerta ha alcanzado su capacidad. Las solicitudes continúan. |

Cuando existe al menos un límite de tasa, la lista también incluye una fila **Untracked** para el tráfico que no coincide con ningún límite de tasa en modo Aplicar.

### Requisitos previos del límite de tasa {#rate-limit-prerequisites}

- [Acceso a AI Gateway y un proveedor configurado][rate_limits-2].
- El permiso `ai_gateway_config_read` para inspeccionar los límites de tasa y `ai_gateway_config_write` para modificarlos.
- [Credenciales de Datadog API][rate_limits-3] para los ejemplos de API. El principal y el contexto de la clave de aplicación deben permitir los permisos requeridos.
- Un precio de modelo utilizable para hacer cumplir los límites de gasto. Consulte el modelo en [Model Catalog][rate_limits-4].

Para el flujo de trabajo básico de la interfaz de usuario y los encabezados de respuesta, consulte [Establecer límites de tasa][rate_limits-5]. Las ventanas más largas y los límites de gasto se configuran a través de la [API de AI Gateway][rate_limits-6]. Las ventanas más largas deben estar habilitadas para su organización. Sin ellas, la API devuelve HTTP `400` con `rate_limit_windows_disabled`. La interfaz de usuario admite asignaciones compartidas o por valor para los límites de solicitudes y tokens por minuto.

### Elija la métrica y la ventana {#choose-the-metric-and-window}

Un límite de tasa puede contener hasta cuatro pares de métrica y ventana, contando tanto los límites por minuto como los de ventana más larga.

| Métrica | Atributo por minuto | Ventana más larga `metric` | Unidad |
|---|---|---|---|
| Solicitudes | `requests_per_minute` | `requests` | Solicitudes |
| Tokens de entrada | `input_tokens_per_minute` | `input_tokens` | Tokens |
| Tokens de salida | `output_tokens_per_minute` | `output_tokens` | Tokens |
| Gasto | `cost_microcents_per_minute` | `cost` | Microcentavos: $ 1 = 100 000 000 microcentavos |

Los límites por minuto utilizan una ventana móvil de 60 segundos. Para `window_limits`, elija `5m`, `15m`, `30m`, `1h`, `3h`, `6h`, `12h` o `24h`. Estas son ventanas móviles, no periodos de calendario. El uso sale de cada ventana en los siguientes incrementos, por lo que la capacidad puede volver a estar disponible hasta un incremento después de que transcurra la duración de la ventana:

| Ventana | Incremento |
|---|---|
| `5m` | 30 segundos |
| `15m` | 1 minuto |
| `30m` | 2 minutos |
| `1h` | 5 minutos |
| `3h` | 15 minutos |
| `6h` | 30 minutos |
| `12h` y `24h` | 1 hora |

Siga `Retry-After` al reintentar.

Cada par de métrica y ventana debe ser único. Si una métrica tiene más de una ventana, su asignación debe aumentar a medida que la ventana se alarga. Por ejemplo, 60 solicitudes por minuto y 1000 solicitudes por hora son válidas juntas.

### Elija asignaciones compartidas o independientes {#choose-shared-or-independent-allowances}

Use `selector` para definir el tráfico coincidente y si comparte la capacidad:

- `dim` identifica `user_id`, `team_id`, `model`, `provider` o un `tag:<KEY>` personalizado.
- `values` restringe la dimensión a los valores enumerados. Con `per_value: true`, omítalo para coincidir con cualquier valor presente. Se ignora una entrada que no tenga ni `values` ni `per_value: true`.
- `per_value: false` agrupa el tráfico en una asignación compartida.
- `per_value: true` da a cada valor coincidente distinto su propia asignación.

Cada entrada del selector debe coincidir. Las dimensiones múltiples por valor crean una asignación para cada combinación distinta. Una solicitud a la que le falta una dimensión por valor no coincide con esa regla. Por ejemplo, una regla dividida por `tag:project` no cubre las solicitudes sin un encabezado `x-dd-tag-project`.

Las dimensiones de modelo y proveedor utilizan el destino resuelto, incluidos los destinos seleccionados mediante enrutamiento y respaldo. La coincidencia de equipo sigue las [reglas de encabezado de equipo de AI Gateway][rate_limits-5]. No combine `selector` con los campos de contexto heredados `user_id`, `team_id` o `tags` en la misma solicitud de API.

Una regla compartida para un equipo con 600 solicitudes por minuto le otorga al equipo 600 solicitudes en total. Una regla dividida por usuario con la misma cantidad le otorga a cada usuario coincidente 600 solicitudes. Agregue también una regla compartida cuando necesite un límite general.

Su organización puede tener hasta 100 reglas activas. Una regla por valor cuenta como una regla; sus instancias no consumen una regla cada una.

#### Cree asignaciones por proyecto {#create-per-project-allowances}

El ejemplo comienza en modo Alert para que las solicitudes continúen mientras revisa el contexto. Reemplace las credenciales antes de ejecutarlo. El selector de sitio actualiza el servidor de la API. El siguiente ejemplo le otorga a cada proyecto 60 solicitudes por minuto:

```shell
curl -X POST "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/rate-limits" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  -d '{
    "data": {
      "type": "rate-limits",
      "attributes": {
        "name": "Per-project request allowance",
        "selector": [{"dim": "tag:project", "per_value": true}],
        "requests_per_minute": 60,
        "mode": "ALERT"
      }
    }
  }'
```

Envíe `x-dd-tag-project: <PROJECT_NAME>` en las solicitudes de inferencia. Para agrupar proyectos específicos en una sola asignación, enumérelos en `values` y configure `per_value: false`. Si se habilitan ventanas más largas para su organización, agregue `window_limits`, por ejemplo `[{"metric": "requests", "window": "1h", "amount": 1000}]`.

### Elija un modo y el comportamiento de aplicación {#choose-a-mode-and-enforcement-behavior}

| Modo | Comportamiento |
|---|---|
| `ALERT` | Las solicitudes continúan cuando se agota una asignación. El uso muestra que la regla limitaría el tráfico. Esta es la configuración predeterminada. |
| `ENFORCE` | Las nuevas solicitudes que superan un límite devuelven el código HTTP `429` con `gateway_rate_limit`. Las respuestas en streaming que ya están en curso finalizan. |

Se aplica cada regla coincidente. Una solicitud tiene éxito solo cuando cada regla coincidente en modo de aplicación tiene capacidad, incluido cualquier límite compartido por encima de una asignación por valor.

Los tokens y el costo se contabilizan después de que se completan las respuestas. Por lo tanto, las solicitudes en curso pueden superar una asignación. Un límite de gasto requiere un precio de modelo utilizable; los límites de gasto en modo de aplicación rechazan las solicitudes a destinos sin precio con el código HTTP `400` y `X-Ai-Gateway-Error-Code: rate_limit_pricing_unavailable`. Esto se aplica a las solicitudes de OpenAI, Anthropic y Gemini; Gemini utiliza el estado canónico `FAILED_PRECONDITION`.

### Inspeccione el uso y las instancias {#inspect-usage-and-instances}

Guarde el ID de la regla devuelto al momento de la creación. Para una regla por valor, inspeccione sus instancias activas:

```shell
curl "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/rate-limits/<RATE_LIMIT_ID>/instances" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>"
```

La lista de instancias muestra los contadores que se acercan a un límite o que han sido limitados recientemente, incluidos los contadores que se habrían limitado en modo Alert. No es un directorio de cada valor que haya enviado tráfico alguna vez. Los contadores pueden tardar unos minutos en aparecer. Las reglas compartidas no tienen filas de instancia por valor.

Utilice los siguientes puntos de conexión para revisar un uso más amplio:

| Punto de conexión | Propósito |
|---|---|
| `GET /api/v2/rate-limits/usage` | Uso entre reglas, con tráfico total y sin seguimiento. |
| `GET /api/v2/rate-limits/<RATE_LIMIT_ID>/instances/summary` | Resumen de instancias activas para una regla. |
| `GET /api/v2/rate-limits/instances/summary` | Resúmenes de instancias entre reglas. |

Interprete los metadatos de la respuesta antes de tratar un resultado vacío como inactividad:

- `usage_known: false` significa que el uso no se leyó, en lugar de confirmarse como cero.
- `scope_restricted: true` significa que sus permisos restringen el contexto visible y los detalles de las instancias.
- `truncated: true` significa que el resumen no cubre todas las instancias coincidentes.

Los campos numéricos de solicitud, token y costo en las respuestas de uso e instancia describen la ventana móvil de un minuto. No los interprete como el uso para una ventana más larga. Para un rechazo de ventana más larga, inspeccione `X-Ai-Gateway-Ratelimit-Window` y `Retry-After`.

Consulte la [referencia de la API][rate_limits-6] para ver los parámetros de consulta y los campos de respuesta.

### Actualice una regla {#update-a-rule}

Use `PATCH /api/v2/rate-limits/<RATE_LIMIT_ID>` para cambiar el nombre, el modo o las asignaciones. Las actualizaciones no restablecen el uso, por lo que reducir una asignación puede hacer que el uso existente supere el límite de inmediato.

- Establezca un atributo por minuto en `0` para eliminar ese límite; omítalo o envíe `null` para dejarlo sin cambios.
- Una matriz `window_limits` no vacía reemplaza todos los límites de ventana más largos existentes. Incluya todos los límites de ventana más largos que desee conservar.
- Establezca `window_limits` en una matriz vacía para eliminar los límites de ventana más largos; omítalo o envíe `null` para dejarlos sin cambios.
- Mantenga al menos un límite positivo, con no más de cuatro pares de métricas y ventanas en total.
- Un selector no puede cambiarse después de su creación. Cree una regla de reemplazo cuando cambien las dimensiones de coincidencia o división. Verifique el reemplazo y luego elimine la original con `DELETE /api/v2/rate-limits/<RATE_LIMIT_ID>` para evitar aplicar ambas reglas.

### Verifique el contexto y la aplicación {#verify-scope-and-enforcement}

Cree una regla de prueba independiente con una asignación de solicitudes baja, como `requests_per_minute: 2`. Restríjala a los valores de prueba con el siguiente selector:

```json
[{"dim": "tag:project", "values": ["gateway-test-a", "gateway-test-b"], "per_value": true}]
```

Mantenga la regla de prueba en modo Alert para comenzar.

1. Envíe solicitudes etiquetadas `x-dd-tag-project: gateway-test-a` y `x-dd-tag-project: gateway-test-b` hasta que cada una se acerque a su asignación. Espere unos minutos y luego confirme que aparecen instancias separadas.
2. Exceda la asignación de prueba para un proyecto en modo Alert. Confirme que su uso indica que las solicitudes se limitarían mientras las solicitudes continúan.
3. Cambie la regla al modo Enforce. El uso existente permanece, así que espere que la siguiente solicitud coincidente que supere el límite devuelva `429`.
4. Verifique el encabezado de respuesta `X-Ai-Gateway-Error-Code: gateway_rate_limit` y el ID de la regla. El `429` de un proveedor no tiene este encabezado de error de AI Gateway.
5. Confirme que el otro proyecto todavía tiene capacidad, a menos que una regla compartida coincidente también esté agotada.
6. Espere `Retry-After`, luego confirme que una solicitud coincidente tenga éxito cuando haya capacidad disponible.

Si el tráfico omite la regla, verifique la etiqueta, el emisor, el equipo seleccionado y cada entrada del selector. Si el tráfico se limita inesperadamente, inspeccione todas las reglas y ventanas coincidentes. Los límites de AI Gateway son independientes de los límites del proveedor, y un proveedor puede devolver `429` incluso cuando hay capacidad disponible en AI Gateway.

## Precios de modelos y contabilidad de costos {#model-pricing-and-cost-accounting}

AI Gateway utiliza los precios de los modelos para estimar el costo de las solicitudes, informar el gasto y aplicar controles de gasto. Revise el precio aplicado antes de depender de un presupuesto o un límite de tasa de gasto, especialmente para modelos agregados manualmente y puntos de conexión de proveedores personalizados.

### Requisitos previos de precios {#pricing-prerequisites}

- [Acceso a AI Gateway y un proveedor configurado][pricing-1].
- El permiso `ai_gateway_config_read` para inspeccionar precios y `ai_gateway_config_write` para cambiarlos, con acceso de edición al proveedor.
- Las tarifas de su proveedor si necesita un precio personalizado, expresadas en USD por millón de tokens.
- [Credenciales de Datadog API][pricing-2] para los ejemplos de la API. El principal y el contexto de la clave de aplicación deben permitir los permisos requeridos.

### Revisar el precio aplicado de un modelo {#review-a-models-applied-price}

1. Abra [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Models{{< /ui >}} > {{< ui >}}Model catalog{{< /ui >}}][pricing-3].
2. Busque el modelo y su cuenta de proveedor. El mismo modelo puede tener un precio diferente en otra cuenta de proveedor.
3. Revise su estado de precios. Haga clic en {{< ui >}}Set Pricing{{< /ui >}} para un modelo sin precio. Para un modelo con un precio automático o una anulación existente, haga clic en {{< ui >}}Override{{< /ui >}}.
4. En {{< ui >}}Model pricing{{< /ui >}}, revise la {{< ui >}}Applied price{{< /ui >}} y las tablas de tarifas disponibles. Verifique las tarifas de entrada, salida, lectura de caché y escritura en caché, así como cualquier condición de tamaño de contexto o nivel de servicio.

Un precio automático puede variar según el tamaño del contexto, el modo o el nivel de servicio de la solicitud. La condición de una tabla de tarifas explica cuándo se aplica ese precio. Verifique esas condiciones antes de comparar las tarifas mostradas con una factura del proveedor.

Un precio faltante es diferente de un precio cero. Una tarifa cero explícita significa que esa categoría de tokens es gratuita según su configuración; un modelo sin precio no tiene un precio utilizable para la contabilidad de costos.

### Establecer un precio personalizado {#set-a-custom-price}

Utilice un precio personalizado cuando su contrato difiera del precio automático o el modelo no tenga un precio automático.

1. En el [Catálogo de modelos][pricing-3], busque el modelo y la cuenta del proveedor. Haga clic en {{< ui >}}Set Pricing{{< /ui >}} si no tiene precio, o en {{< ui >}}Override{{< /ui >}} de lo contrario. Ingrese las tarifas de tokens que se aplican a su acuerdo con el proveedor.
2. Revise todas las categorías de tokens, incluida la entrada en caché. Utilice cero solo cuando esa categoría no tenga cargo.
3. Haga clic en {{< ui >}}Save{{< /ui >}}, luego vuelva a abrir el cuadro de diálogo de precios para confirmar el precio aplicado.

Para varios modelos con las mismas tarifas, seleccione sus filas y haga clic en {{< ui >}}Set Pricing{{< /ui >}}. Revise los pares de modelo y proveedor seleccionados antes de hacer clic en {{< ui >}}Apply Pricing{{< /ui >}}. Un cambio masivo aplica la misma configuración de precio a cada par seleccionado.

Las tarifas personalizadas se utilizan tal como se ingresan. El multiplicador de costo del proveedor tampoco se aplica a un precio personalizado. Para precios detectados automáticamente, el multiplicador ajusta el costo; por ejemplo, `0.8` representa el 80 % del precio automático. Confirme las tarifas efectivas para el modelo específico después de cambiar cualquiera de las configuraciones.

#### Establecer un precio personalizado con la API {#set-a-custom-price-with-the-api}

Utilice la [AI Gateway API][pricing-4] para leer o cambiar los precios de un modelo en una cuenta de proveedor específica. `<PROVIDER_ID>` es el ID de API de la cuenta del proveedor, no su slug de solicitud. Obténgalo del `data[].id` del proveedor correspondiente en la respuesta de `GET /api/v2/providers`. `<MODEL_ID>` es el ID de modelo canónico dentro de ese proveedor. Codifíquelo para URL como componente de ruta si contiene caracteres reservados. Los IDs de modelo que contienen `/` no son compatibles con este punto de conexión.

Reemplace los identificadores, las credenciales y los marcadores de posición de tarifa antes de ejecutar este ejemplo. Ingrese cada tarifa como un número en USD por millón de tokens. El selector de sitio actualiza el servidor de la API:

```shell
curl -X PUT "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/providers/<PROVIDER_ID>/models/<MODEL_ID>/pricing" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  -d '{
    "data": {
      "type": "model-pricing",
      "attributes": {
        "pricing_config": {
          "version": 1,
          "source": {"type": "custom"},
          "rates": {
            "non_cached_input_cost_per_mtok": <INPUT_RATE>,
            "cache_write_cost_per_mtok": <CACHE_WRITE_RATE>,
            "cache_read_cost_per_mtok": <CACHE_READ_RATE>,
            "output_cost_per_mtok": <OUTPUT_RATE>
          }
        }
      }
    }
  }'
```

Para precios personalizados, proporcione las cuatro tarifas como números finitos no negativos. No utilice un precio por token para aproximar un modelo facturado por duración de audio: las anulaciones por token no pueden representar cargos de audio por minuto.

### Eliminar una anulación {#remove-an-override}

Para volver al precio automático disponible, abra el cuadro de diálogo de precios del modelo y haga clic en {{< ui >}}Remove Override{{< /ui >}}. Con la API, utilice:

```shell
curl -X DELETE "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/providers/<PROVIDER_ID>/models/<MODEL_ID>/pricing" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>"
```

Después de la eliminación, inspeccione el precio aplicado nuevamente. Eliminar una anulación no garantiza que exista un precio automático. Si no hay ninguno disponible, el modelo queda sin precio.

### Inspeccionar la disponibilidad de precios {#inspect-price-availability}

Lea el estado de precios vigente de un modelo con:

```shell
curl "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/providers/<PROVIDER_ID>/models/<MODEL_ID>/pricing" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>"
```

Revise los siguientes campos de respuesta:

| Campo | Qué verificar |
|---|---|
| `status` | `priced` significa que existe un precio utilizable; `unpriced` significa que no. |
| `effective_source` | Si el precio aplicado proviene de una anulación o de una fijación de precios automática. |
| `cost_multiplier` | El multiplicador aplicado a las tarifas efectivas. Los precios personalizados utilizan `1`. |
| `unpriced_reason` y `unpriced_description` | Por qué la fijación de precios no está disponible. |
| `automatic_pricing` | Tarifas automáticas, condiciones, fuente, marcas de tiempo de validación y estado de `stale` cuando esté disponible. |
| `blocks_budgeted_requests` | Si un presupuesto de aplicación obligatoria bloquea las solicitudes porque no hay precios disponibles. |
| `duration_priced` | Si el proveedor factura por duración de audio, algo que las anulaciones de precios por token no pueden representar. |

Un precio automático obsoleto puede ser el último precio conocido en lugar de una tarifa recién validada. Revise su fuente y sus marcas de tiempo antes de usarlo para explicar un cambio de costo.

### Verificar la contabilidad de costos {#verify-cost-accounting}

1. Registre las tarifas aplicadas y el multiplicador del modelo.
2. Envíe una pequeña solicitud a través de AI Gateway utilizando ese proveedor y modelo. Agregue un encabezado de etiqueta personalizado, como `x-dd-tag-pricing_check: <VALUE>`, para encontrar la solicitud nuevamente.
3. Abra el tramo de AI Gateway de la solicitud en Agent Observability. Consulte [Verificar la solicitud][pricing-5] en la página de AI Gateway. Compare el uso de tokens registrado y el costo estimado con las tarifas para el modo y el tamaño de contexto de la solicitud.
4. Si un presupuesto cubre la solicitud, confirme que el gasto registrado en él aumenta después de que se complete la respuesta. Para un presupuesto por valor, inspeccione la instancia que coincida con los valores de usuario, equipo o etiqueta de la solicitud.
5. Si cambió o eliminó una anulación, repita con una nueva solicitud y confirme que se utiliza el nuevo precio efectivo.

El costo de AI Gateway es una estimación basada en el uso registrado y el precio configurado. Las facturas del proveedor pueden incluir términos de contrato, créditos, asignaciones de suscripción o cargos fuera de las tarifas de tokens. Utilice los registros de facturación del proveedor para conciliar el cargo final.

### Solucionar problemas de precios faltantes {#troubleshoot-missing-prices}

| Síntoma | Acción |
|---|---|
| Una solicitud falla con `budget_pricing_unavailable` | Verifique el precio del modelo resuelto. Las solicitudes cubiertas por un presupuesto cuyo cumplimiento es obligatorio pueden fallar con HTTP `400` cuando el precio no está disponible. |
| Un modelo agregado manualmente no tiene precio | Configure las tarifas reales por token para ese modelo, si el proveedor factura por token. |
| El costo difiere después de aplicar un precio personalizado | Verifique las cuatro categorías de tarifas. Los precios personalizados omiten el multiplicador del proveedor. |
| El precio desaparece después de quitar un valor de reemplazo | Verifique si el proveedor y el modelo canónico tienen un precio automático. Restaure las tarifas personalizadas válidas si es necesario. |
| Una solicitud devuelve HTTP `400` con `rate_limit_pricing_unavailable` | Establezca un precio utilizable para un modelo facturado por token, elija un modelo con precio o cambie el límite de tasa de gasto al modo Alerta. |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[9]: https://app.datadoghq.com/llm/gateway/budgets
[10]: /es/monitors/
[13]: /es/account_management/teams/manage/
[15]: https://app.datadoghq.com/llm/gateway/rate-limits

[budgets-1]: /ai_gateway/spend_controls/#set-budgets
[budgets-2]: /ai_gateway/getting_started/
[budgets-3]: /account_management/api-app-keys/
[budgets-4]: https://app.datadoghq.com/llm/gateway/model-catalog
[budgets-5]: /api/latest/ai-gateway/
[rate_limits-1]: /ai_gateway/spend_controls/#set-budgets
[rate_limits-2]: /ai_gateway/getting_started/
[rate_limits-3]: /account_management/api-app-keys/
[rate_limits-4]: https://app.datadoghq.com/llm/gateway/model-catalog
[rate_limits-5]: /ai_gateway/spend_controls/#set-rate-limits
[rate_limits-6]: /api/latest/ai-gateway/

[pricing-1]: /ai_gateway/providers/#add-a-provider
[pricing-2]: /account_management/api-app-keys/
[pricing-3]: https://app.datadoghq.com/llm/gateway/model-catalog
[pricing-4]: /api/latest/ai-gateway/
[pricing-5]: /ai_gateway/getting_started/#verify-the-request
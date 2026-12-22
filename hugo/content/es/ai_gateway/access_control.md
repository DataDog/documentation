---
description: Utilice políticas predeterminadas y de acceso para controlar qué modelos
  y reglas de enrutamiento pueden usar los llamadores.
further_reading:
- link: /ai_gateway/
  tag: Documentación
  text: AI Gateway
title: Controlar el acceso a modelos en AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway está en versión preliminar.
{{< /callout >}}

Antes de comenzar, revise los [requisitos previos de AI Gateway](/ai_gateway/getting_started/#prerequisites).

Las políticas de acceso controlan quién puede llamar a cada modelo y regla de enrutamiento. Una política enumera proveedores, modelos, reglas de enrutamiento o una combinación de ellos, así como los usuarios, [equipos de Datadog][13] y cuentas de servicio que pueden usarlos.

Seleccionar un proveedor incluye todos sus modelos, incluidos los modelos agregados posteriormente. Seleccionar modelos o reglas de enrutamiento individuales incluye solo esos recursos. Una política sin selecciones no otorga acceso.

Un llamador puede usar los modelos incluidos en la política predeterminada. Para otros modelos, necesita acceso de **Runner** o **Editor** en una política que los incluya. El mismo modelo de otro proveedor es una entrada independiente. Agregue cada par de proveedor y modelo que desee controlar, como el par de OpenAI y el par de Amazon Bedrock.

AI Gateway deniega el acceso si ninguna política lo otorga.

## Política predeterminada {#default-policy}

La pestaña {{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Org defaults{{< /ui >}} establece la política predeterminada. Otorga a todos en su organización acceso a los recursos seleccionados.

Agregar un recurso a otra política de acceso no elimina el acceso otorgado por la política predeterminada.

## Políticas de acceso {#access-policies}

1. Vaya a [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Model access{{< /ui >}}][8] y cree una política.
2. Seleccione los proveedores, modelos y reglas de enrutamiento que desea incluir. Una política puede contener solo modelos, solo reglas de enrutamiento o ambos. Los modelos por sí solos otorgan acceso directo como `<PROVIDER_SLUG>/<MODEL_ID>`. Agregue una regla de enrutamiento para otorgar acceso a su alias `router/<RULE_SLUG>`. Quienes llaman llegan a los destinos de la regla solo a través del alias; la regla no les otorga acceso `<PROVIDER_SLUG>/<MODEL_ID>` directo.
3. Elija los usuarios, equipos y cuentas de servicio, y su nivel de acceso:
   - **Viewer**: Puede ver la política, pero no puede llamar a sus modelos ni a sus reglas de enrutamiento.
   - **Runner**: Puede llamar a los modelos y reglas de enrutamiento de la política.
   - **Editor**: Puede llamar a los modelos y reglas de enrutamiento de la política y administrar quién más tiene acceso.

   Para retirar el acceso, seleccione **Remove Access**. Una política nueva está abierta a todos en su organización hasta que se configure su acceso; por eso, configúrelo antes de guardarla.
4. Opcional: Configure {{< ui >}}Allow fast mode{{< /ui >}} y el nivel máximo de razonamiento. Un proveedor puede usar un nombre diferente para el modo rápido.

El acceso a una regla de enrutamiento sigue los destinos de esa regla, por lo que un cambio en los destinos cambia lo que sus ejecutores pueden alcanzar. Una regla de enrutamiento que dirige a otra regla de enrutamiento necesita su propio acceso. Una solicitud a `<PROVIDER_SLUG>/<MODEL_ID>` y una solicitud a `router/<RULE_SLUG>` pueden permitirse o denegarse por separado. Pruebe ambas con el usuario o la cuenta de servicio que las envía.

## Configuración recomendada {#recommended-setup}

Para un control más estricto sobre quién puede llamar a los modelos:

- Incluya solo los recursos aprobados para todos en la política predeterminada.
- Cree una política de acceso para cada conjunto de modelos aprobados.
- Otorgue **Runner** solo a los usuarios, equipos y cuentas de servicio que lo necesiten.
- Revise periódicamente la pertenencia a políticas y los destinos de las reglas de enrutamiento.
- Otorgue el permiso `ai_gateway_config_write` solo a los administradores. Un usuario con él puede crear una política de acceso para cualquier proveedor que pueda ver.

## Esfuerzo de razonamiento y modo rápido {#reasoning-effort-and-fast-mode}

Utilice políticas de acceso para controlar qué llamadores pueden solicitar un mayor esfuerzo de razonamiento o un modo rápido premium. El acceso al modelo, los límites de razonamiento y el permiso de modo rápido son verificaciones separadas: el acceso a un modelo no otorga todas las opciones que ofrece ese modelo.

### Antes de comenzar {#before-you-begin}

- Complete [la configuración de AI Gateway][reasoning-1].
- Tenga `ai_gateway_config_read` y `ai_gateway_config_write` para configurar políticas.
- Utilice una credencial de llamador cuyo principal y contexto permitan `ai_gateway_usage`.
- Elija un modelo que admita el nivel de razonamiento o el modo rápido que desea probar. Una política de AI Gateway otorga permiso; no añade una capacidad de proveedor.

### Configure la política {#configure-the-policy}

1. Abra [AI Gateway > Policies > Model access][reasoning-2].
2. Cree o edite una política.
3. Seleccione los modelos o las reglas de enrutamiento que cubre la política.
4. Otorgue a los usuarios, equipos o cuentas de servicio previstos acceso {{< ui >}}Runner{{< /ui >}} o {{< ui >}}Editor{{< /ui >}}.
5. Para establecer un límite máximo, seleccione {{< ui >}}Limit maximum reasoning level{{< /ui >}} y elija un valor en {{< ui >}}Maximum reasoning level{{< /ui >}}. Los valores disponibles son Off (`none`), Minimal, Low, Medium, High, X-High (`xhigh`) y Max.
6. Desmarque {{< ui >}}Allow fast mode{{< /ui >}} si los llamadores no deben solicitar un nivel de ejecución premium del proveedor.
7. Guarde la política.
8. Pruebe con una credencial que pertenezca al llamador previsto.

Las nuevas políticas de acceso no tienen límite de razonamiento y permiten el modo rápido. Seleccionar {{< ui >}}Limit maximum reasoning level{{< /ui >}} establece inicialmente el límite en {{< ui >}}Medium{{< /ui >}}; desmarcarlo elimina el límite. Las políticas existentes conservan sus valores guardados.

Para la configuración de toda la organización, configure las mismas opciones en {{< ui >}}Policies > Org defaults{{< /ui >}}. Revise la sección [Política predeterminada](#default-policy) antes de cambiar qué modelos puede llamar todo el mundo.

### Establecer un límite de razonamiento {#set-a-reasoning-ceiling}

AI Gateway compara los niveles reconocidos en el siguiente orden:

```text
none < minimal < low < medium < high < xhigh < max
```

Un máximo de `medium` permite `none`, `minimal`, `low` o `medium`, y rechaza `high`, `xhigh` o `max`. AI Gateway no reduce una solicitud directa excesiva al máximo configurado.

No todos los modelos ni todas las API admiten todos los niveles en este orden. Utilice un valor admitido por el modelo seleccionado y envíelo en el campo correspondiente al formato de su solicitud:

| Formato de solicitud | Campo de razonamiento |
|---|---|
| OpenAI Responses | `reasoning.effort` |
| OpenAI Chat Completions | `reasoning_effort` |
| Anthropic Messages | `output_config.effort` |
| Gemini nativo `generateContent` | `generationConfig.thinkingConfig.thinkingLevel` o `generationConfig.thinkingConfig.thinkingBudget` |

Para los mensajes de Anthropic, AI Gateway evalúa el esfuerzo omitido como `high` a menos que el historial de la conversación lo anule. Por lo tanto, un límite inferior a `high` rechaza las solicitudes de Messages que omiten el esfuerzo y no tienen un valor que lo sustituya. Establezca el esfuerzo explícitamente para usar un límite inferior.

Para las solicitudes de OpenAI y las solicitudes nativas de Gemini sin controles de pensamiento, el esfuerzo omitido pasa la verificación de razonamiento, incluido un límite de `none`. El proveedor aplica su propio valor predeterminado; AI Gateway no infiere ni reescribe ese valor predeterminado. Envíe un valor explícito para restringir y verificar el esfuerzo real.

Para Gemini nativo, AI Gateway asigna `thinkingBudget` a los siguientes niveles:

| Presupuesto de pensamiento | Nivel de razonamiento |
|---|---|
| `0` | `none` |
| Negativo (pensamiento dinámico) | `max` |
| `1` a `1024` | `low` |
| `1025` a `8192` | `medium` |
| `8193` a `24576` | `high` |
| Por encima de `24576` | `max` |

Cuando `thinkingLevel` y `thinkingBudget` están presentes, se aplica el nivel más exigente. Se rechazan los niveles no reconocidos.

Por ejemplo, utilice un modelo que admita `medium` con esta solicitud de Responses. Cargue el token de Datadog desde su administrador de secretos en `DD_AI_GATEWAY_TOKEN`:

```shell
curl -i -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/responses" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "input": "Explain why retries need a limit.",
    "reasoning": {"effort": "medium"}
  }'
```

Consulte la [guía de razonamiento de OpenAI][reasoning-4] y la [guía de esfuerzo de Anthropic][reasoning-5] para conocer las opciones de solicitud específicas del modelo.

Una conversación puede anular el esfuerzo a nivel de solicitud. Para Responses, el último elemento de entrada `configuration_update` con `reasoning.effort` tiene prioridad. Para Messages, el último mensaje con rol de sistema con `output_config.effort` tiene prioridad. AI Gateway verifica el valor que prevalece frente al límite máximo. Revise el historial proporcionado por el cliente cuando una prueba use un esfuerzo efectivo diferente al esperado.

### Controlar el modo rápido {#control-fast-mode}

AI Gateway reconoce los siguientes campos de solicitud de modo premium:

| Formato de solicitud | Solicitud de modo rápido |
|---|---|
| Responses y Chat Completions de OpenAI | `"service_tier": "fast"` o `"service_tier": "priority"` |
| Anthropic Messages | `"speed": "fast"` |

El proveedor y el modelo seleccionados deben admitir el valor que envía. Se aplican los precios y la disponibilidad del proveedor. Un proveedor podría usar un nombre de producto diferente para su nivel premium.

Las solicitudes nativas de Gemini `generateContent` no tienen un campo de modo rápido evaluado por esta verificación. Las solicitudes de Gemini `rawPredict` que contienen Anthropic Messages usan los campos de esfuerzo y velocidad de Anthropic.

Deshabilitar {{< ui >}}Allow fast mode{{< /ui >}} rechaza las solicitudes de modo rápido, incluso dentro del límite de razonamiento. Habilitar el modo rápido no elimina el límite de razonamiento.

### Comprender las políticas superpuestas {#understand-overlapping-policies}

AI Gateway evalúa las políticas de acceso que cubren el recurso solicitado y que el cliente está autorizado a usar. Cuando al menos una de esas políticas de acceso se aplica, esas políticas deciden las opciones de la solicitud. Una política predeterminada más permisiva no anula una negativa.

Entre las políticas de acceso aplicables:

- Una política debe permitir tanto el nivel de razonamiento solicitado como el modo rápido, si se solicita, para calificar.
- Una política que cumple los requisitos y tiene un límite de razonamiento explícito puede permitir la solicitud.
- Si ninguna política de acceso aplicable establece un límite, una política que cumple los requisitos y no tiene un límite permite los niveles reconocidos hasta `max`.
- Una política sin un límite de razonamiento no puede omitir un límite explícito que otra política de acceso aplicable rechaza.

Por ejemplo, si una política aplicable limita el esfuerzo a `medium` y otra lo limita explícitamente a `high`, una solicitud `high` sin modo rápido puede cumplir los requisitos mediante la segunda política. Reemplazar ese segundo límite con un límite no establecido no omite la restricción explícita de la primera política.

Mantenga coherentes la asignación de modelos a las políticas y los límites cuando varias políticas cubran los mismos modelos.

### Verifique las anulaciones de las reglas de enrutamiento {#check-routing-rule-overrides}

Una regla de enrutamiento puede configurar un nivel de razonamiento preferido para un destino. Una preferencia de enrutamiento es distinta del máximo de una política de acceso:

- La preferencia de enrutamiento puede reemplazar la configuración de razonamiento del cliente para ese destino.
- La solicitud efectiva aún debe superar las comprobaciones de las políticas de acceso aplicables.
- Si el modelo o la solicitud no pueden usar la preferencia, AI Gateway conserva la configuración del cliente. Si la preferencia excede un límite de razonamiento, AI Gateway restablece la configuración del cliente y vuelve a verificar todas las condiciones de las políticas. La solicitud original aún debe estar permitida.
- Cada destino alternativo se evalúa por separado.

Inspeccione `X-Ai-Gateway-Reasoning-Override` en la respuesta que AI Gateway devuelve al cliente después de cualquier intento con destinos alternativos. Un valor de `applied` significa que se aplicó la preferencia; `not_applied` significa que se conservó la configuración del cliente. Cuando está presente, `X-Ai-Gateway-Reasoning-Override-Reason` explica por qué no se aplicó la preferencia. Las razones incluyen:

| Razón | Significado |
|---|---|
| `catalog_unsupported` | El catálogo de modelos no admite la preferencia solicitada. |
| `translator_unavailable` | La traducción no está disponible para la preferencia solicitada. |
| `request_incompatible` | La solicitud no puede utilizar la preferencia. |
| `policy_denied` | La preferencia excede un límite de razonamiento aplicable. |
| `forced_tool_choice` | La elección forzada de herramienta entra en conflicto con la configuración de razonamiento preferida. |
| `sampling_parameters` | Los parámetros de muestreo entran en conflicto con la configuración de razonamiento preferida. |
| `manual_thinking_translation` | La traducción no puede conservar la configuración de pensamiento manual con esta preferencia. |

Estos encabezados describen la respuesta devuelta, no todos los destinos intentados.

### Verifique la política {#verify-the-policy}

Utilice el ejemplo de Responses anterior y un cliente de prueba cuyas políticas aplicables haya revisado:

1. Con un límite de `medium`, envíe una solicitud directa para `medium` a un modelo que lo admita. Confirme el éxito.
2. Cambie solo el esfuerzo solicitado a un nivel admitido por encima de `medium`. Confirme HTTP `403`, `X-Ai-Gateway-Error-Code: no_permitted_target` y `error.reason: reasoning_level_not_allowed` en la respuesta JSON.
3. Envíe una solicitud de modo rápido premium admitida, con {{< ui >}}Allow fast mode{{< /ui >}} desactivado y permitida en los demás aspectos. Confirme HTTP `403`, `X-Ai-Gateway-Error-Code: no_permitted_target` y `error.reason: fast_mode_not_allowed`.
4. Habilite {{< ui >}}Allow fast mode{{< /ui >}} en la política que se aplica al cliente de prueba.
5. Repita la solicitud y confirme el éxito si el proveedor la acepta.
6. Siga las solicitudes desde [Descripción general de AI Gateway][reasoning-6] hasta Agent Observability. Verifique el destino y los detalles del error. Para las preferencias de enrutamiento, inspeccione también los encabezados de respuesta.

Si una solicitud tiene éxito inesperadamente, revise todas las políticas de acceso aplicables y la identidad real del cliente. Si el proveedor rechaza una solicitud permitida, verifique que el modelo admita ese esfuerzo o nivel premium. Consulte [los códigos de error de AI Gateway][reasoning-7] para distinguir las negativas de política de los errores del proveedor.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[8]: https://app.datadoghq.com/llm/gateway/access
[13]: /es/account_management/teams/manage/

[reasoning-1]: /ai_gateway/getting_started/
[reasoning-2]: https://app.datadoghq.com/llm/gateway/access
[reasoning-4]: https://developers.openai.com/api/docs/guides/reasoning
[reasoning-5]: https://platform.claude.com/docs/en/build-with-claude/effort
[reasoning-6]: https://app.datadoghq.com/llm/gateway
[reasoning-7]: /ai_gateway/troubleshooting/#error-codes
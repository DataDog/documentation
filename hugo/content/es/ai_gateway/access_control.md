---
description: Utilice las políticas predeterminadas y de acceso para controlar qué
  modelos y reglas de enrutamiento pueden usar los llamadores.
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

La pestaña {{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Org defaults{{< /ui >}} establece la política predeterminada. Otorga a todos los miembros de su organización acceso a los recursos seleccionados.

Agregar un recurso a otra política de acceso no elimina el acceso otorgado por la política predeterminada.

## Políticas de acceso {#access-policies}

1. Vaya a [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Model access{{< /ui >}}][8] y cree una política.
2. Seleccione los proveedores, modelos y reglas de enrutamiento que desea incluir. Una política puede contener solo modelos, solo reglas de enrutamiento o ambos. Los modelos por sí solos otorgan acceso directo como `<PROVIDER_SLUG>/<MODEL_ID>`. Agregue una regla de enrutamiento para otorgar acceso a su `router/<RULE_SLUG>`alias. Los llamadores acceden a los destinos de la regla solo a través del alias; la regla no les otorga acceso `<PROVIDER_SLUG>/<MODEL_ID>` directo.
3. Elija los usuarios, equipos y cuentas de servicio, y su nivel de acceso:
   - **Viewer**: Puede ver la política, pero no puede llamar a sus modelos ni reglas de enrutamiento.
   - **Runner**: Puede llamar a los modelos y reglas de enrutamiento de la política.
   - **Editor**: Puede llamar a los modelos y reglas de enrutamiento de la política y administrar quién más tiene acceso.

   Para retirar el acceso, seleccione **Remove Access**. Una política nueva está abierta para todos en su organización hasta que configure su acceso, así que configure el acceso antes de guardar la política.
4. Opcional: Configure {{< ui >}}Allow fast mode{{< /ui >}} y el nivel máximo de razonamiento. Un proveedor puede usar un nombre diferente para el modo rápido.

El acceso a una regla de enrutamiento sigue los destinos de esa regla, por lo que un cambio en los destinos cambia lo que sus ejecutores pueden alcanzar. Una regla de enrutamiento que dirige a otra regla de enrutamiento necesita su propio acceso. Una solicitud a `<PROVIDER_SLUG>/<MODEL_ID>` y una solicitud a `router/<RULE_SLUG>` pueden permitirse o denegarse por separado. Pruebe ambas con el usuario o la cuenta de servicio que las envía.

## Inspeccionar el acceso al modelo {#inspect-model-access}

Use el {{< ui >}}Access inspector{{< /ui >}} para ver qué modelos puede llamar un usuario, una cuenta de servicio o un equipo. Busque por modelo, proveedor o cuenta de proveedor para ver quién tiene acceso. Las listas de concesiones y los detalles de las políticas incluyen solo las políticas que puede ver.

Para usar el inspector, su organización debe tener acceso a él y usted necesita los permisos `ai_gateway_config_read`, `user_access_read` y `teams_read`. Abra [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Model access{{< /ui >}}][8] y seleccione {{< ui >}}Access inspector{{< /ui >}}.

### ¿Qué modelos puede usar un usuario, una cuenta de servicio o un equipo? {#which-models-can-a-user-service-account-or-team-use}

1. Busque un usuario, una cuenta de servicio o un equipo y seleccione el resultado coincidente.
2. Opcionalmente, filtre la tabla por modelo o cuenta de proveedor.

   Para un usuario o una cuenta de servicio, la tabla muestra los modelos a los que puede llamar, incluido el acceso a través de equipos y roles. Para un equipo, muestra las concesiones al equipo y las concesiones a todos los miembros de la organización. Los miembros individuales del equipo pueden tener acceso adicional.

3. Seleccione una fila para abrir un panel lateral con las políticas de concesión. Cierre el panel para volver a sus resultados.

### ¿Quién puede usar un modelo o proveedor? {#who-can-use-a-model-or-provider}

1. Busque un modelo, proveedor o cuenta de proveedor.
2. Seleccione el resultado que desea inspeccionar.
   - Para un **modelo**, la tabla incluye concesiones para el modelo y concesiones para toda su cuenta de proveedor. Use la columna {{< ui >}}Provider account{{< /ui >}} para distinguir el mismo modelo en diferentes cuentas.
   - Para un **proveedor o cuenta de proveedor**, la tabla muestra las concesiones que cubren cada modelo en una cuenta listada. Para ver las concesiones de un modelo individual, busque ese modelo.
3. Seleccione una fila para ver sus políticas de concesión. Las concesiones a nivel de organización aparecen como {{< ui >}}Everyone{{< /ui >}}. Una concesión a un equipo aparece como una fila para el equipo.

## Configuración recomendada {#recommended-setup}

Para un control más estricto sobre quién puede llamar a los modelos:

- Incluya solo los recursos aprobados para todos en la política predeterminada.
- Cree una política de acceso para cada conjunto de modelos aprobados.
- Conceda **Runner** solo a los usuarios, equipos y cuentas de servicio que lo necesiten.
- Revise periódicamente la pertenencia a las políticas y los destinos de las reglas de enrutamiento.
- Otorgue el permiso `ai_gateway_config_write` solo a los administradores. Un usuario con este permiso puede crear una política de acceso para cualquier proveedor que pueda ver.

## Restrinja quién puede ver y editar los recursos de la puerta de enlace {#restrict-who-can-view-and-edit-gateway-resources}

Las políticas de acceso deciden quién puede llamar a los modelos. Por separado, cada política de acceso, regla de enrutamiento, proveedor y anulación de captura de datos tiene su propia configuración de acceso, que determina quién puede ver y editar cada recurso. Estas configuraciones utilizan [control de acceso granular][14].

| Recurso | Dónde configurar el acceso | Niveles de acceso |
|---|---|---|
| Política de acceso | Paso 3 de [Políticas de acceso](#access-policies) | Viewer, Runner, Editor |
| Regla de enrutamiento | El paso {{< ui >}}Access{{< /ui >}} del editor de reglas de enrutamiento | Viewer, Editor |
| Proveedor | El paso {{< ui >}}Access{{< /ui >}} de la configuración del proveedor | Viewer, Editor |
| Anulación de captura de datos | La acción {{< ui >}}Permissions{{< /ui >}} de la anulación | Viewer, Editor |

Un recurso sin configuración de acceso está abierto para todos en su organización. La configuración de acceso solo restringe el acceso: los usuarios aún necesitan `ai_gateway_config_read` para ver la configuración de la puerta de enlace y `ai_gateway_config_write` para cambiarla.

Cuando restringe un recurso:

- Los usuarios sin acceso no lo ven en las listas, y una solicitud para acceder a él por ID devuelve el código HTTP `404`.
- Una política de acceso que incluye proveedores, modelos o reglas de enrutamiento que un usuario no puede ver los muestra como restringidos. Guardar la política no los elimina.
- Una anulación de captura de datos restringida sigue aplicándose al tráfico coincidente.

### Mantenga el acceso para administradores y automatización {#keep-access-for-administrators-and-automation}

Las restricciones se aplican a todos, incluidos los administradores. Si la configuración de acceso de un recurso excluye su automatización, como la cuenta de servicio que usa Terraform, la automatización ya no podrá leer el recurso. Terraform entonces planea volver a crearlo, y el plan o la ejecución de apply fallan.

Para mantener el acceso a todos los recursos de puerta de enlace, otorgue a un equipo o rol [acceso sin restricciones][15]. En {{< ui >}}Choose Content Scope{{< /ui >}}, seleccione {{< ui >}}Assets{{< /ui >}}, luego seleccione los tipos de recursos de AI Gateway. Los miembros obtienen acceso de **Editor** a todos los recursos existentes y futuros de esos tipos. Cambiar la configuración de acceso de un recurso individual no elimina este acceso.

- Para las políticas de acceso, **Editor** incluye **Runner**, por lo que el acceso sin restricciones a las políticas de acceso permite a los miembros llamar a todos los modelos que incluyen esas políticas. Otórguelo solo a los equipos y roles que lo necesiten.
- Para la automatización, agregue la cuenta de servicio a un rol dedicado y otorgue acceso sin restricciones a ese rol.

Un usuario con el permiso `user_access_manage` puede [elevar su acceso][16] a un recurso restringido que puede ver. Un recurso que no puede ver no aparece en el gateway, así que actualice su política de restricción con la [API de políticas de restricción][17] en su lugar.

## Esfuerzo de razonamiento y modo rápido {#reasoning-effort-and-fast-mode}

Utilice políticas de acceso para controlar qué llamadores pueden solicitar un mayor esfuerzo de razonamiento o el modo rápido premium. El acceso al modelo, los límites de razonamiento y el permiso de modo rápido son verificaciones separadas: el acceso a un modelo no otorga todas las opciones que ofrece ese modelo.

### Antes de comenzar {#before-you-begin}

- Complete la [configuración de AI Gateway][reasoning-1].
- Tenga `ai_gateway_config_read` y `ai_gateway_config_write` para configurar políticas.
- Utilice una credencial de llamador cuyo principal y contexto permitan `ai_gateway_usage`.
- Elija un modelo que admita el nivel de razonamiento o el modo rápido que desea probar. Una política de AI Gateway otorga permiso; no agrega una capacidad del proveedor.

### Configure la política {#configure-the-policy}

1. Abra [AI Gateway > Policies > Model access][reasoning-2].
2. Cree o edite una política.
3. Seleccione los modelos o las reglas de enrutamiento que cubre la política.
4. Otorgue a los usuarios, equipos o cuentas de servicio previstos acceso de {{< ui >}}Runner{{< /ui >}} o {{< ui >}}Editor{{< /ui >}}.
5. Para establecer un límite máximo, seleccione {{< ui >}}Limit maximum reasoning level{{< /ui >}} y elija un valor en {{< ui >}}Maximum reasoning level{{< /ui >}}. Los valores disponibles son Off (`none`), Minimal, Low, Medium, High, X-High (`xhigh`) y Max.
6. Desmarque {{< ui >}}Allow fast mode{{< /ui >}} si los llamadores no deben solicitar un nivel de ejecución premium del proveedor.
7. Guarde la política.
8. Pruebe con una credencial que pertenezca al llamador previsto.

Las nuevas políticas de acceso no tienen límite de razonamiento y permiten el modo rápido. Seleccionar {{< ui >}}Limit maximum reasoning level{{< /ui >}} establece inicialmente el límite en {{< ui >}}Medium{{< /ui >}}; desmarcar la opción elimina el límite. Las políticas existentes conservan sus valores guardados.

Para la configuración de toda la organización, configure las mismas opciones en {{< ui >}}Policies > Org defaults{{< /ui >}}. Revise la sección [Default policy](#default-policy) antes de cambiar qué modelos pueden invocar todos.

### Establecer un límite de razonamiento {#set-a-reasoning-ceiling}

AI Gateway compara los niveles reconocidos en el siguiente orden:

```text
none < minimal < low < medium < high < xhigh < max
```

Un máximo de `medium` permite `none`, `minimal`, `low` o `medium`, y rechaza `high`, `xhigh` o `max`. AI Gateway no reduce una solicitud directa excesiva al máximo configurado.

No todos los modelos ni todas las API admiten todos los niveles en este orden. Utilice un valor compatible con el modelo seleccionado y envíelo en el campo correspondiente al formato de su solicitud:

| Formato de solicitud | Campo de razonamiento |
|---|---|
| OpenAI Responses | `reasoning.effort` |
| OpenAI Chat Completions | `reasoning_effort` |
| Anthropic Messages | `output_config.effort` |
| Gemini nativo `generateContent` | `generationConfig.thinkingConfig.thinkingLevel` o `generationConfig.thinkingConfig.thinkingBudget` |

Para Anthropic Messages, AI Gateway evalúa el esfuerzo omitido como `high` a menos que el historial de la conversación lo anule. Por lo tanto, un límite inferior a `high` rechaza las solicitudes de Messages que omiten el esfuerzo y no tienen un valor que lo sustituya. Establezca el esfuerzo explícitamente para usar un límite más bajo.

Para las solicitudes de OpenAI y las solicitudes de Gemini nativo sin controles de pensamiento, el esfuerzo omitido pasa la verificación de razonamiento, incluido un límite de `none`. El proveedor aplica su propio valor predeterminado; AI Gateway no infiere ni reescribe ese valor predeterminado. Envíe un valor explícito para limitar y verificar el esfuerzo real.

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

Una conversación puede anular el esfuerzo a nivel de solicitud. Para Responses, el último elemento de entrada `configuration_update` con `reasoning.effort` tiene prioridad. Para Messages, el último mensaje con rol de sistema con `output_config.effort` tiene prioridad. AI Gateway verifica el valor de anulación contra el límite máximo. Revise el historial proporcionado por el cliente cuando una prueba utilice un esfuerzo efectivo diferente al esperado.

### Controlar el modo rápido {#control-fast-mode}

AI Gateway reconoce los siguientes campos de solicitud de modo premium:

| Formato de solicitud | Solicitud de modo rápido |
|---|---|
| OpenAI Responses y Chat Completions | `"service_tier": "fast"` o `"service_tier": "priority"` |
| Anthropic Messages | `"speed": "fast"` |

El proveedor y el modelo seleccionados deben admitir el valor que envíe. Se aplican los precios y la disponibilidad del proveedor. Un proveedor podría utilizar un nombre de producto diferente para su nivel premium.

Las solicitudes de Gemini nativo `generateContent` no tienen un campo de modo rápido evaluado por esta verificación. Las solicitudes de Gemini `rawPredict` que contienen Anthropic Messages utilizan los campos de esfuerzo y velocidad de Anthropic.

Deshabilitar {{< ui >}}Allow fast mode{{< /ui >}} rechaza las solicitudes de modo rápido, incluso dentro del límite de razonamiento. Habilitar el modo rápido no elimina el límite de razonamiento.

### Comprenda las políticas superpuestas {#understand-overlapping-policies}

AI Gateway evalúa las políticas de acceso que cubren el recurso solicitado y que el llamador está autorizado a utilizar. Cuando al menos una de esas políticas de acceso se aplica, dichas políticas deciden las opciones de la solicitud. Una política predeterminada más permisiva no anula una denegación.

Entre las políticas de acceso aplicables:

- Una política debe permitir tanto el nivel de razonamiento solicitado como el modo rápido, si se solicita, para cumplir los requisitos.
- Una política que cumple los requisitos y tiene un límite de razonamiento explícito puede permitir la solicitud.
- Si ninguna política de acceso aplicable establece un límite, una política que cumple los requisitos y no tiene límite permite los niveles reconocidos hasta `max`.
- Una política sin un límite de razonamiento no puede omitir un límite explícito que otra política de acceso aplicable rechaza.

Por ejemplo, si una política aplicable limita el esfuerzo a `medium` y otra lo limita explícitamente a `high`, una solicitud `high` sin modo rápido puede cumplir los requisitos mediante la segunda política. Reemplazar ese segundo límite con un límite no establecido no omite la restricción explícita de la primera política.

Mantenga la pertenencia a las políticas y sus límites consistentes cuando varias políticas cubran los mismos modelos.

### Verifique las anulaciones de las reglas de enrutamiento {#check-routing-rule-overrides}

Una regla de enrutamiento puede configurar un nivel de razonamiento preferido para un destino. Una preferencia de enrutamiento es distinta del máximo de una política de acceso:

- La preferencia de enrutamiento puede reemplazar la configuración de razonamiento del llamador para ese destino.
- La solicitud efectiva aún debe superar las verificaciones de las políticas de acceso aplicables.
- Si el modelo o la solicitud no pueden usar la preferencia, AI Gateway conserva la configuración del emisor. Si la preferencia excede un límite de razonamiento, AI Gateway restaura la configuración del emisor y verifica nuevamente todas las condiciones de las políticas. La solicitud original debe seguir estando permitida.
- Cada destino de respaldo se evalúa por separado.

Inspeccione `X-Ai-Gateway-Reasoning-Override` en la respuesta que AI Gateway devuelve al emisor después de recurrir a cualquier destino de respaldo. Un valor de `applied` significa que se aplicó la preferencia; `not_applied` significa que se conservó la configuración del emisor. Cuando está presente, `X-Ai-Gateway-Reasoning-Override-Reason` explica por qué no se aplicó la preferencia. Las razones incluyen:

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

Utilice el ejemplo de Responses anterior y un emisor de prueba cuyas políticas aplicables haya revisado:

1. Con un límite de `medium`, envíe una solicitud directa de `medium` a un modelo que la admita. Confirme el éxito.
2. Cambie solo el esfuerzo solicitado a un nivel admitido superior a `medium`. Confirme HTTP `403`, `X-Ai-Gateway-Error-Code: no_permitted_target` y `error.reason: reasoning_level_not_allowed` en la respuesta JSON.
3. Envíe una solicitud de modo rápido premium compatible con {{< ui >}}Allow fast mode{{< /ui >}} deshabilitado y una solicitud permitida de otro modo. Confirme HTTP `403`, `X-Ai-Gateway-Error-Code: no_permitted_target` y `error.reason: fast_mode_not_allowed`.
4. Habilite {{< ui >}}Allow fast mode{{< /ui >}} en la política que se aplica al emisor de prueba.
5. Repita la solicitud y confirme el éxito si el proveedor la acepta.
6. Siga las solicitudes desde [Descripción general de AI Gateway][reasoning-6] hacia Agent Observability. Verifique el destino y los detalles del error. Para las preferencias de enrutamiento, inspeccione también los encabezados de respuesta.

Si una solicitud tiene éxito inesperadamente, revise todas las políticas de acceso aplicables y la identidad real del emisor. Si el proveedor rechaza una solicitud permitida, verifique que el modelo admita ese esfuerzo o nivel premium. Consulte los [códigos de error de AI Gateway][reasoning-7] para distinguir las negativas de política de los errores del proveedor.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[8]: https://app.datadoghq.com/llm/gateway/access
[13]: /es/account_management/teams/manage/
[14]: /es/account_management/rbac/granular_access/
[15]: /es/account_management/rbac/data_access/#unrestricted-user-groups
[16]: /es/account_management/rbac/granular_access/#elevate-access-to-individual-resources
[17]: /es/api/latest/restriction-policies/

[reasoning-1]: /ai_gateway/getting_started/
[reasoning-2]: https://app.datadoghq.com/llm/gateway/access
[reasoning-4]: https://developers.openai.com/api/docs/guides/reasoning
[reasoning-5]: https://platform.claude.com/docs/en/build-with-claude/effort
[reasoning-6]: https://app.datadoghq.com/llm/gateway
[reasoning-7]: /ai_gateway/troubleshooting/#error-codes
---
description: Divida el gasto compartido de la puerta de enlace de IA entre los equipos,
  usuarios o servicios que enviaron las solicitudes, según el uso de tokens que reporta
  su puerta de enlace.
further_reading:
- link: /cloud_cost_management/ai_costs
  tag: Documentación
  text: Costos de IA
- link: /cloud_cost_management/allocation/custom_allocation_rules
  tag: Documentación
  text: Reglas de asignación personalizadas
- link: /llm_observability/
  tag: Documentación
  text: Agent Observability
title: AI Gateway Allocation
---
<div class="alert alert-info">La asignación personalizada de puerta de enlace de IA está en versión preliminar.</div>

## Descripción general {#overview}

Si sus equipos envían solicitudes de LLM a través de una puerta de enlace de IA compartida, la factura del proveedor muestra ese tráfico bajo una sola clave de API o proyecto. Conecte su puerta de enlace de IA para dividir ese gasto entre los equipos, usuarios o servicios que enviaron las solicitudes, según el uso de tokens que reporta su puerta de enlace.

El flujo **Connect your AI Gateway** genera [Custom Allocation Rules][1] que dividen cada factura de proveedor en proporción al uso de tokens que reporta su puerta de enlace.

## Requisitos {#requirements}

Para conectar su puerta de enlace de IA, necesita:

- Al menos uno de los siguientes proveedores de IA configurado para Cloud Cost Management:
  - [Anthropic][2]
  - [OpenAI][3]
- Una fuente de uso de tokens de la puerta de enlace:
  - [Agent Observability][4], que reporta métricas de `ml_obs.span.llm.*.tokens`
  - La [integración de LiteLLM][5], que reporta métricas de `litellm.*_tokens.metric.count`
- El permiso `cloud_cost_management_write`

Un proveedor solo está disponible para la asignación si su factura está conectada a Cloud Cost Management **y** su fuente de uso reporta solicitudes a ese proveedor.

## Crear reglas de asignación de puerta de enlace {#create-gateway-allocation-rules}

1. Navegue a [**Cloud Cost** > **Summarize** > **AI**][6] y haga clic en **Connect your AI Gateway**.

   {{< img src="cloud_cost/ai_costs/ccm-ai-gateway-connect-button.png" alt="El encabezado de la página AI Costs en Cloud Cost Management, con el botón Connect Your AI Gateway resaltado." responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

2. **Select usage metric**: Elija de dónde proviene su telemetría de uso.
   - Seleccione **Agent Observability** o **LiteLLM**.
   - Filtre la métrica de uso para incluir el tráfico de su puerta de enlace (por ejemplo, `service:ai_gateway`). Para LiteLLM, puede seleccionar en su lugar **Allocate my costs based on the entire metric**.
   - Elija hasta tres etiquetas para desglosar su gasto en IA, como `team`, `user` o `service`.
3. **Match to bills**: Seleccione las facturas del proveedor que desea dividir. Para cada proveedor, agregue un filtro de factura que identifique el gasto del gateway en esa factura (por ejemplo, `api_key_name:gateway_api_key` para Anthropic o `project_name:ai_gateway` para OpenAI). Los filtros de factura admiten el operador `is`.
4. **Confirm coverage**: Revise el porcentaje de tokens reportados por el proveedor que representa su fuente de uso, para cada tipo de token, durante un periodo de siete días. Si la cobertura supera el 100 % para un tipo de token, verifique que su filtro de uso y su filtro de factura cubran la misma clave de API o proyecto. Para obtener más información, consulte [Cómo se asignan los costos del gateway](#how-gateway-costs-are-allocated).

   {{< img src="cloud_cost/ai_costs/ccm-ai-gateway-coverage.png" alt="El paso Confirm coverage del flujo Connect your AI Gateway, que muestra los porcentajes de cobertura de Anthropic para tokens de salida, entrada, lectura de caché y escritura de caché." responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

El flujo crea una regla de asignación para cada proveedor y tipo de token, como tokens de entrada, salida, lectura de caché y escritura de caché.

Después de procesar las reglas, las etiquetas que seleccionó se agregan a los costos de sus proveedores. Utilice estas etiquetas en Cloud Cost Management, incluyendo [Cloud Cost Explorer][7], paneles, [Cost Reports][8], [monitores][9] y [presupuestos][10].

## Cómo se asignan los costos del gateway {#how-gateway-costs-are-allocated}

Las reglas de asignación del gateway comparan el uso de tokens de su gateway con el uso de tokens reportado por el proveedor para el mismo contexto de facturación. Para cada modelo y día, la **cobertura** es la división de los tokens del gateway entre los tokens reportados por el proveedor. Por ejemplo, 80 000 tokens de salida reportados por su gateway de un total de 100 000 tokens de salida reportados por el proveedor equivalen a un 80 % de cobertura.

- La parte cubierta del costo se divide entre las etiquetas que seleccionó en proporción al uso de tokens de cada valor de etiqueta.
- La parte restante del costo se atribuye a `uninstrumented`. Esto representa el gasto en el contexto de facturación que su gateway no reportó, como las solicitudes que omiten el gateway.
- La cobertura tiene un límite del 100 %. Si su gateway reporta más tokens que el proveedor, todo el costo se divide entre las etiquetas seleccionadas.
- Si el proveedor no reporta uso de tokens para un modelo en un día determinado, esos costos no se asignan.

## Administrar reglas de asignación de gateway {#manage-gateway-allocation-rules}

Las reglas creadas por el flujo **Connect your AI Gateway** aparecen en la sección **AI Gateway Rules** de la página [Custom Allocation Rules][1], agrupadas por proveedor. Puede ver o eliminar reglas de gateway, pero no puede editarlas ni deshabilitarlas. Para cambiar una configuración de gateway, elimine sus reglas y ejecute el flujo **Connect your AI Gateway** nuevamente.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/cloud_cost_management/allocation/custom_allocation_rules/?tab=even
[2]: /es/cloud_cost_management/setup/saas_costs/?tab=anthropic#configure-your-saas-accounts
[3]: /es/cloud_cost_management/setup/saas_costs/?tab=openai#configure-your-saas-accounts
[4]: /es/llm_observability/
[5]: /es/integrations/litellm/
[6]: https://app.datadoghq.com/cost/summarize/ai-costs
[7]: https://app.datadoghq.com/cost/explorer
[8]: /es/cloud_cost_management/reporting
[9]: /es/cloud_cost_management/cost_changes/monitors
[10]: /es/cloud_cost_management/planning/budgets
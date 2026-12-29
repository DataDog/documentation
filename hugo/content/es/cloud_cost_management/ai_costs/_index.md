---
description: Obtenga visibilidad unificada del gasto en IA entre proveedores, normalice
  los datos de costos y atribuya el uso a usuarios y equipos.
further_reading:
- link: /cloud_cost_management/
  tag: Documentación
  text: Cloud Cost Management
- link: /cloud_cost_management/setup/saas_costs
  tag: Documentación
  text: Costos de SaaS e IA
- link: /cloud_cost_management/allocation/custom_allocation_rules
  tag: Documentación
  text: Reglas de asignación personalizadas
- link: /cloud_cost_management/ai_costs/ai_gateway_allocation
  tag: Documentación
  text: Asignación de AI Gateway
- link: /cloud_cost_management/allocation/tag_pipelines
  tag: Documentación
  text: Tag Pipelines
- link: /cloud_cost_management/reporting
  tag: Documentación
  text: Informes
- link: /cloud_cost_management/cost_changes/monitors
  tag: Documentación
  text: Cloud Cost Monitors
- link: /cloud_cost_management/planning/budgets
  tag: Documentación
  text: Presupuestos
- link: /cloud_cost_management/planning/forecasting
  tag: Documentación
  text: Pronóstico
- link: https://www.datadoghq.com/blog/cloud-cost-management-ai-costs/
  tag: Blog
  text: Atribuya los costos de IA entre proveedores con Datadog Cloud Cost Management
- link: https://www.datadoghq.com/blog/making-agentic-token-costs-visible-in-production/
  tag: Blog
  text: Hacer visibles los costos de tokens de agentes en producción
- link: https://www.datadoghq.com/blog/cloud-cost-skill-bits-chat/
  tag: Blog
  text: Responda cualquier pregunta sobre costos más rápido con la habilidad Cloud
    Cost en Bits Chat.
- link: https://www.datadoghq.com/blog/how-datadog-saves-money-by-optimizing-ai-usage/
  tag: Blog
  text: Cómo Datadog ahorra más de $1 millón cada mes optimizando el uso de IA
- link: https://www.datadoghq.com/blog/federal-agencies-ai-spend-cloud-cost-management/
  tag: Blog
  text: 'Más allá de la era de la IA de $1: Cómo las agencias federales pueden construir
    la evidencia para las renovaciones del año fiscal 2027'
- link: https://www.datadoghq.com/blog/cursor-cloud-cost-management/
  tag: Blog
  text: Administre los costos de Cursor con Datadog Cloud Cost Management
- link: https://www.datadoghq.com/blog/control-ai-costs-evaluate-ai-roi/
  tag: Blog
  text: Controle los costos de IA y evalúe el ROI de IA con Datadog Cloud Cost Management
title: Costos de IA
---
## Descripción general {#overview}

AI Costs en Cloud Cost Management ofrece a los equipos de FinOps e ingeniería un destino unificado para analizar el gasto en IA entre proveedores, incluidos Amazon Bedrock, Amazon SageMaker, Anthropic, Azure Foundry, ChatGPT Enterprise, Databricks Mosaic AI, GitHub Copilot, Google Gemini, Grok Build, Kiro, OpenAI, Snowflake AI y Vertex AI. Visualice el gasto total en IA junto con sus costos de infraestructura en la nube existentes, analícelo con etiquetas normalizadas, rastree anomalías de costos, identifique oportunidades de optimización y atribuya el uso a los usuarios y claves de API específicos que lo generan.

## Requisitos previos {#prerequisites}

Para usar Costos de IA, debe tener configurado al menos uno de los siguientes proveedores compatibles para [Cloud Cost Management][1]:

| Proveedor de IA | Método de configuración |
|---|---|
| Amazon Bedrock | [Integración con AWS][2] |
| Amazon SageMaker | [Integración con AWS][2] |
| Anthropic (Enterprise y Platform) | [Integración de SaaS][3] |
| Azure Foundry (Models y Tools) | [Integración de Azure][18] |
| ChatGPT Enterprise | [Integración de SaaS][22] |
| Google Gemini  | [Integración con Google Cloud][4] |
| Kiro | [Integración de AWS][2] |
| OpenAI (solo la plataforma)     | [Integración de SaaS][5] |
| Vertex AI  | [Integración con Google Cloud][4] |
| GitHub Copilot | [GitHub Copilot][15] |
| Grok Build | [Grok Build][16] |
| Databricks Mosaic AI     | [Integración de SaaS][19] |
| Snowflake AI | [Integración de SaaS][21] |

## Resumen de costos de IA {#ai-cost-summary}

Después de conectar sus proveedores de IA, navegue a [**Cloud Cost** > **Summarize** > **AI**][6] para visualizar la página de resumen de costos de IA.

{{< img src="cloud_cost/ai_costs/ccm-ai-costs-overview.png" alt="El panel de resumen de costos de IA, que muestra las tendencias de gasto diario durante un período de un mes, una lista de los principales impulsores de costos y un gráfico de anomalía." responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

La página de resumen de costos de IA proporciona:

- **Costo total de IA**: Costo de IA agregado y cambio de costo durante el período de tiempo seleccionado.
- **Costo diario de IA**: Tendencias de costos diarios en los proveedores seleccionados durante el período de tiempo seleccionado. Use el menú desplegable **Filter to** para definir qué proveedores aparecen en el gráfico.
- **Principales impulsores de costos**: Los modelos, proyectos, servicios y usuarios que generan la mayor parte del gasto.
- **Anomalías de costos de IA activas**: [Anomalías][7] de costos detectadas de forma proactiva en todos los proveedores conectados. Seleccione una anomalía para abrir un panel lateral con más detalles y opciones para realizar más acciones.
- **Recomendaciones de costos de IA**: [Recomendaciones][17] de costos y oportunidades de optimización detectadas en todos los proveedores conectados. Seleccione una recomendación para abrir un panel lateral con más detalles y opciones para realizar más acciones.
- **Paneles de costos de IA**: Plantillas de panel listas para usar para cada proveedor compatible, que combinan datos de costos con señales de uso como el consumo de tokens, la distribución de modelos y el análisis de usuario.

## Etiquetas de IA normalizadas {#normalized-ai-tags}

Los datos de costos de IA de todos los proveedores compatibles se normalizan en un conjunto coherente de etiquetas. Utilice estas etiquetas para filtrar, agrupar, comparar y planificar el gasto en IA en paneles, [monitores][8], [presupuestos][9], [pronósticos][10] y otras herramientas de Datadog. Utilice [Cloud Cost Explorer][11] para consultar y comparar el gasto entre proveedores sin necesidad de escribir lógica por proveedor.

Las siguientes etiquetas están disponibles para todos los proveedores de IA compatibles:

| Nombre de la etiqueta&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; | Descripción de la etiqueta |
|---|---|
| `providername` | El proveedor de IA. |
| `ai_vendor` | El proveedor de IA y el plan al que pertenece el costo (por ejemplo, `amazon_bedrock`, `anthropic_enterprise` o `anthropic_platform`). |
| `model` | El identificador del modelo de IA (por ejemplo, `claude-opus-4-6`, `gpt-4.1`). |
| `model_name` | El nombre del modelo legible por humanos (por ejemplo, `Claude Opus 4.6`). |
| `token_direction` | Si los tokens se están consumiendo (entrada) o generando (salida) dentro de un servicio o aplicación. |
| `token_category` | La categoría específica de tokens consumidos, como tokens de entrada, tokens de salida o tokens relacionados con operaciones de almacenamiento en caché y búsqueda (por ejemplo, `cached input`, `cache write`, `standard input`, `output`). |
| `project` | El proyecto, espacio de trabajo o entorno al que pertenecen los costos de IA. |

## Atribuir el gasto de IA a las fuentes {#attribute-ai-spend-to-sources}

Cada proveedor reporta sus propias etiquetas que atribuyen el gasto de IA a los usuarios, claves de API, proyectos y otras fuentes que lo generaron. Para Anthropic y OpenAI, Datadog también agrega etiquetas a través de [reglas de asignación listas para usar (OOTB)][12], que no requieren configuración.

### Etiquetas específicas del proveedor {#provider-specific-tags}

Además de las [etiquetas de IA normalizadas](#normalized-ai-tags), cada proveedor reporta su propio conjunto de etiquetas. La página de resumen de costos de IA utiliza estas etiquetas para desglosar, filtrar y agrupar el gasto de cada proveedor. La columna de rótulo muestra el nombre con el que aparece la etiqueta en la página de resumen de costos de IA.

{{< tabs >}}
{{% tab "Amazon Bedrock" %}}

| Etiqueta | Rótulo | Descripción |
|---|---|---|
| `model_name` | Modelo | El modelo que generó el costo. |
| `project` | Proyecto | El proyecto al que pertenece el costo. |
| `aws_iam_principal_user` | Usuario de IAM | El usuario de IAM que realizó la solicitud. |
| `aws_iam_principal_session_name` | Nombre de sesión de IAM | El nombre de la sesión del rol de IAM que realizó la solicitud. |
| `aws_iam_principal_application_role` | Rol de aplicación de IAM | El rol de IAM que la aplicación asumió para realizar la solicitud. |

Las etiquetas de principal de IAM solo están disponibles cuando su [AWS Cost and Usage Report (CUR 2.0)][101] incluye datos de principal de IAM.

[101]: /es/cloud_cost_management/setup/aws/?tab=cloudformation#configure-the-cost-and-usage-report-settings

{{% /tab %}}
{{% tab "Amazon SageMaker" %}}

| Etiqueta | Rótulo | Descripción |
|---|---|---|
| `sagemaker_resource_type` | Tipo de recurso | El tipo de recurso de SageMaker que generó el costo (por ejemplo, `app`). |
| `sagemaker_resource_name` | Nombre del recurso | El nombre del recurso de SageMaker que generó el costo. |
| `sagemaker_app_type` | Tipo de aplicación | El tipo de aplicación de SageMaker. Disponible solo para recursos en los que `sagemaker_resource_type` es `app`. |
| `sagemaker_app_name` | Nombre de la aplicación | El nombre de la aplicación de SageMaker. Disponible solo para recursos en los que `sagemaker_resource_type` es `app`. |
| `sagemaker_component` | Componente | El componente de SageMaker que generó el costo. |

{{% /tab %}}
{{% tab "Anthropic" %}}

Anthropic informa un conjunto diferente de etiquetas para cada plan.

**Anthropic Enterprise**

| Etiqueta | Rótulo | Descripción |
|---|---|---|
| `model_name` | Modelo | El modelo que generó el costo. |
| `user_email` | Usuario | La dirección de correo electrónico del usuario que generó el costo. |
| `product` | Producto | El producto de Anthropic que generó el costo (por ejemplo, `claude_code`). |
| `context_window` | Ventana de contexto | El rango de tamaño de la ventana de contexto de la solicitud (por ejemplo, `tier_0-200k` o `tier_200k-1m`). |
| `speed` | Velocidad | El modo de velocidad de salida de la solicitud. |

**Anthropic Platform**

| Etiqueta | Rótulo | Descripción |
|---|---|---|
| `model_name` | Modelo | El modelo que generó el costo. |
| `api_key_name` | Nombre de la clave de API | El nombre de la clave de API que realizó la solicitud. |
| `workspace_name` | Espacio de trabajo | El espacio de trabajo de Anthropic al que pertenece el costo. |
| `context_window` | Ventana de contexto | El rango de tamaño de la ventana de contexto de la solicitud (por ejemplo, `tier_0-200k` o `tier_200k-1m`). |
| `service_tier` | Nivel de servicio | El nivel de servicio que procesó la solicitud (por ejemplo, `Standard`). |
| `cost_type` | Tipo de costo | El tipo de cargo (por ejemplo, `tokens`). |

**Etiquetas adicionales**

Las siguientes etiquetas de Anthropic no se muestran en la página de resumen de costos de IA, pero están disponibles para filtrar y agrupar en Cloud Cost Management:

| Etiqueta | Descripción |
|---|---|
| `api_key_id` | El identificador único de la clave de API que realizó la solicitud. |
| `model` | Un alias para `model_id`, proporcionado para mantener la coherencia con las métricas de uso. |
| `model_id` | El identificador canónico del modelo de Anthropic (por ejemplo, `claude-opus-4-6`). |
| `org_id` | El identificador único de la organización de Anthropic. |
| `org_name` | Una versión normalizada por etiqueta del nombre de la organización de Anthropic. |
| `user_id` | El identificador único del usuario que generó el costo. |
| `user_name` | El nombre del usuario que generó el costo. |
| `workspace_id` | El identificador único del espacio de trabajo de Anthropic. |

{{% /tab %}}
{{% tab "Azure Foundry" %}}

El gasto de Azure Foundry se divide en Foundry Models, que cubre la categoría de medidor `Foundry Models`, y Foundry Tools, que cubre todas las demás categorías de medidores de IA.

**Azure Foundry Models**

| Etiqueta | Rótulo | Descripción |
|---|---|---|
| `model_name` | Modelo | El modelo que generó el costo. |
| `resourcegroupname` | Grupo de recursos | El grupo de recursos de Azure al que pertenece el costo. |
| `metercategory` | Categoría | La categoría de medidor de Azure del cargo (por ejemplo, `Foundry Models`). |
| `metersubcategory` | Subcategoría | La subcategoría del medidor de Azure del cargo. |

**Azure Foundry Tools**

| Etiqueta | Rótulo | Descripción |
|---|---|---|
| `resourcegroupname` | Grupo de recursos | El grupo de recursos de Azure al que pertenece el costo. |
| `metercategory` | Categoría | La categoría del medidor de Azure del cargo (por ejemplo, `Foundry Tools` o `Cognitive Services`). |
| `metersubcategory` | Subcategoría | La subcategoría del medidor de Azure del cargo. |

{{% /tab %}}
{{% tab "ChatGPT Enterprise" %}}

Los costos de ChatGPT Enterprise son estimaciones.

La Costs API de OpenAI informa los costos de uso, incluido un monto estimado en USD para el uso cuyo precio se expresa en créditos, en lugar de los montos finales de la factura. Debido a que estos costos son estimaciones, no cuentan para el gasto que Datadog factura por Cloud Cost Management.

| Etiqueta | Nombre | Descripción |
|---|---|---|
| `model_name` | Modelo | El modelo que generó el costo. |
| `user_email` | Usuario | La dirección de correo electrónico del usuario que generó el costo. |
| `product` | Producto | El producto de ChatGPT que generó el costo (por ejemplo, `ChatGPT`, `codex` o `Work`). |
| `surface` | Superficie | La superficie de ChatGPT donde ocurrió la actividad (por ejemplo, `chatgpt`, `codex` o `Workspace Agents`). |
| `agent_name` | Agent | El nombre del Workspace Agent que generó el costo. Disponible solo para el uso de Workspace Agents. |
| `service_tier` | Nivel de servicio | El nivel de servicio que procesó la solicitud (por ejemplo, `standard` o `codex_fast`). |
| `reasoning` | Razonamiento | El esfuerzo de razonamiento de la solicitud (por ejemplo, `low`, `medium` o `high`). |

**Etiquetas adicionales**

Las siguientes etiquetas de ChatGPT Enterprise no se muestran en la página de resumen de costos de IA, pero están disponibles para filtrar y agrupar en Cloud Cost Management:

| Etiqueta | Descripción |
|---|---|
| `agent_id` | El identificador único del Workspace Agent que generó el costo. |
| `billing_mode` | Si el uso se cobró en créditos o directamente en dólares estadounidenses (`credits` o `usd`). |
| `client` | El cliente donde ocurrió la actividad (por ejemplo, `web`, `desktop_app` o `cli`). |
| `model` | El identificador del modelo de OpenAI (por ejemplo, `gpt-5.6-sol`). |
| `organization_id` | El identificador único de la organización de OpenAI. |
| `sku` | La SKU de facturación de ChatGPT del cargo. |
| `user_id` | El identificador único del usuario que generó el costo. |

{{% /tab %}}
{{% tab "Grok Build" %}}

| Etiqueta | Nombre | Descripción |
|---|---|---|
| `model_name` | Modelo | El modelo que generó el costo. |
| `user_email` | Usuario | La dirección de correo electrónico del usuario que generó el costo. |
| `max_mode` | Max Mode | Si la solicitud utilizó Max Mode de Grok Build. |
| `is_headless` | Headless Mode | Si la solicitud se ejecutó en modo sin interfaz, sin el editor de Grok Build. |
| `billing_group` | Grupo de facturación | El grupo de facturación de Grok Build al que pertenece el usuario. |

{{% /tab %}}
{{% tab "Databricks Mosaic AI" %}}

| Etiqueta | Nombre | Descripción |
|---|---|---|
| `billing_origin_product` | Producto de origen de facturación | El producto de Databricks que generó el costo (por ejemplo, `MODEL_SERVING` o `VECTOR_SEARCH`). |
| `model_name` | Modelo | El modelo que generó el costo. |
| `workspace_name` | Espacio de trabajo | El espacio de trabajo de Databricks al que pertenece el costo. |

{{% /tab %}}
{{% tab "Gemini" %}}

| Etiqueta | Nombre | Descripción |
|---|---|---|
| `model_name` | Modelo | El modelo que generó el costo. |
| `project` | Proyecto | El proyecto de Google Cloud al que pertenece el costo. |

{{% /tab %}}
{{% tab "GitHub Copilot" %}}

| Etiqueta | Nombre | Descripción |
|---|---|---|
| `model_name` | Modelo | El modelo que generó el costo. |
| `user_email` | Usuario | La dirección de correo electrónico del usuario que generó el costo. |
| `copilot_user` | Usuario de GitHub | El nombre de usuario de GitHub de la persona que generó el costo. |
| `organization_name` | Organización | La organización de GitHub a la que pertenece el costo. |
| `repository_name` | Repositorio | El repositorio de GitHub al que pertenece el costo. |

Las etiquetas `user_email` y `copilot_user` solo están disponibles cuando la integración de GitHub Costs está conectada a una cuenta empresarial de GitHub. Si la integración está conectada a una sola organización de GitHub, los costos de Copilot no se desglosan por usuario. Para obtener más información, consulte las [instrucciones de configuración de GitHub][101].

**Etiquetas adicionales**

Las siguientes etiquetas de GitHub Copilot no se muestran en la página de resumen de costos de IA, pero están disponibles para filtrar y agrupar en Cloud Cost Management:

| Etiqueta | Descripción |
|---|---|
| `copilot_user_email` | La dirección de correo electrónico o la identidad de inicio de sesión único SAML que GitHub reporta para el usuario. |
| `copilot_user_email_source` | La fuente de la dirección de correo electrónico en `copilot_user_email`: `verified_domain` para un correo electrónico de un dominio verificado, o `saml_name_id` para una identidad de inicio de sesión único SAML. |
| `copilot_user_name` | El nombre para mostrar en GitHub del usuario que generó el costo. Disponible solo si el usuario ha configurado un nombre para mostrar. |
| `model` | El modelo de Copilot según lo reporta GitHub, incluido el modo de selección de modelo (por ejemplo, `Auto: Claude Opus 4.6`). |

`user_email` copia `copilot_user_email` en la misma etiqueta de usuario que utilizan otros proveedores de IA, y solo se establece cuando `copilot_user_email` es una dirección de correo electrónico en lugar de una identidad de inicio de sesión único SAML en otro formato. `copilot_user_name` es el nombre para mostrar del usuario (por ejemplo, `Jane Doe`), mientras que `copilot_user` es su nombre de usuario de GitHub (por ejemplo, `jdoe`).

[101]: /es/cloud_cost_management/setup/saas_costs/?tab=github#setup

{{% /tab %}}
{{% tab "Kiro" %}}

| Etiqueta | Nombre | Descripción |
|---|---|---|
| `user_email` | Usuario | La dirección de correo electrónico del usuario de IAM Identity Center que posee la suscripción a Kiro. |
| `plan` | Plan | El plan de suscripción a Kiro. Se establece solo en los costos de suscripción. |

Kiro factura suscripciones y créditos por usuario, por lo que sus costos no llevan etiquetas de modelo o token.

**Etiquetas adicionales**

Las siguientes etiquetas de Kiro no se muestran en la página de resumen de costos de IA, pero están disponibles para filtrar y agrupar en Cloud Cost Management:

| Etiqueta | Descripción |
|---|---|
| `user_id` | El ID de usuario de IAM Identity Center del usuario que posee la suscripción a Kiro. |
| `user_name` | El nombre de usuario de IAM Identity Center del usuario que posee la suscripción a Kiro. |

Las etiquetas `user_email` y `user_name` requieren que la [recopilación de recursos][102] esté habilitada para la cuenta de AWS que aloja su instancia de IAM Identity Center. Sin ella, los costos de Kiro se desglosan solo por `user_id`.

[102]: /es/integrations/amazon_web_services/#resource-collection

{{% /tab %}}
{{% tab "OpenAI" %}}

| Etiqueta | Nombre | Descripción |
|---|---|---|
| `model_name` | Modelo | El modelo que generó el costo. |
| `user_email` | Usuario | La dirección de correo electrónico del usuario que generó el costo. |
| `project` | Proyecto | El proyecto de OpenAI al que pertenece el costo. |
| `api_key_name` | Nombre de la clave de API | El nombre de la clave de API que realizó la solicitud. |

**Etiquetas adicionales**

Las siguientes etiquetas de OpenAI no se muestran en la página de resumen de costos de IA, pero están disponibles para filtrar y agrupar en Cloud Cost Management:

| Etiqueta | Descripción |
|---|---|
| `account_id` | El identificador único de la cuenta de OpenAI. |
| `account_name` | El nombre de la cuenta de OpenAI. |
| `api_key_id` | El identificador único de la clave de API que realizó la solicitud. |
| `batch` | Si la solicitud utilizó la Batch API de OpenAI. |
| `endpoint` | El punto de conexión de la API de OpenAI al que se envió la solicitud. |
| `model` | El identificador del modelo de OpenAI (por ejemplo, `gpt-4.1`). |
| `org_id` | El identificador único de la organización de OpenAI. |
| `project_id` | El identificador único del proyecto de OpenAI. |
| `project_name` | El nombre del proyecto de OpenAI. |
| `user_id` | El identificador único del usuario que generó el costo. |

{{% /tab %}}
{{% tab "Snowflake AI" %}}

| Etiqueta | Nombre | Descripción |
|---|---|---|
| `account_name` | Cuenta | La cuenta de Snowflake a la que pertenece el costo. |

{{% /tab %}}
{{% tab "Vertex AI" %}}

| Etiqueta | Nombre | Descripción |
|---|---|---|
| `model_name` | Modelo | El modelo que generó el costo. |
| `project` | Proyecto | El proyecto de Google Cloud al que pertenece el costo. |

{{% /tab %}}
{{< /tabs >}}

### Asignar etiquetas a equipos {#map-tags-to-teams}

Configure [Tag Pipelines][13] para asignar etiquetas específicas del proveedor (como `user_email`) a equipos, servicios o unidades de negocio para informes agregados:

{{< img src="cloud_cost/ai_costs/ccm-tag-pipeline-ai-costs.png" alt="La página de Configuración de reglas de Tag Pipelines, que muestra los valores de user_email asignados a valores de equipo a través de una tabla de referencia existente, y opciones adicionales de asignación de etiquetas." responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

Después de la asignación, el gasto atribuido aparece en los paneles específicos del proveedor y en los [Cost Reports][14]:

{{< img src="cloud_cost/ai_costs/ccm-anthropic-ai-cost-reporting.png" alt="Un panel específico del proveedor con un gráfico de barras apiladas que muestra el gasto diario del proveedor atribuido por equipo y nombre de modelo, y una lista de resumen de las atribuciones de gasto." responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

### Asignar el gasto compartido de la puerta de enlace de IA {#allocate-shared-ai-gateway-spend}

Si sus equipos envían solicitudes de LLM a través de una puerta de enlace de IA compartida, puede dividir ese gasto entre los equipos, usuarios o servicios que enviaron las solicitudes. Para obtener más información, consulte [AI Gateway Allocation][20].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/cloud_cost_management/
[2]: /es/cloud_cost_management/setup/aws
[3]: /es/cloud_cost_management/setup/saas_costs/?tab=anthropic#configure-your-saas-accounts
[4]: /es/cloud_cost_management/setup/google_cloud
[5]: /es/cloud_cost_management/setup/saas_costs/?tab=openai#configure-your-saas-accounts
[6]: https://app.datadoghq.com/cost/summarize/ai-costs
[7]: /es/cloud_cost_management/cost_changes/anomalies/
[8]: /es/cloud_cost_management/cost_changes/monitors
[9]: /es/cloud_cost_management/planning/budgets
[10]: /es/cloud_cost_management/planning/forecasting
[11]: https://app.datadoghq.com/cost/explorer
[12]: /es/cloud_cost_management/allocation/custom_allocation_rules/?tab=even
[13]: /es/cloud_cost_management/allocation/tag_pipelines
[14]: /es/cloud_cost_management/reporting
[15]: /es/cloud_cost_management/setup/saas_costs/?tab=github#configure-your-saas-accounts
[16]: /es/cloud_cost_management/setup/saas_costs/?tab=grokbuild#configure-your-saas-accounts
[17]: /es/cloud_cost_management/recommendations
[18]: /es/cloud_cost_management/setup/azure/?tab=terraform
[19]: /es/cloud_cost_management/setup/saas_costs/?tab=databricks#configure-your-saas-accounts
[20]: /es/cloud_cost_management/ai_costs/ai_gateway_allocation
[21]: /es/cloud_cost_management/setup/saas_costs/?tab=snowflake#configure-your-saas-accounts
[22]: /es/cloud_cost_management/setup/saas_costs/?tab=chatgptenterprise#configure-your-saas-accounts
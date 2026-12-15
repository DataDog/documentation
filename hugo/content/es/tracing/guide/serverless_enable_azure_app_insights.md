---
description: Lleve sus trazas distribuidas de Azure Application Insights a Datadog
  APM sin necesidad de volver a instrumentar su aplicación.
further_reading:
- link: /integrations/azure/
  tag: Documentación
  text: Integración con Microsoft Azure
title: Integración con Azure App Insights
---
{{< callout url="https://www.datadoghq.com/product-preview/azure-app-insights-integration/" header="Únase a la vista previa" >}}
La integración con Azure App Insights está en vista previa. Utilice este formulario para solicitar acceso.
{{< /callout >}}

## Descripción general {#overview}

Lleve sus trazas distribuidas de Azure Application Insights a Datadog APM. Datadog convierte las trazas de App Insights en spans de APM y enriquece los spans de los servicios compatibles con metadatos de recursos de Azure.

{{< img src="tracing/guide/serverless_enable_azure_app_insights/app-insights-azure-fn-example.png" alt="Una traza de Azure Application Insights mostrada en el flame graph de Datadog APM, con metadatos de recursos de Azure visibles en el span seleccionado." style="width:100%;" >}}

La integración lee los registros de App Insights reenviados a Datadog como registros y emite spans de APM a partir de ellos. No se requieren cambios en el código ni en la instrumentación de su aplicación.

## Cómo funciona {#how-it-works}

Cuando Application Insights está habilitado en sus cargas de trabajo y sus registros de Azure fluyen hacia Datadog, Datadog:

1. Lee los registros de App Insights de sus registros de Azure reenviados.
2. Convierte cada operación de App Insights en un span de Datadog APM, preservando las relaciones padre-hijo tanto en el formato jerárquico heredado Request-Id como en W3C Trace Context.
3. Enriquece los spans para [servicios de Azure compatibles](#supported-azure-services) con metadatos de recursos de Azure, incluyendo el grupo de recursos, la suscripción, la región y las etiquetas de recursos.

Después de la conversión, los spans se comportan como cualquier otro span de Datadog APM. Aparecen en la misma vista de cascada, admiten la búsqueda de trazas y se correlacionan con sus registros y métricas.

## Solicitar acceso {#request-access}

La integración con Azure App Insights está en vista previa. Para solicitar acceso, regístrese a través del [formulario de vista previa][4]. El equipo de Datadog responde en el plazo de una semana para confirmar el acceso. Una vez que Datadog confirme el acceso, la opción **Azure Application Insights** aparecerá en la página **Generate APM Traces**. Para habilitar la generación de trazas, siga los pasos de la sección [Setup](#set-up-the-azure-app-insights-integration).

## Configure la integración con Azure App Insights {#set-up-the-azure-app-insights-integration}

Para configurar la integración con Azure App Insights, complete los siguientes pasos:

1. **Habilite Azure Application Insights** en las cargas de trabajo de Azure que desea rastrear, utilizando el SDK clásico de Application Insights. Si su carga de trabajo utiliza [Azure Monitor OpenTelemetry Distro][5], consulte [OpenTelemetry en Datadog][6] en su lugar.
2. **Configure [Azure Automated Log Forwarding][2]** para reenviar los registros de Azure App Insights a Datadog. Confirme que la recopilación de métricas y recursos esté habilitada en la [integración con Microsoft Azure][1], para que los spans puedan enriquecerse con metadatos de recursos de Azure.
3. **Habilite la generación de trazas** en Datadog. Esta configuración solo está disponible después de que Datadog confirme su acceso a la vista previa. Consulte la sección [Request access](#request-access).
   1. Vaya a [**Logs** > **Configuration** > **Generate APM Traces**][7].
   2. En la fila **Azure Application Insights**, haga clic en **Set Up**.
   3. Active **Generate traces** y, a continuación, haga clic en **Save**.

{{% serverless/log_to_trace_indexing_note %}}

## Servicios de Azure compatibles {#supported-azure-services}

Datadog enriquece los spans convertidos con metadatos de recursos de Azure para los siguientes servicios:

- Azure Functions
- Azure App Service
- Azure Storage
- Azure Cosmos DB
- Azure API Management
- Azure Cache for Redis

Las trazas de otros servicios de Azure se convierten en spans de APM, pero sin el enriquecimiento de metadatos de recursos de Azure.

## Limitaciones {#limitations}

- **Estado de vista previa.** La integración se encuentra en vista previa con un grupo limitado de socios de diseño. El acceso se otorga después de registrarse a través del formulario de vista previa.
- **Sin muestreo de trazas.** Datadog convierte el 100% de los registros entrantes de Application Insights en trazas. Datadog no admite muestreo para estas trazas. Para reducir el volumen de trazas, configure el [muestreo en Application Insights][8].
- **El enriquecimiento de metadatos de recursos es específico del servicio.** Los spans para servicios de Azure fuera de la [lista compatible](#supported-azure-services) se convierten, pero no se enriquecen con metadatos de recursos de Azure.
- **La jerarquía de trazas de formato mixto depende de los enlaces de span.** Algunas cargas de trabajo de Azure emiten una combinación del formato jerárquico heredado Request-Id y W3C Trace Context. Datadog conecta ambos formatos con [enlaces de span][3], para que pueda navegar entre trazas relacionadas.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/integrations/azure/
[2]: /es/logs/guide/azure-automated-log-forwarding/
[3]: /es/tracing/trace_collection/span_links/
[4]: https://www.datadoghq.com/product-preview/azure-app-insights-integration/
[5]: https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable
[6]: /es/opentelemetry/
[7]: https://app.datadoghq.com/logs/apm-traces#azure_app_insights
[8]: https://learn.microsoft.com/en-us/previous-versions/azure/azure-monitor/app/sampling-classic-api
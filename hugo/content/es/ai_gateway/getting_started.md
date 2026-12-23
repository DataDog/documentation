---
description: Conecte un proveedor, autentíquese, envíe su primera solicitud de modelo
  y verifíquela en Agent Observability.
further_reading:
- link: /ai_gateway/
  tag: Documentación
  text: AI Gateway
title: Comience con AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway está en versión preliminar.
{{< /callout >}}

## Requisitos previos {#prerequisites}

- Acceso a la versión preliminar de AI Gateway para su organización de Datadog.
- Un rol de Datadog con los permisos `ai_gateway_config_read` y `ai_gateway_config_write` para configurar proveedores, reglas de enrutamiento, presupuestos y límites de tasa de AI Gateway.
- Una [cuenta de integración][1] de proveedor para un proveedor admitido, como OpenAI, Azure OpenAI, Anthropic, Amazon Bedrock o Vertex AI. [Ver todos los proveedores admitidos](/ai_gateway/providers/#choose-a-provider-account).
- Una credencial para el usuario o la cuenta de servicio que envía las solicitudes. El principal y el contexto de la credencial deben permitir `ai_gateway_usage`, y una política de acceso a modelos o la política predeterminada deben permitir el modelo o la regla de enrutamiento solicitados. Consulte [Autenticar solicitudes](/ai_gateway/requests/#authenticate-requests) y [Controlar el acceso a modelos](/ai_gateway/access_control/).

## Agregar un proveedor {#add-a-provider}

[Conecte un proveedor](/ai_gateway/providers/#add-a-provider) y revise los modelos disponibles a través de su cuenta de integración.

## Autenticar solicitudes {#authenticate-requests}

[Elija un token de acceso personal o un token de acceso de servicio](/ai_gateway/requests/#authenticate-requests). El emisor y el contexto de la credencial deben permitir `ai_gateway_usage`, y una [política de acceso a modelos](/ai_gateway/access_control/) debe permitir el modelo o la regla de enrutamiento solicitados.

## Enviar una solicitud {#send-a-request}

El selector {{< ui >}}Datadog Site{{< /ui >}} en esta página actualiza el servidor. Envíe solicitudes a la URL base de AI Gateway para su [sitio de Datadog][12] ({{< region-param key="dd_site_name" >}}):

```text
https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1
```

Pase el modelo como `<PROVIDER_SLUG>/<MODEL_ID>` en el campo `model`. El siguiente ejemplo utiliza la OpenAI Responses API:

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/responses" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
  -d '{"model": "<PROVIDER_SLUG>/<MODEL_ID>", "input": "Woof!"}'
```

## Verifique la solicitud {#verify-the-request}

1. Revise la respuesta HTTP y confirme el modelo que atendió la solicitud.
2. Vaya a [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][3] para ver las solicitudes, los tokens, el gasto, los errores y la latencia para el rango de tiempo seleccionado.
3. Para inspeccionar el tramo de AI Gateway, abra [Agent Observability traces][4], que muestra la aplicación `datadog-ai-gateway`. De forma predeterminada, todas las traces de AI Gateway aparecen en esa aplicación. Para cambiar esto, envíe el encabezado de solicitud `x-dd-tag-ml_app: <VALUE>`. El contenido registrado en el tramo depende de su configuración de [captura de datos](/ai_gateway/security/#configure-data-capture).

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/integrations/
[3]: https://app.datadoghq.com/llm/gateway
[4]: https://app.datadoghq.com/llm/traces?query=%40ml_app%3Adatadog-ai-gateway
[12]: /es/getting_started/site/
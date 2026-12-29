---
aliases:
- /es/observability_pipelines/destinations/cloudprem/
description: Aprenda a enviar registros a Datadog BYOC (Bring Your Own Cloud) for
  Logs utilizando el Observability Pipelines Worker.
disable_toc: false
products:
- icon: logs
  name: Registros
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Destino de Datadog BYOC for Logs
---
{{< product-availability >}}

## Descripción general {#overview}

Utilice el destino de BYOC (Bring Your Own Cloud) for Logs de Observability Pipelines para enviar registros a Datadog BYOC for Logs.


## Requisitos previos {#prerequisites}

Se requiere un clúster de BYOC for Logs en ejecución para recibir registros. Para una implementación de Operator, cree primero la canalización y su destino, luego implemente el clúster y el Worker administrado con el ID de la canalización. Para un Worker administrado por separado, implemente el clúster y obtenga su punto de conexión de ingesta antes de instalar el Worker. Consulte las [guías de instalación de BYOC for Logs][3].

## Configuración {#setup}

Configure el destino de BYOC for Logs cuando [configure una canalización][4]. Puede configurar una canalización en la [interfaz de usuario][1], utilizando la [API][5] o con [Terraform][6]. Los pasos de esta sección se configuran en la interfaz de usuario.

### Configuración opcional {#optional-settings}

#### Habilite TLS {#enable-tls}

<div class="alert alert-danger">Para Secrets Management: ingrese solo los identificadores de la contraseña de la clave TLS. <b>No</b> ingrese los valores reales.</div>

{{% observability_pipelines/tls_settings %}}
- (Opcional) Ingrese el nombre del servidor para la verificación del certificado TLS.

{{% observability_pipelines/secrets_env_var_note %}}

#### Almacenamiento en búfer {#buffering}

Después de seleccionar el destino de BYOC for Logs en la pipeline UI, puede configurar el almacenamiento en búfer.

{{% observability_pipelines/destination_buffer %}}

{{< img src="observability_pipelines/destinations/cloudprem_settings.png" alt="La configuración del destino de BYOC for Logs" style="width:35%;" >}}

## Valores predeterminados de Secret {#secret-defaults}

Para un Worker administrado por un `DatadogBYOCCluster`, el Operator proporciona el punto de conexión del indexador de BYOC for Logs, el sitio de Datadog y la clave de API compartida. Configure el destino de la canalización antes de la implementación, luego proporcione el ID de la canalización en `spec.components.pipelines[].pipelineID`. Las siguientes opciones de configuración manual del punto de conexión se aplican a los Workers independientes. Consulte [Instalar BYOC for Logs con el Datadog Operator][10].

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Gestión de secretos" %}}

- Identificador de la URL del punto de conexión de BYOC for Logs:
	- Hace referencia al punto de conexión de ingesta al que Observability Pipelines envía los registros.
	- En su administrador de secretos:
		- Defina la URL del clúster, como `http://byoc-logs.acme.internal:7280`. **Nota**: La URL debe incluir el puerto.
		- El Worker añade `/api/v2/logs` y `/api/v1/validate` a la URL del punto de conexión, por lo que estos puntos de conexión deben permitirse si utiliza reglas de reenvío o de firewall.
	- El identificador predeterminado es `DESTINATION_CLOUDPREM_ENDPOINT_URL`.
- Identificador de frase de contraseña TLS de BYOC for Logs (cuando TLS está habilitado):
	- El identificador predeterminado es `DESTINATION_CLOUDPREM_KEY_PASS`.

{{% /tab %}}

{{% tab "Variables de entorno" %}}

{{< img src="observability_pipelines/destinations/cloudprem_env_vars.png" alt="La página de instalación que muestra el campo de variable de entorno de BYOC for Logs" style="width:75%;" >}}

- URL del punto de conexión de BYOC for Logs
	- Observability Pipelines envía registros al punto de conexión de ingesta de BYOC for Logs. Defina la URL del clúster, como `http://byoc-logs.acme.internal:7280`. **Nota**: La URL debe incluir el puerto.
	- El Worker añade `/api/v2/logs` y `/api/v1/validate` a la URL del punto de conexión, por lo que estos puntos de conexión deben permitirse si utiliza reglas de reenvío o de firewall.
  - Se almacena como variable de entorno: `DD_OP_DESTINATION_CLOUDPREM_ENDPOINT_URL`.
- Frase de contraseña TLS de BYOC for Logs (cuando TLS está habilitado)
  - Se almacena como variable de entorno: `DD_OP_DESTINATION_CLOUDPREM_KEY_PASS`.

{{% /tab %}}
{{< /tabs >}}

## Métricas de salud {#health-metrics}

Para [métricas de componentes][7] y [métricas de búfer de destino][8] emitidas por todos los destinos, consulte la documentación de [Pipelines Usage Metrics][9]. Para filtrar o agrupar por métricas de destino de Datadog Logs, utilice la etiqueta `component_type:datadog_logs`.

## Cómo funciona el destino {#how-the-destination-works}

### Procesamiento por lotes de eventos {#event-batching}

Un lote de eventos se vacía cuando se cumple uno de estos parámetros. Consulte [Agrupamiento de eventos de destino][2] para obtener más información.

| Máximo de eventos | Tamaño máximo (MB) | Tiempo de espera (segundos)   |
|----------------|-------------------|---------------------|
| 1.000          | 4.25              | 5                   |

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /es/observability_pipelines/destinations/#event-batching
[3]: /es/byoc-logs/install/
[4]: /es/observability_pipelines/configuration/set_up_pipelines/
[5]: /es/api/latest/observability-pipelines/
[6]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[7]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[8]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#destination-buffer-metrics
[9]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[10]: /es/byoc-logs/install/datadog_operator/
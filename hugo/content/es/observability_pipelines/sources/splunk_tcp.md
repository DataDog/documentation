---
description: Aprenda a recopilar registros de Splunk Heavy o Universal Forwarders
  a través de TCP utilizando Observability Pipelines Worker.
disable_toc: false
products:
- icon: logs
  name: Registros
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Fuente Splunk Heavy o Universal Forwarders (TCP)
---
{{< product-availability >}}

## Descripción general {#overview}

Utilice la fuente Splunk Heavy y Universal Forwarders (TCP) de Observability Pipelines para recibir registros enviados a sus forwarders de Splunk.

## Requisitos previos {#prerequisites}

{{% observability_pipelines/prerequisites/splunk_tcp %}}

## Configuración {#setup}

<div class="alert alert-danger">Para la gestión de secretos: solo ingrese los identificadores para la dirección Splunk TCP y, si corresponde, la contraseña de la clave TLS. <b>No</b> ingrese los valores reales.</div>

Configure esta fuente cuando [configure una canalización][1]. Puede configurar una canalización en la [interfaz de usuario][2], utilizando la [API][3] o con [Terraform][4]. Las instrucciones de esta sección son para configurar la fuente en la interfaz de usuario.

Después de seleccionar la fuente Splunk TCP en la pipeline UI, ingrese el identificador para su dirección Splunk TCP. Si lo deja en blanco, se utiliza el [predeterminado](#secret-defaults).

{{% observability_pipelines/secrets_env_var_note %}}

### Configuración opcional {#optional-settings}

#### Duración máxima de la conexión {#maximum-connection-duration}

Ingrese el número máximo de segundos para mantener una conexión abierta. Si no se establece, las conexiones pueden permanecer abiertas indefinidamente.

#### Habilite TLS {#enable-tls}

{{% observability_pipelines/tls_settings %}}

{{% observability_pipelines/tls_settings_mtls %}}

### Configuración establecida con variables de entorno {#settings-configured-with-environment-variables}

#### Límite de conexiones {#connection-limit}

De forma predeterminada, la fuente Splunk TCP no limita el número de conexiones. Para establecer un número máximo de conexiones, configure la variable de entorno `DD_OP_SPLUNK_TCP_CONNECTION_LIMIT`. Si la variable no está configurada o se establece en `0`, no hay límite.

#### Longitud máxima de trama {#maximum-frame-length}

De forma predeterminada, la fuente Splunk TCP no limita el tamaño de un evento. Para evitar un consumo de memoria ilimitado, como el causado por conexiones mal formadas o conexiones que permanecen abiertas indefinidamente, configure la variable de entorno `DD_OP_SPLUNK_TCP_MAX_FRAME_LENGTH` con la longitud máxima de trama en bytes.

#### TCP keepalive {#tcp-keepalive}

TCP keepalive está habilitado de forma predeterminada con un tiempo de inactividad de 60 segundos. Esto ayuda a detectar conexiones interrumpidas cuando los clientes se desconectan sin cerrar la conexión. Para cambiar el tiempo de inactividad, configure la variable de entorno `DD_OP_SPLUNK_TCP_KEEPALIVE_TIME_SECS` con el número de segundos.

## Valores predeterminados de Secret {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Gestión de secretos" %}}

- Identificador de dirección TCP de Splunk:
	- Hace referencia a la dirección del socket, como `0.0.0.0:9997`, en la que Observability Pipelines Worker escucha para recibir registros del Splunk Forwarder.
	- El identificador predeterminado es `SOURCE_SPLUNK_TCP_ADDRESS`.
- Identificador de frase de contraseña TLS de TCP de Splunk (cuando TLS está habilitado):
	- El identificador predeterminado es `SOURCE_SPLUNK_TCP_KEY_PASS`.

{{% /tab %}}

{{% tab "Variables de entorno" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_tcp %}}

{{% /tab %}}
{{< /tabs >}}

{{% observability_pipelines/log_source_configuration/splunk_tcp %}}

[1]: /es/observability_pipelines/configuration/set_up_pipelines/
[2]: https://app.datadoghq.com/observability-pipelines
[3]: /es/api/latest/observability-pipelines/
[4]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
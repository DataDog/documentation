---
description: Utilice los SDK de servidor de Feature Flags de Datadog en entornos serverless
  con o sin un Datadog Agent.
further_reading:
- link: /feature_flags/server/
  tag: Documentación
  text: Feature Flags del lado del servidor
- link: /feature_flags/concepts/configuration_sources/
  tag: Concepto
  text: Fuentes de configuración del SDK del servidor
- link: /remote_configuration/
  tag: Documentación
  text: Remote Configuration
- link: /serverless/
  tag: Documentación
  text: Serverless Monitoring
title: Entornos serverless
---
## Descripción general {#overview}

Todos los SDK de servidor de Datadog admiten la entrega Agentless. El SDK carga la configuración desde la CDN administrada por Datadog a través de HTTPS y evalúa los flags localmente. No se requiere un Datadog Agent.

Utilice las [guías de introducción al SDK de servidor][1] para las versiones canónicas y la configuración mínima. Esta guía cubre el despliegue serverless y la entrega de eventos.

## Configure la entrega Agentless {#set-up-agentless-delivery}

1. Instale el SDK y el proveedor para el lenguaje. Java utiliza `dd-openfeature` independiente. .NET requiere instrumentación automática. PHP requiere la extensión nativa y un sidecar de subproceso.
2. Configure `DD_API_KEY` y `DD_ENV` en la aplicación antes del inicio. Si su organización utiliza un sitio distinto a `datadoghq.com`, configure `DD_SITE`.
3. Para PHP, configure `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` antes del inicio. Otras configuraciones nuevas no requieren ajustes de fuente ni de habilitación.
4. Inicialice el proveedor y espere la configuración inicial donde sea compatible. PHP espera durante su primera evaluación.

Almacene las claves de API en el administrador de secretos de la plataforma. Permita el tráfico HTTPS saliente hacia el servicio de configuración de flags de Datadog. Cada evaluación utiliza la configuración local; no envía una solicitud de configuración.

El SDK realiza sondeos cada 30 segundos de forma predeterminada. Conserva la última configuración aceptada durante errores temporales de entrega. Antes de que llegue la primera configuración, las evaluaciones devuelven los valores predeterminados proporcionados por el llamador.

Consulte [Fuentes de configuración][2] para conocer los ajustes del punto de conexión, el sondeo y el tiempo de espera. Consulte [Migrar una configuración de Remote Configuration existente][3] si la aplicación utiliza configuraciones de habilitación heredadas.

## Enviar telemetría de marcadores {#send-feature-flag-telemetry}

La configuración de flags, las exposiciones a experimentos, los eventos de evaluación agregados y las métricas OTLP utilizan rutas de entrega independientes.

| SDK | Exposiciones a experimentos | Eventos agregados de evaluación de flags | Ruta de eventos con entrega Agentless |
|---|---|---|---|
| Java | Compatible | Compatible | HTTPS directo; se puede usar un relay local compatible con el Java agent |
| Node.js | Compatible | Compatible | Prefiera un relay compatible; use HTTPS directo como respaldo |
| Python | Compatible | Compatible | Prefiera un relay compatible; use HTTPS directo como respaldo |
| .NET | Compatible | No compatible con versiones del proveedor hasta la 2.3.2 | Prefiera un relay compatible; use HTTPS directo como respaldo para exposiciones |
| Ruby | Compatible | Compatible | Prefiera un relay compatible; use HTTPS directo como respaldo |
| Go | Compatible | Compatible | Prefiera un relay compatible; use HTTPS directo como respaldo |
| PHP | Compatible | Compatible | Prefiera un relay compatible; use HTTPS directo como respaldo |

Estas capacidades se aplican a las [versiones de SDK documentadas][1]. La entrega directa de eventos utiliza la clave de API de la aplicación y el sitio de Datadog. Con la entrega mediante el Agent, los eventos pasan a través del Agent. Consulte [Eventos de evaluación del lado del servidor y privacidad][8] para conocer los controles de recopilación, el hashing de claves de segmentación, `DD_FLAGGING_EVALUATION_COUNTS_ENABLED` y los límites de entrega directa.

Las exposiciones a experimentos se generan solo para flags asociados con un experimento. Los eventos de evaluación agregados y la métrica OTLP `feature_flag.evaluations` separada son señales diferentes. Configure la métrica a través de [Métricas de evaluación de flags del lado del servidor][4]. La entrega Agentless no configura un exportador OTLP.

### Utilice un relay de telemetría local {#use-a-local-telemetry-relay}

`serverless-init` es un relay local opcional para rutas de eventos compatibles. No es una fuente de configuración de Feature Flags. Mantenga la fuente establecida en `agentless` para seguir utilizando la entrega Agentless.

Siga [Serverless Monitoring][5] para configurar un relay compatible para la plataforma. Utilice `serverless-init` 1.9.13 o posterior para la entrega de eventos EVP. Configure su clave de API y sitio por separado de las credenciales de la aplicación.

### Verifique la entrega de eventos {#verify-event-delivery}

1. Confirme que un flag conocido se evalúe a partir de la configuración recibida.
2. Evalúe un flag asociado con un experimento y confirme que el experimento reciba una exposición.
3. Si el lenguaje admite eventos de evaluación agregados, confirme que los datos de evaluación aparezcan en Datadog.
4. Si utiliza un relay local, verifique su conexión y los registros de reenvío.
5. Verifique la ruta OTLP por separado si la aplicación utiliza `feature_flag.evaluations`.

## Entrega mediante Agent {#agent-delivery}

Utilice esta ruta cuando la aplicación deba recibir la configuración de un Datadog Agent existente. `serverless-init` no reemplaza al Agent para Remote Configuration.

Configure la aplicación:

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
export DD_AGENT_HOST='<PRIVATE_AGENT_HOSTNAME_OR_IP>'
export DD_TRACE_AGENT_PORT=8126
export DD_ENV='<YOUR_ENVIRONMENT>'
```

Configure el Agent con su clave de API, sitio y Remote Configuration. La aplicación debe comunicarse con el Agent a través de una red privada. El Agent debe comunicarse con Datadog a través de HTTPS.

Para Java, cargue `dd-java-agent` 1.69.0 o posterior con `-javaagent`, junto con `dd-openfeature` 1.69.0 o posterior. Utilice el comando de Java o `JAVA_TOOL_OPTIONS` para establecer la opción de la JVM. Consulte [Java Remote Configuration][6].

## Consideraciones sobre el entorno de ejecución {#runtime-considerations}

- **Arranques en frío:** La inicialización bloqueante añade el tiempo necesario para recibir la configuración inicial. Utilice la inicialización en segundo plano si la aplicación puede proporcionar valores predeterminados durante el inicio.
- **Java:** El `dd-openfeature` independiente no requiere un Java agent ni una capa de rastreo para la entrega Agentless.
- **.NET:** El entorno de ejecución debe ser compatible con el profiler nativo de Datadog. El paquete del proveedor por sí solo es insuficiente.
- **Ruby:** Utilice un entorno de ejecución y una extensión nativa compatibles. Consulte [Requisitos de Ruby][7].
- **PHP:** El entorno de ejecución debe ser compatible con la extensión y el sidecar de subprocesos. Pase las variables de despliegue a los trabajadores de PHP antes del inicio.
- **Entornos de ejecución Edge:** Verifique que la plataforma sea compatible con el SDK seleccionado y sus dependencias nativas. Los entornos de ejecución exclusivos para navegadores no pueden utilizar el tracer provider de Node.js.

La entrega Agentless no está disponible para Datadog for Government. Utilice una fuente de configuración compatible para el sitio seleccionado.

## API pública y evaluación local {#public-api-and-local-evaluation}

La API pública de Feature Flags gestiona los flags y los entornos. Utilice el SDK de servidor para evaluar los flags localmente en lugar de consultar la API de gestión para cada solicitud de la aplicación.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/feature_flags/server/#getting-started
[2]: /es/feature_flags/concepts/configuration_sources/
[3]: /es/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[4]: /es/feature_flags/guide/server_flag_evaluation_metrics/
[5]: /es/serverless/
[6]: /es/feature_flags/server/java/#use-agent-delivery
[7]: /es/feature_flags/server/ruby/#getting-started
[8]: /es/feature_flags/guide/server_evaluation_events/
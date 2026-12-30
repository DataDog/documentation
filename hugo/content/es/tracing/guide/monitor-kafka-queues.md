---
description: Aprenda a monitorear colas de Kafka con rastreo de APM para realizar
  un seguimiento del procesamiento de mensajes, el rendimiento y el flujo de datos
  a través de sus sistemas de mensajería.
further_reading:
- link: /tracing/trace_collection
  tag: Documentación
  text: Configure la recolección de rastreos
- link: /integrations/kafka
  tag: Documentación
  text: Integración con Kafka
- link: /data_streams/
  tag: Documentación
  text: Data Streams Monitoring
title: Monitoreo de colas de Kafka
---
<div style="background:#f3edfa;border-left:4px solid #632ca6;padding:14px 18px;margin:24px 0;border-radius:4px;">
  <p style="margin:0;line-height:1.5;">
    <span style="display:inline-block;background:#632ca6;color:#fff;font-size:10px;font-weight:700;padding:2px 8px;border-radius:4px;letter-spacing:0.06em;text-transform:uppercase;margin-right:8px;vertical-align:middle;">Nuevo</span>
    <strong>Kafka Console</strong> rastrea el retraso de los consumidores, el rendimiento y los esquemas, y agrega funciones de lectura de mensajes. <a href="/data_streams/kafka/?utm_source=docs&utm_medium=callout&utm_campaign=DocsCTA-DSMKafka-TracingGuide">Pruebe Kafka Console &rarr;</a>
  </p>
</div>

## Descripción general {#overview}

En las canalizaciones controladas por eventos, las tecnologías de cola y transmisión como Kafka son esenciales para el funcionamiento exitoso de sus sistemas. Garantizar que los mensajes se transmitan de manera confiable y rápida entre los servicios puede ser difícil debido a las muchas tecnologías y equipos involucrados en dicho entorno. La integración con Kafka de Datadog y APM permiten a su equipo monitorear la salud y la eficiencia de su infraestructura y canalizaciones.

### La integración con Kafka {#the-kafka-integration}

Visualice el rendimiento de su clúster en tiempo real y correlacione el rendimiento de Kafka con el resto de sus aplicaciones mediante [la integración con Kafka de Datadog][1]. Datadog también proporciona una [integración con MSK][2].

{{< img src="tracing/guide/monitor_kafka_queues/kafka_dashboard.png" alt="Dashboard de Kafka">}}

### Data Streams Monitoring {#data-stream-monitoring}

[Datadog Data Streams Monitoring][3] proporciona un método estandarizado para que sus equipos midan el estado de las canalizaciones y las latencias de extremo a extremo de los eventos que atraviesan su sistema. La visibilidad profunda que ofrece Data Streams Monitoring le permite identificar productores, consumidores o colas defectuosos que provocan demoras y retrasos en la canalización. Puede descubrir problemas de canalización difíciles de depurar, como mensajes bloqueados, particiones activas o consumidores fuera de línea. Y puede colaborar sin problemas entre los equipos de infraestructura o aplicaciones pertinentes.

{{< img src="tracing/guide/monitor_kafka_queues/dash-2022-data-streams-compressed-blurb2.mp4" alt="Demostración de Data Streams Monitoring" video="true">}}

### Trazas distribuidas {#distributed-traces}

El rastreo distribuido de APM le brinda una visibilidad ampliada del rendimiento de sus servicios al medir el volumen de solicitudes y la latencia. Cree gráficos y alertas para monitorear sus datos de APM y visualice la actividad de una sola solicitud en un gráfico de llama, como el que se muestra a continuación, para comprender mejor las fuentes de latencia y errores.

{{< img src="tracing/guide/monitor_kafka_queues/kafka_trace.png" alt="Un tramo de consumidor de Kafka" >}}

APM puede rastrear automáticamente las solicitudes hacia y desde los clientes de Kafka. Esto significa que puede recopilar trazas sin modificar su código fuente. Datadog inyecta encabezados en los mensajes de Kafka para propagar el contexto de la traza del productor al consumidor.

Consulte qué bibliotecas de Kafka son compatibles en nuestras [páginas de compatibilidad][4].

#### Configuración {#setup}

Para rastrear aplicaciones de Kafka, Datadog rastrea las llamadas de producción y consumo dentro del SDK de Kafka. Por lo tanto, para monitorear Kafka, solo tiene que configurar APM en sus servicios. Consulte [la documentación de recopilación de trazas de APM][5] para obtener orientación sobre cómo comenzar con APM y el rastreo distribuido.

## Monitoree su aplicación en APM {#monitor-your-application-in-apm}

Una configuración clásica de Kafka muestra una traza con un tramo del productor y, como hijo, un tramo del consumidor. Cualquier trabajo que genere una traza en el lado del consumo se representa mediante tramos hijos del tramo del consumidor. Cada tramo tiene un conjunto de etiquetas con el prefijo `messaging`. La siguiente tabla describe las etiquetas que puede encontrar en los tramos de Kafka.

<div class="alert alert-info">
  <div class="alert-info">
    <div>Para obtener una comprensión más global de los metadatos de los tramos en Datadog, lea <a href="/tracing/trace_collection/tracing_naming_convention">Semántica de las etiquetas de los tramos</a></strong>.</div>
  </div>
</div>

| **Nombre**                         | **Tipo** | **Descripción**                                                                                                     |
|----------------------------------|----------|---------------------------------------------------------------------------------------------------------------------|
| `messaging.system`               | `string` | `Kafka`                                                                                                             |
| `messaging.destination`          | `string` | El topic al que se envía el mensaje.                                                                                   |
| `messaging.destination_kind`     | `string` | `Queue`                                                                                                             |
| `messaging.protocol`             | `string` | El nombre del protocolo de transporte.                                                                                 |
| `messaging.protocol_version`     | `string` | La versión del protocolo de transporte.                                                                              |
| `messaging.url`                  | `string` | La cadena de conexión al sistema de mensajería.                                                                      |
| `messaging.message_id`           | `string` | Un valor utilizado por el sistema de mensajería como identificador del mensaje, representado como una cadena.                     |
| `messaging.conversation_id`      | `string` | El ID de conversación para la conversación a la que pertenece el mensaje, representado como una cadena.             |
| `messaging.message_payload_size` | `number` | El tamaño de la carga útil del mensaje sin comprimir en bytes.                                                              |
| `messaging.operation`            | `string` | Una cadena que identifica el tipo de consumo de mensajes. <br>Ejemplos: `send` (un mensaje enviado a un productor), `receive` (un consumidor recibe un mensaje) o `process` (un consumidor procesa un mensaje recibido previamente).                                                                |
| `messaging.consumer_id`          | `string` | `{messaging.kafka.consumer_group} - {messaging.kafka.client_id}` si ambos están presentes.<br>`messaging.kafka.consumer_group` si no.                                                                                                                                                                |
| `messaging.kafka.message_key`    | `string` |  Las claves de mensaje en Kafka se utilizan para agrupar mensajes similares para asegurar que sean procesados en la misma partición.<br> Difieren de `messaging.message_id` en que no son únicos.                                                                                                             |
| `messaging.kafka.consumer_group` | `string` |  Nombre del grupo de consumidores de Kafka que está manejando el mensaje. Solo aplica a consumidores, no a productores.
| `messaging.kafka.client_id`      | `string` |  ID de cliente para el consumidor o productor que está manejando el mensaje.                                               |
| `messaging.kafka.partition`      | `string` |  Partición a la que se envía el mensaje.                                                                                  |
| `messaging.kafka.tombstone`      | `string` |  Un valor booleano que es verdadero si el mensaje es un tombstone.                                                              |
| `messaging.kafka.client_id`      | `string` |  ID de cliente para el consumidor o productor que está manejando el mensaje.                                               |

## Casos de uso especiales {#special-use-cases}

{{< tabs >}}

{{% tab "Java" %}}

Consulte la [documentación del trazador de Java][7] para la configuración de Kafka.

[7]: /es/tracing/trace_collection/compatibility/java/#networking-framework-compatibility

{{% /tab %}}

{{% tab ".NET" %}}

La [documentación del cliente de Kafka para .NET][9] establece que una aplicación consumidora de Kafka típica se centra en un bucle de consumo, el cual llama repetidamente al método Consume para recuperar registros uno por uno. El método `Consume` sondea el sistema en busca de mensajes. Por lo tanto, de forma predeterminada, el tramo del consumidor se crea cuando se devuelve un mensaje y se cierra antes de consumir el siguiente mensaje. La duración del tramo representa entonces el tiempo de procesamiento entre el consumo de un mensaje y el siguiente.

Cuando un mensaje no se procesa completamente antes de consumir el siguiente, o cuando se consumen varios mensajes a la vez, puede establecer `DD_TRACE_KAFKA_CREATE_CONSUMER_SCOPE_ENABLED` en `false` en su aplicación consumidora. Cuando esta configuración es `false`, el tramo del consumidor se crea y se cierra inmediatamente. Si tiene tramos secundarios que rastrear, siga [la documentación de extracción e inyección de encabezados para la instrumentación personalizada de .NET][10] para extraer el contexto de trazas.

El rastreador de .NET permite rastrear Confluent.Kafka desde la [v1.27.0][11]. La API de propagación del contexto de trazas está disponible desde la [v2.7.0][12].

[9]: https://docs.confluent.io/kafka-clients/dotnet/current/overview.html#the-consume-loop
[10]: /es/tracing/trace_collection/custom_instrumentation/dotnet/#headers-extraction-and-injection
[11]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v1.27.0
[12]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v2.7.0

{{% /tab %}}

{{% tab "Ruby" %}}

La integración con Kafka proporciona el rastreo de la gema `ruby-kafka`. Siga la [documentación del rastreador de Ruby][8] para habilitarlo.

[8]: /es/tracing/trace_collection/dd_libraries/ruby/#kafka

{{% /tab %}}

{{< /tabs >}}

### Deshabilitar el rastreo para Kafka {#disable-tracing-for-kafka}

Si desea deshabilitar el rastreo de Kafka en una aplicación, establezca la [configuración específica del lenguaje][6] correspondiente.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/integrations/kafka
[2]: /es/integrations/amazon_msk/
[3]: https://app.datadoghq.com/data-streams/onboarding
[4]: /es/tracing/trace_collection/compatibility/
[5]: /es/tracing/trace_collection/
[6]: /es/tracing/trace_collection/library_config/
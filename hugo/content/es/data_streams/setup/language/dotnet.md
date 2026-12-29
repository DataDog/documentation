---
aliases:
- /es/data_streams/dotnet
further_reading:
- link: https://www.datadoghq.com/blog/confluent-connector-dsm-autodiscovery/
  tag: Blog
  text: Descubra automáticamente los conectores de Confluent Cloud y haga un seguimiento
    fácilmente del rendimiento en Data Streams Monitoring
title: Configure Data Streams Monitoring para .NET
---
### Requisitos previos {#prerequisites}

* [Datadog Agent v7.34.0 o superior][10]

### Bibliotecas compatibles {#supported-libraries}

| Tecnología                                                  | Biblioteca                          | Versión mínima del trazador                                                                   | Versión recomendada del trazador                                                                   |
|-------------------------------------------------------------|----------------------------------|------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------|
| Kafka                                                       | [Confluent.Kafka][3]             | {{< dsm-tracer-version lang="dotnet" lib="confluent-kafka" type="minimal" >}}            | {{< dsm-tracer-version lang="dotnet" lib="confluent-kafka" type="recommended" >}}            |
| RabbitMQ                                                    | [RabbitMQ.Client][4]             | {{< dsm-tracer-version lang="dotnet" lib="rabbitmq-client" type="minimal" >}}            | {{< dsm-tracer-version lang="dotnet" lib="rabbitmq-client" type="recommended" >}}            |
| Amazon SQS                                                  | [Amazon SQS SDK][5]              | {{< dsm-tracer-version lang="dotnet" lib="amazon-sqs-sdk" type="minimal" >}}             | {{< dsm-tracer-version lang="dotnet" lib="amazon-sqs-sdk" type="recommended" >}}             |
| Amazon SNS                                                  | [Amazon SNS SDK][6]              | {{< dsm-tracer-version lang="dotnet" lib="amazon-sns-sdk" type="minimal" >}}             | {{< dsm-tracer-version lang="dotnet" lib="amazon-sns-sdk" type="recommended" >}}             |
| Amazon Kinesis                                              | [Amazon Kinesis SDK][7]          | {{< dsm-tracer-version lang="dotnet" lib="amazon-kinesis-sdk" type="minimal" >}}         | {{< dsm-tracer-version lang="dotnet" lib="amazon-kinesis-sdk" type="recommended" >}}         |
| IBM MQ                                                      | [IBMMQDotnetClient][8]           | {{< dsm-tracer-version lang="dotnet" lib="ibmmqdotnetclient" type="minimal" >}}          | {{< dsm-tracer-version lang="dotnet" lib="ibmmqdotnetclient" type="recommended" >}}          |
| Azure Service Bus <br><br> (requiere [configuración adicional][9]) | [Azure.Messaging.ServiceBus][10] | {{< dsm-tracer-version lang="dotnet" lib="azure-messaging-servicebus" type="minimal" >}} | {{< dsm-tracer-version lang="dotnet" lib="azure-messaging-servicebus" type="recommended" >}} |

### Instalación {#installation}

.NET utiliza instrumentación automática para inyectar y extraer metadatos adicionales requeridos por Data Streams Monitoring para medir las latencias de extremo a extremo y la relación entre colas y servicios. 

{{< tabs >}}
{{% tab "Trazador de .NET >= v3.22.0 (Recomendado)" %}}

A partir de la versión 3.22.0 del trazador de .NET, Data Streams Monitoring está habilitado de forma predeterminada. Las aplicaciones con el SDK de Datadog envían automáticamente telemetría de DSM, lo que permite a los equipos probar DSM sin un paso de instrumentación adicional. Si su organización tiene APM Enterprise, APM Pro o DSM en el contrato, los datos se procesan y almacenan, habilitando automáticamente las vistas y métricas de DSM.

Cuando `DD_DATA_STREAMS_ENABLED` no está configurado, entonces:

* Data Streams no está habilitado cuando se ejecuta en un entorno sin servidor.
* La información de Data Streams no se propaga para ciertos mensajes que son demasiado pequeños o demasiado grandes. Consulte [Tamaños de mensaje](#message-sizes) para obtener más detalles.
* Los tamaños de mensaje no se rastrean.

Cuando `DD_DATA_STREAMS_ENABLED` se establece en `true`, entonces:

* Data Streams está habilitado para entornos sin servidor.
* La información de Data Streams se envía para **todos** los mensajes.
* Los tamaños de mensaje se rastrean.

Cuando `DD_DATA_STREAMS_ENABLED` se establece en `false`, entonces toda la funcionalidad de Data Streams Manager se deshabilita.

Si tiene alguna pregunta sobre el comportamiento habilitado de forma predeterminada, comuníquese con su gerente de éxito del cliente.

{{% /tab %}}
{{% tab "Trazador de .NET < v3.22.0 (heredado)" %}}

Para habilitar Data Streams Monitoring, establezca la variable de entorno `DD_DATA_STREAMS_ENABLED` en `true` en los servicios que envían mensajes a (o consumen mensajes de) sus aplicaciones de streaming.

Por ejemplo:

```yaml
environment:
  - DD_DATA_STREAMS_ENABLED: "true"
  - DD_TRACE_REMOVE_INTEGRATION_SERVICE_NAMES_ENABLED: "true"
```

{{% /tab %}}
{{< /tabs >}}

{{% data_streams/monitoring-kafka-pipelines %}}

{{% data_streams/monitoring-sqs-pipelines %}}

{{% data_streams/monitoring-rabbitmq-pipelines %}}

{{% data_streams/monitoring-sns-to-sqs-pipelines %}}

{{% data_streams/monitoring-azure-service-bus %}}

### Monitoreo de conectores {#monitoring-connectors}

#### Conectores de Confluent Cloud {#confluent-cloud-connectors}
{{% data_streams/dsm-confluent-connectors %}}

### Tamaños de mensaje {#message-sizes}

Cuando Data Streams Monitoring está habilitado en el modo predeterminado, algunos mensajes no se instrumentan cuando son demasiado pequeños o demasiado grandes.

Los siguientes umbrales de tamaño se aplican cuando Data Streams Monitoring está habilitado en el modo predeterminado:

- **Kafka**
  - Los mensajes de menos de 34 bytes no se instrumentan de forma predeterminada.

- **RabbitMQ**
  - Los mensajes de más de 128 kilobytes no se instrumentan de forma predeterminada.

- **Amazon Kinesis**
  - Los mensajes de menos de 34 bytes no se instrumentan de forma predeterminada.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[10]: /es/agent
[3]: https://www.nuget.org/packages/Confluent.Kafka
[4]: https://www.nuget.org/packages/RabbitMQ.Client
[5]: https://www.nuget.org/packages/AWSSDK.SQS
[6]: https://www.nuget.org/packages/AWSSDK.SimpleNotificationService
[7]: https://www.nuget.org/packages/AWSSDK.Kinesis
[8]: https://www.nuget.org/packages/IBMMQDotnetClient
[9]: #monitoring-azure-service-bus
[10]: https://www.nuget.org/packages/Azure.Messaging.ServiceBus
[11]: https://github.com/Azure/azure-sdk-for-net/blob/main/sdk/core/Azure.Core/samples/Diagnostics.md#enabling-experimental-tracing-features
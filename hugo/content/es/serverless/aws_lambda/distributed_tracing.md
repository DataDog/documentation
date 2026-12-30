---
aliases:
- /es/tracing/serverless_functions
- /es/tracing/setup_overview/serverless_functions/
- /es/serverless/troubleshooting/serverless_apm_metrics/
- /es/serverless/distributed_tracing/serverless_trace_merging
- /es/serverless/distributed_tracing/serverless_trace_propagation
- /es/serverless/distributed_tracing
further_reading:
- link: https://learn.datadoghq.com/courses/visibility-aws-lambda
  tag: Centro de aprendizaje
  text: Configurar AWS Lambda para Serverless Monitoring con Datadog
- link: /tracing/
  tag: Documentación
  text: Explore Datadog APM
- link: /tracing/trace_search_and_analytics/#live-search-for-15-minutes
  tag: Documentación
  text: Live Search
- link: https://www.datadoghq.com/blog/aws-lambda-tracing-go-java-functions/
  tag: Blog
  text: Rastreo distribuido en tiempo real para funciones Lambda de Go y Java
- link: https://www.datadoghq.com/blog/datadog-serverless-view/
  tag: Blog
  text: Supervise su pila sin servidor en la vista Serverless
- link: https://www.datadoghq.com/blog/monitor-aws-fully-managed-services-datadog-serverless-monitoring/
  tag: Blog
  text: Datadog Serverless Monitoring para servicios totalmente administrados de AWS
- link: https://www.datadoghq.com/blog/dotnet-lambda-functions-distributed-tracing/
  tag: Blog
  text: Rastreo distribuido en tiempo real para funciones Lambda de .NET
title: Rastreo distribuido con aplicaciones Serverless de AWS Lambda
---
{{< img src="tracing/serverless_functions/ServerlessDistributedTrace.png" alt="Rastrear funciones Serverless" style="width:100%;">}}

Al conectar sus rastreos sin servidor con métricas, Datadog proporciona una imagen rica en contexto del rendimiento de su aplicación, lo que le permite solucionar mejor los problemas de rendimiento dada la naturaleza distribuida de las aplicaciones sin servidor.

Los SDK de Datadog para Python, Node.js, Ruby, Go, Java y .NET admiten el rastreo distribuido para AWS Lambda.

## Envíe rastreos desde su aplicación sin servidor {#send-traces-from-your-serverless-application}

{{< img src="serverless/serverless_tracing_installation_instructions.png" alt="Diagrama de arquitectura para el rastreo de AWS Lambda con Datadog" >}}

Los SDK de Datadog para Python, Node.js, Ruby, Go, Java y .NET admiten el rastreo distribuido para AWS Lambda. Puede instalar el SDK siguiendo las [instrucciones de instalación][5].

### Recomendaciones de tiempo de ejecución {#runtime-recommendations}

{{< card-grid card_width="30%" image_width="200">}}
  {{< image-card href="/serverless/distributed_tracing#python-and-nodejs" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/serverless/distributed_tracing#python-and-nodejs" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/serverless/distributed_tracing#ruby" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/serverless/distributed_tracing#java" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/serverless/distributed_tracing#go" src="integrations_logos/go-metro.png" alt="Go" >}}
  {{< image-card href="/serverless/distributed_tracing#net" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
{{< /card-grid >}}

#### Python y Node.js {#python-and-nodejs}

La Datadog Lambda Library y los SDK para Python y Node.js admiten:
- Correlación automática de registros y rastreos de Lambda con inyección de ID de traza y etiquetas.
- Instalación sin cambios en el código mediante integraciones de Serverless Framework, AWS SAM y AWS CDK.
- Rastreo de solicitudes HTTP que invocan funciones Lambda o contenedores descendentes.
- Rastreo de invocaciones Lambda consecutivas realizadas a través del SDK de AWS.
- Rastreo de inicios en frío
- Rastreo de invocaciones Lambda asíncronas a través de servicios administrados de AWS
  - API Gateway
  - SQS
  - SNS
  - Integración directa de SNS y SQS
  - Kinesis
  - EventBridge
  - DynamoDB
  - S3
  - Step Functions
- Rastreo de docenas de bibliotecas adicionales de [Python][3] y [Node.js][4] listas para usar.

Para aplicaciones sin servidor de Python y Node.js, Datadog recomienda [instalar los SDK de Datadog][5].

*¿Busca rastrear recursos sin servidor que no aparecen en la lista anterior? [Abra una solicitud de funcionalidad][7].*

#### Ruby {#ruby}

La Datadog Lambda Library y los SDK para Ruby admiten:
- Correlación automática de registros y rastreos de Lambda con inyección de ID de traza y etiquetas.
- Rastreo de solicitudes HTTP que invocan funciones Lambda o contenedores descendentes.
- Rastreo de docenas de bibliotecas [Ruby][8] adicionales listas para usar.

Puede rastrear sus funciones sin servidor en Datadog con los [SDK de Datadog][5].

*¿Busca rastrear recursos sin servidor que no aparecen en la lista anterior? [Abra una solicitud de funcionalidad][7].*

#### Go {#go}

La Datadog Lambda Library y los SDK para Go admiten:
- Correlación manual de registros y trazas de Lambda con inyección de ID de traza y etiquetas.
- Rastreo de solicitudes HTTP que invocan funciones Lambda o contenedores descendentes.
- Rastreo de docenas de bibliotecas [Go][9] adicionales listas para usar.

Para aplicaciones sin servidor en Go, Datadog recomienda instalar los [SDK de Datadog][5].

*¿Busca rastrear recursos sin servidor que no aparecen en la lista anterior? [Abra una solicitud de funcionalidad][7].*

#### Java {#java}

La Datadog Lambda Library y los SDK para Java admiten:
- Correlación de registros y trazas de Lambda con inyección de ID de traza y etiquetas. Consulte [Conexión de registros y trazas de Java][10] para obtener más detalles.
- Rastreo de solicitudes HTTP que invocan funciones Lambda o contenedores descendentes.
- Rastreo de docenas de bibliotecas [Java][11] adicionales listas para usar.

Para aplicaciones sin servidor en Java, Datadog recomienda [instalar los SDK de Datadog][5].

*¿Tiene comentarios sobre los SDK de Datadog para funciones Lambda en Java? Asegúrese de consultar las discusiones que tienen lugar en el canal [#serverless][12] en la [comunidad de Slack de Datadog][13].*

#### .NET {#net}

El SDK para .NET admite:
- Rastreo de solicitudes HTTP que invocan funciones Lambda o contenedores descendentes.
- Rastreo de docenas de bibliotecas [.NET][14] adicionales listas para usar.

Para aplicaciones sin servidor en .NET, Datadog recomienda [instalar los SDK de Datadog][5].

Obtenga más información sobre el [rastreo de aplicaciones sin servidor de Azure en .NET][15].

## Vinculación automática de tramos {#span-auto-linking}
{{< img src="serverless/lambda/tracing/autolink.png" alt="En Datadog, una traza de DynamoDB. En la parte superior, un mensaje dice \"Esta traza está vinculada a otras trazas\". La pestaña Span Links está abierta y muestra un enlace en el que se puede hacer clic hacia otra traza de DynamoDB." style="width:100%;" >}}

Datadog detecta automáticamente los tramos vinculados cuando los segmentos de sus solicitudes asíncronas no pueden propagar el contexto de la traza. Por ejemplo, esto puede ocurrir cuando una solicitud activa [Eventos de cambio de S3][28] o [DynamoDB Streams][29]. Puede ver los tramos vinculados automáticamente en la [pestaña {{< ui >}}Span Links{{< /ui >}}][30]. Estos aparecen como {{< ui >}}Backward{{< /ui >}} o {{< ui >}}Forward{{< /ui >}}.

_Backward_: El tramo vinculado fue causado por la traza que está viendo.

_Forward_: El tramo vinculado causó la traza que está viendo.


<div class="alert alert-info">El muestreo y los <a href="/tracing/trace_pipeline/trace_retention/">filtros de retención de trazas</a> pueden interferir con la vinculación automática de tramos. Para mejorar sus posibilidades de ver tramos vinculados automáticamente, aumente su tasa de muestreo o ajuste sus filtros de retención.</div>

### Tecnologías compatibles {#supported-technologies}

La vinculación automática de tramos está disponible para:
- Funciones de AWS Lambda en Python instrumentadas con la capa [`datadog-lambda-python`][33] v101+
- Aplicaciones en Python instrumentadas con [`dd-trace-py`][31] v2.16+
- Funciones de AWS Lambda en Node.js instrumentadas con la capa [`datadog-lambda-js`][34] 118+
- Aplicaciones en Node.js instrumentadas con [`dd-trace-js`][32] v4.53.0+ o v5.29.0+

### Vinculación automática de tramos de DynamoDB Change Stream {#dynamodb-change-stream-auto-linking}

Para [DynamoDB Change Streams][29], la vinculación automática de tramos admite las siguientes operaciones:

- `PutItem`
- `UpdateItem`
- `DeleteItem`
- `BatchWriteItem`
- `TransactWriteItems`

<div class="alert alert-info">El <code>PutItem</code> la operación requiere configuración adicional. Para obtener más información, consulte <a href="/serverless/aws_lambda/installation/python/#span-auto-linking">Instrumentación de aplicaciones Serverless de Python</a> o <a href="/serverless/aws_lambda/installation/nodejs/#span-auto-linking">Instrumentación de aplicaciones Serverless de Node.js</a>.</div>

### Vinculación automática de tramos para S3 Change Notifications {#s3-change-notification-auto-linking}

Para [S3 Change Notifications][28], la vinculación automática de tramos admite las siguientes operaciones:

- `PutObject`
- `CompleteMultipartUpload`
- `CopyObject`


## Entornos híbridos {#hybrid-environments}

Para obtener visibilidad de extremo a extremo en funciones Lambda, servidores, contenedores y servicios administrados, instale los SDK de Datadog (`dd-trace`) tanto en sus funciones Lambda como en sus servidores. Sus trazas mostrarán entonces una imagen completa de las solicitudes que cruzan los límites de la infraestructura.

En Lambda, instale `dd-trace` con la [Datadog Lambda Extension][35], que ejecuta el Datadog Agent dentro del entorno de ejecución de Lambda y envía las trazas directamente a Datadog con una sobrecarga mínima. La Lambda Extension es el método de instalación recomendado para aplicaciones sin servidor nuevas y existentes.

Consulte la [documentación de Datadog APM][16] para la configuración de trazas en entornos basados en contenedores y servidores.

## Perfilado de sus funciones Lambda {#profiling-your-lambda-functions}

El [Continuous Profiler][27] de Datadog está disponible en vista previa para Python en la versión 4.62.0 y la versión 62 y superiores de la capa. Esta función opcional se habilita configurando la variable de entorno `DD_PROFILING_ENABLED` en `true`.

Continuous Profiler funciona generando un hilo que se activa periódicamente y toma una instantánea de la CPU y la memoria heap de todo el código de Python en ejecución. Esto puede incluir al propio generador de perfiles. Si desea que el generador de perfiles se ignore a sí mismo, configure `DD_PROFILING_IGNORE_PROFILER` en `true`.

## Combinación de trazas {#trace-merging}

### Casos de uso {#use-cases}

Datadog recomienda utilizar únicamente la biblioteca de trazas de Datadog APM (`dd-trace`), pero en algunas situaciones avanzadas, los usuarios pueden combinar el trazado de Datadog y AWS X-Ray mediante la combinación de trazas. La combinación de trazas está disponible para funciones AWS Lambda de Node.js y Python. Si no está seguro de qué SDK utilizar, lea sobre [cómo elegir su SDK][17].

<div class="alert alert-info">El trazado de AWS Step Functions es compatible de forma nativa con Datadog y ya no requiere X-Ray. Consulte <a href="/serverless/step_functions/">Serverless Monitoring para AWS Step Functions</a> y <a href="/serverless/step_functions/merge-step-functions-lambda/">Combinar trazas de Step Functions y Lambda</a>.</div>

Existen dos razones principales para instrumentar tanto `dd-trace` como las bibliotecas de trazado de AWS X-Ray:
- En un entorno serverless de AWS, usted ya está rastreando sus funciones Lambda con `dd-trace`, requiere el trazado activo de AWS X-Ray para un servicio gestionado de AWS que Datadog APM aún no instrumenta (como AppSync), y desea visualizar los tramos de `dd-trace` y AWS X-Ray en una sola traza.
- En un entorno híbrido con funciones Lambda y servidores, `dd-trace` instrumenta sus servidores, AWS X-Ray instrumenta sus funciones Lambda, y usted desea visualizar trazas conectadas para transacciones entre funciones Lambda y servidores.

**Nota:** Esto puede resultar en facturas más elevadas por consumo. Los tramos de X-Ray siguen estando disponibles en sus trazas combinadas después de entre 2 y 5 minutos. En muchos casos, Datadog recomienda utilizar un solo SDK. Obtenga más información sobre [cómo elegir su SDK][17].

A continuación, puede encontrar las instrucciones de configuración para cada uno de los casos de uso anteriores:

- [Combinación de trazas en un entorno centrado en serverless](#trace-merging-in-an-AWS-serverless-environment)
- [Combinación de trazas entre AWS Lambda y servidores](#tracing-across-aws-lambda-and-hosts)

### Combinación de trazas en un entorno serverless de AWS {#trace-merging-in-an-aws-serverless-environment}

AWS X-Ray proporciona tanto un servicio backend de AWS (trazado activo de AWS X-Ray) como un conjunto de bibliotecas cliente. [Habilitar el servicio backend de AWS únicamente en la consola de Lambda][18] le proporciona tramos de `Initialization` y `Invocation` para sus funciones de AWS Lambda. También puede habilitar el rastreo activo de AWS X-Ray desde las consolas de API Gateway y Step Function.

Tanto el SDK de AWS X-Ray como las bibliotecas cliente de Datadog APM (`dd-trace`) agregan metadatos y tramos para llamadas descendentes al acceder a la función directamente. Suponiendo que utiliza `dd-trace` para realizar el rastreo a nivel de controlador, su configuración debería ser similar a la siguiente:

1. Ha habilitado el [rastreo activo de AWS X-Ray][18] en sus funciones Lambda desde la consola de AWS Lambda y nuestra [integración de AWS X-Ray dentro de Datadog][19].
2. Ha instrumentado sus funciones Lambda con Datadog APM (`dd-trace`) siguiendo las [instrucciones de instalación para su entorno de ejecución de Lambda][5].
3. Las bibliotecas de terceros se parchean automáticamente mediante `dd-trace`, por lo que no es necesario instalar las bibliotecas cliente de AWS X-Ray.
4. Establezca la variable de entorno `DD_MERGE_XRAY_TRACES` en `true` en sus funciones Lambda para fusionar las trazas de X-Ray y `dd-trace` (`DD_MERGE_DATADOG_XRAY_TRACES` en Ruby).

<div class="alert alert-warning">Si la primera función Lambda en una solicitud, como un autorizador de API Gateway, tiene el rastreo activo de X-Ray deshabilitado y no tiene contexto de X-Ray ascendente, deje <code>DD_MERGE_XRAY_TRACES</code> sin configurar o establézcalo en <code>false</code> en esa función. En el <a href="https://docs.aws.amazon.com/lambda/latest/dg/services-xray.html#services-xray-default">modo PassThrough</a>, Lambda puede generar un encabezado de X-Ray no muestreado (<code>Sampled=0</code>). Con la combinación habilitada, la traza de Datadog hereda esa decisión de muestreo y puede descartarse. Las funciones descendentes con rastreo activo habilitado aún pueden habilitar la combinación y continúan la traza de Datadog propagada desde la primera función.</div>

### Rastreo a través de AWS Lambda y servidores {#tracing-across-aws-lambda-and-hosts}

#### Propagación de contexto con los SDK de Datadog (recomendado) {#context-propagation-with-the-datadog-sdks-recommended}
Instale los SDK de Datadog (`dd-trace`) tanto en sus funciones Lambda como en sus servidores. Sus trazas muestran automáticamente una imagen completa de las solicitudes que cruzan los límites de la infraestructura, ya sea AWS Lambda, contenedores, servidores locales o servicios administrados.

{{< img src="integrations/amazon_lambda/lambda_host_trace.png" alt="traza de una solicitud desde un servidor a una función Lambda" >}}

## Propagación de trazas {#trace-propagation}
{{< img src="serverless/lambda-non-http-trace.png" alt="Traza distribuida no HTTP de Serverless" style="width:100%;" >}}

### Configuración requerida {#required-setup}

A veces se requiere instrumentación adicional para ver una única traza conectada en aplicaciones serverless de Node y Python que activan funciones Lambda de forma asíncrona. Si recién comienza a monitorear aplicaciones serverless en Datadog, [siga nuestros pasos principales de instalación][21] y [lea esta página sobre cómo elegir su SDK][22]. Una vez que esté enviando trazas desde sus funciones Lambda a Datadog usando la [Datadog Lambda Library][23], es posible que desee seguir estos pasos para conectar trazas entre dos funciones Lambda en casos como:
- Activación de funciones Lambda mediante Step Functions
- Invocación de funciones Lambda mediante protocolos que no son HTTP, como MQTT

El trazado de muchos servicios administrados de AWS (enumerados [aquí][24]) es compatible de forma inmediata y no requiere seguir los pasos descritos en esta página.

Para conectar con éxito el contexto de rastreo entre los recursos que envían trazas, necesita:
- Incluir el contexto de rastreo de Datadog en los eventos salientes. El evento saliente puede originarse desde un servidor o una función Lambda con `dd-trace` instalado.
- Extraiga el contexto de rastreo en la función Lambda consumidora.

### Pasar el contexto de rastreo {#passing-trace-context}

Los siguientes ejemplos de código describen cómo pasar el contexto de rastreo en cargas útiles salientes a servicios que no admiten encabezados HTTP, o servicios administrados no admitidos [de forma nativa][24] por Datadog en Node y Python:

{{< tabs >}}
{{% tab "Python" %}}

En Python, puede usar la función auxiliar `get_dd_trace_context` para pasar el contexto de rastreo a eventos salientes en una función Lambda:

```py
import json
import boto3
import os

from datadog_lambda.tracing import get_dd_trace_context  # Datadog tracing helper function

def handler(event, context):
    my_custom_client.sendRequest(
        {
          'myCustom': 'data',
          '_datadog': {
              'DataType': 'String',
              'StringValue': json.dumps(get_dd_trace_context()) # Includes trace context in outgoing payload.
          },
        },
    )
```

{{% /tab %}}
{{% tab "Node.js" %}}

En Node, puede usar la función auxiliar `getTraceHeaders` para pasar el contexto de rastreo a eventos salientes en una función Lambda:

```js
const { getTraceHeaders } = require("datadog-lambda-js"); // Datadog tracing helper function

module.exports.handler = async event => {
  const _datadog = getTraceHeaders(); // Captures current Datadog trace context.

  var payload = JSON.stringify({ data: 'sns', _datadog });
  await myCustomClient.sendRequest(payload)
```

{{% /tab %}}
{{< /tabs >}}

#### Desde servidores {#from-hosts}

Si no está pasando el contexto de rastreo desde sus funciones Lambda, puede usar la siguiente plantilla de código en lugar de las funciones auxiliares `getTraceHeaders` y `get_dd_trace_context` para obtener el contexto del tramo actual. Las instrucciones sobre cómo hacer esto en cada entorno de ejecución se describen [aquí][25].

```js
const tracer = require("dd-trace");

exports.handler = async event => {
  const span = tracer.scope().active();
  const _datadog = {}
  tracer.inject(span, 'text_map', _datadog)

  // ...
```

### Extracción del contexto de rastreo {#extracting-trace-context}

Para extraer el contexto de rastreo anterior de la función Lambda consumidora, debe definir una función extractora que capture el contexto de rastreo antes de la ejecución del controlador de su función Lambda. Para hacer esto, configure la variable de entorno `DD_TRACE_EXTRACTOR` para que apunte a la ubicación de su función extractora. El formato para esto es `<FILE NAME>.<FUNCTION NAME>`. Por ejemplo, `extractors.json` si el extractor `json` está en el archivo `extractors.js`. Datadog recomienda que coloque todos sus métodos extractores en un solo archivo, ya que los extractores se pueden reutilizar en múltiples funciones Lambda. Estos extractores son completamente personalizables para adaptarse a cualquier caso de uso.

**Notas**:
- Si está utilizando TypeScript o un empaquetador como webpack, debe `import` o `require` su módulo de Node.js donde están definidos los extractores. Esto asegura que el módulo se compile y empaquete en su paquete de implementación de Lambda.
- Si su función Lambda de Node.js se ejecuta en `arm64`, debe [definir el extractor en el código de su función][26] en lugar de usar la variable de entorno `DD_TRACE_EXTRACTOR`.

#### Extractores de ejemplo {#sample-extractors}

Los siguientes ejemplos de código describen extractores de ejemplo que podría usar para propagar el contexto de rastreo a través de un sistema de terceros o una API que no admita encabezados HTTP estándar.

{{< tabs >}}
{{% tab "Python" %}}

```py
def extractor(payload):
    trace_headers = json.loads(payload["_datadog"]);
    trace_id = trace_headers["x-datadog-trace-id"];
    parent_id = trace_headers["x-datadog-parent-id"];
    sampling_priority = trace_headers["x-datadog-sampling-priority"];
    return trace_id, parent_id, sampling_priority
```
{{% /tab %}}
{{% tab "Node.js" %}}

```js
exports.json = (payload) => {
    const traceData = payload._datadog
    const traceID = traceData["x-datadog-trace-id"];
    const parentID = traceData["x-datadog-parent-id"];
    const sampledHeader = traceData["x-datadog-sampling-priority"];
    const sampleMode = parseInt(sampledHeader, 10);

    return {
      parentID,
      sampleMode,
      source: 'event',
      traceID,
    };
};
```
{{% /tab %}}
{{% tab "Go" %}}

```go
var exampleSQSExtractor = func(ctx context.Context, ev json.RawMessage) map[string]string {
	eh := events.SQSEvent{}

	headers := map[string]string{}

	if err := json.Unmarshal(ev, &eh); err != nil {
		return headers
	}

	// Using SQS as a trigger with a batchSize=1 so it's important we check
  // for this as a single SQS message will drive the execution of the handler.
	if len(eh.Records) != 1 {
		return headers
	}

	record := eh.Records[0]

	lowercaseHeaders := map[string]string{}
	for k, v := range record.MessageAttributes {
		if v.StringValue != nil {
			lowercaseHeaders[strings.ToLower(k)] = *v.StringValue
		}
	}

	return lowercaseHeaders
}

cfg := &ddlambda.Config{
    TraceContextExtractor: exampleSQSExtractor,
}
ddlambda.WrapFunction(handler, cfg)
```
{{% /tab %}}
{{< /tabs >}}

## Envío de trazas a Datadog con la integración de X-Ray {#sending-traces-to-datadog-with-the-x-ray-integration}

Si tiene una instrumentación de X-Ray existente y desea seguir usándola, [instale la integración de AWS X-Ray][2] para enviar trazas de X-Ray a Datadog. Para nuevas aplicaciones sin servidor, Datadog recomienda instrumentar las funciones Lambda con la [Datadog Lambda Extension][35] en su lugar.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/serverless/distributed_tracing#distributed-tracing-with-datadog-apm
[2]: /es/integrations/amazon_xray/#overview
[3]: /es/tracing/trace_collection/compatibility/python
[4]: /es/tracing/trace_collection/compatibility/nodejs
[5]: /es/serverless/installation/
[6]: /es/serverless/distributed_tracing/#trace-merging
[7]: https://docs.datadoghq.com/es/help/
[8]: /es/tracing/trace_collection/compatibility/ruby
[9]: /es/tracing/trace_collection/compatibility/go
[10]: /es/tracing/other_telemetry/connect_logs_and_traces/java/
[11]: /es/tracing/trace_collection/compatibility/java
[12]: https://datadoghq.slack.com/archives/CFDPB83M4
[13]: https://chat.datadoghq.com/
[14]: /es/tracing/trace_collection/compatibility/dotnet-core
[15]: /es/serverless/azure_app_services
[16]: /es/tracing/trace_collection/
[17]: /es/serverless/distributed_tracing/
[18]: https://docs.aws.amazon.com/lambda/latest/dg/services-xray.html
[19]: https://app.datadoghq.com/account/settings#integrations/amazon_xray
[20]: /es/tracing/send_traces/
[21]: /es/serverless/installation
[22]: /es/serverless/distributed_tracing
[23]: /es/serverless/datadog_lambda_library
[24]: /es/serverless/distributed_tracing#runtime-recommendations
[25]: /es/tracing/trace_collection/custom_instrumentation/
[26]: /es/serverless/guide/handler_wrapper/
[27]: /es/profiler/
[28]: https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html
[29]: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html
[30]: https://docs.datadoghq.com/es/tracing/trace_explorer/trace_view/?tab=spanlinksbeta
[31]: https://github.com/DataDog/dd-trace-py/
[32]: https://github.com/DataDog/dd-trace-js/
[33]: https://github.com/DataDog/datadog-lambda-python
[34]: https://github.com/DataDog/datadog-lambda-js
[35]: /es/serverless/libraries_integrations/extension/
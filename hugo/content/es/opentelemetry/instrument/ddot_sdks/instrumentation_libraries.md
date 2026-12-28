---
algolia:
  tags:
  - otel instrumentation
aliases:
- /es/opentelemetry/instrument/dd_sdks/instrumentation_libraries/
- /es/opentelemetry/instrument/dd_otel_sdks/instrumentation_libraries/
- /es/opentelemetry/interoperability/instrumentation_libraries
further_reading:
- link: tracing/guide/instrument_custom_method
  text: Instrumente un método personalizado para obtener una visibilidad profunda
    de su lógica de negocio
- link: tracing/connect_logs_and_traces
  text: Conecte sus registros y trazas juntos
- link: tracing/visualization/
  text: Explore sus servicios, recursos y trazas
- link: https://www.datadoghq.com/blog/opentelemetry-instrumentation/
  text: Obtenga más información sobre Datadog y la iniciativa OpenTelemetry
title: Uso de bibliotecas de instrumentación upstream de OpenTelemetry
---
Datadog admite instrumentaciones compatibles con OpenTelemetry que proporcionan observabilidad para bibliotecas no cubiertas por los SDK de Datadog sin cambiar los SDK. Puede extender las capacidades de rastreo de Datadog a estos marcos de trabajo.

Para obtener información sobre la compatibilidad y configuración de los SDK de Datadog, consulte [Uso de los SDK de Datadog][32].

## Requisitos previos {#prerequisites}

- Un SDK de Datadog configurado para la compatibilidad con la API de OpenTelemetry, como se describe en la configuración específica del lenguaje a continuación.
- Un destino de telemetría: el [Datadog Agent][24] para la exportación de trazas de Datadog, o un receptor compatible con OTLP para la [exportación de trazas OTLP admitida][31].
- Solo una instrumentación para cada integración. Habilitar la instrumentación tanto de Datadog como de OpenTelemetry para la misma integración puede producir tramos duplicados.

## Configuración {#configuration}

Puede configurar los SDK de Datadog con [variables de entorno de OpenTelemetry compatibles][16].

## Compatibilidad de lenguaje {#language-support}

La compatibilidad de la biblioteca de instrumentación, incluidos los requisitos de los componentes del SDK upstream, como los procesadores de tramos, varía según el lenguaje. Consulte la configuración específica del lenguaje y los requisitos de compatibilidad a continuación.

Los SDK de Datadog también admiten las API de métricas y registros de OpenTelemetry en algunos lenguajes. Consulte [Compatibilidad con la API de OpenTelemetry][25] para obtener más detalles. Para los lenguajes no compatibles, utilice un SDK upstream de OpenTelemetry y la ingesta OTLP.

La tabla enumera las versiones mínimas del SDK para la API de trazas de OpenTelemetry. Para conocer las versiones y protocolos de exportación OTLP, consulte [Exportación de trazas OTLP del SDK de DDOT][31].

| Lenguaje | Versión mínima para la API de trazas |
|----------|--------------------------------|
| Java     | 1.35.0                         |
| Python   | 2.10.0                         |
| Ruby     | 2.1.0                          |
| Go       | 1.67.0                         |
| Node.js  | 4.3.0                          |
| PHP      | 0.94.0                         |
| .NET     | 2.53.0                         |

{{< tabs >}}

{{% tab "Java" %}}

## Requisitos de compatibilidad {#compatibility-requirements}

1. El SDK de Datadog para Java admite la instrumentación de bibliotecas mediante la [API de instrumentación][4] de OpenTelemetry y la `javaagent` [API de extensión][5].
2. Cada instrumentación debe empaquetarse como una [extensión][6] de OpenTelemetry en su propio JAR.
3. OpenTelemetry proporciona un [proyecto de extensión de ejemplo][7] que registra una [instrumentación personalizada para clases de Servlet 3][8].
4. El SDK de Datadog para Java también acepta determinados JAR de instrumentación individuales producidos por la compilación de [opentelemetry-java-instrumentation][9] de OpenTelemetry, por ejemplo, el [JAR de instrumentación de R2DBC][11].


<div class="alert alert-danger">
Las API de OpenTelemetry en fase de incubación no son compatibles.
</div>

## Configuración {#setup}

Para usar una instrumentación de OpenTelemetry con el SDK de Datadog para Java:

1. Establezca la propiedad del sistema `dd.trace.otel.enabled` o la variable de entorno `DD_TRACE_OTEL_ENABLED` en `true`.
2. Copie el JAR de la extensión de OpenTelemetry que contiene la instrumentación en el mismo contenedor que la aplicación.
3. Establezca la propiedad del sistema `otel.javaagent.extensions` o la variable de entorno `OTEL_JAVAAGENT_EXTENSIONS` en la ruta del JAR de la extensión.

## Ejemplo {#example}

A continuación, se presenta un ejemplo paso a paso que utiliza R2DBC en Java para ilustrar cómo puede agregar la instrumentación de OpenTelemetry a su servicio y comenzar a enviar datos a Datadog para asegurarse de capturar todos los tramos faltantes.

```sh
git clone https://github.com/eugenp/tutorials
cd tutorials/spring-reactive-modules/spring-reactive-data

curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
```

Descargue el Agent de OpenTelemetry R2DBC y ejecute su aplicación Spring Boot con el Agent de Java de Datadog y el Agent de OpenTelemetry R2DBC.

```sh
curl -Lo opentelemetry-javaagent-r2dbc.jar \
  'https://repo1.maven.org/maven2/io/opentelemetry/javaagent/instrumentation/opentelemetry-javaagent-r2dbc-1.0/2.5.0-alpha/opentelemetry-javaagent-r2dbc-1.0-2.5.0-alpha.jar'

mvn spring-boot:run -Dstart-class=com.baeldung.pagination.PaginationApplication \
  -Dspring-boot.run.jvmArguments='-javaagent:dd-java-agent.jar -Ddd.trace.otel.enabled=true -Dotel.javaagent.extensions=opentelemetry-javaagent-r2dbc.jar -Ddd.trace.split-by-tags=db.name,db.sql.table -Ddd.trace.debug=true'
```

Abra `http://127.0.0.1:8080/products` para probar la consulta del producto. Con esta configuración, utiliza la instrumentación de OpenTelemetry para garantizar una observabilidad completa de las consultas de R2DBC.


<div class="alert alert-danger">
Las versiones 2.6.0-alpha y posteriores de estas instrumentaciones de OpenTelemetry no son compatibles con el SDK de Java de Datadog.
</div>

## Extensiones de OpenTelemetry verificadas {#verified-opentelemetry-extensions}

| Marco de trabajo           | Versiones | Extensión de OpenTelemetry                         | Nombres de instrumentación |
|---------------------|----------|-------------------------------------------------|-----------------------|
| Apache CXF (Jax-WS) | 3.0+     | [opentelemetry-javaagent-jaxws-2.0-cxf-3.0][10] | `otel.cxf`                 |
| R2DBC               | 1.0+     | [opentelemetry-javaagent-r2dbc-1.0][11]         | `otel.r2dbc`          |

[4]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/instrumentation-api/src/main/java/io/opentelemetry/instrumentation/api/instrumenter/
[5]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/javaagent-extension-api/src/main/java/io/opentelemetry/javaagent/extension/instrumentation/
[6]: https://opentelemetry.io/docs/zero-code/java/agent/extensions/
[7]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/blob/main/examples/extension/README.md
[8]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/blob/main/examples/extension/src/main/java/com/example/javaagent/instrumentation/DemoServlet3InstrumentationModule.java
[9]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/
[10]: https://search.maven.org/search?q=a:opentelemetry-javaagent-jaxws-2.0-cxf-3.0
[11]: https://search.maven.org/search?q=a:opentelemetry-javaagent-r2dbc-1.0
[12]: https://opentelemetry.io/docs/zero-code/java/agent/configuration/

{{% /tab %}}

{{% tab "Python" %}}

## Requisitos de compatibilidad {#compatibility-requirements-1}

1. El SDK de Datadog para Python admite [instrumentaciones][13] de bibliotecas mediante la API de rastreo de OpenTelemetry para Python.
2. OpenTelemetry proporciona un [ejemplo][14] para instrumentar una aplicación de muestra.

## Configuración {#setup-1}

Para usar instrumentaciones de OpenTelemetry con el SDK de Datadog para Python, realice los siguientes pasos:

1. Siga las instrucciones en la sección [API de OpenTelemetry][15] en la documentación de la biblioteca de Datadog para Python.
2. Siga los pasos para instrumentar su servicio con la biblioteca `opentelemetry-python-contrib` elegida.

## Ejemplo {#example-1}

A continuación se muestra un ejemplo de instrumentación de la biblioteca kafka-python de OpenTelemetry con el SDK de Datadog para Python:

```python
from kafka import KafkaProducer, KafkaConsumer
from opentelemetry.instrumentation.kafka import KafkaInstrumentor
from opentelemetry import trace

# Instrument Kafka with OpenTelemetry
KafkaInstrumentor().instrument()

# Kafka configuration
KAFKA_TOPIC = 'demo-topic0'
KAFKA_BROKER = 'localhost:9092'

def produce_message():
    producer = KafkaProducer(bootstrap_servers=KAFKA_BROKER)
    message = b'Hello, OpenTelemetry!'

    # No manual span creation, relying on automatic instrumentation
    producer.send(KAFKA_TOPIC, message)
    producer.flush()

    print(f"Produced message: {message}")

def consume_message():
    consumer = KafkaConsumer(KAFKA_TOPIC, bootstrap_servers=KAFKA_BROKER, auto_offset_reset='earliest', group_id='demo-group')

    # No manual span creation, relying on automatic instrumentation
    for message in consumer:
        print(f"Consumed message: {message.value}")
        break  # For simplicity, consume just one message

if __name__ == "__main__":
    # manual span here
    tracer = trace.get_tracer(__name__)
    with tracer.start_as_current_span("Span") as parent_span:
        parent_span.set_attribute("Hello", "World")
        produce_message()
        consume_message()
```

[13]: https://github.com/open-telemetry/opentelemetry-python-contrib/tree/main/instrumentation#readme
[14]: https://opentelemetry.io/docs/zero-code/python/example/
[15]: https://ddtrace.readthedocs.io/en/stable/api.html?highlight=opentelemetry%20api#module-ddtrace.opentelemetry

{{% /tab %}}

{{% tab "Go" %}}

## Requisitos de compatibilidad {#compatibility-requirements-2}

El SDK de Datadog para Go admite instrumentaciones de bibliotecas escritas mediante la [API de rastreo de OpenTelemetry para Go][21], incluidas las bibliotecas [`opentelemetry-go-contrib/instrumentation`][22].

{{% tracing-go-v2 %}}

La compatibilidad con OpenTelemetry no ha cambiado entre la v1 y la v2 del rastreador de Go.

## Configuración {#setup-2}

Para usar integraciones de OpenTelemetry con el SDK de Datadog para Go, realice los siguientes pasos:

1. Siga las instrucciones en las secciones de Importaciones y Configuración de la página [Instrumentación personalizada de Go mediante la API de OpenTelemetry][23].
2. Siga los pasos para instrumentar su servicio con la biblioteca `opentelemetry-go-contrib` elegida.

## Ejemplo {#example-2}

El siguiente ejemplo instrumenta la biblioteca `net/http` con el SDK de Datadog para Go y la integración `net/http` de OpenTelemetry:

```go
import (
	"fmt"
	"log"
	"net/http"

  ddotel "github.com/DataDog/dd-trace-go/v2/ddtrace/opentelemetry"
  ddtracer "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"

	"go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp"
	"go.opentelemetry.io/otel"
)

func main() {
	// register tracer
	provider := ddotel.NewTracerProvider(ddtracer.WithDebugMode(true))
	defer provider.Shutdown()
	otel.SetTracerProvider(provider)

	// configure the server with otelhttp instrumentation as you normally would using opentelemetry: https://pkg.go.dev/go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp
	var mux http.ServeMux
	mux.Handle("/hello", http.HandlerFunc(hello))
	http.HandleFunc("/hello", hello)
	log.Fatal(http.ListenAndServe(":8080", otelhttp.NewHandler(&mux, "server")))
}

func hello(w http.ResponseWriter, req *http.Request) {
	fmt.Fprintf(w, "hello\n")
}
```

{{< img src="opentelemetry/interoperability/go-otel-dropin-support.png" alt="go-dd-otelhttp">}}


[21]: https://github.com/open-telemetry/opentelemetry-go/tree/main/trace
[22]: https://github.com/open-telemetry/opentelemetry-go-contrib/tree/main/instrumentation
[23]: https://docs.datadoghq.com/es/tracing/trace_collection/custom_instrumentation/go/otel/#imports

{{% /tab %}}

{{% tab "Node.js" %}}

## Requisitos de compatibilidad {#compatibility-requirements-3}

El SDK de Datadog para Node.js admite [instrumentaciones][17] de bibliotecas mediante la API de rastreo de OpenTelemetry para Node.js.

## Configuración {#setup-3}

Para usar instrumentaciones de OpenTelemetry con el SDK de Datadog para Node.js:

1. Habilite la compatibilidad con la API de OpenTelemetry como se describe en [Instrumentación personalizada de Node.js mediante la API de OpenTelemetry][18].
2. Siga los pasos para instrumentar su servicio con la biblioteca `opentelemetry-js-contrib` elegida.

## Ejemplo {#example-3}

El siguiente ejemplo demuestra cómo instrumentar las integraciones de OpenTelemetry `http` y `express` con el SDK de Datadog para Node.js:

```js
const tracer = require('dd-trace').init()
const { TracerProvider } = tracer
const provider = new TracerProvider()
provider.register()

const { registerInstrumentations } = require('@opentelemetry/instrumentation')
const { HttpInstrumentation } = require('@opentelemetry/instrumentation-http')
const { ExpressInstrumentation } = require('@opentelemetry/instrumentation-express')

// Register the instrumentation with the Datadog trace provider
// and the OpenTelemetry instrumentation of your choice
registerInstrumentations({
  instrumentations: [
    new HttpInstrumentation({
      ignoreIncomingRequestHook (req) {
        // Ignore spans created from requests to the agent
        return req.path === '/v0.4/traces' || req.path === '/v0.7/config' ||
        req.path === '/telemetry/proxy/api/v2/apmtelemetry'
      },
      ignoreOutgoingRequestHook (req) {
        // Ignore spans created from requests to the agent
        return req.path === '/v0.4/traces' || req.path === '/v0.7/config' ||
        req.path === '/telemetry/proxy/api/v2/apmtelemetry'
      }
    }),
    new ExpressInstrumentation()
  ],
  tracerProvider: provider
})

const express = require('express')
const http = require('http')

// app code below ....
```

## Configuración {#configuration-1}

Para evitar spans duplicados, deshabilite las instrumentaciones de Datadog correspondientes.

Establezca la variable de entorno `DD_TRACE_DISABLED_INSTRUMENTATIONS` en una lista, separada por comas, de los nombres de las integraciones que desea deshabilitar. Por ejemplo, para deshabilitar las instrumentaciones de Datadog para las bibliotecas utilizadas en el ejemplo de configuración, establezca lo siguiente:

```sh
DD_TRACE_DISABLED_INSTRUMENTATIONS=http,dns,express,net
```

[17]: https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/metapackages/auto-instrumentations-node#supported-instrumentations
[18]: /es/tracing/trace_collection/custom_instrumentation/otel_instrumentation/nodejs/#setup

{{% /tab %}}

{{% tab "PHP" %}}

## Requisitos de compatibilidad {#compatibility-requirements-4}

El SDK de Datadog para PHP admite la [instrumentación][25] de bibliotecas mediante la API de rastreo de `stable` OpenTelemetry para PHP. OpenTelemetry proporciona un [ejemplo][26] para instrumentar una aplicación PHP de muestra.

## Configuración {#setup-4}

Para usar integraciones de OpenTelemetry con el SDK de Datadog para PHP:

1. Habilite la compatibilidad con la API de OpenTelemetry como se describe en [configuración de OpenTelemetry][27] en la documentación del SDK de Datadog para PHP.
2. Siga los pasos para instrumentar su servicio con la biblioteca `opentelemetry-php-contrib` elegida.

## Ejemplo {#example-4}

Puede encontrar una [aplicación PHP][28] de muestra con instrumentaciones automáticas de OpenTelemetry y Datadog en el repositorio de GitHub `DataDog/trace-examples`.

## Configuración {#configuration-2}

Para evitar spans duplicados, puede deshabilitar las integraciones de Datadog correspondientes. Establezca la variable de entorno `DD_TRACE_<INTEGRATION>_ENABLED` en `0` o `false` para deshabilitar una integración (consulte [Nombres de integración][29]).

Use el nombre de la integración al establecer la configuración específica de cada integración; por ejemplo, el nombre de la integración de Laravel es `DD_TRACE_LARAVEL_ENABLED`.

```sh
DD_TRACE_LARAVEL_ENABLED=false
```

[25]: https://github.com/open-telemetry/opentelemetry-php-contrib/tree/main/src/Instrumentation
[26]: https://opentelemetry.io/docs/zero-code/php/
[27]: /es/tracing/trace_collection/custom_instrumentation/php/otel/#setup
[28]: https://github.com/DataDog/trace-examples/tree/master/php/Slim4OtelDropIn
[29]: /es/tracing/trace_collection/library_config/php/#integration-names

{{% /tab %}}

{{% tab ".NET" %}}

## Requisitos de compatibilidad {#compatibility-requirements-5}

El SDK de .NET de Datadog admite instrumentaciones de bibliotecas que cuentan con [compatibilidad integrada con OpenTelemetry][1].

## Configuración {#setup-5}

Para utilizar bibliotecas de instrumentación de OpenTelemetry con el SDK de .NET de Datadog:

1. Establezca la variable de entorno `DD_TRACE_OTEL_ENABLED` en `true`.
2. Siga los pasos para configurar cada biblioteca, si corresponde, para generar instrumentación compatible con OpenTelemetry a través de `ActivitySource`

## Ejemplo {#example-5}

El siguiente ejemplo demuestra cómo instrumentar las integraciones de OpenTelemetry `Hangfire` con el SDK de .NET de Datadog:

```csharp
using System;
using Hangfire;
using Hangfire.MemoryStorage;
using OpenTelemetry.Trace;
using OpenTelemetry.Resources;
using OpenTelemetry.Instrumentation.Hangfire;
using OpenTelemetry;

class Program
{
    static void Main(string[] args)
    {
        // Create an OpenTelemetry TracerProvider to initialize the OpenTelemetry Hangfire instrumentation and build the configuration
        var openTelemetry = Sdk.CreateTracerProviderBuilder()
            .SetResourceBuilder(ResourceBuilder.CreateDefault().AddService("hangfire-demo2"))
            .AddHangfireInstrumentation() // This line generates the OpenTelemetry spans
            .Build();

        // Configure Hangfire to use memory storage
        GlobalConfiguration.Configuration.UseMemoryStorage();

        // Create a new Hangfire server
        using (var server = new BackgroundJobServer())
        {
            // Enqueue a background job
            BackgroundJob.Enqueue(() => RunBackgroundJob());

            Console.WriteLine("Hangfire Server started. Press any key to exit...");
            Console.ReadKey();
        }

        // Dispose OpenTelemetry resources
        openTelemetry?.Dispose();
    }

    // Define the background job method
    public static void RunBackgroundJob()
    {
        Console.WriteLine("Hello from Hangfire!");
    }
}
```

## Bibliotecas de instrumentación de OpenTelemetry verificadas {#verified-opentelemetry-instrumentation-libraries}

| Biblioteca           | Versiones | Paquete NuGet                     | Nombre de la integración     | Instrucciones de configuración            |
| ----------------- | -------- | --------------------------------- | -------------------- | ----------------------------- |
| Azure Service Bus | 7.14.0+ | [Azure.Messaging.ServiceBus][2]  | `AzureServiceBus`    | Consulte la sección `Azure SDK` a continuación |
| Quartz            | 3.1.0+  | [Quartz][30]                     | `Quartz`             | `DD_TRACE_OTEL_ENABLED=true`  |

### Azure SDK {#azure-sdk}

El SDK de Azure proporciona compatibilidad integrada con OpenTelemetry. Habilite esta compatibilidad estableciendo la variable de entorno `AZURE_EXPERIMENTAL_ENABLE_ACTIVITY_SOURCE` en `true` o configurando el modificador de contexto `Azure.Experimental.EnableActivitySource` en `true` en el código de su aplicación. Consulte la [documentación del SDK de Azure][3] para obtener más detalles.

[1]: https://opentelemetry.io/docs/languages/net/libraries/#use-natively-instrumented-libraries
[2]: https://www.nuget.org/packages/Azure.Messaging.ServiceBus
[3]: https://github.com/Azure/azure-sdk-for-net/blob/main/sdk/core/Azure.Core/samples/Diagnostics.md#enabling-experimental-tracing-features
[30]: https://www.nuget.org/packages/Quartz
{{% /tab %}}

{{% tab "Ruby" %}}

## Requisitos de compatibilidad {#compatibility-requirements-6}

El SDK de Ruby de Datadog admite la [instrumentación][18] de bibliotecas mediante la API de rastreo de OpenTelemetry para Ruby.

OpenTelemetry proporciona un [ejemplo][19] para instrumentar una aplicación de muestra.

## Configuración {#setup-6}

Para utilizar las integraciones de OpenTelemetry con el SDK de Ruby de Datadog, realice los siguientes pasos:

1. Siga las instrucciones de [configuración de OpenTelemetry][20] que figuran en la documentación del SDK de Ruby de Datadog.
2. Siga los pasos para instrumentar su servicio con la biblioteca `opentelemetry-ruby-contrib` elegida.

[18]: https://github.com/open-telemetry/opentelemetry-ruby-contrib/tree/main/instrumentation#opentelemetry-instrumentation-libraries
[19]: https://github.com/open-telemetry/opentelemetry-ruby-contrib/tree/main/instrumentation/faraday/example
[20]: /es/tracing/trace_collection/custom_instrumentation/ruby/otel/#configuring-opentelemetry-to-use-the-datadog-tracing-library


{{% /tab %}}


{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/trace_collection/
[2]: /es/tracing/trace_collection/automatic_instrumentation/
[3]: https://opentelemetry.io/docs/concepts/instrumentation/libraries/
[12]: /es/opentelemetry/interoperability/otlp_ingest_in_the_agent/?tab=host
[16]: /es/opentelemetry/interoperability/environment_variable_support
[24]: /es/getting_started/tracing/#set-up-datadog-apm
[25]: /es/opentelemetry/compatibility/#api-support
[31]: /es/opentelemetry/instrument/ddot_sdks/#enable-otlp-trace-export
[32]: /es/opentelemetry/instrument/ddot_sdks/
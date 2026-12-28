---
algolia:
  tags:
  - otel instrumentation
aliases:
- /es/opentelemetry/instrument/ddot_sdks/instrumentation_libraries/
- /es/opentelemetry/instrument/dd_sdks/instrumentation_libraries/
- /es/opentelemetry/instrument/dd_otel_sdks/instrumentation_libraries/
- /es/opentelemetry/interoperability/instrumentation_libraries
description: Utilice bibliotecas de instrumentación upstream de OpenTelemetry con
  los SDK de DDOT y los SDK upstream de OpenTelemetry para las bibliotecas que no
  cubre la instrumentación sin código del SDK de OpenTelemetry.
further_reading:
- link: tracing/guide/instrument_custom_method
  text: Instrumente un método personalizado para obtener una visibilidad profunda
    de su lógica de negocio
- link: tracing/connect_logs_and_traces
  text: Conecte sus registros y trazas juntos
- link: tracing/visualization/
  text: Explore sus servicios, recursos y trazas
- link: https://www.datadoghq.com/blog/opentelemetry-instrumentation/
  text: Obtenga más información sobre Datadog y la iniciativa de OpenTelemetry
title: Bibliotecas de instrumentación de OpenTelemetry
---
## Descripción general {#overview}

Las bibliotecas de instrumentación de OpenTelemetry añaden instrumentación para las bibliotecas y los marcos de trabajo que no cubre la instrumentación sin código del SDK de OpenTelemetry. Crean tramos con la API de OpenTelemetry, por lo que el SDK en el proceso los exporta con el resto de la telemetría.

- **SDK upstream de OpenTelemetry**: utilice las bibliotecas de instrumentación upstream de OpenTelemetry tal como las documenta el proyecto OpenTelemetry. Consulte el [OpenTelemetry Registry][33] y la documentación de su lenguaje.
- **SDK de DDOT**: los SDK de DDOT instrumentan muchas bibliotecas por sí mismos y también funcionan con bibliotecas de instrumentación upstream de OpenTelemetry para las demás. Las pestañas de lenguaje a continuación muestran cómo agregarlas.

Utilice una instrumentación para cada biblioteca. Si utiliza tanto la instrumentación del SDK de DDOT como una biblioteca de instrumentación de OpenTelemetry para la misma biblioteca, obtendrá tramos duplicados. Consulte las bibliotecas que cada SDK de DDOT instrumenta en sus [requisitos de compatibilidad][34].

## Requisitos previos {#prerequisites}

- Un SDK de DDOT, configurado como lo describe su [página de lenguaje][35]. Esa configuración incluye `DD_TRACE_OTEL_ENABLED=true`, que activa la API de OpenTelemetry.
- Un Collector de OpenTelemetry al que la aplicación pueda acceder. Datadog recomienda el [DDOT Collector][36], que se encuentra en versión preliminar.

## Configuración {#configuration}

Configure los SDK de DDOT con las [variables de entorno de OpenTelemetry compatibles][16].

## Compatibilidad con lenguajes {#language-support}

Las siguientes pestañas proporcionan los requisitos y la configuración para cada lenguaje. Java, Python, Go, Node.js y .NET utilizan su SDK de DDOT. Ruby y PHP utilizan su SDK de Datadog, que no es un SDK de DDOT. Para conocer las versiones mínimas del SDK de DDOT, consulte cada [página de lenguaje][35]. Algunas bibliotecas de instrumentación también necesitan componentes de los SDK upstream de OpenTelemetry, como los procesadores de tramos. Consulte cada pestaña para obtener más detalles.

{{< tabs >}}

{{% tab "Java" %}}

## Requisitos de compatibilidad {#compatibility-requirements}

1. El SDK de DDOT para Java admite la instrumentación de bibliotecas mediante la [API de instrumentación][4] y la `javaagent` [API de extensión][5] de OpenTelemetry.
2. Cada instrumentación debe empaquetarse como una [extensión][6] de OpenTelemetry en su propio JAR.
3. OpenTelemetry proporciona un [proyecto de extensión de ejemplo][7] que registra una [instrumentación personalizada para clases de Servlet 3][8].
4. El SDK de DDOT para Java también acepta determinados JAR de instrumentación individuales producidos por la compilación [opentelemetry-java-instrumentation][9] de OpenTelemetry, por ejemplo, el [JAR de instrumentación R2DBC][11].


<div class="alert alert-danger">
Las API en incubación de OpenTelemetry no son compatibles.
</div>

## Configuración {#setup}

Para utilizar una instrumentación de OpenTelemetry con el SDK de DDOT para Java:

1. Establezca la propiedad del sistema `dd.trace.otel.enabled` o la variable de entorno `DD_TRACE_OTEL_ENABLED` en `true`.
2. Copie el JAR de extensión de OpenTelemetry que contiene la instrumentación en el mismo contenedor que la aplicación.
3. Establezca la propiedad del sistema `otel.javaagent.extensions` o la variable de entorno `OTEL_JAVAAGENT_EXTENSIONS` en la ruta del JAR de extensión.

## Ejemplo {#example}

El siguiente ejemplo utiliza R2DBC en Java para mostrar cómo agregar la instrumentación de OpenTelemetry a su servicio y enviar los tramos faltantes a Datadog.

```sh
git clone https://github.com/eugenp/tutorials
cd tutorials/spring-reactive-modules/spring-reactive-data

curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
```

Descargue el Agent R2DBC de OpenTelemetry y ejecute su aplicación Spring Boot con el Agent de Java de Datadog y el Agent R2DBC de OpenTelemetry.

```sh
curl -Lo opentelemetry-javaagent-r2dbc.jar \
  'https://repo1.maven.org/maven2/io/opentelemetry/javaagent/instrumentation/opentelemetry-javaagent-r2dbc-1.0/2.5.0-alpha/opentelemetry-javaagent-r2dbc-1.0-2.5.0-alpha.jar'

mvn spring-boot:run -Dstart-class=com.baeldung.pagination.PaginationApplication \
  -Dspring-boot.run.jvmArguments='-javaagent:dd-java-agent.jar -Ddd.trace.otel.enabled=true -Dotel.javaagent.extensions=opentelemetry-javaagent-r2dbc.jar -Ddd.trace.split-by-tags=db.name,db.sql.table -Ddd.trace.debug=true'
```

Abra `http://127.0.0.1:8080/products` para ejecutar la consulta del producto. Con esta configuración, la instrumentación de OpenTelemetry captura las consultas R2DBC.


<div class="alert alert-danger">
El SDK de DDOT para Java no es compatible con las versiones 2.6.0-alpha y posteriores de estas instrumentaciones de OpenTelemetry.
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

1. El SDK de DDOT para Python admite [instrumentaciones][13] de bibliotecas mediante la API de rastreo de OpenTelemetry para Python.
2. OpenTelemetry proporciona un [ejemplo][14] para instrumentar una aplicación de muestra.

## Configuración {#setup-1}

Para usar instrumentaciones de OpenTelemetry con el SDK de DDOT para Python:

1. Siga las instrucciones en la sección [API de OpenTelemetry][15] en la documentación de la biblioteca de Datadog para Python.
2. Siga los pasos para instrumentar su servicio con la biblioteca `opentelemetry-python-contrib` elegida.

## Ejemplo {#example-1}

El siguiente ejemplo utiliza la instrumentación de OpenTelemetry para kafka-python con el SDK de DDOT para Python:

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

El SDK de DDOT para Go admite instrumentaciones de bibliotecas escritas con la [API de rastreo de OpenTelemetry-Go][21], incluidas las bibliotecas [`opentelemetry-go-contrib/instrumentation`][22].

{{% tracing-go-v2 %}}

La compatibilidad con OpenTelemetry no ha cambiado entre la v1 y la v2 de Go Tracer.

## Configuración {#setup-2}

Para usar integraciones de OpenTelemetry con el SDK de DDOT para Go:

1. Siga las instrucciones de las secciones Imports y Setup de la página [Instrumentación personalizada de Go usando la API de OpenTelemetry][23].
2. Siga los pasos para instrumentar su servicio con la biblioteca `opentelemetry-go-contrib` elegida.

## Ejemplo {#example-2}

El siguiente ejemplo instrumenta la biblioteca `net/http` con el SDK de DDOT para Go y la integración `net/http` de OpenTelemetry:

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
[23]: /es/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=go

{{% /tab %}}

{{% tab "Node.js" %}}

## Requisitos de compatibilidad {#compatibility-requirements-3}

El SDK de DDOT para Node.js admite [instrumentaciones][17] de bibliotecas mediante la API de rastreo de OpenTelemetry para Node.js.

## Configuración {#setup-3}

Para usar instrumentaciones de OpenTelemetry con el SDK de DDOT para Node.js:

1. Habilite la compatibilidad con la API de OpenTelemetry como se describe en [Instrumentación personalizada de Node.js usando la API de OpenTelemetry][18].
2. Siga los pasos para instrumentar su servicio con la biblioteca `opentelemetry-js-contrib` elegida.

## Ejemplo {#example-3}

El siguiente ejemplo utiliza las integraciones de OpenTelemetry `http` y `express` con el SDK de DDOT para Node.js:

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

Establezca la variable de entorno `DD_TRACE_DISABLED_INSTRUMENTATIONS` en una lista, separada por comas, de los nombres de las integraciones que desea deshabilitar. Por ejemplo, para deshabilitar las instrumentaciones de Datadog para las bibliotecas en el ejemplo, establezca lo siguiente:

```sh
DD_TRACE_DISABLED_INSTRUMENTATIONS=http,dns,express,net
```

[17]: https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/metapackages/auto-instrumentations-node#supported-instrumentations
[18]: /es/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=node_js

{{% /tab %}}

{{% tab "PHP" %}}

## Requisitos de compatibilidad {#compatibility-requirements-4}

El SDK de Datadog para PHP admite la [instrumentación][25] de bibliotecas mediante la API de rastreo de `stable` OpenTelemetry para PHP. OpenTelemetry proporciona un [ejemplo][26] para instrumentar una aplicación PHP de muestra.

## Configuración {#setup-4}

Para usar integraciones de OpenTelemetry con el SDK de Datadog para PHP:

1. Habilite la compatibilidad con la API de OpenTelemetry como se describe en [configuración de OpenTelemetry][27] en la documentación del SDK de Datadog para PHP.
2. Siga los pasos para instrumentar su servicio con la `opentelemetry-php-contrib`biblioteca  elegida.

## Ejemplo {#example-4}

Consulte la [aplicación PHP][28] de ejemplo con OpenTelemetry y la instrumentación automática de Datadog en el repositorio de `DataDog/trace-examples`GitHub .

## Configuración {#configuration-2}

Para evitar spans duplicados, deshabilite las integraciones de Datadog correspondientes. Para deshabilitar una integración, establezca su variable de entorno `DD_TRACE_<INTEGRATION>_ENABLED` en `0` o `false`. Consulte [Nombres de integración][29].

Utilice el nombre de la integración en la configuración específica de la integración. Por ejemplo, la variable de Laravel es `DD_TRACE_LARAVEL_ENABLED`:

```sh
DD_TRACE_LARAVEL_ENABLED=false
```

[25]: https://github.com/open-telemetry/opentelemetry-php-contrib/tree/main/src/Instrumentation
[26]: https://opentelemetry.io/docs/zero-code/php/
[27]: /es/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=php
[28]: https://github.com/DataDog/trace-examples/tree/master/php/Slim4OtelDropIn
[29]: /es/tracing/trace_collection/library_config/php/#integration-names

{{% /tab %}}

{{% tab ".NET" %}}

## Requisitos de compatibilidad {#compatibility-requirements-5}

El SDK de DDOT para .NET admite la instrumentación de bibliotecas que ofrecen [compatibilidad integrada con OpenTelemetry][1].

## Configuración {#setup-5}

Para usar bibliotecas de instrumentación de OpenTelemetry con el SDK de DDOT para .NET:

1. Establezca la variable de entorno `DD_TRACE_OTEL_ENABLED` en `true`.
2. Si una biblioteca necesita configuración para generar instrumentación compatible con OpenTelemetry a través de `ActivitySource`, siga sus pasos.

## Ejemplo {#example-5}

El siguiente ejemplo utiliza la integración `Hangfire` de OpenTelemetry con el SDK de DDOT para .NET:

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
| Azure Service Bus | 7.14.0+ | [Azure.Messaging.ServiceBus][2]  | `AzureServiceBus`    | Consulte la `Azure SDK`sección  a continuación |
| Quartz            | 3.1.0+  | [Quartz][30]                     | `Quartz`             | `DD_TRACE_OTEL_ENABLED=true`  |

### Azure SDK {#azure-sdk}

El SDK de Azure proporciona compatibilidad integrada con OpenTelemetry. Habilítelo estableciendo la variable de entorno `AZURE_EXPERIMENTAL_ENABLE_ACTIVITY_SOURCE` en `true` o estableciendo el modificador de contexto `Azure.Experimental.EnableActivitySource` en `true` en el código de su aplicación. Para obtener más detalles, consulte la [documentación del SDK de Azure][3].

[1]: https://opentelemetry.io/docs/languages/net/libraries/#use-natively-instrumented-libraries
[2]: https://www.nuget.org/packages/Azure.Messaging.ServiceBus
[3]: https://github.com/Azure/azure-sdk-for-net/blob/main/sdk/core/Azure.Core/samples/Diagnostics.md#enabling-experimental-tracing-features
[30]: https://www.nuget.org/packages/Quartz
{{% /tab %}}

{{% tab "Ruby" %}}

## Requisitos de compatibilidad {#compatibility-requirements-6}

El SDK de Datadog para Ruby admite la [instrumentación][18] de bibliotecas mediante la API de rastreo de OpenTelemetry para Ruby.

OpenTelemetry proporciona un [ejemplo][19] para instrumentar una aplicación de muestra.

## Configuración {#setup-6}

Para utilizar las integraciones de OpenTelemetry con el SDK de Datadog para Ruby:

1. Siga las instrucciones de [configuración de OpenTelemetry][20] en la documentación del SDK de Datadog para Ruby.
2. Siga los pasos para instrumentar su servicio con la `opentelemetry-ruby-contrib`biblioteca  elegida.

[18]: https://github.com/open-telemetry/opentelemetry-ruby-contrib/tree/main/instrumentation#opentelemetry-instrumentation-libraries
[19]: https://github.com/open-telemetry/opentelemetry-ruby-contrib/tree/main/instrumentation/faraday/example
[20]: /es/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=ruby


{{% /tab %}}


{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[16]: /es/opentelemetry/instrument/configuration/
[33]: https://opentelemetry.io/ecosystem/registry/
[34]: /es/tracing/trace_collection/compatibility/
[35]: /es/opentelemetry/instrument/manually_managed_sdks/
[36]: /es/opentelemetry/setup/ddot_collector/
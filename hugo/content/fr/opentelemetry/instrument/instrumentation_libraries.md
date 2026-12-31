---
algolia:
  tags:
  - otel instrumentation
aliases:
- /fr/opentelemetry/instrument/ddot_sdks/instrumentation_libraries/
- /fr/opentelemetry/instrument/dd_sdks/instrumentation_libraries/
- /fr/opentelemetry/instrument/dd_otel_sdks/instrumentation_libraries/
- /fr/opentelemetry/interoperability/instrumentation_libraries
description: Utilisez les bibliothèques d'instrumentation OpenTelemetry en amont avec
  les SDK DDOT et les SDK OpenTelemetry en amont, pour les bibliothèques que l'instrumentation
  sans code du SDK OpenTelemetry ne couvre pas.
further_reading:
- link: tracing/guide/instrument_custom_method
  text: Instrumenter une méthode personnalisée pour obtenir une visibilité approfondie
    sur votre logique métier
- link: tracing/connect_logs_and_traces
  text: Associer vos logs à vos traces
- link: tracing/visualization/
  text: Explorer vos services, ressources et traces
- link: https://www.datadoghq.com/blog/opentelemetry-instrumentation/
  text: En savoir plus sur Datadog et l'initiative OpenTelemetry
title: Bibliothèques d'instrumentation OpenTelemetry
---
## Présentation {#overview}

Les bibliothèques d'instrumentation OpenTelemetry ajoutent une instrumentation pour les bibliothèques et les frameworks que l'instrumentation sans code du SDK OpenTelemetry ne couvre pas. Elles créent des spans avec l'API OpenTelemetry, de sorte que le SDK exécuté dans le même processus les exporte avec le reste de la télémétrie.

- **SDK OpenTelemetry en amont** : utilisez les bibliothèques d'instrumentation OpenTelemetry en amont telles que le projet OpenTelemetry les documente. Consultez l'[OpenTelemetry Registry][33] et la documentation de votre langage.
- **SDK DDOT** : les SDK DDOT instrumentent eux-mêmes de nombreuses bibliothèques et fonctionnent également avec les bibliothèques d'instrumentation OpenTelemetry en amont pour les autres. Les onglets ci-dessous, classés par langage, montrent comment les ajouter.

Utilisez une instrumentation pour chaque bibliothèque. Si vous utilisez à la fois l'instrumentation du SDK DDOT et une bibliothèque d'instrumentation OpenTelemetry pour la même bibliothèque, vous obtiendrez des spans en double. Vérifiez les bibliothèques que chaque SDK DDOT instrumente dans ses [exigences de compatibilité][34].

## Prérequis {#prerequisites}

- Un SDK DDOT, configuré comme indiqué sur la [page consacrée à ce langage][35]. Cette configuration inclut `DD_TRACE_OTEL_ENABLED=true`, qui active l'API OpenTelemetry.
- Un collecteur OpenTelemetry que l'application peut atteindre. Datadog recommande le [DDOT Collector][36], actuellement en Preview.

## Configuration {#configuration}

Configurez les SDK DDOT avec les [variables d'environnement OpenTelemetry prises en charge][16].

## Prise en charge des langages {#language-support}

Les onglets suivants donnent les exigences et la configuration pour chaque langage. Java, Python, Go, Node.js et .NET utilisent leur SDK DDOT. Ruby et PHP utilisent leur SDK Datadog, qui n'est pas un SDK DDOT. Pour connaître les versions minimales des SDK DDOT, consultez la [page consacrée à chaque langage][35]. Certaines bibliothèques d'instrumentation nécessitent également des composants du SDK OpenTelemetry en amont, tels que des processeurs de span. Consultez chaque onglet pour plus de détails.

{{< tabs >}}

{{% tab "Java" %}}

## Exigences de compatibilité {#compatibility-requirements}

1. Le SDK DDOT pour Java prend en charge l'instrumentation de bibliothèque à l'aide de l'[API d'instrumentation][4] et de `javaagent` l'[API d'extension][5] d'OpenTelemetry.
2. Chaque instrumentation doit être empaquetée en tant qu'[extension][6] OpenTelemetry dans son propre fichier JAR.
3. OpenTelemetry fournit un [exemple de projet d'extension][7] qui enregistre une [instrumentation personnalisée pour les classes Servlet 3][8].
4. Le SDK DDOT pour Java accepte également certains fichiers JAR d'instrumentation individuels produits par la compilation [opentelemetry-java-instrumentation][9] d'OpenTelemetry, par exemple le [fichier JAR d'instrumentation R2DBC][11].


<div class="alert alert-danger">
Les API d'incubation OpenTelemetry ne sont pas prises en charge.
</div>

## Configuration {#setup}

Pour utiliser une instrumentation OpenTelemetry avec le SDK DDOT pour Java :

1. Définissez la propriété système `dd.trace.otel.enabled` ou la variable d'environnement `DD_TRACE_OTEL_ENABLED` sur `true`.
2. Copiez le fichier JAR d'extension OpenTelemetry contenant l'instrumentation dans le même conteneur que l'application.
3. Définissez la propriété système `otel.javaagent.extensions` ou la variable d'environnement `OTEL_JAVAAGENT_EXTENSIONS` sur le chemin du fichier JAR d'extension.

## Exemple {#example}

L'exemple suivant utilise R2DBC en Java pour montrer comment ajouter une instrumentation OpenTelemetry à votre service et envoyer les spans manquants à Datadog.

```sh
git clone https://github.com/eugenp/tutorials
cd tutorials/spring-reactive-modules/spring-reactive-data

curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
```

Téléchargez l'agent R2DBC OpenTelemetry et exécutez votre application Spring Boot avec à la fois l'agent Java Datadog et l'agent R2DBC OpenTelemetry.

```sh
curl -Lo opentelemetry-javaagent-r2dbc.jar \
  'https://repo1.maven.org/maven2/io/opentelemetry/javaagent/instrumentation/opentelemetry-javaagent-r2dbc-1.0/2.5.0-alpha/opentelemetry-javaagent-r2dbc-1.0-2.5.0-alpha.jar'

mvn spring-boot:run -Dstart-class=com.baeldung.pagination.PaginationApplication \
  -Dspring-boot.run.jvmArguments='-javaagent:dd-java-agent.jar -Ddd.trace.otel.enabled=true -Dotel.javaagent.extensions=opentelemetry-javaagent-r2dbc.jar -Ddd.trace.split-by-tags=db.name,db.sql.table -Ddd.trace.debug=true'
```

Ouvrez `http://127.0.0.1:8080/products` pour tester la requête de produit. Avec cette configuration, l'instrumentation d'OpenTelemetry capture les requêtes R2DBC.


<div class="alert alert-danger">
Le SDK DDOT pour Java ne prend pas en charge les versions 2.6.0-alpha et ultérieures de ces instrumentations OpenTelemetry.
</div>

## Extensions OpenTelemetry vérifiées {#verified-opentelemetry-extensions}

| Framework           | Versions | Extension OpenTelemetry                         | Noms d'instrumentation |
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

## Exigences de compatibilité {#compatibility-requirements-1}

1. Le SDK DDOT pour Python prend en charge les [instrumentations][13] de bibliothèque utilisant l'API de trace Python d'OpenTelemetry.
2. OpenTelemetry fournit un [exemple][14] pour instrumenter une application d'exemple.

## Configuration {#setup-1}

Pour utiliser les instrumentations OpenTelemetry avec le SDK DDOT pour Python :

1. Suivez les instructions de la section [OpenTelemetry API][15] dans la documentation de la bibliothèque Python Datadog.
2. Suivez les étapes pour instrumenter votre service avec la bibliothèque `opentelemetry-python-contrib` choisie.

## Exemple {#example-1}

L'exemple suivant utilise l'instrumentation OpenTelemetry pour kafka-python avec le SDK DDOT pour Python :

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

## Exigences de compatibilité {#compatibility-requirements-2}

Le SDK DDOT pour Go prend en charge les instrumentations de bibliothèque écrites à l'aide de l'[OpenTelemetry-Go Trace API][21], y compris les bibliothèques [`opentelemetry-go-contrib/instrumentation`][22].

{{% tracing-go-v2 %}}

La prise en charge d'OpenTelemetry n'a pas changé entre la v1 et la v2 du traceur Go.

## Configuration {#setup-2}

Pour utiliser les intégrations OpenTelemetry avec le SDK DDOT pour Go :

1. Suivez les instructions des sections Imports et Setup de la page [Go Custom Instrumentation using OpenTelemetry API][23].
2. Suivez les étapes pour instrumenter votre service avec la bibliothèque `opentelemetry-go-contrib` choisie.

## Exemple {#example-2}

L'exemple suivant instrumente la bibliothèque `net/http` avec le SDK DDOT pour Go et l'intégration `net/http` d'OpenTelemetry :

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
[23]: /fr/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=go

{{% /tab %}}

{{% tab "Node.js" %}}

## Exigences de compatibilité {#compatibility-requirements-3}

Le SDK DDOT pour Node.js prend en charge les [instrumentations][17] de bibliothèque utilisant l'API de trace OpenTelemetry pour Node.js.

## Configuration {#setup-3}

Pour utiliser les instrumentations OpenTelemetry avec le SDK DDOT pour Node.js :

1. Activez la prise en charge de l'API OpenTelemetry comme décrit dans [Node.js Custom Instrumentation using OpenTelemetry API][18].
2. Suivez les étapes pour instrumenter votre service avec la bibliothèque `opentelemetry-js-contrib` choisie.

## Exemple {#example-3}

L'exemple suivant utilise les intégrations OpenTelemetry `http` et `express` avec le SDK DDOT pour Node.js :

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

## Configuration {#configuration-1}

Pour éviter les spans en double, désactivez les instrumentations Datadog correspondantes.

Définissez la variable d'environnement `DD_TRACE_DISABLED_INSTRUMENTATIONS` sur une liste de noms d'intégrations à désactiver, séparés par des virgules. Par exemple, pour désactiver les instrumentations Datadog pour les bibliothèques de l'exemple, définissez ce qui suit :

```sh
DD_TRACE_DISABLED_INSTRUMENTATIONS=http,dns,express,net
```

[17]: https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/metapackages/auto-instrumentations-node#supported-instrumentations
[18]: /fr/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=node_js

{{% /tab %}}

{{% tab "PHP" %}}

## Exigences de compatibilité {#compatibility-requirements-4}

Le SDK Datadog pour PHP prend en charge l'[instrumentation][25] de bibliothèques à l'aide de l'API de trace OpenTelemetry PHP `stable`. OpenTelemetry fournit un [exemple][26] d'instrumentation d'une application PHP d'exemple.

## Configuration {#setup-4}

Pour utiliser les intégrations OpenTelemetry avec le SDK Datadog pour PHP :

1. Activez la prise en charge de l'API OpenTelemetry comme décrit dans [la configuration d'OpenTelemetry][27] dans la documentation du SDK Datadog pour PHP.
2. Suivez les étapes pour instrumenter votre service avec la bibliothèque `opentelemetry-php-contrib` choisie.

## Exemple {#example-4}

Consultez l'exemple d'[application PHP][28] avec OpenTelemetry et l'instrumentation automatique Datadog dans le dépôt GitHub `DataDog/trace-examples`.

## Configuration {#configuration-2}

Pour éviter les spans en double, désactivez les intégrations Datadog correspondantes. Pour désactiver une intégration, définissez sa variable d'environnement `DD_TRACE_<INTEGRATION>_ENABLED` sur `0` ou `false`. Consultez [Noms des intégrations][29].

Utilisez le nom de l'intégration dans la configuration spécifique à l'intégration. Par exemple, la variable Laravel est `DD_TRACE_LARAVEL_ENABLED` :

```sh
DD_TRACE_LARAVEL_ENABLED=false
```

[25]: https://github.com/open-telemetry/opentelemetry-php-contrib/tree/main/src/Instrumentation
[26]: https://opentelemetry.io/docs/zero-code/php/
[27]: /fr/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=php
[28]: https://github.com/DataDog/trace-examples/tree/master/php/Slim4OtelDropIn
[29]: /fr/tracing/trace_collection/library_config/php/#integration-names

{{% /tab %}}

{{% tab ".NET" %}}

## Exigences de compatibilité {#compatibility-requirements-5}

Le SDK DDOT pour .NET prend en charge les instrumentations de bibliothèques qui bénéficient d'une [prise en charge intégrée d'OpenTelemetry][1].

## Configuration {#setup-5}

Pour utiliser les bibliothèques d'instrumentation OpenTelemetry avec le SDK DDOT pour .NET :

1. Définissez la variable d'environnement `DD_TRACE_OTEL_ENABLED` sur `true`.
2. Si une bibliothèque nécessite une configuration pour générer une instrumentation compatible avec OpenTelemetry via `ActivitySource`, suivez les instructions correspondantes.

## Exemple {#example-5}

L'exemple suivant utilise l'intégration `Hangfire` d'OpenTelemetry avec le SDK DDOT pour .NET :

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

## Bibliothèques d'instrumentation OpenTelemetry vérifiées {#verified-opentelemetry-instrumentation-libraries}

| Bibliothèque           | Versions | Package NuGet                     | Nom de l'intégration     | Instructions de configuration            |
| ----------------- | -------- | --------------------------------- | -------------------- | ----------------------------- |
| Azure Service Bus | 7.14.0+ | [Azure.Messaging.ServiceBus][2]  | `AzureServiceBus`    | Voir la section `Azure SDK` ci-dessous |
| Quartz            | 3.1.0+  | [Quartz][30]                     | `Quartz`             | `DD_TRACE_OTEL_ENABLED=true`  |

### SDK Azure {#azure-sdk}

Le SDK Azure offre une prise en charge intégrée d'OpenTelemetry. Activez-la en définissant la variable d'environnement `AZURE_EXPERIMENTAL_ENABLE_ACTIVITY_SOURCE` sur `true` ou en définissant le commutateur de contexte `Azure.Experimental.EnableActivitySource` sur `true` dans le code de votre application. Pour plus de détails, consultez la [documentation du SDK Azure][3].

[1]: https://opentelemetry.io/docs/languages/net/libraries/#use-natively-instrumented-libraries
[2]: https://www.nuget.org/packages/Azure.Messaging.ServiceBus
[3]: https://github.com/Azure/azure-sdk-for-net/blob/main/sdk/core/Azure.Core/samples/Diagnostics.md#enabling-experimental-tracing-features
[30]: https://www.nuget.org/packages/Quartz
{{% /tab %}}

{{% tab "Ruby" %}}

## Exigences de compatibilité {#compatibility-requirements-6}

Le SDK Datadog pour Ruby prend en charge l'[instrumentation][18] des bibliothèques à l'aide de l'API de trace OpenTelemetry Ruby.

OpenTelemetry fournit un [exemple][19] d'instrumentation d'une application type.

## Configuration {#setup-6}

Pour utiliser les intégrations OpenTelemetry avec le SDK Datadog pour Ruby :

1. Suivez les instructions de la section [Configuration d'OpenTelemetry][20] de la documentation du SDK Datadog pour Ruby.
2. Suivez les étapes pour instrumenter votre service avec la bibliothèque `opentelemetry-ruby-contrib` choisie.

[18]: https://github.com/open-telemetry/opentelemetry-ruby-contrib/tree/main/instrumentation#opentelemetry-instrumentation-libraries
[19]: https://github.com/open-telemetry/opentelemetry-ruby-contrib/tree/main/instrumentation/faraday/example
[20]: /fr/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=ruby


{{% /tab %}}


{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[16]: /fr/opentelemetry/instrument/configuration/
[33]: https://opentelemetry.io/ecosystem/registry/
[34]: /fr/tracing/trace_collection/compatibility/
[35]: /fr/opentelemetry/instrument/manually_managed_sdks/
[36]: /fr/opentelemetry/setup/ddot_collector/
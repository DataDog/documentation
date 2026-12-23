---
algolia:
  tags:
  - otel instrumentation
aliases:
- /ko/opentelemetry/instrument/ddot_sdks/instrumentation_libraries/
- /ko/opentelemetry/instrument/dd_sdks/instrumentation_libraries/
- /ko/opentelemetry/instrument/dd_otel_sdks/instrumentation_libraries/
- /ko/opentelemetry/interoperability/instrumentation_libraries
description: OpenTelemetry SDK의 제로 코드 계측이 다루지 않는 라이브러리에는 DDOT SDK 및 업스트림 OpenTelemetry
  SDK와 함께 업스트림 OpenTelemetry 계측 라이브러리를 사용하세요.
further_reading:
- link: tracing/guide/instrument_custom_method
  text: 사용자 지정 메서드를 계측하여 비즈니스 로직에 대한 심층 가시성 확보
- link: tracing/connect_logs_and_traces
  text: 로그 및 트레이스를 연결
- link: tracing/visualization/
  text: 서비스, 리소스, 트레이스 둘러보기
- link: https://www.datadoghq.com/blog/opentelemetry-instrumentation/
  text: Datadog 및 OpenTelemetry 이니셔티브에 관해 자세히 알아보기
title: OpenTelemetry 계측 라이브러리
---
## Overview {#overview}

OpenTelemetry 계측 라이브러리는 OpenTelemetry SDK의 제로 코드 계측이 다루지 않는 라이브러리 및 프레임워크에 대한 계측을 추가합니다. 이 라이브러리는 OpenTelemetry API로 스팬을 생성하므로, 프로세스 내 SDK가 나머지 텔레메트리와 함께 이를 내보냅니다.

- **업스트림 OpenTelemetry SDK**: OpenTelemetry 프로젝트 문서에 설명된 대로 업스트림 OpenTelemetry 계측 라이브러리를 사용하세요. [OpenTelemetry 레지스트리][33] 및 해당 언어의 문서를 참조하세요.
- **DDOT SDK**: DDOT SDK는 많은 라이브러리를 자체적으로 계측하며, 다른 라이브러리에 대해서는 업스트림 OpenTelemetry 계측 라이브러리와 함께 작동합니다. 아래 언어 탭에서 추가 방법을 확인할 수 있습니다.

각 라이브러리에 하나의 계측을 사용하세요. 동일한 라이브러리에 대해 DDOT SDK의 계측과 OpenTelemetry 계측 라이브러리를 모두 사용하면 스팬이 중복됩니다. 각 DDOT SDK가 계측하는 라이브러리는 [호환성 요구 사항][34]에서 확인하세요.

## Prerequisites {#prerequisites}

- [언어 페이지][35]에 설명된 대로 설정된 DDOT SDK. 해당 설정에는 OpenTelemetry API를 켜는 `DD_TRACE_OTEL_ENABLED=true`이 포함됩니다.
- 애플리케이션이 연결할 수 있는 OpenTelemetry Collector. Datadog은 현재 미리 보기 상태인 [DDOT Collector][36] 사용을 권장합니다.

## 구성 {#configuration}

[지원되는 OpenTelemetry 환경 변수][16]를 사용하여 DDOT SDK를 구성하세요.

## 언어 지원 {#language-support}

다음 탭에서 각 언어에 대한 요구 사항 및 설정을 확인할 수 있습니다. Java, Python, Go, Node.js 및 .NET은 해당 DDOT SDK를 사용합니다. Ruby 및 PHP는 DDOT SDK가 아닌 Datadog SDK를 사용합니다. 최소 DDOT SDK 버전은 각 [언어 페이지][35]를 참조하세요. 일부 계측 라이브러리는 스팬 프로세서와 같은 업스트림 OpenTelemetry SDK 구성 요소도 필요로 합니다. 자세한 내용은 각 탭을 참조하세요.

{{< tabs >}}

{{% tab "Java" %}}

## 호환성 요구 사항 {#compatibility-requirements}

1. DDOT SDK for Java는 OpenTelemetry의 [계측 API][4] 및 `javaagent` [확장 API][5]를 사용하는 라이브러리 계측을 지원합니다.
2. 각 계측은 자체 JAR 내의 OpenTelemetry [확장][6]으로 패키징되어야 합니다.
3. OpenTelemetry는 사용자 지정 [Servlet 3 클래스용 계측][8]을 등록하는 [예제 확장 프로젝트][7]를 제공합니다.
4. DDOT SDK for Java는 OpenTelemetry의 [opentelemetry-java-instrumentation][9] 빌드에서 생성된 일부 개별 계측 JAR(예: [R2DBC 계측 JAR][11])도 허용합니다.


<div class="alert alert-danger">
OpenTelemetry 인큐베이터 API는 지원되지 않습니다.
</div>

## 설정 {#setup}

DDOT SDK for Java와 함께 OpenTelemetry 계측을 사용하는 방법:

1. `dd.trace.otel.enabled` 시스템 속성 또는 `DD_TRACE_OTEL_ENABLED` 환경 변수를 `true`로 설정합니다.
2. 계측이 포함된 OpenTelemetry 확장 JAR을 애플리케이션과 동일한 컨테이너에 복사합니다.
3. `otel.javaagent.extensions` 시스템 속성 또는 `OTEL_JAVAAGENT_EXTENSIONS` 환경 변수를 확장 JAR 경로로 설정합니다.

## 예시 {#example}

다음 예제에서는 Java에서 R2DBC를 사용하여 서비스에 OpenTelemetry 계측을 추가하고 누락된 스팬을 Datadog으로 보내는 방법을 보여줍니다.

```sh
git clone https://github.com/eugenp/tutorials
cd tutorials/spring-reactive-modules/spring-reactive-data

curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
```

OpenTelemetry R2DBC Agent를 다운로드하고 Datadog Java Agent와 OpenTelemetry R2DBC Agent를 모두 사용하여 Spring Boot 애플리케이션을 실행합니다.

```sh
curl -Lo opentelemetry-javaagent-r2dbc.jar \
  'https://repo1.maven.org/maven2/io/opentelemetry/javaagent/instrumentation/opentelemetry-javaagent-r2dbc-1.0/2.5.0-alpha/opentelemetry-javaagent-r2dbc-1.0-2.5.0-alpha.jar'

mvn spring-boot:run -Dstart-class=com.baeldung.pagination.PaginationApplication \
  -Dspring-boot.run.jvmArguments='-javaagent:dd-java-agent.jar -Ddd.trace.otel.enabled=true -Dotel.javaagent.extensions=opentelemetry-javaagent-r2dbc.jar -Ddd.trace.split-by-tags=db.name,db.sql.table -Ddd.trace.debug=true'
```

`http://127.0.0.1:8080/products`을 열어 제품 쿼리를 실행합니다. 이 설정을 사용하면 OpenTelemetry의 계측이 R2DBC 쿼리를 캡처합니다.


<div class="alert alert-danger">
DDOT SDK for Java는 이러한 OpenTelemetry 계측의 2.6.0-alpha 버전 및 그 이후 버전을 지원하지 않습니다.
</div>

## 검증된 OpenTelemetry 확장 {#verified-opentelemetry-extensions}

| 프레임워크           | 버전 | OpenTelemetry 확장                         | 계측 이름 |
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

## 호환성 요구 사항 {#compatibility-requirements-1}

1. Python용 DDOT SDK는 OpenTelemetry Python Trace API를 사용하는 라이브러리 [계측][13]을 지원합니다.
2. OpenTelemetry는 샘플 애플리케이션 계측을 위한 [예시][14]를 제공합니다.

## 설정 {#setup-1}

Python용 DDOT SDK와 함께 OpenTelemetry 계측을 사용하는 방법:

1. Datadog Python 라이브러리 문서의 [OpenTelemetry API][15] 섹션에 있는 지침을 따릅니다.
2. 선택한 `opentelemetry-python-contrib` 라이브러리로 서비스를 계측하는 단계를 따릅니다.

## 예시 {#example-1}

다음 예시는 Python용 DDOT SDK와 함께 kafka-python용 OpenTelemetry 계측을 사용합니다.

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

## 호환성 요구 사항 {#compatibility-requirements-2}

Go용 DDOT SDK는 [`opentelemetry-go-contrib/instrumentation`][22] 라이브러리를 포함하여 [OpenTelemetry-Go Trace API][21]를 사용하여 작성된 라이브러리 계측을 지원합니다.

{{% tracing-go-v2 %}}

Go Tracer의 v1과 v2 사이에서 OpenTelemetry 지원은 변경되지 않았습니다.

## 설정 {#setup-2}

Go용 DDOT SDK와 함께 OpenTelemetry 통합을 사용하는 방법:

1. [OpenTelemetry API를 사용한 Go 사용자 지정 계측][23] 페이지의 Imports 및 Setup 섹션에 있는 지침을 따릅니다.
2. 선택한 `opentelemetry-go-contrib` 라이브러리로 서비스를 계측하는 단계를 따릅니다.

## 예시 {#example-2}

다음 예시는 Go용 DDOT SDK 및 OpenTelemetry의 `net/http` 통합을 사용하여 `net/http` 라이브러리를 계측합니다.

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
[23]: /ko/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=go

{{% /tab %}}

{{% tab "Node.js" %}}

## 호환성 요구 사항 {#compatibility-requirements-3}

Node.js용 DDOT SDK는 OpenTelemetry Node.js Trace API를 사용하는 라이브러리 [계측][17]을 지원합니다.

## 설정 {#setup-3}

Node.js용 DDOT SDK와 함께 OpenTelemetry 계측을 사용하는 방법:

1. [OpenTelemetry API를 사용한 Node.js 사용자 지정 계측][18]에 설명된 대로 OpenTelemetry API 지원을 활성화합니다.
2. 선택한 `opentelemetry-js-contrib` 라이브러리로 서비스를 계측하는 단계를 따릅니다.

## 예시 {#example-3}

다음 예시는 Node.js용 DDOT SDK와 함께 `http` 및 `express` OpenTelemetry 통합을 사용합니다.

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

## 구성 {#configuration-1}

중복 스팬을 방지하려면 해당 Datadog 계측을 비활성화합니다.

`DD_TRACE_DISABLED_INSTRUMENTATIONS` 환경 변수를 비활성화할 통합 이름을 쉼표로 구분한 목록으로 설정합니다. 예를 들어, 예제에 있는 라이브러리에 대한 Datadog 계측을 비활성화하려면 다음과 같이 설정합니다.

```sh
DD_TRACE_DISABLED_INSTRUMENTATIONS=http,dns,express,net
```

[17]: https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/metapackages/auto-instrumentations-node#supported-instrumentations
[18]: /ko/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=node_js

{{% /tab %}}

{{% tab "PHP" %}}

## 호환성 요구 사항 {#compatibility-requirements-4}

Datadog SDK for PHP는 `stable` OpenTelemetry PHP Trace API를 사용한 라이브러리 [계측][25]을 지원합니다. OpenTelemetry는 샘플 PHP 애플리케이션을 계측하기 위한 [예제][26]를 제공합니다.

## 설정 {#setup-4}

Datadog SDK for PHP와 함께 OpenTelemetry 통합을 사용하는 방법:

1. Datadog SDK for PHP 문서의 [OpenTelemetry 구성][27]에 설명된 대로 OpenTelemetry API 지원을 활성화합니다.
2. 선택한 `opentelemetry-php-contrib` 라이브러리로 서비스를 계측하는 단계를 따릅니다.

## 예시 {#example-4}

`DataDog/trace-examples` GitHub 저장소에서 OpenTelemetry 및 Datadog 자동 계측이 포함된 샘플 [PHP 애플리케이션][28]을 참조하세요.

## 구성 {#configuration-2}

중복 스팬을 방지하려면 해당 Datadog 통합을 비활성화합니다. 통합을 비활성화하려면 해당 `DD_TRACE_<INTEGRATION>_ENABLED` 환경 변수를 `0` 또는 `false`으로 설정합니다. [통합 이름][29]을 참조하세요.

통합별 구성에서 통합 이름을 사용합니다. 예를 들어, Laravel 변수는 `DD_TRACE_LARAVEL_ENABLED`입니다.

```sh
DD_TRACE_LARAVEL_ENABLED=false
```

[25]: https://github.com/open-telemetry/opentelemetry-php-contrib/tree/main/src/Instrumentation
[26]: https://opentelemetry.io/docs/zero-code/php/
[27]: /ko/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=php
[28]: https://github.com/DataDog/trace-examples/tree/master/php/Slim4OtelDropIn
[29]: /ko/tracing/trace_collection/library_config/php/#integration-names

{{% /tab %}}

{{% tab ".NET" %}}

## 호환성 요구 사항 {#compatibility-requirements-5}

.NET용 DDOT SDK는 [기본 제공 OpenTelemetry 지원][1]이 포함된 라이브러리 계측을 지원합니다.

## 설정 {#setup-5}

.NET용 DDOT SDK와 함께 OpenTelemetry 계측 라이브러리를 사용하는 방법:

1. `DD_TRACE_OTEL_ENABLED` 환경 변수에 `true` 값을 설정합니다.
2. 라이브러리에서 `ActivitySource`을 통해 OpenTelemetry 호환 계측을 생성하려면 구성이 필요한 경우 해당 단계를 따릅니다.

## 예시 {#example-5}

다음 예제에서는 .NET용 DDOT SDK와 함께 `Hangfire` OpenTelemetry 통합을 사용합니다.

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

## 검증된 OpenTelemetry 계측 라이브러리 {#verified-opentelemetry-instrumentation-libraries}

| 라이브러리           | 버전 | NuGet 패키지                     | 통합 이름     | 설정 지침            |
| ----------------- | -------- | --------------------------------- | -------------------- | ----------------------------- |
| Azure Service Bus | 7.14.0+ | [Azure.Messaging.ServiceBus][2]  | `AzureServiceBus`    | 아래 `Azure SDK` 섹션을 참조하세요 |
| Quartz            | 3.1.0+  | [Quartz][30]                     | `Quartz`             | `DD_TRACE_OTEL_ENABLED=true`  |

### Azure SDK {#azure-sdk}

Azure SDK는 OpenTelemetry를 기본적으로 지원합니다. `AZURE_EXPERIMENTAL_ENABLE_ACTIVITY_SOURCE` 환경 변수를 `true`으로 설정하거나 애플리케이션 코드에서 `Azure.Experimental.EnableActivitySource` 컨텍스트 스위치를 `true`로 설정하여 활성화합니다. 자세한 내용은 [Azure SDK 설명서][3]를 참조하세요.

[1]: https://opentelemetry.io/docs/languages/net/libraries/#use-natively-instrumented-libraries
[2]: https://www.nuget.org/packages/Azure.Messaging.ServiceBus
[3]: https://github.com/Azure/azure-sdk-for-net/blob/main/sdk/core/Azure.Core/samples/Diagnostics.md#enabling-experimental-tracing-features
[30]: https://www.nuget.org/packages/Quartz
{{% /tab %}}

{{% tab "Ruby" %}}

## 호환성 요구 사항 {#compatibility-requirements-6}

Datadog SDK for Ruby는 OpenTelemetry Ruby Trace API를 사용하는 라이브러리 [계측][18]을 지원합니다.

OpenTelemetry는 샘플 애플리케이션 계측을 위한 [예제][19]를 제공합니다.

## 설정 {#setup-6}

Datadog SDK for Ruby와 함께 OpenTelemetry 통합을 사용하는 방법:

1. Datadog SDK for Ruby 설명서의 [OpenTelemetry 구성][20]에 있는 지침을 따릅니다.
2. 선택한 `opentelemetry-ruby-contrib` 라이브러리로 서비스를 계측하는 단계를 따릅니다.

[18]: https://github.com/open-telemetry/opentelemetry-ruby-contrib/tree/main/instrumentation#opentelemetry-instrumentation-libraries
[19]: https://github.com/open-telemetry/opentelemetry-ruby-contrib/tree/main/instrumentation/faraday/example
[20]: /ko/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=ruby


{{% /tab %}}


{{< /tabs >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[16]: /ko/opentelemetry/instrument/configuration/
[33]: https://opentelemetry.io/ecosystem/registry/
[34]: /ko/tracing/trace_collection/compatibility/
[35]: /ko/opentelemetry/instrument/manually_managed_sdks/
[36]: /ko/opentelemetry/setup/ddot_collector/
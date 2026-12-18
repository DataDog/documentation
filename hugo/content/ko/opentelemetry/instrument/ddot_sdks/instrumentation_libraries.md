---
algolia:
  tags:
  - otel instrumentation
aliases:
- /ko/opentelemetry/instrument/dd_sdks/instrumentation_libraries/
- /ko/opentelemetry/instrument/dd_otel_sdks/instrumentation_libraries/
- /ko/opentelemetry/interoperability/instrumentation_libraries
further_reading:
- link: tracing/guide/instrument_custom_method
  text: 사용자 지정 메서드를 계측하여 비즈니스 로직에 대한 심층 가시성 확보
- link: tracing/connect_logs_and_traces
  text: 로그 및 트레이스를 연결
- link: tracing/visualization/
  text: 서비스, 리소스, 트레이스 둘러보기
- link: https://www.datadoghq.com/blog/opentelemetry-instrumentation/
  text: Datadog 및 OpenTelemetry 이니셔티브에 관해 자세히 알아보기
title: 업스트림 OpenTelemetry 계측 라이브러리 사용
---
Datadog은 Datadog SDK가 지원하지 않는 라이브러리에 대해 SDK를 변경하지 않고도 관측 가능성을 제공하는 OpenTelemetry 호환 계측을 지원합니다. 이러한 프레임워크로 Datadog의 추적 기능을 확장할 수 있습니다.

Datadog SDK 언어 지원 및 설정은 [Datadog SDK 사용하기][32]를 참조하세요.

## 전제 조건 {#prerequisites}

- 아래의 언어별 설정에 설명된 대로 OpenTelemetry API 지원을 위해 구성된 Datadog SDK.
- 텔레메트리 대상: Datadog 추적 내보내기를 위한 [Datadog Agent][24] 또는 [지원되는 OTLP 추적 내보내기][31]를 위한 OTLP 호환 수신기.
- 각 통합에는 하나의 계측만 사용하세요. 동일한 통합에 대해 Datadog 및 OpenTelemetry 계측을 모두 활성화하면 중복 스팬이 생성될 수 있습니다.

## 구성 {#configuration}

[지원되는 OpenTelemetry 환경 변수][16]를 사용하여 Datadog SDK를 구성할 수 있습니다.

## 언어 지원 {#language-support}

스팬 프로세서와 같은 업스트림 SDK 구성 요소에 대한 요구 사항을 포함한 계측 라이브러리 호환성은 언어별로 다릅니다. 아래의 언어별 설정 및 호환성 요구 사항을 참조하세요.

Datadog SDK는 일부 언어에서 OpenTelemetry 메트릭 및 로그 API도 지원합니다. 자세한 내용은 [OpenTelemetry API 지원][25]을 참조하세요. 지원되지 않는 언어의 경우 업스트림 OpenTelemetry SDK 및 OTLP 수집을 사용하세요.

이 표에는 OpenTelemetry Traces API에 대한 최소 SDK 버전이 나열되어 있습니다. OTLP 내보내기 버전 및 프로토콜에 대한 내용은 [DDOT SDK OTLP 추적 내보내기][31]를 참조하세요.

| 언어 | Traces API 최소 버전 |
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

## 호환성 요구 사항 {#compatibility-requirements}

1. Datadog Java SDK는 OpenTelemetry의 [계측 API][4] 및 `javaagent` [확장 API][5]를 사용하는 라이브러리 계측을 지원합니다.
2. 각 계측은 별도의 JAR 파일에 OpenTelemetry [확장][6]으로 패키징해야 합니다.
3. OpenTelemetry는 사용자 지정 [Servlet 3 클래스용 계측][8]을 등록하는 [예제 확장 프로젝트][7]를 제공합니다.
4. Java Datadog SDK는 OpenTelemetry의 [opentelemetry-java-instrumentation][9] 빌드에서 생성된 일부 개별 계측 JAR(예: [R2DBC 계측 JAR][11])도 허용합니다.


<div class="alert alert-danger">
OpenTelemetry 인큐베이터 API는 지원되지 않습니다.
</div>

## 설정 {#setup}

Datadog Java SDK와 함께 OpenTelemetry 계측을 사용하려면:

1. `dd.trace.otel.enabled` 시스템 속성 또는 `DD_TRACE_OTEL_ENABLED` 환경 변수를 `true` 값으로 설정합니다.
2. 계측이 포함된 OpenTelemetry 확장 JAR을 애플리케이션과 동일한 컨테이너에 복사합니다.
3. `otel.javaagent.extensions` 시스템 속성 또는 `OTEL_JAVAAGENT_EXTENSIONS` 환경 변수를 확장 JAR 경로로 설정합니다.

## 예시 {#example}

다음은 Java에서 R2DBC를 사용하여 OpenTelemetry 계측을 서비스에 추가하고 Datadog으로 데이터 전송을 시작하여 누락된 모든 스팬을 캡처하는 방법을 보여주는 단계별 예제입니다.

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

제품 쿼리를 실행하려면 `http://127.0.0.1:8080/products`을 엽니다. 이 설정을 사용하면 OpenTelemetry의 계측을 사용하여 R2DBC 쿼리에 대한 전체 관측 가능성을 보장할 수 있습니다.


<div class="alert alert-danger">
이러한 OpenTelemetry 계측의 2.6.0-alpha 이상 버전은 Datadog Java SDK에서 지원되지 않습니다.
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

1. Datadog Python SDK는 OpenTelemetry Python Trace API를 사용하는 라이브러리 [계측][13]을 지원합니다.
2. OpenTelemetry는 샘플 애플리케이션을 계측하기 위한 [예제][14]를 제공합니다.

## 설정 {#setup-1}

Datadog Python SDK와 함께 OpenTelemetry 계측을 사용하려면 다음 단계를 수행합니다.

1. Datadog Python 라이브러리 문서의 [OpenTelemetry API][15] 섹션에 있는 지침을 따릅니다.
2. 선택한 `opentelemetry-python-contrib` 라이브러리로 서비스를 계측하기 위한 단계를 따릅니다.

## 예시 {#example-1}

다음은 Datadog Python SDK를 사용하여 OpenTelemetry의 kafka-python 라이브러리를 계측하는 예시입니다.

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

Go Datadog SDK는 [`opentelemetry-go-contrib/instrumentation`][22] 라이브러리를 포함하여 [OpenTelemetry-Go Trace API][21]를 사용하여 작성된 라이브러리 계측을 지원합니다.

{{% tracing-go-v2 %}}

OpenTelemetry 지원은 Go Tracer v1과 v2 사이에서 변경되지 않았습니다.

## 설정 {#setup-2}

OpenTelemetry 통합을 Datadog Go SDK와 함께 사용하려면 다음 단계를 수행합니다.

1. [Go Custom Instrumentation using OpenTelemetry API][23] 페이지의 Imports 및 Setup 섹션에 있는 지침을 따릅니다.
2. 선택한 `opentelemetry-go-contrib` 라이브러리로 서비스를 계측하기 위한 단계를 따릅니다.

## 예시 {#example-2}

다음 예시는 `net/http` 라이브러리를 Go Datadog SDK 및 OpenTelemetry의 `net/http` 통합으로 계측하는 방법을 보여줍니다.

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
[23]: https://docs.datadoghq.com/ko/tracing/trace_collection/custom_instrumentation/go/otel/#imports

{{% /tab %}}

{{% tab "Node.js" %}}

## 호환성 요구 사항 {#compatibility-requirements-3}

Datadog Node.js SDK는 OpenTelemetry Node.js Trace API를 사용하는 라이브러리 [계측][17]을 지원합니다.

## 설정 {#setup-3}

Datadog Node.js SDK에서 OpenTelemetry 계측을 사용하는 방법은 다음과 같습니다.

1. [Node.js Custom Instrumentation using OpenTelemetry API][18]에 설명된 대로 OpenTelemetry API 지원을 활성화합니다.
2. 선택한 `opentelemetry-js-contrib` 라이브러리로 서비스를 계측하기 위한 단계를 따릅니다.

## 예시 {#example-3}

다음 예시는 `http` 및 `express` OpenTelemetry 통합을 Datadog Node.js SDK로 계측하는 방법을 보여줍니다.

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

중복 스팬을 방지하려면 해당 Datadog 계측을 비활성화하세요.

비활성화할 통합 이름을 쉼표로 구분한 목록으로 `DD_TRACE_DISABLED_INSTRUMENTATIONS` 환경 변수를 설정합니다. 예를 들어, 설정 예시에서 사용된 라이브러리에 대한 Datadog 계측을 비활성화하려면 다음을 설정합니다.

```sh
DD_TRACE_DISABLED_INSTRUMENTATIONS=http,dns,express,net
```

[17]: https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/metapackages/auto-instrumentations-node#supported-instrumentations
[18]: /ko/tracing/trace_collection/custom_instrumentation/otel_instrumentation/nodejs/#setup

{{% /tab %}}

{{% tab "PHP" %}}

## 호환성 요구 사항 {#compatibility-requirements-4}

Datadog PHP SDK는 `stable` OpenTelemetry PHP Trace API를 사용하는 라이브러리 [계측][25]을 지원합니다. OpenTelemetry는 샘플 PHP 애플리케이션을 계측하기 위한 [예시][26]를 제공합니다.

## 설정 {#setup-4}

Datadog PHP SDK와 함께 OpenTelemetry 통합을 사용하려면 다음 단계를 따릅니다.

1. Datadog PHP SDK 문서의 [OpenTelemetry 구성][27]에 설명된 대로 OpenTelemetry API 지원을 활성화합니다.
2. 선택한 `opentelemetry-php-contrib` 라이브러리로 서비스를 계측하는 단계를 따릅니다.

## 예시 {#example-4}

OpenTelemetry 및 Datadog 자동 계측이 포함된 샘플 [PHP 애플리케이션][28]은 `DataDog/trace-examples` GitHub 저장소에서 찾을 수 있습니다.

## 구성 {#configuration-2}

중복 스팬을 방지하려면 해당 Datadog 통합을 비활성화할 수 있습니다. 통합을 비활성화하려면 `DD_TRACE_<INTEGRATION>_ENABLED` 환경 변수를 `0` 또는 `false`으로 설정합니다([통합 이름][29] 참조).

통합별 구성을 설정할 때는 Laravel의 통합 이름인 `DD_TRACE_LARAVEL_ENABLED`처럼 통합 이름을 사용합니다.

```sh
DD_TRACE_LARAVEL_ENABLED=false
```

[25]: https://github.com/open-telemetry/opentelemetry-php-contrib/tree/main/src/Instrumentation
[26]: https://opentelemetry.io/docs/zero-code/php/
[27]: /ko/tracing/trace_collection/custom_instrumentation/php/otel/#setup
[28]: https://github.com/DataDog/trace-examples/tree/master/php/Slim4OtelDropIn
[29]: /ko/tracing/trace_collection/library_config/php/#integration-names

{{% /tab %}}

{{% tab ".NET" %}}

## 호환성 요구 사항 {#compatibility-requirements-5}

Datadog .NET SDK는 [기본 제공 OpenTelemetry 지원][1]과 함께 제공되는 라이브러리 계측을 지원합니다.

## 설정 {#setup-5}

Datadog .NET SDK와 함께 OpenTelemetry 계측 라이브러리를 사용하려면 다음 단계를 따릅니다.

1. `DD_TRACE_OTEL_ENABLED` 환경 변수를 `true`으로 설정합니다.
2. 해당하는 라이브러리가 있다면 각 라이브러리를 구성하여 `ActivitySource`를 통해 OpenTelemetry 호환 계측을 생성하는 단계를 따릅니다.

## 예시 {#example-5}

다음 예제는 Datadog .NET SDK를 사용하여 `Hangfire` OpenTelemetry 통합을 계측하는 방법을 보여줍니다.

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
| Azure Service Bus | 7.14.0+ | [Azure.Messaging.ServiceBus][2]  | `AzureServiceBus`    | 아래 `Azure SDK` 섹션 참조 |
| Quartz            | 3.1.0+  | [Quartz][30]                     | `Quartz`             | `DD_TRACE_OTEL_ENABLED=true`  |

### Azure SDK {#azure-sdk}

Azure SDK는 기본 제공 OpenTelemetry 지원을 제공합니다. `AZURE_EXPERIMENTAL_ENABLE_ACTIVITY_SOURCE` 환경 변수를 `true`로 설정하거나 애플리케이션 코드에서 `Azure.Experimental.EnableActivitySource` 컨텍스트 스위치를 `true`로 설정하여 활성화합니다. 자세한 내용은 [Azure SDK 문서][3]를 참조하세요.

[1]: https://opentelemetry.io/docs/languages/net/libraries/#use-natively-instrumented-libraries
[2]: https://www.nuget.org/packages/Azure.Messaging.ServiceBus
[3]: https://github.com/Azure/azure-sdk-for-net/blob/main/sdk/core/Azure.Core/samples/Diagnostics.md#enabling-experimental-tracing-features
[30]: https://www.nuget.org/packages/Quartz
{{% /tab %}}

{{% tab "Ruby" %}}

## 호환성 요구 사항 {#compatibility-requirements-6}

Datadog Ruby SDK는 OpenTelemetry Ruby Trace API를 사용하는 라이브러리 [계측][18]을 지원합니다.

OpenTelemetry는 샘플 애플리케이션을 계측하기 위한 [예제][19]를 제공합니다.

## 설정 {#setup-6}

Datadog Ruby SDK에서 OpenTelemetry 통합을 사용하려면 다음 단계를 수행합니다.

1. Datadog Ruby SDK 문서의 [OpenTelemetry 구성][20]에 있는 지침을 따릅니다.
2. 선택한 `opentelemetry-ruby-contrib` 라이브러리로 서비스를 계측하는 단계를 따릅니다.

[18]: https://github.com/open-telemetry/opentelemetry-ruby-contrib/tree/main/instrumentation#opentelemetry-instrumentation-libraries
[19]: https://github.com/open-telemetry/opentelemetry-ruby-contrib/tree/main/instrumentation/faraday/example
[20]: /ko/tracing/trace_collection/custom_instrumentation/ruby/otel/#configuring-opentelemetry-to-use-the-datadog-tracing-library


{{% /tab %}}


{{< /tabs >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/trace_collection/
[2]: /ko/tracing/trace_collection/automatic_instrumentation/
[3]: https://opentelemetry.io/docs/concepts/instrumentation/libraries/
[12]: /ko/opentelemetry/interoperability/otlp_ingest_in_the_agent/?tab=host
[16]: /ko/opentelemetry/interoperability/environment_variable_support
[24]: /ko/getting_started/tracing/#set-up-datadog-apm
[25]: /ko/opentelemetry/compatibility/#api-support
[31]: /ko/opentelemetry/instrument/ddot_sdks/#enable-otlp-trace-export
[32]: /ko/opentelemetry/instrument/ddot_sdks/
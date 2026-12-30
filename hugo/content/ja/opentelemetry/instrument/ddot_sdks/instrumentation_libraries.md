---
algolia:
  tags:
  - otel instrumentation
aliases:
- /ja/opentelemetry/instrument/dd_sdks/instrumentation_libraries/
- /ja/opentelemetry/instrument/dd_otel_sdks/instrumentation_libraries/
- /ja/opentelemetry/interoperability/instrumentation_libraries
further_reading:
- link: tracing/guide/instrument_custom_method
  text: カスタムメソッドのインストルメンテーションによるビジネスロジックの詳細な把握
- link: tracing/connect_logs_and_traces
  text: ログとトレースの関連付け
- link: tracing/visualization/
  text: サービス、リソース、トレースの調査
- link: https://www.datadoghq.com/blog/opentelemetry-instrumentation/
  text: Datadog と OpenTelemetry イニシアチブの詳細
title: アップストリームの OpenTelemetry インストルメンテーションライブラリの使用
---
Datadog は OpenTelemetry 互換のインストルメンテーションをサポートしており、SDK を変更することなく、Datadog SDK でカバーされていないライブラリの可観測性を提供します。Datadog のトレース機能をこれらのフレームワークに拡張できます。

Datadog SDK の言語サポートとセットアップについては、[Datadog SDK の使用][32]を参照します。

## 前提条件 {#prerequisites}

- 以下の言語固有のセットアップで説明されているように、OpenTelemetry API サポート用に構成された Datadog SDK。
- テレメトリの送信先: Datadog トレースのエクスポート用の [Datadog Agent][24]、または [サポートされている OTLP トレースのエクスポート][31]用の OTLP 互換レシーバー。
- 各インテグレーションにつき 1 つのインストルメンテーションのみ。同じインテグレーションに対して Datadog と OpenTelemetry の両方のインストルメンテーションを有効にすると、重複したスパンが生成される可能性があります。

## 構成 {#configuration}

[サポートされている OpenTelemetry 環境変数][16]を使用して、Datadog SDK を構成できます。

## 言語サポート {#language-support}

スパンプロセッサなどのアップストリーム SDK コンポーネントの要件を含む、インストルメンテーションライブラリの互換性は、言語によって異なります。以下の言語固有のセットアップおよび互換性要件を参照します。

Datadog SDK は、一部の言語で OpenTelemetry Metrics API と Logs API もサポートしています。詳細については、[OpenTelemetry API サポート][25]を参照します。サポートされていない言語では、アップストリームの OpenTelemetry SDK と OTLP インジェストを使用します。

この表は、OpenTelemetry Traces API の SDK の最小バージョンを一覧にしたものです。OTLP エクスポートのバージョンとプロトコルについては、[DDOT SDK OTLP トレースエクスポート][31]を参照します。

| 言語 | Traces API の最小バージョン |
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

## 互換性の要件 {#compatibility-requirements}

1. Datadog Java SDK は、OpenTelemetry の [インストルメンテーション API][4] および `javaagent` [拡張 API][5] を使用したライブラリのインストルメンテーションをサポートしています。
2. 各インストルメンテーションは、それぞれの JAR 内に OpenTelemetry [拡張機能][6]としてパッケージ化する必要があります。
3. OpenTelemetry は、カスタムの [Servlet 3 クラス用インストルメンテーション][8] を登録する [拡張機能のサンプルプロジェクト][7] を提供しています。
4. Datadog Java SDK は、OpenTelemetry の [opentelemetry-java-instrumentation][9] ビルドによって生成された一部の個別のインストルメンテーション JAR（例：[R2DBC インストルメンテーション JAR][11]）にも対応しています。


<div class="alert alert-danger">
OpenTelemetry のインキュベーター API はサポートされていません。
</div>

## セットアップ {#setup}

Datadog Java SDK で OpenTelemetry のインストルメンテーションを使用するには、次の手順に従います。

1. `dd.trace.otel.enabled`システムプロパティまたは`DD_TRACE_OTEL_ENABLED`環境変数を`true`に設定します。
2. インストルメンテーションを含む OpenTelemetry 拡張機能 JAR を、アプリケーションと同じコンテナにコピーします。
3. `otel.javaagent.extensions`システムプロパティまたは `OTEL_JAVAAGENT_EXTENSIONS`環境変数を拡張機能 JAR のパスに設定します。

## 例 {#example}

Java で R2DBC を使用した以下の手順例では、OpenTelemetry のインストルメンテーションをサービスに追加して Datadog へのデータ送信を開始し、不足していたスパンをすべて取得する方法を説明します。

```sh
git clone https://github.com/eugenp/tutorials
cd tutorials/spring-reactive-modules/spring-reactive-data

curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
```

OpenTelemetry R2DBC エージェントをダウンロードし、Datadog Java エージェントと OpenTelemetry R2DBC エージェントの両方を使用して Spring Boot アプリケーションを実行します。

```sh
curl -Lo opentelemetry-javaagent-r2dbc.jar \
  'https://repo1.maven.org/maven2/io/opentelemetry/javaagent/instrumentation/opentelemetry-javaagent-r2dbc-1.0/2.5.0-alpha/opentelemetry-javaagent-r2dbc-1.0-2.5.0-alpha.jar'

mvn spring-boot:run -Dstart-class=com.baeldung.pagination.PaginationApplication \
  -Dspring-boot.run.jvmArguments='-javaagent:dd-java-agent.jar -Ddd.trace.otel.enabled=true -Dotel.javaagent.extensions=opentelemetry-javaagent-r2dbc.jar -Ddd.trace.split-by-tags=db.name,db.sql.table -Ddd.trace.debug=true'
```

`http://127.0.0.1:8080/products`を開いて製品クエリを実行します。この設定により、OpenTelemetry のインストルメンテーションを使用して、R2DBC クエリの完全な可観測性を確保できます。


<div class="alert alert-danger">
これらの OpenTelemetry インストルメンテーションのバージョン 2.6.0-alpha 以降は、Datadog Java SDK ではサポートされていません。
</div>

## 検証済み OpenTelemetry 拡張機能 {#verified-opentelemetry-extensions}

| フレームワーク           | バージョン | OpenTelemetry 拡張機能                         | インストルメンテーション名 |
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

## 互換性の要件 {#compatibility-requirements-1}

1. Datadog Python SDK は、OpenTelemetry Python Trace API を使用したライブラリの [インストルメンテーション][13]をサポートしています。
2. OpenTelemetry は、サンプルアプリケーションをインストルメント化するための [例][14]を提供しています。

## セットアップ {#setup-1}

Datadog Python SDK で OpenTelemetry インストルメンテーションを使用するには、次の手順を実行します。

1. Datadog Python ライブラリのドキュメントの [OpenTelemetry API][15] セクションにある手順に従います。
2. 選択した `opentelemetry-python-contrib` ライブラリを使用してサービスをインストルメント化する手順に従います。

## 例 {#example-1}

以下は、Datadog Python SDK を使用して OpenTelemetry の kafka-python ライブラリをインストルメント化する例です。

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

## 互換性の要件 {#compatibility-requirements-2}

Go Datadog SDK は、[OpenTelemetry-Go Trace API][21]を使用して記述されたライブラリのインストルメンテーションをサポートしており、これには [`opentelemetry-go-contrib/instrumentation`][22] ライブラリも含まれます。

{{% tracing-go-v2 %}}

OpenTelemetry のサポートは、Go Tracer の v1 と v2 の間で変更されていません。

## セットアップ {#setup-2}

Datadog Go SDK で OpenTelemetry インテグレーションを使用するには、以下の手順を実行します。

1. [Go Custom Instrumentation using OpenTelemetry API][23] ページの [Imports](インポート) および [Setup](セットアップ) セクションの手順に従います。
2. 選択した `opentelemetry-go-contrib` ライブラリを使用してサービスをインストルメント化する手順に従います。

## 例 {#example-2}

次の例では、`net/http` ライブラリを Go Datadog SDK および OpenTelemetry の `net/http` インテグレーションでインストルメント化します。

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
[23]: https://docs.datadoghq.com/ja/tracing/trace_collection/custom_instrumentation/go/otel/#imports

{{% /tab %}}

{{% tab "Node.js" %}}

## 互換性の要件 {#compatibility-requirements-3}

Datadog Node.js SDK は、OpenTelemetry Node.js Trace API を使用したライブラリの [インストルメンテーション][17]をサポートしています。

## セットアップ {#setup-3}

Datadog Node.js SDK で OpenTelemetry のインストルメンテーションを使用するには、以下の手順に従います。

1. [Node.js Custom Instrumentation using OpenTelemetry API][18]で説明されているように、OpenTelemetry API サポートを有効にします。
2. 選択した `opentelemetry-js-contrib` ライブラリを使用してサービスをインストルメント化する手順に従います。

## 例 {#example-3}

次の例は、`http` および `express` OpenTelemetry インテグレーションを Datadog Node.js SDK でインストルメント化する方法を示しています。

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

## 設定 {#configuration-1}

重複するスパンを避けるため、対応する Datadog のインストルメンテーションを無効にします。

`DD_TRACE_DISABLED_INSTRUMENTATIONS` 環境変数を、無効にするインテグレーション名のカンマ区切りリストに設定します。例えば、セットアップの例で使用されているライブラリの Datadog インストルメンテーションを無効にするには、以下のように設定します。

```sh
DD_TRACE_DISABLED_INSTRUMENTATIONS=http,dns,express,net
```

[17]: https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/metapackages/auto-instrumentations-node#supported-instrumentations
[18]: /ja/tracing/trace_collection/custom_instrumentation/otel_instrumentation/nodejs/#setup

{{% /tab %}}

{{% tab "PHP" %}}

## 互換性の要件 {#compatibility-requirements-4}

Datadog PHP SDK は、`stable` OpenTelemetry PHP Trace API を使用したライブラリの[インストルメンテーション][25]をサポートしています。OpenTelemetry は、サンプル PHP アプリケーションをインストルメントするための[例][26]を提供しています。

## セットアップ {#setup-4}

Datadog PHP SDK で OpenTelemetry インテグレーションを使用するには: 

1.  Datadog PHP SDK ドキュメントの[OpenTelemetry の設定][27]に記載された手順に従って、OpenTelemetry API のサポートを有効にします。
2.  選択した `opentelemetry-php-contrib` ライブラリを使用してサービスをインストルメントする手順に従います。

## 例 {#example-4}

OpenTelemetry と Datadog の自動インストルメンテーションを備えたサンプルの[PHP アプリケーション][28]は、`DataDog/trace-examples` GitHub リポジトリで見つけることができます。

## 設定 {#configuration-2}

重複するスパンを避けるため、対応する Datadog インテグレーションを無効にできます。`DD_TRACE_<INTEGRATION>_ENABLED` 環境変数を `0` または `false` に設定して、インテグレーションを無効にします([インテグレーション名][29]を参照)。

インテグレーション固有の設定にはインテグレーション名を使用します。例えば、Laravel の場合は `DD_TRACE_LARAVEL_ENABLED` です。

```sh
DD_TRACE_LARAVEL_ENABLED=false
```

[25]: https://github.com/open-telemetry/opentelemetry-php-contrib/tree/main/src/Instrumentation
[26]: https://opentelemetry.io/docs/zero-code/php/
[27]: /ja/tracing/trace_collection/custom_instrumentation/php/otel/#setup
[28]: https://github.com/DataDog/trace-examples/tree/master/php/Slim4OtelDropIn
[29]: /ja/tracing/trace_collection/library_config/php/#integration-names

{{% /tab %}}

{{% tab ".NET" %}}

## 互換性の要件 {#compatibility-requirements-5}

Datadog .NET SDK は、[組み込みの OpenTelemetry サポート][1]を備えたライブラリのインストルメンテーションをサポートしています。

## セットアップ {#setup-5}

Datadog .NET SDK で OpenTelemetry インストルメンテーションライブラリを使用するには: 

1. `DD_TRACE_OTEL_ENABLED` 環境変数を `true` に設定します。
2.  該当する場合は、`ActivitySource` を介して OpenTelemetry 互換のインストルメンテーションを生成するよう、各ライブラリの設定手順に従います。

## 例 {#example-5}

次の例は、Datadog .NET SDK で `Hangfire` OpenTelemetry インテグレーションをインストルメントする方法を示しています。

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

## 検証済み OpenTelemetry インストルメンテーションライブラリ {#verified-opentelemetry-instrumentation-libraries}

| ライブラリ           | バージョン | NuGetパッケージ                     | インテグレーション名     | セットアップ手順            |
| ----------------- | -------- | --------------------------------- | -------------------- | ----------------------------- |
| Azure Service Bus | 7.14.0+ | [Azure.Messaging.ServiceBus][2]  | `AzureServiceBus`    | 以下の `Azure SDK` セクションを参照 |
| Quartz            | 3.1.0+  | [Quartz][30]                     | `Quartz`             | `DD_TRACE_OTEL_ENABLED=true`  |

### Azure SDK {#azure-sdk}

Azure SDK は、OpenTelemetry の組み込みサポートを提供しています。`AZURE_EXPERIMENTAL_ENABLE_ACTIVITY_SOURCE` 環境変数を `true` に設定するか、アプリケーションコード内で `Azure.Experimental.EnableActivitySource` コンテキストスイッチを `true` に設定することで有効にできます。詳細については、[Azure SDK ドキュメント][3]を参照してください。

[1]: https://opentelemetry.io/docs/languages/net/libraries/#use-natively-instrumented-libraries
[2]: https://www.nuget.org/packages/Azure.Messaging.ServiceBus
[3]: https://github.com/Azure/azure-sdk-for-net/blob/main/sdk/core/Azure.Core/samples/Diagnostics.md#enabling-experimental-tracing-features
[30]: https://www.nuget.org/packages/Quartz
{{% /tab %}}

{{% tab "Ruby" %}}

## 互換性の要件 {#compatibility-requirements-6}

Datadog Ruby SDK は、OpenTelemetry Ruby Trace API を使用したライブラリの[インストルメンテーション][18]をサポートしています。

OpenTelemetry は、サンプルアプリケーションをインストルメントするための[例][19]を提供しています。

## セットアップ {#setup-6}

Datadog Ruby SDK で OpenTelemetry インテグレーションを使用するには、以下の手順を実行します: 

1.  Datadog Ruby SDK ドキュメントの[OpenTelemetry の設定][20]に記載された手順に従います。
2.  選択した `opentelemetry-ruby-contrib` ライブラリを使用してサービスをインストルメントする手順に従います。

[18]: https://github.com/open-telemetry/opentelemetry-ruby-contrib/tree/main/instrumentation#opentelemetry-instrumentation-libraries
[19]: https://github.com/open-telemetry/opentelemetry-ruby-contrib/tree/main/instrumentation/faraday/example
[20]: /ja/tracing/trace_collection/custom_instrumentation/ruby/otel/#configuring-opentelemetry-to-use-the-datadog-tracing-library


{{% /tab %}}


{{< /tabs >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/trace_collection/
[2]: /ja/tracing/trace_collection/automatic_instrumentation/
[3]: https://opentelemetry.io/docs/concepts/instrumentation/libraries/
[12]: /ja/opentelemetry/interoperability/otlp_ingest_in_the_agent/?tab=host
[16]: /ja/opentelemetry/interoperability/environment_variable_support
[24]: /ja/getting_started/tracing/#set-up-datadog-apm
[25]: /ja/opentelemetry/compatibility/#api-support
[31]: /ja/opentelemetry/instrument/ddot_sdks/#enable-otlp-trace-export
[32]: /ja/opentelemetry/instrument/ddot_sdks/
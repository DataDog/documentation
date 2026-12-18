---
algolia:
  tags:
  - otel instrumentation
aliases:
- /ja/opentelemetry/instrument/ddot_sdks/instrumentation_libraries/
- /ja/opentelemetry/instrument/dd_sdks/instrumentation_libraries/
- /ja/opentelemetry/instrument/dd_otel_sdks/instrumentation_libraries/
- /ja/opentelemetry/interoperability/instrumentation_libraries
description: OpenTelemetry SDK のゼロコードインスツルメンテーションでカバーされないライブラリには、アップストリームの OpenTelemetry
  インスツルメンテーションライブラリを DDOT SDK およびアップストリームの OpenTelemetry SDK と併用します。
further_reading:
- link: tracing/guide/instrument_custom_method
  text: カスタムメソッドのインスツルメントによるビジネスロジックの詳細な可視化
- link: tracing/connect_logs_and_traces
  text: ログとトレースの関連付け
- link: tracing/visualization/
  text: サービス、リソース、トレースの調査
- link: https://www.datadoghq.com/blog/opentelemetry-instrumentation/
  text: Datadog と OpenTelemetry イニシアチブの詳細
title: OpenTelemetry インスツルメンテーションライブラリ
---
## 概要 {#overview}

OpenTelemetry インスツルメンテーションライブラリは、OpenTelemetry SDK のゼロコードインスツルメンテーションでカバーされないライブラリやフレームワークにインスツルメンテーションを追加します。これらは OpenTelemetry API を使用してスパンを作成するため、プロセス内の SDK が他のテレメトリとともにスパンをエクスポートします。

- **アップストリームの OpenTelemetry SDK**: OpenTelemetry プロジェクトのドキュメントに従い、アップストリームの OpenTelemetry インスツルメンテーションライブラリを使用します。[OpenTelemetry レジストリ][33]および各言語のドキュメントを参照します。
- **DDOT SDK**: DDOT SDK は多くのライブラリを独自にインスツルメントし、その他のライブラリにはアップストリームの OpenTelemetry インスツルメンテーションライブラリを使用します。追加方法は、以下の言語別のタブで確認できます。

各ライブラリに 1 つのインスツルメンテーションを使用します。同じライブラリに DDOT SDK のインスツルメンテーションと OpenTelemetry インスツルメンテーションライブラリの両方を使用すると、スパンが重複して生成されます。各 DDOT SDK がインスツルメントするライブラリを[互換性要件][34]で確認します。

## 前提条件 {#prerequisites}

- [言語ページ][35]の説明に従ってセットアップされた DDOT SDK。そのセットアップには、OpenTelemetry API を有効にする `DD_TRACE_OTEL_ENABLED=true` が含まれます。
- アプリケーションからアクセスできる OpenTelemetry Collector。Datadog は、Preview の[DDOT Collector][36]を推奨しています。

## 構成 {#configuration}

[サポートされている OpenTelemetry 環境変数][16]を使用して DDOT SDK を構成します。

## 言語サポート {#language-support}

以下のタブには、各言語の要件とセットアップが記載されています。Java、Python、Go、Node.js、.NET は、それぞれの DDOT SDK を使用します。Ruby と PHP は、DDOT SDK ではない Datadog SDK を使用します。DDOT SDK の最小バージョンについては、各[言語ページ][35]を参照します。一部のインスツルメンテーションライブラリでは、スパンプロセッサなど、アップストリームの OpenTelemetry SDK コンポーネントも必要です。詳細は各タブを参照します。

{{< tabs >}}

{{% tab "Java" %}}

## 互換性の要件{#compatibility-requirements}

1. Java 用 DDOT SDK は、OpenTelemetry の[インスツルメンテーション API][4]および `javaagent` [拡張 API][5]を使用したライブラリのインスツルメンテーションをサポートしています。
2. 各インスツルメンテーションは、それぞれの JAR に OpenTelemetry の[拡張機能][6]としてパッケージ化する必要があります。
3. OpenTelemetry は、カスタムの[Servlet 3 クラス用インスツルメンテーション][8]を登録する[拡張機能のサンプルプロジェクト][7]を提供しています。
4. Java 用 DDOT SDK は、OpenTelemetry の[opentelemetry-java-instrumentation][9]ビルドで生成された一部の個別のインスツルメンテーション JAR (例: [R2DBC インスツルメンテーション JAR][11])にも対応しています。


<div class="alert alert-danger">
OpenTelemetry のインキュベーター API はサポートされていません。
</div>

## セットアップ{#setup}

Java 用 DDOT SDK で OpenTelemetry インスツルメンテーションを使用するには、次の手順に従います。

1. `dd.trace.otel.enabled` システムプロパティまたは `DD_TRACE_OTEL_ENABLED` 環境変数を `true` に設定します。
2. インスツルメンテーションを含む OpenTelemetry 拡張 JAR を、アプリケーションと同じコンテナにコピーします。
3. `otel.javaagent.extensions` システムプロパティまたは `OTEL_JAVAAGENT_EXTENSIONS` 環境変数を拡張 JAR のパスに設定します。

## 例{#example}

以下の例では、Java で R2DBC を使用して、OpenTelemetry インスツルメンテーションをサービスに追加し、不足しているスパンを Datadog に送信する方法を示します。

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

`http://127.0.0.1:8080/products` を開いて製品クエリを実行します。この設定により、OpenTelemetry のインスツルメンテーションが R2DBC クエリをキャプチャします。


<div class="alert alert-danger">
Java 用 DDOT SDK は、これらの OpenTelemetry インスツルメンテーションのバージョン 2.6.0-alpha 以降をサポートしていません。
</div>

## 検証済みの OpenTelemetry 拡張{#verified-opentelemetry-extensions}

| フレームワーク           | バージョン | OpenTelemetry 拡張                         | インスツルメンテーション名 |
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

## 互換性の要件{#compatibility-requirements-1}

1. Python 用 DDOT SDK は、OpenTelemetry Python Trace API を使用したライブラリの[インスツルメンテーション][13]をサポートしています。
2. OpenTelemetry は、サンプルアプリケーションをインスツルメントする[例][14]を提供しています。

## セットアップ {#setup-1}

Python 用 DDOT SDK で OpenTelemetry インスツルメンテーションを使用するには、次の手順に従います。

1. Datadog Python ライブラリのドキュメントにある[OpenTelemetry API][15]セクションの手順に従います。
2. 選択した `opentelemetry-python-contrib` ライブラリを使用してサービスをインスツルメントする手順に従います。

## 例 {#example-1}

次の例では、Python 用 DDOT SDK と kafka-python 用の OpenTelemetry インスツルメンテーションを使用します。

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

## 互換性の要件{#compatibility-requirements-2}

Go 用 DDOT SDK は、[OpenTelemetry-Go Trace API][21]を使用して記述されたライブラリのインスツルメンテーションをサポートしており、これには[`opentelemetry-go-contrib/instrumentation`][22]ライブラリが含まれます。

{{% tracing-go-v2 %}}

OpenTelemetry のサポートは、Go Tracer の v1 と v2 で変更されていません。

## セットアップ{#setup-2}

Go 用 DDOT SDK で OpenTelemetry インテグレーションを使用するには、次の手順に従います。

1. [Go Custom Instrumentation using OpenTelemetry API][23]ページの Imports セクションおよび Setup セクションの手順に従います。
2. 選択した `opentelemetry-go-contrib` ライブラリを使用してサービスをインスツルメントする手順に従います。

## 例 {#example-2}

次の例では、Go 用 DDOT SDK と OpenTelemetry の `net/http` インテグレーションを使用して `net/http` ライブラリをインスツルメントします。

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
[23]: /ja/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=go

{{% /tab %}}

{{% tab "Node.js" %}}

## 互換性の要件 {#compatibility-requirements-3}

Node.js 用 DDOT SDK は、OpenTelemetry Node.js Trace API を使用したライブラリの[インスツルメンテーション][17]をサポートしています。

## セットアップ {#setup-3}

Node.js 用 DDOT SDK で OpenTelemetry インスツルメンテーションを使用するには、次の手順に従います。

1. [Node.js Custom Instrumentation using OpenTelemetry API][18]の説明に従い、OpenTelemetry API のサポートを有効にします。
2. 選択した `opentelemetry-js-contrib` ライブラリを使用してサービスをインスツルメントする手順に従います。

## 例 {#example-3}

次の例では、Node.js 用 DDOT SDK で `http` および `express` OpenTelemetry インテグレーションを使用します。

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

スパンの重複を避けるため、対応する Datadog インストルメンテーションを無効にします。

`DD_TRACE_DISABLED_INSTRUMENTATIONS` 環境変数を、無効にするインテグレーション名のカンマ区切りリストに設定します。例えば、例にあるライブラリの Datadog インストルメンテーションを無効にするには、以下を設定します。

```sh
DD_TRACE_DISABLED_INSTRUMENTATIONS=http,dns,express,net
```

[17]: https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/metapackages/auto-instrumentations-node#supported-instrumentations
[18]: /ja/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=node_js

{{% /tab %}}

{{% tab "PHP" %}}

## 互換性の要件 {#compatibility-requirements-4}

Datadog SDK for PHP は、`stable` OpenTelemetry PHP Trace API を使用したライブラリの[インストルメンテーション][25]をサポートしています。OpenTelemetry は、サンプル PHP アプリケーションをインストルメントするための[例][26]を提供しています。

## セットアップ {#setup-4}

Datadog SDK for PHP で OpenTelemetry インテグレーションを使用するには、以下の手順に従います。

1. Datadog SDK for PHP ドキュメントの[OpenTelemetry の設定][27]に記載されているとおり、OpenTelemetry API サポートを有効にします。
2. 選択した `opentelemetry-php-contrib` ライブラリを使用してサービスをインストルメントする手順に従います。

## 例 {#example-4}

`DataDog/trace-examples` GitHub リポジトリにある、OpenTelemetry と Datadog の自動インストルメンテーションを使用したサンプル[PHP アプリケーション][28]を参照します。

## 設定 {#configuration-2}

スパンの重複を避けるため、対応する Datadog インテグレーションを無効にします。インテグレーションを無効にするには、その `DD_TRACE_<INTEGRATION>_ENABLED` 環境変数を `0` または `false` に設定します。[インテグレーション名][29]を参照します。

インテグレーション固有の設定でインテグレーション名を使用します。例えば、Laravel の変数は `DD_TRACE_LARAVEL_ENABLED` です。

```sh
DD_TRACE_LARAVEL_ENABLED=false
```

[25]: https://github.com/open-telemetry/opentelemetry-php-contrib/tree/main/src/Instrumentation
[26]: https://opentelemetry.io/docs/zero-code/php/
[27]: /ja/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=php
[28]: https://github.com/DataDog/trace-examples/tree/master/php/Slim4OtelDropIn
[29]: /ja/tracing/trace_collection/library_config/php/#integration-names

{{% /tab %}}

{{% tab ".NET" %}}

## 互換性の要件 {#compatibility-requirements-5}

DDOT SDK for .NET は、[組み込みの OpenTelemetry サポート][1]を備えたライブラリのインストルメンテーションをサポートしています。

## セットアップ {#setup-5}

OpenTelemetry インストルメンテーションライブラリを DDOT SDK for .NET で使用するには、以下の手順に従います。

1. `DD_TRACE_OTEL_ENABLED` 環境変数を `true` に設定します。
2. ライブラリで `ActivitySource` を通じて OpenTelemetry 互換のインストルメンテーションを生成するために設定が必要な場合は、その手順に従います。

## 例 {#example-5}

以下の例では、DDOT SDK for .NET で `Hangfire` OpenTelemetry インテグレーションを使用します。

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

| ライブラリ           | バージョン | NuGet パッケージ                     | インテグレーション名     | セットアップ手順            |
| ----------------- | -------- | --------------------------------- | -------------------- | ----------------------------- |
| Azure Service Bus | 7.14.0+ | [Azure.Messaging.ServiceBus][2]  | `AzureServiceBus`    | 以下の `Azure SDK` セクションを参照 |
| Quartz            | 3.1.0+  | [Quartz][30]                     | `Quartz`             | `DD_TRACE_OTEL_ENABLED=true`  |

### Azure SDK {#azure-sdk}

Azure SDK は、OpenTelemetry の組み込みサポートを提供しています。`AZURE_EXPERIMENTAL_ENABLE_ACTIVITY_SOURCE` 環境変数を `true` に設定するか、アプリケーションコード内で `Azure.Experimental.EnableActivitySource` コンテキストスイッチを `true` に設定することで有効にできます。詳細については、[Azure SDK のドキュメント][3]を参照します。

[1]: https://opentelemetry.io/docs/languages/net/libraries/#use-natively-instrumented-libraries
[2]: https://www.nuget.org/packages/Azure.Messaging.ServiceBus
[3]: https://github.com/Azure/azure-sdk-for-net/blob/main/sdk/core/Azure.Core/samples/Diagnostics.md#enabling-experimental-tracing-features
[30]: https://www.nuget.org/packages/Quartz
{{% /tab %}}

{{% tab "Ruby" %}}

## 互換性の要件 {#compatibility-requirements-6}

Datadog SDK for Ruby は、OpenTelemetry Ruby Trace API を使用したライブラリの[インストルメンテーション][18]をサポートしています。

OpenTelemetry は、サンプルアプリケーションをインストルメントするための[例][19]を提供しています。

## セットアップ {#setup-6}

Datadog SDK for Ruby で OpenTelemetry インテグレーションを使用するには、以下の手順に従います。

1. Datadog SDK for Ruby ドキュメントの[OpenTelemetry の設定][20]に関する手順に従います。
2. 選択した `opentelemetry-ruby-contrib` ライブラリを使用してサービスをインストルメントする手順に従います。

[18]: https://github.com/open-telemetry/opentelemetry-ruby-contrib/tree/main/instrumentation#opentelemetry-instrumentation-libraries
[19]: https://github.com/open-telemetry/opentelemetry-ruby-contrib/tree/main/instrumentation/faraday/example
[20]: /ja/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=ruby


{{% /tab %}}


{{< /tabs >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[16]: /ja/opentelemetry/instrument/configuration/
[33]: https://opentelemetry.io/ecosystem/registry/
[34]: /ja/tracing/trace_collection/compatibility/
[35]: /ja/opentelemetry/instrument/manually_managed_sdks/
[36]: /ja/opentelemetry/setup/ddot_collector/
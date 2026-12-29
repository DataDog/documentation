---
aliases:
- /ja/tracing/trace_collection/trace_context_propagation/cpp
- /ja/tracing/trace_collection/trace_context_propagation/dotnet
- /ja/tracing/trace_collection/trace_context_propagation/go
- /ja/tracing/trace_collection/trace_context_propagation/java
- /ja/tracing/trace_collection/trace_context_propagation/nodejs
- /ja/tracing/trace_collection/trace_context_propagation/php
- /ja/tracing/trace_collection/trace_context_propagation/python
- /ja/tracing/trace_collection/trace_context_propagation/ruby
description: Datadog、B3、および W3C Trace Context ヘッダーを抽出して挿入し、分散トレースのコンテキストを伝播します。
further_reading:
- link: tracing/glossary/
  tag: ドキュメント
  text: APM(アプリケーションパフォーマンス監視) の用語を理解する
- link: https://www.datadoghq.com/blog/monitor-otel-with-w3c-trace-context/
  tag: ブログ
  text: W3C Trace Context に対応し、OpenTelemetry で計装されたアプリを監視する
- link: /opentelemetry/guide/otel_api_tracing_interoperability
  tag: ドキュメント
  text: OpenTelemetry API と Datadog で計装されたトレースの相互運用性
title: トレースコンテキストの伝播
type: multi-code-lang
---
トレース ID、スパン ID、サンプリング決定などのトレーシング情報を、分散アプリケーションのある部分から別の部分へ渡す仕組みです。これにより、リクエスト内のすべてのトレース（および追加のテレメトリ）を関連付けることができます。自動インスツルメンテーションが有効な場合、トレースコンテキストの伝播は Datadog SDK によって自動的に処理されます。

デフォルトでは、Datadog SDK は以下の形式を使用して分散トレーシングヘッダーを抽出して挿入します。

- [Datadog][1] (ヘッダーの抽出時に優先されます)
- [W3C Trace Context][2]
- [Baggage][10]

このデフォルト設定では、古い Datadog SDK のバージョンや製品との互換性を最大限に保ちながら、OpenTelemetry などの他の分散トレーシングシステムとの相互運用が可能になります。

## トレースコンテキストの伝播をカスタマイズする {#customize-trace-context-propagation}

アプリケーションが以下のいずれかに該当する場合は、トレースコンテキストの伝播設定のカスタマイズが必要になることがあります。

- サポートされている別の形式で分散トレーシング情報をやり取りする
- 分散トレーシングヘッダーの抽出または挿入を防止する必要がある

以下の環境変数を使用して、分散トレーシングヘッダーの読み取りおよび書き込み形式を設定します。言語固有の設定値については、[言語サポート][6]セクションを参照します。

`DD_TRACE_PROPAGATION_STYLE`
: 抽出と挿入に使用するトレースコンテキストの伝播形式を、カンマ区切りのリストで指定します。抽出または挿入に固有の設定によって上書きされる場合があります。<br>
**デフォルト**: `datadog,tracecontext,baggage` <br>
**注:**: 複数のトレースコンテキスト形式がある場合、指定された順序で抽出します(例: `datadog,tracecontext` は Datadog ヘッダーを最初に確認します)。最初の有効なコンテキストがトレースを継続し、追加の有効なコンテキストはスパンリンクになります。`baggage` が含まれる場合、既存のコンテキストに [baggage](#baggage) として追加されます。

`OTEL_PROPAGATORS`
: 抽出と挿入の両方に使用するトレースコンテキストの伝播形式を指定します(カンマ区切りのリスト)。優先順位は最も低く、他の Datadog トレースコンテキスト伝播環境変数が設定されている場合は無視されます。<br>
**注:**: この設定は、アプリケーションを OpenTelemetry SDK から Datadog SDK に移行する場合にのみ使用します。この設定やその他の OpenTelemetry 環境変数の詳細については、[Using OpenTelemetry Environment Variables with Datadog SDKs][9] を参照します。

`DD_TRACE_PROPAGATION_BEHAVIOR_EXTRACT`
: サービスレベルで受信した分散トレーシングヘッダーをどのように処理するかを指定します。指定可能な値は以下のとおりです: <br>
`continue`: 受信した分散トレーシングヘッダーが有効なトレースコンテキストを表している場合、SDK は分散トレースを継続します。<br>
`restart`: SDK は常に新しいトレースを開始します。受信した分散トレーシングヘッダーが有効なトレースコンテキストを表している場合、そのトレースコンテキストはサービスエントリースパン上のスパンリンクとして表現されます(`continue` 設定で親スパンとして扱われる場合とは異なります)。<br>
`ignore`: SDK は常に新しいトレースを開始し、受信したすべての分散トレーシングヘッダーを無視します。<br>
**デフォルト**: `continue` <br>

### 高度な設定 {#advanced-configuration}

ほとんどのサービスは、同じ形式を使用してトレースコンテキストヘッダーを送受信します。ただし、サービスがトレースコンテキストヘッダーをある形式で受け取り、別の形式で送信する必要がある場合は、次の設定を使用します:

`DD_TRACE_PROPAGATION_STYLE_EXTRACT`
: 抽出専用のトレースコンテキスト伝播形式をカンマ区切りのリストで指定します。抽出プロパゲーターを設定するための最も優先度の高い設定です。

`DD_TRACE_PROPAGATION_STYLE_INJECT`
: 挿入専用のトレースコンテキスト伝播形式をカンマ区切りのリストで指定します。挿入プロパゲーターを設定する際の優先順位が最も高い設定です。

## サポートされている形式 {#supported-formats}

Datadog SDK は、以下のトレースコンテキスト形式をサポートしています。

| 形式                 | 設定値        |
|------------------------|----------------------------|
| [Datadog][1]           | `datadog`                  |
| [W3C Trace Context][2] | `tracecontext`             |
| [B3 Single][3]         | _言語依存の値_ |
| [B3 Multi][4]          | `b3multi`                  |
| [Baggage][10]          | `baggage`<sup>*</sup>       |
| [None][5]              | `none`                     |

<sup>*</sup> **注**: `baggage` は Rust ではサポートされていません。

## 言語サポート {#language-support}

{{< tabs >}}

{{% tab "Java" %}}

### サポートされている形式 {#supported-formats-1}

Datadog Java SDK は、非推奨の設定値を含め、以下のトレースコンテキスト形式をサポートしています。

| 形式                 | 設定値 |
|------------------------|---------------------|
| [Datadog][1]           | `datadog`           |
| [W3C Trace Context][2] | `tracecontext`      |
| [B3 Single][3]         | `b3 single header`  |
|                        | `b3single`          |
| [B3 Multi][4]          | `b3multi`           |
|                        | `b3`(非推奨)   |
| [Baggage][7]          | `baggage`           |
| [AWS X-Ray][5]         | `xray`<sup>*</sup>  |
| [None][6]              | `none`              |

<sup>*</sup> **注**: Java SDK は、SDK が挿入する形式を使用している場合にのみ、`X-Amzn-Trace-Id` ヘッダーを抽出します。その形式では、`Root` トレース ID のタイムスタンプの後に 8 個のゼロがあり、その後に Datadog トレース ID が続きます(例: `Root=1-5759e988-00000000e1be46a994272793`)。SDK は、Application Load Balancer がリクエストに追加する `Root` 値など、AWS サービスが生成するトレース ID を無視します。AWS が生成したヘッダーをスパンタグとして保存するには、[`DD_TRACE_HEADER_TAGS`][8] に `X-Amzn-Trace-Id` を追加します。そのタグは、AWS トレースと Datadog トレースを関連付けません。

### 追加設定 {#additional-configuration}

環境変数の設定に加え、システムプロパティの設定を使用してプロパゲーターを更新することもできます:
- `-Ddd.trace.propagation.style=datadog,b3multi`
- `-Dotel.propagators=datadog,b3multi`
- `-Ddd.trace.propagation.style.inject=datadog,b3multi`
- `-Ddd.trace.propagation.style.extract=datadog,b3multi`

[1]: #datadog-format
[2]: https://www.w3.org/TR/trace-context/
[3]: https://github.com/openzipkin/b3-propagation#single-header
[4]: https://github.com/openzipkin/b3-propagation#multiple-headers
[5]: https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html#xray-concepts-tracingheader
[6]: #none-format
[7]: https://www.w3.org/TR/baggage/
[8]: /ja/tracing/configure_data_security/#collect-headers

{{% /tab %}}

{{% tab "Python" %}}

### サポートされている形式 {#supported-formats-2}

Datadog Python SDK は、非推奨の設定値を含め、以下のトレースコンテキスト形式をサポートしています:

| 形式                 | 設定値             |
|------------------------|---------------------------------|
| [Datadog][1]           | `datadog`                       |
| [W3C Trace Context][2] | `tracecontext`                  |
| [Baggage][6]           | `baggage`                       |
| [B3 Single][3]         | `b3`                            |
|                        | `b3 single header` (v3.0 で削除) |
| [B3 Multi][4]          | `b3multi`                       |
| [None][5]              | `none`                          |

[1]: #datadog-format
[2]: https://www.w3.org/TR/trace-context/
[3]: https://github.com/openzipkin/b3-propagation#single-header
[4]: https://github.com/openzipkin/b3-propagation#multiple-headers
[5]: #none-format
[6]: https://www.w3.org/TR/baggage/

{{% /tab %}}

{{% tab "Ruby" %}}

### サポートされている形式 {#supported-formats-3}

Datadog Ruby SDK は、非推奨の設定値を含め、以下のトレースコンテキスト形式をサポートしています: 

| 形式                 | 設定値 |
|------------------------|---------------------|
| [Datadog][1]           | `datadog`           |
| [W3C Trace Context][2] | `tracecontext`      |
| [Baggage][6]          | `baggage`           |
| [B3 Single][3]         | `b3`                |
| [B3 Multi][4]          | `b3multi`           |
| [None][5]              | `none`              |

### 追加設定 {#additional-configuration-1}

環境変数による設定に加え、`Datadog.configure` を使用してコード内でプロパゲーターを更新することもできます: 

```ruby
Datadog.configure do |c|
  # List of header formats that should be extracted
  c.tracing.propagation_extract_style = [ 'tracecontext', 'datadog', 'b3' ]

  # List of header formats that should be injected
  c.tracing.propagation_inject_style = [ 'tracecontext', 'datadog' ]
end
```

[1]: #datadog-format
[2]: https://www.w3.org/TR/trace-context/
[3]: https://github.com/openzipkin/b3-propagation#single-header
[4]: https://github.com/openzipkin/b3-propagation#multiple-headers
[5]: #none-format
[6]: https://www.w3.org/TR/baggage/

{{% /tab %}}

{{% tab "Go" %}}

### サポートされている形式 {#supported-formats-4}

Datadog Go SDK は、非推奨の設定値を含め、以下のトレースコンテキスト形式をサポートしています: 

| 形式                 | 設定値 |
|------------------------|---------------------|
| [Datadog][1]           | `datadog`           |
| [W3C Trace Context][2] | `tracecontext`      |
| [Baggage][6]          | `baggage`           |
| [B3 Single][3]         | `B3 single header`  |
| [B3 Multi][4]          | `b3multi`           |
|                        | `b3` (非推奨)   |
| [None][5]              | `none`              |

[1]: #datadog-format
[2]: https://www.w3.org/TR/trace-context/
[3]: https://github.com/openzipkin/b3-propagation#single-header
[4]: https://github.com/openzipkin/b3-propagation#multiple-headers
[5]: #none-format
[6]: https://www.w3.org/TR/baggage/

{{% /tab %}}

{{% tab "Node.js" %}}

### サポートされている形式 {#supported-formats-5}

Datadog Node.js SDK は、非推奨の設定値を含め、以下のトレースコンテキスト形式をサポートしています: 

| 形式                 | 設定値 |
|------------------------|---------------------|
| [Datadog][1]           | `datadog`           |
| [W3C Trace Context][2] | `tracecontext`      |
| [Baggage][6]          | `baggage`           |
| [B3 Single][3]         | `B3 single header`  |
| [B3 Multi][4]          | `b3multi`           |
|                        | `B3` (非推奨)   |
| [None][5]              | `none`              |

[1]: #datadog-format
[2]: https://www.w3.org/TR/trace-context/
[3]: https://github.com/openzipkin/b3-propagation#single-header
[4]: https://github.com/openzipkin/b3-propagation#multiple-headers
[5]: #none-format
[6]: https://www.w3.org/TR/baggage/

{{% /tab %}}

{{% tab "PHP" %}}

### サポートされている形式 {#supported-formats-6}

Datadog PHP SDK は、非推奨の設定値を含め、以下のトレースコンテキスト形式をサポートしています: 

| 形式                 | 設定値 |
|------------------------|---------------------|
| [Datadog][1]           | `datadog`           |
| [W3C Trace Context][2] | `tracecontext`      |
| [Baggage][6]          | `baggage`           |
| [B3 Single][3]         | `B3 single header`  |
| [B3 Multi][4]          | `b3multi`           |
|                        | `B3` (非推奨)   |
| [None][5]              | `none`              |

### その他のユースケース {#additional-use-cases}

以下のユースケースは、Datadog PHP SDK 固有のものです: 

{{% collapse-content title="PHP スクリプト起動時の分散トレース" level="h4" %}}

新しい PHP スクリプトが起動すると、Datadog SDK は分散トレース用の Datadog ヘッダーが存在するかどうかを自動的に確認します: 
- `x-datadog-trace-id` (環境変数: `HTTP_X_DATADOG_TRACE_ID`)
- `x-datadog-parent-id` (環境変数: `HTTP_X_DATADOG_PARENT_ID`)
- `x-datadog-origin` (環境変数: `HTTP_X_DATADOG_ORIGIN`)
- `x-datadog-tags` (環境変数: `HTTP_X_DATADOG_TAGS`)

{{% /collapse-content %}}

{{% collapse-content title="分散トレースコンテキストの手動設定" level="h4" %}}

CLI(コマンドラインインターフェース) スクリプトで新規または既存のトレースのトレース情報を手動で設定するには、`DDTrace\set_distributed_tracing_context(string $trace_id, string $parent_id, ?string $origin = null, ?array $tags = null)` 関数を使用します。

```php
<?php

function processIncomingQueueMessage($message) {
}

\DDTrace\trace_function(
    'processIncomingQueueMessage',
    function(\DDTrace\SpanData $span, $args) {
        $message = $args[0];
        \DDTrace\set_distributed_tracing_context($message->trace_id, $message->parent_id);
    }
);
```

バージョン **0.87.0** 以降で、生のヘッダーが利用可能な場合は、`DDTrace\consume_distributed_tracing_headers(array|callable $headersOrCallback)` 関数を使用します。**注**: ヘッダー名は小文字である必要があります。

```php
$headers = [
	"x-datadog-trace-id" => "1234567890",
	"x-datadog-parent-id" => "987654321",
];

\DDTrace\consume_distributed_tracing_headers($headers);
```

トレースコンテキストをヘッダーとして直接抽出するには、`DDTrace\generate_distributed_tracing_headers(?array $inject = null): array` 関数を使用します。

```php
$headers = DDTrace\generate_distributed_tracing_headers();
// Store headers somewhere, inject them in an outbound request, ...
// These $headers can also be read back by \DDTrace\consume_distributed_tracing_headers from another process.
```

この関数のオプション引数は、インジェクションスタイル名の配列を受け付けます。デフォルトでは、設定されたインジェクションスタイルが使用されます。

{{% /collapse-content %}}

{{% collapse-content title="RabbitMQ" level="h4" %}}

PHP SDK は、`php-amqplib/php-amqplib` ライブラリ (バージョン 0.87.0 以降) の自動トレースをサポートしています。ただし、場合によっては、分散トレースが切断されることがあります。例えば、既存のトレース外で `basic_get` メソッドを使用して分散キューからメッセージを読み取る場合、`basic_get` の呼び出しとそれに対応するメッセージ処理を囲むカスタムトレースを追加する必要があります: 

```php
// Create a surrounding trace
$newTrace = \DDTrace\start_trace_span();
$newTrace->name = 'basic_get.process';
$newTrace->service = 'amqp';


// basic_get call(s) + message(s) processing
$msg = $channel->basic_get($queue);
if ($msg) {
   $messageProcessing($msg);
}


// Once done, close the span
\DDTrace\close_span();
```

消費・処理ロジックを囲むこのトレースを作成することで、分散キューの可観測性が確保されます。

{{% /collapse-content %}}

[1]: #datadog-format
[2]: https://www.w3.org/TR/trace-context/
[3]: https://github.com/openzipkin/b3-propagation#single-header
[4]: https://github.com/openzipkin/b3-propagation#multiple-headers
[5]: #none-format
[6]: https://www.w3.org/TR/baggage/

{{% /tab %}}

{{% tab "C++" %}}

### サポートされている形式 {#supported-formats-7}

Datadog C++ SDK は、非推奨の設定値を含め、以下のトレースコンテキスト形式をサポートしています: 

| 形式                 | 設定値 |
|------------------------|---------------------|
| [Datadog][1]           | `datadog`           |
| [W3C Trace Context][2] | `tracecontext`      |
| [Baggage][6]          | `baggage`           |
| [B3 Multi][4]          | `b3`                |
|                        | `b3multi`           |
| [None][5]              | `none`              |

### 追加設定 {#additional-configuration-2}

環境変数の設定に加えて、コード内でプロパゲーターを更新することもできます。

```cpp
#include <datadog/tracer_config.h>
#include <datadog/propagation_style.h>

namespace dd = datadog::tracing;
int main() {
  dd::TracerConfig config;
  config.service = "my-service";

  // `injection_styles` indicates with which tracing systems trace propagation
  // will be compatible when injecting (sending) trace context.
  // All styles indicated by `injection_styles` are used for injection.
  // `injection_styles` is overridden by the `DD_TRACE_PROPAGATION_STYLE_INJECT`
  // and `DD_TRACE_PROPAGATION_STYLE` environment variables.
  config.injection_styles = {dd::PropagationStyle::DATADOG, dd::PropagationStyle::B3};

  // `extraction_styles` indicates with which tracing systems trace propagation
  // will be compatible when extracting (receiving) trace context.
  // Extraction styles are applied in the order in which they appear in
  // `extraction_styles`. The first style that produces trace context or
  // produces an error determines the result of extraction.
  // `extraction_styles` is overridden by the
  // `DD_TRACE_PROPAGATION_STYLE_EXTRACT` and `DD_TRACE_PROPAGATION_STYLE`
  // environment variables.
  config.extraction_styles = {dd::PropagationStyle::W3C};

  ...
}
```

### その他のユースケース {#additional-use-cases-1}

{{% collapse-content title="伝播されたコンテキストの手動抽出" level="h4" %}}

伝播コンテキストを抽出するには、カスタム `DictReader` インターフェースを実装し、`Tracer::extract_span` または `Tracer::extract_or_create_span` を呼び出します。

HTTP(ハイパーテキスト転送プロトコル) ヘッダーから伝播コンテキストを抽出する例を次に示します: 

```cpp
#include <datadog/dict_reader.h>
#include <datadog/optional.h>
#include <datadog/string_view.h>

#include <unordered_map>

namespace dd = datadog::tracing;

class HTTPHeadersReader : public datadog::tracing::DictReader {
  std::unordered_map<dd::StringView, dd::StringView> headers_;

public:
  HTTPHeadersReader(std::unordered_map<dd::StringView, dd::StringView> headers)
    : headers_(std::move(headers)) {}

  ~HTTPHeadersReader() override = default;

  // Return the value at the specified `key`, or return `nullopt` if there
  // is no value at `key`.
  dd::Optional<dd::StringView> lookup(dd::StringView key) const override {
    auto found = headers_.find(key);
    if (found == headers_.cend()) return dd::nullopt;

    return found->second;
  }

  // Invoke the specified `visitor` once for each key/value pair in this object.
  void visit(
      const std::function<void(dd::StringView key, dd::StringView value)>& visitor)
      const override {
      for (const auto& [key, value] : headers_) {
        visitor(key, value);
      }
  };
};

// Usage example:
void handle_http_request(const Request& request, datadog::tracing::Tracer& tracer) {
  HTTPHeadersReader reader{request.headers};
  auto maybe_span = tracer.extract_span(reader);
  ..
}
```
{{% /collapse-content %}}

{{% collapse-content title="分散トレーシングのためのコンテキストの手動注入" level="h4" %}}

伝播コンテキストを注入するには、`DictWriter` インターフェースを実装し、スパンインスタンスで `Span::inject` を呼び出します: 

```cpp
#include <datadog/dict_writer.h>
#include <datadog/string_view.h>

#include <string>
#include <unordered_map>

using namespace dd = datadog::tracing;

class HTTPHeaderWriter : public dd::DictWriter {
  std::unordered_map<std::string, std::string>& headers_;

public:
  explicit HTTPHeaderWriter(std::unordered_map<std::string, std::string>& headers) : headers_(headers) {}

  ~HTTPHeaderWriter() override = default;

  void set(dd::StringView key, dd::StringView value) override {
    headers_.emplace(key, value);
  }
};

// Usage example:
void handle_http_request(const Request& request, dd::Tracer& tracer) {
  auto span = tracer.create_span();

  HTTPHeaderWriter writer(request.headers);
  span.inject(writer);
  // `request.headers` now populated with the headers needed to propagate the span.
  ..
}
```
{{% /collapse-content %}}

[1]: #datadog-format
[2]: https://www.w3.org/TR/trace-context/
[3]: https://github.com/openzipkin/b3-propagation#single-header
[4]: https://github.com/openzipkin/b3-propagation#multiple-headers
[5]: #none-format
[6]: https://www.w3.org/TR/baggage/

{{% /tab %}}

{{% tab ".NET" %}}

### サポートされている形式 {#supported-formats-8}

Datadog .NET SDK は、非推奨の設定値を含め、以下のトレースコンテキスト形式をサポートしています: 

| 形式                 | 設定値           |
|------------------------|-------------------------------|
| [Datadog][1]           | `datadog`                     |
| [W3C Trace Context][2] | `tracecontext`                |
| [Baggage][9]          | `baggage`                     |
|                        | `W3C` (非推奨)            |
| [B3 Single][3]         | `B3 single header`            |
|                        | `B3SingleHeader` (非推奨) |
| [B3 Multi][4]          | `b3multi`                     |
|                        | `B3` (非推奨)             |
| [None][5]              | `none`                        |

### その他のユースケース {#additional-use-cases-2}

{{% collapse-content title="以前の設定のデフォルト値" level="h4" %}}

- バージョン [2.48.0][6] 以降、デフォルトの伝播スタイルは `datadog, tracecontext` です。つまり、Datadog ヘッダーが最初に使用され、次に W3C Trace Context が使用されます。
- バージョン 2.48.0 より前は、抽出とインジェクションの両方で、伝播スタイルの順序は `tracecontext, Datadog` でした。
- バージョン [2.22.0][7] より前は、`Datadog` インジェクションスタイルのみが有効でした。
- バージョン [2.42.0][8] 以降、複数のエクストラクターが指定されている場合、`DD_TRACE_PROPAGATION_EXTRACT_FIRST=true` の設定によって、最初の有効な `tracecontext` が検出されたときにコンテキスト抽出を直ちに終了するかどうかが指定されます。デフォルト値は `false` です。

{{% /collapse-content %}}

{{% collapse-content title="メッセージキューを使用した分散トレーシング" level="h4" %}}

ほとんどの場合、ヘッダーの抽出とインジェクションは自動的に行われます。ただし、分散トレースが切断される可能性がある既知のケースがいくつかあります。例えば、分散キューからメッセージを読み取る際、一部のライブラリではスパンコンテキストが失われることがあります。また、Kafka メッセージを処理する際に `DD_TRACE_KAFKA_CREATE_CONSUMER_SCOPE_ENABLED` を `false` に設定した場合にも発生します。このような場合は、以下のコードを使用してカスタムトレースを追加できます。

```csharp
var spanContextExtractor = new SpanContextExtractor();
var parentContext = spanContextExtractor.Extract(headers, (headers, key) => GetHeaderValues(headers, key));
var spanCreationSettings = new SpanCreationSettings() { Parent = parentContext };
using var scope = Tracer.Instance.StartActive("operation", spanCreationSettings);
```

`GetHeaderValues` メソッドを用意します。このメソッドの実装方法は、`SpanContext`を保持する構造によって異なります。

例をいくつか挙げます。

```csharp
// Confluent.Kafka
IEnumerable<string> GetHeaderValues(Headers headers, string name)
{
    if (headers.TryGetLastBytes(name, out var bytes))
    {
        try
        {
            return new[] { Encoding.UTF8.GetString(bytes) };
        }
        catch (Exception)
        {
            // ignored
        }
    }

    return Enumerable.Empty<string>();
}

// RabbitMQ
IEnumerable<string> GetHeaderValues(IDictionary<string, object> headers, string name)
{
    if (headers.TryGetValue(name, out object value) && value is byte[] bytes)
    {
        return new[] { Encoding.UTF8.GetString(bytes) };
    }

    return Enumerable.Empty<string>();
}

// SQS
public static IEnumerable<string> GetHeaderValues(IDictionary<string, MessageAttributeValue> headers, string name)
{
    // For SQS, there are a maximum of 10 message attribute headers,
    // so the Datadog headers are combined into one header with the following properties:
    // - Key: "_datadog"
    // - Value: MessageAttributeValue object
    //   - DataType: "String"
    //   - StringValue: <JSON map with key-value headers>
    if (headers.TryGetValue("_datadog", out var messageAttributeValue)
        && messageAttributeValue.StringValue is string jsonString)
    {
        var datadogDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(jsonString);
        if (datadogDictionary.TryGetValue(name, out string value))
        {
            return new[] { value };
        }
    }
    return Enumerable.Empty<string>();
}
```

`SpanContextExtractor` API を使用して Kafka コンシューマースパンをトレースする場合は、`DD_TRACE_KAFKA_CREATE_CONSUMER_SCOPE_ENABLED` を `false` に設定します。これにより、トピックからメッセージを取り出した直後にコンシューマースパンが確実に閉じられ、メタデータ(`partition` や `offset` など)が正しく記録されます。`SpanContextExtractor` API を使用して Kafka メッセージから作成されたスパンは、プロデューサースパンの子であり、コンシューマースパンの兄弟です。

WCF クライアントなど、自動的にインストルメントされないライブラリでトレースコンテキストを手動で伝播する必要がある場合は、`SpanContextInjection` API を使用できます。`this` が WCF クライアントの場合の例を以下に示します。

```csharp

using (OperationContextScope ocs = new OperationContextScope(this.InnerChannel))
{
  var spanContextInjector = new SpanContextInjector();
  spanContextInjector.Inject(OperationContext.Current.OutgoingMessageHeaders, SetHeaderValues, Tracer.Instance.ActiveScope?.Span?.Context);
}


void SetHeaderValues(MessageHeaders headers, string name, string value)
{
    MessageHeader header = MessageHeader.CreateHeader(name, "datadog", value);
    headers.Add(header);
}
```

{{% /collapse-content %}}

[1]: #datadog-format
[2]: https://www.w3.org/TR/trace-context/
[3]: https://github.com/openzipkin/b3-propagation#single-header
[4]: https://github.com/openzipkin/b3-propagation#multiple-headers
[5]: #none-format
[6]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v2.48.0
[7]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v2.22.0
[8]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v2.42.0
[9]: https://www.w3.org/TR/baggage/

{{% /tab %}}

{{% tab "Rust" %}}

<div class="alert alert-info">Datadog Rust SDK はプレビュー版です。</div>

Datadog Rust SDK は、OpenTelemetry (OTel) SDK に基づいて構築されています。

トレースコンテキストの伝播は OTel SDK によって処理され、この SDK は `datadog-opentelemetry` によって `datadog` 形式と `tracecontext` (W3C)形式の両方をサポートするように構成されています。

### サポートされている形式{#supported-formats-9}

| 形式| 設定値|
|---|---|
| [Datadog][1] | `datadog` |
| [W3C Trace Context][2] | `tracecontext` |

### 設定{#configuration}

`DD_TRACE_PROPAGATION_STYLE` 環境変数を設定することで、使用する伝播形式を制御できます。カンマ区切りのリストを指定できます。

例: 

```bash
# To support both W3C and Datadog
export DD_TRACE_PROPAGATION_STYLE="tracecontext,datadog"
```

### 手動でのインジェクションと抽出{#manual-injection-and-extraction}

Rust には自動インスツルメンテーションがないため、リモート呼び出し(HTTP リクエストなど)を送受信する際には、手動でコンテキストを伝播させる必要があります。
- `HeaderExtractor`受信したリクエストヘッダーから親コンテキストを**抽出**します。
- `HeaderInjector`送信するリクエストヘッダーに現在のコンテキストを**注入**します。

まず、`opentelemetry-http` を `Cargo.toml` に追加します。

```toml
[dependencies]
# Provides HeaderInjector and HeaderExtractor
# Ensure this version matches your other opentelemetry dependencies
opentelemetry-http = "0.31"

# Only required for the Hyper examples below
http-body-util = "0.1"
```

<div class="alert alert-danger"> には、クレートバージョンを <code>opentelemetry-http</code> 他の OpenTelemetry 依存関係と同じにして、バージョンの競合を回避します。</div>

### コンテキストの注入（クライアント側）{#injecting-context-client-side}

HTTP リクエストを行う際(例えば `hyper` 1.0 を使用する場合)、`HeaderInjector` を使用して現在のスパンコンテキストをリクエストヘッダーに注入します。

```rust
use opentelemetry::{global, Context};
use opentelemetry_http::HeaderInjector;
use hyper::Request;
use http_body_util::Empty;
use hyper::body::Bytes;

// HYPER example
fn build_outbound_request(url: &str) -> http::Result<Request<Empty<Bytes>>> {
    let cx = Context::current();

    // Build the request and inject headers in-place
    let mut builder = Request::builder().method("GET").uri(url);
    global::get_text_map_propagator(|prop| {
        prop.inject_context(&cx, &mut HeaderInjector(builder.headers_mut().unwrap()))
    });

    builder.body(Empty::<Bytes>::new())
}
```

### コンテキストの抽出（サーバー側）{#extracting-context-server-side}

HTTP リクエストを受信した際は、`HeaderExtractor` を使用してヘッダーからトレースコンテキストを抽出します。

非同期ランタイム(Tokio など)を使用する場合は、非同期タスクチェーン全体で正しく伝播されるように、抽出したコンテキストをフューチャーにアタッチする必要があります。

```rust
use opentelemetry::{
    global,
    trace::{Span, FutureExt, SpanKind, Tracer},
    Context,
};
use opentelemetry_http::HeaderExtractor;
use hyper::{Request, Response};
use hyper::body::Incoming;
use http_body_util::Full;
use hyper::body::Bytes;

// Utility function to extract context from a hyper request
fn extract_context(req: &Request<Incoming>) -> Context {
    global::get_text_map_propagator(|propagator| {
        propagator.extract(&HeaderExtractor(req.headers()))
    })
}

// A placeholder for your actual request handling logic
async fn your_handler_logic() -> Response<Full<Bytes>> {
    // ... your logic ...
    Response::new(Full::new(Bytes::from("Hello, World!")))
}

// HYPER example
async fn hyper_handler(req: Request<Incoming>) -> Response<Full<Bytes>> {
    // Extract the parent context from the incoming headers
    let parent_cx = extract_context(&req);
    
    let tracer = global::tracer("my-server-component");
    
    // Start the server span as a child of the extracted context
    let server_span = tracer
        .span_builder("http.server.request")
        .with_kind(SpanKind::Server)
        .start_with_context(tracer, &parent_cx);

    // Create a new context with the new server span
    // This is critical for async propagation
    let cx = parent_cx.with_span(server_span);

    // Attach the new context to the future using .with_context(cx)
    // This makes the span active for the duration of the handler
    your_handler_logic().with_context(cx).await
}
```

[1]: #datadog-format
[2]: https://www.w3.org/TR/trace-context/

{{% /tab %}}

{{< /tabs >}}

## カスタムヘッダー形式 {#custom-header-formats}

### Datadog 形式 {#datadog-format}

Datadog SDK が抽出または注入(あるいはその両方)のために Datadog 形式で構成されている場合、Datadog SDK は以下のリクエストヘッダーとやり取りします。

`x-datadog-trace-id`
: 128ビットトレースIDの下位64ビットを、10進数形式で指定します。

`x-datadog-parent-id`
: 現在のスパンの64ビットスパンIDを、10進数形式で指定します。

`x-datadog-origin`
: [Real User Monitoring][7] や [Synthetic Monitoring][8] など、トレースを開始した Datadog 製品を指定します。このヘッダーが存在する場合、その値は : `rum`、`synthetics`、`synthetics-browser` のいずれかである必要があります。

`x-datadog-sampling-priority`
: 対象のスパンに対して行われたサンプリングの決定を、10進数の整数で指定します。

`x-datadog-tags`
: 128 ビットのトレース ID の上位 64 ビット(16 進数形式)など、Datadog のトレース状態に関する補足情報を指定します。

### None形式 {#none-format}

Datadog SDK が抽出または注入(あるいはその両方)のために None 形式で構成されている場合、Datadog SDK はリクエストヘッダーと _やり取りしません_。つまり、対応するコンテキスト伝播操作は何も行いません。

### Baggage {#baggage}

デフォルトでは、Baggage は OpenTelemetry の [W3C 互換ヘッダー][10] を使用して、分散リクエスト全体に自動的に伝播されます。Baggage を無効にするには、[DD_TRACE_PROPAGATION_STYLE][12] を `datadog,tracecontext` に設定します。

#### Baggage をスパンタグとして追加 {#adding-baggage-as-span-tags}

デフォルトでは、`user.id,session.id,account.id` の Baggage キーがスパンタグとして追加されます。この構成をカスタマイズするには、[コンテキスト伝播の構成][13]を参照してください。指定された Baggage キーは、スパンタグ `baggage.<key>` として自動的に追加されます(例: `baggage.user.id`)。

スパンタグとしての Baggage のサポートは、以下のリリースで導入されました。

| 言語  | 最小 SDK バージョン                         |
|-----------|---------------------------------------------|
| Java      | 1.52.0                                      |
| Python    | 3.7.0                                       |
| Ruby      | 2.20.0                                      |
| Go        | 2.2.2                                       |
| .NET      | 3.23.0                                      |
| Node      | 5.54.0                                      |
| PHP       | 1.10.0                                      |
| C++/Proxy | 1.9.0 (Nginx).その他のプロキシはサポートされていません。|
| Rust      | サポートされていません                               |

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: #datadog-format
[2]: https://www.w3.org/TR/trace-context/
[3]: https://github.com/openzipkin/b3-propagation#single-header
[4]: https://github.com/openzipkin/b3-propagation#multiple-headers
[5]: #none-format
[6]: #language-support
[7]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[8]: /ja/synthetics/platform/apm
[9]: /ja/opentelemetry/interoperability/environment_variable_support
[10]: https://www.w3.org/TR/baggage/
[11]: /ja/help
[12]: #customize-trace-context-propagation
[13]: /ja/tracing/trace_collection/library_config#context-propagation
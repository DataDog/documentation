---
aliases:
- /ja/tracing/serverless_functions
- /ja/tracing/setup_overview/serverless_functions/
- /ja/serverless/troubleshooting/serverless_apm_metrics/
- /ja/serverless/distributed_tracing/serverless_trace_merging
- /ja/serverless/distributed_tracing/serverless_trace_propagation
- /ja/serverless/distributed_tracing
further_reading:
- link: https://learn.datadoghq.com/courses/visibility-aws-lambda
  tag: ラーニングセンター
  text: Datadog を使用したサーバーレスモニタリング用に AWS Lambda を設定する
- link: /tracing/
  tag: ドキュメント
  text: Datadog APM について詳しく見る
- link: /tracing/trace_search_and_analytics/#live-search-for-15-minutes
  tag: ドキュメント
  text: ライブ検索
- link: https://www.datadoghq.com/blog/aws-lambda-tracing-go-java-functions/
  tag: ブログ
  text: Go および Java Lambda 関数向けのリアルタイム分散トレーシング
- link: https://www.datadoghq.com/blog/datadog-serverless-view/
  tag: ブログ
  text: '[Serverless] (サーバーレス) ビューでサーバーレススタックを監視する'
- link: https://www.datadoghq.com/blog/monitor-aws-fully-managed-services-datadog-serverless-monitoring/
  tag: ブログ
  text: AWS フルマネージドサービス向けの Datadog Serverless Monitoring
- link: https://www.datadoghq.com/blog/dotnet-lambda-functions-distributed-tracing/
  tag: ブログ
  text: .NET Lambda 関数向けのリアルタイム分散トレーシング
title: AWS Lambda サーバーレスアプリケーションの分散トレーシング
---
{{< img src="tracing/serverless_functions/ServerlessDistributedTrace.png" alt="サーバーレス関数のトレース" style="width:100%;">}}

サーバーレスのトレースをメトリクスと関連付けることで、Datadog はアプリケーションのパフォーマンスを豊富なコンテキストとともに可視化し、サーバーレスアプリケーションの分散型という性質を踏まえてパフォーマンスの問題をより適切にトラブルシューティングできるようにします。

Datadog の Python、Node.js、Ruby、Go、Java、および .NET SDK は、AWS Lambda の分散トレーシングをサポートしています。

## サーバーレスアプリケーションからのトレースの送信 {#send-traces-from-your-serverless-application}

{{< img src="serverless/serverless_tracing_installation_instructions.png" alt="Datadog で AWS Lambda をトレースするためのアーキテクチャ図" >}}

Datadog の Python、Node.js、Ruby、Go、Java、および .NET SDK は、AWS Lambda の分散トレーシングをサポートしています。[インストール手順][5]に従って SDK をインストールできます。

### ランタイムの推奨事項 {#runtime-recommendations}

{{< card-grid card_width="30%" image_width="200">}}
  {{< image-card href="/serverless/distributed_tracing#python-and-nodejs" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/serverless/distributed_tracing#python-and-nodejs" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/serverless/distributed_tracing#ruby" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/serverless/distributed_tracing#java" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/serverless/distributed_tracing#go" src="integrations_logos/go-metro.png" alt="go" >}}
  {{< image-card href="/serverless/distributed_tracing#net" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
{{< /card-grid >}}

#### Python および Node.js {#python-and-nodejs}

Python および Node.js 向けの Datadog Lambda ライブラリと SDK は、以下をサポートしています。
- トレース ID とタグインジェクションによる、Lambda ログとトレースの自動相関。
- Serverless Framework、AWS SAM、AWS CDK の統合を使用した、コード変更不要のインストール。
- ダウンストリームの Lambda 関数またはコンテナを呼び出す HTTP リクエストのトレース。
- AWS SDK を介して行われる連続的な Lambda 呼び出しのトレース。
- コールドスタートのトレース
- AWS マネージドサービスを介した非同期 Lambda 呼び出しのトレース
  - API Gateway
  - SQS
  - SNS
  - SNS および SQS の直接統合
  - Kinesis
  - EventBridge
  - DynamoDB
  - S3
  - Step Functions
- 追加設定なしで利用できる数十種類の [Python][3] および [Node.js][4] ライブラリのトレース。

Python および Node.js のサーバーレスアプリケーションについては、Datadog は [Datadog SDK のインストール][5]を推奨します。

*上記に記載されていないサーバーレスリソースのトレースをご希望ですか？[機能リクエストを送信します][7]。*

#### Ruby {#ruby}

Datadog Lambda ライブラリおよび Ruby 用 SDK は、以下をサポートしています。
- トレース ID とタグインジェクションを使用した Lambda ログとトレースの自動相関。
- ダウンストリームの Lambda 関数またはコンテナを呼び出す HTTP リクエストのトレース。
- 追加設定なしで利用できる数十種類の [Ruby][8] ライブラリのトレース。

[Datadog SDK][5]を使用して、Datadog でサーバーレス関数をトレースできます。

*上記に記載されていないサーバーレスリソースのトレースをご希望ですか？[機能リクエストを送信します][7]。*

#### Go {#go}

Datadog Lambda ライブラリおよび Go 用 SDK は、以下をサポートしています。
- トレース ID とタグインジェクションを使用した Lambda ログとトレースの手動相関。
- ダウンストリームの Lambda 関数またはコンテナを呼び出す HTTP リクエストのトレース。
- 追加設定なしで利用できる数十種類の [Go][9] ライブラリのトレース。

Go のサーバーレスアプリケーションの場合、Datadog では [Datadog SDK][5] のインストールを推奨しています。

*上記に記載されていないサーバーレスリソースのトレースをご希望ですか？[機能リクエストを送信します][7]。*

#### Java {#java}

Datadog Lambda ライブラリおよび Java 用 SDK は、以下をサポートしています。
- トレース ID とタグインジェクションを使用した Lambda ログとトレースの相関付け。詳細については、[Java ログとトレースの接続][10]を参照します。
- ダウンストリームの Lambda 関数またはコンテナを呼び出す HTTP リクエストのトレース。
- 追加設定なしで利用できる数十種類の [Java][11] ライブラリのトレース。

Java のサーバーレスアプリケーションの場合、Datadog では [Datadog SDK のインストール][5]を推奨しています。

*Java Lambda 関数用 Datadog SDK に関するフィードバックはありますか？[Datadog Slack コミュニティ][13]の [#serverless][12] チャンネルで行われている議論をぜひご確認ください。*

#### .NET {#net}

.NET 用 SDK は、以下をサポートしています。
- ダウンストリームの Lambda 関数またはコンテナを呼び出す HTTP リクエストのトレース。
- 追加設定なしで利用できる数十種類の [.NET][14] ライブラリのトレース。

.NET のサーバーレスアプリケーションの場合、Datadog では [Datadog SDK のインストール][5]を推奨しています。

[.NET Azure サーバーレスアプリケーションのトレース][15]の詳細をご覧ください。

## スパンの自動リンク {#span-auto-linking}
{{< img src="serverless/lambda/tracing/autolink.png" alt="Datadog における DynamoDB トレース。上部に「このトレースは他のトレースにリンクされています」というメッセージが表示されます。[Span Links] (スパンリンク) タブが開いており、別の DynamoDB トレースへのクリック可能なリンクが表示されています。" style="width:100%;" >}}

非同期リクエストのセグメントがトレースコンテキストを伝播できない場合、Datadog はリンクされたスパンを自動的に検出します。例えば、リクエストが [S3 変更イベント][28] や [DynamoDB ストリーム][29] をトリガーした場合などに発生します。自動リンクされたスパンは [{{< ui >}}Span Links{{< /ui >}} タブ][30]に表示されます。これらは {{< ui >}}Backward{{< /ui >}} または {{< ui >}}Forward{{< /ui >}} として表示されます。

_後方_: リンクされたスパンは、現在表示しているトレースが原因で発生しました。

_前方_: リンクされたスパンが原因で、現在表示しているトレースが発生しました。


<div class="alert alert-info">サンプリングおよび<a href="/tracing/trace_pipeline/trace_retention/">トレース保持フィルター</a>は、自動リンクを妨げる可能性があります。自動リンクされたスパンが表示される可能性を高めるには、サンプリングレートを上げるか、保持フィルターを調整します。</div>

### サポートされているテクノロジー{#supported-technologies}

スパンの自動リンクは以下で利用できます。
- Python AWS Lambda 関数（[`datadog-lambda-python`][33] レイヤー v101+ でインスツルメンテーション済み）
- Python アプリケーション（[`dd-trace-py`][31] v2.16+ でインスツルメンテーション済み）
- Node.js AWS Lambda 関数（[`datadog-lambda-js`][34] レイヤー 118+ でインスツルメンテーション済み）
- Node.js アプリケーション（[`dd-trace-js`][32] v4.53.0+ または v5.29.0+ でインスツルメンテーション済み）

### DynamoDB 変更ストリームの自動リンク {#dynamodb-change-stream-auto-linking}

[DynamoDB 変更ストリーム][29]の場合、スパンの自動リンクは以下の操作をサポートしています。

- `PutItem`
- `UpdateItem`
- `DeleteItem`
- `BatchWriteItem`
- `TransactWriteItems`

<div class="alert alert-info">この <code>PutItem</code> 操作には追加の設定が必要です。詳細については、<a href="/serverless/aws_lambda/installation/python/#span-auto-linking">Python サーバーレスアプリケーションのインスツルメンテーション</a>または <a href="/serverless/aws_lambda/installation/nodejs/#span-auto-linking">Node.js サーバーレスアプリケーションのインスツルメンテーション</a>を参照します。</div>

### S3 変更通知の自動リンク {#s3-change-notification-auto-linking}

[S3 変更通知][28]の場合、スパンの自動リンクは以下の操作をサポートしています。

- `PutObject`
- `CompleteMultipartUpload`
- `CopyObject`


## ハイブリッド環境{#hybrid-environments}

Lambda 関数、ホスト、コンテナ、マネージドサービス全体でエンドツーエンドの可視性を確保するには、Lambda 関数とホストの両方に Datadog SDK (`dd-trace`) をインストールします。そうすることで、インフラストラクチャの境界を越えるリクエストの全体像をトレースで確認できるようになります。

Lambda では、Lambda 実行環境内で Datadog Agent を実行してトレースを最小限のオーバーヘッドで Datadog に直接送信する [Datadog Lambda Extension][35] を使用して、`dd-trace` をインストールします。Lambda Extension は、新規および既存のサーバーレスアプリケーションに推奨されるインストール方法です。

コンテナ環境およびホストベース環境でのトレーシング設定については、[Datadog APM ドキュメント][16]を参照します。

## Lambda 関数のプロファイリング {#profiling-your-lambda-functions}

Datadog の [Continuous Profiler][27] は、Python 向けのバージョン 4.62.0 およびレイヤーバージョン 62 以降でプレビュー版として利用できます。このオプション機能は、`DD_PROFILING_ENABLED` 環境変数を `true` に設定することで有効になります。

Continuous Profiler は、定期的に起動して、実行中のすべての Python コードの CPU 使用状況とヒープのスナップショットを取得するスレッドを生成することで動作します。これにはプロファイラー自体が含まれる場合があります。プロファイラー自身を無視させるには、`DD_PROFILING_IGNORE_PROFILER` を `true` に設定します。

## トレースのマージ{#trace-merging}

### ユースケース{#use-cases}

Datadog は Datadog APM トレースライブラリ (`dd-trace`) のみを使用することを推奨していますが、一部の高度な状況では、トレースのマージを使用して Datadog のトレーシングと AWS X-Ray を組み合わせることができます。トレースマージは、Node.js および Python の AWS Lambda 関数で利用できます。どの SDK を使用すべきか不明な場合は、[SDK の選択][17]について確認します。

<div class="alert alert-info">AWS Step Functions のトレーシングは Datadog でネイティブにサポートされており、X-Ray は不要になりました。<a href="/serverless/step_functions/">AWS Step Functions のサーバーレスモニタリング</a>および <a href="/serverless/step_functions/merge-step-functions-lambda/">Step Functions と Lambda トレースのマージ</a>を参照します。</div>

`dd-trace` と AWS X-Ray トレーシングライブラリの両方をインスツルメンテーションする主な理由は 2 つあります。
- AWS サーバーレス環境で、すでに `dd-trace` で Lambda 関数をトレースしており、Datadog APM がまだインスツルメンテーションしていない AWS マネージドサービス (AppSync など) に AWS X-Ray アクティブトレーシングが必要で、`dd-trace` と AWS X-Ray のスパンを 1 つのトレースで可視化したい場合。
- Lambda 関数とホストの両方があるハイブリッド環境で、`dd-trace` がホストをインスツルメンテーションし、AWS X-Ray が Lambda 関数をインスツルメンテーションしており、Lambda 関数とホストにまたがるトランザクションの一連のトレースを可視化したい場合。

**注:**これにより、利用料金が高くなる可能性があります。X-Ray スパンは、2-5 分後もマージされたトレースで引き続き利用できます。多くの場合、Datadog では単一の SDK のみを使用することを推奨しています。[SDK の選択][17]の詳細を確認します。

上記の各ユースケースのセットアップ手順は以下の通りです。

- [サーバーレスファースト環境でのトレースマージ](#trace-merging-in-an-AWS-serverless-environment)
- [AWS Lambda とホスト間でのトレースマージ](#tracing-across-aws-lambda-and-hosts)

### AWS サーバーレス環境でのトレースマージ {#trace-merging-in-an-aws-serverless-environment}

AWS X-Ray は、バックエンドの AWS サービス (AWS X-Ray アクティブトレーシング) と一連のクライアントライブラリの両方を提供します。[Lambda コンソールでバックエンドの AWS サービスのみを有効にする][18]と、AWS Lambda 関数の `Initialization` および `Invocation` スパンが得られます。API Gateway および Step Function コンソールから AWS X-Ray アクティブトレーシングを有効にすることもできます。

AWS X-Ray SDK と Datadog APM クライアントライブラリ (`dd-trace`) はどちらも、関数に直接アクセスすることで、ダウンストリーム呼び出しのメタデータとスパンを追加します。ハンドラーレベルでのトレースに `dd-trace` を使用している場合、セットアップは以下のようになります。

1. AWS Lambda コンソールで Lambda 関数の [AWS X-Ray アクティブトレーシング][18] と [Datadog の AWS X-Ray インテグレーション][19] を有効にしています。
2. [Lambda ランタイムのインストール手順][5]に従って、Datadog APM (`dd-trace`) で Lambda 関数をインスツルメントしています。
3. サードパーティライブラリには `dd-trace` によって自動的にパッチが適用されるため、AWS X-Ray クライアントライブラリをインストールする必要はありません。
4. Lambda 関数で `DD_MERGE_XRAY_TRACES` 環境変数を `true` に設定し、X-Ray と `dd-trace` のトレースをマージします (Ruby では `DD_MERGE_DATADOG_XRAY_TRACES`)。

<div class="alert alert-warning">API Gateway オーソライザーなど、リクエスト内の最初の Lambda 関数で X-Ray アクティブトレーシングが無効で、上流の X-Ray コンテキストがない場合は、 <code>DD_MERGE_XRAY_TRACES</code> 未設定のままにするか、次の値に設定します <code>false</code> その関数で。<a href="https://docs.aws.amazon.com/lambda/latest/dg/services-xray.html#services-xray-default">PassThrough モード</a>では、Lambda はサンプリングされていない X-Ray ヘッダーを生成できます (<code>Sampled=0</code>).マージが有効な場合、Datadog トレースはそのサンプリング決定を継承し、破棄される可能性があります。アクティブトレーシングが有効な下流の関数でもマージを有効にでき、最初の関数から伝播された Datadog トレースを継続します。</div>

### AWS Lambda とホスト間のトレーシング {#tracing-across-aws-lambda-and-hosts}

#### Datadog SDK を使用したコンテキスト伝播 (推奨) {#context-propagation-with-the-datadog-sdks-recommended}
Lambda 関数とホストの両方に Datadog SDK (`dd-trace`) をインストールします。そうすると、AWS Lambda、コンテナ、オンプレミスホスト、マネージドサービスなど、インフラストラクチャの境界を越えるリクエストの全体像がトレースに自動的に表示されます。

{{< img src="integrations/amazon_lambda/lambda_host_trace.png" alt="ホストから Lambda 関数へのリクエストのトレース" >}}

## トレース伝播{#trace-propagation}
{{< img src="serverless/lambda-non-http-trace.png" alt="サーバーレス分散型非 HTTP トレース" style="width:100%;" >}}

### 必要なセットアップ{#required-setup}

Lambda 関数を非同期にトリガーする Node.js や Python のサーバーレスアプリケーションで単一の連続したトレースを表示するには、追加のインスツルメンテーションが必要になることがあります。Datadog でサーバーレスアプリケーションの監視を始めたばかりの場合は、[主なインストール手順][21]に従い、[SDK の選択に関するページ][22]を確認します。[Datadog Lambda Library][23]を使用して Lambda 関数から Datadog にトレースを送信するようになったら、次のような場合に 2 つの Lambda 関数間のトレースを接続するには、以下の手順に従います。
- Step Functions を介した Lambda 関数のトリガー
- MQTT などの非 HTTP プロトコルを介した Lambda 関数の呼び出し

多くの AWS マネージドサービス ([こちら][24]に記載) のトレーシングは標準でサポートされており、このページで説明する手順に従う必要はありません。

トレースを送信するリソース間でトレースコンテキストを正常に接続するには、次の操作を行う必要があります。
- 送信イベントに Datadog トレースコンテキストを含める。送信イベントは、`dd-trace` がインストールされたホストまたは Lambda 関数から発生する可能性があります。
- コンシューマー Lambda 関数でトレースコンテキストを抽出する。

### トレースコンテキストの受け渡し{#passing-trace-context}

以下のコードサンプルは、Node.js と Python で、HTTP ヘッダーをサポートしないサービスや Datadog が[ネイティブに][24]サポートしていないマネージドサービスに対し、送信ペイロードでトレースコンテキストを渡す方法を示しています。

{{< tabs >}}
{{% tab "Python" %}}

Python では、`get_dd_trace_context` ヘルパー関数を使用して、Lambda 関数の送信イベントにトレースコンテキストを渡すことができます。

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

Node では、`getTraceHeaders`ヘルパー関数を使用して、Lambda 関数の送信イベントにトレースコンテキストを渡すことができます: 

```js
const { getTraceHeaders } = require("datadog-lambda-js"); // Datadog tracing helper function

module.exports.handler = async event => {
  const _datadog = getTraceHeaders(); // Captures current Datadog trace context.

  var payload = JSON.stringify({ data: 'sns', _datadog });
  await myCustomClient.sendRequest(payload)
```

{{% /tab %}}
{{< /tabs >}}

#### ホストから {#from-hosts}

Lambda 関数からトレースコンテキストを渡していない場合は、以下のコードテンプレートを `getTraceHeaders` および `get_dd_trace_context` ヘルパー関数の代わりに使用して、現在のスパンコンテキストを取得できます。すべてのランタイムでこれを行う手順は、[こちら][25]に記載されています。

```js
const tracer = require("dd-trace");

exports.handler = async event => {
  const span = tracer.scope().active();
  const _datadog = {}
  tracer.inject(span, 'text_map', _datadog)

  // ...
```

### トレースコンテキストの抽出{#extracting-trace-context}

上記のトレースコンテキストをコンシューマーLambda関数から抽出するには、Lambda関数ハンドラーの実行前にトレースコンテキストをキャプチャするエクストラクター関数を定義する必要があります。これを行うには、`DD_TRACE_EXTRACTOR` 環境変数を設定して、エクストラクター関数の場所を指定します。その形式は`<FILE NAME>.<FUNCTION NAME>`です。例えば、`json` エクストラクターが `extractors.js` ファイルにある場合は、`extractors.json` となります。Datadog では、エクストラクターは複数の Lambda 関数で再利用できるため、すべてのエクストラクターメソッドを 1 つのファイルにまとめることを推奨しています。これらのエクストラクターは、あらゆるユースケースに合わせて完全にカスタマイズ可能です。

**注意事項**: 
- TypeScript や webpack などのバンドラーを使用している場合は、エクストラクターが定義されている Node.js モジュールを `import` または `require` する必要があります。これにより、モジュールがコンパイルされ、Lambda デプロイメントパッケージにバンドルされるようになります。
- Node.js Lambda 関数が `arm64` で実行される場合は、`DD_TRACE_EXTRACTOR` 環境変数を使用する代わりに、[関数コード内でエクストラクターを定義][26]する必要があります。

#### サンプルエクストラクター{#sample-extractors}

以下のコードサンプルは、サードパーティのシステムや標準の HTTP ヘッダーをサポートしていない API を介してトレースコンテキストを伝播させる際に使用できるエクストラクターの例を示しています。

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

## X-Ray インテグレーションを使用して Datadog にトレースを送信する {#sending-traces-to-datadog-with-the-x-ray-integration}

既存の X-Ray インスツルメンテーションがあり、それを引き続き使用したい場合は、[AWS X-Ray インテグレーションをインストール][2]して、X-Ray から Datadog にトレースを送信します。新しいサーバーレスアプリケーションの場合、Datadog は代わりに [Datadog Lambda Extension][35] を使用して Lambda 関数をインスツルメントすることを推奨しています。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/serverless/distributed_tracing#distributed-tracing-with-datadog-apm
[2]: /ja/integrations/amazon_xray/#overview
[3]: /ja/tracing/trace_collection/compatibility/python
[4]: /ja/tracing/trace_collection/compatibility/nodejs
[5]: /ja/serverless/installation/
[6]: /ja/serverless/distributed_tracing/#trace-merging
[7]: https://docs.datadoghq.com/ja/help/
[8]: /ja/tracing/trace_collection/compatibility/ruby
[9]: /ja/tracing/trace_collection/compatibility/go
[10]: /ja/tracing/other_telemetry/connect_logs_and_traces/java/
[11]: /ja/tracing/trace_collection/compatibility/java
[12]: https://datadoghq.slack.com/archives/CFDPB83M4
[13]: https://chat.datadoghq.com/
[14]: /ja/tracing/trace_collection/compatibility/dotnet-core
[15]: /ja/serverless/azure_app_services
[16]: /ja/tracing/trace_collection/
[17]: /ja/serverless/distributed_tracing/
[18]: https://docs.aws.amazon.com/lambda/latest/dg/services-xray.html
[19]: https://app.datadoghq.com/account/settings#integrations/amazon_xray
[20]: /ja/tracing/send_traces/
[21]: /ja/serverless/installation
[22]: /ja/serverless/distributed_tracing
[23]: /ja/serverless/datadog_lambda_library
[24]: /ja/serverless/distributed_tracing#runtime-recommendations
[25]: /ja/tracing/trace_collection/custom_instrumentation/
[26]: /ja/serverless/guide/handler_wrapper/
[27]: /ja/profiler/
[28]: https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html
[29]: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html
[30]: https://docs.datadoghq.com/ja/tracing/trace_explorer/trace_view/?tab=spanlinksbeta
[31]: https://github.com/DataDog/dd-trace-py/
[32]: https://github.com/DataDog/dd-trace-js/
[33]: https://github.com/DataDog/datadog-lambda-python
[34]: https://github.com/DataDog/datadog-lambda-js
[35]: /ja/serverless/libraries_integrations/extension/
---
description: AWS Lambda、ECS Fargate、Azure Functions、Cloud Run、その他のサーバーレスプラットフォームから、Datadog
  Agent や Collector を使用せずに、トレースを Datadog に直接送信します。
further_reading:
- link: /opentelemetry/setup/otlp_ingest/
  tag: ドキュメント
  text: Datadog OTLP インテークエンドポイント
- link: /serverless/
  tag: ドキュメント
  text: Datadog サーバーレスモニタリング
title: サーバーレス向け OTLP インテーク
---
## 概要 {#overview}

[Datadog Agent][1] や OpenTelemetry Collector を必要とせずに、サーバーレスワークロードから HTTP/protobuf 経由でトレースを Datadog に直接送信します。お使いのプラットフォームが [管理対象プラットフォーム][5] の表に記載されている場合は、代わりに専用のエンドポイントを使用します。

サーバーレスワークロードは、一般的な [OTLP ログ][3] および [OTLP メトリクス][4] のインテークエンドポイントを通じてログとメトリクスを送信することもできます。このページのリソース属性は、アプリケーションがエクスポートするすべてのシグナルに適用されます。

サポートされているプラットフォーム: 

- **AWS**: Lambda、ECS Fargate
- **Azure**: Container Apps、Web Apps (App Service)、Azure Functions
- **GCP**: Cloud Run、Cloud Run Functions、GKE Autopilot

<div class="alert alert-info">Collector の実行が現実的でない場合 (Lambda など) は、直接取り込みを使用します。Collector は、メタデータのエンリッチメント、正規化、および一元的なサンプリングを追加します。ECS Fargate では、<a href="/opentelemetry/setup/ddot_collector/install/ecs_fargate/">Agent の Collector</a> を実行するか、<a href="/opentelemetry/setup/collector_exporter/#serverless-and-task-based-runtimes">アップストリームの Collector 構成</a>を調整します。EKS Fargate では、<a href="/opentelemetry/setup/ddot_collector/install/eks_fargate/">Agent の Collector</a> を実行します。その他のプラットフォームについては、<a href="/opentelemetry/setup/">Datadog への OpenTelemetry データの送信</a>を参照して、セットアップを選択します。</div>

## 前提条件 {#prerequisites}

以下の設定はすべてのプラットフォームに適用されます。

**プロトコル**: `http/protobuf` または `http/json`。`grpc`はサポートされていません。

**必要なヘッダー**: 

- `dd-api-key`: Datadog の API キー。
- `dd-otlp-source`: `serverless` に設定します。
- `compute_stats`: `true` に設定します。[トレースメトリクス][2] に必要です。

**サービス名**: サービスを識別するために `OTEL_SERVICE_NAME` を設定します。設定しない場合、トレースは `unknown_service` として表示されます。

**リソース属性**: `OTEL_RESOURCE_ATTRIBUTES` を使用してプラットフォーム固有の属性を設定します。必須およびオプションの属性については、以下の各クラウドプロバイダーのタブを参照してください。

`host.name` ではなく、このページのプラットフォーム属性を使用してワークロードを識別します。直接 OTLP インテークのホスト名の推奨事項については、[ホスト名とタグ付け][6] を参照します。

```shell
export OTEL_EXPORTER_OTLP_TRACES_PROTOCOL="http/protobuf"
export OTEL_EXPORTER_OTLP_TRACES_ENDPOINT="{{< region-param key="otlp_trace_endpoint" >}}"
export OTEL_EXPORTER_OTLP_TRACES_HEADERS="dd-api-key=${DD_API_KEY},dd-otlp-source=serverless,compute_stats=true"
export OTEL_SERVICE_NAME="my-service"
```

## セットアップ {#setup}

<div class="alert alert-info">ご利用の <a href="/getting_started/site/">Datadog サイト</a> (以下) に基づき、 {{< region-param key=dd_datacenter code="true" >}}: 次の例の <code>${YOUR_ENDPOINT}</code> を {{< region-param key="otlp_trace_endpoint" code="true" >}} に置き換えます。</div>

プラットフォーム固有のリソース属性を設定するには、クラウドプロバイダーを選択します。

{{< tabs >}}
{{% tab "AWS" %}}

### Lambda {#lambda}

[AWS Distro for OpenTelemetry (ADOT) Lambda レイヤー][100] は、Lambda 関数の自動計測とリソース検出を提供します。

Lambda 関数に ADOT レイヤーを追加し、以下の環境変数を設定します: 

```shell
export OTEL_EXPORTER_OTLP_TRACES_PROTOCOL="http/protobuf"
export OTEL_EXPORTER_OTLP_TRACES_ENDPOINT="${YOUR_ENDPOINT}"
export OTEL_EXPORTER_OTLP_TRACES_HEADERS="dd-api-key=${DD_API_KEY},dd-otlp-source=serverless,compute_stats=true"
export OTEL_SERVICE_NAME="my-lambda-function"
```

ADOT レイヤーは、リソース属性の検出を自動的に処理します。ADOT を使用していない場合は、リソース属性を手動で設定します。`cloud.provider` が必要です。プラットフォームを完全に識別するには、`faas.id` (解析可能な Lambda ARN) を設定します。`faas.id` が利用できない場合は、代わりに `cloud.platform=aws_lambda` を設定します: 

```shell
export OTEL_RESOURCE_ATTRIBUTES="cloud.provider=aws,faas.id=arn:aws:lambda:us-east-1:123456789012:function:my-function"
```

| 属性 | 必須 | 説明 |
|---|---|---|
| `cloud.provider` | はい | `aws` |に設定
| `faas.id` | 推奨 | Lambda 関数 ARN (プラットフォームの識別に推奨) |
| `cloud.platform` | 条件付き | `faas.id` が設定されていない場合は `aws_lambda` に設定 |
| `cloud.region` | いいえ | AWS リージョン |
| `faas.name` | いいえ | 関数名 |
| `faas.version` | いいえ | 関数バージョン |
| `faas.instance` | いいえ | インスタンス識別子 |
| `faas.max_memory` | いいえ | 設定された最大メモリ容量 (バイト) |
| `aws.log.group.names` | いいえ | CloudWatch ロググループ名 (トレースとログの相関付けを有効化) |
| `aws.log.stream.names` | いいえ | CloudWatch ログストリーム名 |

### ECS Fargate {#ecs-fargate}

ECS Fargate の識別は、`cloud.provider` や `cloud.platform` ではなく、タスク ARN と起動タイプによって行われます。OpenTelemetry SDK を構成して、ECS タスクから直接トレースをエクスポートします: 

```shell
export OTEL_EXPORTER_OTLP_TRACES_PROTOCOL="http/protobuf"
export OTEL_EXPORTER_OTLP_TRACES_ENDPOINT="${YOUR_ENDPOINT}"
export OTEL_EXPORTER_OTLP_TRACES_HEADERS="dd-api-key=${DD_API_KEY},dd-otlp-source=serverless,compute_stats=true"
export OTEL_SERVICE_NAME="my-ecs-service"
export OTEL_RESOURCE_ATTRIBUTES="aws.ecs.task.arn=arn:aws:ecs:us-east-1:123456789012:task/my-cluster/1234567890abcdef,aws.ecs.launchtype=fargate"
```

| 属性 | 必須 | 説明 |
|---|---|---|
| `aws.ecs.task.arn` | はい | ECS タスク ARN |
| `aws.ecs.launchtype` | はい | `fargate` に設定 (大文字と小文字は区別されません) |
| `cloud.provider` | いいえ | デフォルト値 `aws` |
| `cloud.platform` | いいえ | デフォルト値 `aws_ecs` |
| `cloud.region` | いいえ | AWS リージョン |
| `cloud.availability_zone` | いいえ | アベイラビリティーゾーン |
| `aws.ecs.cluster.arn` | いいえ | クラスターARN |
| `aws.ecs.task.family` | いいえ | タスク定義ファミリー |
| `aws.ecs.task.id` | いいえ | タスク ID |
| `aws.ecs.task.revision` | いいえ | タスク定義リビジョン |
| `aws.log.group.names` | いいえ | CloudWatch ロググループ名 (トレースとログの相関付けを有効化) |
| `aws.log.stream.names` | いいえ | CloudWatch ログストリーム名 |

[100]: https://aws-otel.github.io/docs/getting-started/lambda

{{% /tab %}}
{{% tab "Azure" %}}

<div class="alert alert-info">OpenTelemetry Collector を使用するセットアップでは、<a href="https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/resourcedetectionprocessor#azure">Azure リソース検出プロセッサ</a>を使用してリソース属性を設定できます。Collector を使用せずに OTLP を直接取り込む場合は、以下のセクションに記載されている属性を手動で設定するか、利用可能な場合は SDK レベルの Azure リソース検出機能を使用します (対応状況は言語 SDK によって異なります)。</div>

### Container Apps {#container-apps}

Container Apps に対する Azure リソース検出機能のサポートは、言語 SDK によって異なります。リソース属性を手動で設定します。

```shell
export OTEL_EXPORTER_OTLP_TRACES_PROTOCOL="http/protobuf"
export OTEL_EXPORTER_OTLP_TRACES_ENDPOINT="${YOUR_ENDPOINT}"
export OTEL_EXPORTER_OTLP_TRACES_HEADERS="dd-api-key=${DD_API_KEY},dd-otlp-source=serverless,compute_stats=true"
export OTEL_SERVICE_NAME="my-container-app"
export OTEL_RESOURCE_ATTRIBUTES="cloud.provider=azure,cloud.platform=azure.container_apps,cloud.resource_id=/subscriptions/{subscriptionId}/resourceGroups/{resourceGroup}/providers/Microsoft.App/containerApps/{appName}"
```

OpenTelemetry Collector をサイドカーとして実行する場合は、代わりに `resourcedetection` プロセッサ (Collector Contrib v0.159.0 以降) の Azure Container Apps 検出器を使用できます。検出器は Container Apps 環境からサブスクリプション ID やリソースグループを読み取ることができないため、`cloud.account.id={subscriptionId}` と `azure.resource_group.name={resourceGroup}` をリソース属性として設定します。その他の項目はすべて、検出器によって自動的に設定されます。

### Web Apps (App Service) {#web-apps-app-service}

[Java][101]、[.NET][102]、[Node.js][103]、または [Python][104] SDK には Azure App Service リソース検出器を使用するか、`OTEL_RESOURCE_ATTRIBUTES` を手動で設定します: 

```shell
export OTEL_EXPORTER_OTLP_TRACES_PROTOCOL="http/protobuf"
export OTEL_EXPORTER_OTLP_TRACES_ENDPOINT="${YOUR_ENDPOINT}"
export OTEL_EXPORTER_OTLP_TRACES_HEADERS="dd-api-key=${DD_API_KEY},dd-otlp-source=serverless,compute_stats=true"
export OTEL_SERVICE_NAME="my-web-app"
export OTEL_RESOURCE_ATTRIBUTES="cloud.provider=azure,cloud.platform=azure.app_service,cloud.resource_id=/subscriptions/{subscriptionId}/resourceGroups/{resourceGroup}/providers/Microsoft.Web/sites/{appName}"
```

OpenTelemetry Collector をサイドカーとして実行する場合は、これらのリソース属性を手動で設定する代わりに、`resourcedetection` プロセッサ (Collector Contrib v0.160.0 以降) の Azure App Service 検出器 (`azureappservice`) を使用できます。

### Azure Functions {#azure-functions}

[Node.js][103]、[Python][104]、または [Java][101] の SDK には Azure Functions Resource Detector を使用するか、`OTEL_RESOURCE_ATTRIBUTES` を手動で設定します。

```shell
export OTEL_EXPORTER_OTLP_TRACES_PROTOCOL="http/protobuf"
export OTEL_EXPORTER_OTLP_TRACES_ENDPOINT="${YOUR_ENDPOINT}"
export OTEL_EXPORTER_OTLP_TRACES_HEADERS="dd-api-key=${DD_API_KEY},dd-otlp-source=serverless,compute_stats=true"
export OTEL_SERVICE_NAME="my-azure-function"
export OTEL_RESOURCE_ATTRIBUTES="cloud.provider=azure,cloud.platform=azure.functions,cloud.resource_id=/subscriptions/{subscriptionId}/resourceGroups/{resourceGroup}/providers/Microsoft.Web/sites/{functionAppName}"
```

###  リソース属性リファレンス {#resource-attributes-reference}

|  プラットフォーム | `cloud.provider` | `cloud.platform` | `cloud.resource_id` |
|---|---|---|---|
|  Container Apps | `azure` | `azure.container_apps` | `/subscriptions/{subscriptionId}/resourceGroups/{resourceGroup}/providers/Microsoft.App/containerApps/{appName}` |
|  Web Apps | `azure` | `azure.app_service` | `/subscriptions/{subscriptionId}/resourceGroups/{resourceGroup}/providers/Microsoft.Web/sites/{appName}` |
|  Azure Functions | `azure` | `azure.functions` | `/subscriptions/{subscriptionId}/resourceGroups/{resourceGroup}/providers/Microsoft.Web/sites/{functionAppName}` |

[101]: https://github.com/open-telemetry/opentelemetry-java-contrib/blob/main/azure-resources/README.md
[102]: https://github.com/open-telemetry/opentelemetry-dotnet-contrib/blob/main/src/OpenTelemetry.Resources.Azure/README.md
[103]: https://github.com/open-telemetry/opentelemetry-js-contrib/blob/main/packages/resource-detector-azure/README.md
[104]: https://github.com/open-telemetry/opentelemetry-python-contrib/blob/main/resource/opentelemetry-resource-detector-azure/README.rst

{{% /tab %}}
{{% tab "GCP" %}}

GCP リソース検出は、GCP Resource Detector SDK パッケージを使用すると自動的に機能します。手動設定なしでリソース属性を設定するには、アプリケーションの依存関係に追加します。

###  Cloud Run および Cloud Run Functions {#cloud-run-and-cloud-run-functions}

```shell
export OTEL_EXPORTER_OTLP_TRACES_PROTOCOL="http/protobuf"
export OTEL_EXPORTER_OTLP_TRACES_ENDPOINT="${YOUR_ENDPOINT}"
export OTEL_EXPORTER_OTLP_TRACES_HEADERS="dd-api-key=${DD_API_KEY},dd-otlp-source=serverless,compute_stats=true"
export OTEL_SERVICE_NAME="my-cloud-run-service"
```

GCP Resource Detector SDK は、`cloud.account.id`、`cloud.platform`、`cloud.provider`、`cloud.region`、`faas.id`、`faas.instance`、`faas.name`、`faas.version` を自動的に設定します。

###  GKE Autopilot {#gke-autopilot}

```shell
export OTEL_EXPORTER_OTLP_TRACES_PROTOCOL="http/protobuf"
export OTEL_EXPORTER_OTLP_TRACES_ENDPOINT="${YOUR_ENDPOINT}"
export OTEL_EXPORTER_OTLP_TRACES_HEADERS="dd-api-key=${DD_API_KEY},dd-otlp-source=serverless,compute_stats=true"
export OTEL_SERVICE_NAME="my-gke-service"
```

GCP Resource Detector SDK は、`cloud.account.id`、`cloud.platform`、`cloud.provider`、`cloud.region`、`host.id`、`k8s.cluster.name` を自動的に設定します。

###  リソース属性リファレンス {#resource-attributes-reference-1}

|  プラットフォーム |  GCP Resource Detector によって設定される属性 |
|---|---|
|  Cloud Run / Cloud Run Functions | `cloud.account.id`、`cloud.platform`、`cloud.provider`、`cloud.region`、`faas.id`、`faas.instance`、`faas.name`、`faas.version` |
|  GKE Autopilot | `cloud.account.id`、`cloud.platform`、`cloud.provider`、`cloud.region`、`host.id`、`k8s.cluster.name` |

{{% /tab %}}
{{< /tabs >}}

##  関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/otlp_ingest_in_the_agent/
[2]: /ja/tracing/metrics/
[3]: /ja/opentelemetry/setup/otlp_ingest/logs/
[4]: /ja/opentelemetry/setup/otlp_ingest/metrics/
[5]: /ja/opentelemetry/setup/otlp_ingest/managed_platforms/
[6]: /ja/opentelemetry/config/hostname_tagging/#direct-otlp-intake-without-a-collector
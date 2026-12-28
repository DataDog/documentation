---
code_lang: ecs_fargate
code_lang_weight: 6
further_reading:
- link: /opentelemetry/setup/ddot_collector/custom_components
  tag: ドキュメント
  text: Agent's Collector へのコンポーネントの追加
title: ECS Fargate での Agent's Collector のセットアップ
type: multi-code-lang
---
## 概要 {#overview}

Amazon ECS Fargate に Agent's Collector をデプロイします。Agent's Collector は、Datadog Agent と並行して別のプロセスとして実行される OpenTelemetry Collector です。ECS Fargate はホストベースのデプロイをサポートしていないため、Datadog Agent はアプリケーションと同じ ECS タスク内のサイドカーコンテナとして実行されます。

<div class="alert alert-info">
  <strong>追加の OpenTelemetry コンポーネントが必要ですか？</strong>デフォルトパッケージに含まれていないコンポーネントが必要な場合は、<a href="/opentelemetry/setup/ddot_collector/custom_components">Agent's Collector へのコンポーネントの追加</a>に従って、Datadog Agent の機能を拡張します。デフォルトで含まれるコンポーネントの一覧については、<a href="/opentelemetry/agent/#opentelemetry-collector-components">OpenTelemetry Collector コンポーネント</a>を参照します。
</div>

## 要件 {#requirements}

このガイドを完了するには、以下が必要です。

**Datadog アカウント**:
1. アカウントがない場合は、[Datadog アカウントを作成][1]します。
1. [Datadog API キー][2]を探すか、作成します。

**AWS**:
- Amazon ECS Fargate にアクセスできる AWS アカウント。
- ECS タスク定義とサービスを作成および管理する権限が設定された [AWS CLI][3]。

**ネットワーク**:{{% otel-network-requirements %}}

## OpenTelemetry Collector を使用した Datadog Agent のインストール {#install-the-datadog-agent-with-opentelemetry-collector}

<div class="alert alert-info">このインストールは、Datadog SDK + Agent's Collector と、アップストリームの OpenTelemetry SDK + Agent's Collector の両方の構成で必要です。このルートでは、Agent's Collector が OTLP メトリクスとログを受信して転送します。</div>

### ECS タスク定義の作成 {#create-an-ecs-task-definition}

ECS Fargate では、Datadog Agent とアプリケーションは同じ ECS タスク内のコンテナとして実行されます。両方のコンテナを含む ECS タスク定義を作成します。

<div class="alert alert-info">
  Datadog Agent イメージは、 <code>public.ecr.aws/datadog/agent:latest-full</code>でなければなりません。その <code>latest-full</code> イメージには Agent's Collector が含まれています。標準の <code>latest</code> イメージには含まれていません。
</div>

以下のタスク定義を出発点として使用します:

{{< code-block lang="json" filename="task-definition.json" collapsible="true" >}}
{
    "family": "<TASK_FAMILY>",
    "containerDefinitions": [
        {
            "name": "datadog-agent",
            "image": "public.ecr.aws/datadog/agent:latest-full",
            "essential": true,
            "cpu": 0,
            "environment": [
                {
                    "name": "ECS_FARGATE",
                    "value": "true"
                },
                {
                    "name": "DD_LOGS_ENABLED",
                    "value": "true"
                },
                {
                    "name": "DD_OTELCOLLECTOR_ENABLED",
                    "value": "true"
                },
                {
                    "name": "DD_OTELCOLLECTOR_INSTALLATION_METHOD",
                    "value": "ecs-fargate"
                },
                {
                    "name": "DD_SITE",
                    "value": "<DATADOG_SITE>"
                },
                {
                    "name": "DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL",
                    "value": "true"
                }
            ],
            "secrets": [
                {
                    "name": "DD_API_KEY",
                    "valueFrom": "<DD_API_KEY_SECRET_ARN>"
                }
            ],
            "logConfiguration": {
                "logDriver": "awslogs",
                "options": {
                    "awslogs-group": "/ecs/<TASK_FAMILY>",
                    "awslogs-create-group": "true",
                    "awslogs-region": "<AWS_REGION>",
                    "awslogs-stream-prefix": "ecs"
                }
            },
            "mountPoints": [],
            "portMappings": [],
            "volumesFrom": []
        },
        {
            "name": "<APP_CONTAINER_NAME>",
            "image": "<APP_IMAGE>",
            "essential": true,
            "cpu": 0,
            "environment": [
                {
                    "name": "OTEL_SERVICE_NAME",
                    "value": "<SERVICE_NAME>"
                },
                {
                    "name": "OTEL_RESOURCE_ATTRIBUTES",
                    "value": "service.version=<VERSION>,deployment.environment.name=<ENV>"
                }
            ],
            "logConfiguration": {
                "logDriver": "awslogs",
                "options": {
                    "awslogs-group": "/ecs/<TASK_FAMILY>",
                    "awslogs-create-group": "true",
                    "awslogs-region": "<AWS_REGION>",
                    "awslogs-stream-prefix": "ecs"
                }
            },
            "mountPoints": [],
            "portMappings": [],
            "volumesFrom": []
        }
    ],
    "executionRoleArn": "<EXECUTION_ROLE_ARN>",
    "networkMode": "awsvpc",
    "volumes": [],
    "requiresCompatibilities": [
        "FARGATE"
    ],
    "cpu": "256",
    "memory": "512"
}
{{< /code-block >}}

以下のプレースホルダーを置き換えます:
- `<TASK_FAMILY>`: ECS タスク定義ファミリーの名前。
- `<DD_API_KEY_SECRET_ARN>`: Datadog API キーを含む AWS Secrets Manager シークレットまたは SSM Parameter Store パラメータの ARN。タスク実行ロールには、シークレットを取得するための `secretsmanager:GetSecretValue` (Secrets Manager) または `ssm:GetParameters` (SSM) の権限が必要です。
- `<DATADOG_SITE>`: [Datadog サイト][4]。サイトは {{< region-param key="dd_site" code="true" >}}です。(右側で正しい {{< ui >}}DATADOG SITE{{< /ui >}} が選択されていることを確認してください。)
- `<AWS_REGION>`: ECS タスクが実行される AWS リージョン(例: `us-east-1`)。
- `<APP_CONTAINER_NAME>`: アプリケーションコンテナの名前。
- `<APP_IMAGE>`: アプリケーションコンテナイメージ。
- `<SERVICE_NAME>`: サービス名。
- `<VERSION>`: サービスのバージョン。
- `<ENV>`: デプロイ環境（例: `production`）。
- `<EXECUTION_ROLE_ARN>`: ECS タスク実行 IAM ロールの ARN。

### ECS リソース検出の設定 {#configure-ecs-resource-detection}

Agent's Collector の `infraattributes` プロセッサは、`aws.ecs.task.arn` リソース属性が存在する場合、テレメトリに ECS インフラストラクチャタグを付加します。この属性を提供するには、ECS リソース検出器を OpenTelemetry SDK に追加します。

ECS リソース検出器は、以下の属性を自動的に設定します:
- `aws.ecs.task.arn`
- `aws.ecs.launchtype` (`fargate`に設定)
- `cloud.provider`

使用する言語の OpenTelemetry SDK ドキュメントを参照して、ECS リソース検出器を追加します。例:
- **Go**: [go.opentelemetry.io/contrib/detectors/aws/ecs][5]
- **すべての言語**: OpenTelemetry Collector contrib リポジトリの [ECS リソース検出器ドキュメント][6]を参照します。

### カスタム Collector 設定の使用 {#use-a-custom-collector-configuration}

Agent's Collector のデフォルト設定は、標準的な OTLP インジェストをサポートしています。パイプラインをカスタマイズする場合(特定のメトリクスを削除するプロセッサを追加する場合など)は、独自の `otel-config.yaml` を用意します。

Agent's Collector は、常にコンテナ内の固定パスから設定を読み込みます: `/etc/datadog-agent/otel-config.yaml`。ECS Fargate はホストボリュームをサポートしていないため、このパスに設定を含むカスタムイメージをビルドします:

1. 必要なパイプラインを含む `otel-config.yaml` ファイルを作成します。
1. 設定を Datadog Agent イメージにコピーする `Dockerfile` を作成します:

   {{< code-block lang="dockerfile" filename="Dockerfile" collapsible="true" >}}
FROM public.ecr.aws/datadog/agent:latest-full
COPY otel-config.yaml /etc/datadog-agent/otel-config.yaml
{{< /code-block >}}

1. イメージをビルドし、Amazon ECR など、ECS タスクがアクセスできるコンテナレジストリにプッシュします:

   {{< code-block lang="bash" >}}
docker build -t <YOUR_REGISTRY>/datadog-agent-ddot:<TAG> .
docker push <YOUR_REGISTRY>/datadog-agent-ddot:<TAG>
{{< /code-block >}}

1. タスク定義で、`datadog-agent` コンテナの `image` フィールドを `public.ecr.aws/datadog/agent:latest-full` ではなくカスタムイメージに設定します。

Agent's Collector のバージョンとイメージの他の部分との互換性を保つため、Agent のバージョンをアップグレードするたびにこの手順を繰り返します。

<div class="alert alert-info">
  Datadog Agent のエントリーポイントは、常に Agent's Collector を以下で起動します <code>--config /etc/datadog-agent/otel-config.yaml</code>。OpenTelemetry Collector の <code>env:</code> 設定プロバイダーなどの環境変数を介した設定の受け渡しは、ECS Fargate ではサポートされていません。
</div>

デフォルトで含まれていない OpenTelemetry コンポーネントを追加するには、[Agent's Collector へのコンポーネントの追加][11]を参照します。

## テレメトリを Datadog に送信する {#send-your-telemetry-to-datadog}

Datadog にテレメトリデータを送信するには:

1. [アプリケーションをインスツルメントする](#instrument-the-application)
2. [アプリケーションを設定する](#configure-the-application)
3. [オブザーバビリティデータを関連付ける](#correlate-observability-data)
4. [アプリケーションを実行する](#run-the-application)

### アプリケーションをインスツルメントする {#instrument-the-application}

[OpenTelemetry API を使用して][7]アプリケーションをインスツルメントします。

{{% collapse-content title="OpenTelemetry API でインスツルメントされたアプリケーションの例" level="p" %}}
例として、あらかじめインスツルメントされている [Calendar サンプルアプリケーション][8]を使用できます。以下のコードは、OpenTelemetry のアノテーションと API を使用して [CalendarService.getDate()][9] メソッドをインスツルメントします:
   {{< code-block lang="java" filename="CalendarService.java" disable_copy="true" collapsible="false" >}}
@WithSpan(kind = SpanKind.CLIENT)
public String getDate() {
    Span span = Span.current();
    span.setAttribute("peer.service", "random-date-service");
    ...
}
{{< /code-block >}}
{{% /collapse-content %}}

### アプリケーションの設定 {#configure-the-application}

Agent's Collector は同じ ECS タスク内のサイドカーコンテナで実行されるため、アプリケーションは OTLP データを `localhost` に送信します。タスク定義内のアプリケーションコンテナに、以下の環境変数を追加します:

{{< code-block lang="json" filename="task-definition.json" disable_copy="true" collapsible="true" >}}
{
    "name": "OTEL_EXPORTER_OTLP_ENDPOINT",
    "value": "http://localhost:4317"
},
{
    "name": "OTEL_EXPORTER_OTLP_PROTOCOL",
    "value": "grpc"
}
{{< /code-block >}}

### オブザーバビリティデータの関連付け {#correlate-observability-data}

[統合サービスタグ付け][10]により、Datadog 内のオブザーバビリティデータが関連付けられるため、一貫したタグを使用してメトリクス、トレース、ログ間を移動できます。

上記のタスク定義内の `OTEL_SERVICE_NAME` および `OTEL_RESOURCE_ATTRIBUTES` 環境変数は、統合サービスタグ付けを構成します。

### アプリケーションの実行 {#run-the-application}

1. AWS にタスク定義を登録します:

   {{< code-block lang="bash" >}}
aws ecs register-task-definition --cli-input-json file://task-definition.json
{{< /code-block >}}

1. ECS クラスターがない場合は、作成します:

   {{< code-block lang="bash" >}}
aws ecs create-cluster --cluster-name <CLUSTER_NAME>
{{< /code-block >}}

1. タスクを実行するための ECS サービスを作成します:

   {{< code-block lang="bash" >}}
aws ecs create-service \
  --cluster <CLUSTER_NAME> \
  --service-name <SERVICE_NAME> \
  --task-definition <TASK_FAMILY> \
  --desired-count 1 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[<SUBNET_IDS>],securityGroups=[<SECURITY_GROUP_IDS>],assignPublicIp=ENABLED}"
{{< /code-block >}}

   `<CLUSTER_NAME>` を ECS クラスター名に、`<SERVICE_NAME>` を ECS サービス名に、`<SUBNET_IDS>` をサブネット ID (カンマ区切り)に、`<SECURITY_GROUP_IDS>` をセキュリティグループ ID に置き換えます。

   既存のサービスを新しいタスク定義リビジョンに更新する場合は、以下を実行します:

   {{< code-block lang="bash" >}}
aws ecs update-service \
  --cluster <CLUSTER_NAME> \
  --service <SERVICE_NAME> \
  --task-definition <TASK_FAMILY>
{{< /code-block >}}

タスクの開始後、メトリクス、トレース、ログに対して統合サービスタグ付けが完全に有効になります。

### デプロイの検証 {#validate-the-deployment}

1. ECS タスクが実行中で、両方のコンテナが `RUNNING` 状態であることを確認します:

   ```shell
   aws ecs describe-tasks \
     --cluster <CLUSTER_NAME> \
     --tasks <TASK_ID> \
     --query "tasks[0].containers[*].{name:name,status:lastStatus}" \
     --output table

Use Datadog to explore the observability data for your application.

### ログ{#logs}

ログを表示して、アプリケーションとシステムの動作を監視し、問題のトラブルシューティングを行います。

{{< img src="/opentelemetry/embedded_collector/logs.png" alt="[Log Explorer](ログエクスプローラー) からログを表示します。" style="width:100%;" >}}

### トレース{#traces}

トレースとスパンを表示し、同じトレースに関連付けられたインフラストラクチャメトリクスとともに、アプリケーションが処理したリクエストの状態とパフォーマンスを確認します。

{{< img src="/opentelemetry/embedded_collector/traces.png" alt="[Trace Explorer](トレースエクスプローラー) からトレースを表示します。" style="width:100%;" >}}

### ランタイムメトリクス {#runtime-metrics}

アプリケーションの JVM(Java 仮想マシン) ランタイムメトリクスを監視します。

{{< img src="/opentelemetry/embedded_collector/metrics.png" alt="[JVM Metrics](JVM メトリクス) ダッシュボードから JVM メトリクスを表示します。" style="width:100%;" >}}

### Collector の健全性メトリクス {#collector-health-metrics}

Agent の Collector からメトリクスを表示して、Collector の健全性を監視します。

{{< img src="/opentelemetry/embedded_collector/dashboard.png" alt="OTel(OpenTelemetry) ダッシュボードから Collector の健全性メトリクスを表示します。" style="width:100%;" >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://app.datadoghq.com/organization-settings/api-keys/
[3]: https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html
[4]: /ja/getting_started/site
[5]: https://pkg.go.dev/go.opentelemetry.io/contrib/detectors/aws/ecs#NewResourceDetector
[6]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourcedetectionprocessor/internal/aws/ecs/documentation.md
[7]: /ja/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
[8]: https://github.com/DataDog/opentelemetry-examples/tree/main/apps/rest-services/java/calendar
[9]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/java/calendar/src/main/java/com/otel/service/CalendarService.java#L27-L48
[10]: /ja/getting_started/tagging/unified_service_tagging
[11]: /ja/opentelemetry/setup/ddot_collector/custom_components
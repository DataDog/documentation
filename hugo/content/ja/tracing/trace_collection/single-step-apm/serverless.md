---
code_lang: serverless
code_lang_weight: 40
further_reading:
- link: /tracing/trace_collection/single-step-apm/compatibility/
  tag: ドキュメント
  text: シングルステップインスツルメンテーションの互換性
- link: /tracing/metrics/runtime_metrics/
  tag: ドキュメント
  text: ランタイムメトリクスの有効化
- link: /getting_started/tagging/unified_service_tagging/
  tag: ドキュメント
  text: 統合サービスタグ付け
title: サーバーレスでのシングルステップ APM(アプリケーションパフォーマンスモニタリング) インスツルメンテーション
type: multi-code-lang
---
## 概要 {#overview}

<div class="alert alert-info">サーバーレスプラットフォーム向けのシングルステップインスツルメンテーションはプレビュー版です。</div>

サポートされているサーバーレスプラットフォームでは、シングルステップインスツルメンテーション(SSI: Single Step Instrumentation)は Datadog CLI、Terraform、または AWS CDK を使用して Datadog Agent のサイドカーを追加し、Datadog SDK をインストールします。アプリケーションコードを変更したり、コンテナイメージを再ビルドしたりする必要はありません。

{{< skill-callout
    title="エージェントを使用した APM のセットアップ"
    text="Install the `dd-apm` skill in your AI coding agent for guided APM setup."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

## アプリケーションで APM を有効にする {#enable-apm-on-your-applications}

<div class="alert alert-info">続行する前に、<a href="/tracing/trace_collection/single-step-apm/compatibility/?tab=serverless">SSI 互換性ガイド</a>を確認して、環境に互換性があることを確認してください。</div>

セットアップ手順を確認するサーバーレスプラットフォームを選択します:

{{< tabs >}}
{{% tab "Amazon ECS Fargate" %}}

### Datadog CLI {#datadog-cli}

[Datadog API キー][101]を AWS Secrets Manager に保存し、[AWS CloudShell][106]または AWS 認証情報を持つローカルシェルから[Datadog CLI][102]を実行します:

```shell
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest ecs-fargate instrument \
  --task-definition <TASK_DEFINITION> \
  --region <AWS_REGION> \
  --api-key-secret-arn <SECRET_ARN> \
  --tracing inject \
  --language <LANGUAGE>
```

`DD_SITE` を次のように設定します {{< region-param key="dd_site" code="true" >}} (デフォルトは `datadoghq.com` です)。`--ecs-service <SERVICE_NAME>` と `--cluster <CLUSTER_NAME>` を渡して、新しいタスク定義リビジョンをサービスにデプロイします。`--language` を省略すると、多言語の自動検出が有効になります。

### Terraform {#terraform}

[Datadog ECS Fargate Terraform module][103](`v1.3.0` 以降)を `dd_apm` および `dd_apm_instrumentation` と共に使用します。`dd_site` を以下に設定します {{< region-param key="dd_site" code="true" >}}:

```hcl
module "ecs_fargate_task" {
  source  = "DataDog/ecs-datadog/aws//modules/ecs_fargate"
  version = "~> 1.3"

  dd_api_key = var.dd_api_key
  dd_site    = "<DATADOG_SITE>"
  dd_apm = {
    enabled = true
  }
  dd_apm_instrumentation = {
    language = "python" // java, js, dotnet, python, ruby, or php
  }

  family                = "<TASK_FAMILY>"
  container_definitions = jsonencode([/* ... */])
}
```

### AWS CDK {#aws-cdk}

[`datadog-cdk-constructs-v2`][104](`v5.3.0` 以降)を `apmInstrumentation` と共に使用します。`site` を以下に設定します {{< region-param key="dd_site" code="true" >}}:

```typescript
import { ContainerImage } from "aws-cdk-lib/aws-ecs";
import { DatadogECSFargate, TracerLanguage } from "datadog-cdk-constructs-v2";

const ecsDatadog = new DatadogECSFargate({
  apiKeySecret: secret,
  site: "<DATADOG_SITE>",
});

const taskDefinition = ecsDatadog.fargateTaskDefinition(
  this,
  "DatadogTask",
  { /* FargateTaskDefinitionProps */ },
  {
    apm: { isEnabled: true },
    apmInstrumentation: {
      language: TracerLanguage.NODEJS, // JAVA, NODEJS, DOTNET, PYTHON, RUBY, or PHP
    },
  },
);

taskDefinition.addContainer("app", {
  image: ContainerImage.fromRegistry("<CONTAINER_IMAGE>"),
});
```

完全なセットアップ、IAM 権限、ログ収集、および構成オプションについては、[AWS Fargate 上の Amazon ECS のドキュメント][105]を参照してください。

[101]: https://app.datadoghq.com/organization-settings/api-keys
[102]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-ecs-fargate
[103]: https://registry.terraform.io/modules/DataDog/ecs-datadog/aws/latest/submodules/ecs_fargate
[104]: https://github.com/DataDog/datadog-cdk-constructs/tree/main/src/ecs/fargate
[105]: /ja/integrations/ecs_fargate/
[106]: https://console.aws.amazon.com/cloudshell/home

{{% /tab %}}

{{% tab "Google Cloud Run" %}}

### Datadog CLI {#datadog-cli-1}

Cloud Run サービスをデプロイした後、[Google Cloud Shell][205]または GCP 認証情報を持つローカルシェルから[Datadog CLI][201]を実行します:

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest cloud-run instrument \
  -p <GCP_PROJECT> \
  -r <GCP_REGION> \
  -s <SERVICE_NAME> \
  --tracing inject \
  --language <LANGUAGE>
```

`DD_SITE` を次のように設定します {{< region-param key="dd_site" code="true" >}} (デフォルトは `datadoghq.com` です)。多言語の自動検出を有効にするには、`--language` を省略します。

### Terraform {#terraform-1}

[Datadog Cloud Run Terraform module][202](`v2.3.0` 以降)を `datadog_apm_instrumentation` と共に使用します。`datadog_site` を以下に設定します {{< region-param key="dd_site" code="true" >}}:

```hcl
module "cloud_run_service" {
  source  = "DataDog/cloud-run-datadog/google"
  version = "~> 2.3"

  name     = "<SERVICE_NAME>"
  location = "<GCP_REGION>"

  datadog_api_key = var.dd_api_key
  datadog_site    = "<DATADOG_SITE>"
  datadog_apm_instrumentation = {
    language = "python" // java, js, dotnet, python, ruby, or php
  }

  template = {
    containers = [{
      image = "<CONTAINER_IMAGE>"
      ports = {
        container_port = 8080 // Replace with your application's port
      }
    }]
  }
}
```

デフォルトでは、Cloud Run 上の SSI はトレーサーをメモリ内ボリュームにコピーするため、インスタンスごとのメモリオーバーヘッドとコールドスタートの遅延が発生します。代わりに 10 GiB のエフェメラルディスクボリュームを使用するには、CLI で `--tracer-volume-medium disk` を、または `datadog_apm_instrumentation` で `volume_medium = "DISK"` を設定します。エフェメラルディスクボリュームには、2nd gen の実行環境と `BETA` のリリースステージが必要です。

完全なセットアップ、前提条件、および言語ごとの詳細については、[Google Cloud Run sidecar instrumentation documentation][203]および[Cloud Run functions documentation][204]を参照してください。

[201]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-cloud-run
[202]: https://registry.terraform.io/modules/DataDog/cloud-run-datadog/google/latest
[203]: /ja/serverless/google_cloud_run/containers/sidecar/
[204]: /ja/serverless/google_cloud_run/functions/
[205]: https://shell.cloud.google.com/

{{% /tab %}}

{{% tab "Azure Container Apps" %}}

### Datadog CLI {#datadog-cli-2}

[Azure Cloud Shell][304]または Azure で認証されたローカルシェル(例えば `az login` の実行後)から[Datadog CLI][301]を実行します:

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest container-app instrument \
  --subscription-id <SUBSCRIPTION_ID> \
  --resource-group <RESOURCE_GROUP> \
  --name <CONTAINER_APP_NAME> \
  --tracing inject \
  --language <LANGUAGE>
```

`DD_SITE` を次のように設定します {{< region-param key="dd_site" code="true" >}} (デフォルトは `datadoghq.com` です)。多言語の自動検出を有効にするには、`--language` を省略します。

### Terraform {#terraform-2}

[Datadog Azure Container Apps Terraform module][302](`v1.3.0` 以降)を `datadog_apm_instrumentation` と共に使用します。`datadog_site` を以下に設定します {{< region-param key="dd_site" code="true" >}}:

```hcl
module "container_app" {
  source  = "DataDog/container-app-datadog/azurerm"
  version = "~> 1.3"

  name                         = "<CONTAINER_APP_NAME>"
  resource_group_name          = "<RESOURCE_GROUP>"
  container_app_environment_id = azurerm_container_app_environment.example.id
  revision_mode                = "Single"

  datadog_api_key = var.dd_api_key
  datadog_site    = "<DATADOG_SITE>"
  datadog_apm_instrumentation = {
    language = "python" // java, js, dotnet, python, ruby, or php
  }

  template = {
    container = [{
      name   = "main"
      image  = "<CONTAINER_IMAGE>"
      cpu    = 0.5
      memory = "1Gi"
    }]
  }
}
```

自動インスツルメンテーションにより、Container App がゼロまでスケールした場合のコールドスタートの遅延が増える可能性があります。完全なセットアップおよび Azure 統合の手順については、[Azure Container Apps documentation][303]を参照してください。

[301]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-container-app
[302]: https://registry.terraform.io/modules/DataDog/container-app-datadog/azurerm/latest
[303]: /ja/serverless/azure_container_apps/
[304]: https://portal.azure.com/#cloudshell/

{{% /tab %}}

{{% tab "Azure App Service (Linux Code)" %}}

Datadog CLI を使用して、Azure App Service で SSI をセットアップします。Terraform および Bicep はサポートされていません。

[Azure Cloud Shell][403]または Azure で認証されたローカルシェル(例えば `az login` の実行後)から[Datadog CLI][401]を実行します:

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest aas instrument \
  -s <SUBSCRIPTION_ID> \
  -g <RESOURCE_GROUP> \
  -n <APP_SERVICE_NAME> \
  --apm-enabled
```

`DD_SITE` を次のように設定します {{< region-param key="dd_site" code="true" >}} (デフォルトは `datadoghq.com` です)。CLI は Web App に設定されたランタイムスタック(`linuxFxVersion`)を検出し、アプリの SCM(Kudu)サイトを通じて対応する Datadog SDK をインストールします。インスツルメンテーションは、コードのデプロイ後も保持されます。

自動インスツルメンテーションにより、Azure App Service でのデプロイ時間が増加する可能性があります。セットアップの詳細、前提条件、手動インスツルメンテーションの手順については、[Azure App Service - Linux Code documentation][402]を参照してください。

[401]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-aas
[402]: /ja/serverless/azure_app_service/linux_code/
[403]: https://portal.azure.com/#cloudshell/

{{% /tab %}}
{{< /tabs >}}

### 単一言語および複数言語のインジェクション{#single-language-and-multi-language-injection}

コンテナプラットフォーム(Amazon ECS Fargate、Google Cloud Run、および Azure Container Apps)では、`datadog-tracer` コンテナがアプリケーションの起動前に SDK を共有ボリュームにコピーします:

- **単一言語インジェクション(推奨)**: Datadog CLI で `--language`、Terraform で `language`、または AWS CDK で `TracerLanguage` を使用して言語を指定します。単一言語インジェクションは、起動時のレイテンシとメモリオーバーヘッドを低減するために、1つの言語トレーサーイメージをコピーします。単一言語インジェクションでは、トレーサーのバージョン(`--tracer-version`、`tracer_version`、または `tracerVersion`)を固定したり、Alpine ベースのイメージ(`--tracer-libc`、`tracer_libc`、または `tracerLibc`)用に `musl` を選択したりすることもできます。
- **複数言語の自動検出(Datadog CLI のみ)**: `--tracing inject` を指定して `--language` を省略すると、起動時にランタイムを検出する複合トレーサーイメージがコピーされます。自動検出では、サービスごとに言語を指定する必要がなくなりますが、イメージサイズが大きくなり、メモリオーバーヘッドが増加し、コールドスタートが遅くなるという欠点があります。

サーバーレスプラットフォーム上の SSI では、Go はサポートされていません。代わりに、アプリケーションイメージに `dd-trace-go` をインストールします。

## インストールの確認{#verify-the-installation}

1. 更新されたタスク定義、リビジョン、または Web App がデプロイされ、実行されていることを確認します。
1. アプリケーションにトラフィックを送信します。
1. サービスとトレースが[APM Services page][1]に表示されることを確認します。

## Unified Service Tags の設定 {#configure-unified-service-tags}

Unified Service Tags(USTs)は、Datadog 全体でトレース、メトリクス、ログを関連付けます。お使いのインスツルメンテーションツール(Datadog CLI の `--service` または `--service-tag`、`--env`、`--version`、あるいは同等の Terraform および AWS CDK パラメータ)を使用して、`service`、`env`、および `version` を設定します。[Unified Service Tagging][2]を参照してください。

## SDK 依存の製品と機能の有効化 {#enable-sdk-dependent-products-and-features}

SSI が Datadog SDK をロードした後、アプリケーションコンテナまたは Web App で環境変数を設定して、追加の SDK 依存製品を有効にします。

{{< ssi-products >}}

## Single Step APM インスツルメンテーションの削除 {#remove-single-step-apm-instrumentation}

Single Step APM インスツルメンテーションと Datadog Agent サイドカーの両方を削除するには、次の操作を行います。
- **Datadog CLI**: 同じターゲット指定子を使用して、対応する `uninstrument` コマンド(`ecs-fargate uninstrument`、`cloud-run uninstrument`、`container-app uninstrument`、または `aas uninstrument`)を実行します。
- **Terraform または AWS CDK**: Datadog モジュールまたはコンストラクトを基盤となるクラウドリソースに置き換え、再デプロイします。

## 手動 SDK インスツルメンテーションに切り替える {#switch-to-manual-sdk-instrumentation}

[カスタムインスツルメンテーション][4]などの高度なセットアップの場合や、起動時のオーバーヘッドを削減する場合は、SDK の自動インジェクションをオフにし、[Datadog SDK を手動でインストール][5]します。Datadog Agent サイドカーはそのまま残り、アプリケーションからトレースを受信し続けます。SDK インジェクションをオフにするには、次の操作を行います。

| Platform | Datadog CLI | Terraform or AWS CDK |
| --- | --- | --- |
| **Amazon ECS Fargate** | `ecs-fargate instrument` を `--tracing inject` なしで (または `--tracing manual` を指定して) 再実行し、新しいリビジョンをデプロイします | `dd_apm_instrumentation` (Terraform) または `apmInstrumentation` (CDK) を削除し、再デプロイします |
| **Google Cloud Run** | `cloud-run instrument` を `--tracing manual` |  で再実行します `datadog_apm_instrumentation` を削除し、`terraform apply` | を実行します
| **Azure Container Apps** | `container-app instrument` を `--tracing manual` |  で再実行します `datadog_apm_instrumentation` を削除し、`terraform apply` | を実行します
| **Azure App Service (Linux Code)** | `aas instrument` を `--apm-enabled` |  なしで再実行します 該当なし |

## トラブルシューティング {#troubleshooting}

数分経ってもトレースが表示されない場合は、次の点を確認してください。
- コンテナプラットフォームでは、`datadog-tracer` と Datadog Agent サイドカーコンテナのログを調べ、コピーまたは起動時のエラーがないか確認します。
- Azure App Service (Linux Code) では、アプリの SCM (Kudu) サイトにアクセスできることを確認し、アプリケーションログを調べます。
- [SSI トラブルシューティングガイド][3]を確認します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/apm/services
[2]: /ja/getting_started/tagging/unified_service_tagging/
[3]: /ja/tracing/trace_collection/single-step-apm/troubleshooting/
[4]: /ja/tracing/trace_collection/custom_instrumentation/
[5]: /ja/tracing/trace_collection/dd_libraries/
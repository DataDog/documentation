---
further_reading:
- link: /serverless/configuration/
  tag: ドキュメント
  text: サーバーレスモニタリングの設定
- link: /integrations/amazon_lambda/
  tag: ドキュメント
  text: AWS Lambda インテグレーション
title: AWS Step Functions 向けサーバーレスモニタリングのインストール
---
### 要件 {#requirements}
* 完全なトレースを取得するには、Step Function の実行時間が 6 時間未満である必要があります。

### 仕組み {#how-it-works}
AWS Step Functions はフルマネージドサービスであり、Datadog Agent を Step Functions に直接インストールすることはできません。ただし、Datadog は CloudWatch のメトリクスとログを通じて Step Functions を監視できます。

Datadog は、[AWS Step Functions インテグレーション][9]を通じて CloudWatch から Step Functions のメトリクスを収集します。Datadog は、以下のいずれかの方法で CloudWatch から Step Functions のログを収集します。

- [Datadog Forwarder][6].手順については、このページの [セットアップ](#setup)セクションを参照します。
- Amazon Data Firehose。手順については、[AWS サービスログを Datadog Amazon Data Firehose 送信先に送信する][7]を参照します。

Datadog は、取り込んだログを使用して、Step Function の実行に関する[拡張メトリクス][8]とトレースを生成します。

{{< img src="serverless/step_functions/telemetry_ingestion.png" alt="Step Functions のテレメトリが Datadog に取り込まれ、使用される仕組みを説明する図" style="width:100%;" >}}

## セットアップ {#setup}

[AWS Step Functions インテグレーション][9]がインストールされていることを確認します。

次に、Step Functions のログを Datadog に送信するには、以下の手順に従います。
{{< tabs >}}
{{% tab "カスタム (Terraform)" %}}
1. Step Function のログレベルを「ALL」に設定します。AWS コンソールで、ステートマシンを開きます。{{< ui >}}Edit{{< /ui >}}をクリックし、[Logging](ログ記録) セクションを探します。そこで、{{< ui >}}Log level{{< /ui >}}を`ALL`に設定し、{{< ui >}}Include execution data{{< /ui >}}チェックボックスを有効にします。
   {{< img src="serverless/step_functions/aws_log.png" alt="AWS UI の [Logging] セクション。ログレベルは ALL に設定されています。" style="width:100%;" >}}

2. [Datadog Lambda Forwarder][6]がデプロイされており、v3.130.0 以降を使用していることを確認します。代替手段として、複数の AWS リージョンにまたがる Amazon CloudWatch ロググループをサブスクライブできる [Amazon Data Firehose][16] も使用できます。ただし、Step Functions のロググループ名は "/aws/vendedlogs/states/" で始まる必要があります。

3. CloudWatch ログを Datadog Lambda Forwarder に配信するようサブスクリプションを設定します。Step Functions のロググループ名が "/aws/vendedlogs/states/" で始まる場合は、[Serverless Framework または Datadog CLI を使用してサブスクリプションを構成][11]することもできます。
### 自動カスタムインストール
   1. [Datadog-AWS インテグレーション][1]が設定されていることを確認します。
   2. Datadog で [AWS インテグレーションタイル][2]を開き、{{< ui >}}Configuration{{< /ui >}}タブを表示します。
   3. 左側で、Step Function が実行されている AWS アカウントを選択します。{{< ui >}}Log Collection{{< /ui >}}タブを開きます。
   4. {{< ui >}}Log Autosubscription{{< /ui >}}セクションの {{< ui >}}Autosubscribe Forwarder Lambda Functions{{< /ui >}}の下に、前述の Datadog Lambda Forwarder の ARN を入力します。{{< ui >}}Add{{< /ui >}}をクリックします。
   5. {{< ui >}}Step Functions CloudWatch Logs{{< /ui >}}をオンに切り替えます。変更が反映されるまで 15 分かかります。

   **注**: ログの自動サブスクリプションを利用するには、Lambda Forwarder と Step Function が同じリージョンにある必要があります。

   
### 手動カスタムインストール
   1. AWS コンソールを開き、Datadog Lambda Forwarder に移動します。{{< ui >}}Function overview{{< /ui >}}セクションで、{{< ui >}}Add trigger{{< /ui >}}をクリックします。
   2. {{< ui >}}Add trigger{{< /ui >}}の下にある{{< ui >}}Trigger configuration{{< /ui >}}セクションで、{{< ui >}}Select a source{{< /ui >}}ドロップダウンを使用して`CloudWatch Logs`を選択します。
   3. {{< ui >}}Log group{{< /ui >}}の下で、ステートマシンのロググループを選択します。例: `/aws/vendedlogs/states/my-state-machine`。
   4. フィルター名を入力します。「empty filter」という名前を付け、{{< ui >}}Filter pattern{{< /ui >}}ボックスを空のままにすることもできます。



4. タグを設定します。AWS コンソールを開き、Step Functions ステートマシンに移動します。{{< ui >}}Tags{{< /ui >}}セクションを開き、`env:<ENV_NAME>`、`service:<SERVICE_NAME>`、および`version:<VERSION>`タグを追加します。`env`タグは Datadog でトレースを表示するために必須であり、デフォルト値は `dev`です。`service`タグのデフォルト値は、ステートマシンの名前です。`version`タグのデフォルト値は`1.0`です。

5. トレースを有効にします。[トレースの有効化](#enable-tracing)を参照してください。

[6]: /ja/logs/guide/forwarder
[11]: /ja/serverless/step_functions/merge-step-functions-lambda
[16]: /ja/logs/guide/send-aws-services-logs-with-the-datadog-kinesis-firehose-destination
[1]: /ja/getting_started/integrations/aws/
[2]: https://app.datadoghq.com/integrations/aws
{{% /tab %}}
{{% tab "Datadog CI" %}}
1. まだインストールしていない場合は、[Datadog CLI][1] v2.18.0 以降をインストールします。

   ```shell
   npm install -g @datadog/datadog-ci @datadog/datadog-ci-plugin-stepfunctions
   ```

1. [Datadog Lambda Forwarder][2]がデプロイされており、v3.130.0 以降を使用していることを確認します。代替手段として、複数の AWS リージョンにまたがる Amazon CloudWatch ロググループをサブスクライブできる [Amazon Data Firehose][3] も使用できます。Step Functions のロググループ名には、次の形式を使用します。
   ```
   /aws/vendedlogs/states/<STEP_FUNCTION_NAME>-Logs
   ```

   **必要に応じて**、このロググループ名に環境を追加できます: `/aws/vendedlogs/states/<STEP_FUNCTION_NAME>-Logs-<ENV>`

   Forwarder の ARN を控えます。

1. 実行: 

   ```shell
   datadog-ci stepfunctions instrument \
    --step-function <STEP_FUNCTION_ARN> \
    --forwarder <FORWARDER_ARN> \
    --env <ENVIRONMENT> \
    --propagate-upstream-trace \
    --merge-step-function-and-lambda-traces
   ```

   - `<STEP_FUNCTION_ARN>`を Step Function の ARN に置き換えます。計測する Step Function ごとに `--step-function`フラグを繰り返します。
   - `<FORWARDER_ARN>`を Datadog Lambda Forwarder の ARN に置き換えます。このステップで、Forwarder のログストリームサブスクリプションを設定します。
   - `<ENVIRONMENT>`を、Step Functions に適用する環境タグに置き換えます。

    For more information about the `datadog-ci stepfunctions` command, see the [Datadog CLI documentation][4].

**注**: `datadog-ci stepfunctions instrument`コマンドは自動的にトレースを有効にします。

[1]: /ja/serverless/libraries_integrations/cli/
[2]: /ja/logs/guide/forwarder
[3]: /ja/logs/guide/send-aws-services-logs-with-the-datadog-kinesis-firehose-destination
[4]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-stepfunctions#readme
{{% /tab %}}
{{% tab "Serverlessプラグイン" %}}

1. まだインストールしていない場合は、[Datadog Serverless Framework Plugin][1] v5.40.0 以降をインストールします: 

    ```shell
    serverless plugin install --name serverless-plugin-datadog
    ```

1. [Datadog Lambda Forwarder][2]がデプロイされており、v3.130.0 以降を使用していることを確認します。代替手段として、複数の AWS リージョンにまたがる Amazon CloudWatch ロググループをサブスクライブできる [Amazon Data Firehose][3] も使用できます。Step Functions のロググループ名には、次の形式を使用します: 
   ```
   /aws/vendedlogs/states/<STEP_FUNCTION_NAME>-Logs-<STAGE>
   ```

1. `serverless.yml`に以下を追加します: 

   ```yaml
   custom:
     datadog:
       site: <DATADOG_SITE>
       apiKeySecretArn: <DATADOG_API_KEY_SECRET_ARN>
       forwarderArn: <FORWARDER_ARN>
       enableStepFunctionsTracing: true
       propagateUpstreamTrace: true
       mergeStepFunctionAndLambdaTraces: true
   ```

    - Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (このドキュメントページの右側で、正しい DATADOG SITE が選択されていることを確認します)。
    - `<DATADOG_API_KEY_SECRET_ARN>`を、[Datadog API キー][4]が安全に保存されている AWS シークレットの ARN に置き換えます。キーはプレーンテキスト文字列として保存する必要があります(JSON blob ではありません)。`secretsmanager:GetSecretValue`権限が必要です。迅速なテストを行うには、代わりに `apiKey`を使用して、Datadog API キーをプレーンテキストで設定できます。
    - `<FORWARDER_ARN>`を、Datadog Lambda Forwarder の ARN に置き換えます。このステップで、Forwarder のログストリームサブスクリプションを設定します。

    For additional settings, see [Datadog Serverless Framework Plugin - Configuration parameters][5].

    **Note**: The `enableStepFunctionsTracing: true` line automatically enables tracing.

[1]: https://docs.datadoghq.com/ja/serverless/libraries_integrations/plugin/
[2]: /ja/logs/guide/forwarder
[3]: /ja/logs/guide/send-aws-services-logs-with-the-datadog-kinesis-firehose-destination
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: https://github.com/datadog/serverless-plugin-datadog?tab=readme-ov-file#configuration-parameters
{{% /tab %}}
{{% tab "AWS CDK" %}}
1. [Datadog Lambda Forwarder][1]がデプロイされており、v3.130.0 以降を使用していることを確認します。

1. ログ記録を自動的に設定し、Forwarder をロググループにサブスクライブする [Datadog's CDK Construct Library][3] をインストールします。

**例**

```python
from aws_cdk import (
    aws_stepfunctions as sfn,
    aws_stepfunctions_tasks as tasks,
)
from datadog_cdk_constructs_v2 import DatadogStepFunctions, DatadogLambda

state_machine = sfn.StateMachine(...)
datadog_sfn = DatadogStepFunctions(
    self,
    "DatadogSfn",
    env="<ENV>", # e.g. "dev"
    service="<SERVICE>", # e.g. "my-cdk-service"
    version="<VERSION>", # e.g. "1.0.0"
    forwarderArn="<FORWARDER_ARN>", # e.g. "arn:test:forwarder:sa-east-1:12345678:1"
    tags=<TAGS>, # optional, e.g. "custom-tag-1:tag-value-1,custom-tag-2:tag-value-2"
)
datadog_sfn.add_state_machines([child_state_machine, parent_state_machine])
```

サンプルスタックおよびその他のコード例については、[CDK Examples for Instrumenting AWS Step Functions][4]を参照します。

**注**: Datadog Step Functions CDK コンストラクトは、自動的にトレースを有効にします。

[1]: /ja/logs/guide/forwarder
[2]: /ja/logs/guide/send-aws-services-logs-with-the-datadog-kinesis-firehose-destination
[3]: https://github.com/DataDog/datadog-cdk-constructs
[4]: /ja/serverless/guide/step_functions_cdk
{{% /tab %}}
{{% tab "AWS SAM" %}}
1. [Datadog Lambda Forwarder][1]がデプロイされており、v3.130.0 以降を使用していることを確認します。

1. 以下を`template.yaml`に追加します。
   ```yaml
   Transform:
   - AWS::Serverless-2016-10-31
   - Name: DatadogServerless
      Parameters:
         stackName: !Ref "AWS::StackName"
         apiKey: "<DATADOG_API_KEY>"
         env: "<ENV>" # e.g. "dev"
         service: "<SERVICE>" # e.g. "my-sam-service"
         version: "<VERSION>" # e.g. "1.0.0"
         stepFunctionForwarderArn: "<FORWARDER_ARN>" # "arn:test:forwarder:sa-east-1:12345678:1"
         tags: "<TAGS>" # optional, e.g. "custom-tag-1:tag-value-1,custom-tag-2:tag-value-2"
   ```

For additional settings, [GitHub のドキュメントを参照します][2]。

[1]: /ja/logs/guide/forwarder
[2]: https://github.com/DataDog/datadog-cloudformation-macro/blob/main/serverless/README.md

{{% /tab %}}
{{< /tabs >}}

## トレースの有効化 {#enable-tracing}

トレースはデフォルトでオフになっています。Datadog CLI、Serverless Framework プラグイン、または AWS CDK コンストラクトを使用して Step Functions をセットアップした場合、トレースは既に有効になっています。それ以外の場合は、以下のいずれかの方法でトレースを有効にします。複数の場所でトレースを設定する場合は、[設定の優先順位](#configuration-precedence)を参照します。

{{< tabs >}}
{{% tab "Datadog UI" %}}
Datadog UI を使用して、組織内のすべての Step Functions のトレースのデフォルト設定を指定します。この方法は、Datadog Lambda Forwarder および Amazon Data Firehose で機能します。

1. Datadogで、[{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > {{< ui >}}Generate APM Traces{{< /ui >}}][1]に移動します。
2. {{< ui >}}AWS Step Functions{{< /ui >}}行で、{{< ui >}}Set Up{{< /ui >}}をクリックします。
   {{< img src="serverless/step_functions/generate_apm_traces.png" alt="[Logs Configuration](ログ設定) の [Generate APM Traces](APM トレースの生成) ページ。テーブルには、AWS Step Functions インテグレーション、[Set Up](設定) ボタン、100% のサンプリングレートが表示されています。" style="width:100%;" >}}
3. {{< ui >}}Step Functions{{< /ui >}}パネルで、{{< ui >}}Generate traces{{< /ui >}}をオンにします。
4. 必要に応じて、{{< ui >}}Trace sampling rate{{< /ui >}}スライダーを使用して、Datadog がトレースに変換する Step Functions ログの割合を設定します。デフォルトは 100% です。
   {{< img src="serverless/step_functions/generate_apm_traces_setup.png" alt="[Generate APM Traces] ページの [Step Functions] パネル。[Generate traces](トレースの生成) トグルがオンになり、[Trace sampling rate](トレースのサンプリングレート) スライダーが 100% に設定され、下部に [Cancel](キャンセル) ボタンと [Save](保存) ボタンが表示されます。" style="width:100%;" >}}
5. {{< ui >}}Save{{< /ui >}}をクリックします。

変更が反映されるまで数分かかる場合があります。

**注**: この設定を表示するには、`APM Traces from Logs Config Read`権限が必要です。これを変更するには、`APM Traces from Logs Config Write`権限が必要です。Datadog の Standard および Admin [ロール][2]には、デフォルトで両方の権限が付与されています。

[1]: https://app.datadoghq.com/logs/apm-traces#step_functions
[2]: /ja/account_management/rbac/
{{% /tab %}}
{{% tab "Step Functionタグ" %}}
各 Step Function に `DD_TRACE_ENABLED` タグを追加し、値を `true` に設定します。

このタグは、Datadog の設定よりも優先されます。組織でトレースが有効になっている場合に特定の Step Function のトレースをオフにするには、値を `false` に設定します。
{{% /tab %}}
{{% tab "Forwarder" %}}
Datadog Lambda Forwarder に接続されているすべての Step Function でトレースを有効にするには、次のいずれかのオプションを使用します。

- Forwarder の CloudFormation スタックを作成する際に、`DdStepFunctionsTraceEnabled` パラメータを `true` に設定します。
- Forwarder を作成した後、Forwarder の `DD_STEP_FUNCTIONS_TRACE_ENABLED` 環境変数を `true` に設定します。
{{% /tab %}}
{{< /tabs >}}

### 設定の優先順位{#configuration-precedence}

トレースの設定が競合する場合、Datadog は次の順序で適用します。

1. **Step Function タグと Forwarder 設定**: Step Function 上の `DD_TRACE_ENABLED` タグと `DD_TRACE_SAMPLE_RATE` タグ。Forwarder 設定(`DD_STEP_FUNCTIONS_TRACE_ENABLED` または `DdStepFunctionsTraceEnabled`)は、その Forwarder に接続されている各 Step Function 上の `DD_TRACE_ENABLED` タグと同じ効果を持ちます。
2. **Datadog 設定**: [{{< ui >}}Generate APM Traces{{< /ui >}}][17] ページの {{< ui >}}Generate traces{{< /ui >}} トグルと {{< ui >}}Trace sampling rate{{< /ui >}}。これらの設定は、タグや Forwarder 設定を持たない組織内のすべての Step Function に適用されます。

これらの場所のいずれでもトレースを設定しない場合、トレースはオフになります。{{< ui >}}Generate traces{{< /ui >}} をオンにすると、サンプリングレートはデフォルトで 100% になります。

例えば、Datadog で {{< ui >}}Generate traces{{< /ui >}} をオンにし、{{< ui >}}Trace sampling rate{{< /ui >}} を 50% に設定したとします。また、以下の Step Functions があるとします。

- `order-processing` は `DD_TRACE_ENABLED:false` タグを持っています。Datadog はその Step Function をトレースしません。
- `payment-processing`は `DD_TRACE_SAMPLE_RATE:1.0` タグを持っています。Datadog はその Step Function のすべての呼び出しをトレースします。
- `inventory-sync`はトレースタグを持っていません。Datadog は呼び出しの 50% をトレースします。

<div class="alert alert-info">トレースを有効にすると、拡張メトリクスが自動的に有効になります。したがって、トレースが有効になっている場合、Serverless Workload MonitoringとServerless APMの両方の料金が請求されます。<a href="https://www.datadoghq.com/pricing/?product=serverless-monitoring#products">料金</a>を参照します。</div>

{{% svl-tracing-env %}}

## インスツルメンテーションのその他のオプション{#additional-options-for-instrumentation}


### Step Functions と AWS Lambda のトレースのマージ{#merge-step-functions-with-aws-lambda-traces}

[Step Functions のトレースと Lambda のトレースをマージする][11]を参照します。[AWS Lambda 用の Serverless Monitoring も設定していること][10]を確認してください。

### トレースのサンプリング{#sample-traces}

トレースされた Step Function 呼び出しのサンプリングレートを管理するには、Step Function に `DD_TRACE_SAMPLE_RATE` タグを追加します。値を 0.00 (Step Function の呼び出しをトレースしない)から 1.00 (Step Function のすべての呼び出しをトレースする)までの範囲で設定します。

[{{< ui >}}Generate APM Traces{{< /ui >}}][17] ページですべての Step Function のサンプリングレートを設定することもできます。Step Function に `DD_TRACE_SAMPLE_RATE` タグがある場合、そのタグの値が Datadog の設定よりも優先されます。

ドロップされたトレースは Datadog に取り込まれません。

### 拡張メトリクスの有効化 (トレースなし) {#enable-enhanced-metrics-without-tracing}

Datadog は、収集された CloudWatch ログから [拡張メトリクス][8] を生成します。トレースを有効にすると、拡張メトリクスは自動的に有効になります。

トレースを有効にせずに拡張メトリクスを有効にするには、各 Step Function に `DD_ENHANCED_METRICS` タグを追加し、値を `true` に設定します。

<div class="alert alert-info">トレースを有効にせずに拡張メトリクスを有効にした場合、Serverless Workload Monitoring の料金のみが請求されます。トレースを有効にした場合 (拡張メトリクスが自動的に含まれます)、Serverless Workload Monitoring と Serverless APM の両方の料金が請求されます。<a href="https://www.datadoghq.com/pricing/?product=serverless-monitoring#products">料金</a>を参照します。</div>

## Datadog での Step Function のメトリクス、ログ、トレースの確認 {#see-your-step-function-metrics-logs-and-traces-in-datadog}

ステートマシンを呼び出した後、Datadog の [{{< ui >}}Serverless app{{< /ui >}}][2] に移動します。`service:<YOUR_STATE_MACHINE_NAME>` を検索して、そのステートマシンに関連するメトリクス、ログ、トレースを確認します。ステートマシンの `service` タグをカスタム値に設定した場合は、`service:<CUSTOM_VALUE>` を検索します。

{{< img src="serverless/step_functions/overview1.png" alt="AWS Step Functions のサイドパネル表示。" style="width:100%;" >}}

トレースが表示されない場合は、[トラブルシューティング][5]を参照します。

[2]: https://app.datadoghq.com/functions?search=&cloud=aws&entity_view=step_functions
[3]: /ja/serverless/installation/#installation-instructions
[5]: /ja/serverless/step_functions/troubleshooting
[6]: /ja/logs/guide/forwarder
[7]: /ja/logs/guide/send-aws-services-logs-with-the-datadog-kinesis-firehose-destination
[8]: /ja/serverless/step_functions/enhanced-metrics
[9]: /ja/integrations/amazon_step_functions
[10]: /ja/serverless/aws_lambda/installation
[11]: /ja/serverless/step_functions/merge-step-functions-lambda
[13]: /ja/logs/guide/forwarder/?tab=cloudformation#upgrade-to-a-new-version
[14]: /ja/getting_started/integrations/aws/
[15]: https://app.datadoghq.com/integrations/aws
[16]: /ja/logs/guide/send-aws-services-logs-with-the-datadog-kinesis-firehose-destination
[17]: https://app.datadoghq.com/logs/apm-traces#step_functions
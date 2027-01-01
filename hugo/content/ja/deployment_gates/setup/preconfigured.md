---
description: Datadog でゲートとルールを事前に作成し、デプロイ時にサービスと環境を指定して参照します。
further_reading:
- link: /deployment_gates/setup/inline
  tag: ドキュメント
  text: インライン Deployment Gates のセットアップ
- link: https://www.datadoghq.com/blog/deployment-gates/
  tag: ブログ
  text: Datadog Deployment Gates によるインシデントの検出と問題のあるデプロイの自動一時停止
- link: /api/latest/deployment-gates
  tag: API リファレンス
  text: Deployment Gates API リファレンス
title: 事前設定された Deployment Gates のセットアップ
---
**事前設定された** Deployment Gate では、ゲートとそのルールは Datadog に保存され、評価時にサービスと環境を指定して参照されます。事前設定されたゲートは、多くのデプロイ間でルールを共有する場合、Terraform で構成を管理する場合、または CI ユーザー以外のユーザーが Datadog UI でルールを編集できるようにする場合に適しています。

デプロイメント構成でルールを定義したいですか？[Inline Deployment Gates][5] を参照します。

## ゲートの作成 {#create-a-gate}

<div class="alert alert-info">Deployment Gates UI に加えて、<a href="https://docs.datadoghq.com/api/latest/deployment-gates">Deployment Gates API</a> または <a href="https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/deployment_gate">Datadog Terraform provider</a> を使用して、ゲートとルールをプログラムで管理できます。</div>

1. [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Deployment Gates{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}}][6] に移動します。
2. {{< ui >}}Create Gate{{< /ui >}} をクリックします。
3. 以下の設定を行います。
   - {{< ui >}}Service{{< /ui >}}: サービス名(例: `transaction-backend`)。
   - {{< ui >}}Environment{{< /ui >}}: 対象の環境(例: `dev`)。値を空のままにすると、すべての環境にゲートが適用されます。詳しくは [すべての環境に適用するゲート](#gates-for-all-environments) を参照します。
   - {{< ui >}}Identifier{{< /ui >}} (任意、デフォルト値は `default`): 同じサービスと環境の組み合わせで複数のゲートを使用する場合の一意の名前。これを使用して、次のことを行います。
     - 異なるデプロイ戦略への対応(例: `fast-deploy` と `default`)
     - デプロイフェーズの区別(例: `pre-deploy` と `post-deploy`)
     - カナリアステージの定義(例: `pre-deploy` と `canary-20pct`)
   - {{< ui >}}Evaluation Mode{{< /ui >}}: {{< ui >}}Dry Run{{< /ui >}} を有効にすると、デプロイに影響を与えずにゲートの動作をテストできます。ドライランゲートの評価は常に合格ステータスで応答しますが、アプリ内の結果には実際の評価が反映されます。これは、デプロイパイプラインに影響を与えずにゲート動作の初期評価を実行する場合に役立ちます。

### すべての環境に適用するゲート {#gates-for-all-environments}

1 つのゲートを構成して、サービスのすべての環境に適用できます。これは、環境ごとに個別のゲートを作成することなく、サービスのすべての環境に同じルールを適用したい場合に役立ちます。

サービスのすべての環境に適用されるゲートを作成するには、{{< ui >}}Environment{{< /ui >}}フィールドを空のままにします。[API][4] または [Terraform][9] を使用する場合は、`env` を `*` に設定します。

ゲートの評価をリクエストする際は、デプロイ先の環境を渡します。Datadog はその環境のゲートルールのみを実行し、[{{< ui >}}Evaluations{{< /ui >}}][7] ページにその環境を表示します。

同じサービスと識別子を持つ、すべての環境に適用するゲートと環境固有のゲートの両方を作成することはできません。1 つのサービスで両方を使用するには、それぞれに異なる識別子を付けます。

## ゲートへのルールの追加 {#add-rules-to-a-gate}

各ゲートには、評価するためのルールが1つ以上必要です。ゲートが成功するには、すべてのルールに合格する必要があります。各ルールについて、以下を指定します。

1. {{< ui >}}Name{{< /ui >}}: [Deployment Gates Evaluations][7] ページに表示される説明ラベル(例: `Check all P0 monitors`)。
2. {{< ui >}}Type{{< /ui >}}: {{< ui >}}Bits Deployment Analysis{{< /ui >}}、{{< ui >}}Monitor{{< /ui >}}、または {{< ui >}}Faulty Deployment Detection{{< /ui >}} を選択します。
3. 選択したルールタイプに基づく追加設定。利用可能な設定については、「[Rules](#rules)」セクションを参照してください。
4. {{< ui >}}Evaluation Mode{{< /ui >}}: ルールが{{< ui >}}Dry Run{{< /ui >}}として設定されている場合、そのルールの結果はゲート全体の結果を算出する際に考慮されません。

## ルール {#rules}

このセクションでは、各ルールタイプの設定を一覧にしています。各ルールタイプの評価方法については、[Deployment Gates の概要にあるルール][8]を参照します。完全なスキーマと利用可能なすべてのオプションについては、[Deployment Gates API リファレンス][4]を参照します。

{{< tabs >}}
{{% tab "Bits Deployment Analysis" %}}
<div class="alert alert-info">Bits Deployment Analysis はプレビュー版です。アクセスをリクエストするには、<a href="https://www.datadoghq.com/product-preview/bits-deployment-analysis/">プレビューページ</a>を参照してください。</div>

Bits Deployment Analysis ルールの評価方法については、[Bits Deployment Analysis のルール][1]を参照します。このルールを追加する前に、[Bits Deployment Analysis の前提条件][3]を確認します。

事前設定された Bits Deployment Analysis ルールの設定: 

- {{< ui >}}Duration{{< /ui >}}: 正常性シグナルを確認する前に新しいバージョンを監視する期間(秒単位、最大 7200 秒(2 時間))。詳細については、[サービストラフィックに基づく評価期間の設定][2]を参照します。

Bits Deployment Analysis ルールを含むゲートの評価リクエストには、`version` を含める必要があります。

API を使用して作成した、事前設定された Bits Deployment Analysis ルールの `options` オブジェクトの例: 

```json
"options": {
  "duration": 900
}
```

[1]: /ja/deployment_gates/#bits-deployment-analysis-rules
[2]: /ja/deployment_gates/#set-the-evaluation-period-based-on-service-traffic
[3]: /ja/deployment_gates/#prerequisites-for-bits-deployment-analysis
{{% /tab %}}
{{% tab "モニター" %}}
モニタールールの評価方法については、[モニタールール][1]を参照します。

事前設定されたモニタールールの設定: 

- {{< ui >}}Monitors matching query{{< /ui >}}: モニター検索クエリを入力します。構文と例については、[モニター検索クエリ][2]を参照してください。{{< ui >}}Specific monitors{{< /ui >}}とは併用できません。
- {{< ui >}}Specific monitors{{< /ui >}}: 個別のモニターを選択し、必要に応じて、各モニターで評価するグループを指定します。選択したグループのみが評価されるため、他のグループのアラートによってルールが失敗することはありません。グループを選択しない場合、そのモニターのすべてのグループが評価されます。{{< ui >}}Monitors matching query{{< /ui >}}とは併用できません。
- {{< ui >}}Duration{{< /ui >}}: 選択したモニターを評価する期間（秒単位）。期間の選択については、[サービストラフィックに基づく評価期間の設定][3]を参照します。

API を使用して作成した、特定のモニター ID を指定する事前設定されたモニタールールの `options` オブジェクトの例: 

```json
"options": {
  "monitor_ids": [
    {"id": "12345678", "groups": []},
    {"id": "87654321", "groups": ["service:api", "env:prod"]}
  ],
  "duration": 900
}
```

各 `monitor_ids` エントリでは: 

- `id` は、文字列で表したモニターの数値 ID です。
- 各 `groups` 値は、そのモニターのグループ名と完全に一致する必要があります。

[1]: /ja/deployment_gates/#monitor-rules
[2]: /ja/deployment_gates/#monitor-search-queries
[3]: /ja/deployment_gates/#set-the-evaluation-period-based-on-service-traffic
{{% /tab %}}
{{% tab "Watchdog Faulty Deployment Detection" %}}
Watchdog Faulty Deployment Detection (FDD) ルールの評価方法については、[Watchdog Faulty Deployment Detection のルール][1]を参照します。

事前設定された FDD ルールの設定: 

- {{< ui >}}Allowed Resources{{< /ui >}}: 分析に含める APM リソースのカンマ区切りリスト。{{< ui >}}Excluded Resources{{< /ui >}}とは併用できません。
- {{< ui >}}Excluded Resources{{< /ui >}}: 分析から除外する APM リソースのカンマ区切りリスト。{{< ui >}}Allowed Resources{{< /ui >}}とは併用できません。
- {{< ui >}}Duration{{< /ui >}}: 分析を実行する期間(秒単位)。期間の選択については、[サービストラフィックに基づく評価期間の設定][2]を参照します。

[1]: /ja/deployment_gates/#watchdog-faulty-deployment-detection-rules
[2]: /ja/deployment_gates/#set-the-evaluation-period-based-on-service-traffic
{{% /tab %}}
{{< /tabs >}}

## パイプラインからのゲートの評価 {#evaluate-a-gate-from-your-pipeline}

ゲートの設定後、デプロイ先のサービスと環境に対して評価をリクエストし、その結果に基づいてデプロイをブロックするか続行するかを決定します。

{{< tabs >}}
{{% tab "datadog-ci CLI" %}}
[datadog-ci][1] `deployment gate` コマンドは、1 つのコマンドで評価を実行します: 

```bash
datadog-ci deployment gate --service transaction-backend --env staging --identifier default
```

Deployment Gate に Bits Deployment Analysis または Watchdog Faulty Deployment Detection のルールが含まれている場合は、バージョン(例: `--version 1.0.1`)も指定します。

コマンド: 

- ゲート評価を開始するリクエストを送信し、評価が完了するまでブロックします。
- 評価を待機する時間のタイムアウトを設定できます。
- エラーに対する自動再試行機能が組み込まれています。
-  予期しない Datadog エラーが発生した際の動作をカスタマイズするために `--fail-on-error` を受け付けます。

`deployment gate` コマンドは、datadog-ci バージョン v3.17.0 以降で使用できます。

**必要な環境変数**: 

- `DD_API_KEY`: [API キー][2]。
- `DD_APP_KEY`: [アプリケーションキー][3]。
- `DD_BETA_COMMANDS_ENABLED=1`: `deployment gate` コマンドはベータ版のコマンドです。

設定オプションと使用例の詳細については、[`deployment gate` コマンドのドキュメント][4]を参照します。

[1]: https://github.com/DataDog/datadog-ci
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://app.datadoghq.com/organization-settings/application-keys
[4]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-deployment#gate

{{% /tab %}}
{{% tab "Argo Rollouts" %}}
[AnalysisTemplate][1] または [ClusterAnalysisTemplate][1] を作成して、Argo Rollouts Kubernetes リソースから Deployment Gates を呼び出します。このテンプレートは、[datadog-ci deployment gate コマンド][7]を実行して、Deployment Gates API とやり取りします。

以下のテンプレートを出発点として使用します: 

- `<YOUR_DD_SITE>` を[Datadog サイト名][2]に置き換えます(例: {{< region-param key="dd_site" code="true" >}}).
- [API キー][5]と[アプリケーションキー][6]を環境変数として定義します。この例では、`api-key` と `app-key` の 2 つのデータ値を持つ、`datadog` という [Kubernetes Secret][3] を使用します。`valueFrom` の代わりに `value` を使用して、値をプレーンテキストで渡すこともできます。

```yaml
apiVersion: argoproj.io/v1alpha1
kind: ClusterAnalysisTemplate
metadata:
  name: datadog-job-analysis
spec:
  args:
    - name: service
    - name: env
  metrics:
    - name: datadog-job
      provider:
        job:
          spec:
            ttlSecondsAfterFinished: 300
            backoffLimit: 0
            template:
              spec:
                restartPolicy: Never
                containers:
                  - name: datadog-check
                    image: datadog/ci:v3.17.0
                    env:
                      - name: DD_BETA_COMMANDS_ENABLED
                        value: "1"
                      - name: DD_SITE
                        value: "<YOUR_DD_SITE>"
                      - name: DD_API_KEY
                        valueFrom:
                          secretKeyRef:
                            name: datadog
                            key: api-key
                      - name: DD_APP_KEY
                        valueFrom:
                          secretKeyRef:
                            name: datadog
                            key: app-key
                    command: ["/bin/sh", "-c"]
                    args:
                      - datadog-ci deployment gate --service {{ args.service }} --env {{ args.env }} --identifier default
```

-  分析テンプレートは、Rollout リソースから引数(`service`、`env`、`version` など)を受け取ることができます。詳細については、[Argo Rollouts の公式ドキュメント][4]を参照します。
- `ttlSecondsAfterFinished`5 分後に終了したジョブを削除します。
- `backoffLimit`ゲートの評価が失敗した場合にジョブを再試行すべきではないため、0 に設定されています。

分析テンプレートを作成したら、Argo Rollouts 戦略から参照します: 

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: rollouts-demo
  labels:
    tags.datadoghq.com/service: transaction-backend
    tags.datadoghq.com/env: dev
spec:
  replicas: 5
  strategy:
    canary:
      steps:
        ...
        - analysis:
            templates:
              - templateName: datadog-job-analysis
                clusterScope: true # Only needed for cluster analysis
            args:
              - name: env
                valueFrom:
                  fieldRef:
                    fieldPath: metadata.labels['tags.datadoghq.com/env']
              - name: service
                valueFrom:
                  fieldRef:
                    fieldPath: metadata.labels['tags.datadoghq.com/service']
              - name: version # Required for Bits Deployment Analysis and Watchdog Faulty Deployment Detection rules
                valueFrom:
                  fieldRef:
                    fieldPath: metadata.labels['tags.datadoghq.com/version']
        - ...
```

[1]: https://argo-rollouts.readthedocs.io/en/stable/features/analysis/#analysis-progressive-delivery
[2]: /ja/getting_started/site/
[3]: https://kubernetes.io/docs/concepts/configuration/secret/
[4]: https://argo-rollouts.readthedocs.io/en/stable/features/analysis/#analysis-template-arguments
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: https://app.datadoghq.com/organization-settings/application-keys
[7]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-deployment#gate

{{% /tab %}}
{{% tab "GitHub Actions" %}}
[Datadog Deployment Gate GitHub Action][4] は、ワークフローの一部として評価を実行します。

既存のデプロイワークフローに `DataDog/deployment-gate-github-action` ステップを追加します: 

```yaml
name: Deploy with Datadog Deployment Gate
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Deploy Canary
        run: |
          echo "Deploying canary release for service:'my-service' in 'production'. Version 1.0.1"
          # Your deployment commands here

      - name: Evaluate Deployment Gate
        uses: DataDog/deployment-gate-github-action@v2.1.0
        env:
          DD_API_KEY: ${{ secrets.DD_API_KEY }}
          DD_APP_KEY: ${{ secrets.DD_APP_KEY }}
        with:
          service: my-service
          env: production
          identifier: default

      - name: Deploy
        run: |
          echo "Deployment Gate passed, proceeding with deployment"
          # Your deployment commands here
```

Deployment Gate に Bits Deployment Analysis または Watchdog Faulty Deployment Detection のルールが含まれている場合は、バージョン(例: `version: 1.0.1`)も指定します。

このアクション: 

- ゲート評価を開始するリクエストを送信し、評価が完了するまでブロックします。
- 評価を待機する時間のタイムアウトを設定できます。
- エラーに対する自動再試行機能が組み込まれています。
-  予期しない Datadog エラーが発生した際の動作をカスタマイズするために `fail-on-error` を受け付けます。

**必要な環境変数**: 

- `DD_API_KEY`: [API キー][2]。
- `DD_APP_KEY`: [アプリケーションキー][3]。

設定オプションの詳細と使用例については、[`DataDog/deployment-gate-github-action` リポジトリ][4]を参照します。

[1]: https://github.com/DataDog/datadog-ci
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://app.datadoghq.com/organization-settings/application-keys
[4]: https://github.com/DataDog/deployment-gate-github-action

{{% /tab %}}
{{% tab "汎用スクリプト" %}}

このスクリプトを出発点として使用します。インラインルールを使用せずに、事前設定されたゲートを評価します。

以下を置き換えます: 

- `<YOUR_DD_SITE>`: [Datadog サイト名][1](例: {{< region-param key="dd_site" code="true" >}})
- `<YOUR_API_KEY>`: [API キー][2]
- `<YOUR_APP_KEY>`: [アプリケーションキー][3]

```bash
#!/bin/sh

# Configuration
MAX_RETRIES=3
DELAY_SECONDS=5
POLL_INTERVAL_SECONDS=15
MAX_POLL_TIME_SECONDS=10800 # 3 hours
API_URL="https://api.<YOUR_DD_SITE>/api/v2/deployments/gates/evaluation"
API_KEY="<YOUR_API_KEY>"
APP_KEY="<YOUR_APP_KEY>"

PAYLOAD=$(cat <<EOF
{
  "data": {
    "type": "deployment_gates_evaluation_request",
    "attributes": {
      "service": "$1",
      "env": "$2",
      "version": "$3"
    }
  }
}
EOF
)

# Step 1: Request evaluation
echo "Requesting evaluation..."
current_attempt=0
while [ $current_attempt -lt $MAX_RETRIES ]; do
   current_attempt=$((current_attempt + 1))
   RESPONSE=$(curl -s -w "%{http_code}" -o response.txt -X POST "$API_URL" \
       -H "Content-Type: application/json" \
       -H "DD-API-KEY: $API_KEY" \
       -H "DD-APPLICATION-KEY: $APP_KEY" \
       -d "$PAYLOAD")

   HTTP_CODE=$(echo "$RESPONSE" | tail -c 4)
   RESPONSE_BODY=$(cat response.txt)

   if [ ${HTTP_CODE} -ge 500 ]  &&  [ ${HTTP_CODE} -le 599 ]; then
       echo "Attempt $current_attempt: 5xx Error ($HTTP_CODE). Retrying in $DELAY_SECONDS seconds..."
       sleep $DELAY_SECONDS
       continue
   elif [ ${HTTP_CODE} -ge 400 ] && [ ${HTTP_CODE} -le 499 ]; then
       echo "Client error ($HTTP_CODE): $RESPONSE_BODY"
       exit 1
   fi

   EVALUATION_ID=$(echo "$RESPONSE_BODY" | jq -r '.data.attributes.evaluation_id')
   if [ "$EVALUATION_ID" = "null" ] || [ -z "$EVALUATION_ID" ]; then
       echo "Failed to extract evaluation_id from response: $RESPONSE_BODY"
       exit 1
   fi

   echo "Evaluation started with ID: $EVALUATION_ID"
   break
done

if [ $current_attempt -eq $MAX_RETRIES ]; then
   echo "All retries exhausted for evaluation request, but treating 5xx errors as success."
   exit 0
fi

# Step 2: Poll for results
echo "Polling for results..."
start_time=$(date +%s)
poll_count=0

while true; do
  poll_count=$((poll_count + 1))
  current_time=$(date +%s)
  elapsed_time=$((current_time - start_time))

  if [ $elapsed_time -ge $MAX_POLL_TIME_SECONDS ]; then
      echo "Evaluation polling timeout after ${MAX_POLL_TIME_SECONDS} seconds"
      exit 1
  fi

  RESPONSE=$(curl -s -w "%{http_code}" -o response.txt -X GET "$API_URL/$EVALUATION_ID" \
      -H "DD-API-KEY: $API_KEY" \
      -H "DD-APPLICATION-KEY: $APP_KEY")

  HTTP_CODE=$(echo "$RESPONSE" | tail -c 4)
  RESPONSE_BODY=$(cat response.txt)

  if [ ${HTTP_CODE} -eq 404 ]; then
      echo "Evaluation not ready yet (404), retrying in $POLL_INTERVAL_SECONDS seconds... (attempt $poll_count, elapsed: ${elapsed_time}s)"
      sleep $POLL_INTERVAL_SECONDS
      continue
  elif [ ${HTTP_CODE} -ge 500 ]  &&  [ ${HTTP_CODE} -le 599 ]; then
      echo "Server error ($HTTP_CODE) while polling, retrying in $POLL_INTERVAL_SECONDS seconds... (attempt $poll_count, elapsed: ${elapsed_time}s)"
      sleep $POLL_INTERVAL_SECONDS
      continue
  elif [ ${HTTP_CODE} -ge 400 ] && [ ${HTTP_CODE} -le 499 ]; then
      echo "Client error ($HTTP_CODE) while polling: $RESPONSE_BODY"
      exit 1
  fi

  GATE_STATUS=$(echo "$RESPONSE_BODY" | jq -r '.data.attributes.gate_status')

  if [ "$GATE_STATUS" = "pass" ]; then
      echo "Gate evaluation PASSED"
      exit 0
  elif [ "$GATE_STATUS" = "fail" ]; then
      echo "Gate evaluation FAILED"
      exit 1
  else
      echo "Evaluation still in progress (status: $GATE_STATUS), retrying in $POLL_INTERVAL_SECONDS seconds... (attempt $poll_count, elapsed: ${elapsed_time}s)"
      sleep $POLL_INTERVAL_SECONDS
      continue
  fi
done
```

スクリプト: 

-  3 つの入力(`service`、`environment`、`version`)を受け取ります。ゲートに Bits Deployment Analysis または Watchdog Faulty Deployment Detection のルールがある場合は、`version` が必要です。必要に応じて、`identifier` と `primary_tag` を追加することもできます。
-  評価を開始するリクエストを送信し、`evaluation_id` を記録します。HTTP レスポンスコードの処理: 
  - 5xx: サーバーエラー。遅延を伴って再試行します。
  - 4xx: クライアントエラー。評価は失敗します。
  - 2xx: 評価が開始されます。
-  評価が完了するまで、`evaluation_id` を使用して評価ステータスエンドポイントをポーリングします: 
  - 5xx: サーバーエラー。遅延を伴う再試行を行います。
  - 404: 評価がまだ開始されていません。遅延を伴う再試行を行います。
  - 4xx (404 を除く): クライアントエラー。評価は失敗します。
  - 2xx: `gate_status` を確認し、完了していない場合は遅延を伴って再試行します。
-  評価が完了するか、最大ポーリング時間(デフォルトで 10800 秒 = 3 時間)に達するまで、15 秒ごとにポーリングします。
-  初期リクエスト(5xx レスポンス)に対するすべての再試行が尽きた場合、API 障害に対する耐性を持たせるため、スクリプトはこれを成功として扱います。

ユースケースに合わせてスクリプトを調整します。`curl`(リクエストの実行用)と `jq`(返された JSON の処理用)を使用します。これらのコマンドが利用できない場合は、スクリプトの冒頭で(例えば `apk add --no-cache curl jq` を使用して)インストールします。

[1]: /ja/getting_started/site/
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://app.datadoghq.com/organization-settings/application-keys

{{% /tab %}}
{{% tab "直接API呼び出し" %}}

Deployment Gate の評価は非同期で行われます。評価をトリガーするとバックグラウンドで開始され、API は進捗状況の追跡に使用できる評価 ID を返します: 

-  まず Deployment Gate の評価をリクエストします。これによりプロセスが開始され、評価 ID が返されます。
-  次に、評価 ID を使用して評価ステータスエンドポイントを定期的にポーリングし、評価が完了した時点で結果を取得します。10～20 秒ごとのポーリングが推奨されます。

以下を置き換えます: 

- `<YOUR_DD_SITE>`: [Datadog サイト名][1](例: {{< region-param key="dd_site" code="true" >}})
- `<YOUR_API_KEY>`: [API キー][2]
- `<YOUR_APP_KEY>`: [アプリケーションキー][3]

Datadog に既に存在するゲートの評価をリクエストします: 

```bash
curl -X POST "https://api.<YOUR_DD_SITE>/api/v2/deployments/gates/evaluation" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: <YOUR_API_KEY>" \
-H "DD-APPLICATION-KEY: <YOUR_APP_KEY>" \
-d @- << EOF
{
  "data": {
    "type": "deployment_gates_evaluation_request",
    "attributes": {
      "service": "transaction-backend",
      "env": "staging",
      "identifier": "my-custom-identifier",
      "version": "v123-456",
      "primary_tag": "region:us-central-1"
    }
  }
}
EOF
```

オプション属性: 

- `identifier`: オプション。デフォルトは `default` です。
- `version`: Bits Deployment Analysis および Watchdog Faulty Deployment Detection のルールには必須です。
- `primary_tag`: オプション。Watchdog Faulty Deployment Detection の分析対象を、選択したプライマリタグに絞り込みます。

**注**: 404 HTTP レスポンスは、ゲートが見つからなかったか、ゲートは見つかったもののルールが存在しないことを意味する場合があります。

ゲート評価が正常に開始された場合、202 HTTP ステータスコードが返されます: 

```json
{
   "data": {
       "id": "<random_response_uuid>",
        "type": "deployment_gates_evaluation_response",
        "attributes": {
            "evaluation_id": "e9d2f04f-4f4b-494b-86e5-52f03e10c8e9"
        }
    }
}
```

`data.attributes.evaluation_id` フィールドには、このゲート評価の一意の識別子が含まれています。

評価 ID を使用してステータスエンドポイントをポーリングし、ゲート評価のステータスを取得します: 

```bash
curl -X GET "https://api.<YOUR_DD_SITE>/api/v2/deployments/gates/evaluation/<evaluation_id>" \
-H "DD-API-KEY: <YOUR_API_KEY>" \
-H "DD-APPLICATION-KEY: <YOUR_APP_KEY>"
```

**注**: 評価をリクエストした直後にこのエンドポイントを呼び出すと、評価がまだ開始されていないため、404 HTTP レスポンスが返される場合があります。数秒後に再試行します。

200 HTTP レスポンスが返される場合、その形式は以下のとおりです: 

```json
{
   "data": {
       "id": "<random_response_uuid>",
       "type": "deployment_gates_evaluation_result_response",
       "attributes": {
           "dry_run": false,
           "evaluation_id": "e9d2f04f-4f4b-494b-86e5-52f03e10c8e9",
           "evaluation_url": "https://app.datadoghq.com/ci/deployment-gates/evaluations?index=cdgates&query=level%3Agate+%40evaluation_id%3Ae9d2f14f-4f4b-494b-86e5-52f03e10c8e9",
           "gate_id": "e140302e-0cba-40d2-978c-6780647f8f1c",
           "gate_status": "pass",
           "rules": [
               {
                   "name": "Check service monitors",
                   "status": "fail",
                   "reason": "One or more monitors in ALERT state: https://app.datadoghq.com/monitors/34330981",
                   "dry_run": true
               }
           ]
       }
   }
}
```

`data.attributes.gate_status` フィールドには、以下のいずれかの値で表される評価結果が含まれます: 

- `in_progress`: Deployment Gate の評価はまだ進行中です。ポーリングを続けます。
- `pass`: Deployment Gate の評価は合格しました。
- `fail`: Deployment Gate の評価は失敗しました。

**注**: `data.attributes.dry_run` フィールドが `true` の場合、`data.attributes.gate_status` フィールドは常に `pass` になります。

[1]: /ja/getting_started/site/
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://app.datadoghq.com/organization-settings/application-keys

{{% /tab %}}
{{< /tabs >}}

## 初めてオンボーディングを行う場合の推奨事項{#recommendation-for-first-time-onboarding}

Deployment Gates を継続的デリバリーのワークフローに統合する際は、評価フェーズを設けることで、デプロイメントに影響が及ぶ前に製品が期待どおりに動作することを確認できます。ドライラン評価モードと [{{< ui >}}Deployment Gates Evaluations{{< /ui >}}][7] ページを使用します: 

1. サービス用のゲートを作成し、{{< ui >}}Evaluation Mode{{< /ui >}} を {{< ui >}}Dry Run{{< /ui >}} に設定します。
2. デプロイメントプロセスにゲート評価を追加します。ゲートがドライランモードの間、API(アプリケーションプログラミングインターフェース) は常に `pass` を返し、デプロイメントはゲートの結果による影響を受けません。
3. 一定期間(例: 1-2 週間)が経過したら、{{< ui >}}Deployment Gates Evaluations{{< /ui >}} ページでゲートとルールの実行状況を確認します。UI(ユーザーインターフェース) には実際のステータスが表示されるため、ゲートが失敗していたはずのタイミングと、その理由を確認できます。
4. ゲートが期待どおりに動作することを確認できたら、ゲートを編集し、評価モードを {{< ui >}}Dry Run{{< /ui >}} から {{< ui >}}Active{{< /ui >}} に切り替えます。その後、API は実際のステータスを返すようになり、ゲートの結果に基づいてデプロイメントの昇格またはロールバックが開始されます。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/getting_started/site/
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://app.datadoghq.com/organization-settings/application-keys
[4]: /ja/api/latest/deployment-gates
[5]: /ja/deployment_gates/setup/inline
[6]: https://app.datadoghq.com/ci/deployment-gates/gates
[7]: https://app.datadoghq.com/ci/deployment-gates/evaluations
[8]: /ja/deployment_gates/#rules
[9]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/deployment_gate
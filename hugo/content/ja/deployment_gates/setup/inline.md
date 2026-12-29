---
aliases:
- /ja/deployment_gates/setup/jit
description: 評価リクエストでルールをインラインで送信してデプロイメントゲートを評価します。Datadog にゲートを事前に作成する必要はありません。
further_reading:
- link: /deployment_gates/setup/preconfigured
  tag: ドキュメント
  text: 事前設定されたデプロイメントゲートのセットアップ
- link: /api/latest/deployment-gates
  tag: API リファレンス
  text: デプロイメントゲート API リファレンス
title: インラインデプロイメントゲートのセットアップ
---
**インライン**デプロイメントゲートでは、ゲートとそのルールは評価リクエスト内で定義されます。Datadog にゲートを保存する必要がないため、インラインゲートはルール・アズ・コードやデプロイごとの柔軟性に適しています。

Datadog UI、API、または Terraform で管理される永続的なゲートをお探しですか？[事前設定されたデプロイメントゲート][5] を参照します。

## 構成{#configuration}

例 `configuration`: 

```json
{
  "configuration": {
    "dry_run": false,
    "rules": [
      {
        "type": "monitor",
        "name": "Service monitors",
        "options": {
          "query": "service:transaction-backend env:production",
          "duration": 300
        }
      }
    ]
  }
}
```

トップレベルのフィールド: 

- `rules` (必須): 1 つ以上のルールエントリ。ゲートが合格するには、すべてのルールに合格する必要があります。
- `dry_run`(任意): `true` の場合、実際の結果は UI に記録されますが、API では常に `pass` が返されます。オンボーディングに役立ちます。[初回オンボーディングの推奨事項](#recommendation-for-first-time-onboarding)を参照してください。

各ルールには以下のフィールドがあります：

- `type` (必須): ルールタイプ。`monitor` または `faulty_deployment_detection`。各タイプのオプションについては、[ルール](#rules)セクションを参照してください。
- `name`(必須): [Deployment Gates Evaluations](デプロイメントゲートの評価) ページに表示される、人が読んで理解できるラベル。
- `options`(必須): ルール固有の設定。[ルール](#rules)セクションを参照してください。
- `dry_run`(任意): ルールごとのドライラン設定の上書き。ゲートレベルの `dry_run` をオーバーライドします。

## ルール{#rules}

このセクションでは、各ルールタイプのオプションを一覧表示します。各ルールタイプの評価方法については、[デプロイメントゲートの概要におけるルール][7]を参照してください。完全なスキーマおよび利用可能なすべてのオプションについては、[デプロイメントゲート API リファレンス][4]を参照してください。

{{< tabs >}}
{{% tab "モニター" %}}
モニタールールの評価方法については、[モニタールール][1]を参照してください。

インラインモニタールールのオプション: 

- `query`: モニター検索クエリ。構文と例については、[モニター検索クエリ][2]を参照してください。`monitor_ids`とは併用できません。
- `monitor_ids`: 特定のモニターのリスト。各項目には、モニターの `id` (モニターの数値 ID を文字列で表したもの) と、正確なグループ名を含む `groups` 配列が含まれます。リストされたグループのみが評価されるため、他のグループのアラートによってルールが不合格になることはありません。そのモニターのすべてのグループを評価するには、空の `groups` 配列を渡します。`query`とは併用できません。
- `duration`: 選択したモニターを評価する期間 (秒単位)。期間の選択に関するガイダンスについては、[サービストラフィックに基づいて評価期間を設定する][3]を参照してください。

[モニタークエリ][2] を使用したインラインモニタールールの例: 

```json
{
  "type": "monitor",
  "name": "Service monitors",
  "options": {
    "query": "service:transaction-backend env:production",
    "duration": 300
  }
}
```

特定のモニター ID を使用したインラインモニタールールの例: 

```json
{
  "type": "monitor",
  "name": "Specific monitors",
  "options": {
    "monitor_ids": [
      {"id": "12345678", "groups": []},
      {"id": "87654321", "groups": ["service:api"]}
    ],
    "duration": 300
  }
}
```

[1]: /ja/deployment_gates/#monitor-rules
[2]: /ja/deployment_gates/#monitor-search-queries
[3]: /ja/deployment_gates/#set-the-evaluation-period-based-on-service-traffic
{{% /tab %}}
{{% tab "Watchdog Faulty Deployment Detection" %}}
Watchdog Faulty Deployment Detection (FDD) ルールの評価方法については、[Watchdog Faulty Deployment Detection のルール][1] を参照します。

インライン FDD ルールのオプション: 

- `allowed_resources`: 分析に含める APM リソースのリスト。`excluded_resources`とは併用できません。
- `excluded_resources`: 分析から除外する APM リソースのリスト。`allowed_resources`とは併用できません。
- `duration`: 分析を実行する期間 (秒単位)。期間の選択に関するガイダンスについては、[サービストラフィックに基づいて評価期間を設定する][2]を参照してください。

除外するリソースを指定したインライン FDD ルールの例: 

```json
{
  "type": "faulty_deployment_detection",
  "name": "Watchdog Faulty Deployment Detection",
  "options": {
    "duration": 900,
    "excluded_resources": ["GET /healthcheck"]
  }
}
```

[1]: /ja/deployment_gates/#watchdog-faulty-deployment-detection-rules
[2]: /ja/deployment_gates/#set-the-evaluation-period-based-on-service-traffic
{{% /tab %}}
{{< /tabs >}}

## パイプラインからゲートを評価する {#evaluate-a-gate-from-your-pipeline}

デプロイパイプラインからのゲート評価は、いくつかの方法でリクエストできます。`datadog-ci` CLI、Argo Rollouts 統合、GitHub Action は、キャメルケースのキー (`dryRun`) を使用する JSON 設定ファイルを介してインラインルールを受け付けます。直接の API 呼び出しと汎用スクリプトは、API スキーマに従ってスネークケースのキー (`dry_run`) を使用し、リクエストペイロードで同じ設定を送信します。

{{< tabs >}}
{{% tab "datadog-ci CLI" %}}
[datadog-ci][1] `deployment gate` コマンドは、1 回のコマンド実行で評価を実行します。`--config` フラグを使用して JSON 設定ファイルを渡します: 

```bash
datadog-ci deployment gate --service transaction-backend --env production --version 1.2.3 --config ./gate-config.json
```

例 `gate-config.json`: 

```json
{
  "dryRun": false,
  "rules": [
    {
      "type": "monitor",
      "name": "Service monitors",
      "options": {
        "query": "service:transaction-backend env:production",
        "duration": 300
      }
    },
    {
      "type": "faulty_deployment_detection",
      "name": "Watchdog Faulty Deployment Detection",
      "options": {
        "duration": 900,
        "excluded_resources": ["GET /healthcheck"]
      }
    }
  ]
}
```

コマンド: 

- ゲート評価を開始するためのリクエストを送信し、評価が完了するまでブロックします。
- 評価を待機する時間のタイムアウトを設定できます。
- エラーに対する組み込みの自動再試行機能を備えています。
-  予期しない Datadog エラーが発生した際の動作をカスタマイズするために `--fail-on-error` を受け付けます。

`deployment gate` コマンドは、datadog-ci バージョン v3.17.0 以降で使用できます。`--config` フラグにはバージョン v5.19.0 以降が必要です。

**必要な環境変数**:

- `DD_API_KEY`: [API キー][2]。
- `DD_APP_KEY`: [アプリケーションキー][3]。
- `DD_BETA_COMMANDS_ENABLED=1`: `deployment gate` コマンドはプレビューコマンドです。

設定オプションの全容と使用例については、[`deployment gate` コマンドのドキュメント][4] を参照します。

[1]: https://github.com/DataDog/datadog-ci
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://app.datadoghq.com/organization-settings/application-keys
[4]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-deployment#gate

{{% /tab %}}
{{% tab "Argo Rollouts" %}}
[AnalysisTemplate][1] または [ClusterAnalysisTemplate][1] を作成して、Argo Rollouts Kubernetes リソースから Deployment Gates を呼び出します。このテンプレートは、[datadog-ci deployment gate コマンド][7] を実行して Deployment Gates API とやり取りします。

以下のテンプレートを出発点として使用します: 

- `<YOUR_DD_SITE>` を [Datadog サイト名][2] に置き換えます (例、{{< region-param key="dd_site" code="true" >}}).
- [API キー][5] と [アプリケーションキー][6] を環境変数として定義します。この例では、`datadog` という [Kubernetes Secret][3] を使用し、`api-key` と `app-key` の 2 つのデータ値を含めています。`valueFrom`の代わりに`value`を使用して、値をプレーンテキストで渡すこともできます。
- `--config` フラグをサポートする datadog-ci イメージバージョン (v5.19.0 以降) を使用します。

ゲート設定を ConfigMap に保存し、ジョブにマウントして、`--config` を CLI に渡します: 

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: gate-config
data:
  gate-config.json: |
    {
      "dryRun": false,
      "rules": [
        {
          "type": "monitor",
          "name": "Service monitors",
          "options": {
            "query": "service:transaction-backend env:production",
            "duration": 300
          }
        },
        {
          "type": "faulty_deployment_detection",
          "name": "Watchdog Faulty Deployment Detection",
          "options": {
            "duration": 900,
            "excluded_resources": ["GET /healthcheck"]
          }
        }
      ]
    }
---
apiVersion: argoproj.io/v1alpha1
kind: ClusterAnalysisTemplate
metadata:
  name: datadog-job-analysis
spec:
  args:
    - name: service
    - name: env
    - name: version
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
                    image: datadog/ci:latest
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
                      - datadog-ci deployment gate --service {{ args.service }} --env {{ args.env }} --version {{ args.version }} --config /etc/datadog/gate-config.json
                    volumeMounts:
                      - name: gate-config
                        mountPath: /etc/datadog
                volumes:
                  - name: gate-config
                    configMap:
                      name: gate-config
```

- 分析テンプレートは、Rollout リソース (`service`、`env`、`version`) から引数を受け取ることができます。詳細については、[Argo Rollouts 公式ドキュメント][4] を参照します。
- `ttlSecondsAfterFinished`終了したジョブを 5 分後に削除します。
- `backoffLimit`ゲート評価が失敗した場合にジョブを再試行すべきではないため、0 に設定されています。

分析テンプレートを作成したら、Argo Rollouts 戦略からそれを参照します: 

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
              - name: version # Required for Watchdog Faulty Deployment Detection rules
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
[Datadog Deployment Gate GitHub Action][4] は、ワークフローの一部として評価を実行します。ゲート設定ファイルをリポジトリにコミットし、そのパスを `config` 入力で渡します。`config` 入力には、バージョン v2.1.0 以降が必要です: 

```yaml
name: Deploy with Datadog Deployment Gate
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v5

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
          version: 1.0.1
          config: .github/gate-config.json

      - name: Deploy
        run: |
          echo "Deployment Gate passed, proceeding with deployment"
          # Your deployment commands here
```

例 `.github/gate-config.json`: 

```json
{
  "dryRun": false,
  "rules": [
    {
      "type": "monitor",
      "name": "Service monitors",
      "options": {
        "query": "service:my-service env:production",
        "duration": 300
      }
    },
    {
      "type": "faulty_deployment_detection",
      "name": "Watchdog Faulty Deployment Detection",
      "options": {
        "duration": 900,
        "excluded_resources": ["GET /healthcheck"]
      }
    }
  ]
}
```

アクション: 

- ゲート評価を開始するためのリクエストを送信し、評価が完了するまでブロックします。
- 評価の待機時間に設定可能なタイムアウトを設けます。
- エラーに対する組み込みの自動再試行機能を備えています。
-  予期しない Datadog エラーが発生した際の動作をカスタマイズするために `fail-on-error` を受け付けます。

**必要な環境変数**:

- `DD_API_KEY`: [API キー][2]。
- `DD_APP_KEY`: [アプリケーションキー][3]。

すべての設定オプションと使用例については、[`DataDog/deployment-gate-github-action` リポジトリ][4]を参照します。

[1]: https://github.com/DataDog/datadog-ci
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://app.datadoghq.com/organization-settings/application-keys
[4]: https://github.com/DataDog/deployment-gate-github-action

{{% /tab %}}
{{% tab "汎用スクリプト" %}}

このスクリプトを出発点として使用します。インラインルールを使用してゲートを評価します。

以下を置き換えます:

- `<YOUR_DD_SITE>`: ご利用の [Datadog サイト名][1](例:{{< region-param key="dd_site" code="true" >}})
- `<YOUR_API_KEY>`: ご利用の [API キー][2]
- `<YOUR_APP_KEY>`: ご利用の [アプリケーションキー][3]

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
      "version": "$3",
      "configuration": {
        "dry_run": false,
        "rules": [
          {
            "type": "monitor",
            "name": "Service monitors",
            "options": {
              "query": "service:$1 env:$2",
              "duration": 300
            }
          },
          {
            "type": "faulty_deployment_detection",
            "name": "Watchdog Faulty Deployment Detection",
            "options": {
              "duration": 900,
              "excluded_resources": ["GET /healthcheck"]
            }
          }
        ]
      }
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

- `service`、`environment`、`version` の 3 つの入力を受け取ります。`version` は、1 つ以上の Watchdog Faulty Deployment Detection ルールが評価される場合に必要です。
- 評価を開始するリクエストを送信し、`evaluation_id` を記録します。HTTP レスポンスコードを処理します:
  - 5xx: サーバーエラーです。時間をおいて再試行します。
  - 4xx: クライアントエラーです。評価は失敗します。
  - 2xx: 評価が開始されました。
- 評価が完了するまで、`evaluation_id` を使用して評価ステータスエンドポイントをポーリングします:
  - 5xx: サーバーエラーです。時間をおいて再試行します。
  - 404: 評価がまだ開始されていません。時間をおいて再試行します。
  - 4xx (404 を除く): クライアントエラーです。評価は失敗します。
  - 2xx: `gate_status` を確認し、完了していない場合は時間をおいて再試行します。
- 評価が完了するか、最大ポーリング時間(デフォルトでは 10800 秒 = 3 時間)に達するまで、15 秒ごとにポーリングします。
- 初期リクエストの再試行をすべて使い果たした場合(5xx レスポンス)、API 障害に対する耐性を高めるため、スクリプトはこれを成功として扱います。

スクリプトをユースケースに合わせて調整します。`curl`(リクエストの実行に使用)と `jq`(返された JSON の処理に使用)を使用します。これらのコマンドが利用できない場合は、スクリプトの冒頭でインストールします(例: `apk add --no-cache curl jq` を使用)。

[1]: /ja/getting_started/site/
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://app.datadoghq.com/organization-settings/application-keys

{{% /tab %}}
{{% tab "API の直接呼び出し" %}}

Deployment Gate の評価は非同期です。評価をトリガーすると、バックグラウンドで評価が開始され、API は進捗状況の追跡に使用できる評価 ID を返します:

- まず、Deployment Gate の評価を要求してプロセスを開始し、評価 ID を取得します。
- 次に、評価 ID を使用して評価ステータスエンドポイントを定期的にポーリングし、評価が完了した時点で結果を取得します。10～20 秒ごとのポーリングを推奨します。

以下を置き換えます:

- `<YOUR_DD_SITE>`: ご利用の [Datadog サイト名][1](例:{{< region-param key="dd_site" code="true" >}})
- `<YOUR_API_KEY>`: ご利用の [API キー][2]
- `<YOUR_APP_KEY>`: ご利用の [アプリケーションキー][3]

インラインルール(API 境界では snake_case)を指定して `configuration` を渡します:

```bash
curl -X POST "https://api.<YOUR_DD_SITE>/api/v2/deployments/gates/evaluation" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: <YOUR_API_KEY>" \
-H "DD-APPLICATION-KEY: <YOUR_APP_KEY>" \
-d @- << 'EOF'
{
  "data": {
    "type": "deployment_gates_evaluation_request",
    "attributes": {
      "service": "transaction-backend",
      "env": "production",
      "version": "1.2.3",
      "configuration": {
        "dry_run": false,
        "rules": [
          {
            "type": "monitor",
            "name": "Service monitors",
            "options": {
              "query": "service:transaction-backend env:production",
              "duration": 300
            }
          },
          {
            "type": "faulty_deployment_detection",
            "name": "Watchdog Faulty Deployment Detection",
            "options": {
              "duration": 900,
              "excluded_resources": ["GET /healthcheck"]
            }
          }
        ]
      }
    }
  }
}
EOF
```

ゲート評価が正常に開始された場合、HTTP ステータスコード 202 が返されます:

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

`data.attributes.evaluation_id` フィールドには、このゲート評価の一意の識別子が含まれます。

評価 ID を使用してステータスエンドポイントをポーリングし、ゲート評価のステータスを取得します:

```bash
curl -X GET "https://api.<YOUR_DD_SITE>/api/v2/deployments/gates/evaluation/<evaluation_id>" \
-H "DD-API-KEY: <YOUR_API_KEY>" \
-H "DD-APPLICATION-KEY: <YOUR_APP_KEY>"
```

**注**: 評価を要求した直後にこのエンドポイントを呼び出すと、評価がまだ開始されていないため、HTTP 404 レスポンスが返される場合があります。数秒後に再試行します。

HTTP 200 レスポンスが返された場合、その形式は次のとおりです:

```json
{
   "data": {
       "id": "<random_response_uuid>",
       "type": "deployment_gates_evaluation_result_response",
       "attributes": {
           "dry_run": false,
           "evaluation_id": "e9d2f04f-4f4b-494b-86e5-52f03e10c8e9",
           "evaluation_url": "https://app.datadoghq.com/ci/deployment-gates/evaluations?index=cdgates&query=level%3Agate+%40evaluation_id%3Ae9d2f04f-4f4b-494b-86e5-52f03e10c8e9",
           "gate_id": "e140302e-0cba-40d2-978c-6780647f8f1c",
           "gate_status": "pass",
           "rules": [
               {
                   "name": "Service monitors",
                   "status": "fail",
                   "reason": "One or more monitors in ALERT state: https://app.datadoghq.com/monitors/34330981",
                   "dry_run": false
               }
           ]
       }
   }
}
```

`data.attributes.gate_status` フィールドには評価結果が含まれ、次のいずれかの値を取ります:

- `in_progress`: Deployment Gate の評価はまだ進行中です。ポーリングを続けます。
- `pass`: Deployment Gate の評価は成功しました。
- `fail`: Deployment Gate の評価は失敗しました。

**注**: `data.attributes.dry_run` フィールドが `true` の場合、`data.attributes.gate_status` フィールドは常に `pass` になります。

[1]: /ja/getting_started/site/
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://app.datadoghq.com/organization-settings/application-keys

{{% /tab %}}
{{< /tabs >}}

## 初めて Deployment Gates を導入する際の推奨事項{#recommendation-for-first-time-onboarding}

Deployment Gates を継続的デリバリーのワークフローに統合する際、評価フェーズを設けると、デプロイに影響を与える前に製品が期待どおりに動作しているか確認できます。ドライランモードと [{{< ui >}}Deployment Gates Evaluations{{< /ui >}}][6] ページを使用します:

1. `configuration` で `dry_run: true` を設定します(または CLI 設定ファイルの `dryRun: true` で設定します)。一部のルールのみをドライランとしてマークするには、ルールごとに `dry_run` を設定します。ドライラン評価は API 経由では常に `pass` を返しますが、実際の結果は UI に記録されます。
2. デプロイプロセスにゲート評価を追加します。ドライランが有効な間、デプロイはゲート結果の影響を受けません。
3. 一定期間(例: 1-2 週間)経過後、{{< ui >}}Deployment Gates Evaluations{{< /ui >}} ページでゲートおよびルールの実行状況を確認します。UI には実際のステータスが表示されるため、ゲートがいつ失敗していたか、その理由も確認できます。
4. ゲートの動作が期待どおりであることを確認したら、`dry_run` を `false` に切り替えます。その後、API は実際のステータスを返すようになり、ゲートの結果に基づいてデプロイが昇格またはロールバックされるようになります。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[4]: /ja/api/latest/deployment-gates
[5]: /ja/deployment_gates/setup/preconfigured
[6]: https://app.datadoghq.com/ci/deployment-gates/evaluations
[7]: /ja/deployment_gates/#rules
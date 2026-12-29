---
aliases:
- /ja/cloudprem/configure/lambda/
description: AWS での BYOC for Logs 向け Lambda ベースの検索オフロードの設定方法
further_reading:
- link: /byoc-logs/configure/
  tag: ドキュメント
  text: BYOC for Logs の設定
- link: /byoc-logs/operate/sizing/
  tag: ドキュメント
  text: クラスターのサイズ設定
title: Lambda 検索オフロード
---
<div class="alert alert-warning">Lambda 検索オフロードは実験的な機能です。</div>

<div class="alert alert-info">Lambda 検索オフロードは AWS でのみ利用可能です。</div>

## 概要 {#overview}

BYOC (Bring Your Own Cloud) for Logs は、水平スケーリングのためにリーフ検索操作を AWS Lambda にオフロードできます。ローカル検索キューが飽和状態になると、オーバーフローした分割データは処理のために自動的に Lambda 関数へ送信されます。
これにより、BYOC は追加のサーチャーノードをプロビジョニングすることなく、トラフィックの急増に対応できます。

## 起動時の検証{#startup-validation}

Lambda 設定が定義されると、BYOC は起動時にドライラン呼び出しを実行し、以下を確認します。
- Lambda 関数が存在すること
- 関数のバージョンが実行中の BYOC バイナリと一致していること
- 呼び出し元が関数を呼び出す権限を持っていること

## 前提条件: IAM 権限 {#prerequisite-iam-permissions}

Lambda 検索オフロードには、2 つの個別の IAM ロールに対して特定の権限が必要です。
- **BYOC ノードロール**: BYOC を実行する Kubernetes ノード(またはポッド ID)にアタッチされたロール。このロールは、`values.yaml` の `serviceAccount` セクションで定義されます。このロールには、Lambda 関数を呼び出してデプロイするための権限が必要です。
- **Lambda 実行ロール**: 実行時に Lambda 関数自体が引き受けるロール。このロールには、S3 内のインデックスデータへの読み取りアクセス権が必要です。その ARN は `config.searcher.lambda.auto_deploy.execution_role_arn` キーに設定する必要があります。詳細については、[構成](#configuration) セクションを参照してください。

### BYOC ノード権限 {#byoc-logs-node-permissions}

BYOC を実行する IAM ロールには、Lambda 関数を呼び出してデプロイするために以下の権限が必要です。

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "lambda:CreateFunction",
        "lambda:GetFunction",
        "lambda:UpdateFunctionCode",
        "lambda:PublishVersion",
        "lambda:ListVersionsByFunction",
        "lambda:DeleteFunction",
        "lambda:InvokeFunction",
        "lambda:TagResource"
      ],
      "Resource": "arn:aws:lambda:<REGION>:<ACCOUNT_ID>:function:cloudprem-*"
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "<LAMBDA_EXECUTION_ROLE_ARN>",
      "Condition": {
        "StringEquals": {
          "iam:PassedToService": "lambda.amazonaws.com"
        }
      }
    }
  ]
}
```

`<REGION>`、`<ACCOUNT_ID>`、および `<LAMBDA_EXECUTION_ROLE_ARN>` を、環境に一致する値に置き換えます。

### Lambda 実行ロール {#lambda-execution-role}

Lambda 関数には、S3 バケットへの読み取りアクセス権を持つ独自の実行ロールが必要です。

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::<YOUR_INDEX_BUCKET>/*"
    }
  ]
}
```

実行ロールには、Lambda がそのロールを引き受けることを許可する信頼ポリシーも必要です: 

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "lambda.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

オプションとして、Lambda のログを CloudWatch に記録するには、実行ロールに以下の権限を追加します: 

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ],
      "Resource": "arn:aws:logs:<REGION>:<ACCOUNT_ID>:*"
    }
  ]
}
```

## 構成 {#configuration}

<div class="alert alert-warning">BYOC サーチャーを起動するには、Lambda 構成が <strong>有効</strong>である必要があります。</div>

[IAM 権限](#prerequisite-iam-permissions)を設定した後、Helm チャートの値ファイル内の `config.searcher` の下に `lambda` セクションを追加して、Lambda へのオフロードを有効にします: 

{{< code-block lang="yaml" filename="datadog-values.yaml">}}
config:
  searcher:
    lambda:
      function_name: cloudprem-search
      offload_threshold: 100
      auto_deploy:
        execution_role_arn: arn:aws:iam::123456789012:role/cloudprem-lambda-role
        invocation_timeout_secs: 15
{{< /code-block >}}

`arn:aws:iam::123456789012:role/cloudprem-lambda-role` を、作成した Lambda 実行ロールに置き換えます。

その後、Helm チャートのリリースをアップグレードできます: 

```shell
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  -n <NAMESPACE_NAME> \
  -f datadog-values.yaml
```

### Lambda 構成オプション {#lambda-configuration-options}

| パラメータ | 説明 | デフォルト |
| --- | --- | --- |
| `max_splits_per_invocation` | 1 回の Lambda 呼び出しで送信する分割の最大数。少なくとも 1 である必要があります。| `10` |
| `offload_threshold` | Lambda にオフロードする前の保留中のローカル検索数。すべての検索を Lambda にオフロードするには `0` に設定します。| `100` |
| `auto_deploy` | 自動デプロイ設定。以下を参照します。| (なし) |

### 自動デプロイ設定オプション {#auto-deploy-configuration-options}

| パラメータ | 説明 | デフォルト |
| --- | --- | --- |
| `execution_role_arn` | **必須。**Lambda 関数の実行ロールの IAM ロール ARN。| |
| `memory_size` | Lambda 関数に割り当てられるメモリ。メモリを増やすと、割り当てられる CPU リソースも増えます。| `5 GiB` |
| `invocation_timeout_secs` | Lambda 呼び出しのタイムアウト(秒)。| `15` |

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
---
aliases:
- /ja/cloudprem/configure/processing/
- /ja/cloudprem/configure/pipelines/
description: BYOC for Logs での処理パイプラインの設定方法
further_reading:
- link: /byoc-logs/architecture/
  tag: ドキュメント
  text: BYOC for Logs のアーキテクチャの詳細
- link: /byoc-logs/troubleshooting/
  tag: ドキュメント
  text: トラブルシューティング
title: 処理の設定
---
## 概要 {#overview}

BYOC (Bring Your Own Cloud) for Logs には、ログを解析して情報を付加できる処理機能が含まれています。JSON 形式のログを自動的に解析します。パイプラインとプロセッサを定義すると、半構造化テキストから集計に使用できる有用な情報や属性を抽出できます。

<div class="alert alert-info">BYOC のパイプラインとプロセッサは、Datadog の <a href="/logs/log_configuration/pipelines/?tab=source">クラウドベースのログパイプラインおよびプロセッサ</a>の機能と一致するように設計されています。</div>

サポートされているプロセッサとサポートされていないプロセッサのリストについては、[クラウドベースのパイプラインとの互換性](#compatibility-with-cloud-based-pipelines)を参照してください。

Datadog のパイプライン設定と同じ形式に従う JSON ファイルを使用して、ログ処理パイプラインを設定できます。

## 処理の設定{#setting-up-processing}

1. (任意) Datadog に既存のクラウドベースのパイプラインがある場合は、[Logs Pipelines API][2] を使用して設定を取得できます: 

   ```bash
   curl -X GET "https://api.datadoghq.com/api/v1/logs/config/pipelines" \
    -H "Accept: application/json" \
    -H "DD-API-KEY: ${DD_API_KEY}" \
    -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" > pipelines-config.json
   ```

この JSON ファイルは、BYOC で直接使用できます。

2. Helm Chart で設定を行うには、BYOC Helm チャートの `pipelinesConfig`パラメータを使用して JSON 設定ファイルへのパスを指定します: 

   ```bash
   helm repo update
   helm upgrade <RELEASE_NAME> -n <NAMESPACE_NAME> --set-file pipelinesConfig=./pipelines-config.json -f datadog-values.yaml
   ```

   BYOC は、設定ファイルを正常に読み込むと、情報メッセージ (`Successfully read pipeline config file`) を記録します。ファイル内で定義されているプロセッサのうち、BYOC でサポートされていないものは起動時に無視されます。
   **注**: Helm は、基盤となる etcd ストレージのため、設定ファイルに 1 MB のサイズ制限を設けています。

## 設定ファイルの形式{#configuration-file-format}

設定は JSON 配列であり、各要素はプロセッサまたはネストされたパイプラインを表します。

配列内の要素の順序は、プロセッサの順次実行順序を定義します。 この構造は、Datadog API エンドポイント `api/v1/logs/config/pipelines` の出力を反映しています。


```json
[
  {
    // processor1 details
  },
  {
    // processor2 details
  }
]
```

```json
[
  {
    "type": "pipeline",
    "id": "U73LOMZ9QG2iM-04OcXypA",
    "name": "cluster agent logs parsing",
    "enabled": true,
    "filter": {
      "query": "service:cluster-agent"
    },
    "processors": [
      {
        "type": "grok-parser",
        "id": "xn2WAzysQ1asaasdfakjf",
        "enabled": true,
        "grok": {
          "supportRules": "",
          "matchRules": "agent_rule %{date(\"yyyy-MM-dd HH:mm:ss z\"):timestamp} \\| %{notSpace:agent} \\| %{word:level} \\| \\(%{notSpace:filename}:%{number:lineno} in %{word:process}\\) \\|( %{data::keyvalue(\":\")} \\|)?( - \\|)?( \\(%{notSpace:pyFilename}:%{number:pyLineno}\\) \\|)?%{data}\nagent_rule_pre_611 %{date(\"yyyy-MM-dd HH:mm:ss z\"):timestamp} \\| %{word:level} \\| \\(%{notSpace:filename}:%{number:lineno} in %{word:process}\\)%{data}\njmxfetch_rule     %{date(\"yyyy-MM-dd HH:mm:ss z\"):timestamp} \\| %{notSpace:agent} \\| %{word:level}\\s+\\| %{word:class} \\| %{data}"
        }
      },
      {
        "id": "xnsd5oanXq2893utcsQ",
        "type": "status-remapper",
        "enabled": true,
        "sources": ["level"]
      },
      {
        "type": "date-remapper",
        "id": "xn2WAzysQ1asdjJsb9dfb",
        "enabled": true,
        "sources": ["timestamp"]
      }
    ]
  }
]
```

## クラウドベースのパイプラインとの互換性 {#compatibility-with-cloud-based-pipelines}

BYOC の処理機能は、クラウドベースの [Datadog Log Management][3] と高い互換性を持つように設計されており、既存のログパイプライン設定をそのまま使用できます。これは、不明またはサポートされていないプロセッサを無視することで実現されます。ただし、いくつかの違いがあります: 
- ワイルドカードを組み合わせたフィルター (`@data.message:+*`) など、一部のフィルタークエリは解析できません。
- `message` に対するフィルターは、マッチング動作が異なります (カテゴリプロセッサにも影響します)。
- BYOC は正規表現を使って単語を検索しますが、テキストをトークン化し、トークンとのマッチングを試みるべきです。フレーズも無視されます。
- Grok は内部で正規表現を使用します。正規表現エンジンによって、マッチング動作がわずかに異なる場合があります。
- 一部の Grok パターンは解析できません (例: `%{?>notSpace:db.severity}`)。

無視されたプロセッサは、インデクサーログに警告として表示されます。

### サポートされているプロセッサ: {#supported-processors}
- attribute-remapper
- category-processor
- date-remapper
- grok-parser (互換性に制限あり)
- message-remapper
- pipeline
- service-remapper
- status-remapper
- string-builder-processor
- trace-id-remapper

### サポートされていないプロセッサ: {#unsupported-processors}
- arithmetic-processor
- geo-ip-parser
- lookup-processor
- url-parser
- user-agent-parser

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/logs/log_configuration/pipelines/?tab=source
[2]: /ja/api/latest/logs-pipelines/#get-all-pipelines
[3]: /ja/logs/log_configuration/processors/
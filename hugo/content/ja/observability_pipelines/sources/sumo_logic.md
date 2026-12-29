---
description: Observability Pipelines Worker を使用して、Sumo Logic Hosted Collector に送信されたログを収集する方法を学びます。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Sumo Logic Hosted Collector
---
{{< product-availability >}}

## 概要 {#overview}

Observability Pipelines の Sumo Logic Hosted Collector ソースを使用して、Sumo Logic Hosted Collector に送信されたログを受信します。

## 前提条件 {#prerequisites}

{{% observability_pipelines/prerequisites/sumo_logic %}}

## セットアップ {#setup}

<div class="alert alert-danger">シークレット管理の場合: Sumo Logic アドレスの識別子のみを入力します。実際の値は入力<b>しないで</b>ください。</div>

[パイプラインを設定][1]する際に、このソースをセットアップします。パイプラインは、[UI][2]、[API][3]、または [Terraform][4] を使用して設定できます。このセクションの手順は、UI でソースを設定するためのものです。

パイプライン UI で Sumo Logic ソースを選択した後、Sumo Logic アドレスの識別子を入力します。空白のままにすると、[デフォルト](#secret-defaults)が使用されます。

{{% observability_pipelines/secrets_env_var_note %}}

### デコード {#decoding}

このソースに対してデコード形式を設定する必要はありません。Worker は `Content-Type` ヘッダーに基づいて各リクエストをデコードし、リクエスト本文の各行を個別のログイベントとして扱います。

| `Content-Type`ヘッダー | デコード結果 |
|---|---|
| `text/plain` | 生のバイト列 |
| `application/json`、`application/ld+json`、または `application/x-www-form-urlencoded` | JSON |
| 未設定 | JSON |

Worker は、それ以外の `Content-Type` 値を持つリクエストを `400 Bad Request` レスポンスで拒否します。プレーンテキストのログを送信するには、リクエストに `Content-Type: text/plain` ヘッダーを設定します。

## シークレットのデフォルト値 {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "シークレット管理" %}}

- Sumo Logic アドレス識別子: 
	- Observability Pipelines Worker が、元々 Sumo Logic HTTP Source 宛てのログを受信するためにリッスンする、`0.0.0.0:80.` のようなバインドアドレスを参照します。
	- デフォルトの識別子は`SOURCE_SUMO_LOGIC_ADDRESS`です。

{{% /tab %}}

{{% tab "環境変数" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sumo_logic %}}

{{% /tab %}}
{{< /tabs >}}

{{% observability_pipelines/log_source_configuration/sumo_logic %}}

[1]: /ja/observability_pipelines/configuration/set_up_pipelines/
[2]: https://app.datadoghq.com/observability-pipelines
[3]: /ja/api/latest/observability-pipelines/
[4]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
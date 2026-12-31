---
description: プロバイダーを接続し、認証を行い、最初のモデルリクエストを送信して、Agent Observability で確認します。
further_reading:
- link: /ai_gateway/
  tag: ドキュメント
  text: AI Gateway
title: AI Gateway の開始方法
---
{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
AI Gateway はプレビュー版です。
{{< /callout >}}

## 前提条件 {#prerequisites}

- Datadog 組織の AI Gateway プレビューへのアクセス権。
- AI Gateway のプロバイダー、ルーティングルール、予算、レート制限を構成するための `ai_gateway_config_read` および `ai_gateway_config_write` 権限を持つ Datadog ロール。
- OpenAI、Azure OpenAI、Anthropic、Amazon Bedrock、Vertex AI など、サポートされているプロバイダーの[統合アカウント][1]。[サポートされているすべてのプロバイダーを確認する](/ai_gateway/providers/#choose-a-provider-account)。
- リクエストを送信するユーザーまたはサービスアカウントの認証情報。プリンシパルと認証情報のスコープで `ai_gateway_usage` が許可されている必要があり、モデルアクセスポリシーまたはデフォルトポリシーで、リクエストされたモデルまたはルーティングルールが許可されている必要があります。[リクエストの認証](/ai_gateway/requests/#authenticate-requests)および [モデルアクセスの制御](/ai_gateway/access_control/)を参照します。

## プロバイダーの追加 {#add-a-provider}

[プロバイダーを接続し](/ai_gateway/providers/#add-a-provider)、その統合アカウントを通じて利用可能なモデルを確認します。

## リクエストの認証 {#authenticate-requests}

[パーソナルアクセストークンまたはサービスアクセストークンを選択します](/ai_gateway/requests/#authenticate-requests)。呼び出し元と認証情報のスコープで `ai_gateway_usage` が許可されている必要があり、[モデルアクセスポリシー](/ai_gateway/access_control/)で、リクエストされたモデルまたはルーティングルールが許可されている必要があります。

## リクエストの送信 {#send-a-request}

このページの{{< ui >}}Datadog Site{{< /ui >}}セレクターはホストを更新します。[Datadog サイト][12]の AI Gateway ベース URL にリクエストを送信します ({{< region-param key="dd_site_name" >}}）：

```text
https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1
```

モデルを`model`フィールドの`<PROVIDER_SLUG>/<MODEL_ID>`として渡します。次の例では、OpenAI Responses API を使用します:

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/responses" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
  -d '{"model": "<PROVIDER_SLUG>/<MODEL_ID>", "input": "Woof!"}'
```

## リクエストの確認 {#verify-the-request}

1. HTTP レスポンスを確認し、リクエストを処理したモデルを確認します。
2. 選択した期間のリクエスト、トークン、支出、エラー、レイテンシーを確認するには、[{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][3]に移動します。
3. AI Gateway スパンを調査するには、`datadog-ai-gateway` アプリケーションが表示される [Agent Observability トレース][4] を開きます。デフォルトでは、AI Gateway からのすべてのトレースはそのアプリケーションの下に表示されます。これを変更するには、`x-dd-tag-ml_app: <VALUE>` リクエストヘッダーを送信します。スパンに記録されるコンテンツは、[データキャプチャ](/ai_gateway/security/#configure-data-capture)設定によって異なります。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/
[3]: https://app.datadoghq.com/llm/gateway
[4]: https://app.datadoghq.com/llm/traces?query=%40ml_app%3Adatadog-ai-gateway
[12]: /ja/getting_started/site/
---
description: 認証エラー、支出制限とレート制限、利用できないモデル、欠落しているトレース、Gateway エラーを診断します。
further_reading:
- link: /ai_gateway/
  tag: ドキュメント
  text: AI Gateway
title: AI Gateway のトラブルシューティング
---
{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
AI Gatewayはプレビュー版です。
{{< /callout >}}

## 401 または 403 レスポンス {#401-or-403-responses}

- 資格情報が、ベース URL と同じ Datadog 組織およびサイトに対して有効であることを確認します。
- ユーザーまたはサービスアカウントと資格情報のスコープが `ai_gateway_usage` を許可していることを確認します。
- アクセス ポリシーまたはデフォルト ポリシーが、そのユーザーまたはサービスアカウントによる要求されたモデルまたはルーティングルールの使用を許可していることを確認します。
- `Authorization: Bearer` ヘッダーで、パーソナルアクセストークンまたはサービスアクセストークンを送信します。スキームを正確に `Bearer` と記述し、`x-api-key` ヘッダーでトークンを送信しないようにします。
- [サブスクリプション](/ai_gateway/providers/#use-subscription-providers)でサインインしたコーディングエージェントの場合、`dd-application-key` ヘッダーでアプリケーションキーではなくパーソナルアクセストークンを送信します。
- `401` または `403` は、プロバイダーキーが取り消された場合など、モデルプロバイダーから返されることもあります。そのレスポンスにはプロバイダーの本文が含まれ、`X-Ai-Gateway-Error-Code` ヘッダーは含まれません。プロバイダーの統合アカウントを確認します。

## 402 レスポンス {#402-responses}

ブロック モードの予算が、リクエストのすべての宛先をブロックしました。[{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Budgets{{< /ui >}}][9] ページで、予算のフィルター、追跡された支出、期間を確認します。AI Gatewayは、予算がある宛先をブロックし、別の宛先が残っている場合にフォールバックします。

## 429 レスポンス {#429-responses}

- レスポンスに `X-Ai-Gateway-Error-Code: gateway_rate_limit` が含まれる場合、Enforce モードの AI Gateway の [レート制限](/ai_gateway/spend_controls/#set-rate-limits)によってリクエストが拒否されました。`X-Ai-Gateway-Ratelimit-Id` ヘッダーを使って、[{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Rate limits{{< /ui >}}][15] ページで該当するルールを特定します。`Retry-After` の期間が経過した後に再試行します。
- レスポンスに `X-Ai-Gateway-Error-Code: gateway_concurrency_limit` が含まれている場合、組織内で同時に進行中の AI Gateway リクエストが多すぎます。`Retry-After` に記載された時間が経過した後に再試行します。
- レスポンスに `X-Ai-Gateway-Error-Code` が含まれていない場合、モデルプロバイダーが `429` を返しました。アカウントに適用されるプロバイダーのレート制限を確認するか、別のプロバイダーに [フォールバック先](/ai_gateway/routing/#fallback-behavior)を追加します。

## 利用できないモデル {#model-unavailable}

- `<PROVIDER_SLUG>/<MODEL_ID>` または `router/<RULE_SLUG>` の正確な値を確認します。
- モデルがプロバイダーで検出または手動追加されていること、および呼び出した操作をサポートしていることを確認します。
- アクセス ポリシーまたはデフォルト ポリシーが、そのプロバイダーとモデルへのアクセスを許可していることを確認します。

アップストリーム プロバイダーから利用可能なモデルであっても、AI Gateway プロバイダーで有効になっていない場合があります。

## Agent Observability に表示されないリクエスト {#request-not-visible-in-agent-observability}

時間範囲と組織を確認し、リクエストが AI Gateway に到達していることを確認します。HTTP ステータスとレスポンス本文を確認します。AI Gateway は、宛先を選択する前に拒否したリクエスト: 認証の失敗、不正な形式のリクエスト、不明なモデル (`model_not_found`)、拒否された `x-ai-gateway-team` ヘッダー、呼び出し元が使用できないルーティングルールなどについて、スパンを書き込みません。スパンが表示されるまでに最大 1 分かかる場合があります。スパンには、リクエストにフルキャプチャが適用されている場合にのみ、プロンプトとレスポンスのコンテンツが含まれます。

## エラーコード {#error-codes}

AI Gateway が生成するエラーには、`X-Ai-Gateway-Error-Code` レスポンスヘッダーが含まれます。OpenAI および Anthropic の場合、同じコードがレスポンス本文の `error.code` フィールドに含まれます。Gemini の場合は、ヘッダーからコードを読み取ってください。Gemini の `error.code` は、数値の HTTP ステータスです。

エラーコードヘッダーが含まれないケースが 2 つあります。認証に失敗すると、HTTP `401` が返され、本文には `{"errors": ["Unauthorized"]}` が含まれます。ストリーミングリクエストで、AI Gateway がレスポンスの送信を開始した後に発生したエラーは、ストリーム内のエラーイベントとして届きます。

プロバイダーの `4xx` または `5xx` レスポンスは元のステータスを保持し、`X-Ai-Gateway-Error-Code` は含まれません。API 形式が変換されたリクエストでは、AI Gateway は呼び出した API の形式でエラー本文を返します。それ以外の場合、本文はプロバイダー独自のものとなります。それらのレスポンスは以下には記載されていません。

以下のリストは、AI Gateway が各 `X-Ai-Gateway-Error-Code` 値とともに返す HTTP ステータスと、各コードの意味を示します。エントリに 3 つの HTTP ステータスが記載されている場合、それぞれ OpenAI、Anthropic、Gemini の順に対応します。

`invalid_gateway_team`
: HTTP `400`.`x-ai-gateway-team` が空、重複している、または有効な Datadog チームスラッグではありません。

`gateway_team_forbidden`
: HTTP `403`.呼び出し元は、選択された Datadog チームのメンバーではありません。

`gateway_team_user_required`
: HTTP `403`.チームの選択には、Datadog ユーザーの識別情報が必要です。ユーザーコンテキストのないサービスアクセストークンでは、チームを選択できません。

`gateway_team_unavailable`
: HTTP `503`.Datadog チームのメンバーであることを確認できませんでした。リクエストを再試行します。

`gateway_rate_limit`
: HTTP `429`。ゲートウェイの [レート制限](/ai_gateway/spend_controls/#set-rate-limits)を超過しました。レスポンスには `Retry-After`、`X-Ai-Gateway-Ratelimit-Id`、`X-Ai-Gateway-Ratelimit-{Limit,Remaining,Reset}-<METRIC>` も設定されます。より長い時間枠で拒否された場合、`X-Ai-Gateway-Ratelimit-Window` がその時間枠を示します。プロバイダーの `429` には `X-Ai-Gateway-Error-Code` がありません。

`gateway_concurrency_limit`
: HTTP `429`.組織で同時に進行中の AI Gateway リクエストが多すぎます。レスポンスには `Retry-After` が設定されます。リクエストが完了した後に再試行します。

`rate_limit_pricing_unavailable`
: HTTP `400`.Enforce モードの該当する支出額のレート制限が適用されますが、AI Gateway には対象モデルの価格情報がありません。OpenAI、Anthropic、Gemini は HTTP `400` を返し、Gemini は正規のステータス `FAILED_PRECONDITION` を使用します。[{{< ui >}}Model Catalog{{< /ui >}}][11] で、トークン単位で課金されるモデルに使用可能な価格を設定します。価格が設定されているモデルを選択するか、支出額のレート制限を Alert モードに切り替えることもできます。

`budget_exceeded`
: HTTP `402`.現在の期間について、該当する AI Gateway の予算が上限に達しています。OpenAI、Anthropic、Gemini はすべて HTTP `402` を返します。Gemini では、正規のステータスは `FAILED_PRECONDITION` です。自動的には再試行しないようにします。予算を増やすか、期間がリセットされるまで待機します。

`budget_pricing_unavailable`
: HTTP `400`。Block モードの該当する予算が適用されますが、AI Gateway には対象モデルの価格情報がないため、リクエストのコストを算出できません。[{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Models{{< /ui >}} > {{< ui >}}Model catalog{{< /ui >}}][11] でモデルのカスタム価格を設定するか、予算を Alert-only に切り替えます。

`model_not_found`
: HTTP (ハイパーテキスト転送プロトコル) `400`リクエストのモデル、ルーター、またはプロバイダー識別子が、既知のターゲットに解決されません。不明なモデル、プロバイダースラッグ、ルーティングルール、または空もしくは不正な形式の識別子がないか確認します。モデルに`<PROVIDER_SLUG>/`または`router/`プレフィックスがない場合、`message`にはその旨が示されます。それ以外の場合、どの識別子が失敗したかは示されません。モデルのプレフィックスまたは`x-ai-gateway-provider`ヘッダーで設定されていないプロバイダースラッグを指定した場合も、このコードが返されます。OpenAI の `model_not_found` コードをすでに処理しているクライアントは、そのまま動作し続けます。

`bad_request`
: HTTP `400`無効な JSON (JavaScript Object Notation) ボディ、無効なカテゴリフィルター、不明なアクションなど、AI Gateway がディスパッチ前に拒否した不正な形式のリクエストです。どれが該当するかを確認するには `message` を使用します。

`request_too_large`
: HTTP `413`リクエストボディが 64 MiB の制限を超えています。

`unsupported_operation`
: HTTP `400`リクエストされた操作をサポートする対象が存在しません。たとえば、どのトランスレーターもマッピングできない Responses フィールドが該当します。

`websocket_not_supported`
: HTTP `426`Codex WebSocket 接続などの `GET /responses` リクエストが拒否されました。AI Gateway は、`POST /responses` 経由でのみ OpenAI Responses を提供します。Responsesは、`stream: true`を使用してバッファリングまたはストリーミングできます。Codex で、AI Gateway プロバイダーに `supports_websockets=false` を設定します。

`session_destination_unavailable`
: HTTP `409`.リクエストのセッションは、宛先がルーティングルールから削除されたなどの理由で、そのセッションを提供できなくなった宛先に固定されています。レスポンスでは`X-Should-Retry: false`に設定されます。新しいセッション ID (識別子) で新しい会話を開始します。[セッションの宛先が利用できません](/ai_gateway/routing/#session-destination-unavailable)を参照します。

`no_eligible_target`
: HTTP `400`.すべてのターゲットが、さまざまな理由で拒否されました。たとえば、あるターゲットは予算超過で、別のターゲットはレート制限、価格設定なし、または許可されていないことが理由で拒否されます。ルーティングルールの各宛先の予算、レート制限、価格設定、アクセス権を確認します。

`no_permitted_target`
: HTTP `403`.すべての対象ターゲットがアクセスポリシーによって拒否されました。ポリシーを変更しない限り、呼び出し元はどのターゲットにも到達できません。再試行しないでください。

`zdr_no_eligible_target`
: HTTP `400`.お客様の組織ではゼロデータ保持が必須ですが、リクエストの対象となるターゲットはいずれもその要件を満たしていません。これは設定の問題です。再試行しないでください。このコードは、ゼロデータ保持が有効になっている組織にのみ適用されます。

`zdr_requirement_unavailable`
: HTTP `503` (OpenAI) / `504` (Anthropic) / `503` (Gemini)ゼロデータ保持の要件を読み取ることができませんでした。これは一時的なものです。リクエストを再試行します。このコードは、ゼロデータ保持が有効になっている組織にのみ適用されます。

`guardrail_violation`
: HTTP `422` (OpenAI) / `400` (Anthropic)[Block unsafe](安全でない内容をブロック) モードのガードレールが、リクエストまたはその応答を拒否しました。[ガードレールの適用](/ai_gateway/security/#apply-guardrails)を参照してください。

`guardrail_unavailable`
: HTTP `422` (OpenAI) / `400` (Anthropic)AI Guard は、[Block unsafe] モードのガードレールが対象とするリクエストを評価できませんでした。[ガードレールの適用](/ai_gateway/security/#apply-guardrails)を参照してください。

`config_error`
: HTTP `500`ルーティングルールが誤って設定されています（解決サイクル、展開制限、または無効なルール）。[Datadog サポート][14]にお問い合わせください。

`upstream_timeout`
: HTTP `504` (OpenAI、Anthropic、および Gemini)対象となるすべてのアップストリームターゲットを試行しましたが、最後の試行で時間内に応答がありませんでした。

`upstream_unreachable`
: HTTP `500` / `500` / `503`プロバイダーへの接続が失敗した(接続拒否、リセット、DNS (ドメインネームシステム) または TLS (トランスポート層セキュリティ) の問題)か、応答の途中で切断されました。

`provider_credentials_error`
: HTTP `500` / `500` / `503`AI Gateway は、組織用に構成されたプロバイダーの認証情報を読み込むか、適用することができませんでした。これは Datadog のパーソナルアクセストークンやサービスアクセストークンではありません。プロバイダーの統合アカウントを確認します。

`upstream_error`
: HTTP `500` / `500` / `503`プロバイダーの応答前に発生したその他のアップストリームエラー。また、すべてのターゲットが失敗し、より具体的なコードがない場合にも使用されます。

`internal_error`
: HTTP `500`未分類の内部エラー。[Datadog サポート][14]に連絡し、応答ヘッダー、タイムスタンプ、モデル識別子を含めます。`Authorization`ヘッダーは送信しないでください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[9]: https://app.datadoghq.com/llm/gateway/budgets
[11]: https://app.datadoghq.com/llm/gateway/model-catalog
[14]: https://www.datadoghq.com/support/
[15]: https://app.datadoghq.com/llm/gateway/rate-limits
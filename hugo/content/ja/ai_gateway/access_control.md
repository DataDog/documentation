---
description: デフォルトポリシーとアクセスポリシーを使用して、呼び出し元が使用できるモデルとルーティングルールを制御します。
further_reading:
- link: /ai_gateway/
  tag: ドキュメント
  text: AI Gateway
title: AI Gateway でのモデルアクセスの制御
---
{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
AI Gateway はプレビュー版です。
{{< /callout >}}

開始する前に、[AI Gateway の前提条件](/ai_gateway/getting_started/#prerequisites)を確認します。

アクセスポリシーは、誰が各モデルやルーティングルールを呼び出せるかを制御します。ポリシーには、プロバイダー、モデル、ルーティングルール、またはそれらの組み合わせと、それらを使用できるユーザー、[Datadog チーム][13]、サービスアカウントがリストされます。

プロバイダーを選択すると、そのすべてのモデル (後から追加されたモデルを含む) が含まれます。個別のモデルやルーティングルールを選択した場合は、それらのリソースのみが含まれます。何も選択されていないポリシーでは、アクセス権は付与されません。

呼び出し元は、デフォルトポリシーに含まれるモデルを使用できます。その他のモデルについては、それらを含むポリシーに対する**Runner**または**Editor**のアクセス権が必要です。別のプロバイダーの同じモデルは、個別のエントリとして扱われます。OpenAI のペアや Amazon Bedrock のペアなど、管理対象とするプロバイダーとモデルのペアをそれぞれ追加します。

AI Gatewayは、アクセス権を付与するポリシーがない場合、アクセスを拒否します。

## デフォルトポリシー{#default-policy}

{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Org defaults{{< /ui >}}タブでデフォルトポリシーを設定します。これにより、組織内の全員に選択したリソースへのアクセス権が付与されます。

別のアクセスポリシーにリソースを追加しても、デフォルトポリシーによって付与されたアクセス権は削除されません。

## アクセスポリシー{#access-policies}

1. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Model access{{< /ui >}}][8]に移動して、ポリシーを作成します。
2. 含めるプロバイダー、モデル、およびルーティングルールを選択します。ポリシーには、モデルのみ、ルーティングルールのみ、またはその両方を含めることができます。モデル単体では、`<PROVIDER_SLUG>/<MODEL_ID>`として直接アクセスを許可します。ルーティングルールを追加すると、その`router/<RULE_SLUG>`エイリアスへのアクセスが許可されます。呼び出し元はエイリアスを通じてのみルールの宛先に到達します。ルールはそれらへの直接の`<PROVIDER_SLUG>/<MODEL_ID>`アクセスを許可しません。
3. ユーザー、チーム、サービスアカウントと、それぞれのアクセスレベルを選択します:
   [- **Viewer**](閲覧者): ポリシーを表示できますが、そのモデルやルーティングルールを呼び出すことはできません。
   [- **Runner**]: ポリシーのモデルとルーティングルールを呼び出すことができます。
   [- **Editor**]: ポリシーのモデルとルーティングルールを呼び出し、ほかのユーザーのアクセス権を管理できます。

   アクセス権を取り消すには、[**Remove Access**](アクセス権を削除) を選択します。新しいポリシーはアクセス権を設定するまで組織内の全員が利用できるため、ポリシーを保存する前にアクセス権を設定します。
4. 任意: {{< ui >}}Allow fast mode{{< /ui >}}と最大推論レベルを設定します。プロバイダーによっては、高速モードに別の名前を使用する場合があります。

ルーティングルールへのアクセスは、そのルールのターゲットに従うため、ターゲットを変更すると、そのルールの Runner がアクセスできる対象も変わります。別のルーティングルールにルーティングするルーティングルールには、独自のアクセス権が必要です。`<PROVIDER_SLUG>/<MODEL_ID>`へのリクエストと`router/<RULE_SLUG>`へのリクエストは、個別に許可または拒否できます。それらを送信するユーザーまたはサービスアカウントを使用して、両方をテストします。

## 推奨される設定{#recommended-setup}

誰がモデルを呼び出せるかをより厳密に制御するには:

- デフォルトポリシーには、全員の利用が承認されたリソースのみを含めます。
- 承認されたモデルのセットごとにアクセスポリシーを作成します。
- 必要とするユーザー、チーム、サービスアカウントにのみ **[Runner]** アクセス権を付与します。
- ポリシーのメンバーとルーティングルールのターゲットを定期的に確認します。
- 管理者にのみ `ai_gateway_config_write` 権限を付与します。この権限を持つユーザーは、表示できる任意のプロバイダーに対してアクセスポリシーを作成できます。

## 推論負荷と高速モード{#reasoning-effort-and-fast-mode}

アクセスポリシーを使用して、どの呼び出し元がより高い推論負荷やプレミアム高速モードを要求できるかを制御します。モデルへのアクセス、推論の上限、高速モードの権限は個別に確認されるため、モデルへのアクセス権があっても、そのモデルが提供するすべてのオプションが許可されるわけではありません。

### 開始する前に{#before-you-begin}

- [AI Gateway のセットアップ][reasoning-1]を完了します。
- ポリシーを設定するために `ai_gateway_config_read` と `ai_gateway_config_write` を用意します。
- プリンシパルとスコープが `ai_gateway_usage` を許可する呼び出し元の認証情報を使用します。
- テストする推論レベルまたは高速モードに対応するモデルを選択します。AI Gateway ポリシーは権限を付与するものであり、プロバイダーの機能を追加するものではありません。

### ポリシーの設定{#configure-the-policy}

1. [AI Gateway > Policies > Model access][reasoning-2] を開きます。
2. ポリシーを作成または編集します。
3. ポリシーが対象とするモデルまたはルーティングルールを選択します。
4. 対象のユーザー、チーム、サービスアカウントに {{< ui >}}Runner{{< /ui >}} または {{< ui >}}Editor{{< /ui >}} のアクセス権を付与します。
5. 上限を設定するには、{{< ui >}}Limit maximum reasoning level{{< /ui >}}を選択し、{{< ui >}}Maximum reasoning level{{< /ui >}}の下で値を選択します。選択できる値は、Off (`none`)、Minimal、Low、Medium、High、X-High (`xhigh`)、Max です。
6. 呼び出し元がプロバイダーのプレミアム実行ティアを要求してはならない場合は、{{< ui >}}Allow fast mode{{< /ui >}}のチェックを外します。
7. ポリシーを保存します。
8. 対象の呼び出し元に属する認証情報を使用してテストします。

新しいアクセスポリシーには推論の上限がなく、高速モードが許可されます。{{< ui >}}Limit maximum reasoning level{{< /ui >}}を選択すると、最初は上限が{{< ui >}}Medium{{< /ui >}}に設定されます。チェックを外すと上限が解除されます。既存のポリシーは、保存された値を保持します。

組織全体の設定については、{{< ui >}}Policies > Org defaults{{< /ui >}} で同じオプションを設定します。全員が呼び出せるモデルを変更する前に、[Default policy](#default-policy) セクションを確認します。

### 推論の上限の設定{#set-a-reasoning-ceiling}

AI Gateway は、認識されたレベルを次の順序で比較します。

```text
none < minimal < low < medium < high < xhigh < max
```

最大値が`medium`の場合、`none`、`minimal`、`low`、または`medium`は許可され、`high`、`xhigh`、または`max`は拒否されます。AI Gateway は、過剰な直接リクエストを設定された最大値まで引き下げることはしません。

すべてのモデルや API が、この順序のすべてのレベルに対応しているわけではありません。選択したモデルがサポートする値を使用し、リクエスト形式に対応するフィールドで送信します:

| リクエスト形式 | 推論フィールド |
|---|---|
| OpenAI Responses | `reasoning.effort` |
| OpenAI Chat Completions | `reasoning_effort` |
| Anthropic Messages | `output_config.effort` |
| ネイティブ Gemini `generateContent` | `generationConfig.thinkingConfig.thinkingLevel` または `generationConfig.thinkingConfig.thinkingBudget` |

Anthropic Messages の場合、会話履歴で上書きされない限り、AI Gateway は省略された effort を `high` として評価します。したがって、`high` を下回る上限では、effort が省略され、上書きする値もない Messages リクエストが拒否されます。より低い上限を使用するには、effort を明示的に設定します。

OpenAI リクエストおよび思考制御のないネイティブ Gemini リクエストでは、effort を省略しても、上限が `none` の場合を含め、推論チェックを通過します。プロバイダーは独自のデフォルトを適用します。AI Gateway はそのデフォルトを推測したり書き換えたりしません。実際の effort を制限して検証するには、明示的な値を送信します。

ネイティブ Gemini の場合、AI Gateway は `thinkingBudget` を以下のレベルにマッピングします:

| 思考予算 | 推論レベル |
|---|---|
| `0` | `none` |
| 負の値 (動的思考) | `max` |
| `1` から `1024` | `low` |
| `1025` から `8192` | `medium` |
| `8193` から `24576` | `high` |
| `24576` | `max` | 超

`thinkingLevel` と `thinkingBudget` の両方が存在する場合、より要求の厳しいレベルが適用されます。認識されないレベルは拒否されます。

たとえば、この Responses リクエストでは `medium` をサポートするモデルを使用します。Datadog トークンをシークレットマネージャーから `DD_AI_GATEWAY_TOKEN` に読み込みます:

```shell
curl -i -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/responses" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "input": "Explain why retries need a limit.",
    "reasoning": {"effort": "medium"}
  }'
```

モデル固有のリクエストオプションについては、[OpenAI 推論ガイド][reasoning-4]および[Anthropic エフォートガイド][reasoning-5]を参照します。

会話によってリクエストレベルの effort を上書きできます。Responses の場合、`reasoning.effort` を持つ最後の `configuration_update` 入力項目が優先されます。Messages の場合、`output_config.effort` を持つ最後のシステムロールメッセージが優先されます。AI Gateway は、上書き値を上限と照らしてチェックします。テストで想定とは異なる effort が適用される場合は、クライアントが提供した履歴を確認します。

### ファストモードの制御 {#control-fast-mode}

AI Gateway は、以下のプレミアムモードのリクエストフィールドを認識します:

| リクエスト形式| ファストモードリクエスト|
|---|---|
| OpenAI Responses および Chat Completions | `"service_tier": "fast"` または `"service_tier": "priority"` |
| Anthropic Messages | `"speed": "fast"` |

選択したプロバイダーとモデルは、送信する値をサポートしている必要があります。プロバイダーの料金と提供状況が適用されます。プロバイダーによっては、プレミアムティアに対して異なる製品名を使用する場合があります。

ネイティブ Gemini `generateContent` リクエストには、このチェックで評価されるファストモードフィールドはありません。Anthropic Messages を含む Gemini `rawPredict` リクエストは、Anthropic の effort フィールドと speed フィールドを使用します。

{{< ui >}}Allow fast mode{{< /ui >}} を無効にすると、推論上限内であってもファストモードのリクエストは拒否されます。ファストモードを有効にしても、推論上限は解除されません。

### 重複するポリシーの理解 {#understand-overlapping-policies}

AI Gatewayは、リクエストされたリソースを対象とし、呼び出し元が使用を許可されているアクセスポリシーを評価します。そのようなアクセスポリシーが少なくとも1つ適用される場合、それらのポリシーによってリクエストのオプションが決まります。より許容度の高いデフォルトポリシーであっても、拒否を覆すことはありません。

適用可能なアクセスポリシーについては、次のとおりです:

- ポリシーが適格となるには、リクエストされた推論レベルと、リクエストされている場合はファストモードの両方を許可する必要があります。
- 明示的な推論上限を持つ適格なポリシーは、リクエストを許可できます。
- 適用可能なアクセスポリシーに上限が設定されていない場合、上限のない適格なポリシーにより、`max` までの認識されているレベルが許可されます。
- 推論上限のないポリシーは、別の適用可能なアクセスポリシーで設定された明示的な上限による拒否を回避できません。

たとえば、適用可能なポリシーの 1 つが effort の上限を `medium` に設定し、別のポリシーが上限を明示的に `high` に設定している場合、ファストモードを使用しない `high` リクエストは、2 つ目のポリシーによって許可される可能性があります。その 2 番目の上限を未設定の上限に置き換えても、最初のポリシーの明示的な制限を回避することはできません。

複数のポリシーが同じモデルを対象とする場合は、ポリシーのメンバーシップと制限を一貫させます。

### ルーティングルールのオーバーライドの確認 {#check-routing-rule-overrides}

ルーティングルールでは、宛先の優先推論レベルを設定できます。ルーティングの優先設定は、アクセスポリシーの上限とは異なります:

- ルーティングの優先設定は、その宛先に対する呼び出し元の推論設定を置き換えることができます。
- 実際に適用されるリクエストは、引き続き適用可能なアクセスポリシーのチェックを通過します。
- モデルまたはリクエストがその優先設定を使用できない場合、AI Gateway は呼び出し元の設定を保持します。優先設定が推論の上限を超える場合、AI Gateway は呼び出し元の設定を復元し、すべてのポリシー条件を再度チェックします。元のリクエストは引き続き許可されている必要があります。
- 各フォールバック宛先は個別に評価されます。

フォールバック後に AI Gateway が呼び出し元に返すレスポンスの `X-Ai-Gateway-Reasoning-Override` を確認します。`applied` の値は優先設定が適用されたことを意味し、`not_applied` は呼び出し元の設定が保持されたことを意味します。`X-Ai-Gateway-Reasoning-Override-Reason` がある場合は、優先設定が適用されなかった理由を示します。理由は以下のとおりです:

| 理由 | 意味 |
|---|---|
| `catalog_unsupported` | モデルカタログは、要求された優先設定をサポートしていません。|
| `translator_unavailable` | 要求された優先設定への変換は利用できません。|
| `request_incompatible` | リクエストはその優先設定を使用できません。|
| `policy_denied` | その優先設定は、適用される推論の上限を超えています。|
| `forced_tool_choice` | 強制的なツール選択が、優先される推論構成と競合しています。|
| `sampling_parameters` | サンプリングパラメータが、優先される推論構成と競合しています。|
| `manual_thinking_translation` | この優先設定への変換では、手動の思考構成を保持できません。|

これらのヘッダーが示すのは返されたレスポンスであり、試行されたすべての宛先ではありません。

### ポリシーの検証 {#verify-the-policy}

上記の Responses の例と、適用されるポリシーを確認済みのテスト用呼び出し元を使用します:

1. 上限を `medium` に設定し、`medium` をサポートするモデルに直接リクエストを送信します。成功を確認します。
2. 要求する effort だけを、`medium` より上のサポート対象レベルに変更します。JSON レスポンスで HTTP `403`、`X-Ai-Gateway-Error-Code: no_permitted_target`、および `error.reason: reasoning_level_not_allowed` を確認します。
3. {{< ui >}}Allow fast mode{{< /ui >}} を無効にした状態で、その他の条件は許可される、サポート対象のプレミアムファストモードのリクエストを送信します。HTTP `403`、`X-Ai-Gateway-Error-Code: no_permitted_target`、および `error.reason: fast_mode_not_allowed` を確認します。
4. テスト用の呼び出し元に適用されるポリシーで {{< ui >}}Allow fast mode{{< /ui >}} を有効にします。
5. リクエストを再送信し、プロバイダーが受け入れた場合は成功を確認します。
6. [AI Gateway Overview][reasoning-6] のリクエストを Agent Observability で追跡します。宛先とエラーの詳細を確認します。ルーティングの優先設定については、レスポンスヘッダーも確認します。

リクエストが予期せず成功した場合は、適用可能なすべてのアクセスポリシーと実際の呼び出し元の ID を確認します。許可されたリクエストがプロバイダーによって拒否された場合は、モデルがその effort またはプレミアムティアをサポートしているか確認します。ポリシーによる拒否とプロバイダーのエラーを区別するには、[AI Gateway error codes][reasoning-7] を参照します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[8]: https://app.datadoghq.com/llm/gateway/access
[13]: /ja/account_management/teams/manage/

[reasoning-1]: /ai_gateway/getting_started/
[reasoning-2]: https://app.datadoghq.com/llm/gateway/access
[reasoning-4]: https://developers.openai.com/api/docs/guides/reasoning
[reasoning-5]: https://platform.claude.com/docs/en/build-with-claude/effort
[reasoning-6]: https://app.datadoghq.com/llm/gateway
[reasoning-7]: /ai_gateway/troubleshooting/#error-codes
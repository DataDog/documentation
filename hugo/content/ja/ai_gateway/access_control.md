---
description: デフォルトポリシーとアクセスポリシーを使用して、呼び出し元が使用できるモデルとルーティングルールを制御します。
further_reading:
- link: /ai_gateway/
  tag: ドキュメント
  text: AI Gateway
title: AI Gateway でのモデルアクセスの制御
---
{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
AI Gatewayはプレビュー版です。
{{< /callout >}}

開始する前に、[AI Gateway の前提条件](/ai_gateway/getting_started/#prerequisites)を確認します。

アクセスポリシーは、各モデルとルーティングルールを誰が呼び出せるかを制御します。ポリシーには、プロバイダー、モデル、ルーティングルール、またはそれらの組み合わせと、それらを使用できるユーザー、[Datadog チーム][13]、サービスアカウントがリストされます。

プロバイダーを選択すると、後から追加されたモデルを含め、そのすべてのモデルが含まれます。個別のモデルやルーティングルールを選択した場合は、それらのリソースのみが含まれます。何も選択されていないポリシーでは、アクセス権は付与されません。

呼び出し元は、デフォルトポリシーに含まれるモデルを使用できます。その他のモデルについては、それらを含むポリシーに対する [**Runner**](実行者) または [**Editor**](編集者) のアクセス権が必要です。別のプロバイダーの同じモデルは、個別のエントリとして扱われます。管理するプロバイダーとモデルの組み合わせをそれぞれ追加します。たとえば、OpenAI の組み合わせと Amazon Bedrock の組み合わせを追加します。

アクセス権を付与するポリシーがない場合、AI Gateway はアクセスを拒否します。

## {#default-policy}

{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Org defaults{{< /ui >}} タブでデフォルトポリシーを設定します。これにより、組織内の全員に選択したリソースへのアクセス権が付与されます。

別のアクセスポリシーにリソースを追加しても、デフォルトポリシーによって付与されたアクセス権は削除されません。

## アクセスポリシー{#access-policies}

1. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Model access{{< /ui >}}][8] に移動して、ポリシーを作成します。
2. 含めるプロバイダー、モデル、およびルーティングルールを選択します。ポリシーには、モデルのみ、ルーティングルールのみ、またはその両方を含めることができます。モデルのみを含む場合は、`<PROVIDER_SLUG>/<MODEL_ID>` を使用した直接アクセスが許可されます。ルーティングルールを追加して、その `router/<RULE_SLUG>` エイリアスへのアクセス権を付与します。呼び出し元はエイリアスを通じてのみルールの宛先にアクセスでき、ルールによって宛先への直接的な `<PROVIDER_SLUG>/<MODEL_ID>` アクセス権が付与されることはありません。
3. ユーザー、チーム、サービスアカウント、およびそれぞれのアクセスレベルを選択します: 
   [- **Viewer**](閲覧者): ポリシーを表示できますが、そのモデルやルーティングルールは呼び出せません。
   [- **Runner**]: ポリシーのモデルとルーティングルールを呼び出せます。
   [- **Editor**]: ポリシーのモデルとルーティングルールを呼び出し、他のユーザーのアクセス権を管理できます。

   アクセス権を取り消すには、[**Remove Access**](アクセス権を削除) を選択します。新しいポリシーはアクセス権を設定するまで組織内の全員がアクセスできるため、ポリシーを保存する前にアクセス権を設定します。
4. オプション: {{< ui >}}Allow fast mode{{< /ui >}}と最大推論レベルを設定します。プロバイダーによっては、高速モードに別の名前を使用している場合があります。

ルーティングルールへのアクセスはそのルールのターゲットに従うため、ターゲットを変更すると、そのルールの Runner がアクセスできる範囲も変わります。別のルーティングルールにルーティングするルーティングルールには、独自のアクセス権が必要です。`<PROVIDER_SLUG>/<MODEL_ID>`へのリクエストと`router/<RULE_SLUG>`へのリクエストは、個別に許可または拒否できます。それらを送信するユーザーまたはサービスアカウントを使用して、両方をテストします。

## モデルへのアクセスの確認{#inspect-model-access}

{{< ui >}}Access inspector{{< /ui >}}を使用して、ユーザー、サービスアカウント、またはチームが呼び出せるモデルを確認します。モデル、プロバイダー、またはプロバイダーアカウントで検索して、誰がアクセス権を持っているかを確認します。アクセス権の付与一覧とポリシーの詳細には、閲覧可能なポリシーのみが含まれます。

インスペクターを使用するには、組織がインスペクターにアクセスでき、`ai_gateway_config_read`、`user_access_read`、`teams_read` の権限が必要です。[{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Model access{{< /ui >}}][8] を開き、{{< ui >}}Access inspector{{< /ui >}} を選択します。

### ユーザー、サービスアカウント、またはチームが使用できるモデル{#which-models-can-a-user-service-account-or-team-use}

1. ユーザー、サービスアカウント、またはチームを検索し、一致する結果を選択します。
2. 必要に応じて、モデルまたはプロバイダーアカウントで表をフィルタリングします。

   ユーザーまたはサービスアカウントの場合、チームやロールを通じたアクセスを含め、呼び出し可能なモデルが表に表示されます。チームの場合、そのチームへの付与と組織内の全員への付与が表示されます。個々のチームメンバーは、追加のアクセス権を持っている場合があります。

3. 行を選択して、付与ポリシーが記載されたサイドパネルを開きます。パネルを閉じると、結果に戻ります。

### モデルまたはプロバイダーを使用できるユーザー{#who-can-use-a-model-or-provider}

1. モデル、プロバイダー、またはプロバイダーアカウントを検索します。
2. 確認したい結果を選択します。
   - **モデル**の場合、表にはそのモデルに対する付与と、そのプロバイダーアカウント全体に対する付与が含まれます。{{< ui >}}Provider account{{< /ui >}} 列を使用して、異なるアカウント上の同じモデルを区別します。
   - **プロバイダーまたはプロバイダーアカウント**の場合、表にはリストされたアカウント上のすべてのモデルを対象とする付与が表示されます。個別のモデルに対する付与を確認するには、そのモデルを検索します。
3. 行を選択して、その付与ポリシーを確認します。組織全体への付与は{{< ui >}}Everyone{{< /ui >}}として表示されます。チームへの付与は、そのチームの 1 行として表示されます。

## 推奨される設定{#recommended-setup}

モデルを呼び出せるユーザーをより厳密に制御するには: 

- デフォルトポリシーには、全員に対して承認されたリソースのみを含めます。
- 承認されたモデルのセットごとにアクセスポリシーを作成します。
- 必要とするユーザー、チーム、およびサービスアカウントにのみ [**Runner**] 権限を付与します。
- ポリシーのメンバーシップとルーティングルールのターゲットを定期的に確認します。
- `ai_gateway_config_write` 権限は管理者のみに付与します。これを持つユーザーは、閲覧可能な任意のプロバイダーに対してアクセスポリシーを作成できます。

## ゲートウェイリソースを閲覧・編集できるユーザーの制限{#restrict-who-can-view-and-edit-gateway-resources}

アクセスポリシーによって、モデルを呼び出せるユーザーが決定されます。一方、各アクセスポリシー、ルーティングルール、プロバイダー、およびデータキャプチャのオーバーライドには、それぞれ独自のアクセス設定があり、誰が閲覧・編集できるかはその設定によって決まります。これらの設定には[きめ細かなアクセス制御][14]が使用されます。

| リソース | アクセス設定場所 | アクセスレベル |
|---|---|---|
| アクセスポリシー | [Access policies](#access-policies) |  のステップ 3 Viewer、Runner、Editor |
| ルーティングルール | ルーティングルールエディタの {{< ui >}}Access{{< /ui >}} ステップ | Viewer、Editor |
| プロバイダー | プロバイダー設定の {{< ui >}}Access{{< /ui >}} ステップ | Viewer、Editor |
| データキャプチャのオーバーライド | オーバーライドの {{< ui >}}Permissions{{< /ui >}} アクション | Viewer、Editor |

アクセス設定のないリソースは、組織内の全員に公開されます。アクセス設定はアクセスを制限するだけであり、ユーザーがゲートウェイ構成を表示するには `ai_gateway_config_read`、変更するには `ai_gateway_config_write` が引き続き必要です。

リソースへのアクセスを制限する場合: 

- アクセス権のないユーザーにはリストに表示されず、ID によるリクエストは HTTP `404` を返します。
- ユーザーが表示できないプロバイダー、モデル、またはルーティングルールを含むアクセスポリシーでは、それらが制限付きとして表示されます。ポリシーを保存しても、それらは削除されません。
- 制限されたデータキャプチャのオーバーライドは、一致するトラフィックに引き続き適用されます。

### 管理者と自動化ツールのアクセス権を維持する {#keep-access-for-administrators-and-automation}

制限は、管理者を含む全員に適用されます。リソースのアクセス設定から、Terraform が使用するサービスアカウントなどの自動化ツールを除外すると、その自動化ツールはリソースを読み取れなくなります。その結果、Terraform はリソースの再作成を計画し、plan または apply が失敗します。

すべてのゲートウェイリソースへのアクセスを維持するには、チームまたはロールに[無制限のアクセス権][15]を付与します。{{< ui >}}Choose Content Scope{{< /ui >}} で {{< ui >}}Assets{{< /ui >}} を選択し、AI Gateway リソースタイプを選択します。メンバーには、それらのタイプの既存および将来のすべてのリソースに対する [**Editor**](編集者)アクセス権が付与されます。個別のリソースのアクセス設定を変更しても、このアクセス権は削除されません。

- アクセスポリシーの場合、[**Editor**] には [**Runner**](実行者) が含まれるため、アクセスポリシーへの無制限のアクセス権を持つメンバーは、それらのポリシーに含まれるすべてのモデルを呼び出すことができます。必要なチームとロールにのみ付与します。
- 自動化の場合は、サービスアカウントを専用のロールに追加し、そのロールに無制限のアクセス権を付与します。

`user_access_manage`権限を持つユーザーは、閲覧可能な制限付きリソースに対して[アクセス権を昇格][16]できます。閲覧できないリソースはゲートウェイに表示されないため、代わりに [Restriction Policies API][17] を使用してその制限ポリシーを更新します。

## 推論の強度と高速モード{#reasoning-effort-and-fast-mode}

アクセスポリシーを使用して、どの呼び出し元がより高い推論の強度やプレミアム高速モードを要求できるかを制御します。モデルへのアクセス、推論の制限、高速モードの許可は個別に確認され、モデルへのアクセス権があっても、そのモデルが提供するすべてのオプションが許可されるわけではありません。

### 始める前に{#before-you-begin}

- [AI Gateway のセットアップ][reasoning-1]を完了します。
- ポリシーを構成するための`ai_gateway_config_read`と`ai_gateway_config_write`を用意します。
- プリンシパルとスコープが`ai_gateway_usage`を許可する呼び出し元の認証情報を使用します。
- テストしたい推論レベルまたは高速モードをサポートするモデルを選択します。AI Gateway ポリシーは権限を付与するものであり、プロバイダーの機能を追加するものではありません。

### ポリシーを構成する{#configure-the-policy}

1. [AI Gateway > Policies > Model access][reasoning-2]を開きます。
2. ポリシーを作成または編集します。
3. ポリシーの対象となるモデルまたはルーティングルールを選択します。
4. 対象のユーザー、チーム、またはサービスアカウントに{{< ui >}}Runner{{< /ui >}}または{{< ui >}}Editor{{< /ui >}}のアクセス権を付与します。
5. 上限を設定するには、{{< ui >}}Limit maximum reasoning level{{< /ui >}}を選択し、{{< ui >}}Maximum reasoning level{{< /ui >}}で値を選択します。利用可能な値は、Off (`none`)、Minimal、Low、Medium、High、X-High (`xhigh`)、Max です。
6. 呼び出し元がプロバイダーのプレミアム実行ティアを要求してはならない場合は、{{< ui >}}Allow fast mode{{< /ui >}}をオフにします。
7. ポリシーを保存します。
8. 対象の呼び出し元に属する認証情報を使用してテストします。

新しいアクセスポリシーには推論上限がなく、高速モードが許可されます。{{< ui >}}Limit maximum reasoning level{{< /ui >}} を選択すると初期状態で上限が {{< ui >}}Medium{{< /ui >}} に設定され、選択を解除すると上限がなくなります。既存のポリシーは、保存された値を保持します。

組織全体の設定については、{{< ui >}}Policies > Org defaults{{< /ui >}} で同じオプションを構成します。全員が呼び出せるモデルを変更する前に、[[Default policy](#default-policy)](デフォルトポリシー)セクションを確認します。

### 推論上限を設定する {#set-a-reasoning-ceiling}

AI Gatewayは、認識されたレベルを次の順序で比較します。

```text
none < minimal < low < medium < high < xhigh < max
```

最大値`medium`は`none`、`minimal`、`low`、または`medium`を許可し、`high`、`xhigh`、または`max`を拒否します。AI Gatewayは、過剰な直接リクエストを設定された最大値まで引き下げることはありません。

すべてのモデルやAPIがこの順序のすべてのレベルをサポートしているわけではありません。選択したモデルでサポートされている値を使用し、リクエスト形式に対応するフィールドで送信します。

| リクエスト形式 | 推論フィールド |
|---|---|
| OpenAI Responses | `reasoning.effort` |
| OpenAI Chat Completions | `reasoning_effort` |
| Anthropic Messages | `output_config.effort` |
| ネイティブ Gemini `generateContent` | `generationConfig.thinkingConfig.thinkingLevel` または `generationConfig.thinkingConfig.thinkingBudget` |

Anthropic Messages の場合、会話履歴で上書きされない限り、AI Gateway は省略された effort を `high` として評価します。したがって、`high` 未満の上限を設定すると、effort が省略され、上書き値がない Messages リクエストは拒否されます。より低い上限を使用するには、effort を明示的に設定します。

思考制御のない OpenAI リクエストおよびネイティブ Gemini リクエストの場合、省略された effort は、上限が `none` の場合も推論チェックを通過します。プロバイダーは独自のデフォルトを適用し、AI Gateway はそのデフォルトを推論したり書き換えたりしません。実際の推論量を制限して検証するために、明示的な値を送信します。

ネイティブ Gemini の場合、AI Gateway は `thinkingBudget` を以下のレベルにマッピングします。

| 思考予算| 推論レベル|
|---|---|
| `0` | `none` |
| 負の値（動的思考）| `max` |
| `1`から`1024` | `low` |
| `1025`から`8192` | `medium` |
| `8193`から`24576` | `high` |
| `24576` | `max` | 超

`thinkingLevel`と`thinkingBudget`の両方が存在する場合、より厳しいレベルが適用されます。認識されないレベルは拒否されます。

例えば、この Responses リクエストで `medium` をサポートするモデルを使用します。Datadog トークンをシークレットマネージャーから `DD_AI_GATEWAY_TOKEN` に読み込みます: 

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

会話によってリクエストレベルのエフォートを上書きできます。Responses の場合、`reasoning.effort` を持つ最後の `configuration_update` 入力項目が優先されます。Messages の場合、`output_config.effort` を持つ最後のシステムロールメッセージが優先されます。AI Gatewayは、上書きする値が上限を超えていないか確認します。テストで予期しない有効なエフォートが使用された場合は、クライアントが提供した履歴を確認します。

### 高速モードを制御する{#control-fast-mode}

AI Gatewayは、以下のプレミアムモードのリクエストフィールドを認識します。

| リクエスト形式 | 高速モードのリクエスト |
|---|---|
| OpenAI ResponsesおよびChat Completions | `"service_tier": "fast"` または `"service_tier": "priority"` |
| Anthropic Messages | `"speed": "fast"` |

選択されたプロバイダーとモデルは、送信する値をサポートしている必要があります。プロバイダーの料金と提供状況が適用されます。プロバイダーによっては、プレミアムティアに異なる製品名を使用している場合があります。

ネイティブ Gemini `generateContent` リクエストには、このチェックで評価されるファストモードフィールドはありません。Anthropic Messages を含む Gemini `rawPredict` リクエストは、Anthropic の effort フィールドと speed フィールドを使用します。

{{< ui >}}Allow fast mode{{< /ui >}} を無効にすると、推論上限内であってもファストモードのリクエストは拒否されます。ファストモードを有効にしても、推論上限は解除されません。

### 重複するポリシーの理解{#understand-overlapping-policies}

AI Gateway は、リクエストされたリソースを対象とし、呼び出し元が使用を許可されているアクセスポリシーを評価します。そのようなアクセスポリシーが少なくとも 1 つ適用される場合、それらのポリシーがリクエストのオプションを決定します。より許容度の高いデフォルトポリシーであっても、拒否を覆すことはありません。

適用されるアクセスポリシーのうち: 

- ポリシーが条件を満たすには、要求された推論レベルに加え、ファストモードが要求された場合はそれも許可する必要があります。
- 条件を満たし、明示的な推論上限があるポリシーは、リクエストを許可できます。
- 適用されるアクセスポリシーに上限が設定されていない場合、上限がなく条件を満たすポリシーは、認識されるレベルを `max` まで許可します。
- 推論上限のないポリシーでは、別の適用されるアクセスポリシーの明示的な上限による制限を回避できません。

例えば、適用されるポリシーの 1 つが effort を `medium` に制限し、別のポリシーが明示的に `high` に制限している場合、ファストモードではない `high` のリクエストは、後者のポリシーによって許可される可能性があります。その 2 番目の上限を未設定に変更しても、最初のポリシーの明示的な制限は回避できません。

複数のポリシーが同じモデルを対象とする場合は、ポリシーのメンバーシップと制限を一貫させます。

### ルーティングルールのオーバーライドを確認する{#check-routing-rule-overrides}

ルーティングルールは、宛先に対して優先される推論レベルを設定できます。ルーティングの優先設定は、アクセスポリシーの上限とは異なります: 

- ルーティングの優先設定は、その宛先に対する呼び出し元の推論設定を置き換えることができます。
- 有効なリクエストは、引き続き適用可能なアクセスポリシーのチェックに合格する必要があります。
- モデルまたはリクエストがその優先設定を使用できない場合、AI Gateway は呼び出し元の設定を保持します。優先設定が推論上限を超える場合、AI Gateway は呼び出し元の設定を復元し、すべてのポリシー条件を再度チェックします。元のリクエストは引き続き許可されている必要があります。
- 各フォールバック先は個別に評価されます。

フォールバック後に AI Gateway が呼び出し元に返すレスポンス内の `X-Ai-Gateway-Reasoning-Override` を確認します。`applied` の値は優先設定が適用されたことを意味し、`not_applied` は呼び出し元の設定が保持されたことを意味します。`X-Ai-Gateway-Reasoning-Override-Reason` がある場合は、優先設定が適用されなかった理由が示されます。理由には以下が含まれます: 

| 理由 | 意味 |
|---|---|
| `catalog_unsupported` | モデルカタログは、要求された優先設定をサポートしていません。|
| `translator_unavailable` | 要求された優先設定への変換はできません。|
| `request_incompatible` | リクエストはその優先設定を使用できません。|
| `policy_denied` | 優先設定が適用される推論上限を超えています。|
| `forced_tool_choice` | 強制的なツール選択が、優先される推論設定と競合しています。|
| `sampling_parameters` | サンプリングパラメーターが、優先される推論設定と競合しています。|
| `manual_thinking_translation` | この優先設定では、変換時に手動の思考設定を維持できません。|

これらのヘッダーは、試行されたすべての宛先ではなく、返されたレスポンスについて説明しています。

### ポリシーの検証{#verify-the-policy}

上記の Responses の例と、適用されるポリシーを確認済みのテスト用呼び出し元を使用します: 

1. 上限が `medium` の場合、それをサポートするモデルに `medium` の直接リクエストを送信します。成功を確認します。
2. 要求された effort だけを、`medium` より高いサポート対象のレベルに変更します。JSON レスポンスで HTTP `403`、`X-Ai-Gateway-Error-Code: no_permitted_target`、および `error.reason: reasoning_level_not_allowed` を確認します。
3. {{< ui >}}Allow fast mode{{< /ui >}} を無効にした状態で、その他の条件では許可される、サポート対象のプレミアムファストモードのリクエストを送信します。HTTP `403`、`X-Ai-Gateway-Error-Code: no_permitted_target`、および `error.reason: fast_mode_not_allowed` を確認します。
4. テスト用呼び出し元に適用されるポリシーで {{< ui >}}Allow fast mode{{< /ui >}} を有効にします。
5. リクエストを再送信し、プロバイダーが受け入れた場合は成功を確認します。
6. [AI Gateway Overview][reasoning-6] からのリクエストを Agent Observability で追跡します。宛先とエラーの詳細を確認します。ルーティングの優先設定については、レスポンスヘッダーも確認します。

リクエストが予期せず成功した場合は、適用されるすべてのアクセスポリシーと呼び出し元の実際の識別情報を確認します。プロバイダーが許可済みのリクエストを拒否した場合は、モデルがその effort レベルまたはプレミアムティアをサポートしているか確認します。ポリシーによる拒否とプロバイダーのエラーを区別するには、[AI Gateway のエラーコード][reasoning-7]を参照します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[8]: https://app.datadoghq.com/llm/gateway/access
[13]: /ja/account_management/teams/manage/
[14]: /ja/account_management/rbac/granular_access/
[15]: /ja/account_management/rbac/data_access/#unrestricted-user-groups
[16]: /ja/account_management/rbac/granular_access/#elevate-access-to-individual-resources
[17]: /ja/api/latest/restriction-policies/

[reasoning-1]: /ai_gateway/getting_started/
[reasoning-2]: https://app.datadoghq.com/llm/gateway/access
[reasoning-4]: https://developers.openai.com/api/docs/guides/reasoning
[reasoning-5]: https://platform.claude.com/docs/en/build-with-claude/effort
[reasoning-6]: https://app.datadoghq.com/llm/gateway
[reasoning-7]: /ai_gateway/troubleshooting/#error-codes
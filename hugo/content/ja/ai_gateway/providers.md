---
description: プロバイダーアカウントとカスタムエンドポイントをAI Gatewayに接続し、モデルの検出や追加を行い、Datadog認証情報でリクエストを検証します。
further_reading:
- link: /ai_gateway/
  tag: ドキュメント
  text: AI Gateway
title: プロバイダーをAI Gatewayに接続する
---
{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
AI Gatewayはプレビュー版です。
{{< /callout >}}

AI Gatewayプロバイダーは、Datadog統合アカウントを一連のモデルに接続します。アプリケーションは、アップストリームプロバイダーの認証情報を受け取る代わりに、Datadog認証情報を使用してそれらのモデルを呼び出します。

ワークロードに異なるアップストリームアカウント、リージョン、またはアクセスポリシーが必要な場合は、個別のプロバイダーを作成します。呼び出し元がモデル識別子に含めるため、各プロバイダーに安定したスラッグを付与します。

## 前提条件 {#prerequisites}

- Datadog 組織用の [AI Gateway へのアクセス][providers-1]。
- プロバイダーとモデルを構成するための`ai_gateway_config_read`および`ai_gateway_config_write`権限。
- プロバイダー用に構成された統合アカウント。API キーアカウントを作成または更新するには、**Integrations Manage** (`manage_integrations`) を申請します。クラウド統合のセットアップには、個別の[AWS、Azure、およびGoogle Cloudの構成権限][providers-9]が必要です。
- 使用状況やメトリクスの読み取りだけでなく、**モデルの呼び出し**が可能なアップストリーム認証情報。アップストリームアカウントで必要なモデルアクセスの承認をすべて完了します。
- 検証用の[パーソナルアクセストークンまたはサービスアクセストークン][providers-2]。そのプリンシパルと認証情報のスコープの両方が`ai_gateway_usage`を許可している必要があります。

## プロバイダーアカウントを選択する {#choose-a-provider-account}

アカウントセレクターには、組織で利用可能なプロバイダーが表示されます。プロバイダーとモデルで機能が異なるため、API を選択する前に、選択したモデルで利用できる操作を確認します。

| プロバイダー | アカウントおよび接続設定 |
|---|---|
| OpenAI | 必要なモデルを呼び出すことができるAPIキーを持つOpenAI統合アカウント。|
| Anthropic | 必要なモデルを呼び出すことができるAPIキーを持つAnthropic統合アカウント。|
| Azure OpenAI | リソース名、APIキー、デプロイメントID、およびAPIバージョンで構成されたAzure OpenAI統合アカウント。|
| Amazon Bedrock | Bedrockが有効なAWS統合アカウント。推論に使用する [**Region**](リージョン) を選択します。|
| Vertex AI | Vertex AIへのアクセス権を持つGoogle Cloud統合アカウント。推論に使用する [**Project**](プロジェクト) と [**Location**](ロケーション) を選択します。|
| Azure AI Foundry | Azure 統合のアプリ登録と [**Foundry resource ID**](Foundry リソース ID)。[Azure AI Foundry](#azure-ai-foundry)セクションを参照してください。|
| Baseten | BasetenモデルAPIの呼び出しが許可されたAPIキーを持つBaseten統合アカウント。メトリクス専用キーでは不十分です。|
| Fireworks AI | Fireworks AI統合アカウントおよびAPIキー。|
| Together AI | Together AI統合アカウントおよびAPIキー。|
| TypeSafe | 提供された状態に関する型指定された質問に対し、会話テキストを生成せずに回答する System One モデル用の TypeSafe 統合アカウントと API キー。|
| カスタムプロバイダー | HTTPS APIベースURL、APIキー、および必要なカスタムヘッダーを含む統合アカウント。[カスタムエンドポイント](#custom-endpoints)セクションを参照してください。|

### 統合アカウントの追加{#add-an-integration-account}

プロバイダーフォームの{{< ui >}}Account{{< /ui >}}セレクターで、既存のアカウントを選択するか、{{< ui >}}+ Add new account{{< /ui >}}を開いてプロバイダーを選択します。統合設定を保存し、AI Gatewayのセットアップに戻ります。

一部のアカウントでは、別の統合ページを使用します。

- **Vertex AI**は[Google Cloud統合][providers-3]を開き、そこでVertex AIへのアクセス権を持つサービスアカウントを構成します。
- **Baseten** を選択すると Baseten 統合が開くので、Model APIs の呼び出しが許可されたキーを構成します。
- **Azure AI Foundry**は{{< ui >}}+ Set up the Azure integration{{< /ui >}}を提供します。[Azure統合セットアップ][providers-4]を完了し、フォームに戻ってアプリ登録を選択します。

統合の認証情報は、アプリケーションがAI Gatewayを呼び出すために使用するDatadogの認証情報とは別に保持されます。統合設定でアップストリームの認証情報をローテーションします。

## プロバイダーを追加{#add-a-provider}

1. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Models{{< /ui >}} > {{< ui >}}Provider accounts{{< /ui >}}][providers-5] に移動し、{{< ui >}}New provider account{{< /ui >}} をクリックします。
2. {{< ui >}}Details{{< /ui >}} で、プロバイダーの統合アカウントを選択し、接続設定を完了します。[プロバイダーアカウントを選択する](#choose-a-provider-account)セクションを参照してください。
3. 表示名と一意のスラッグ（`production-openai`など）を入力します。スラッグは、すべての直接モデルリクエストの一部となります。接続されたアカウントとスラッグは、作成後に変更することはできません。
4. {{< ui >}}Models{{< /ui >}} で、{{< ui >}}Discovered models{{< /ui >}} を確認します。AI Gatewayは、プロバイダー上で検出されたモデルを自動的に有効にします。呼び出し元は、{{< ui >}}Access{{< /ui >}} ステップでアクセス権を付与した後にのみ、それらを使用できます。プロバイダーが必要なモデルを返さない場合は、[モデルを手動で追加](#add-a-model-manually)します。
5. コスト倍率を確認します。コスト倍率は自動検出された価格に適用されますが、カスタムモデルの価格が設定されている場合は、そちらが優先されます。プロバイダーを作成したら、支出レポートや予算を利用する前に、[{{< ui >}}Models{{< /ui >}} > {{< ui >}}Model catalog{{< /ui >}}][providers-6] で価格を確認します。
6. {{< ui >}}Access{{< /ui >}}で、プロバイダーのモデルを呼び出せるユーザーを選択します。デフォルトの {{< ui >}}Decide later{{< /ui >}} では誰にもアクセス権を付与せずにプロバイダーが作成され、アクセスポリシーまたはデフォルトポリシーの対象にプロバイダーのモデルが含まれるまで、リクエストは HTTP `403` と `no_permitted_target` を返します。[モデルアクセスの制御][providers-7]を参照してください。
7. {{< ui >}}Review{{< /ui >}}で、アカウント、スラッグ、モデル、およびアクセス割り当てを確認し、{{< ui >}}Create provider{{< /ui >}}をクリックします。
8. 保存したプロバイダーを開き、[モデルリクエストを検証](#verify-the-connection)します。

検出は完全な推論テストではありません。たとえば、Vertex AIは、選択したプロジェクトでモデルを呼び出す権限がなくても、パブリックモデルカタログを一覧表示できます。Azureデプロイメントの検出も、十分な推論権限がない状態で成功する可能性があります。

<!-- vale Datadog.headings = NO -->
### Azure AI Foundry {#azure-ai-foundry}
<!-- vale Datadog.headings = YES -->

Azure AI Foundryは、Azure統合のアプリ登録を使用します。これはAzure OpenAIとは別のアカウントタイプです。

プロバイダーを作成する前に、アプリ登録に以下を付与してください。

- **Monitoring Reader** を Azure サブスクリプションで付与し、デプロイメントを検出します。
- **Foundry User** (古いテナントでは **Azure AI User**) を Foundry リソースで付与し、モデルを呼び出します。

Azure ポータルで Foundry リソースを開き、[**Overview > JSON View > Resource ID**](概要 > JSON ビュー > リソース ID) を選択します。その値を{{< ui >}}Foundry resource ID{{< /ui >}}に入力します。形式は次のとおりです: 

```text
/subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<RESOURCE_GROUP>/providers/Microsoft.CognitiveServices/accounts/<RESOURCE_NAME>
```

末尾の `/projects/<PROJECT_NAME>` パスを含めずに、親リソース ID を使用します。`Microsoft.MachineLearningServices/workspaces` 配下のハブベースのプロジェクト ID はサポートされていません。

このフォームは、選択したアカウントとリソースに対する Azure CLI のロール割り当てコマンドを生成します。それらのロールを割り当てる権限を持つ Azure ID で実行します。ロールの変更が適用されるまで数分かかる場合があります。変更が有効になったら、検出と推論の両方を確認します。

### カスタムエンドポイント{#custom-endpoints}

OpenAI Chat Completions、OpenAI Responses、Anthropic Messages、または System One リクエストを受け入れるエンドポイントには、[**Custom Provider**](カスタムプロバイダー)を使用します。これらは、AI Gateway フォームで使用できる操作です。

カスタムエンドポイントは、ベアラー API キーで認証します。アカウントエディターの {{< ui >}}Provider{{< /ui >}} フィールドは、デフォルトのベース URL を設定するためだけに使用されます。AI Gateway は、これをリクエスト形式や認証方法の選択には使用しません: ステップ 6 の {{< ui >}}Supported operations{{< /ui >}} でリクエスト形式を選択します。

1. アカウントセレクターで、{{< ui >}}+ Add new account{{< /ui >}} > {{< ui >}}Custom Provider{{< /ui >}} を選択します。
2. {{< ui >}}Name{{< /ui >}} を入力し、{{< ui >}}Provider{{< /ui >}} ラベルを選択します。アカウントエディターでは、OpenAI、Anthropic、Gemini、Azure OpenAI、`AWS Bedrock`、[Custom](カスタム)を選択できます。実際のリクエスト形式は、ステップ 6 で個別に選択します。
3. {{< ui >}}Base URL{{< /ui >}} を、必要なベースパスを含む HTTPS API ベース URL (例: `https://llm.example.com/v1`)に設定します。AI Gateway は `GET <BASE_URL>/models` を呼び出してモデルを検出するため、エンドポイントは OpenAI の [List models](https://platform.openai.com/docs/api-reference/models/list) API を実装し、`{"object": "list", "data": [{"id": "<MODEL_ID>", ...}]}` を返す必要があります。そうでない場合は、[モデルを手動で追加します](#add-a-model-manually)。
4. アップストリームの {{< ui >}}API Key{{< /ui >}} を入力します。{{< ui >}}Authentication{{< /ui >}} セレクターが表示されている場合は、この設定では {{< ui >}}API key{{< /ui >}} を選択します。
5. エンドポイントで必要な {{< ui >}}Custom Headers{{< /ui >}} を追加し、{{< ui >}}Save{{< /ui >}} をクリックします。
6. AI Gateway プロバイダーフォームに戻り、保存したアカウントを選択します。{{< ui >}}Supported operations{{< /ui >}} で、このエンドポイントが受け入れるリクエスト形式を選択します。
7. モデルの検出結果と手動で追加したモデルを確認し、プロバイダーの作成を完了します。

選択した操作は、検出されたモデルと新たに手動で追加したモデルのデフォルトになります。操作を宣言しても、アップストリームのエンドポイントがその操作に対応するようになるわけではありません。アプリケーションが必要とする各リクエスト形式をテストします。

## リクエスト内のモデルを特定します{#identify-models-in-requests}

AI Gateway は、呼び出し元向けのモデル識別子とアップストリームに送信する識別子を区別します: 

| 設定 | 目的 | 例 |
|---|---|---|
| プロバイダースラッグ | AI Gateway プロバイダーアカウントを識別します。| `production-openai` |
| モデル ID | その AI Gateway プロバイダー内のモデルを識別します。| `approved-model` |
| プロバイダーモデル ID | アップストリームのモデルまたはデプロイメントを識別します。空白の場合は、**モデル ID** がデフォルトとして使用されます。| `deployment-name` |

これらの例の値について、アプリケーションは以下を送信します。

```json
{"model": "production-openai/approved-model"}
```

AI Gateway は、アップストリームのモデル識別子として `deployment-name` を送信します。アップストリームの識別子単体ではなく、AI Gateway カタログの完全な `<PROVIDER_SLUG>/<MODEL_ID>` を使用します。

### モデルの手動追加{#add-a-model-manually}

AI Gateway は、プロバイダーのモデルリストからモデルを検出します。プロバイダーが提供するモデルがそのリストにない場合は、モデルを手動で追加します。例えば、OpenAI は Codex が自動レビューに使用するモデル `codex-auto-review` を提供していますが、モデル API には掲載していません。

1. プロバイダーの {{< ui >}}Models{{< /ui >}} ステージで、{{< ui >}}Manually add model{{< /ui >}} の下にある {{< ui >}}Add model{{< /ui >}} をクリックします。
2. プロバイダー内で一意の {{< ui >}}Model ID{{< /ui >}} を入力します。
3. Model ID と異なる場合は、{{< ui >}}Provider model ID{{< /ui >}} を入力します。Vertex AI の場合、このフィールドは {{< ui >}}Provider resource path{{< /ui >}} で、パブリッシャーモデルパスを指定します。AI Gateway はプロバイダーの接続設定からプロジェクトとロケーションを追加するため、これらは含めません: 

   ```text
   publishers/google/models/<PUBLISHER_MODEL_ID>
   ```

4. アップストリームモデルが受け入れるサポート対象の操作を選択し、プロバイダーを保存します。
5. プロバイダーの {{< ui >}}Models{{< /ui >}} セクションでモデルの有効状態を確認し、[Model catalog](モデルカタログ)で価格を確認します。リクエストを送信して、マッピングを確認します。

手動入力では、アップストリームモデルへのアクセス権も、呼び出し元に対するAI Gatewayへのアクセス権も付与されません。テストする前に両方を構成します。

## 接続の確認{#verify-the-connection}

1. 保存されたプロバイダーを開きます。{{< ui >}}How to call this provider{{< /ui >}} でモデルとリクエスト形式を選択し、生成された例を表示します。
2. アプリケーションの Datadog 認証情報と、正しい [Datadog サイト][providers-8]用の AI Gateway エンドポイントを使用して例を実行します。Chat Completions をサポートするモデルの場合: 

   ```shell
   curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/chat/completions" \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
     -d '{
       "model": "<PROVIDER_SLUG>/<MODEL_ID>",
       "messages": [{"role": "user", "content": "Reply with hello."}]
     }'
   ```

3. Confirm a successful model response. Click {{< ui >}}View in Traces{{< /ui >}} and find the matching AI Gateway request by timestamp, caller, provider, and model.
4. Confirm the served destination and token usage. If the request succeeds but spend is missing, check model pricing separately.
5. Repeat with each operation the application uses. Success with one API does not verify another API, region, or model.

## Use subscription providers 

{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
サブスクリプションプロバイダーはプレビュー版です。組織でこれらを有効にするには、カスタマーサクセスマネージャーに連絡してください。
{{< /callout >}}

サブスクリプションプロバイダーを使用すると、ユーザーは API キーの代わりに、自身の Claude または ChatGPT のサブスクリプションを使って AI Gateway 経由で Claude Code と Codex を実行できます。各ユーザーは自身のアカウントでコーディングエージェントにサインインし、Anthropic または OpenAI がそのユーザーのサブスクリプションに利用料金を請求します。AI Gateway はアクセスポリシーとレート制限を適用し、各リクエストを送信した Datadog ユーザーに紐付け、そのリクエストを Agent Observability に記録します。

サブスクリプションプロバイダーは、以下のコーディングエージェントをサポートしています。

| コーディングエージェント | ベンダー | 必要なサブスクリプション |
|---|---|---|
| Claude Code | Anthropic | Claude Pro、Max、Team、または Enterprise |
| Codex | OpenAI | Codex を含む ChatGPT プラン |

**注**: Anthropic Console API 認証情報では、Claude サブスクリプションにアクセスできません。Anthropic API キーを使用して送信したリクエストは、トークンごとに課金されます。

各ユーザーは、API キーやアプリケーションキーではなく、`dd-application-key` ヘッダーに指定した自身の Datadog [パーソナルアクセストークン][subscription-1]を使用して AI Gateway に認証します。ヘッダーの仕組みの詳細については、[リクエストの認証](/ai_gateway/requests/#authenticate-requests) セクションを参照してください。

### サブスクリプションプロバイダーの作成{#create-a-subscription-provider}

1. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Models{{< /ui >}} > {{< ui >}}Provider accounts{{< /ui >}}][subscription-2] に移動し、{{< ui >}}New provider account{{< /ui >}} をクリックします。
2. {{< ui >}}Details{{< /ui >}} ステップで、{{< ui >}}Use each person's own subscription instead of an integration account{{< /ui >}} を選択します。この設定は、プロバイダーを作成した後に変更することはできません。
3. {{< ui >}}Vendor{{< /ui >}} で、Claude Code の場合は {{< ui >}}Anthropic{{< /ui >}} を、Codex の場合は {{< ui >}}OpenAI{{< /ui >}} を選択します。両方のコーディングエージェントに対応するには、ベンダーごとにサブスクリプションプロバイダーを作成します。
4. プロバイダー名と一意のスラッグを入力します。Claude Code と Codex は、このプロバイダーにリクエストをルーティングするために、`x-ai-gateway-provider` ヘッダーでこのスラッグを送信します。
5. 任意: {{< ui >}}Models{{< /ui >}} ステップでモデルを追加すると、コスト見積もり用のカスタム価格を設定したり、特定のモデルへのアクセスを制限したりできます。モデルを追加しない場合、ユーザーはサブスクリプションに含まれるすべてのモデルを使用できます。
6. {{< ui >}}Access{{< /ui >}} ステップで、プロバイダーを使用できるユーザーを選択します。[サブスクリプションプロバイダーへのアクセス権を付与する](#grant-access-to-a-subscription-provider)を参照してください。
7. 設定を確認し、{{< ui >}}Create provider{{< /ui >}} をクリックします。

プロバイダーを作成したら、開いて Claude Code の設定または Codex の構成をコピーします。

### サブスクリプションプロバイダーへのアクセス権の付与 {#grant-access-to-a-subscription-provider}

サブスクリプションプロバイダーを使用するには、[デフォルトポリシー](/ai_gateway/access_control/#default-policy)または[アクセスポリシー](/ai_gateway/access_control/#access-policies)を通じてユーザーにアクセス権を付与する必要があります。プロバイダーを作成する際に、プロバイダーの{{< ui >}}Access{{< /ui >}}ステップでアクセス権を付与します。後からアクセス権を付与するには、[{{< ui >}}Policies{{< /ui >}} > {{< ui >}}Org defaults{{< /ui >}}][subscription-5] または [{{< ui >}}Policies{{< /ui >}} > {{< ui >}}Model access{{< /ui >}}][subscription-4] に移動します。アクセス権の対象となるモデルを選択します: 

- {{< ui >}}All models{{< /ui >}}: 各ユーザーのサブスクリプションに含まれるすべてのモデル。ポリシーでは、個々のモデルではなくプロバイダー自体を選択します。
- {{< ui >}}Specific models{{< /ui >}}: 選択したモデルのみ。ユーザーのサブスクリプションにさらに多くのモデルが含まれていても同様です。このオプションは、プロバイダーにモデルを追加した後に表示されます。ポリシーでは、個々のモデルを選択します。

ユーザーのアクセス権の範囲外にあるモデルへのリクエストは、`no_permitted_target` エラーコードと `access denied: model "<PROVIDER_SLUG>/<MODEL_ID>" is not allowed by your access policies` というメッセージを伴う HTTP `403` を返します。

### Claude Code のセットアップ {#set-up-claude-code}

Claude Code の接続先を AI Gateway に設定し、Claude アカウントでサインインします: 

<div class="alert alert-warning">サインインする前に、 <code>ANTHROPIC_API_KEY</code> および <code>ANTHROPIC_AUTH_TOKEN</code> を環境と Claude Code の設定から解除し、 <code>apiKeyHelper</code> 設定を削除します。管理対象の設定を含む、すべての設定元を確認します。これらの認証情報ソースは、サブスクリプションでのサインインを上書きする可能性があります。Anthropic API キーを使用して送信したリクエストには、トークン単位で料金が発生します。</div>

1. 以下を Claude Code のユーザー設定ファイル `~/.claude/settings.json` に追加します。ソース管理にコミットするプロジェクト設定ファイルには追加しないでください。`<PERSONAL_ACCESS_TOKEN>` を Datadog の[パーソナルアクセストークン][subscription-1]に、`<PROVIDER_SLUG>` を Anthropic サブスクリプションプロバイダーのスラッグに置き換えます。

   ```json
   {
     "env": {
       "ANTHROPIC_BASE_URL": "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai",
       "ANTHROPIC_CUSTOM_HEADERS": "dd-application-key: <PERSONAL_ACCESS_TOKEN>\nx-ai-gateway-provider: <PROVIDER_SLUG>"
     }
   }
   ```

   AI Gateway reads your personal access token from the `dd-application-key` header and removes the token before it forwards the request to Anthropic. The `x-ai-gateway-provider` header routes every request to the subscription provider. For more about these headers, see the [Authenticate requests](/ai_gateway/requests/#authenticate-requests) section.

   To use environment variables instead, set `ANTHROPIC_BASE_URL` and `ANTHROPIC_CUSTOM_HEADERS`, with each header in `ANTHROPIC_CUSTOM_HEADERS` on its own line.

2. Start Claude Code, run `/login`, and sign in with your Claude account (not an Anthropic Console account).

To run Claude Code without an interactive sign-in, run `claude setup-token`, then set the `CLAUDE_CODE_OAUTH_TOKEN` environment variable to the token that it prints. Store the token as a secret.

### Set up Codex 

Add AI Gateway as a model provider in Codex, then sign in with your ChatGPT account:

1. Add the following to your Codex configuration file, `~/.codex/config.toml`. Place `model_provider` before the first table in the file. Replace `<PROVIDER_SLUG>` with the slug of the OpenAI subscription provider.

   ```toml
   model_provider = "datadog"

   [model_providers.datadog]
   name = "Datadog AI Gateway"
   base_url = "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1"
   wire_api = "responses"
   requires_openai_auth = true
   env_http_headers = { "DD-APPLICATION-KEY" = "DD_PAT" }
   http_headers = { "x-ai-gateway-provider" = "<PROVIDER_SLUG>" }
   ```

   With `requires_openai_auth = true`, Codex sends your ChatGPT credentials in the `Authorization` header. Codex reads your personal access token from the `DD_PAT` environment variable and sends it in the `dd-application-key` header. AI Gateway removes the token before it forwards the request. For more about these headers, see the [Authenticate requests](/ai_gateway/requests/#authenticate-requests) section.

2. Set the `DD_PAT` environment variable to your Datadog [personal access token][subscription-1].
3. Run `codex login` and sign in with your ChatGPT account. To sign in from another device, such as your phone, run `codex login --device-auth`.

### Verify subscription traffic 

1. Send a prompt from Claude Code or Codex.
2. Go to [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][subscription-3] and find the request under the subscription provider. To inspect its span, click a bar and select {{< ui >}}View traces{{< /ui >}}, or click a row in a ranking.
3. Confirm that the usage appears on the usage page of your Claude or ChatGPT plan.

### How AI Gateway handles subscription traffic 

- **Billing**: Anthropic or OpenAI bills each request to the subscription of the user who sent it. A subscription provider has no integration account, so AI Gateway never sends your organization's provider credentials with subscription traffic.
- **Models**: Without models on the provider, the vendor decides which models each user can use, based on their plan. Claude Code and Codex show their built-in model lists, which can include models that a user's access does not allow.
- **Cost**: Traces record an API-equivalent cost for models with a price, using any custom price you set. Models you don't add to the provider have no price and are recorded as unpriced. The recorded cost is not your subscription bill.
- **Budgets**: [Budgets](/ai_gateway/spend_controls/#set-budgets) don't count or block subscription traffic. If you select {{< ui >}}Track existing usage for current period{{< /ui >}} when you create a budget, its starting spend can include earlier subscription traffic.
- **Rate limits**: A [rate limit](/ai_gateway/spend_controls/#set-rate-limits) that matches subscription traffic counts it together with other matching traffic. In Enforce mode, the rate limit rejects subscription requests over the limit.
- **Routing rules**: A [routing rule](/ai_gateway/routing/) cannot include a subscription provider, and a destination for a [model served by any provider](/ai_gateway/routing/#model-served-by-any-provider) skips subscription providers. Instead, Claude Code and Codex pin the provider with the `x-ai-gateway-provider` header.
- **Request formats**: An Anthropic subscription provider serves only Anthropic Messages, including token counting. An OpenAI subscription provider serves only OpenAI Responses, and sends requests to ChatGPT, not to the OpenAI API. A request in another format returns HTTP `400` with the `unsupported_operation` error code. AI Gateway never sends a subscription sign-in to another vendor.
- **Credentials**: AI Gateway does not check which vendor credential a client sends to a subscription provider. If a client sends an API key, such as `ANTHROPIC_API_KEY`, the vendor bills that key per token.
- **Activity**: On the [{{< ui >}}Overview{{< /ui >}}][subscription-3] page, subscription traffic appears with all other traffic. Filter by the subscription provider to see it separately. A vendor `401` or `429` response, such as for an expired sign-in or an exceeded plan limit, counts as a provider error.

### Troubleshoot subscription providers 

To check your setup without using a subscription, send a request without a sign-in to an Anthropic subscription provider. This request checks your personal access token, the provider slug, and access. Replace `<MODEL_ID>` with a Claude model ID that your access allows:

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/messages" \
  -H "Content-Type: application/json" \
  -H "anthropic-version: 2023-06-01" \
  -H "dd-application-key: <PERSONAL_ACCESS_TOKEN>" \
  -H "x-ai-gateway-provider: <PROVIDER_SLUG>" \
  -d '{"model": "<MODEL_ID>", "max_tokens": 16, "messages": [{"role": "user", "content": "Woof!"}]}'
```

If your setup is correct, Anthropic returns HTTP `401` with an `authentication_error`. This response is expected: AI Gateway accepted and forwarded the request, and Anthropic rejected it because the request has no subscription credentials. You are not billed for the request.

| Symptom | Cause | Fix |
|---|---|---|
| The subscription option doesn't appear, or creating the provider returns HTTP `403` with `subscription_providers_disabled`. | Subscription providers are not enabled for your organization. | Contact your Customer Success Manager. |
| A request returns HTTP `403` with `no_permitted_target`. | The user's access does not include the provider or the model. | Grant access to the whole provider or to the model. See [Grant access to a subscription provider](#grant-access-to-a-subscription-provider). |
| Claude Code shows `Failed to authenticate.` followed by `access denied: model "<PROVIDER_SLUG>/<MODEL_ID>" is not allowed by your access policies`. | AI Gateway denied the model. Claude Code adds `Failed to authenticate.` to every `403` response, so the error is not a sign-in problem. | Grant access to the model or to the whole provider. |
| A request returns HTTP `400` with `model_not_found`. | The `x-ai-gateway-provider` slug doesn't match a configured provider. | Check the slug on the provider's page. |
| A request returns HTTP `400` with `unsupported_operation`. | The request used an API that the subscription provider doesn't serve. | Use Anthropic Messages with an Anthropic subscription provider, and OpenAI Responses with an OpenAI subscription provider. |
| Anthropic or OpenAI returns HTTP `401` during a session. | The subscription sign-in is missing or expired. | Sign in again: run `/login` in Claude Code, or run `codex login`. |
| Usage is billed per token instead of to the subscription. | Claude Code sends an API credential from `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, or `apiKeyHelper`. | Remove the setting, then sign in with `/login`. |
| Saving a routing rule fails with `is a subscription provider, which callers reach by pinning it rather than through a routing rule`. | Routing rules cannot include a subscription provider. | Remove the provider from the rule. Claude Code and Codex pin the provider with the `x-ai-gateway-provider` header. |
| Codex logs `failed to refresh available models`. | AI Gateway does not return Codex's model list. | No action is needed. Codex uses its built-in model list. |

## Manage providers 

AI Gateway supports these model families on each provider. It also supports custom OpenAI-compatible endpoints.

| Model family | OpenAI | Anthropic | Google Cloud Vertex AI | Amazon Bedrock | Azure OpenAI |
|---|:---:|:---:|:---:|:---:|:---:|
| OpenAI GPT | {{< X >}} | | | {{< X >}} | {{< X >}} |
| Anthropic Claude | | {{< X >}} | {{< X >}} | {{< X >}} | |
| Gemini | | | {{< X >}} | | |

Gemini モデルは、Google Cloud Vertex AI プロバイダー経由でのみ利用できます。AI Gateway は、Gemini API (`generativelanguage.googleapis.com`) をプロバイダーとしてサポートしておらず、Vertex AI 上の Gemini Interactions API もサポートしていません。

リストからプロバイダーを開き、接続、モデル、生成されたリクエスト、トラフィックを確認します。{{< ui >}}Edit provider{{< /ui >}} をクリックして、表示名またはモデル設定を変更します。アクセスポリシーを使用して、呼び出し元のアクセス権を管理します。

プロバイダーを作成した後は、スラッグ、プロバイダータイプ、統合アカウント、および接続設定を変更することはできません。別の統合アカウントまたはスラッグに移行するには、新しいプロバイダーを作成して検証し、依存するアプリケーションとルーティングルールを更新します。プロバイダーを削除する前に、確認画面に表示される依存関係への影響を確認します。決定モデルは、スマートルーティングルールの宛先を選択します。ルールでこのプロバイダーを決定モデルとして使用している場合は、プロバイダーを削除する前に別の決定モデルを選択します。

### 接続の問題の診断 {#diagnose-connection-problems}

| 症状 | 確認 |
|---|---|
| アカウントが見つからないか、利用できません。| 同じ Datadog 組織に保存され、統合で有効になっており、このワークロードで利用できることを確認します。|
| モデルの検出に失敗します。| プロバイダーのステータス詳細を開きます。アップストリームのステータスと推奨される修正方法を確認し、利用可能な場合は {{< ui >}}Open integration{{< /ui >}} を使用して認証情報を更新します。|
| モデルの検出は成功しますが、推論は失敗します。| アップストリームの呼び出し権限、モデルの承認、デプロイ構成、リージョン、プロジェクトを確認します。Foundry の場合は、両方の Azure ロールを確認します。|
| 誤ったモデルが要求されています。| AI Gateway Model ID を、アップストリームの Provider model ID または Vertex のリソースパスと比較します。|
| AI Gateway が HTTP `401` または `403` を返します。| `ai_gateway_usage`、認証情報のスコープ、要求されたモデルまたはルートのアクセスポリシーを確認します。|
| ある形式のリクエストが失敗します。| モデルがサポートする操作とアップストリームエンドポイントの機能を確認します。|

モデルの同期または AI Gateway へのリクエストの後に、プロバイダーのステータスが更新されます。タイムスタンプとエラーの詳細を確認し、接続を修正した後に実際のリクエストで検証します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[providers-1]: /ai_gateway/getting_started/#prerequisites
[providers-2]: /ai_gateway/requests/#authenticate-requests
[providers-3]: /integrations/google_cloud_platform/
[providers-4]: /integrations/azure/
[providers-5]: https://app.datadoghq.com/llm/gateway/providers
[providers-6]: https://app.datadoghq.com/llm/gateway/model-catalog
[providers-7]: /ai_gateway/access_control/
[providers-8]: /getting_started/site/
[providers-9]: /account_management/rbac/permissions/#integrations
[subscription-1]: /account_management/personal-access-tokens/
[subscription-2]: https://app.datadoghq.com/llm/gateway/providers
[subscription-3]: https://app.datadoghq.com/llm/gateway
[subscription-4]: https://app.datadoghq.com/llm/gateway/access
[subscription-5]: https://app.datadoghq.com/llm/gateway/governance/general
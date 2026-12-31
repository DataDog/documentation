---
aliases:
- /ja/llm_observability/evaluations/custom_llm_as_a_judge_evaluations/connect_to_account/
- /ja/llm_observability/configure/evaluations/llm_as_a_judge_evaluations/connect_to_account/
description: 判定用 LLM(大規模言語モデル) を使用した評価に対応するための LLM プロバイダーアカウントへの接続方法
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: ドキュメント
  text: カスタム LLM-as-a-judge 評価機能について
title: LLM プロバイダーアカウントの接続
---
bring-your-own-key (BYOK) 評価に使用する LLM プロバイダーを設定します。この手順は 1 回だけ完了すれば済みます。

{{< tabs >}}
{{% tab "OpenAI" %}}

<div class="alert alert-danger">HIPAA(医療保険の相互運用性と説明責任に関する法律) の適用を受ける場合、ビジネスアソシエイト契約 (BAA) の対象であり、HIPAA 準拠のすべての要件を満たす OpenAI アカウントにのみ接続するよう確認する責任があります。</div>

OpenAI API キーを使用して、OpenAI アカウントを Agent Observability に接続します。

1. Datadog で、[{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1] に移動します。
1. OpenAI タイルの {{< ui >}}Connect{{< /ui >}} を選択します。
1. タイル上の指示に従います。
   - OpenAI API キーを入力します。このキーに {{< ui >}}model capabilities{{< /ui >}} の {{< ui >}}write{{< /ui >}} 権限があることを確認してください。
1. {{< ui >}}Use this API key to evaluate your LLM applications{{< /ui >}} を有効にします。
1. Agent Observability では、選択したモデルで `complete/chat` API エンドポイントが利用可能である必要があります。どのモデルがこのエンドポイントをサポートしているかについての詳細は、[OpenAI のモデル概要ページ][3] を参照してください。

{{< img src="llm_observability/configuration/openai-tile.png" alt="Agent Observability の OpenAI 設定タイル。OpenAI の設定と OpenAI API キーの入力手順を記載しています。" style="width:100%;" >}}

Agent Observability は、OpenAI の[データレジデンシー][2]をサポートしていません。

[1]: https://app.datadoghq.com/llm/settings/integrations
[2]: https://platform.openai.com/docs/guides/your-data#which-models-and-features-are-eligible-for-data-residency
[3]: https://developers.openai.com/api/docs/models
{{% /tab %}}
{{% tab "Azure OpenAI" %}}

<div class="alert alert-danger">HIPAA の適用を受ける場合、ビジネスアソシエイト契約 (BAA) の対象であり、HIPAA 準拠のすべての要件を満たす Azure OpenAI アカウントにのみ接続するよう確認する責任があります。</div>

OpenAI API キーを使用して、Azure OpenAI アカウントを Agent Observability に接続します。Datadog では、評価に `GPT-4o mini` モデルを使用することを強く推奨しています。選択したモデルバージョンは[構造化出力][8]をサポートしている必要があり、Chat Completions API が利用可能である必要があります。[互換性のあるモデルの全リスト][9]を参照します。

1. Datadog で、[{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1] に移動します。
1. Azure OpenAI タイルの {{< ui >}}Connect{{< /ui >}} を選択します。
1. タイル上の指示に従います。
   - Azure OpenAI API キーを入力します。このキーに {{< ui >}}model capabilities{{< /ui >}} の {{< ui >}}write{{< /ui >}} 権限があることを確認してください。
   - 統合を完了するには、リソース名、デプロイメント ID、API バージョンを入力します。

{{< img src="llm_observability/configuration/azure-openai-tile.png" alt="Agent Observability の Azure OpenAI 設定タイル。Azure OpenAI の設定、および API キー、リソース名、デプロイメント ID、API バージョンの入力手順を記載しています。" style="width:100%;" >}}

[1]: https://app.datadoghq.com/llm/settings/integrations
[8]: https://learn.microsoft.com/en-us/azure/ai-foundry/openai/how-to/structured-outputs
[9]: https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/models-sold-directly-by-azure?tabs=global-standard-aoai%2Cglobal-standard&pivots=azure-openai
{{% /tab %}}
{{% tab "Anthropic" %}}

<div class="alert alert-danger">HIPAA の適用を受ける場合、ビジネスアソシエイト契約 (BAA) の対象であり、HIPAA 準拠のすべての要件を満たす Anthropic アカウントにのみ接続するよう確認する責任があります。</div>

Anthropic API キーを使用して、Anthropic アカウントを Agent Observability に接続します。

1. Datadog で、[{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1] に移動します。
1. Anthropic タイルの {{< ui >}}Connect{{< /ui >}} を選択します。
1. タイル上の指示に従います。
   - Anthropic API キーを入力します。このキーに {{< ui >}}model capabilities{{< /ui >}} の {{< ui >}}write{{< /ui >}} 権限があることを確認してください。

{{< img src="llm_observability/configuration/anthropic-tile.png" alt="Agent Observability の Anthropic 設定タイル。Anthropic の設定、および Anthropic API キーの入力手順を記載しています。" style="width:100%;" >}}

[1]: https://app.datadoghq.com/llm/settings/integrations
{{% /tab %}}
{{% tab "Amazon Bedrock" %}}

<div class="alert alert-danger">HIPAA の適用を受ける場合、ビジネスアソシエイト契約 (BAA) の対象であり、HIPAA 準拠のすべての要件を満たす Amazon Bedrock アカウントにのみ接続するよう確認する責任があります。</div>

AWS アカウントを使用して、Amazon Bedrock アカウントを Agent Observability に接続します。

1. Datadog で、[{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1] に移動します。
1. Amazon Bedrock タイルで {{< ui >}}Connect{{< /ui >}} を選択します。
1. タイル上の指示に従います。

   {{< img src="llm_observability/configuration/amazon-bedrock-tile.png" alt="Agent Observability の Amazon Bedrock 設定タイル。Amazon Bedrock の設定手順を記載しています。" style="width:100%;" >}}

4. 評価を実行するには、{{< ui >}}Invoke models from Amazon Bedrock{{< /ui >}} ロールを必ず設定してください。InvokeModel アクションの詳細については、[Amazon Bedrock API リファレンスドキュメント][2]を参照してください。


   {{< img src="llm_observability/configuration/amazon-bedrock-tile-step-2.png" alt="Amazon Bedrock の設定における、統合アカウントへの権限の追加が必要な 2 番目のステップ。" style="width:100%;" >}}

[1]: https://app.datadoghq.com/llm/settings/integrations
[2]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_InvokeModel.html
{{% /tab %}}

{{% tab "GCP Vertex AI" %}}

<div class="alert alert-danger">HIPAA の適用を受ける場合、ビジネスアソシエイト契約 (BAA) の対象であり、HIPAA 準拠のすべての要件を満たす Google Cloud Platform アカウントにのみ接続するよう確認する責任があります。</div>

Google Cloud Platform アカウントを使用して、Vertex AI を Agent Observability に接続します。

1. Datadog で、[{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1] に移動します。
1. Google Cloud Vertex AI タイルで、{{< ui >}}Connect{{< /ui >}} をクリックして新しい GCP アカウントを追加するか、既存のアカウント一覧の横にある {{< ui >}}Configure{{< /ui >}} をクリックしてオンボーディングプロセスを開始します。
   - このページには、Datadog に接続されているすべての GCP アカウントが表示されます。ただし、Agent Observability でアカウントを使用するには、そのアカウントのオンボーディングプロセスを完了する必要があります。
1. オンボーディングの指示に従って、アカウントを設定します。
   - アカウントに[{{< ui >}}Vertex AI User{{< /ui >}}][2] ロールを追加し、[{{< ui >}}Vertex AI API{{< /ui >}}][3] を有効にします。

{{< img src="llm_observability/configuration/vertex-ai-pint.png" alt="Vertex AI のオンボーディングワークフロー。手順に従って、Agent Observability で使用するための適切な Vertex AI 権限を持つ GCP サービスアカウントを設定します。" style="width:100%;" >}}

**注**: 評価を実行する際、ロケーションセレクターでは、単一リージョン、マルチリージョン、グローバルのオプションを選択できます。各オプションの詳細については、[Google の Vertex AI のロケーションに関するドキュメント][4]を参照してください。

[1]: https://app.datadoghq.com/llm/settings/integrations
[2]: https://docs.cloud.google.com/vertex-ai/docs/general/access-control#aiplatform.user
[3]: https://console.cloud.google.com/apis/library/aiplatform.googleapis.com
[4]: https://docs.cloud.google.com/gemini-enterprise-agent-platform/resources/locations
{{% /tab %}}

{{% tab "Baseten" %}}

Baseten API キーを使用して、Baseten アカウントを Agent Observability に接続します。このキーは、Baseten Model APIs (`https://inference.baseten.co/v1`) を呼び出せる必要があります。専用デプロイメントはサポートされていません。

1. Datadog で、[{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1] に移動します。
1. Baseten タイルで {{< ui >}}Connect{{< /ui >}} を選択します。
1. タイル上の指示に従います。
   - Baseten API キーを入力します。

[1]: https://app.datadoghq.com/llm/settings/integrations
{{% /tab %}}

{{% tab "Fireworks AI" %}}

Fireworks AI API キーを使用して、Fireworks AI アカウントを Agent Observability に接続します。

1. Datadog で、[{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1] に移動します。
1. Fireworks AI タイルで {{< ui >}}Connect{{< /ui >}} を選択します。
1. タイル上の指示に従います。
   - Fireworks AI API キーを入力します。

[1]: https://app.datadoghq.com/llm/settings/integrations
{{% /tab %}}

{{% tab "Together AI" %}}

Together AI API キーを使用して、Together AI アカウントを Agent Observability に接続します。

1. Datadog で、[{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1] に移動します。
1. Together AI タイルで {{< ui >}}Connect{{< /ui >}} を選択します。
1. タイル上の指示に従います。
   - Together AI API キーを入力します。

[1]: https://app.datadoghq.com/llm/settings/integrations
{{% /tab %}}

{{% tab "カスタムプロバイダー" %}}
<div class="alert alert-danger">HIPAA の適用を受ける場合、ビジネスアソシエイト契約 (BAA) の対象であり、HIPAA 準拠のすべての要件を満たすカスタムプロバイダーにのみ接続するよう確認する責任があります。</div>

カスタムプロバイダーのエンドポイントは、[OpenAI API 仕様][2]と互換性がある必要があります。

ベース URL、認証方法、オプションのヘッダーを使用して、カスタムプロバイダーを Agent Observability に接続します。Datadog は、API キー、または ID プロバイダーからの短期間有効な OAuth 2.0 アクセストークンを使用して認証できます。

1. Datadog で、[{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][1]に移動します。
1. [{{< ui >}}Custom Provider for Agent Observability{{< /ui >}}] タイルを選択します。
1. [{{< ui >}}Configure{{< /ui >}}] タブをクリックし、[{{< ui >}}New{{< /ui >}}] をクリックしてプロバイダーを作成します。
1. タイルの指示に従います。
   - プロバイダーの名前を入力します。
   - プロバイダーを選択します。
   - ベース URL を入力します。
   - 認証方法を選択し、以下の説明に従って認証情報を入力します。
   - 必要に応じて、ヘッダーを追加します。

#### API キーによる認証 {#authenticate-with-an-api-key}

[{{< ui >}}API key{{< /ui >}}] を選択し、API キーを入力します。Datadog は、API キーを `Authorization: Bearer <API_KEY>` としてプロバイダーに送信します。

#### OAuth 2.0 クライアント認証情報による認証 {#authenticate-with-oauth-20-client-credentials}

<div class="alert alert-info">OAuth 2.0 クライアント認証情報による認証はプレビュー版です。アクセスをリクエストするには、Datadog 担当者にお問い合わせください。</div>

AI ゲートウェイなどの一部のプロバイダーは、ID プロバイダー(IdP)からの OAuth 2.0 アクセストークンを受け入れます。これらのプロバイダーの場合、Datadog は静的な API キーを使用する代わりに、[クライアント資格情報付与][3]を使用して短期間有効なトークンを取得できます。Datadog は、クライアント ID とクライアントシークレットを使用して、IdP のトークンエンドポイントに対して認証します。Datadog はアクセストークンを有効期限の少し前までキャッシュし、`Authorization: Bearer <ACCESS_TOKEN>` としてプロバイダーに送信します。クライアントシークレットは IdP のトークン URL にのみ送信され、プロバイダーには送信されません。

[{{< ui >}}OAuth 2.0 client credentials{{< /ui >}}] を選択し、以下を入力します。

- [{{< ui >}}Token URL{{< /ui >}}]: IdP のトークンエンドポイントです。HTTPSを使用する必要があります。
- {{< ui >}}Client ID{{< /ui >}}および [{{< ui >}}Client secret{{< /ui >}}]: IdP 内で Datadog を表すアプリケーションの認証情報です。
- {{< ui >}}Scope{{< /ui >}}(任意): プロバイダーが必要とするスペース区切りのスコープです。
- {{< ui >}}Audience{{< /ui >}}(任意): `audience` パラメーターを必要とする IdP にのみ使用します。

プロバイダーを保存すると、Datadog はアクセストークンを要求し、接続を検証するためにプロバイダーの `/models` エンドポイントを呼び出します。

クライアントシークレットをローテーションするには、IdP で新しいシークレットを生成し、Datadog で更新してから、古いシークレットを無効にします。Datadog のアクセス権を取り消すには、IdP でアプリケーションを無効にします。発行済みのアクセストークンは有効期限が切れるまで有効なため、トークンの有効期間は短く設定してください。

##### Okta の例 {#okta-example}

Okta のカスタム認可サーバーでクライアント資格情報付与を使用するには、この方式をサポートする Okta プランが必要です。

1. Okta で、{{< ui >}}Security{{< /ui >}} > {{< ui >}}API{{< /ui >}} > {{< ui >}}Authorization Servers{{< /ui >}} に移動し、オーディエンスがプロバイダーの検証する値と一致するカスタム認可サーバーを使用します。トークン URL は `<ISSUER>/v1/token` です。
1. 認可サーバーの [{{< ui >}}Scopes{{< /ui >}}] タブで、`gateway.invoke` などのプロバイダーアクセス用のスコープを追加します。Okta では、クライアント資格情報リクエストに少なくとも 1 つのスコープが必要です。
1. {{< ui >}}Applications{{< /ui >}} > {{< ui >}}Create App Integration{{< /ui >}} に移動し、[{{< ui >}}API Services{{< /ui >}}]、[{{< ui >}}Use Okta-generated client ID{{< /ui >}}] の順に選択します。
   - [{{< ui >}}Client Credentials{{< /ui >}}] で、[{{< ui >}}Client authentication{{< /ui >}}] を [{{< ui >}}Client secret{{< /ui >}}] に設定します。
   - [{{< ui >}}General Settings{{< /ui >}}] で、[{{< ui >}}Require Demonstrating Proof of Possession (DPoP) header in token requests{{< /ui >}}] をオフにします。
   - クライアント ID とクライアントシークレットをコピーします。
1. 認可サーバーの [{{< ui >}}Access Policies{{< /ui >}}] タブで、アプリケーションに割り当てるポリシーを追加し、{{< ui >}}Client Credentials{{< /ui >}} グラントタイプとステップ 2 のスコープを許可するルールを設定します。
1. Datadog で、トークン URL、クライアント ID、クライアントシークレット、スコープを入力します。[{{< ui >}}Audience{{< /ui >}}] は空のままにします。

[1]: https://app.datadoghq.com/llm/settings/integrations
[2]: https://platform.openai.com/docs/api-reference/introduction
[3]: https://datatracker.ietf.org/doc/html/rfc6749#section-4.4
{{% /tab %}}
{{< /tabs >}}

LLM プロバイダーが IP アドレスを制限している場合は、[Datadog の IP 範囲に関するドキュメント][2]にアクセスし、[`Datadog Site`] を選択して、`GET` URL をブラウザに貼り付け、[`webhooks`] セクションをコピーすることで、必要な IP 範囲を取得できます。

[1]: https://app.datadoghq.com/llm/settings/integrations
[2]: /ja/api/latest/ip-ranges/
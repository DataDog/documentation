---
description: プロバイダーを横断して AI 支出を一元的に把握し、コストデータを正規化して、使用量をユーザーやチームに紐付けます。
further_reading:
- link: /cloud_cost_management/
  tag: ドキュメント
  text: Cloud Cost Management
- link: /cloud_cost_management/setup/saas_costs
  tag: ドキュメント
  text: SaaS および AI のコスト
- link: /cloud_cost_management/allocation/custom_allocation_rules
  tag: ドキュメント
  text: カスタム割り当てルール
- link: /cloud_cost_management/ai_costs/ai_gateway_allocation
  tag: ドキュメント
  text: AI Gateway の割り当て
- link: /cloud_cost_management/allocation/tag_pipelines
  tag: ドキュメント
  text: タグパイプライン
- link: /cloud_cost_management/reporting
  tag: ドキュメント
  text: レポート作成
- link: /cloud_cost_management/cost_changes/monitors
  tag: ドキュメント
  text: クラウドコストモニター
- link: /cloud_cost_management/planning/budgets
  tag: ドキュメント
  text: 予算
- link: /cloud_cost_management/planning/forecasting
  tag: ドキュメント
  text: 予測
- link: https://www.datadoghq.com/blog/cloud-cost-management-ai-costs/
  tag: ブログ
  text: Datadog Cloud Cost Management を使用した、プロバイダーを横断する AI コストの帰属先の特定
- link: https://www.datadoghq.com/blog/making-agentic-token-costs-visible-in-production/
  tag: ブログ
  text: 本番環境におけるエージェント型 AI のトークンコストの可視化
- link: https://www.datadoghq.com/blog/cloud-cost-skill-bits-chat/
  tag: ブログ
  text: Bits Chat の Cloud Cost スキルを使用して、コストに関するあらゆる質問に迅速に回答する方法
- link: https://www.datadoghq.com/blog/how-datadog-saves-money-by-optimizing-ai-usage/
  tag: ブログ
  text: Datadog が AI 利用の最適化により毎月 100 万ドル以上を節約する方法
- link: https://www.datadoghq.com/blog/federal-agencies-ai-spend-cloud-cost-management/
  tag: ブログ
  text: '1 ドル AI 時代の先へ: 連邦機関が 2027 会計年度の更新に向けた根拠を構築する方法'
- link: https://www.datadoghq.com/blog/cursor-cloud-cost-management/
  tag: ブログ
  text: Datadog Cloud Cost Management を使用した Cursor のコスト管理
- link: https://www.datadoghq.com/blog/control-ai-costs-evaluate-ai-roi/
  tag: ブログ
  text: Datadog Cloud Cost Management を使用した AI コストの管理と AI の ROI の評価
title: AI コスト
---
## 概要 {#overview}

Cloud Cost Management の AI コスト機能は、FinOps チームやエンジニアリングチームに、Amazon Bedrock、Amazon SageMaker、Anthropic、Azure Foundry、ChatGPT Enterprise、Databricks Mosaic AI、GitHub Copilot、Google Gemini、Grok Build、Kiro、OpenAI、Snowflake AI、Vertex AI など、プロバイダーを横断した AI 支出を分析できる一元的な場所を提供します。AI の総支出を既存のクラウドインフラストラクチャのコストと並べて表示し、正規化されたタグで分析し、コストの異常を追跡し、最適化の機会を特定し、使用量をその発生元である特定のユーザーや API キーに帰属させます。

## 前提条件 {#prerequisites}

AI コストを使用するには、[Cloud Cost Management][1] に対して、以下のサポートされているプロバイダーのうち少なくとも 1 つを設定しておく必要があります。

| AI プロバイダー | 設定方法 |
|---|---|
| Amazon Bedrock | [AWSインテグレーション][2] |
| Amazon SageMaker | [AWS integration][2] |
| Anthropic (Enterprise and Platform) | [SaaS インテグレーション][3] |
| Azure Foundry (Models and Tools) | [Azure インテグレーション][18] |
| ChatGPT Enterprise | [SaaS インテグレーション][22] |
| Google Gemini  | [Google Cloud インテグレーション][4] |
| Kiro | [AWS インテグレーション][2] |
| OpenAI (Platform only)     | [SaaS インテグレーション][5] |
| Vertex AI  | [Google Cloud インテグレーション][4] |
| GitHub Copilot | [GitHub Copilot][15] |
| Grok Build | [Grok Build][16] |
| Databricks Mosaic AI     | [SaaS インテグレーション][19] |
| Snowflake AI | [SaaS インテグレーション][21] |

## AI コストサマリー {#ai-cost-summary}

AI プロバイダーを接続した後、[**Cloud Cost** > **Summarize** > **AI**][6] に移動して、AI コストサマリーページを表示します。

{{< img src="cloud_cost/ai_costs/ccm-ai-costs-overview.png" alt="1 か月間の日次支出傾向、上位の支出要因のリスト、および異常グラフを表示する AI コストサマリーダッシュボード。" responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

AI コストサマリーページでは、以下を提供します。

[- **Total AI Cost**](AI の総コスト): 選択した期間における AI コストの合計とコストの変化。
[- **Daily AI Cost**](日次 AI コスト): 選択した期間における、選択したプロバイダー全体の日次コストの推移。[**Filter to**](絞り込み先) ドロップダウンを使用して、グラフに表示するプロバイダーを指定します。
[- **Top Cost Drivers**](主なコスト要因): 最も多くの支出を発生させているモデル、プロジェクト、サービス、およびユーザー。
[- **Active AI Cost Anomalies**](進行中の AI コスト異常): 接続済みのすべてのプロバイダーにわたってプロアクティブに検出されたコストの[異常][7]。異常を選択すると、詳細やその他のアクションのオプションが表示されるサイドパネルが開きます。
[- **AI Cost Recommendations**](AI コストに関する推奨事項): 接続済みのすべてのプロバイダーにわたって提示されたコストに関する[推奨事項][17]と最適化の機会。推奨事項を選択すると、詳細や次のアクションのオプションが表示されるサイドパネルが開きます。
[- **AI Cost Dashboards**](AI コストダッシュボード): サポートされている各プロバイダー向けに、コストデータとトークン消費量、モデルの分布、ユーザー分析などの使用状況シグナルを組み合わせた、すぐに使えるダッシュボードテンプレート。

## 正規化された AI タグ {#normalized-ai-tags}

サポートされているすべてのプロバイダーからの AI コストデータは、一貫したタグセットに正規化されます。これらのタグを使用して、ダッシュボード、[モニター][8]、[予算][9]、[予測][10]、およびその他の Datadog ツール全体で AI 支出をフィルタリング、グループ化、比較し、支出計画を立てます。[Cloud Cost Explorer][11] を使用して、プロバイダーごとのロジックを記述することなく、プロバイダー間の支出をクエリして比較します。

サポートされているすべての AI プロバイダーで、以下のタグを利用できます。

| タグ名&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; | タグの説明 |
|---|---|
| `providername` | AI プロバイダー。|
| `ai_vendor` | コストが属する AI プロバイダーとプラン(例: `amazon_bedrock`、`anthropic_enterprise`、または `anthropic_platform`)。|
| `model` | AI モデルの識別子(例: `claude-opus-4-6`、`gpt-4.1`)。|
| `model_name` | 人が読んでわかるモデル名(例: `Claude Opus 4.6`)。|
| `token_direction` | サービスまたはアプリケーション内でトークンが消費（入力）されているか、生成（出力）されているか。|
| `token_category` | 消費されたトークンの具体的なカテゴリ`cached input``cache write``standard input``output`。|
| `project` | AI コストが属するプロジェクト、ワークスペース、または環境。|

## AI 支出の発生元への帰属 {#attribute-ai-spend-to-sources}

各プロバイダーは、AI 支出を、その支出の発生元であるユーザー、API キー、プロジェクト、その他のソースに帰属させるための独自のタグを報告します。Anthropic および OpenAI の場合、Datadog は設定不要の[すぐに使える(OOTB (out-of-the-box))割り当てルール][12]を通じてタグも追加します。

### プロバイダー固有のタグ {#provider-specific-tags}

[正規化された AI タグ](#normalized-ai-tags)に加えて、各プロバイダーは独自のタグセットを報告します。AI コストサマリーページでは、これらのタグを使用して、各プロバイダーの支出の内訳を表示、フィルタリング、グループ化します。ラベル列には、AI コストサマリーページでそのタグに使用される名前が表示されます。

{{< tabs >}}
{{% tab "Amazon Bedrock" %}}

| タグ | ラベル | 説明 |
|---|---|---|
| `model_name` | モデル | コストを発生させたモデルです。|
| `project` | プロジェクト | コストが帰属するプロジェクトです。|
| `aws_iam_principal_user` | IAM ユーザー | リクエストを行った IAM ユーザーです。|
| `aws_iam_principal_session_name` | IAM セッション名 | リクエストを行った IAM ロールセッションのセッション名です。|
| `aws_iam_principal_application_role` | IAM アプリケーションロール | リクエストを行うためにアプリケーションが引き受けた IAM ロールです。|

IAM プリンシパルタグは、[AWS Cost and Usage Report (CUR 2.0)][101] に IAM プリンシパルデータが含まれている場合にのみ利用可能です。

[101]: /ja/cloud_cost_management/setup/aws/?tab=cloudformation#configure-the-cost-and-usage-report-settings

{{% /tab %}}
{{% tab "Amazon SageMaker" %}}

| タグ | ラベル | 説明 |
|---|---|---|
| `sagemaker_resource_type` | リソースタイプ | コストを発生させた SageMaker リソースのタイプです(例: `app`)。|
| `sagemaker_resource_name` | リソース名 | コストを発生させた SageMaker リソースの名前です。|
| `sagemaker_app_type` | アプリタイプ | SageMaker アプリのタイプです。`sagemaker_resource_type`が`app`であるリソースでのみ利用可能です。|
| `sagemaker_app_name` | アプリ名 | SageMaker アプリの名前です。`sagemaker_resource_type`が`app`であるリソースでのみ利用可能です。|
| `sagemaker_component` | コンポーネント | コストを発生させた SageMaker コンポーネントです。 |

{{% /tab %}}
{{% tab "Anthropic" %}}

Anthropic は、プランごとに異なるタグセットを報告します。

**Anthropic Enterprise**

| タグ | ラベル | 説明 |
|---|---|---|
| `model_name` | モデル | コストを発生させたモデルです。|
| `user_email` | ユーザー | コストを発生させたユーザーのメールアドレスです。|
| `product` | 製品 | コストを発生させた Anthropic 製品です(例: `claude_code`)。|
| `context_window` | コンテキストウィンドウ | リクエストのコンテキストウィンドウサイズの範囲です(例: `tier_0-200k`または`tier_200k-1m`)。|
| `speed` | 速度 | リクエストの出力速度モードです。|

**Anthropic Platform**

| タグ | ラベル | 説明 |
|---|---|---|
| `model_name` | モデル | コストを発生させたモデルです。|
| `api_key_name` | API キー名 | リクエストを行った API キーの名前です。|
| `workspace_name` | ワークスペース | コストが帰属する Anthropic ワークスペースです。|
| `context_window` | コンテキストウィンドウ | リクエストのコンテキストウィンドウサイズの範囲です(例: `tier_0-200k`または`tier_200k-1m`)。|
| `service_tier` | サービスティア | リクエストを処理したサービスティアです(例: `Standard`)。|
| `cost_type` | コストタイプ | 課金の種類です(例: `tokens`)。|

**追加タグ**

以下の Anthropic タグは AI コスト概要ページには表示されませんが、Cloud Cost Management 全体でのフィルタリングやグループ化に使用できます。

| タグ | 説明 |
|---|---|
| `api_key_id` | リクエストを行った API キーの一意の識別子です。|
| `model` | `model_id`のエイリアスであり、使用状況メトリクスとの整合性を保つために提供されています。|
| `model_id` | 正規の Anthropic モデル識別子です(例: `claude-opus-4-6`)。|
| `org_id` | Anthropic 組織の一意の識別子です。|
| `org_name` | タグ正規化された Anthropic 組織名です。|
| `user_id` | コストを発生させたユーザーの一意の識別子です。|
| `user_name` | コストを発生させたユーザーの名前です。|
| `workspace_id` | Anthropic ワークスペースの一意の識別子です。 |

{{% /tab %}}
{{% tab "Azure Foundry" %}}

Azure Foundry の利用料金は、`Foundry Models` メーターカテゴリを対象とする Foundry Models と、その他のすべての AI メーターカテゴリを対象とする Foundry Tools に分割されます。

**Azure Foundry Models**

| タグ | ラベル | 説明 |
|---|---|---|
| `model_name` | モデル | コストを発生させたモデルです。|
| `resourcegroupname` | リソースグループ | そのコストが属する Azure リソースグループです。|
| `metercategory` | カテゴリ | その料金の Azure メーターカテゴリです(例: `Foundry Models`)。|
| `metersubcategory` | サブカテゴリ | その料金の Azure メーターサブカテゴリです。|

**Azure Foundry Tools**

| タグ | ラベル | 説明 |
|---|---|---|
| `resourcegroupname` | リソースグループ | そのコストが属する Azure リソースグループです。|
| `metercategory` | カテゴリ | その料金の Azure メーターカテゴリです(例: `Foundry Tools`または`Cognitive Services`)。|
| `metersubcategory` | サブカテゴリ | その料金の Azure メーターサブカテゴリです。 |

{{% /tab %}}
{{% tab "ChatGPT Enterprise" %}}

ChatGPT Enterprise のコストは概算です。

OpenAI の Costs API は、最終的な請求額ではなく、クレジット単位で価格が設定された利用分の概算米ドル額を含む利用コストを報告します。これらのコストは概算であるため、Datadog が Cloud Cost Management の料金を請求する際の支出額には算入されません。

| タグ | ラベル | 説明 |
|---|---|---|
| `model_name` | モデル | コストを発生させたモデルです。|
| `user_email` | ユーザー | コストを発生させたユーザーのメールアドレスです。|
| `product` | 製品 | コストを発生させた ChatGPT 製品です(例: `ChatGPT`、`codex`、または`Work`)。|
| `surface` | サーフェス | アクティビティが発生した ChatGPT サーフェスです(例: `chatgpt`、`codex`、または`Workspace Agents`)。|
| `agent_name` | エージェント | コストを発生させた Workspace Agent の名前です。Workspace Agents の利用時にのみ利用可能です。|
| `service_tier` | サービスティア | リクエストを処理したサービスティアです(例: `standard`または`codex_fast`)。|
| `reasoning` | 推論 | リクエストの推論負荷です(例: `low`、`medium`、または`high`)。|

**追加タグ**

以下の ChatGPT Enterprise タグは AI コスト概要ページには表示されませんが、Cloud Cost Management 全体でのフィルタリングやグループ化には利用できます。

| タグ | 説明 |
|---|---|
| `agent_id` | コストを発生させた Workspace Agent の一意の識別子です。|
| `billing_mode` | 利用分の価格がクレジット単位または米ドルで直接設定されたかどうかです(`credits`または`usd`)。|
| `client` | アクティビティが発生したクライアントです(例: `web`、`desktop_app`、または`cli`)。|
| `model` | OpenAI モデルの識別子です(例: `gpt-5.6-sol`)。|
| `organization_id` | OpenAI 組織の一意の識別子です。|
| `sku` | その料金の ChatGPT 課金 SKU です。|
| `user_id` | コストを発生させたユーザーの一意の識別子です。 |

{{% /tab %}}
{{% tab "Grok Build" %}}

| タグ | ラベル | 説明 |
|---|---|---|
| `model_name` | モデル | コストを発生させたモデルです。|
| `user_email` | ユーザー | コストを発生させたユーザーのメールアドレスです。|
| `max_mode` | Max Mode | リクエストで Grok Build の Max Mode が使用されたかどうかです。|
| `is_headless` | ヘッドレスモード | リクエストが Grok Build エディタを使用せず、ヘッドレスモードで実行されたかどうか。|
| `billing_group` | 請求グループ | ユーザーが属する Grok Build の請求グループ。|

{{% /tab %}}
{{% tab "Databricks Mosaic AI" %}}

| タグ | ラベル | 説明 |
|---|---|---|
| `billing_origin_product` | 請求元製品 | コストを発生させた Databricks 製品(例: `MODEL_SERVING` または `VECTOR_SEARCH`)。|
| `model_name` | モデル | コストを発生させたモデル。|
| `workspace_name` | ワークスペース | コストが属する Databricks ワークスペース。|

{{% /tab %}}
{{% tab "Gemini" %}}

| タグ | ラベル | 説明 |
|---|---|---|
| `model_name` | モデル | コストを発生させたモデル。|
| `project` | プロジェクト | コストが属する Google Cloud プロジェクト。|

{{% /tab %}}
{{% tab "GitHub Copilot" %}}

| タグ | ラベル | 説明 |
|---|---|---|
| `model_name` | モデル | コストを発生させたモデル。|
| `user_email` | ユーザー | コストを発生させたユーザーのメールアドレス。|
| `copilot_user` | GitHub ユーザー | コストを発生させたユーザーの GitHub ユーザー名。|
| `organization_name` | 組織 | コストが属する GitHub 組織。|
| `repository_name` | リポジトリ | コストが属する GitHub リポジトリ。|

`user_email` タグと `copilot_user` タグは、GitHub Costs インテグレーションが GitHub Enterprise アカウントに接続されている場合にのみ利用可能です。インテグレーションが単一の GitHub 組織に接続されている場合、Copilot のコストはユーザー別に内訳が表示されません。詳細については、[GitHub セットアップ手順][101]を参照してください。

**追加タグ**

以下の GitHub Copilot タグは AI コスト概要ページには表示されませんが、Cloud Cost Management 全体でのフィルタリングやグループ化に使用できます。

| タグ | 説明 |
|---|---|
| `copilot_user_email` | GitHub がユーザーについて報告するメールアドレスまたは SAML(セキュリティアサーションマークアップ言語)によるシングルサインオン ID です。|
| `copilot_user_email_source` | `copilot_user_email` のメールアドレスの取得元: 検証済みドメインのメールアドレスの場合は `verified_domain`、SAML によるシングルサインオン ID の場合は `saml_name_id`。|
| `copilot_user_name` | コストを発生させたユーザーの GitHub 表示名です。ユーザーが表示名を設定している場合にのみ利用可能です。|
| `model` | モデル選択モードを含む、GitHub が報告する Copilot モデル(例: `Auto: Claude Opus 4.6`)です。|

`user_email` は `copilot_user_email` を他の AI プロバイダーが使用するものと同じユーザータグにコピーし、`copilot_user_email` が別の形式の SAML によるシングルサインオン ID ではなくメールアドレスである場合にのみ設定されます。`copilot_user_name` はユーザーの表示名(例: `Jane Doe`)であり、`copilot_user` は GitHub ユーザー名(例: `jdoe`)です。

[101]: /ja/cloud_cost_management/setup/saas_costs/?tab=github#setup

{{% /tab %}}
{{% tab "Kiro" %}}

| タグ | ラベル | 説明 |
|---|---|---|
| `user_email` | ユーザー | Kiro サブスクリプションを保有する IAM Identity Center ユーザーのメールアドレス。|
| `plan` | プラン | Kiro のサブスクリプションプラン。サブスクリプションのコストにのみ設定されます。|

Kiro はユーザーごとのサブスクリプションとクレジットに対して請求するため、そのコストにはモデルタグやトークンタグは含まれません。

**追加タグ**

以下の Kiro タグは AI コスト概要ページには表示されませんが、Cloud Cost Management 全体でのフィルタリングやグループ化に利用できます。

| タグ | 説明 |
|---|---|
| `user_id` | Kiro サブスクリプションを保有するユーザーの IAM Identity Center ユーザー ID。|
| `user_name` | Kiro サブスクリプションを保有するユーザーの IAM Identity Center ユーザー名。|

`user_email` タグと `user_name` タグを使用するには、IAM Identity Center インスタンスをホストする AWS アカウントで[リソース収集][102]を有効にする必要があります。リソース収集が有効でない場合、Kiro のコストは `user_id` のみを基準に分類されます。

[102]: /ja/integrations/amazon_web_services/#resource-collection

{{% /tab %}}
{{% tab "OpenAI" %}}

| タグ | ラベル | 説明 |
|---|---|---|
| `model_name` | モデル | コストを発生させたモデル。|
| `user_email` | ユーザー | コストを発生させたユーザーのメールアドレス。|
| `project` | プロジェクト | コストが帰属する OpenAI プロジェクト。|
| `api_key_name` | API キー名 | リクエストを行った API キーの名前。|

**追加タグ**

以下の OpenAI タグは AI コスト概要ページには表示されませんが、Cloud Cost Management 全体でのフィルタリングやグループ化に利用できます。

| タグ | 説明 |
|---|---|
| `account_id` | OpenAI アカウントの一意の識別子。|
| `account_name` | OpenAI アカウントの名前。|
| `api_key_id` | リクエストを行った API キーの一意の識別子。|
| `batch` | リクエストが OpenAI Batch API を使用したかどうか。|
| `endpoint` | リクエストが送信された OpenAI API エンドポイント。|
| `model` | OpenAI モデルの識別子(例: `gpt-4.1`)。|
| `org_id` | OpenAI 組織の一意の識別子。|
| `project_id` | OpenAI プロジェクトの一意の識別子。|
| `project_name` | OpenAI プロジェクトの名前。|
| `user_id` | コストを発生させたユーザーの一意の識別子。 |

{{% /tab %}}
{{% tab "Snowflake AI" %}}

| タグ | ラベル | 説明 |
|---|---|---|
| `account_name` | アカウント | コストが帰属する Snowflake アカウント。 |

{{% /tab %}}
{{% tab "Vertex AI" %}}

| タグ | ラベル | 説明 |
|---|---|---|
| `model_name` | モデル | コストを発生させたモデル。|
| `project` | プロジェクト | コストが属する Google Cloud プロジェクト。 |

{{% /tab %}}
{{< /tabs >}}

### タグをチームにマッピングする{#map-tags-to-teams}

[Tag Pipelines][13]を設定して、プロバイダー固有のタグ(`user_email` など)をチーム、サービス、またはビジネスユニットにマッピングし、集計レポートを作成します: 

{{< img src="cloud_cost/ai_costs/ccm-tag-pipeline-ai-costs.png" alt="既存の参照テーブルを通じて user_email の値がチームの値にマッピングされている様子と、追加のタグマッピングオプションを示す [Tag Pipelines Rule Setup](タグパイプラインのルール設定)ページ。" responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

マッピング後、割り当てられた支出がプロバイダー固有のダッシュボードおよび[Cost Reports][14]に表示されます。

{{< img src="cloud_cost/ai_costs/ccm-anthropic-ai-cost-reporting.png" alt="日々のプロバイダー支出をチームとモデル名ごとに割り当てて示す積み上げ棒グラフと、支出の割り当ての概要リストが表示されたプロバイダー固有のダッシュボード。" responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

### 共有AIゲートウェイの支出を割り当てる{#allocate-shared-ai-gateway-spend}

チームが共有 AI ゲートウェイ経由で LLM(大規模言語モデル)リクエストを送信する場合、その支出をリクエストを送信したチーム、ユーザー、またはサービス間で分割できます。詳細については、[AI Gateway Allocation][20]を参照してください。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/cloud_cost_management/
[2]: /ja/cloud_cost_management/setup/aws
[3]: /ja/cloud_cost_management/setup/saas_costs/?tab=anthropic#configure-your-saas-accounts
[4]: /ja/cloud_cost_management/setup/google_cloud
[5]: /ja/cloud_cost_management/setup/saas_costs/?tab=openai#configure-your-saas-accounts
[6]: https://app.datadoghq.com/cost/summarize/ai-costs
[7]: /ja/cloud_cost_management/cost_changes/anomalies/
[8]: /ja/cloud_cost_management/cost_changes/monitors
[9]: /ja/cloud_cost_management/planning/budgets
[10]: /ja/cloud_cost_management/planning/forecasting
[11]: https://app.datadoghq.com/cost/explorer
[12]: /ja/cloud_cost_management/allocation/custom_allocation_rules/?tab=even
[13]: /ja/cloud_cost_management/allocation/tag_pipelines
[14]: /ja/cloud_cost_management/reporting
[15]: /ja/cloud_cost_management/setup/saas_costs/?tab=github#configure-your-saas-accounts
[16]: /ja/cloud_cost_management/setup/saas_costs/?tab=grokbuild#configure-your-saas-accounts
[17]: /ja/cloud_cost_management/recommendations
[18]: /ja/cloud_cost_management/setup/azure/?tab=terraform
[19]: /ja/cloud_cost_management/setup/saas_costs/?tab=databricks#configure-your-saas-accounts
[20]: /ja/cloud_cost_management/ai_costs/ai_gateway_allocation
[21]: /ja/cloud_cost_management/setup/saas_costs/?tab=snowflake#configure-your-saas-accounts
[22]: /ja/cloud_cost_management/setup/saas_costs/?tab=chatgptenterprise#configure-your-saas-accounts
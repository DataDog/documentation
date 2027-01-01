---
aliases:
- /ja/cloud_cost_management/saas_costs
disable_toc: false
further_reading:
- link: /cloud_cost_management/
  tag: ドキュメント
  text: クラウドコスト管理
- link: /cloud_cost_management/setup/aws
  tag: ドキュメント
  text: AWS の請求に関するインサイトを取得する
- link: /cloud_cost_management/setup/azure
  tag: ドキュメント
  text: Azure の請求に関するインサイトを取得する
- link: /cloud_cost_management/setup/google_cloud
  tag: ドキュメント
  text: Google Cloud の請求に関するインサイトを取得する
- link: /cloud_cost_management/setup/oracle
  tag: ドキュメント
  text: Oracle の請求に関するインサイトを取得する
- link: /cloud_cost_management/setup/custom
  tag: ドキュメント
  text: カスタムコストに関するインサイトを取得する
- link: https://www.datadoghq.com/blog/total-cost-of-service-ownership-ccm/
  tag: ブログ
  text: サービスにかかるクラウドと SaaS のコストを迅速かつ包括的に分析する
- link: https://www.datadoghq.com/blog/cursor-cloud-cost-management/
  tag: ブログ
  text: Datadog Cloud Cost Management で Cursor のコストを管理する
title: SaaSおよびAIコスト
---
## 概要 {#overview}

SaaSおよびAIコストを使用すると、Datadogでクラウドコストデータに関連付けられたアカウントを構成することで、**プロバイダーから直接**コストデータを送信できます。

{{< card-grid >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=snowflake#configure-your-saas-accounts" src="integrations_logos/snowflake_small.svg" alt="snowflake" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=databricks#configure-your-saas-accounts" src="integrations_logos/databricks_small.svg" alt="databricks" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=openai#configure-your-saas-accounts" src="integrations_logos/openai_small.svg" alt="openai" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=anthropic#configure-your-saas-accounts" src="integrations_logos/anthropic_small.svg" alt="anthropic" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=chatgptenterprise#configure-your-saas-accounts" src="integrations_logos/chatgpt-enterprise-lockup.svg" alt="ChatGPT Enterprise" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=grokbuild#configure-your-saas-accounts" src="integrations_logos/cursor_small.svg" alt="Grok Build" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=temporalcloud#configure-your-saas-accounts" src="integrations_logos/temporal_small.svg" alt="temporal cloud" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=github#configure-your-saas-accounts" src="integrations_logos/github_small.svg" alt="github" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=confluentcloud#configure-your-saas-accounts" src="integrations_logos/confluent-cloud_small.svg" alt="confluent cloud" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=mongodb#configure-your-saas-accounts" src="integrations_logos/mongodb_small.svg" alt="mongodb" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=elasticcloud#configure-your-saas-accounts" src="integrations_logos/elastic-cloud_small.svg" alt="elastic cloud" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=fastly#configure-your-saas-accounts" src="integrations_logos/fastly_small.svg" alt="fastly" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=twilio#configure-your-saas-accounts" src="integrations_logos/twilio_small.svg" alt="twilio" >}}
{{< /card-grid >}}

プロバイダーがサポートされていない場合は、[Custom Costs][1] を使用して任意のコストデータソースを Datadog にアップロードし、サービスの総コストを把握します。現時点では、米ドル (USD) の SaaS コストのみがサポートされています。

## セットアップ {#setup}

[**Cloud Cost** > **Settings** に移動し、**Accounts** を選択][8]してから、プロバイダーの {{< ui >}}Configure{{< /ui >}} をクリックしてコストデータを収集します。

{{< img src="cloud_cost/saas_costs/all_accounts.png" alt="AWS、Azure、Google Cloud のアカウントを追加して、コストデータを収集します。Fastly、Snowflake、Confluent Cloud、MongoDB、Databricks、OpenAI、Twilio、GitHub、Grok Build、Temporal Cloud のアカウントを追加することもできます。" style="width:100%" >}}

{{< tabs >}}

{{% tab "Snowflake" %}}

1. [Snowflake アカウント URL][102] を確認します。
   {{< img src="integrations/snowflake/snowflake_account_url.png" alt="Snowflake UI でアカウント URL のコピーオプションが選択されているアカウントメニュー" style="width:100%;" >}}
2. Datadog の [Snowflake インテグレーションタイル][101] に移動し、{{< ui >}}Add Snowflake Account{{< /ui >}} をクリックします。
3. {{< ui >}}Account URL{{< /ui >}} フィールドに Snowflake アカウント URL を入力します。例: `https://xyz12345.us-east-1.snowflakecomputing.com`。
4. {{< ui >}}Connect your Snowflake account{{< /ui >}} セクションで、トグルをクリックして Cloud Cost Management で Snowflake を有効にします。
5. {{< ui >}}User Name{{< /ui >}} フィールドに Snowflake ユーザー名を入力します。
6. [Snowflake インテグレーション][103] ページのステップ 4 に従って、Snowflake を監視するための Datadog 専用のロールとユーザーを作成します。
7. [Snowflake インテグレーション][103] ページのステップ 5 に従って、キーバリューペア認証を設定します。
8. {{< ui >}}Save{{< /ui >}} をクリックします。

過去 6 か月分の Snowflake コストデータは、24 時間以内に Cloud Cost Management で利用できるようになります。各 SaaS コストインテグレーションによって収集されたデータを確認するには、[収集されるデータセクション](#data-collected)を参照します。

**Snowflake クエリタグ**

[Snowflake のクエリタグ][105] は、クエリに関連付けられるメタデータ文字列です。[Snowflake Cost Management インテグレーション][101] は、Snowflake インテグレーションタイルにあるカンマ区切りの許可リストに含まれる [JSON として解析可能][106] なクエリタグを取り込みます。

たとえば、組織が Snowflake のコンピューティングコストを `team` と `application` のディメンションでグループ化する場合、特定のチームのアプリケーションの Snowflake クエリに次のようにタグを付けることができます:

```
ALTER SESSION SET QUERY_TAG = '{"team": "devops", "application": "CI_job_executor"}';
```
{{< img src="cloud_cost/saas_costs/snowflake_query_tags_example.png" alt="チームおよびアプリケーションのクエリタグでコストをグループ化します。" style="width:100%" >}}

その結果、`team` と `application` のクエリタグを付けて実行したすべてのクエリのコストを、これらの属性に割り当てられます。

コスト管理でクエリタグを使用するには、次の点を確認します:

- `query_tag` 文字列は JSON として解析可能である必要があります。具体的には、この文字列をネイティブの `PARSE_JSON` 関数で処理できる必要があります。

- Snowflake インテグレーションタイルでキーの許可リストを指定する必要があります。これらのキーは、JSON 形式の `query_tag` フィールドの最上位階層に対応します。この許可リストは、カンマ区切りの文字列のリストとして表示されます。例: `tag_1,tag_2,tag_3`。文字列には、英数字、アンダースコア、ハイフン、ピリオドのみが含まれるようにしてください。この情報は、Snowflake タイルの {{< ui >}}Resources Collected{{< /ui >}} > {{< ui >}}Cloud Cost Management{{< /ui >}} > {{< ui >}}Collected Query Tags{{< /ui >}} に入力できます。

**注**: データ量を考慮してクエリタグを選択します。適切なクエリタグは、グループのカーディナリティが低いものから中程度のものです (例: チーム、ユーザー、サービス)。グループのカーディナリティが高いクエリタグ (ジョブ実行に関連付けられた一意の UUID など) を選択すると、データの取り込みとフロントエンドでのレンダリングの両方にボトルネックが生じる可能性があります。

**Snowflake CCM オブジェクトタグ**

オブジェクトタグは、監査やコスト分析をしやすくするために Snowflake オブジェクトに付けられるユーザー定義の文字列です。たとえば、チームごとにコストを追跡するには、各ウェアハウスに、そのウェアハウスを使用するチームを示すタグを付けます。

すべてのオブジェクトタグは [Snowflake][104] 内で設定します。

注
- **タグの継承**: Snowflake オブジェクトは階層構造になっており、CCM インテグレーションはコストデータの送信時に継承したタグを考慮します。

{{< img src="cloud_cost/saas_costs/snowflake_setup.png" alt="Snowflake と統合してコストデータを収集します。" style="width:100%" >}}

[101]: https://app.datadoghq.com/integrations/snowflake-web
[102]: https://docs.snowflake.com/en/user-guide/organizations-connect
[103]: /ja/integrations/snowflake-web/#cloud-cost-management
[104]: https://docs.snowflake.com/en/user-guide/object-tagging
[105]: https://docs.snowflake.com/en/sql-reference/parameters#query-tag
[106]: https://docs.snowflake.com/en/sql-reference/functions/parse_json

{{% /tab %}}

{{% tab "Databricks" %}}

1. Datadog の [Databricks インテグレーションタイル][101] に移動し、{{< ui >}}Configure{{< /ui >}} をクリックします。
2. Databricks サービスプリンシパルに対応するワークスペース名、URL、クライアント ID、クライアントシークレットを入力します。
3. {{< ui >}}Select products to set up integration{{< /ui >}} セクションで各アカウントのトグルをクリックし、Databricks `Cloud Cost Management` を有効にします。
4. システムテーブルの請求データをクエリするため、Databricks インスタンスのウェアハウスに対応する `System Tables SQL Warehouse ID` を入力します。
5. {{< ui >}}Save Databricks Workspace{{< /ui >}} をクリックします。

サービスプリンシパルには、Unity Catalog 内の [システムテーブル](https://docs.databricks.com/aws/en/admin/system-tables/)への読み取りアクセス権が必要です。Databricks で {{< ui >}}SQL Editor{{< /ui >}} を開き、サービスプリンシパルのクライアント ID (表示名ではありません) を使用して次のコマンドを実行します:

```sql
GRANT USE CATALOG ON CATALOG system TO `<CLIENT-ID>`;
GRANT USE SCHEMA ON CATALOG system TO `<CLIENT-ID>`;
GRANT SELECT ON CATALOG system TO `<CLIENT-ID>`;
```

過去 15 か月分の Databricks コストデータは、24 時間後に Cloud Cost Management で参照できるようになります。各 SaaS コストインテグレーションによって収集されたデータを確認するには、[収集されるデータセクション](#data-collected)を参照します。

{{< img src="cloud_cost/saas_costs/databricks_setup_1.png" alt="Databricks と統合してコストデータを収集します。" style="width:100%" >}}

[101]: https://app.datadoghq.com/integrations/databricks

{{% /tab %}}


{{% tab "OpenAI" %}}

<div class="alert alert-danger">Cloud Cost Management で OpenAI のコストデータを収集するには、<strong>管理者スコープの API キーが必要です</strong>。プロジェクトスコープの API キーではコストデータを収集できません。</div>

1. OpenAI のアカウント設定で [管理者 API キー][103] を作成します:
   - [OpenAI アカウント][104] にログインします。
   - [Admin Keys page][105] に移動するか、{{< ui >}}Organization settings{{< /ui >}} の下の {{< ui >}}API keys{{< /ui >}} に移動して {{< ui >}}Admin keys{{< /ui >}} タブを選択します。
   - {{< ui >}}Create a new secret key{{< /ui >}} をクリックし、作成した管理者 API キーをコピーします。
2. Datadog の [OpenAI インテグレーションタイル][102] に移動し、{{< ui >}}Add Account{{< /ui >}} をクリックします。
3. OpenAI アカウント名と管理者 API キーを入力し、必要に応じてタグを指定します。
4. {{< ui >}}Resources{{< /ui >}} セクションで各アカウントのトグルをクリックし、`OpenAI Billing Usage Data Collection` を有効にします。
5. [{{< ui >}}Save{{< /ui >}}] をクリックします。

過去 15 か月分の OpenAI のコストデータには、24 時間後に Cloud Cost Management でアクセスできるようになります。各 SaaS コストインテグレーションによって収集された利用可能なデータについては、[収集データのセクション](#data-collected)を参照します。

{{< img src="cloud_cost/saas_costs/openai_setup.png" alt="OpenAI と統合してコストデータを収集します。" style="width:100%" >}}

[102]: https://app.datadoghq.com/integrations/openai
[103]: https://platform.openai.com/docs/api-reference/admin-api-keys
[104]: https://platform.openai.com/
[105]: https://platform.openai.com/settings/organization/admin-keys

{{% /tab %}}

{{% tab "Anthropic" %}}

### 1. Admin API キーの生成 {#1-generate-an-admin-api-key}

まず、Anthropic から [Admin API キー](https://docs.anthropic.com/en/api/administration-api)を取得します。このキーにより、組織全体の利用状況およびコストレポートへのアクセスが可能になります。

1. 組織の設定に移動するか、Anthropic アカウントの管理者に連絡して、新しい Admin API キーを作成します。
2. API キーを安全な場所にコピーします。

### 2. Datadog インテグレーションの設定 {#2-configure-the-datadog-integration}

1. Datadog で、[[**Integrations > Anthropic Usage and Costs**](https://app.datadoghq.com/integrations?integrationId=anthropic-usage-and-costs)] に移動します。
2. [{{< ui >}}Configure{{< /ui >}}] タブの [{{< ui >}}Account details{{< /ui >}}] の下に、Anthropic から取得した {{< ui >}}Admin API Key{{< /ui >}}を貼り付けます。
3. [{{< ui >}}Save{{< /ui >}}] をクリックします。

設定を保存すると、Datadog はこのキーを使用して Anthropic の使用量およびコストのエンドポイントのポーリングを開始し、環境内のメトリクスにデータを反映します。

**注**: Anthropic Enterprise とプラットフォームアカウントの両方のコストを追跡するには、セットアップ手順を繰り返し、API キーの種類ごとに個別のアカウントエントリを追加します。標準のプラットフォーム使用量には [Admin API key](https://docs.anthropic.com/en/api/administration-api)を、Anthropic Enterprise の使用量には Enterprise Analytics API key を使用します。

{{% /tab %}}

{{% tab "ChatGPT Enterprise" %}}

<div class="alert alert-info">Datadog では、ChatGPT Enterprise のコスト監視に対する料金は発生しません。クレジット単価に基づく利用料金は推定 USD 額として表示されますが、OpenAI からの最終的な請求額とは異なる場合があります。</div>

### 1. コスト専用の管理者 API キーの作成 {#1-create-a-costs-only-admin-api-key}

OpenAI の Costs API にアクセスできる ChatGPT Enterprise ワークスペースを使用します。ワークスペースのオーナーまたは管理者がキーを作成する必要があります。

1. ChatGPT Admin Console を開き、ChatGPT Enterprise ワークスペースを選択します。
2. [{{< ui >}}Credentials{{< /ui >}}] > [{{< ui >}}Admin keys{{< /ui >}}] > [{{< ui >}}Create new admin key{{< /ui >}}] に移動します。
3. ワークスペースのオーナーである場合は、[{{< ui >}}Custom permissions{{< /ui >}}] を選択します。[{{< ui >}}Costs{{< /ui >}}] を [{{< ui >}}Read{{< /ui >}}] に設定し、他の権限カテゴリは [{{< ui >}}None{{< /ui >}}] のままにします。
4. キーを作成し、そのシークレットを安全な場所にコピーします。

このキーは OpenAI API Platform の管理者キーコンソールではなく、ChatGPT Admin Console で作成します。詳細については、[ChatGPT Enterprise インテグレーションの設定][101]を参照します。

### 2. Datadog インテグレーションの設定 {#2-configure-the-datadog-integration-1}

1. Datadog で、[ChatGPT Enterprise インテグレーションタイル][102]を開きます。
2. [{{< ui >}}Install{{< /ui >}}] を選択し、[{{< ui >}}Configure{{< /ui >}}] を開いて、[{{< ui >}}Add Account{{< /ui >}}] を選択します。
3. {{< ui >}}Account name{{< /ui >}}、{{< ui >}}ChatGPT Enterprise Admin API Key{{< /ui >}}、および {{< ui >}}OpenAI Organization ID{{< /ui >}}を入力します。
4. アカウントの Cloud Cost Management データ収集を有効にし、設定を保存します。

組織 ID は、ワークスペースの Enterprise 使用量に対して Costs API が使用する `org-...` ID である必要があります。ChatGPT ワークスペースの UUID や Datadog の組織 ID は入力しないでください。組織 ID が不明な場合は、ワークスペースのオーナーまたは OpenAI サポートにお問い合わせください。

Cloud Cost Management を有効にすると、Datadog は最大 30 日分の利用可能な過去のコストを収集します。以降の収集は 1 時間ごとに実行されます。OpenAI のレポート遅延や Datadog の処理により、最近の使用状況の反映が遅れる場合があります。

コストデータが収集されたら、[Cloud Cost Management プロバイダー][103]を開いてアカウントを確認します。次に、[AI コストサマリーページ][104]で [{{< ui >}}ChatGPT Enterprise{{< /ui >}}] を選択します。OpenAI API Platform のコストには、別の OpenAI インテグレーションを使用します。

### コストレポート {#cost-reporting}

ChatGPT Enterprise は、ChatGPT Chat、ChatGPT Work、および Codex 全体の使用状況をレポートします。クレジット建ての利用分については、Cloud Cost Management は消費されたクレジット数ではなく、OpenAI が推定した USD 金額をコスト合計に含めます。USD で直接請求される利用分については、報告された USD 金額が含まれます。これらの使用コストは、最終的な請求金額と異なる場合があります。

モデルおよびユーザーの内訳は、OpenAI が提供するフィールドに依存します。利用可能なディメンションについては、[収集されるデータ][105]を参照します。

[101]: /ja/integrations/chatgpt-enterprise/#setup
[102]: https://app.datadoghq.com/integrations/chatgpt-enterprise
[103]: https://app.datadoghq.com/cost/settings/providers
[104]: /ja/cloud_cost_management/ai_costs/
[105]: #data-collected

{{% /tab %}}

{{% tab "Grok Build" %}}

<div class="alert alert-warning">Grok Build Admin API キーを生成するには、Enterprise プランとチーム管理者ロールが必要です。標準チームプランのアカウントでは、アクセス拒否エラーが返されます。</div>

### 1. Admin API キーの生成 {#1-generate-an-admin-api-key-1}

まず、Grok Build から Admin API キーを取得します。このキーを使用すると、チーム全体の利用状況やコストレポートにアクセスできます。

1. Grok Build ダッシュボードで、[**Settings > Advanced > Admin API Keys**] に移動します。
2. 新しい Admin API キーを作成し、安全な場所にコピーします。

### 2. Datadog インテグレーションの設定 {#2-configure-the-datadog-integration-2}

1. Datadog で、[[**Integrations > Grok Build**]][101] に移動します。
2. [{{< ui >}}Configure{{< /ui >}}] タブの [{{< ui >}}Account details{{< /ui >}}] の下に、Grok Build から取得した {{< ui >}}Admin API Key{{< /ui >}}を貼り付けます。
3. [{{< ui >}}Resources{{< /ui >}}] セクションで、各アカウントのトグルをクリックして [`Collect cost data to view in Cloud Cost Management`] を有効にします。
4. [{{< ui >}}Save{{< /ui >}}] をクリックします。

設定を保存すると、Datadog はこのキーを使用して Grok Build の利用状況およびコストのエンドポイントのポーリングを開始し、環境内のメトリクスにデータを反映します。過去 15 か月分の Grok Build のコストデータには、24 時間後に Cloud Cost Management でアクセスできるようになります。各 SaaS コストインテグレーションによって収集された利用可能なデータについては、[収集データのセクション](#data-collected)を参照します。

[101]: https://app.datadoghq.com/integrations/cursor

{{% /tab %}}

{{% tab "Temporal Cloud" %}}

<div class="alert alert-warning">Temporal Cloud の Billing API キーを生成するには、<strong>Finance Admin</strong> または <strong>Account Owner</strong> ロールを持つサービスアカウントが必要です。Metrics Read-Only ロールおよび Account Admin ロールでは、Billing API にアクセスできません。</div>

### 1. Billing API キーの生成 {#1-generate-a-billing-api-key}

1. Temporal Cloud で、[**Settings > Service Accounts > Create Service Account**] に移動します。
2. サービスアカウントに [**Finance Admin**] または [**Account Owner**] ロールを割り当てます。
3. サービスアカウントの API キーを生成し、安全な場所にコピーします。Temporal Cloud では、キーは一度しか表示されません。

### 2. Datadog インテグレーションの設定 {#2-configure-the-datadog-integration-3}

1. Datadog で、[[**Integrations > Temporal Cloud Cost Management**]][110] に移動します。
2. [{{< ui >}}Install Integration{{< /ui >}}] をクリックし、[{{< ui >}}Configure{{< /ui >}}] をクリックします。
3. [{{< ui >}}Add Account{{< /ui >}}] をクリックし、Temporal Cloud の Billing API キーを貼り付けます。
4. [{{< ui >}}Save{{< /ui >}}] をクリックします。

設定を保存すると、Datadog はこのキーを使用して Temporal Cloud Billing API のポーリングを開始し、環境にメトリクスを反映します。Temporal Cloud のコストデータには、25〜30 時間以内に Cloud Cost Management でアクセスできるようになります。各 SaaS コストインテグレーションによって収集された利用可能なデータについては、[収集データのセクション](#data-collected)を参照します。

[110]: https://app.datadoghq.com/integrations/temporal-cloud-costs

{{% /tab %}}

{{% tab "GitHub" %}}

1. GitHub の [Personal Access Tokens][109] ページで、`manage_billing:enterprise`および `read:org`スコープを持つ個人用認証トークン (クラシック) を作成します。
2. Datadog の [GitHub Costs tile][108] に移動します。
3. {{< ui >}}Add New{{< /ui >}}をクリックします。
4. アカウント名、個人アクセストークン、エンタープライズ名 (`enterprise-name`形式)、および適切なタグを入力します。
5. チェックマークボタンをクリックして、このアカウントを保存します。

過去 15 か月分の GitHub コストデータは、24 時間以内に Cloud Cost Management でアクセスできるようになります。各 SaaS コスト統合によって収集された利用可能なデータにアクセスするには、[収集データセクション](#data-collected)を参照します。

{{< img src="cloud_cost/saas_costs/github_setup.png" alt="GitHub と統合してコストデータを収集します。" style="width:100%" >}}

[108]: https://app.datadoghq.com/integrations/github-costs
[109]: https://github.com/settings/tokens

{{% /tab %}}

{{% tab "Confluent Cloud" %}}

1. Confluent Cloud で [billing admin][102] ロールを持つ API キーを作成または取得します。
2. Datadog の [Confluent Cloud integration tile][101] に移動し、{{< ui >}}Add Account{{< /ui >}}をクリックします。
3. Confluent Cloud のアカウント名、API キー、API シークレットを入力し、必要に応じてタグを指定します。
4. {{< ui >}}Resources{{< /ui >}}セクションで、{{< ui >}}Collect cost data to view in Cloud Cost Management{{< /ui >}}のトグルをクリックします。
5. {{< ui >}}Save{{< /ui >}}をクリックします。

Confluent Cloud のコストデータは、セットアップから 24 時間後に Cloud Cost Management で利用可能になります。このデータには、Confluent 請求 API によって提供される最大期間である 12 か月分の履歴が自動的に含まれます。今後 3 か月かけて、データは徐々に拡大し、15 か月分の履歴をカバーするようになります。各 SaaS コスト統合によって収集された利用可能なデータにアクセスするには、[収集データセクション](#data-collected)を参照します。

コストのクラスターレベルのタグやビジネスメタデータタグを収集する場合は、Schema Registry の API キーとシークレットを追加できます。詳細については、[Schema Management on Confluent Cloud][103] を参照してください。

{{< img src="cloud_cost/saas_costs/confluent_setup_1.png" alt="Confluent と統合してコストデータを収集します。" style="width:100%" >}}

[101]: https://app.datadoghq.com/integrations/confluent-cloud
[102]: https://docs.confluent.io/cloud/current/security/access-control/rbac/predefined-rbac-roles.html#billingadmin-role
[103]: https://docs.confluent.io/cloud/current/get-started/schema-registry.html#quick-start-for-schema-management-on-ccloud

{{% /tab %}}
{{% tab "MongoDB" %}}

1. MongoDB で `Organizational Billing Viewer`権限を持つ [API トークンを作成][101] し、クラスターリソースタグ用に `Organizational Read Only`権限を追加します。
2. Datadog の [MongoDB Cost Management integration tile][102] に移動し、{{< ui >}}Add New{{< /ui >}}をクリックします。
3. MongoDB のアカウント名、公開キー、秘密キー、組織 ID を入力し、必要に応じてタグを指定します。
4. {{< ui >}}Save{{< /ui >}}をクリックします。

過去 15 か月分の MongoDB コストデータは、24 時間後に Cloud Cost Management でアクセスできるようになります。各 SaaS コスト統合によって収集された利用可能なデータにアクセスするには、[収集データセクション](#data-collected)を参照します。

{{< img src="cloud_cost/saas_costs/mongodb_setup.png" alt="MongoDB と統合してコストデータを収集します。" style="width:100%" >}}

[101]: https://www.mongodb.com/docs/cloud-manager/reference/user-roles/#organization-roles
[102]: https://app.datadoghq.com/integrations/mongodb-cost-management

{{% /tab %}}

{{% tab "Elastic Cloud" %}}

1. Elastic Cloud の組織設定にある [API Key][102] セクションに移動します。
2. {{< ui >}}Create New Key{{< /ui >}}をクリックします。
3. APIキーの{{< ui >}}Name{{< /ui >}}と{{< ui >}}Expiration Date{{< /ui >}}を選択します。
4. {{< ui >}}Billing Admin{{< /ui >}}ロールを選択します。
5. {{< ui >}}Create Key{{< /ui >}}をクリックしてキーを生成します。
6. Datadog の [Elastic Cloud integration tile][101] に移動します
7. {{< ui >}}Add Account{{< /ui >}}をクリックします。
8. アカウントテーブルに{{< ui >}}Elastic Cloud Organization ID{{< /ui >}}と{{< ui >}}Billing API Key{{< /ui >}}を入力します。

過去 15 か月分の Elastic Cloud コストデータは、24 時間後に Cloud Cost Management でアクセスできるようになります。各 SaaS コスト統合によって収集された利用可能なデータにアクセスするには、[収集データセクション](#data-collected)を参照します。

{{< img src="cloud_cost/saas_costs/elasticcloud_setup.png" alt="Elastic Cloud と統合してコストデータを収集します。" style="width:100%" >}}

[101]: https://app.datadoghq.com/integrations/elastic-cloud-ccm
[102]: https://cloud.elastic.co/account/keys

{{% /tab %}}

{{% tab "Fastly" %}}

1. Fastly の [Personal API tokens][101] ページで、少なくとも `"global:read"`スコープと `"Billing"`ロールを持つ API トークンを作成します。
2. Datadog の [Fastly cost management integration tile][102] に移動し、{{< ui >}}Add New{{< /ui >}}をクリックします。
3. Fastly アカウント名と API トークンを入力します。
4. {{< ui >}}Save{{< /ui >}}をクリックします。

過去 15 か月分の Fastly コストデータは、24 時間後に Cloud Cost Management でアクセスできるようになります。各 SaaS コスト統合によって収集された利用可能なデータにアクセスするには、[収集データセクション](#data-collected)を参照します。

{{< img src="cloud_cost/saas_costs/fastly_setup_1.png" alt="Fastly と統合してコストデータを収集します。" style="width:100%" >}}

[101]: https://manage.fastly.com/account/personal/tokens
[102]: https://app.datadoghq.com/integrations/fastly-cost-management

{{% /tab %}}
{{% tab "Twilio" %}}

1. Datadog の [Twilio integration tile][101] に移動し、{{< ui >}}Add Account{{< /ui >}}をクリックします。
2. {{< ui >}}Resources{{< /ui >}}セクションで、各アカウントのトグルをクリックして`Twilio in Cloud Cost Management`を有効にします。
3. Twilio アカウントの {{< ui >}}Account SID{{< /ui >}}を入力します。
4. {{< ui >}}Save{{< /ui >}}をクリックします。

過去 15 か月分の Twilio コストデータは、24 時間後に Cloud Cost Management でアクセスできるようになります。各 SaaS コスト統合によって収集された利用可能なデータにアクセスするには、[収集データセクション](#data-collected)を参照します。

{{< img src="cloud_cost/saas_costs/twilio_setup.png" alt="Twilio と統合してコストデータを収集します。" style="width:100%" >}}

[101]: https://app.datadoghq.com/integrations/twilio

{{% /tab %}}
{{< /tabs >}}

## 収集データ{#data-collected}

コストデータは、[**Cloud Cost Explorer** ページ][3]、[Cloud Cost Tag Explorer][4]、および [ダッシュボード][5]、[ノートブック][6]、または [モニター][7] で表示できます。これらのコストメトリクスを、他の[クラウドコストメトリクス][2]やオブザーバビリティメトリクスと組み合わせることもできます。

以下の表は、各 SaaS コスト統合に関連付けられた、すぐに使用可能なタグの一部を示しています。

{{< tabs >}}
{{% tab "Snowflake" %}}

<table>
  <thead>
    <tr>
      <th style="width: 200px;">タグ名</th>
      <th>タグの説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>account_locator</code></td>
      <td>使用量が発生したアカウントのロケーター。</td>
    </tr>
    <tr>
      <td><code>account_name</code></td>
      <td>使用量が発生したアカウントの名前。</td>
    </tr>
    <tr>
      <td><code>balance_source</code></td>
      <td>日次使用量の支払いに使用された資金のソース。ソースは以下のいずれかです: <br>- <b>capacity</b>: 組織のキャパシティコミットメントに残っているクレジットで支払われた使用量。<br>- <b>rollover</b>: ロールオーバークレジットで支払われた使用量。組織がキャパシティコミットメントを更新すると、未使用のクレジットがロールオーバークレジットとして新しい契約の残高に追加されます。<br>- <b>free usage</b>: 組織に提供された無料クレジットでカバーされる使用量。<br>- <b>overage</b>: 組織がキャパシティ、ロールオーバー、無料の各クレジットを使い果たしたときに、オンデマンド価格で支払われた使用量。<br>- <b>rebate</b>: 組織が別の組織とデータを共有した際に付与されたクレジットでカバーされる使用量。</td>
    </tr>
    <tr>
      <td><code>billing_type</code></td>
      <td>何に対して請求またはクレジットの付与が行われているかを示します。請求タイプには以下が含まれます: <br>- <b>consumption</b>: コンピュートクレジット、ストレージコスト、データ転送コストに関連する使用量。<br>- <b>rebate</b>: 組織が別の組織とデータを共有した際に付与されたクレジットでカバーされる使用量。<br>- <b>priority support</b>: 優先サポートサービスの料金。この料金はアカウントではなく、契約の条項に関連付けられています。<br>- <b>vps_deployment_fee</b>: Virtual Private Snowflake のデプロイ料金。<br>- <b>support_credit</b>: Snowflake Support が Snowflake の問題に起因する料金を取り消すためにアカウントに付与したクレジット。</td>
    </tr>
    <tr>
      <td><code>charge_description</code></td>
      <td>個別の明細項目に関連付けられたコストタイプの説明。説明はコストタイプごとに異なり、 <code>servicename</code> tag.</td>
    </tr>
    <tr>
      <td><code>contract_number</code></td>
      <td>組織の Snowflake 契約番号。</td>
    </tr>
    <tr>
      <td><code>database_name</code></td>
      <td>クエリが実行されたデータベースの名前 (該当する場合)。<b>クエリへの帰属</b>コストにのみ見られます。</td>
    </tr>
    <tr>
      <td><code>organization_name</code></td>
      <td>組織の名前。</td>
    </tr>
    <tr>
      <td><code>query_hash</code></td>
      <td>帰属の判定に使用する、パラメータ化されたクエリを表す一意のハッシュ。<b>クエリへの帰属</b>コストにのみ見られます。</td>
    </tr>
    <tr>
      <td><code>query_hash_version</code></td>
      <td>生成に使用された Snowflake クエリハッシュアルゴリズムのバージョン <code>query_hash</code>。<b>クエリへの帰属</b>コストにのみ見られます。</td>
    </tr>
    <tr>
      <td><code>rating_type</code></td>
      <td>レコードに記録された使用量の料金がどのように算定されるかを示します。可能な値は以下のとおりです: <br>- <b>compute</b><br>- <b>data_transfer</b><br>- <b>storage</b><br>- <b>Other</b></td>
    </tr>
    <tr>
      <td><code>region</code></td>
      <td>アカウントが存在するリージョンの名前。</td>
    </tr>
    <tr>
      <td><code>service_level</code></td>
      <td>Snowflake アカウントのサービスレベル (エディション) (Standard、Enterprise、または Business Critical)。</td>
    </tr>
    <tr>
      <td><code>servicename</code></td>
      <td>使用の種類。可能なサービスタイプは以下のとおりです: <br>- <b>automatic_clustering</b>: 「Automatic Clustering」を参照します。<br>- <b>data_transfer</b>: 「Understanding data transfer cost」を参照します。<br>- <b>logging</b>: 「Logging and Tracing Overview」を参照します。<br>- <b>materialized_view</b>: 「Working with Materialized Views」を参照します。<br>- <b>replication</b>: 「Introduction to replication and failover across multiple accounts」を参照します。<br>- <b>query_acceleration</b>: 「Using the Query Acceleration Service」を参照します。<br>- <b>search_optimization</b>: 「Search Optimization Service」を参照します。<br>- <b>serverless_task</b>: 「Introduction to tasks」を参照します。<br>- <b>snowpipe</b>: 「Snowpipe」を参照します。<br>- <b>snowpipe_streaming</b>: 「Snowpipe Streaming」を参照します。<br>- <b>storage</b>: 「Understanding storage cost」を参照します。<br>- <b>warehouse_metering_query_attribution</b>: 「Virtual warehouse credit usage of queries with an execution time of 100ms or greater」を参照します。サーバーレスまたはクラウドサービスのコンピューティングの使用量は示しません。<br>- <b>warehouse_metering_query_attribution</b>: 「Virtual warehouse credit usage of queries with execution time of 100ms or less, as well as idle warehouse time」を参照します。サーバーレスまたはクラウドサービスのコンピューティングの使用量は示しません。</td>
    </tr>
    <tr>
      <td><code>user_name</code></td>
      <td>クエリに関連付けられたユーザーまたはサービスアカウントの名前。</td>
    </tr>
    <tr>
      <td><code>warehouse_id</code></td>
      <td>コストを発生させているウェアハウスの識別子。</td>
    </tr>
    <tr>
      <td><code>warehouse_name</code></td>
      <td>この使用量に関連付けられたウェアハウスの名前。</td>
    </tr>
    <tr>
      <td><code>warehouse_size</code></td>
      <td>ウェアハウスのサイズ (例: Large、Medium)。</td>
    </tr>
  </tbody>
</table>

{{% /tab %}}
{{% tab "Databricks" %}}

Databricks コスト統合では、Databricks システムテーブルの単価に使用量を乗算してコストを計算します。各ワークスペースは、以下のいずれかの価格ソースを使用します。

- **アカウント価格**: サービスプリンシパルが `system.billing.account_prices` を読み取ることができ、かつテーブルにワークスペースの使用量と一致する価格がある場合に使用されます。これらの価格は、お客様が交渉したレートを反映しています。一致するアカウント価格がない使用量は、コストに含まれません。
- **リスト価格**: ワークスペースでアカウント価格が利用できない場合に使用されます。これらの価格は `system.billing.list_prices` から取得され、公開されているプロモーション価格は含まれますが、お客様が交渉したレートは含まれません。

どの価格ソースがコストに適用されるかを確認するには、`dd_pricing_type` タグを使用します。

<table>
  <thead>
    <tr>
      <th style="width: 220px;">タグ名</th>
      <th>タグの説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>account_id</code></td>
      <td>このレポートが生成されたアカウントの ID。</td>
    </tr>
    <tr>
      <td><code>billing_origin_product</code></td>
      <td>課金イベントの発生元である製品または機能 (例: JOBS、CLUSTERS)。</td>
    </tr>
    <tr>
      <td><code>central_clean_room_id</code></td>
      <td>ワークロードに関連付けられた中央クリーンルームの ID (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>charge_description</code></td>
      <td>クラウドタイプと関連付けられた SKU 名の組み合わせ (例: AWS - PREMIUM_ALL_PURPOSE_COMPUTE)。</td>
    </tr>
    <tr>
      <td><code>cloud</code></td>
      <td>この使用量に関連するクラウド。指定可能な値は AWS、AZURE、および GCP です。</td>
    </tr>
    <tr>
      <td><code>cluster_id</code></td>
      <td>この使用量に関連付けられたクラスターの ID。</td>
    </tr>
    <tr>
      <td><code>custom_tags</code></td>
      <td>使用量に適用されるカスタムタグ。通常、追加のメタデータや分類のためのキーと値のペアとして使用されます。</td>
    </tr>
    <tr>
      <td><code>dd_pricing_type</code></td>
      <td>コストの計算に使用される価格ソース: <code>account_price</code> アカウント価格の場合、または <code>list_price</code> リスト価格の場合。</td>
    </tr>
    <tr>
      <td><code>destination_region</code></td>
      <td>ワークロードの送信先リージョン (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>dlt_maintenance_id</code></td>
      <td>Delta Live Tables のメンテナンス ID (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>dlt_pipeline_id</code></td>
      <td>Delta Live Tables パイプラインの ID (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>dlt_tier</code></td>
      <td>Delta Live Tables サービスのティア (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>dlt_update_id</code></td>
      <td>この使用量に関連付けられた Delta Live Table 更新 ID (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>endpoint_id</code></td>
      <td>SQL ベースまたはサービング関連の使用量に対するエンドポイントの ID (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>endpoint_name</code></td>
      <td>SQL またはサービングエンドポイントの名前 (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>instance_pool_id</code></td>
      <td>使用されたインスタンスプールの ID (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>is_photon</code></td>
      <td>Photon 処理が使用されたかどうかを示します (<code>true</code> または <code>false</code>).</td>
    </tr>
    <tr>
      <td><code>is_serverless</code></td>
      <td>使用がサーバーレスコンピューティングリソースに関連しているかどうかを示します (<code>true</code> または <code>false</code>).</td>
    </tr>
    <tr>
      <td><code>job_id</code></td>
      <td>Databricks におけるジョブの一意の識別子。</td>
    </tr>
    <tr>
      <td><code>job_name</code></td>
      <td>Databricks におけるジョブの名前 (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>job_run_id</code></td>
      <td>特定のジョブ実行の識別子 (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>jobs_tier</code></td>
      <td>ジョブのティア (例:  <code>CLASSIC</code> または <code>PREMIUM</code>.</td>
    </tr>
    <tr>
      <td><code>networking</code></td>
      <td>このジョブに使用されるネットワークのタイプ (指定されている場合)。</td>
    </tr>
    <tr>
      <td><code>node_type</code></td>
      <td>この課金レコードで使用されるノードのタイプ (例: m5d.large)。</td>
    </tr>
    <tr>
      <td><code>notebook_id</code></td>
      <td>この課金レコードで使用されるノートブックの ID (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>notebook_path</code></td>
      <td>Databricks におけるノートブックへのパス (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>record_id</code></td>
      <td>このレコードの一意の ID。</td>
    </tr>
    <tr>
      <td><code>run_name</code></td>
      <td>現在のジョブまたはワークフロー実行の名前 (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>serving_type</code></td>
      <td>使用されているサービングモデルのタイプ (該当する場合。例: Model Serving)。</td>
    </tr>
    <tr>
      <td><code>source_region</code></td>
      <td>この課金レコードの発生元リージョン (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>sql_tier</code></td>
      <td>使用量に関連付けられた SQL ティア (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>usage_metadata</code></td>
      <td>使用タイプ、サービスカテゴリ、その他の関連情報などが含まれる場合がある、使用量に関連するメタデータです。</td>
    </tr>
    <tr>
      <td><code>usage_type</code></td>
      <td>課金対象の使用タイプ (例: COMPUTE_TIME)。</td>
    </tr>
    <tr>
      <td><code>warehouse_id</code></td>
      <td>SQL ウェアハウスの ID (該当する場合)。</td>
    </tr>
    <tr>
      <td><code>workspace_id</code></td>
      <td>この使用量に関連付けられたワークスペースの ID。</td>
    </tr>
  </tbody>
</table>

{{% /tab %}}

{{% tab "OpenAI" %}}

| タグ名 | タグの説明 |
|---|---|
| `charge_description` | この料金に関連するコストの対象となるモデルの名前。|
| `organization_id` | 組織の一意の識別子です。|
| `organization_name` | 組織の名前です。|
| `project_id` | プロジェクトの一意の識別子です。|
| `project_name` | プロジェクトの名前です。 |

{{% /tab %}}

{{% tab "Anthropic" %}}

| タグ名 | タグの説明 |
|---|---|
| `workspace_id` | Anthropic ワークスペースの一意の識別子です。|
| `workspace_name` | タグ用に正規化されたワークスペース名です。|
| `display_workspace_name` | 変更を加えていないワークスペース名です。|
| `org_id` | Anthropic 組織の一意の識別子です。|
| `org_name` | Anthropic 組織名をタグ用に正規化したものです。|
| `display_org_name` | 組織の元の名前です。|
| `org_type` | Anthropic アカウントの種類 (例: `enterprise` または `platform`)。|
| `model_id` | 正規の Anthropic モデル識別子 (例: `claude-3-opus-20240229`)。|
| `model` | 使用状況やメトリクスとの互換性および一貫性を保つために提供される、`model_id`のエイリアスです。|
| `model_name` | モデルのフレンドリーネーム (例: `Claude 3 Opus`)。|
| `service_tier` | 使用に関連付けられた Anthropic サービスプランまたはティア (例: `standard`、`pro`、`enterprise`)。|
| `token_type` | 消費されたトークンのカテゴリです。|
| `context_window` | トークンのコンテキストウィンドウサイズ (例: `tier_0-200k`)。 |

{{% /tab %}}

{{% tab "ChatGPT Enterprise" %}}

| タグ名 | タグの説明 |
|---|---|
| `model` | OpenAI によって報告されたモデル識別子です。|
| `product` | `ChatGPT`、`codex`、または`Work`など、使用量を生成した製品です。|
| `user_email` | OpenAI によって提供された場合、使用量を生成したユーザーのメールアドレスです。|
| `billing_mode` | 請求単位: クレジット建てで課金される使用量の場合は `credits`、米ドルで直接課金される使用量の場合は `usd` です。|
| `service_tier` | 使用量に対して報告されたサービスティアです。|

利用可能なタグはソースレコードによって異なります。クレジット建てで課金される使用量は、Cloud Cost Management のコスト合計に、クレジット数ではなく推定米ドルコストとして算入されます。

{{% /tab %}}

{{% tab "Grok Build" %}}

| タグ名 | タグの説明 |
|---|---|
| `billing_group` | 使用量が帰属する Grok Build 組織内の請求グループです。|
| `charge_type` | Grok Build 料金のカテゴリ (例: `fast_premium`、`slow_premium`)。|
| `hour` | 使用量が記録された時間帯 (UTC)。|
| `is_headless` | Grok Build エディターの外部で実行されているバックグラウンドエージェントなど、ヘッドレスセッションによって使用量が生成されたかどうかを示します (`true` または `false`)。|
| `max_mode` | リクエストで、クエリをより高いコストで最先端モデルに振り分ける Grok Build Max が使用されたかどうかを示します (`true` または `false`)。|
| `user` | コストを発生させた Grok Build ユーザーのメールアドレスです。 |

{{% /tab %}}

{{% tab "Temporal Cloud" %}}

**注**: Temporal Cloud で構成されたカスタム名前空間タグは、動的な `temporal_tag_<key>` タグとして表示されます (たとえば、`tmprl_project` とタグ付けされた名前空間は `temporal_tag_tmprl_project` として表示されます)。

| タグ名 | タグの説明 |
|---|---|
| `namespace` | 使用量が帰属する Temporal Cloud 名前空間 (例: `replay-2025`)。|
| `billing_account` | 料金に関連付けられている Temporal Cloud 請求アカウントです。|
| `billing_account_id` | Temporal Cloud 請求アカウントの一意の識別子です。|
| `resource_type` | 使用量を生成しているリソースのタイプ (例: `Namespace`)。|
| `service_subcategory` | 料金の発生要因となる使用カテゴリ (例: `Actions`、`Active Storage`、`Retained Storage`)。|
| `sku_id` | 料金に関連付けられた Temporal Cloud SKU の一意の識別子 (例: `business-actions`、`business-active-storage`)。|
| `sku_meter` | 料金の計算に使用される Temporal Cloud SKU メーター (例: `Actions`、`Active Storage`、`Retained Storage`)。|
| `charge_category` | Temporal Cloud 料金のカテゴリ (例: `usage`)。|
| `pricing_unit` | 料金の価格設定に使用される単位 (例: `GB/h`、`1 Million Actions`)。|
| `usage_unit` | 料金の算定に使用される使用量の単位 (例: `GB/h`、`1 Million Actions`)。|
| `unit_price` | 使用単位あたりの価格。|
| `invoice_id` | 料金に関連付けられた Temporal Cloud 請求書の一意の識別子。 |

{{% /tab %}}

{{% tab "GitHub" %}}

**注**: GitHub コスト統合は、リスト価格と使用データに基づいてコストを見積もり、利用可能な場合は割引額も含めます。交渉された料金は考慮されません。

| タグ名 | タグの説明 |
|---|---|
| `enterprise_name` | GitHub のエンタープライズアカウントを識別する英数字の文字列。|
| `charge_description` | 料金の説明。|
| `product` | 使用対象の製品 (例: 「actions」や「storage」)。|
| `organization_name` | GitHub 組織。|
| `repository_name` | GitHub リポジトリ。|
| `model_name` | GitHub Copilot のコストを発生させたモデル。|
| `user_email` | GitHub Copilot のコストを発生させたユーザーのメールアドレス。GitHub のエンタープライズアカウントでのみ利用可能です。|
| `copilot_user` | GitHub Copilot のコストを発生させたユーザーの GitHub ユーザー名。GitHub のエンタープライズアカウントでのみ利用可能です。|
| `billing_currency` | 請求通貨 (例: 「USD」)。|
| `discount` | コスト項目が割引かどうか。 |

{{% /tab %}}

{{% tab "Confluent Cloud" %}}

<table>
  <thead>
    <tr>
      <th style="width: 200px;">タグ名</th>
      <th>タグの説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>charge_description</code></td>
      <td>コストのサブタイプ (例: KAFKA_NETWORK_WRITE)。</td>
    </tr>
    <tr>
      <td><code>environment_id</code></td>
      <td>環境の一意の識別子。</td>
    </tr>
    <tr>
      <td><code>network_access_type</code></td>
      <td>クラスターのネットワークアクセスタイプ。指定可能な値は以下の通りです。 <code>INTERNET</code>,<code>TRANSIT_GATEWAY</code>,<code>PRIVATE_LINK</code>、および <code>PEERED_VPC</code>.</td>
    </tr>
    <tr>
      <td><code>product</code></td>
      <td>製品名。指定可能な値は以下の通りです。 <code>KAFKA</code>,<code>CONNECT</code>,<code>KSQL</code>,<code>AUDIT_LOG</code>,<code>STREAM_GOVERNANCE</code>,<code>CLUSTER_LINK</code>,<code>CUSTOM_CONNECT</code>,<code>FLINK</code>,<code>SUPPORT_CLOUD_BASIC</code>,<code>SUPPORT_CLOUD_DEVELOPER</code>,<code>SUPPORT_CLOUD_BUSINESS</code>、および <code>SUPPORT_CLOUD_PREMIER</code>.</td>
    </tr>
    <tr>
      <td><code>resource_id</code></td>
      <td>Confluent リソースの一意の識別子。</td>
    </tr>
    <tr>
      <td><code>resource_name</code></td>
      <td>Confluent リソースの名前。</td>
    </tr>
  </tbody>
</table>

{{% /tab %}}

{{% tab "Elastic Cloud" %}}

| タグ名 | タグの説明 |
|---|---|
| `charge_description` | 請求の SKU。|
| `kind` | リソースのタイプ。|
| `name` | Elastic Cloud リソースの一意の識別子。|
| `price_per_hour` | 1 時間あたりの Elastic Cloud リソースのコスト。 |

{{% /tab %}}
{{% tab "MongoDB" %}}

| タグ名 | タグの説明 |
|---|---|
| `charge_description` | 請求の説明。|
| `cluster_name` | 請求が発生したクラスターの名前。|
| `group_id` | 明細項目に関連付けられているプロジェクトの ID。|
| `invoice_id` | 請求書の一意の識別子。|
| `mongo_org_id` | MongoDB 組織 ID。 |
| `replica_set_name` | 明細項目に関連付けられているレプリカセットの名前。|
| `resource_tags` | ユーザーがクラスターに設定した、通常はキーと値のペアからなる任意のタグ。|
| `status` | 支払いの状態。|

{{% /tab %}}

{{% tab "Fastly" %}}

<table>
  <thead>
    <tr>
      <th style="width: 200px;">タグ名</th>
      <th>タグの説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>charge_description</code></td>
      <td>請求の説明。</td>
    </tr>
    <tr>
      <td><code>credit_coupon_code</code></td>
      <td>このコスト項目に適用されたクーポンまたはクレジットのコード (利用可能な場合)。</td>
    </tr>
    <tr>
      <td><code>plan_name</code></td>
      <td>このサービスが該当するプランの名前で、多くの場合 "product_line" と一致。</td>
    </tr>
    <tr>
      <td><code>product_name</code></td>
      <td>請求対象となる特定の製品の名前 (例: "North America Bandwidth")。</td>
    </tr>
    <tr>
      <td><code>product_group</code></td>
      <td>"Full Site Delivery" などの製品のグループまたはカテゴリ。</td>
    </tr>
    <tr>
      <td><code>product_line</code></td>
      <td>この項目が属する製品ライン (例: "Network Services")。</td>
    </tr>
    <tr>
      <td><code>region</code></td>
      <td>サービス利用が発生したリージョン (例: "North America")。</td>
    </tr>
    <tr>
      <td><code>service_name</code></td>
      <td>このコスト項目に関連付けられたサービス名で、多くの場合、 <code>product_name</code>.</td>
    </tr>
    <tr>
      <td><code>usage_type</code></td>
      <td>請求対象となる利用タイプ (例: "Bandwidth")。</td>
    </tr>
    <tr>
      <td><code>usage_type_cd</code></td>
      <td>"North America Bandwidth" など、利用タイプを表すコードまたはラベル。</td>
    </tr>
  </tbody>
</table>

{{% /tab %}}
{{% tab "Twilio" %}}

<table>
  <thead>
    <tr>
      <th style="width: 200px;">タグ名</th>
      <th>タグの説明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>account_sid</code></td>
      <td>Twilio アカウントを識別する英数字の文字列。</td>
    </tr>
    <tr>
      <td><code>category</code></td>
      <td>使用状況のカテゴリ。詳細については、<a href="https://www.twilio.com/docs/usage/api/usage-record#usage-categories" target="_blank">使用状況カテゴリ</a>を参照します。</td>
    </tr>
    <tr>
      <td><code>charge_description</code></td>
      <td>請求の説明。</td>
    </tr>
    <tr>
      <td><code>count_unit</code></td>
      <td>カウントの測定単位 (通話の場合は通話数、SMS の場合はメッセージ数など)。</td>
    </tr>
    <tr>
      <td><code>usage_unit</code></td>
      <td>使用状況の測定単位 (通話の場合は分、SMS の場合はメッセージ数など)。</td>
    </tr>
  </tbody>
</table>

[101]: https://www.twilio.com/docs/usage/api/usage-record#usage-categories

{{% /tab %}}
{{< /tabs >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/cloud_cost_management/setup/custom
[2]: /ja/cloud_cost_management
[3]: https://app.datadoghq.com/cost/explorer
[4]: https://app.datadoghq.com/cost/tags?cloud=custom
[5]: /ja/dashboards
[6]: /ja/notebooks
[7]: /ja/monitors/types/cloud_cost
[8]: https://app.datadoghq.com/cost/settings/accounts
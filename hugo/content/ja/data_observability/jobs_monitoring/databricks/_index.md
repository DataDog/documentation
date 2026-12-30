---
aliases:
- /ja/data_jobs/databricks
description: 'OAuth または Personal Access Token による認証と Datadog Agent のインストールを使用して、Databricks
  ワークスペース向けの Data Observability: Jobs Monitoring を有効にします。'
further_reading:
- link: /data_jobs
  tag: ドキュメント
  text: 'Data Observability: Jobs Monitoring'
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: Data Observability Monitor
- link: https://www.datadoghq.com/blog/databricks-serverless-jobs-datadog/
  tag: ブログ
  text: Databricks のサーバーレスジョブ監視で問題を検出し、コストを最適化
title: 'Databricks 向け Data Observability: Jobs Monitoring の有効化'
---
[Data Observability: Jobs Monitoring][7] は、クラスターまたはサーバーレスコンピュートで実行される Databricks ジョブとワークフローのパフォーマンスと信頼性を可視化します。

## セットアップ {#setup}

<div class="alert alert-info">Databricks ワークスペースで [<a href="https://docs.databricks.com/en/security/network/front-end/index.html">Networking Restrictions</a>](ネットワーク制限) が有効になっている場合は、Datadog の {{< region-param key="ip_ranges_url_webhooks" link="true" text="webhook IP ranges" >}} を許可リストに追加します。ワークスペースで Private Link を使用している場合は、以下の [<strong>Private Link Connectivity</strong>](Private Link 接続) タブを参照します。</div>

以下の手順に従って、Databricks 向けの Data Observability: Jobs Monitoring を有効にします。

1. [Databricks ワークスペース向けの Datadog-Databricks インテグレーションを設定します](#configure-the-datadog-databricks-integration)。
1. [ワークスペース内の Databricks クラスターに Datadog Agent をインストールします](#install-the-datadog-agent)。


### Datadog-Databricks インテグレーションの設定 {#configure-the-datadog-databricks-integration}

{{< tabs >}}

{{% tab "OAuth でのサービスプリンシパルの使用" %}}

<div class="alert alert-danger">新しいワークスペースインテグレーションは、OAuth を使用して認証する必要があります。Personal Access Token で既に統合されているワークスペースは引き続き機能し、いつでも OAuth に切り替えることができます。ワークスペースで OAuth の使用を開始すると、Personal Access Token に戻すことはできません。</div>

#### Databricks でのサービスプリンシパルの作成と構成 {#create-and-configure-the-service-principal-in-databricks}

1. **Databricks managed** サービスプリンシパルの代わりに **Microsoft Entra ID managed** サービスプリンシパルを使用する場合は、まず Microsoft Entra ID にアプリケーションを登録します([Microsoft Entra のドキュメント][22]): 
   1. 少なくともクラウドアプリケーション管理者の権限で [Microsoft Entra 管理センター][23] にサインインします。組織に複数のテナントがある場合は、[**Directories + subscriptions**](ディレクトリ + サブスクリプション) を使用して正しいテナントに切り替えます。
   1. [**Entra ID > App registrations**](Entra ID > アプリの登録) に移動し、[**New registration**](新規登録) をクリックします。
   1. 名前を入力し、[**Accounts in this organizational directory only (Single tenant)**](この組織ディレクトリ内のアカウントのみ (シングルテナント)) を選択して、[**Register**](登録) をクリックします。
   1. アプリケーションの [**Overview**](概要) ページで、[**Application (client) ID**](アプリケーション (クライアント) ID) と [**Directory (tenant) ID**](ディレクトリ (テナント) ID) をメモします。
   1. [**Certificates & secrets > Client secrets > New client secret**](証明書とシークレット > クライアントシークレット > 新しいクライアントシークレット) をクリックします。説明を入力し、有効期限を設定可能な最長期間 (730 日) に設定して、[**Add**](追加) をクリックします。生成されたシークレット値をコピーします。これは一度しか表示されません。
1. **Databricks ワークスペース管理者**として、ワークスペースの右上隅にあるプロフィールをクリックして {{< ui >}}Settings{{< /ui >}} に移動します。
1. {{< ui >}}Identity and access{{< /ui >}}タブで、{{< ui >}}Service principals{{< /ui >}}の横にある{{< ui >}}Manage{{< /ui >}}をクリックします。
1. {{< ui >}}Add service principal{{< /ui >}}をクリックし、{{< ui >}}Add new{{< /ui >}}をクリックします。

   <div class="alert alert-warning">Azure Databricks の場合は、管理タイプ [Databricks managed](Databricks 管理) を選択します。上記で Microsoft Entra ID アプリケーションを登録した場合は、代わりに [Microsoft Entra ID managed](Microsoft Entra ID 管理) を選択し、メモした [<strong>Application (client) ID</strong>] を貼り付けます。</div>
1. 名前を入力し、サービスプリンシパルに対して以下のワークスペース権限を有効にします: 
   - {{< ui >}}Workspace access{{< /ui >}}
   - {{< ui >}}Databricks SQL access{{< /ui >}}
   - {{< ui >}}Admin access{{< /ui >}}: Datadog が必要とするワークスペース管理者アクセス権を付与します。これは、サービスプリンシパルを `admins` グループに追加することと同等です。

   <div class="alert alert-info">[<strong>Admin access</strong>](管理者アクセス) 権限を付与できない場合は、Advanced Configuration の <a href="#permissions">権限</a>セクションの説明に従い、代わりにきめ細かなアクセス権を設定します。</div>
1. [**Add**] をクリックします。

1. **Databricks managed** サービスプリンシパルを作成した場合は、その名前をクリックします。{{< ui >}}Secrets{{< /ui >}}タブで、{{< ui >}}Generate secret{{< /ui >}}をクリックします。
   1. {{< ui >}}Lifetime (days){{< /ui >}}を許可されている最大値（730）に設定します。
   1. {{< ui >}}Scope{{< /ui >}}を`all-apis`に設定します。

   1. {{< ui >}}Generate{{< /ui >}}をクリックします。

   1. クライアント ID とクライアントシークレットをメモします。

  {{< img src="data_jobs/databricks/client-id-secret.png" alt="Databricks では、新しい OAuth シークレットに関連付けられたクライアント ID とシークレットを表示するダイアログが開きます。" style="width:70%;" >}}

   **Microsoft Entra ID managed** サービスプリンシパルを作成した場合は、Microsoft Entra ID で生成したクライアント ID とシークレットを使用します。

1. {{< ui >}}Permissions{{< /ui >}}タブで、{{< ui >}}Grant access{{< /ui >}}をクリックします。新しいサービスプリンシパルを検索し、{{< ui >}}Manage{{< /ui >}}権限を付与して、{{< ui >}}Save{{< /ui >}}をクリックします。

#### Databricks ワークスペースの Datadog への追加 {#add-the-databricks-workspace-to-datadog}

1. Datadog で、Databricks インテグレーションタイルを開きます。
1. {{< ui >}}Configure{{< /ui >}}タブで、{{< ui >}}Add Databricks Workspace{{< /ui >}}をクリックします。
1. ワークスペース名、Databricks ワークスペースの URL、生成したクライアント ID とシークレットを入力します。
   {{< img src="data_jobs/databricks/connect-workspace-form-m2m.png" alt="Datadog-Databricks インテグレーションタイルに、Databricks ワークスペースが表示されます。このワークスペースには、名前、URL、クライアント ID、クライアントシークレットがあります。" style="width:100%;" >}}
1. **Microsoft Entra ID managed** サービスプリンシパルを作成した場合は、[**Use Microsoft Entra ID managed service principal**](Microsoft Entra ID 管理のサービスプリンシパルを使用) チェックボックスをオンにし、先ほどメモした [**Directory (tenant) ID**] を入力します。
1. Datadog がクエリに使用する [Databricks SQL Warehouse][19] の ID を指定します。Datadog は、このウェアハウスを使用して Unity Catalog の [システムテーブル][20] を読み取ります。これらのテーブルは、Jobs Monitoring と [Cloud Cost Management][18] における Databricks のコスト可視化、サーバーレスジョブ監視、SQL ウェアハウスとクエリの監視、および [Quality Monitoring][21] を支えています。
   1. Databricks で {{< ui >}}SQL Warehouses{{< /ui >}} に移動し、Datadog で使用するウェアハウスを選択します。Pro または Serverless である必要があります。Classic ウェアハウスはサポートされていません。コストを削減するには、専用の 2XS ウェアハウスを使用し、[Auto Stop](自動停止) を 5～10 分に設定します。
   1. ウェアハウスの概要ページから ID をコピーし(ウェアハウスの URL の最後のセグメントでもあります)、インテグレーションタイルに入力します。
   1. ウェアハウスの {{< ui >}}Permissions{{< /ui >}} タブ (右上) で、サービスプリンシパルに `CAN USE` を付与します。
   1. サービスプリンシパルに Unity Catalog の [システムテーブル][20] への読み取りアクセス権を付与します。{{< ui >}}SQL Editor{{< /ui >}}で、サービスプリンシパルのクライアント ID (表示名ではありません) を使用して、次のコマンドを実行します: 

      ```sql
      GRANT USE CATALOG ON CATALOG system TO `<CLIENT-ID>`;
      GRANT USE SCHEMA ON CATALOG system TO `<CLIENT-ID>`;
      GRANT SELECT ON CATALOG system TO `<CLIENT-ID>`;
      ```

      <div class="alert alert-info">これらのコマンドを実行するユーザーには、 <code>MANAGE</code> に対する権限 <code>CATALOG system</code>.</div>
   1. サービスプリンシパルを `databricks_pii_access` アカウントレベルのグループに追加します。Databricks はグループ外のプリンシパルに対して SQL クエリテキストをマスクするため、サーバーレスジョブ監視と SQL ウェアハウスおよびクエリの監視には、このグループへの所属が必要です。詳細な要件については、[クエリテキストへのアクセス](#query-text-access)を参照してください。
1. [**Select products to set up integration**](統合を設定する製品を選択) セクションで、Data Observability: Jobs Monitoring が {{< ui >}}Enabled{{< /ui >}} になっていることを確認します。
1. {{< ui >}}Datadog Agent Setup{{< /ui >}} セクションで、次のいずれかを選択します
    [- [Managed by Datadog (recommended)](?tab=datadogmanagedglobalinitscriptrecommended#install-the-datadog-agent)](Datadog による管理 (推奨)): Datadog がワークスペース内のグローバル初期化スクリプトを使用して Datadog Agent をインストールおよび管理します。
    [- [Manually](?tab=manuallyinstallaglobalinitscript#install-the-datadog-agent)](手動): [以下の手順](?tab=manuallyinstallaglobalinitscript#install-the-datadog-agent)に従い、Datadog Agent をすべてのクラスターまたは特定の Databricks クラスターにインストールするための初期化スクリプトをインストールして管理します。

[18]: https://docs.datadoghq.com/ja/cloud_cost_management/
[19]: https://docs.databricks.com/aws/en/compute/sql-warehouse/
[20]: https://docs.databricks.com/aws/en/admin/system-tables/
[21]: /ja/data_observability/quality_monitoring/data_warehouses/databricks/
[22]: https://learn.microsoft.com/entra/identity-platform/howto-create-service-principal-portal
[23]: https://entra.microsoft.com

{{% /tab %}}

{{% tab "Private Link 接続" %}}

Databricks ワークスペースが [Private Link 接続][25] を使用してデプロイされている場合、Datadog は Databricks API に直接アクセスできません。この場合、環境にデプロイされた [Private Action Runner][26] を使用する必要があります。

セットアップ手順の詳細については、[Private Link 接続][15] を参照します。

[15]: /ja/data_observability/jobs_monitoring/databricks/private_link
[25]: https://docs.databricks.com/aws/en/security/network/front-end/front-end-private-connect
[26]: https://docs.datadoghq.com/ja/actions/private_actions/

{{% /tab %}}

{{% tab "パーソナルアクセストークン (レガシー) の使用" %}}

<div class="alert alert-danger">このオプションは、2025-07-07 より前に作成されたワークスペース統合でのみ利用できます。新しいワークスペース統合では、OAuth を使用した認証が必要です。</div>

1. Databricks ワークスペースで、右上のプロフィールをクリックし、{{< ui >}}Settings{{< /ui >}} に移動します。左側のサイドバーで {{< ui >}}Developer{{< /ui >}} を選択します。{{< ui >}}Access tokens{{< /ui >}}の横にある {{< ui >}}Manage{{< /ui >}} をクリックします。
1. [{{< ui >}}Generate new token{{< /ui >}}] をクリックし、[{{< ui >}}Comment{{< /ui >}}] フィールドに「Datadog Integration」と入力します。[{{< ui >}}Lifetime (days){{< /ui >}}] の値を許容される最大値 (730 日) に設定し、トークンの有効期限が切れる前に更新するためのリマインダーを作成します。次に {{< ui >}}Generate{{< /ui >}} をクリックします。トークンを控えます。

   **重要:** 
   * [Datadog 管理の初期化スクリプトのインストール (推奨)](?tab=datadogmanagedglobalinitscriptrecommended#install-the-datadog-agent)の場合、トークンのプリンシパルが [<strong>Workspace Admin</strong>](ワークスペース管理者) であることを確認します。
   * 初期化スクリプトを手動でインストールする場合、トークンのプリンシパルに、監視対象の Databricks ジョブとクラスターに対する [CAN VIEW access][9] があることを確認します。

   代わりに、[Databricks 公式ドキュメント][10]に従い、[サービスプリンシパル][11] のアクセストークンを生成します。サービスプリンシパルには、[<strong>Workspace access</strong>](ワークスペースアクセス) 権限][17]を有効にし、上記の [<strong>Workspace Admin</strong>] または [CAN VIEW access][9] の権限を付与する必要があります。
1. Datadog で、Databricks 統合タイルを開きます。
1. {{< ui >}}Configure{{< /ui >}}タブで、{{< ui >}}Add Databricks Workspace{{< /ui >}}をクリックします。
1. ワークスペース名、Databricks ワークスペースの URL、生成した Databricks トークンを入力します。
   {{< img src="data_jobs/databricks/configure-workspace-form.png" alt="Datadog-Databricks 統合タイルに、Databricks ワークスペースが表示されます。このワークスペースには、名前、URL、API トークンがあります。" style="width:100%;" >}}
1. Datadog がクエリに使用する [Databricks SQL Warehouse][19] の ID を指定します。Datadog はこのウェアハウスを使用して、Unity Catalog の[システムテーブル][20]を読み取ります。これらのテーブルは、Jobs Monitoring と [Cloud Cost Management][18] での Databricks のコスト可視化、サーバーレスジョブ監視、SQL ウェアハウスおよびクエリの監視、[Quality Monitoring][21] を支えています。
   1. Databricks で {{< ui >}}SQL Warehouses{{< /ui >}} に移動し、Datadog が使用するウェアハウスを選択します。[Pro] または [Serverless] である必要があります。Classic Warehouses はサポートされていません。コストを抑えるには、専用の 2XS ウェアハウスを使用し、[Auto Stop](自動停止) を 5-10 分に設定します。
   1. ウェアハウスの概要ページから ID (ウェアハウスの URL の最後の部分でもあります) をコピーし、統合タイルに入力します。
   1. ウェアハウスの {{< ui >}}Permissions{{< /ui >}} タブ (右上) で、トークンのプリンシパルに `CAN USE` を付与します。
   1. トークンのプリンシパルに、Unity Catalog の[システムテーブル][20]への読み取りアクセス権を付与します。トークンがサービスプリンシパルに属する場合、`<PRINCIPAL>` をアプリケーション (クライアント) ID に置き換えます。Databricks ユーザーに属する場合は、ユーザープリンシパル名 (通常はメールアドレス) に置き換えます。次に、{{< ui >}}SQL Editor{{< /ui >}}で、以下のコマンドを実行します。

      ```sql
      GRANT USE CATALOG ON CATALOG system TO `<PRINCIPAL>`;
      GRANT USE SCHEMA ON CATALOG system TO `<PRINCIPAL>`;
      GRANT SELECT ON CATALOG system TO `<PRINCIPAL>`;
      ```

      <div class="alert alert-info">これらのコマンドを実行するユーザーには、 <code>MANAGE</code> に対する権限 <code>CATALOG system</code>.</div>
   1. トークンのプリンシパルを`databricks_pii_access`アカウントレベルのグループに追加します。Databricks はグループ外のプリンシパルに対して SQL クエリテキストをマスクするため、サーバーレスジョブ監視と SQL ウェアハウスおよびクエリの監視には、このグループへの所属が必要です。詳細な要件については、[クエリテキストへのアクセス](#query-text-access)を参照してください。
1. [**Select products to set up integration**] セクションで、Data Observability: Jobs Monitoring が [**Enabled**](有効) になっていることを確認します。
1. {{< ui >}}Datadog Agent Setup{{< /ui >}} セクションで、次のいずれかを選択します
    [- [Managed by Datadog (recommended)](?tab=datadogmanagedglobalinitscriptrecommended#install-the-datadog-agent)]: Datadog がワークスペース内のグローバル初期化スクリプトを使用して Datadog Agent をインストールおよび管理します。
    [- [Manually](?tab=manuallyinstallaglobalinitscript#install-the-datadog-agent)]: [以下の手順](?tab=manuallyinstallaglobalinitscript#install-the-datadog-agent)に従い、Datadog Agent をすべてのクラスターまたは特定の Databricks クラスターにインストールするための初期化スクリプトをインストールして管理します。

[9]: https://docs.databricks.com/en/security/auth-authz/access-control/index.html#job-acls
[10]: https://docs.databricks.com/en/admin/users-groups/service-principals.html#manage-personal-access-tokens-for-a-service-principal
[11]: https://docs.databricks.com/en/admin/users-groups/service-principals.html#what-is-a-service-principal
[17]: https://docs.databricks.com/aws/en/security/auth/entitlements#entitlements-overview
[18]: https://docs.datadoghq.com/ja/cloud_cost_management
[19]: https://docs.databricks.com/aws/en/compute/sql-warehouse/
[20]: https://docs.databricks.com/aws/en/admin/system-tables/
[21]: /ja/data_observability/quality_monitoring/data_warehouses/databricks/


{{% /tab %}}

{{< /tabs >}}

### Datadog Agent のインストール {#install-the-datadog-agent}

オールパーパスクラスターまたはジョブクラスターで実行される Databricks ジョブを監視するには、Databricks クラスターに Datadog Agent をインストールする必要があります。[サーバーレスコンピューティング][4]上のジョブを監視する場合、この手順は不要です。

{{< tabs >}}
{{% tab "Datadog管理のグローバル初期化スクリプト（推奨）" %}}

Datadog は、Databricks ワークスペースにグローバル初期化スクリプトをインストールして管理できます。ワークスペース内の各クラスターが起動すると、そのクラスターに Datadog Agent がインストールされます。

<div class="alert alert-danger">
<ul>
<li><strong>Standard</strong> アクセスモードの Databricks クラスターにはグローバル初期化スクリプトをインストールできないため、この設定はそれらのクラスターでは機能しません。<strong>Standard</strong> アクセスモードのクラスターを使用する場合、Datadog は、複数のクラスターに対して<a href="?tab=manuallyconfigureaclusterpolicy#install-the-datadog-agent">クラスターポリシーを手動で構成する</a>か、<a href="?tab=manuallyinstallonaspecificcluster#install-the-datadog-agent">特定のクラスターに手動でインストールする</a>ことを推奨します。</li>
<li>Datadog が Datadog のグローバル初期化スクリプトをインストールして管理するこの方法には、[<strong>Workspace Admin</strong>] 権限を持つ Databricks アクセストークンが必要です。CAN VIEW 権限を持つトークンでは、Datadog は Databricks アカウントのグローバル初期化スクリプトを管理できません。</li>
</ul>
</div>

#### ワークスペースを Datadog と統合する場合 {#when-integrating-a-workspace-with-datadog}

1. **[Select products to set up integration](統合する製品を選択)** セクションで、Data Observability: Jobs Monitoring 製品が **[Enabled](有効)** になっていることを確認します。
1. {{< ui >}}Datadog Agent Setup{{< /ui >}}セクションで、{{< ui >}}Managed by Datadog{{< /ui >}}トグルボタンを選択します。
1. {{< ui >}}Select API Key{{< /ui >}} をクリックして、既存の Datadog API キーを選択するか、新しい Datadog API キーを作成します。
1. (任意) ジョブとの関連付けに使用するドライバーとワーカーのログを収集しない場合は、{{< ui >}}Enable Log Collection{{< /ui >}} を無効にします。
1. {{< ui >}}Save Databricks Workspace{{< /ui >}}をクリックします。
   {{< img src="data_jobs/databricks/configure-data-jobs-monitoring-new-2.png" alt="Datadog-Databricks 統合タイルで Databricks ワークスペースを追加する際の Datadog Agent のセットアップDatadog は、グローバル init スクリプトをインストールおよび管理できます。" style="width:100%;" >}}

#### Datadog と統合済みの Databricks ワークスペースに init スクリプトを追加する場合 {#when-adding-the-init-script-to-a-databricks-workspace-already-integrated-with-datadog}

1. **[Configure](構成)** タブで、ワークスペースのリストから該当するワークスペースをクリックします。
1. {{< ui >}}Configured Products{{< /ui >}}タブをクリックします。
1. Data Observability: Jobs Monitoring 製品が **[Enabled]** になっていることを確認します。
1. {{< ui >}}Datadog Agent Setup{{< /ui >}}セクションで、{{< ui >}}Managed by Datadog{{< /ui >}}トグルボタンを選択します。
1. {{< ui >}}Select API Key{{< /ui >}}をクリックして、既存のDatadog APIキーを選択するか、新しいDatadog APIキーを作成します。
1. (任意) ジョブとの関連付けに使用するドライバーとワーカーのログを収集しない場合は、{{< ui >}}Enable Log Collection{{< /ui >}} を無効にします。
1. ブラウザウィンドウの下部にある **[Save Databricks Workspace](Databricks ワークスペースを保存)** をクリックします。
   {{< img src="data_jobs/databricks/configure-data-jobs-monitoring-existing.png" alt="Datadog-Databricks 統合タイルで、統合に追加済みの Databricks ワークスペースに対する Datadog Agent のセットアップDatadog は、グローバル init スクリプトをインストールおよび管理できます。" style="width:100%;" >}}

必要に応じて、Databricks UI でクラスターの {{< ui >}}Advanced Configuration{{< /ui >}} セクションに以下の環境変数を設定するか、Databricks API を使用して [Spark env vars][2] として設定することで、Databricks クラスターと Spark のパフォーマンスメトリクスにタグを追加できます。

| 変数                 | 説明                                                                                                                                                      |
|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| DD_TAGS                  | Databricks クラスターと Spark のパフォーマンスメトリクスにタグを追加します。カンマまたはスペースで区切った key:value ペア。[Datadog のタグ規則][1] に従います。例: `env:staging,team:data_engineering` |
| DD_ENV                   | このクラスターからのメトリクス、トレース、ログの `env` 環境タグを上書きします。デフォルトでは、Databricks ワークスペース名が env として使用されます。|
| DD_LOGS_CONFIG_PROCESSING_RULES | 収集したログを処理ルールでフィルタリングします。詳細については、[高度なログ収集][3] を参照します。 |


[1]: /ja/getting_started/tagging/
[2]: https://docs.databricks.com/api/workspace/clusters/edit#spark_env_vars
[3]: /ja/agent/logs/advanced_log_collection/?tab=environmentvariable#global-processing-rules

{{% /tab %}}

{{% tab "クラスターポリシーの手動構成" %}}

この方法は、**[Standard](標準)** アクセスモードのクラスターに推奨されます。

**init スクリプトの作成**

1. Databricks で、以下の内容の init スクリプトファイルを [Unity Catalog ボリューム][26] に作成します。ボリュームパス (例: `/Volumes/catalog_name/schema_name/volume_name/datadog-init-script.sh`) を必ず控えておいてください。

    ```shell
    #!/bin/bash

    # Download and run the latest init script
    curl -L https://install.datadoghq.com/scripts/install-databricks.sh > djm-install-script
    bash djm-install-script || true
    ```

    The script above downloads and runs the latest init script for Data Observability: Jobs Monitoring in Databricks. If you want to pin your script to a specific version, you can replace the filename in the URL with `install-databricks-0.14.0.sh` to use version `0.14.0`, for example. The source code used to generate this script, and the changes between script versions, can be found on the [Datadog Agent repository][3].

1. init スクリプトへの読み取り専用権限の付与: 
    1. ボリュームレベルで、すべてのアカウントユーザーに `READ VOLUME` 権限を付与します。
    1. カタログレベルで、すべてのアカウントユーザーに `USE CATALOG` 権限を付与します。

   <div class="alert alert-info">Databricks は、Unity Catalog ボリュームの権限を、クラスターを実行するプリンシパルではなく、<strong>クラスター所有者</strong>に対して評価します。</div>

1. **init スクリプトの許可リストへの追加**: **[Standard]** アクセスモードのクラスターでは、init スクリプトのパスを Unity Catalog の許可リストに追加する必要があります。[Databricks ドキュメント][27] の手順に従って、init スクリプトのパスを許可リストに追加します。

**コンピューティングポリシーの構成**

1. {{< ui >}}Compute{{< /ui >}}で、{{< ui >}}Policies{{< /ui >}}タブに移動します。クラスターポリシーがすでにクラスターに適用されている場合は、その既存のポリシーに移動して編集します。そのポリシーを使用するすべてのクラスターにポリシーが自動的に適用されるため、この方法のほうが簡単です。そうでない場合は、{{< ui >}}Create Policy{{< /ui >}}をクリックして新しいポリシーを作成します。
1. init スクリプトをクラスターポリシーに追加するには、{{< ui >}}Definition{{< /ui >}} セクションで {{< ui >}}Add Definition{{< /ui >}} をクリックします。開いたモーダルで、各フィールドに入力します: 
   1. {{< ui >}}Field{{< /ui >}}ドロップダウンで、{{< ui >}}init_scripts{{< /ui >}}を選択します。
   1. {{< ui >}}Source{{< /ui >}}ドロップダウンで、{{< ui >}}Volume{{< /ui >}}を選択します。
   1. {{< ui >}}Destination{{< /ui >}}の下に、初期化スクリプトへのボリュームパスを入力します。
   1. {{< ui >}}Add{{< /ui >}}をクリックします。
1. 環境変数を設定します。作成したクラスターポリシーに、以下の各環境変数を追加する必要があります: 

   | キー                  | 説明                  |
   |----------------------|------------------------------|
   | DD_API_KEY           | [Datadog API キー][1]。  |
   | DD_SITE              | Your [Datadog site][2].     |
   | DATABRICKS_WORKSPACE | Databricks ワークスペースの名前。[Datadog-Databricks 統合ステップ](#configure-the-datadog-databricks-integration)で指定した名前と一致する必要があります。|

   1. 上記の各変数について、{{< ui >}}Definition{{< /ui >}}セクションで{{< ui >}}Add Definition{{< /ui >}}をクリックします。開いたモーダルで、各フィールドに入力します: 
       1. {{< ui >}}Field{{< /ui >}}ドロップダウンで、{{< ui >}}spark_env_vars{{< /ui >}}を選択します。
       1. {{< ui >}}Key{{< /ui >}}フィールドに、環境変数のキーを入力します。
       1. {{< ui >}}Value{{< /ui >}}フィールドに、環境変数の値を入力します。
       1. {{< ui >}}Type{{< /ui >}}ドロップダウンで、{{< ui >}}Fixed{{< /ui >}}を選択します。
       1. 機密性の高い値が見える機会を減らすには、{{< ui >}}Hidden{{< /ui >}} チェックボックスをオンにします。
   1. 必要に応じて、`DD_ENV` や `DD_SERVICE` など、その他の init スクリプトのパラメーターと Datadog の環境変数を設定します。以下のパラメーターを使用してスクリプトを構成できます: 

      | 変数                 |  説明                                                                                                                                                      |  デフォルト |
      |--------------------------| ------------------------------------------------------------------------------------------------------------------------------------------------------------------| ---------|
      | DRIVER_LOGS_ENABLED      | Datadog で Spark ドライバーのログを収集します。                                                                                                                         | false   |
      | WORKER_LOGS_ENABLED      | Datadog で Spark ワーカーのログを収集します。                                                                                                                           | false   |
      | DD_TAGS                  | Databricks クラスターと Spark のパフォーマンスメトリクスにタグを追加します。カンマまたはスペースで区切った key:value ペア。[Datadog のタグ規則][4] に従います。例: `env:staging,team:data_engineering` |         |
      | DD_ENV                   | このクラスターからのメトリクス、トレース、ログの `env` 環境タグを上書きします。デフォルトでは、Databricks ワークスペース名が env として使用されます。                                                                                        |         |
      | DD_LOGS_CONFIG_PROCESSING_RULES | 処理ルールを使用して、収集されたログをフィルタリングします。詳細については、[高度なログ収集][5]を参照します。|         |

1. 新しいポリシーを作成する場合は{{< ui >}}Create{{< /ui >}}を、既存のポリシーを更新する場合は{{< ui >}}Save{{< /ui >}}をクリックします。既存のポリシーを更新した場合、そのポリシーを使用しているすべてのクラスターに、次回の再起動時に変更が自動的に適用されます。新しいポリシーを作成した場合は、以下の手順に従ってクラスターに適用します。

**クラスターにクラスターポリシーを適用する**

1. {{< ui >}}Compute{{< /ui >}}で、更新するクラスターを選択するか、{{< ui >}}Create Compute{{< /ui >}}をクリックして新しいクラスターを作成します。
1. 上部の{{< ui >}}Policy{{< /ui >}}ドロップダウンで、作成したポリシーを選択します。
1. 変更を保存するには、{{< ui >}}Confirm{{< /ui >}}をクリックします。ポリシーを有効にするには、クラスターを再起動する必要があります。

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /ja/getting_started/site/
[3]: https://github.com/DataDog/datadog-agent/blob/main/pkg/fleet/installer/setup/djm/databricks.go
[4]: /ja/getting_started/tagging/
[5]: /ja/agent/logs/advanced_log_collection/?tab=environmentvariable#global-processing-rules
[26]: https://docs.databricks.com/en/connect/unity-catalog/volumes.html
[27]: https://docs.databricks.com/en/data-governance/unity-catalog/manage-privileges/allowlist#how-to-add-items-to-the-allowlist

{{% /tab %}}

{{% tab "グローバル初期化スクリプトを手動でインストールする" %}}

<div class="alert alert-danger">
この設定は <strong>Standard</strong> アクセスモードの Databricks クラスターでは機能しません。これらのクラスターにはグローバル初期化スクリプトをインストールできないためです。<strong>Standard</strong> アクセスモードのクラスターを使用している場合、Datadog は <a href="?tab=manuallyconfigureaclusterpolicy#install-the-datadog-agent">クラスターポリシーを手動で構成する</a>か、<a href="?tab=manuallyinstallonaspecificcluster#install-the-datadog-agent">特定のクラスターに手動でインストールする</a>ことを推奨しています。
</div>

1. Databricks で、ページ右上の表示名 (メールアドレス) をクリックします。
1. {{< ui >}}Settings{{< /ui >}}を選択し、{{< ui >}}Compute{{< /ui >}}タブをクリックします。
1. {{< ui >}}All purpose clusters{{< /ui >}}セクションの{{< ui >}}Global init scripts{{< /ui >}}の横にある{{< ui >}}Manage{{< /ui >}}をクリックします。
1. {{< ui >}}Add{{< /ui >}}をクリックします。スクリプトに名前を付けます。次に、{{< ui >}}Script{{< /ui >}}フィールドに以下のスクリプトをコピーして貼り付け、プレースホルダーをパラメーター値に置き換えます。

   ```shell
   #!/bin/bash

   # Required parameters
   export DD_API_KEY=<YOUR API KEY>
   export DD_SITE=<YOUR DATADOG SITE>
   export DATABRICKS_WORKSPACE="<YOUR WORKSPACE NAME>"

   # Download and run the latest init script
   curl -L https://install.datadoghq.com/scripts/install-databricks.sh > djm-install-script
   bash djm-install-script || true
   ```

   上記のスクリプトは必要なパラメーターを設定し、Databricks における Data Observability: Jobs Monitoring 用の最新の初期化スクリプトをダウンロードして実行します。スクリプトを特定のバージョンに固定したい場合は、たとえば URL 内のファイル名を `install-databricks-0.14.0.sh` に置き換えることで、バージョン `0.14.0` を使用できます。このスクリプトの生成に使用されたソースコードと、スクリプトのバージョン間の変更点は、[Datadog Agent リポジトリ][3]で確認できます。

1. すべての新規および再起動されたクラスターでスクリプトを有効にするには、{{< ui >}}Enabled{{< /ui >}}をオンにします。
   {{< img src="data_jobs/databricks/toggle.png" alt="Databricks UI、[管理設定]、グローバル初期化スクリプト「install-datadog-agent」という名前のスクリプトが、有効なトグルスイッチと共にリストに表示されます。" style="width:100%;" >}}
1. {{< ui >}}Add{{< /ui >}}をクリックします。

#### 必要な初期化スクリプトパラメーターの設定{#set-the-required-init-script-parameters}

グローバルinitスクリプトの冒頭で、initスクリプトパラメーターの値を指定します。

```bash
export DD_API_KEY=<YOUR API KEY>
export DD_SITE=<YOUR DATADOG SITE>
export DATABRICKS_WORKSPACE="<YOUR WORKSPACE NAME>"
```

オプションで、`DD_ENV`や `DD_SERVICE` など、他の init スクリプトパラメーターや Datadog 環境変数をここで設定することもできます。スクリプトは、以下のパラメーターを使用して構成できます。

| 変数                 | 説明                                                                                                                                                      | デフォルト |
|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------|
| DD_API_KEY               | [Datadog API キー][1]。                                                                                                                                       |         |
| DD_SITE                  | Your [Datadog site][2].                                                                                                                                          |         |
| DATABRICKS_WORKSPACE     | Databricks ワークスペースの名前。[Datadog-Databricks統合ステップ](#configure-the-datadog-databricks-integration)で指定した名前と一致させる必要があります。名前に空白文字が含まれる場合は、二重引用符で囲みます。|         |
| DRIVER_LOGS_ENABLED      | Datadog で Spark ドライバーのログを収集します。                                                                                                                         | false   |
| WORKER_LOGS_ENABLED      | Datadog で Spark ワーカーのログを収集します。                                                                                                                        | false   |
| DD_TAGS                  | Databricks クラスターおよび Spark パフォーマンスメトリクスにタグを追加します。カンマまたはスペースで区切られた key:value ペア。[Datadog のタグ付け規則][4]に従います。例: `env:staging,team:data_engineering` |         |
| DD_ENV                   | このクラスターからのメトリクス、トレース、ログの`env`環境タグを上書きします。デフォルトでは、Databricks ワークスペース名が env として使用されます。                                                                                        |         |
| DD_LOGS_CONFIG_PROCESSING_RULES | 処理ルールを使用して、収集されたログをフィルタリングします。詳細については、[高度なログ収集][5]を参照します。 |         |

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /ja/getting_started/site/
[3]: https://github.com/DataDog/datadog-agent/blob/main/pkg/fleet/installer/setup/djm/databricks.go
[4]: /ja/getting_started/tagging/
[5]: /ja/agent/logs/advanced_log_collection/?tab=environmentvariable#global-processing-rules

{{% /tab %}}

{{% tab "特定のクラスターへの手動インストール" %}}

1. Databricks で、[Unity Catalog ボリューム][26]に以下の内容で初期化スクリプトファイルを作成します。ボリュームパス (例: `/Volumes/catalog_name/schema_name/volume_name/datadog-init-script.sh`) を必ず控えておいてください。

   ```shell
   #!/bin/bash

   # Download and run the latest init script
   curl -L https://install.datadoghq.com/scripts/install-databricks.sh > djm-install-script
   bash djm-install-script || true
   ```

   上記のスクリプトは、Databricks における Data Observability: Jobs Monitoring の最新の初期化スクリプトをダウンロードして実行します。スクリプトを特定のバージョンに固定したい場合は、URL 内のファイル名を置き換えることができます (例: バージョン `0.14.0` を使用するには `install-databricks-0.14.0.sh` に置き換えます)。このスクリプトの生成に使用されたソースコードと、スクリプトバージョン間の変更点は、[Datadog Agent リポジトリ][3]で確認できます。

1. 初期化スクリプトに読み取り専用権限を付与します: 
    1. ボリュームレベルで、アカウントのすべてのユーザーに`READ VOLUME`権限を付与します。
    1. カタログレベルで、アカウントのすべてのユーザーに`USE CATALOG`権限を付与します。

   <div class="alert alert-info">Databricksは、Unity Catalogボリュームの権限を、クラスターを実行しているプリンシパルではなく、<strong>クラスター所有者</strong>に対して評価します。</div>

1. **初期化スクリプトを許可リストに追加します** (**Standard** アクセスモードのクラスターで必要です): クラスターで **Standard** アクセスモードを使用している場合は、初期化スクリプトのパスを Unity Catalog の許可リストに追加する必要があります。[Databricks ドキュメント][27]の手順に従って、初期化スクリプトのパスを許可リストに追加します。

1. クラスター構成ページで、{{< ui >}}Advanced options{{< /ui >}}トグルをクリックします。
1. ページ下部で、{{< ui >}}Init Scripts{{< /ui >}}タブに移動します。

   {{< img src="data_jobs/databricks/init_scripts.png" alt="Databricks UI、クラスター構成の高度なオプション、[Init Scripts] タブ[Destination] ドロップダウンと [Init script path] ファイルセレクター" style="width:80%;" >}}

   - {{< ui >}}Destination{{< /ui >}}ドロップダウンで、{{< ui >}}Volume{{< /ui >}}を選択します。
   - {{< ui >}}Init script path{{< /ui >}}で、初期化スクリプトへのボリュームパスを入力します。
   - {{< ui >}}Add{{< /ui >}}をクリックします。

#### 必要な初期化スクリプトパラメーターの設定{#set-the-required-init-script-parameters-1}

1. Databricksのクラスター構成ページで、{{< ui >}}Advanced options{{< /ui >}}トグルをクリックします。
2. ページ下部で、{{< ui >}}Spark{{< /ui >}}タブに移動します。
   {{< img src="data_jobs/databricks/configure-databricks-cluster-init-script.png" alt="Databricks UI、クラスター構成の高度なオプション、[Spark] タブ[Environment variables] というタイトルのテキストボックスには、DD_API_KEY と DD_SITE の値が含まれています。" style="width:100%;" >}}

   {{< ui >}}Environment variables{{< /ui >}}テキストボックスに、初期化スクリプトパラメーターの値を入力します。

   ```text
   DD_API_KEY=<YOUR API KEY>
   DD_SITE=<YOUR DATADOG SITE>
   DATABRICKS_WORKSPACE=<YOUR WORKSPACE NAME>
   ```

   必要に応じて、`DD_ENV` や `DD_SERVICE` など、他の初期化スクリプトのパラメーターや Datadog 環境変数もここで設定できます。スクリプトは、以下のパラメーターを使用して構成できます。

| 変数                 | 説明                                                                                                                                                      | デフォルト |
|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------|
| DD_API_KEY               | [Datadog API キー][1]。                                                                                                                                       |         |
| DD_SITE                  | Your [Datadog site][2].                                                                                                                                          |         |
| DATABRICKS_WORKSPACE     | Databricks ワークスペースの名前。[Datadog-Databricks 統合ステップ](#configure-the-datadog-databricks-integration)で指定した名前と一致させる必要があります。|         |
| DRIVER_LOGS_ENABLED      | Datadog で Spark ドライバーログを収集します。                                                                                                                         | false   |
| WORKER_LOGS_ENABLED      | Datadog で Spark ワーカーのログを収集します。                                                                                                                        | false   |
| DD_TAGS                  | Databricks クラスターと Spark のパフォーマンスメトリクスにタグを追加します。コンマまたはスペースで区切られた key:value ペア。[Datadog のタグ付け規則][4]に従います。例: `env:staging,team:data_engineering` |         |
| DD_ENV                   | このクラスターのメトリクス、トレース、ログに付く `env` 環境タグを上書きします。デフォルトでは、Databricks ワークスペース名が env として使用されます。                                                                                         |         |
| DD_LOGS_CONFIG_PROCESSING_RULES | 処理ルールを使用して収集したログをフィルタリングします。詳細については、[高度なログ収集][5]を参照してください。|         |


[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /ja/getting_started/site/
[3]: https://github.com/DataDog/datadog-agent/blob/main/pkg/fleet/installer/setup/djm/databricks.go
[4]: /ja/getting_started/tagging/
[5]: /ja/agent/logs/advanced_log_collection/?tab=environmentvariable#global-processing-rules
[26]: https://docs.databricks.com/en/connect/unity-catalog/volumes.html
[27]: https://docs.databricks.com/en/data-governance/unity-catalog/manage-privileges/allowlist#how-to-add-items-to-the-allowlist

3. [{{< ui >}}Confirm{{< /ui >}}] をクリックします。

{{% /tab %}}

{{< /tabs >}}

### 実行中のクラスターの再起動 {#restart-already-running-clusters}

初期化スクリプトは、クラスターの起動時に Agent をインストールします。

実行中の汎用クラスターまたは長期間稼働するジョブクラスターでは、初期化スクリプトで Datadog Agent をインストールするために、手動でクラスターを再起動する必要があります。

ジョブクラスターで実行されるスケジュール済みジョブの場合、初期化スクリプトは次回の実行時に Datadog Agent を自動的にインストールします。

## 検証{#validation}

Datadog で、[Data Observability: Jobs Monitoring] ページを表示し、すべての Databricks ジョブの一覧を確認します。

一部のジョブが表示されない場合は、[Configuration][9] ページに移動して理由を確認します。このページには、クラスターに Agent がまだ構成されていないすべての Databricks ジョブと、設定を完了するための手順が一覧表示されます。

## ネストされたジョブ{#nested-jobs}

Databricks ジョブは、[Run Job](ジョブの実行) タスクを使用して別のジョブをトリガーできます。Jobs Monitoring では、親ジョブと子ジョブが、それぞれ独自の実行を持つ別々のジョブとして表示されます。親ジョブの [Run Job] タスクのスパンには、そのタスクがトリガーした子ジョブの実行へのスパンリンクが含まれます。

親ジョブの実行には、子ジョブが実行されるクラスターも記録されます。これには、それらの子ジョブがさらにトリガーするジョブのクラスターも含まれます。親実行のログには、これらのクラスターからのログが含まれます。

子ジョブが実行されるクラスターにも Datadog Agent が必要です。各クラスターの Agent は、そのクラスターの使用率メトリクスとログを送信します。[Datadog が管理するグローバル初期化スクリプト][36]は、**Standard** アクセスモードのクラスターを除き、起動時にワークスペース内のすべてのクラスターに Agent をインストールします。クラスターポリシーを使用して、または特定のクラスターに Agent をインストールする場合は、子ジョブのクラスターにも同じ設定を適用します。

Datadog をワークスペースに接続するユーザーまたはサービスプリンシパルには、各子ジョブに対する `CAN VIEW` が必要です。これがないと、Datadog はそのジョブのクラスターを親ジョブの実行から除外します。その場合、Databricks インテグレーションタイルに、影響を受ける親ジョブを一覧表示する警告が表示されます。詳細については、[ワークスペースの権限](#workspace-permissions)セクションを参照してください。

## トラブルシューティング{#troubleshooting}

製品のインストール後に Jobs Monitoring にデータが表示されない場合は、以下の手順に従います。

### 初期化スクリプトが実行されていない、または失敗している{#init-script-not-running-or-failing}

1. **クラスターを再起動する**: 初期化スクリプトはクラスターの起動時にのみ実行されます。初期化スクリプトを追加した後にクラスターが再起動されていることを確認します。
1. **初期化スクリプトの実行を確認する**: Databricks でクラスターをクリックし、[{{< ui >}}Event log{{< /ui >}}] タブに移動します。`INIT_SCRIPTS_STARTED` がない場合、このクラスターには初期化スクリプトが適用されていません。[インストール手順](#install-the-datadog-agent)に戻り、初期化スクリプトがクラスターに追加されていることを確認します。
1. **初期化スクリプトの成功を確認する**: イベントログで [`INIT_SCRIPTS_FINISHED`] アクションを見つけ、クリックして JSON を調べ、初期化スクリプトが失敗して終了したかどうかを確認します。
1. **初期化スクリプトの失敗を調査する**: `INIT_SCRIPTS_FINISHED` に失敗が表示される場合は、[クラスターログ配信][29]を有効にして、初期化スクリプトのログを任意の送信先に送信します。ログを Unity Catalog ボリュームに送信することを推奨します。
   {{< img src="data_jobs/databricks/compute_logging_config.png" alt="ログ配信先を設定するオプションが表示された [Logging](ログ) タブを示す Databricks クラスター設定ページ。" style="width:100%;" >}}
   ログ配信を有効にしてクラスターを再起動した後、ログの送信先に移動します。stdout と stderr のログは、以下のパスにあります: 
   ```
   <cluster-log-path>/<cluster-id>/init_scripts/<cluster-id>_<script-hash>/
   ```

### 初期化スクリプトの実行が成功した後にデータが表示されない {#data-not-appearing-after-a-successful-init-script-run}

1. **API キーの検証:** 初期化スクリプトを手動でインストールした場合は、[API キー検証エンドポイント][25]を使用して、スクリプトで指定された Datadog API キーが有効であることを確認します。
1. **Agent の検証:** 初期化スクリプトは Datadog Agent をインストールします。正しくインストールされていることを確認するには、SSH でクラスターに接続し、Agent のステータスコマンドを実行します: 
  ```shell
  sudo datadog-agent status
  ```

## 高度な設定 {#advanced-configuration}

### クラスターでのログ収集のフィルタリング {#filter-log-collection-on-clusters}

#### 個々のクラスターでのログ収集をすべて無効にする {#exclude-all-log-collection-from-an-individual-cluster}
Databricks UI のクラスターの [{{< ui >}}Advanced Configuration{{< /ui >}}] セクション、または Databricks API の [Spark 環境変数][18]として、以下の環境変数を設定します。

```bash
DD_LOGS_CONFIG_PROCESSING_RULES=[{\"type\": \"exclude_at_match\",\"name\": \"drop_all_logs\",\"pattern\": \".*\"}]
```

### 権限{#permissions}
Databricks ワークスペースに接続するユーザーまたはサービスプリンシパルには、以下に説明する権限に加え、次のワークスペースエンタイトルメントが有効になっている必要があります: 

- {{< ui >}}Workspace access{{< /ui >}}
- {{< ui >}}Databricks SQL access{{< /ui >}}

#### ワークスペース権限{#workspace-permissions}

ユーザーまたはサービスプリンシパルに対して、次のいずれかの方法を選択します: 

- **ワークスペース管理者権限** (推奨): {{< ui >}}Workspace Admin{{< /ui >}} 権限を付与します。これにより、Datadog は初期化スクリプトのインストールと更新を自動的に管理できるようになり、設定ミスのリスクが軽減されます。
- **詳細な権限**: より詳細な制御が必要な場合は、以下の[ワークスペースレベルのオブジェクト][19]に最小限の権限を付与すると、ワークスペース内のすべてのジョブ、クラスター、クエリを監視できます: 

  | オブジェクト                 | 権限                                                                                                                                                      |
  |--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
  | [Job][20]                              | CAN VIEW
  | [コンピューティング][21]                          | CAN ATTACH TO
  | [Lakeflow Declarative Pipelines][22]   | CAN VIEW
  | [クエリ][23]                            | CAN VIEW
  | [SQL ウェアハウス][24]                    | CAN MONITOR

#### システムテーブルの権限 {#system-table-permissions}

[セットアップ](#setup)手順では、`CATALOG system`に対する`SELECT`を付与します。カタログレベルの `SELECT` を付与したくない場合は、サービスプリンシパルに Datadog が必要とするリソースのみへのアクセスを許可する、以下のきめ細かい代替手段を使用します:

セットアップ中に提供された SQL ウェアハウスに対する - `CAN USE` 権限。
- `USE CATALOG`および `USE SCHEMA` 権限、ならびに 5 つの必須システムテーブルへの読み取りアクセス権。`<CLIENT-ID>` を、表示名ではなく、サービスプリンシパルのアプリケーション (クライアント) ID に置き換えます。次に、Databricks で {{< ui >}}SQL Editor{{< /ui >}} を開き、以下のコマンドを実行します:

  ```sql
  GRANT USE CATALOG ON CATALOG system TO `<CLIENT-ID>`;
  GRANT USE SCHEMA ON CATALOG system TO `<CLIENT-ID>`;
  GRANT SELECT ON TABLE system.access.column_lineage TO `<CLIENT-ID>`;
  GRANT SELECT ON TABLE system.billing.usage TO `<CLIENT-ID>`;
  GRANT SELECT ON TABLE system.access.workspaces_latest TO `<CLIENT-ID>`;
  GRANT SELECT ON TABLE system.billing.list_prices TO `<CLIENT-ID>`;
  GRANT SELECT ON TABLE system.billing.account_prices TO `<CLIENT-ID>`;
  ```

  これらのコマンドを実行するユーザーは、`CATALOG system`に対する`MANAGE`権限を持っている必要があります。

#### クエリテキストへのアクセス{#query-text-access}

Databricks は、アカウント管理者または `databricks_pii_access` アカウントレベルグループのメンバーではないプリンシパルに対して、SQL クエリテキストをマスクします。マスクされたプリンシパルの場合、クエリテキストは以下で `<Redacted>` として返されます:

- [`system.query.history`][30]システムテーブルの`statement_text`列
- [Query History API][31]
- [List Queries API][32]
- SQL ステートメントのテキストをキャプチャする監査ログイベント

クエリテキストを読み取る以下の機能を使用するには、サービスプリンシパルを `databricks_pii_access` に追加します:

- **サーバーレスジョブの監視**: クラスター上で Datadog Agent が実行されない [サーバーレスコンピューティング][34] で実行されるジョブを監視します。
- **SQL ウェアハウスとクエリの監視**: SQL ウェアハウスで実行されるクエリの可視性と、Datadog が生成する最適化の推奨事項。

Databricks のコストデータ、汎用クラスターとジョブクラスターのジョブ監視、テーブルレベルの [Quality Monitoring][35] メトリクスは、クエリテキストに依存せず、影響を受けません。

グループメンバーシップによって、SQL クエリテキストがマスクされるかどうかが制御されます。これは、統合に必要なシステムテーブルの権限を置き換えるものではありません。[セットアップ](#setup)セクションのカタログ全体への権限付与、または [システムテーブルの権限](#system-table-permissions)セクションのきめ細かい権限付与のいずれかを使用します。

グループを作成し、サービスプリンシパルを追加するには、次の手順を実行します。

1. `databricks_pii_access` グループはデフォルトでは Databricks アカウントに存在せず、ワークスペース管理者が自動的にメンバーになることはありません。大文字と小文字が区別されるため、正確な名前 `databricks_pii_access` で作成します。
   - SCIM または外部 ID プロバイダーを使用してグループを管理していない場合は、{{< ui >}}Account Console{{< /ui >}} > {{< ui >}}User Management{{< /ui >}} > {{< ui >}}Groups{{< /ui >}} > {{< ui >}}Add Group{{< /ui >}} に移動します。
   - SCIM または外部 ID プロバイダーを使用してグループを管理している場合は、代わりにそこでグループを作成します。
1. Datadog-Databricks 統合で使用するサービスプリンシパルまたはトークンプリンシパルをグループに追加します。

詳細については、[アカウントレベルのグループの管理][33]に関する Databricks のドキュメントを参照します。

### 実行時のスパンへのタグ付け {#tag-spans-at-runtime}

{{% djm-runtime-tagging %}}

### クラスタータグの設定 {#configure-cluster-tags}

Databricks のカスタムクラスタータグは自動的にキャプチャされ、Data Observability: Jobs Monitoring と Datadog プラットフォーム全体で利用できます。唯一の例外は Azure リソースグループのタグであり、これらは自動的にキャプチャされません。

タグを手動で追加するには、クラスターの Spark 環境変数で `DD_TAGS` 環境変数を設定します。これは Databricks のカスタムクラスタータグと同じ効果がありますが、手動での構成が必要です。[Datadog のタグ付け規則][28]に従い、カンマまたはスペースで区切った key:value ペアを使用します:

```text
DD_TAGS=env:staging,team:data_engineering
```

### 1 回限りのジョブ実行からのクラスターメトリクスの集計 {#aggregate-cluster-metrics-from-one-time-job-runs}
   この構成は、ジョブのクラスターリソース使用率データを取得したい場合で、[1 回限りの実行 API エンドポイント][8]を介して実行ごとに新しいジョブとクラスターを作成する場合に適用されます (Airflow や Azure Data Factory など、Databricks 外部のオーケストレーションツールを使用する場合によく見られます)。

   [1 回限りの実行 API エンドポイント][8]を通じて Databricks Jobs を送信する場合、各ジョブ実行には一意のジョブ ID が割り当てられます。そのため、一時的なクラスターを使用するジョブのクラスターメトリクスをグループ化して分析することが困難になる場合があります。同じジョブからのクラスター使用率を集計し、複数の実行にわたってパフォーマンスを評価するには、すべての `new_cluster` の `spark_env_vars` 内にある `DD_JOB_NAME` 変数を、リクエストペイロードの `run_name` と同じ値に設定する必要があります。

   1回限りのジョブ実行のリクエストボディの例を以下に示します。

   {{< highlight json "hl_lines=2 18" >}}
   {
      "run_name": "Example Job",
      "idempotency_token": "8f018174-4792-40d5-bcbc-3e6a527352c8",
      "tasks": [
         {
            "task_key": "Example Task",
            "description": "Description of task",
            "depends_on": [],
            "notebook_task": {
               "notebook_path": "/Path/to/example/task/notebook",
               "source": "WORKSPACE"
            },
            "new_cluster": {
               "num_workers": 1,
               "spark_version": "13.3.x-scala2.12",
               "node_type_id": "i3.xlarge",
               "spark_env_vars": {
                  "DD_JOB_NAME": "Example Job"
               }
            }
         }
      ]
   }
   {{< /highlight >}}

### Databricks のネットワーク制限がある環境での Data Observability: Jobs Monitoring の設定 {#set-up-data-observability-jobs-monitoring-with-databricks-networking-restrictions}
[Databricks Networking Restrictions][12]を使用している場合、Datadog が Databricks API にアクセスできず、Databricks ジョブ実行のトレース、タグ、その他のメタデータを収集できない可能性があります。

[IP アクセスリスト][13]で Databricks API へのアクセスを制御している場合、Datadog 固有のものを許可リストに追加すると、 {{< region-param key="ip_ranges_url_webhooks" link="true" text="webhook IP addresses" >}} Datadog がワークスペース内の Databricks API に接続できるようになります。Datadog に API アクセス権を付与するための[個別のワークスペース][16]の IP アクセスリストの設定については、Databricks のドキュメントを参照します。

[Databricks Private Link][14]接続を使用するワークスペースを監視するには、[Private Link 接続][15]を参照します。

[15]: /ja/data_observability/jobs_monitoring/databricks/private_link

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/databricks?search=databricks
[4]: https://docs.databricks.com/aws/en/compute/serverless/
[6]: https://app.datadoghq.com/data-jobs/
[7]: /ja/data_jobs
[8]: https://docs.databricks.com/api/workspace/jobs/submit
[9]: https://app.datadoghq.com/data-jobs/configuration
[12]: https://docs.databricks.com/en/security/network/front-end/index.html
[13]: https://docs.databricks.com/en/security/network/front-end/ip-access-list.html
[14]: https://www.databricks.com/trust/security-features/secure-your-data-with-private-networking
[16]: https://docs.databricks.com/en/security/network/front-end/ip-access-list-workspace
[18]: https://docs.databricks.com/api/workspace/clusters/edit#spark_env_vars
[19]: https://docs.databricks.com/aws/en/security/auth/access-control#access-control-lists-overview
[20]: https://docs.databricks.com/aws/en/security/auth/access-control#job-acls
[21]: https://docs.databricks.com/aws/en/security/auth/access-control#compute-acls
[22]: https://docs.databricks.com/aws/en/security/auth/access-control#lakeflow-declarative-pipelines-acls
[23]: https://docs.databricks.com/aws/en/security/auth/access-control#query-acls
[24]: https://docs.databricks.com/aws/en/security/auth/access-control#sql-warehouse-acls
[25]: https://docs.datadoghq.com/ja/api/latest/authentication/?code-lang=curl#validate-api-key
[28]: /ja/getting_started/tagging/
[29]: https://docs.databricks.com/aws/en/compute/configure#compute-log-delivery
[30]: https://docs.databricks.com/aws/en/admin/system-tables/query-history
[31]: https://docs.databricks.com/api/workspace/queryhistory/list
[32]: https://docs.databricks.com/api/workspace/queries/list
[33]: https://docs.databricks.com/aws/en/admin/users-groups/groups
[34]: https://docs.databricks.com/aws/en/compute/serverless/
[35]: /ja/data_observability/quality_monitoring/data_warehouses/databricks/
[36]: ?tab=datadogmanagedglobalinitscriptrecommended#install-the-datadog-agent
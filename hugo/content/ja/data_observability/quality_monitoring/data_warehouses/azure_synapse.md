---
description: Azure Synapse 専用 SQL プールを Datadog Data Observability に接続して、テーブルをカタログ化し、行数とサイズを追跡します。
further_reading:
- link: /data_observability/
  tag: ドキュメント
  text: Data Observability の概要
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: Data Observability モニター
- link: /integrations/azure/
  tag: ドキュメント
  text: Azure インテグレーション
title: Azure Synapse
---
{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
Azure Synapse 向け Data Observability はプレビュー版です。組織で有効にするには、Datadog の担当者にお問い合わせください。
{{< /callout >}}

## 概要 {#overview}

Azure Synapse インテグレーションは、Datadog Data Observability を Azure Synapse Analytics 専用 SQL プールに接続します。Datadog は、プール、スキーマ、テーブル、カラムのカタログを構築し、各テーブルの行数とサイズを追跡します。

Datadog は、次の 2 種類の専用 SQL プールをサポートしています。

- **ワークスペースプール**: Synapse ワークスペース内の専用 SQL プール(`<WORKSPACE_NAME>.sql.azuresynapse.net`)。
- **スタンドアロンプール**: Azure SQL 論理サーバー上のスタンドアロン専用 SQL プール(旧 Azure SQL Data Warehouse)(`<SERVER_NAME>.database.windows.net`)。Datadog は、サーバーの Azure SQL データベースではなく、専用 SQL プールのみを収集します。

Datadog は、Datadog Azure インテグレーションで構成されたアプリ登録(サービスプリンシパル)を使用して Synapse に対して認証を行います。Datadog は、Azure Resource Manager API を使用して、Synapse ワークスペース、SQL サーバー、および専用 SQL プールを検出します。その後、Microsoft Entra ユーザーとして各プールに接続し、プールのシステムビューからメタデータを読み取ります。

## 前提条件 {#prerequisites}

開始する前に、以下が準備されていることを確認してください。

- アプリ登録を使用して構成された [Datadog Azure インテグレーション][1]。ログ転送とメトリクス収集は、Data Observability には必須ではありません。
- 1 つ以上の Azure Synapse **専用 SQL プール**。サーバーレス SQL プールはサポートされていません。
- 監視するサブスクリプション、Synapse ワークスペース、または SQL サーバーで Azure ロールを割り当てる権限。
- 各プールでユーザーを作成できる Microsoft Entra アカウント: ワークスペースまたは SQL サーバーの Microsoft Entra 管理者、あるいはプール内の `ALTER ANY USER` 権限を持つユーザー。SQL 認証ログインでは `CREATE USER ... FROM EXTERNAL PROVIDER` を実行できないため、Microsoft Entra 認証でサインインします。

  スタンドアロン SQL サーバーには、デフォルトで Microsoft Entra 管理者が存在しません。設定するには、Azure ポータルでサーバーの {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Microsoft Entra ID{{< /ui >}} に移動します。

## Azure で Datadog にアクセス権を付与する{#grant-datadog-access-in-azure}

### ステップ 1: 閲覧者ロールを割り当てる{#step-1-assign-the-reader-role}

監視対象のサブスクリプション、Synapse ワークスペース、または SQL サーバーで、アプリ登録に **閲覧者**ロールを割り当てます。スタンドアロンプールの場合、それらをホストする SQL サーバー、またはそのリソースグループに割り当てます。Datadog はこのロールを使用して、ワークスペース、サーバー、および専用 SQL プールを検出します。

Datadog Azure インテグレーションのために、アプリ登録がこれらのサブスクリプションで既に **閲覧者**または **監視閲覧者**ロールを持っている場合は、このステップをスキップできます。

### ステップ 2: 各プールにデータベースユーザーを作成する{#step-2-create-a-database-user-in-each-pool}

ユーザーを作成できる Microsoft Entra アカウント([前提条件](#prerequisites)セクションを参照)を使用して、監視する各専用 SQL プールに接続し、以下の T-SQL を実行します。ワークスペースプールとスタンドアロンプールでは、同じステートメントを使用します。`<APP_REGISTRATION_NAME>` を、Datadog Azure インテグレーションが使用するアプリ登録の名前に置き換えます: 

```sql
-- Run in each dedicated SQL pool you want to monitor
CREATE USER [<APP_REGISTRATION_NAME>] FROM EXTERNAL PROVIDER;
-- Repeat for each schema to monitor
GRANT SELECT ON SCHEMA :: dbo TO [<APP_REGISTRATION_NAME>];
-- Row counts and sizes
GRANT VIEW DATABASE STATE TO [<APP_REGISTRATION_NAME>];
```

**注記**: 

- Datadog は、`SELECT` を付与したスキーマのみを参照できます。テーブルが `dbo` にない場合は、`dbo` をそれらを含むスキーマに置き換え、スキーマごとに `GRANT SELECT` ステートメントを繰り返します。
- `VIEW DATABASE STATE` がない場合でも、Datadog はテーブルをカタログ化しますが、行数とサイズを収集することはできません。
- アプリ登録名に `]` が含まれている場合は、括弧内に `]]` として記述します。
- データベースユーザーはアプリ登録にリンクされたままになるため、後でアプリ登録の名前を変更してもアクセスは中断されません。

Datadogは読み取りクエリのみを実行します。

### ステップ 3: ファイアウォールで Datadog を許可する{#step-3-allow-datadog-in-the-firewall}

各 Synapse ワークスペース、およびスタンドアロンプールをホストする各 SQL サーバーのファイアウォールルールに、Datadog の IP アドレスを追加します。[List IP Ranges][2] リクエストの `webhooks` フィールドにあるアドレスを追加します。これらのアドレスがないと、Datadog はプールに接続できません。

- 各ワークスペースおよびSQLサーバーでパブリックネットワークアクセスが有効になっていることを確認してください。
- {{< ui >}}Allow Azure services and resources to access this workspace{{< /ui >}} 設定(または SQL サーバー上の {{< ui >}}Allow Azure services and resources to access this server{{< /ui >}})は、Datadog が Azure から接続しないため、Datadog には適用されません。
- ファイアウォールルールの変更が反映されるまで、最大 5 分かかる場合があります。

<div class="alert alert-warning">IP 範囲は Datadog サイトごとに異なります。該当の {{< region-param key="ip_ranges_url" link="true" text="IP Ranges" >}} ページを確認し、正しいサイト固有のエンドポイント URL から IP アドレスを取得していることを確かめます。</div>

プライベートエンドポイントのみを許可するワークスペースおよびサーバーはサポートされていません。

## Datadog でインテグレーションを設定{#configure-the-integration-in-datadog}

1. Datadog で、{{< ui >}}Data Observability{{< /ui >}} > [{{< ui >}}Settings{{< /ui >}}][3] に移動します。
2. {{< ui >}}Azure Synapse{{< /ui >}} セクションで、{{< ui >}}Configure{{< /ui >}} をクリックします。

   セクションに {{< ui >}}Install Azure integration{{< /ui >}} が表示される場合は、まずアプリ登録を使用して [Datadog Azure インテグレーション][1] を構成します。

3. アクセス権を付与したアプリ登録を選択し、{{< ui >}}Configure{{< /ui >}} をクリックします。
4. {{< ui >}}Monitor Azure Synapse{{< /ui >}} をオンにします。
5. 必要に応じて、{{< ui >}}Pool filters{{< /ui >}} を追加します。アプリ登録がアクセスできるすべての専用 SQL プールを監視するにはフィールドを空のままにするか、ワークスペース、サーバー、またはプールごとにフィルターを 1 つ追加します: 
   - `<WORKSPACE_NAME>`: このワークスペース内のすべての専用 SQL プールと一致します。
   - `<SERVER_NAME>`: この SQL サーバー上のすべてのスタンドアロン専用 SQL プールと一致します。`.database.windows.net` なしでサーバー名を使用します。
   - `<WORKSPACE_NAME>/<POOL_NAME>` または `<SERVER_NAME>/<POOL_NAME>`: 1 つの専用 SQL プールと一致します。

   フィルターの大文字と小文字は区別されません。ワークスペースとSQLサーバーの名前が同じ場合、その名前のフィルターは両方と一致します。
6. {{< ui >}}Save{{< /ui >}}をクリックします。

セットアップを確認するには、[Data Observability Catalog][4] の Azure Synapse アカウントカードで {{< ui >}}Test{{< /ui >}} をクリックします。プールフィルターのリストに複数のワークスペースやプールがある場合は、{{< ui >}}Pools to test{{< /ui >}} で 1 つ選択するか、{{< ui >}}All allowed pools{{< /ui >}} を選択します。テストは、オンライン状態の各プールに対して実行されます。一時停止中のプールはスキップされ、結果の注記に一覧表示されます。

## トラブルシューティング{#troubleshooting}

テーブルが見つからない場合や接続テストが失敗する場合は、以下を確認してください。

| 問題| 原因と対処方法|
|---|---|
| プールに新しいデータが表示されない、またはテストでスキップされる| プールが一時停止しています。Datadogは一時停止中のプールをスキップし、再開することはありません。Datadog は、プールを再開した後にプールのメタデータを再度収集します。|
| 接続失敗 | Datadog はワークスペースまたは SQL サーバーに到達できません。`webhooks` IP 範囲をファイアウォールに追加し、[ファイアウォールで Datadog を許可する](#step-3-allow-datadog-in-the-firewall) セクションの説明に従って、パブリックネットワークアクセスを有効にします。プライベートエンドポイントのみを許可するワークスペースおよびサーバーはサポートされていません。|
| `CREATE USER` が失敗する (プリンシパルが見つからないか一意でない) | SQL 認証ではなく Microsoft Entra 認証でサインインします。名前がアプリ登録の表示名と完全に一致し、同じ名前の Microsoft Entra オブジェクトがほかにないことを確認します。別のオブジェクトが同じ名前を持っている場合は、アプリ登録に一意の表示名を付けて、ステートメントを再度実行します。|
| ログイン失敗、またはプール内にアプリ登録に対応するユーザーが存在しない | プールには、アプリ登録用のデータベースユーザーが存在しません。[各プールにデータベースユーザーを作成する](#step-2-create-a-database-user-in-each-pool) セクションの説明に従って、そのプールで `CREATE USER ... FROM EXTERNAL PROVIDER` を実行します。|
| スキーマ内のテーブルが表示されない | ユーザーにはそのスキーマに対する `SELECT` がありません。監視する各スキーマに対して `SELECT` を付与します。|
| 行数とサイズを取得できない | ユーザーには `VIEW DATABASE STATE` がありません。プールで `GRANT VIEW DATABASE STATE` を実行します。|
| サーバーレスエンドポイントは非対応 | ホストの末尾は `-ondemand.sql.azuresynapse.net` で、これはサーバーレス SQL プールです。専用 SQL プールのみがサポートされています。|
| 無効な資格情報 | Datadog Azure インテグレーションのクライアント ID、テナント ID、またはクライアントシークレットが誤っているか、シークレットの有効期限が切れています。[Datadog Azure integration][1] でアプリ登録を更新します。|
| プールが検出されない | アプリ登録にサブスクリプション、ワークスペース、または SQL サーバーに対する [Reader](閲覧者) または [Monitoring Reader](監視閲覧者) ロールがないか、プールがプールフィルターと一致していません。|

## 制限事項 {#limitations}

- 専用 SQL プールのみがサポートされています。サーバーレス SQL プール、Spark プール、Data Explorer プール、および Azure SQL データベースはサポートされていません。
- プライベートエンドポイントのみを許可するワークスペースおよびサーバー (`privatelink.database.windows.net` ホストを含む) はサポートされていません。
- Datadog は一時停止中のプールを再開しないため、再開するまでそのプールは収集されません。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/azure/
[2]: /ja/api/latest/ip-ranges/list-ip-ranges/
[3]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: https://app.datadoghq.com/data-obs/catalog?platform=azuresynapse
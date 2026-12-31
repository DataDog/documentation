---
description: PostgreSQL を Datadog Data Observability に接続し、スキーマ、テーブルのディメンション、行数を監視します。
further_reading:
- link: /data_observability/
  tag: ドキュメント
  text: Data Observability の概要
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: Data Observability モニター
- link: /database_monitoring/setup_postgres/
  tag: ドキュメント
  text: Database Monitoring for PostgreSQL
- link: /remote_configuration/
  tag: ドキュメント
  text: Remote Configuration
title: PostgreSQL
---
## 概要 {#overview}

Datadog Data Observability の PostgreSQL インテグレーションは、テーブルのメタデータを追跡し、環境全体のスキーマ、テーブルのディメンション、行数を可視化します。

PostgreSQL は、[データウェアハウスのインテグレーション][7]のような直接のクラウド接続ではなく、[Datadog Agent][1] を通じて収集されます。このページでは、Data Observability に必要な設定のみを説明します。Database Monitoring の全機能のセットアップについては、[PostgreSQL の DBM セットアップガイド][2]を参照してください。

## 前提条件 {#prerequisites}

開始する前に、以下が準備されていることを確認してください。

- Datadog Agent `7.81.0` 以降が、PostgreSQL インスタンスにアクセス可能なホストにインストールされていること。お使いのプラットフォーム向けの [Agent のインストール手順][1]を参照します。
- [Remote Configuration][8] が、組織、Agent が使用する API キー、および Agent 自体で有効になっていること。データ品質モニターは Remote Configuration 経由で Agent に配信されるため、これが有効でない場合、テーブルは同期されますが、モニターは実行されません。[Remote Configuration を有効にする](#enable-remote-configuration)を参照してください。
- PostgreSQL インスタンスへのスーパーユーザーアクセス権(Datadog ユーザーを作成し、権限を付与するため)。
- [Data Observability の設定で PostgreSQL が有効になっていること](#enable-postgresql-in-data-observability)。

## Data Observability で PostgreSQL を有効にする{#enable-postgresql-in-data-observability}

PostgreSQL のメタデータは、組織でインテグレーションを有効にした後にのみ Data Observability に送られます。

1. [{{< ui >}}Datadog Data Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][15] に移動し、[{{< ui >}}PostgreSQL{{< /ui >}}] の行を展開します。
2. [{{< ui >}}Sync PostgreSQL to Data Observability{{< /ui >}}] をオンにします。

   {{< img src="data_observability/transactional_databases/postgres-settings-toggle.png" alt="[Sync PostgreSQL to Data Observability](PostgreSQL を Data Observability に同期) トグルがオンになっている、Data Observability の [Settings](設定) の [Integrations](インテグレーション) ページにある PostgreSQL の行" style="width:100%;" >}}

トグルをオフにすると、新しい PostgreSQL メタデータが Data Observability に送られなくなります。すでに収集されたデータは削除されません。

設定を変更するには、[`manage_integrations`][11] 権限が必要です。

## Remote Configuration を有効にする{#enable-remote-configuration}

Data Observability は、[Remote Configuration][8] を使用してモニタークエリを Agent に配信します。Datadog でデータ品質モニターを作成すると、そのクエリがインスタンスを担当する Agent に送られ、Agent の Postgres チェックがモニターのスケジュールに従ってデータベースでクエリを実行します。

テーブルメタデータの収集は、Remote Configuration に依存しません。Remote Configuration が利用できない場合、テーブルは引き続きカタログに表示されますが、Agent が実行するクエリを受信しないため、それらのテーブルに対して作成したモニターは空のままになります。

Remote Configuration はほとんどの環境でデフォルトで有効ですが、以下の 3 か所すべてで有効にする必要があります。それぞれを確認します。

 - **組織。**[Remote Configuration][9] の設定ページで、Remote Configuration が有効になっていることを確認します。有効にするには、[`org_management`][11] 権限が必要です。
 - **Agent の API キー。**Agent が使用する API キーには、Remote Configuration 機能が必要です。[API Keys](API キー)[10] ページで確認します。これには [`api_keys_write`][12] 権限が必要です。この機能を持たないキーを使用している Agent は、[`UNAUTHORIZED`] ステータスを報告します。
 - **Agent。**`remote_configuration.enabled` は Agent `7.47.0` 以降でデフォルトが `true` になっているため、通常は変更する必要はありません。次の 2 つのケースでは、[`datadog.yaml`][13](または `DD_REMOTE_CONFIGURATION_ENABLED` を通じて)明示的に設定します。

   - 以前に `false` に設定されていた場合。
   - Agent が GovCloud (`ddog-gov.com`) に報告するか、FIPS モードで実行されている場合。Remote Configuration は、これらの環境では**デフォルトで無効**になっており、明示的に設定しない限り有効になりません。

   ```yaml
   remote_configuration:
     enabled: true
   ```

   この設定を変更した後は、[Agent を再起動][5]します。

各 Agent の Remote Configuration のステータスは、[Remote Configuration][9] の設定ページにも一覧表示されます。ステータスの説明とネットワーク要件については、[Agent の Remote Configuration のステータス][14]を参照してください。

## Database Monitoring を使用中の場合{#already-using-database-monitoring}

このデータベースで [Database Monitoring][2] をすでに実行している場合、セットアップの大部分は完了しており、`datadog` ユーザーは作成済みで `pg_monitor` が付与されています。まだ3つのことが必要です。

1. **Agent のバージョンを確認します。**`datadog-agent status` を実行し、ヘッダーと Collector セクションの Postgres チェックの行でバージョンを確認します: 

   ```text
   Agent (v7.81.0)
   ...
     postgres (23.9.1)
   ```

   Agent が `7.81.0` より古い場合は、[Agent をアップグレード][6]します。`datadog-agent integration install` で Postgres チェックのみをアップグレードしても十分ではありません。モニタークエリを配信する Remote Configuration ハンドラーは、チェックではなく Agent 自体に含まれているためです。

   Database Monitoring には Remote Configuration が不要なため、Agent が正常に動作していても Remote Configuration が無効になっている場合があります。続行する前に、Remote Configuration が有効になっていることを確認します。[Remote Configuration を有効にする](#enable-remote-configuration)を参照してください。

2. **データに対する `SELECT` を付与します。**Database Monitoring は `public` スキーマに対して `pg_monitor` と `USAGE` を付与しますが、テーブルに対する `SELECT` は付与しません。Data Observability には、行数、列レベルのメトリクス、カスタム SQL の結果を計算するために、この権限が必要です。追跡する各データベースの各スキーマについて、`CREATE USER` のステップをスキップし、[Datadog データベースユーザーを設定する](#set-up-the-datadog-database-user)に記載された権限付与を実行します。

3. **Data Observability ジョブを有効にします。**`conf.d/postgres.d/conf.yaml` の既存の各インスタンスに以下を追加し、`dbm: true` はそのまま維持します: 

   ```yaml
   data_observability:
     enabled: true
   ```

   インスタンスがすでに `database_autodiscovery` を使用している場合、Data Observability は検出されたすべてのデータベースを取得するため、`SELECT` の権限付与がそれらすべてを対象としていることを確認します。

[Agent を再起動][5]して変更を適用し、[テーブルメタデータを探索する](#explore-your-table-metadata)に進みます。

## Datadog データベースユーザーを設定する{#set-up-the-datadog-database-user}

1. スーパーユーザーとしてデータベースに接続し、専用ユーザーを作成します: 

   ```sql
   CREATE USER datadog WITH PASSWORD '<SECURE_PASSWORD>';
   GRANT pg_monitor TO datadog;
   GRANT SELECT ON pg_stat_database TO datadog;
   ```

2. 監視する各データベースに接続し(`psql` の `\c my_database` を使用)、スキーマへの読み取りアクセス権を付与します: 

   ```sql
   GRANT USAGE ON SCHEMA "<YOUR_SCHEMA>" TO datadog;
   GRANT SELECT ON ALL TABLES IN SCHEMA "<YOUR_SCHEMA>" TO datadog;

   -- Automatically apply read access to tables created later by <TABLE_OWNER_ROLE>
   ALTER DEFAULT PRIVILEGES FOR ROLE <TABLE_OWNER_ROLE> IN SCHEMA "<YOUR_SCHEMA>"
     GRANT SELECT ON TABLES TO datadog;
   ```

   `ALTER DEFAULT PRIVILEGES` は、`FOR ROLE` で指定されたロールによって作成されたテーブルにのみ影響します。スキーマ内で**テーブルを作成する各ロール**に対して 1 回ずつ実行します。そうしないと、アプリケーションが新しいテーブルを作成したときに Data Observability はそのテーブルへのアクセス権を失います。スキーマ内のテーブルを所有するロールを一覧表示するには、

   ```sql
   SELECT DISTINCT tableowner FROM pg_tables WHERE schemaname = '<YOUR_SCHEMA>';
   ```

   スキーマとテーブルの権限はデータベース固有のものです。追跡する**すべてのデータベース**とすべてのスキーマについて、これらのコマンドを再実行します。

### 特定のテーブルへの制限(オプション){#restrict-to-specific-tables-optional}

収集対象をテーブルの一部に制限するには、`ALL TABLES IN SCHEMA` の代わりに対象を絞って権限を付与します: 

```sql
GRANT USAGE ON SCHEMA "<YOUR_SCHEMA>" TO datadog;
GRANT SELECT ON "<YOUR_SCHEMA>"."orders" TO datadog;
GRANT SELECT ON "<YOUR_SCHEMA>"."users" TO datadog;
```

Data Observability は、`datadog` ユーザーが明示的な `SELECT` 権限を持つテーブルのみを表示します。

## PostgreSQL インテグレーションの設定 {#configure-the-postgresql-integration}

Agent の `conf.d/postgres.d/conf.yaml` ファイルを編集し、監視する各 PostgreSQL ホストのインスタンスを追加します。設定オプションの完全なリストについては、[サンプル postgres.d/conf.yaml][4] を参照します。

{{< tabs >}}
{{% tab "ホスト上のすべてのデータベース" %}}

ホスト上のすべてのユーザーデータベースからメタデータを収集するには、`database_autodiscovery` を有効にします:

```yaml
init_config:
instances:
  - host: <POSTGRES_HOST>
    port: 5432
    username: datadog
    password: '<SECURE_PASSWORD>'

    database_autodiscovery:
      enabled: true

    ## Required for Data Observability
    data_observability:
      enabled: true
```

{{% /tab %}}
{{% tab "単一のデータベース" %}}

1 つのデータベースからのみメタデータを収集するには、`dbname` を設定します:

```yaml
init_config:
instances:
  - host: <POSTGRES_HOST>
    port: 5432
    username: datadog
    password: '<SECURE_PASSWORD>'
    dbname: <DATABASE_NAME>

    ## Required for Data Observability
    data_observability:
      enabled: true
```

{{% /tab %}}
{{< /tabs >}}

**注**: パスワードに特殊文字が含まれている場合は、シングルクォートで囲んでください。

スキーマ収集 (`collect_schemas`) はデフォルトで有効で、Data Observability にテーブルを表示するために使用されます。`dbm: true` は Data Observability には **不要**です。[Database Monitoring][2] も使用する場合にのみ設定します。

[Agent を再起動][5] して、変更を適用します:

```shell
sudo systemctl restart datadog-agent
```

### 設定の検証 {#validate-the-configuration}

チェックが実行されていることを確認します。

```shell
sudo datadog-agent status | grep -A 20 'postgres'
```

出力には、`postgres` チェックが表示され、`Total Runs` カウントが 0 より大きく、最近の `Last Successful Execution` タイムスタンプが含まれている必要があります。

Agent が Remote Configuration を受信していることを確認します。Agent のステータスの `Remote Configuration` セクションには、組織と API キーに関するチェック結果が直接表示されます。

```shell
sudo datadog-agent status | grep -A 10 'Remote Configuration'
```

正常な Agent は次のように報告します:

```text
====================
Remote Configuration
====================
  Organization enabled: True
  API Key: Authorized
  Last error: None
```

それ以外の結果はすべて、[Remote Configuration の有効化](#enable-remote-configuration)に記載された 3 つのチェックのいずれかに対応します:

- `Organization enabled: False`: 組織の Remote Configuration を有効にします。
- `API Key: Not authorized`: この Agent が使用する API キーに Remote Configuration 機能を追加します。
- `Remote Configuration is disabled because ...`: Agent 自体でオフになっています。

このセクションが正常になるまで、テーブルは同期されますが、モニターは実行できません。

## テーブルのメタデータの探索 {#explore-your-table-metadata}

最初のメタデータ収集が完了するまで約 1 時間かかります。その後、Data Observability カタログで [PostgreSQL テーブルを表示][3] できます。

テーブルが表示されない場合は、以下を確認してください。

1. `sudo datadog-agent status` に `postgres` チェックが正常に報告されていること。
2. `datadog` ユーザーが対象のテーブルに対する `SELECT` 権限を持っていること。以下でテストします:

   ```shell
   psql -U datadog -d <DATABASE_NAME> -c 'SELECT 1 FROM <YOUR_SCHEMA>.orders LIMIT 1'
   ```

3. {{< ui >}}Sync PostgreSQL to Data Observability{{< /ui >}} トグルが [Data Observability 設定][15] でオンになっていること。

## データ品質モニターの作成 {#create-data-quality-monitors}

テーブルがカタログに表示されたら、その健全性についてアラートを設定できます。

[Data Observability カタログ][3] のテーブルに移動し、{{< ui >}}Monitors{{< /ui >}} タブを選択して、{{< ui >}}Add Monitor{{< /ui >}} をクリックします。以下を作成できます:

- **行数**: 急激な減少や横ばいの傾向など、行数の変動に対してアラートを設定します。
- **列レベルのメトリクス**: NULL 値の割合、カーディナリティ、分布の変化などの列属性を監視します。
- **カスタム SQL**: 任意の `SELECT` クエリに対してアラートを設定します。クエリは、`dd_value` というエイリアスが付けられた数値を 1 つだけ返す必要があります。

モニターは収集スケジュールに従って実行されます。参照されるすべてのテーブルに対して、`datadog` ユーザーの `SELECT` 権限を維持します。アクセス権が取り消されるとモニターは失敗します。

モニターがデータを報告しない場合は、組織、Agent の API キー、および Agent 自体で [Remote Configuration](#enable-remote-configuration) が有効になっていることを確認します。Remote Configuration がないと、Agent はモニタークエリを受信できません。

## 既知の制限事項 {#known-limitations}

Data Observability は、`dbm` と `collect_schemas` が有効になっているインスタンスのすべての PostgreSQL テーブルをリストし、これには `data_observability.enabled: true` がないインスタンスも含まれます。それらのデータベースのいずれかを対象にモニターをスケジュールすると、そのモニターではデータを取得できません。テーブルはリストされているのにモニターが空のままの場合:

- [すでに Database Monitoring を使用していますか？](#already-using-database-monitoring)を参照して、ジョブを有効にし、必要な `SELECT` 権限を付与します。
- [Remote Configuration](#enable-remote-configuration) が有効になっていることを確認します。テーブルリストはこれに依存しませんが、モニタークエリは依存します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/agent/
[2]: /ja/database_monitoring/setup_postgres/
[3]: https://app.datadoghq.com/datasets/catalog?integration=postgres
[4]: https://github.com/DataDog/integrations-core/blob/master/postgres/datadog_checks/postgres/data/conf.yaml.example
[5]: /ja/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[6]: /ja/agent/guide/upgrade_agent_fleet_automation/
[7]: /ja/data_observability/quality_monitoring/data_warehouses/
[8]: /ja/remote_configuration/
[9]: https://app.datadoghq.com/organization-settings/remote-config
[10]: https://app.datadoghq.com/organization-settings/api-keys
[11]: /ja/account_management/rbac/permissions/#permissions-list
[12]: /ja/account_management/rbac/permissions/#permissions-list
[13]: /ja/agent/configuration/agent-configuration-files/#main-configuration-file
[14]: /ja/agent/guide/setup_remote_config/#agent-remote-configuration-status
[15]: https://app.datadoghq.com/data-obs/settings/integrations
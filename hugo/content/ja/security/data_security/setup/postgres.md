---
description: Database Monitoring 用に稼働している Datadog Agent を使用して、Data Security で PostgreSQL
  テーブルの機密データをスキャンします。
disable_toc: false
further_reading:
- link: /database_monitoring/setup_postgres/
  tag: ドキュメント
  text: PostgreSQL の Database Monitoring のセットアップ
- link: /agent/fleet_automation/
  tag: ドキュメント
  text: Fleet Automation
- link: /security/data_security/findings/
  tag: ドキュメント
  text: Data Security の検出結果の調査
title: PostgreSQL の Data Security のセットアップ
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="プレビューへの参加">}}
Data Securityはプレビュー版です。アクセスをリクエストするには、フォームに記入します。
{{< /callout >}}

## 概要 {#overview}

Data Security は、Database Monitoring で使用される Datadog Agent を使用して PostgreSQL テーブルをスキャンします。Datadog は、[Remote Configuration][1] を通じてスキャン対象のテーブルのリストを Agent に送信します。

Agent は、環境内の各テーブルから行のサンプルを読み取り、一度に少数のテーブルを継続的にスキャンします。一致に関するメタデータのみを Datadog に送信します。スキャンされたデータが環境外に出ることはありません。

## 前提条件 {#prerequisites}

- [Database Monitoring][2] が PostgreSQL ホストでセットアップされていること。
- ホストを監視する Agent が Datadog Agent 7.86.0 以降を実行していること。
- ホストの Database Monitoring 構成で [Schema collection][8] が有効になっていること。Schema collection は、Agent 7.80.0 以降でデフォルトで有効になっています。`collect_schemas.enabled` を `false` に設定しないようにします。
- Datadog ロールには、スキャンを有効にするための Integrations Manage 権限があること。
- [Remote Configuration][1] が組織で有効になっており、Agent に接続されていること。
- 任意: Fleet Automation を使用してサイドパネルから Agent をアップグレードまたは設定するには、ロールに [Fleet Automation permissions][7] も必要です。Fleet Automation なしでスキャンを有効にすることもできます。

## Agent の設定 {#configure-the-agent}

[Data Security 設定ページ][3] に移動し、{{< ui >}}Postgres{{< /ui >}} タブをクリックしてから、ホストをクリックしてサイドパネルを開きます。サイドパネルは各要件を確認し、以下の各ステップのステータスを表示します。

### Agent のアップグレード {#upgrade-the-agent}

Agent のバージョンが 7.86.0 より古い場合は、アップグレードします: 

- Agent で [Remote Agent Management][4] が有効になっている場合は、Fleet Automation を使用してサイドパネルからアップグレードします。サポートされている Agent のバージョンについては、[remote upgrade prerequisites][9] を参照します。
- それ以外の場合は、[Agent upgrade instructions][5] に従います。

### Agent の設定の更新 {#update-the-agent-configuration}

Agent で [Remote Agent Management][4] が有効になっている場合は、サイドパネルから以下の設定をプッシュします。それ以外の場合は、Agent の `datadog.yaml` ファイルにそれらを追加します: 

```yaml
data_security:
  enabled: true
shared_library_check:
  enabled: true
remote_configuration:
  enabled: true
```

オプション: `postgres` インテグレーションインスタンスが TLS を必要としない場合にもスキャンで TLS を使用するには、`enforce_ssl` も `true` に設定します: 

```yaml
data_security:
  enabled: true
  enforce_ssl: true
```

`enforce_ssl: true` を使用すると、モードが未設定、`disable`、`allow`、または `prefer` の場合、Agent はスキャン用にインテグレーションインスタンスの `ssl` モードを `require` に変更します。Agent は、より厳格なモードである `require`、`verify-ca`、および `verify-full` を維持します。Agent は、UNIX ソケット経由で接続するホストをスキャンしません。

`datadog.yaml` を編集した後、[Agent を再起動][6] して設定を適用します。

## テーブルへの読み取りアクセス権の付与 {#grant-read-access-to-the-tables}

Data Security は、Database Monitoring が使用する `datadog` データベースユーザーを使用して接続します。スキャンするテーブルへの `SELECT` アクセス権を `datadog` ユーザーに付与します。例えば、スキーマ内のすべてのテーブルにアクセス権を付与するには、次のようにします: 

```sql
GRANT USAGE ON SCHEMA <SCHEMA_NAME> TO datadog;
GRANT SELECT ON ALL TABLES IN SCHEMA <SCHEMA_NAME> TO datadog;
ALTER DEFAULT PRIVILEGES IN SCHEMA <SCHEMA_NAME> GRANT SELECT ON TABLES TO datadog;
```

`ALTER DEFAULT PRIVILEGES` は、コマンドを実行するユーザーが後から作成するテーブルにのみ適用されます。別のロールがスキーマ内にテーブルを作成する場合は、そのロールに対してコマンドを実行し、`<TABLE_OWNER>` をテーブルの所有者であるロールに置き換えます。

```sql
ALTER DEFAULT PRIVILEGES FOR ROLE <TABLE_OWNER> IN SCHEMA <SCHEMA_NAME> GRANT SELECT ON TABLES TO datadog;
```

このコマンドを実行するには、`<TABLE_OWNER>` ロールのメンバーであるか、スーパーユーザーである必要があります。

### すべてのスキーマへの読み取りアクセス権の付与 {#grant-read-access-to-all-schemas}

一度にすべてのスキーマへの読み取りアクセス権を付与するには、以下のいずれかの方法を使用します。

PostgreSQL 14 以降では、定義済みの `pg_read_all_data` ロールを `datadog` ユーザーに付与します。その後、ユーザーはインスタンスのすべてのデータベースとスキーマ内のすべてのテーブル(後から作成されたテーブルを含む)を読み取ることができます: 

```sql
GRANT pg_read_all_data TO datadog;
```

どのバージョンでも、スキャン対象の各データベースで以下のブロックを実行します: これは、システムスキーマを除く各スキーマに対して上記のコマンドを実行します: 

```sql
DO $$
DECLARE
  schema_name text;
BEGIN
  FOR schema_name IN
    SELECT nspname FROM pg_namespace
    WHERE nspname NOT LIKE 'pg\_%' AND nspname <> 'information_schema'
  LOOP
    EXECUTE format('GRANT USAGE ON SCHEMA %I TO datadog', schema_name);
    EXECUTE format('GRANT SELECT ON ALL TABLES IN SCHEMA %I TO datadog', schema_name);
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I GRANT SELECT ON TABLES TO datadog', schema_name);
  END LOOP;
END $$;
```

このブロックは、実行時に存在するスキーマに適用されます。後から作成されたスキーマについては、そのスキーマに対してコマンドを実行します。このブロックは、スーパーユーザーとして、またはスキーマとそのテーブルの所有者として実行します。別のロールが後から作成するテーブルについても、そのロールに対して `FOR ROLE` コマンドを実行します。

`datadog` ユーザーがデータベース内のテーブルを読み取れない場合、そのデータベースはサイドパネルのセットアップの問題の下に表示されます。

## スキャンを有効にする{#enable-scanning}

1. [Data Security 設定ページ][3] に移動し、{{< ui >}}Postgres{{< /ui >}} タブをクリックします。
1. スキャンするホストの行で、{{< ui >}}Scanning{{< /ui >}} トグルをオンにして確定します。

スキャンはホストごとに個別に適用されます。

## セットアップの確認{#verify-the-setup}

サイドパネルには、ホストを監視する Agent が、その {{< ui >}}Agent name{{< /ui >}}、{{< ui >}}Version{{< /ui >}}、{{< ui >}}Remote Agent Management{{< /ui >}} ステータス、および {{< ui >}}Remote config status{{< /ui >}} とともに一覧表示されます。

初回スキャン後、サイドパネルで {{< ui >}}Setup issues{{< /ui >}} を確認します。不足している読み取り権限はデータベースごとにグループ化されます(例: `The database user lacks the privileges to read tables in 1 database. Grant it read access to scan this database.`)。影響を受けるデータベースを一覧表示するには、{{< ui >}}See databases{{< /ui >}} をクリックします。問題を修正するには、それらの各データベースの `datadog` ユーザーに [読み取りアクセス権を付与](#grant-read-access-to-all-schemas) します。

## スキャンを無効にする{#disable-scanning}

1. [Data Security 設定ページ][3] に移動し、{{< ui >}}Postgres{{< /ui >}} タブをクリックします。
1. ホストの行で、{{< ui >}}Scanning{{< /ui >}} トグルをオフにして確定します。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/remote_configuration/
[2]: /ja/database_monitoring/setup_postgres/
[3]: https://app.datadoghq.com/sensitive-data-scanner/configuration/data-security/postgres
[4]: /ja/agent/guide/setup_remote_config/#enable-remote-agent-management
[5]: /ja/agent/fleet_automation/upgrade_agents/
[6]: /ja/agent/configuration/agent-commands/#restart-the-agent
[7]: /ja/agent/fleet_automation/#control-access-to-fleet-automation
[8]: /ja/database_monitoring/schema_explorer/?tab=postgres#tuning-schema-collection
[9]: /ja/agent/fleet_automation/upgrade_agents/#prerequisites
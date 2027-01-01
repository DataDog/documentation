---
aliases:
- /ja/database_monitoring/setup_postgres/rds/quick_install
description: Amazon RDS 上の Postgres 向けデータベースモニタリングをインストールして設定します。
further_reading:
- link: /integrations/postgres/
  tag: ドキュメント
  text: 基本的な Postgres インテグレーション
- link: /database_monitoring/guide/rds_autodiscovery
  tag: ドキュメント
  text: RDS の自動検出
- link: /database_monitoring/guide/parameterized_queries/
  tag: ドキュメント
  text: SQL クエリパラメータ値のキャプチャ
- link: https://www.datadoghq.com/architecture/dbm-quick-install-aws-rds-postgres/
  tag: アーキテクチャセンター
  text: AWS RDS 向け Datadog DBM クイックインストール
title: Amazon RDS が管理する Postgres のデータベースモニタリングの設定
---
データベースモニタリングは、クエリメトリクス、クエリサンプル、実行計画、データベースの状態、フェイルオーバー、イベントを可視化し、Postgres データベースの詳細な情報を提供します。

<div class="alert alert-info">

軽量な RDS インスタンスでデータベースモニタリングを設定する場合や、本製品を初めて使用する場合は、クイックインストールから始めます。以下の場合に最適です: 

- 監視対象の RDS for PostgreSQL インスタンスが少数の場合(例えば、約 20 以下)
- Datadog に Agent のデプロイと保守を任せたい場合
- カスタム設定なしで、すぐに使える監視環境を希望する場合

それ以外の場合は、[標準インストール](#standard-installation)に進みます。

</div>

## クイックインストール {#quick-install}

クイックインストールでは、いくつかのオプションを指定すると、Datadog が CloudFormation テンプレートを生成します。このテンプレートは、監視用にインスタンスを設定し、Amazon ECS を使用して推奨されるデータベースモニタリング構成で Agent をデプロイします。

### 前提条件 {#prerequisites}

- インスタンスの VPC からの着信接続と、インターネットへの発信接続を許可するように、インスタンスでセキュリティグループを設定する必要があります。
- RDS インスタンスの管理者アクセス用ユーザー名とパスワードは、AWS Secrets Manager 内の AWS Secret に保存する必要があります。このシークレットの Amazon Resource Name (ARN) を控えておいてください。Datadog は、セットアップ中と運用中にこのシークレットを使用して認証情報にアクセスします。

<div class="alert alert-info">Datadog は管理者認証情報を保存しません。これらは Agent の接続に一時的に使用されるだけで、処理の完了後にデータは保持されません。</div>

### Agent のインストール {#install-the-agent}

1. [Database Monitoring Setup](データベースモニタリングのセットアップ) ページ[19]に移動します。
1. {{< ui >}}Unmonitored Hosts{{< /ui >}}タブで、Agent をインストールする RDS インスタンスの {{< ui >}}Add Agent{{< /ui >}} をクリックします。
1. アカウントとリージョンに ECS クラスターがインストールされていない場合は、{{< ui >}}Create Cluster{{< /ui >}}をクリックします。
1. {{< ui >}}Security Group{{< /ui >}}ドロップダウンリストからセキュリティグループを選択します。
1. {{< ui >}}Select API Key{{< /ui >}}をクリックし、リストからAPIキーを選択してから、{{< ui >}}Use API Key{{< /ui >}}をクリックします。
1. {{< ui >}}Launch CloudFormation Stack in AWS Console{{< /ui >}}をクリックします。新しいページが開き、AWS CloudFormation 画面が表示されます。提供された CloudFormation テンプレートを使用してスタックを作成します。このテンプレートには、RDS インスタンスを監視するために Agent をデプロイするのに必要な設定が含まれています。

## 標準インストール{#standard-installation}

Agent を自分でインストールして管理する場合は、以下の手順を実行します。Agent は、読み取り専用ユーザーとしてログインし、データベースから直接テレメトリを収集します。

1. [AWS インテグレーションの設定](#configure-the-aws-integration)
1. [データベースパラメータの設定](#configure-postgres-settings)
1. [Agent へのデータベースアクセス権の付与](#grant-the-agent-access)
1. [Agent のインストールと設定](#install-and-configure-the-agent)
1. [RDS インテグレーションのインストール](#install-the-rds-integration)

### 始める前に {#before-you-begin}

サポートされている PostgreSQL のバージョン
: 9.6、10、11、12、13、14、15、16、17、18

サポートされている Agent のバージョン
: 7.36.1+

パフォーマンスへの影響
: データベースモニタリングのデフォルトの Agent 構成は控えめですが、収集間隔やクエリのサンプリング率などの設定をニーズに合わせて調整できます。ほとんどのワークロードでは、Agent がデータベースのクエリ実行時間に占める割合は 1% 未満で、CPU 使用率も 1% 未満です。<br/><br/>
データベースモニタリングは、ベース Agent 上のインテグレーションとして実行されます([ベンチマークを参照][1])。

プロキシ、ロードバランサー、およびコネクションプーラー
: Datadog Agent は、監視対象のホストに直接接続する必要があります。セルフホスト型データベースの場合は、`127.0.0.1`またはソケットを使用します。Agent は、`pgbouncer`などのプロキシ、ロードバランサー、またはコネクションプーラーを介してデータベースに接続しないでください。Agent の実行中に異なるホストに接続すると(フェイルオーバーやロードバランシングなどの場合)、Agent は 2 つのホストの統計値の差を計算し、不正確なメトリクスが生成されます。

データセキュリティに関する考慮事項
: Agent がデータベースから収集するデータとその安全性を確保する方法については、[機密情報][2]を参照してください。

### AWS インテグレーションの設定 {#configure-the-aws-integration}

[Amazon Web Services インテグレーションタイル][3]の {{< ui >}}Resource Collection{{< /ui >}} セクションで {{< ui >}}Resource Collection{{< /ui >}} を有効にします。

### Postgres 設定 {#configure-postgres-settings}

[DB パラメータグループ][5]で以下の[パラメータ][4]を設定し、設定を反映させるために**サーバーを再起動**します。これらのパラメータの詳細については、[Postgres ドキュメント][6]を参照してください。

**必須パラメータ**

| パラメータ | 値 | 説明 |
| --- | --- | --- |
| `shared_preload_libraries` | `pg_stat_statements` | `postgresql.queries.*`メトリクスに必要です。[pg_stat_statements][6]拡張機能を使用して、クエリメトリクスの収集を有効にします。|
| `track_activity_query_size` | `4096` | より長いクエリの収集に必要です。`pg_stat_activity`内の SQL テキストのサイズを増やします。デフォルト値のままにした場合、`1024`文字を超えるクエリは収集されません。|

**オプションのパラメータ**

| パラメータ | 値 | 説明 |
| --- | --- | --- |
| `pg_stat_statements.track` | `ALL` | ストアドプロシージャおよび関数内のステートメントの追跡を有効にします。|
| `pg_stat_statements.max` | `10000` | `pg_stat_statements`で追跡される正規化されたクエリの数を増やします。多くの異なるクライアントから多種多様なクエリが発生する、高負荷のデータベースに推奨されます。|
| `pg_stat_statements.track_utility` | `off` | PREPARE や EXPLAIN などのユーティリティコマンドを無効にします。この値を `off` に設定すると、SELECT、UPDATE、DELETE などのクエリのみが追跡されます。|
| `track_io_timing` | `on` | クエリのブロック読み取り時間および書き込み時間の収集を有効にします。|

#### `auto_explain`の有効化(オプション){#enable-auto-explain-optional}

デフォルトでは、Agent は実行中のクエリからサンプリングしたものについてのみ[`EXPLAIN`][15]プランを収集します。これらのプランは、特にアプリケーションコードでプリペアドステートメントが使用されている場合、より一般的な性質のものです。

すべてのクエリから取得した完全な `EXPLAIN ANALYZE` プランを収集するには、PostgreSQL に同梱され、主要なプロバイダーで利用できる公式の拡張機能 [`auto_explain`][16] を使用します。_ログ収集は `auto_explain` 収集_ の前提条件であるため、続行する前に有効にします。

<div class="alert alert-danger">
<strong>重要: </strong><code>auto_explain</code> は、難読化されていない SQL の生の値と同様に、機密性の高いアプリケーションデータを含む可能性のあるログ行を生成します。<a href="/account_management/rbac/permissions/#database-monitoring"> を使用します<code>dbm_parameterized_queries_read</code></a> 権限を使用して、結果として得られるプランへのアクセスを制御します。ログ行自体の可視性を制限するには(デフォルトでは Datadog 組織内のすべてのユーザーに表示されます)、<a href="/logs/guide/logs-rbac">ログの RBAC</a> も構成します。Datadogでは、機密情報を効果的に保護するために両方の権限を使用することを推奨しています。
</div>

1. `auto_explain` 設定を構成します。ログ形式は _必ず_ `json` に設定する必要がありますが、その他の設定はアプリケーションによって異なる場合があります。この例では、1 秒を超えるすべてのクエリについて、バッファ情報を含み、タイミング(オーバーヘッドが発生する可能性があります)を除外した `EXPLAIN ANALYZE` プランをログに記録します。

| パラメータ | 値 | 説明 |
| --- | --- | --- |
| `shared_preload_libraries`      | `pg_stat_statements,auto_explain` | 自動 `EXPLAIN ANALYZE` | を有効にします
| `auto_explain.log_format`       | `json` | 機械可読なプランを生成します |
| `auto_explain.log_min_duration` | `1000` | クエリが 1 秒を超えた場合にプランをログに記録します |
| `auto_explain.log_analyze`      | `on` | `EXPLAIN` | の `ANALYZE` 形式を使用します
| `auto_explain.log_buffers`      | `on` | プランにバッファ使用量を含めます |
| `auto_explain.log_timing`       | `off` | タイミングを含めません(オーバーヘッドが大きいため) |
| `auto_explain.log_triggers`     | `on` | トリガー文のプランを含めます |
| `auto_explain.log_verbose`      | `on` | 詳細なプランタイプを使用します |
| `auto_explain.log_nested_statements` | `on` | ネストされた文を含めます |
| `auto_explain.sample_rate`      | `1` | 実行時間が指定した時間を超えるすべてのクエリの実行計画を生成します |

2. より詳細なイベント相関を有効にするには、`log_line_prefix` を変更します。詳細については、[RDS DBパラメータグループ][17]のドキュメントを参照してください。`auto_explain`の取り込みには、これを`%m:%r:%u@%d:[%p]:%l:%e:%s:%v:%x:%c:%q%a`に設定する必要があります。

3. RDS インスタンスがログを CloudWatch および Datadog に転送していることを確認するには、[Amazon RDS ログ収集][18]の手順に従います。


### Agent へのアクセス権の付与 {#grant-the-agent-access}

Datadog Agentが統計やクエリを収集するには、データベースサーバーへの読み取り専用アクセス権が必要です。

Postgres がレプリケートされている場合は、クラスター内の **プライマリ** データベースサーバー(ライター)で以下の SQL コマンドを実行します。Agentは、接続先のデータベースに関係なく、サーバー上のすべてのデータベースからテレメトリを収集できます。[別のデータベース固有のデータに対してカスタムクエリを実行][7]する必要がない限り、デフォルトの `postgres` データベースを使用します。

スーパーユーザー(または十分な権限を持つ別のユーザー)として、選択したデータベースに接続します。例えば、[psql][8] を使用して `postgres` データベースに接続するには、次のようにします。

 ```bash
 psql -h mydb.example.com -d postgres -U postgres
 ```

`datadog` ユーザーを作成します:

```SQL
CREATE USER datadog WITH password '<PASSWORD>';
```

**注:** IAM 認証もサポートされています。RDSインスタンスでこれを設定する方法については、[ガイド][9]を参照してください。

{{< tabs >}}
{{% tab "Postgres ≥ 15" %}}

`datadog` ユーザーに適切なテーブルへの権限を付与します:

```SQL
ALTER ROLE datadog INHERIT;
```

以下のスキーマを **すべてのデータベース** に作成します:

```SQL
CREATE SCHEMA datadog;
GRANT USAGE ON SCHEMA datadog TO datadog;
GRANT USAGE ON SCHEMA public TO datadog;
GRANT pg_monitor TO datadog;
CREATE EXTENSION IF NOT EXISTS pg_stat_statements schema public;
```
{{% /tab %}}

{{% tab "Postgres ≥ 10" %}}

以下のスキーマを **すべてのデータベース** に作成します:

```SQL
CREATE SCHEMA datadog;
GRANT USAGE ON SCHEMA datadog TO datadog;
GRANT USAGE ON SCHEMA public TO datadog;
GRANT pg_monitor TO datadog;
CREATE EXTENSION IF NOT EXISTS pg_stat_statements schema public;
```

{{% /tab %}}
{{% tab "Postgres 9.6" %}}

以下のスキーマを **すべてのデータベース** に作成します:

```SQL
CREATE SCHEMA datadog;
GRANT USAGE ON SCHEMA datadog TO datadog;
GRANT USAGE ON SCHEMA public TO datadog;
GRANT SELECT ON pg_stat_database TO datadog;
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

Agent が `pg_stat_activity` および `pg_stat_statements` の全内容を読み取れるように、以下の関数を **すべてのデータベース** に作成します:

```SQL
CREATE OR REPLACE FUNCTION datadog.pg_stat_activity() RETURNS SETOF pg_stat_activity AS
  $$ SELECT * FROM pg_catalog.pg_stat_activity; $$
LANGUAGE sql
SECURITY DEFINER;
CREATE OR REPLACE FUNCTION datadog.pg_stat_statements() RETURNS SETOF pg_stat_statements AS
    $$ SELECT * FROM pg_stat_statements; $$
LANGUAGE sql
SECURITY DEFINER;
```

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-info">追加のテーブルへのクエリが必要なデータ収集やカスタムメトリクスでは、それらのテーブルに対する <code>SELECT</code> 権限を <code>datadog</code> ユーザーに付与する必要がある場合があります。例:<code>grant SELECT on &lt;TABLE_NAME&gt; to datadog;</code>。詳細については、<a href="https://docs.datadoghq.com/integrations/faq/postgres-custom-metric-collection-explained/">PostgreSQL カスタムメトリクス収集</a>を参照します。</div>

#### 実行計画関数の作成 {#create-the-explain-plan-function}

Agent が実行計画を収集できるように、以下の関数を **すべてのデータベース** に作成します:

```SQL
CREATE OR REPLACE FUNCTION datadog.explain_statement(
   l_query TEXT,
   OUT explain JSON
)
RETURNS SETOF JSON AS
$$
DECLARE
curs REFCURSOR;
plan JSON;

BEGIN
   SET TRANSACTION READ ONLY;

   OPEN curs FOR EXECUTE pg_catalog.concat('EXPLAIN (FORMAT JSON) ', l_query);
   FETCH curs INTO plan;
   CLOSE curs;
   RETURN QUERY SELECT plan;
END;
$$
LANGUAGE 'plpgsql'
RETURNS NULL ON NULL INPUT
SECURITY DEFINER;
```

#### 列統計関数の作成 {#create-the-column-statistics-function}

Agent が `pg_stats` から列レベルのテーブル統計を収集できるように、以下の関数を **すべてのデータベース** に作成します:

```SQL
CREATE OR REPLACE FUNCTION datadog.column_statistics()
RETURNS TABLE (
    schemaname name, tablename name, attname name,
    n_distinct real, avg_width integer, null_frac real,
    inherited boolean, correlation real, most_common_freqs real[]
) AS
$$ SELECT schemaname, tablename, attname, n_distinct, avg_width, null_frac,
          inherited, correlation, most_common_freqs
          FROM pg_catalog.pg_stats
          WHERE schemaname NOT IN ('pg_catalog', 'information_schema'); $$
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, pg_temp;
```

関数を作成した後、Postgres インスタンスの設定で収集を有効にします:

```yaml
instances:
  - dbm: true
    ...
    collect_column_statistics:
      enabled: true
```

チューニングオプションについては、[高度な設定][15]を参照してください。

#### パスワードの安全な保存 {#securely-store-your-password}
{{% dbm-secret %}}

#### データベース権限の確認 {#verify-database-permissions}

権限が正しいことを確認するには、以下のコマンドを実行して、Agent ユーザーがデータベースに接続し、コアテーブルを読み取れることを確認します:
{{< tabs >}}
{{% tab "Postgres ≥ 10" %}}

```shell
psql -h localhost -U datadog postgres -A \
  -c "select * from pg_stat_database limit 1;" \
  && echo -e "\e[0;32mPostgres connection - OK\e[0m" \
  || echo -e "\e[0;31mCannot connect to Postgres\e[0m"
psql -h localhost -U datadog postgres -A \
  -c "select * from pg_stat_activity limit 1;" \
  && echo -e "\e[0;32mPostgres pg_stat_activity read OK\e[0m" \
  || echo -e "\e[0;31mCannot read from pg_stat_activity\e[0m"
psql -h localhost -U datadog postgres -A \
  -c "select * from pg_stat_statements limit 1;" \
  && echo -e "\e[0;32mPostgres pg_stat_statements read OK\e[0m" \
  || echo -e "\e[0;31mCannot read from pg_stat_statements\e[0m"
```
{{% /tab %}}
{{% tab "Postgres 9.6" %}}

```shell
psql -h localhost -U datadog postgres -A \
  -c "select * from pg_stat_database limit 1;" \
  && echo -e "\e[0;32mPostgres connection - OK\e[0m" \
  || echo -e "\e[0;31mCannot connect to Postgres\e[0m"
psql -h localhost -U datadog postgres -A \
  -c "select * from datadog.pg_stat_activity() limit 1;" \
  && echo -e "\e[0;32mPostgres pg_stat_activity read OK\e[0m" \
  || echo -e "\e[0;31mCannot read from pg_stat_activity\e[0m"
psql -h localhost -U datadog postgres -A \
  -c "select * from datadog.pg_stat_statements() limit 1;" \
  && echo -e "\e[0;32mPostgres pg_stat_statements read OK\e[0m" \
  || echo -e "\e[0;31mCannot read from pg_stat_statements\e[0m"
```

{{% /tab %}}
{{< /tabs >}}

パスワードの入力を求められたら、`datadog` ユーザーを作成した際に入力したパスワードを使用します。

### Agent のインストールと設定 {#install-and-configure-the-agent}

RDSホストを監視するには、インフラストラクチャにDatadog Agentをインストールし、各インスタンスのエンドポイントにリモートで接続するように設定します。Agent をデータベース上で実行する必要はなく、データベースに接続するだけで十分です。ここに記載されていないその他のAgentインストール方法については、[Agentインストール手順][10]を参照してください。

{{< tabs >}}
{{% tab "ホスト" %}}
ホスト上で実行する Agent に Database Monitoring メトリクスの収集を設定する場合、例えば Agent が RDS データベースから収集するために小規模な EC2 インスタンスをプロビジョニングする場合は、次のようにします:

1. `postgres.d/conf.yaml`ファイルを編集して`host` / `port`を指定し、監視するマスターを設定します。利用可能なすべての設定オプションについては、[サンプル postgres.d/conf.yaml][1]を参照してください。

   ```yaml
   init_config:
   instances:
     - dbm: true
       host: '<AWS_INSTANCE_ENDPOINT>'
       port: 5432
       username: datadog
       password: 'ENC[datadog_user_database_password]'
       aws:
         instance_endpoint: '<AWS_INSTANCE_ENDPOINT>'
         region: '<REGION>'
       tags:
         - "dbinstanceidentifier:<DB_INSTANCE_NAME>"

       ## Required for Postgres 9.6: Uncomment these lines to use the functions created in the setup
       # pg_stat_statements_view: datadog.pg_stat_statements()
       # pg_stat_activity_view: datadog.pg_stat_activity()

       ## Optional: Connect to a different database if needed for `custom_queries`
       # dbname: '<DB_NAME>'
   ```

   Agent バージョン `≤ 7.49` の場合は、`host` と `port` が指定されているインスタンス設定に次の設定を追加します:

   ```yaml
   ssl: allow
   ```

   IAMで認証する場合は、`region`と`instance_endpoint`のパラメータを指定し、`managed_authentication.enabled`を`true`に設定します。

   **注**: IAM 認証を使用する場合にのみ、`managed_authentication` を有効にします。IAM認証は、`password`フィールドよりも優先されます。

   ```yaml
   init_config:
   instances:
     - dbm: true
       host: '<AWS_INSTANCE_ENDPOINT>'
       port: 5432
       username: datadog
       aws:
         instance_endpoint: '<AWS_INSTANCE_ENDPOINT>'
         region: '<REGION>'
         managed_authentication:
           enabled: true
       tags:
         - "dbinstanceidentifier:<DB_INSTANCE_NAME>"

       ## Required for Postgres 9.6: Uncomment these lines to use the functions created in the setup
       # pg_stat_statements_view: datadog.pg_stat_statements()
       # pg_stat_activity_view: datadog.pg_stat_activity()

       ## Optional: Connect to a different database if needed for `custom_queries`
       # dbname: '<DB_NAME>'
   ```

   RDSインスタンスでのIAM認証の設定については、[マネージド認証による接続][3]を参照してください。

2. [Agent を再起動します][2]。

[1]: https://github.com/DataDog/integrations-core/blob/master/postgres/datadog_checks/postgres/data/conf.yaml.example
[2]: /ja/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[3]: /ja/database_monitoring/guide/managed_authentication
{{% /tab %}}

{{% tab "Docker" %}}
ECS や Fargate などの Docker コンテナで実行されている Agent のインテグレーションを設定する方法はいくつかあり、いずれも [Docker 設定ドキュメント][1]で詳しく説明されています。

以下の例では、[Dockerラベル][2]と[オートディスカバリーテンプレート][3]を使用してPostgresインテグレーションを設定する方法を示します。

**注**: ラベルのオートディスカバリーを機能させるには、Agent に Docker ソケットへの読み取り権限が必要です。

#### コマンドライン{#command-line}

Agentを起動するには、[コマンドライン][4]から次のコマンドを実行します。プレースホルダーの値を、お使いのアカウントと環境の値に置き換えます。

```bash
export DD_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
export DD_AGENT_VERSION=<AGENT_VERSION>

docker run -e "DD_API_KEY=${DD_API_KEY}" \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -l com.datadoghq.ad.checks='{"postgres": {
    "init_config": {},
    "instances": [{
      "dbm": true,
      "host": "<AWS_INSTANCE_ENDPOINT>",
      "port": 5432,
      "username": "datadog",
      "password": "<UNIQUEPASSWORD>",
       "aws": {
         "instance_endpoint": "<AWS_INSTANCE_ENDPOINT>",
         "region": "<REGION>"
       },
      "tags": ["dbinstanceidentifier:<DB_INSTANCE_NAME>"]
    }]
  }}' \
  registry.datadoghq.com/agent:${DD_AGENT_VERSION}
```

Postgres 9.6 の場合は、ホストとポートが指定されているインスタンス設定に以下の設定を追加します。

```yaml
"pg_stat_statements_view": "datadog.pg_stat_statements()",
"pg_stat_activity_view": "datadog.pg_stat_activity()"
```

#### Dockerfile {#dockerfile}

`Dockerfile`でラベルを指定することもでき、インフラストラクチャ構成を変更せずにカスタムAgentをビルドおよびデプロイできます。

```Dockerfile
FROM registry.datadoghq.com/agent:<AGENT_VERSION>

LABEL "com.datadoghq.ad.check_names"='["postgres"]'
LABEL "com.datadoghq.ad.init_configs"='[{}]'
LABEL "com.datadoghq.ad.instances"='[{"dbm": true, "host": "<AWS_INSTANCE_ENDPOINT>", "port": 5432,"username": "datadog","password": "ENC[datadog_user_database_password]","aws": {"instance_endpoint": "<AWS_INSTANCE_ENDPOINT>", "region": "<REGION>"}, "tags": ["dbinstanceidentifier:<DB_INSTANCE_NAME>"]}]'
```

Postgres 9.6 の場合は、ホストとポートが指定されているインスタンス設定に以下の設定を追加します。

```yaml
"pg_stat_statements_view": "datadog.pg_stat_statements()",
"pg_stat_activity_view": "datadog.pg_stat_activity()"
```

`datadog` ユーザーのパスワードがプレーンテキストで公開されないように、Agent の[シークレット管理パッケージ][5]を使用し、`ENC[]` 構文でパスワードを宣言します。または、[Autodiscovery テンプレート変数のドキュメント][6]を参照し、パスワードを環境変数として指定します。

[1]: /ja/containers/docker/integrations/?tab=labels#configuration
[2]: https://docs.docker.com/engine/manage-resources/labels/
[3]: /ja/getting_started/containers/autodiscovery/
[4]: /ja/containers/docker/integrations/?tab=labels#using-docker-run-nerdctl-run-or-podman-run
[5]: /ja/agent/configuration/secrets-management
[6]: /ja/agent/faq/template_variables/
{{% /tab %}}

{{% tab "Kubernetes" %}}
Kubernetes クラスターを実行している場合は、[Datadog Cluster Agent][1] を使用して Database Monitoring を有効にします。

**注**: 続行する前に、Datadog Cluster Agent で [クラスターチェック][2] が有効になっていることを確認してください。

以下に、Datadog Cluster Agent のさまざまなデプロイ方法を使用して Postgres インテグレーションを設定する手順を示します。

#### Operator {#operator}

[Kubernetes とインテグレーションに関する Operator の手順][3]を参照し、以下の手順に従って Postgres インテグレーションをセットアップします:

1. `datadog-agent.yaml` ファイルを作成または更新し、以下の設定を記述します:

    ```yaml
    apiVersion: datadoghq.com/v2alpha1
    kind: DatadogAgent
    metadata:
      name: datadog
    spec:
      global:
        clusterName: <CLUSTER_NAME>
        site: <DD_SITE>
        credentials:
          apiSecret:
            secretName: datadog-agent-secret
            keyName: api-key

      features:
        clusterChecks:
          enabled: true

      override:
        nodeAgent:
          image:
            name: agent
            tag: <AGENT_VERSION>

        clusterAgent:
          extraConfd:
            configDataMap:
              postgres.yaml: |-
                cluster_check: true
                init_config:
                instances:
                - host: <AWS_INSTANCE_ENDPOINT>
                  port: 5432
                  username: datadog
                  password: 'ENC[datadog_user_database_password]'
                  dbm: true
                  aws:
                    instance_endpoint: <AWS_INSTANCE_ENDPOINT>
                    region: <REGION>
                  tags:
                  - "dbinstanceidentifier:<DB_INSTANCE_NAME>"

    ```

    **Note**: For Postgres 9.6, add the following lines to the instance config where host and port are specified:

    ```yaml
    pg_stat_statements_view: datadog.pg_stat_statements()
    pg_stat_activity_view: datadog.pg_stat_activity()
    ```

2. 以下のコマンドを使用して、Datadog Operator に変更を適用します:

    ```shell
    kubectl apply -f datadog-agent.yaml
    ```

#### Helm {#helm}

[Kubernetes とインテグレーションに関する Helm の手順][4]を参照し、以下の手順に従って Postgres インテグレーションをセットアップします:

1. Cluster Agent のインストール手順で使用した `datadog-values.yaml` ファイルを、以下の設定で更新します:

    ```yaml
    datadog:
      clusterChecks:
        enabled: true

    clusterChecksRunner:
      enabled: true

    clusterAgent:
      enabled: true
      confd:
        postgres.yaml: |-
          cluster_check: true
          init_config:
          instances:
          - dbm: true
            host: <AWS_INSTANCE_ENDPOINT>
            port: 5432
            username: datadog
            password: 'ENC[datadog_user_database_password]'
            aws:
              instance_endpoint: <AWS_INSTANCE_ENDPOINT>
              region: <REGION>
            tags:
            - "dbinstanceidentifier:<DB_INSTANCE_NAME>"

    ```

    **Note**: For Postgres 9.6, add the following lines to the instance config where host and port are specified:

    ```yaml
    pg_stat_statements_view: datadog.pg_stat_statements()
    pg_stat_activity_view: datadog.pg_stat_activity()
    ```

2. 以下のコマンドを使用して、上記の設定ファイルで Agent をデプロイします:

    ```shell
    helm install datadog-agent -f datadog-values.yaml datadog/datadog
    ```

<div class="alert alert-info">
Windowsの場合は、 <code>--set targetSystem=windows</code> を <code>helm install</code> コマンドに追記します。
</div>

#### マウントしたファイルによる設定 {#configure-with-mounted-files}

マウントした設定ファイルを使用してクラスターチェックを設定するには、Cluster Agent コンテナ内の次のパスに設定ファイルをマウントします: `/conf.d/postgres.yaml`:

```yaml
cluster_check: true  # Make sure to include this flag
init_config:
instances:
  - dbm: true
    host: '<AWS_INSTANCE_ENDPOINT>'
    port: 5432
    username: datadog
    password: 'ENC[datadog_user_database_password]'
    aws:
      instance_endpoint: <AWS_INSTANCE_ENDPOINT>
      region: <REGION>
    tags:
    - "dbinstanceidentifier:<DB_INSTANCE_NAME>"

    ## Required: For Postgres 9.6, uncomment these lines to use the functions created in the setup
    # pg_stat_statements_view: datadog.pg_stat_statements()
    # pg_stat_activity_view: datadog.pg_stat_activity()
```

#### Kubernetes サービスのアノテーションによる設定 {#configure-with-kubernetes-service-annotations}

ファイルをマウントする代わりに、インスタンス設定を Kubernetes サービスとして宣言できます。Kubernetes 上で実行されている Agent に対してこのチェックを設定するには、次の構文を使用してサービスを作成します:

##### Autodiscovery アノテーション v2 {#autodiscovery-annotations-v2}

```yaml
apiVersion: v1
kind: Service
metadata:
  name: postgres
  labels:
    tags.datadoghq.com/env: '<ENV>'
    tags.datadoghq.com/service: '<SERVICE>'
  annotations:
    ad.datadoghq.com/service.checks: |
      {
        "postgres": {
          "init_config": <INIT_CONFIG>,
          "instances": [
            {
              "dbm": true,
              "host": "<AWS_INSTANCE_ENDPOINT>",
              "port": 5432,
              "username": "datadog",
              "password": "ENC[datadog_user_database_password]",
              "aws": {
                "instance_endpoint": "<AWS_INSTANCE_ENDPOINT>",
                "region": "<REGION>"
              },
              "tags": [
                "dbinstanceidentifier:<DB_INSTANCE_NAME>"
              ]
            }
          ]
        }
      }
spec:
  ports:
  - port: 5432
    protocol: TCP
    targetPort: 5432
    name: postgres
```

詳細については、[Autodiscovery Annotations][5] を参照してください。

Postgres 9.6 を使用している場合は、インスタンス設定に以下を追加します:

```json
"pg_stat_statements_view": "datadog.pg_stat_statements()",
"pg_stat_activity_view": "datadog.pg_stat_activity()"
```

Cluster Agent はこの設定を自動的に登録し、Postgres チェックの実行を開始します。

`datadog` ユーザーのパスワードがプレーンテキストで公開されないようにするには、Agent の[シークレット管理パッケージ][6]を使用し、`ENC[]` 構文でパスワードを宣言します。

[1]: /ja/containers/cluster_agent/setup/
[2]: /ja/containers/cluster_agent/clusterchecks/
[3]: /ja/containers/kubernetes/integrations/?tab=datadogoperator
[4]: /ja/containers/kubernetes/integrations/?tab=helm
[5]: /ja/containers/kubernetes/integrations/?tab=annotations#configuration
[6]: /ja/agent/configuration/secrets-management
{{% /tab %}}
{{< /tabs >}}

#### Agent のセットアップの確認 {#verify-agent-setup}

[Agent の status サブコマンドを実行][11]し、[Checks](チェック) セクションで `postgres` を探します。または、[Databases][12](データベース) ページにアクセスして開始します。

## Agent 設定の例 {#example-agent-configurations}
{{% dbm-postgres-agent-config-examples %}}

## RDS インテグレーションのインストール {#install-the-rds-integration}

AWS(Amazon Web Services) の CPU(中央処理装置) などのインフラストラクチャメトリクスを、DBM(Database Monitoring) のデータベーステレメトリと並べて表示するには、[RDS インテグレーション][13]をインストールします(任意)。

## トラブルシューティング {#troubleshooting}

説明どおりにインテグレーションと Agent をインストールおよび設定しても期待どおりに動作しない場合は、[トラブルシューティング][14]を参照してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ja/database_monitoring/agent_integration_overhead/?tab=postgres
[2]: /ja/database_monitoring/data_collected/#sensitive-information
[3]: https://app.datadoghq.com/integrations/amazon-web-services
[4]: https://www.postgresql.org/docs/current/config-setting.html
[5]: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithParamGroups.html
[6]: https://www.postgresql.org/docs/current/pgstatstatements.html
[7]: /ja/integrations/faq/postgres-custom-metric-collection-explained/
[8]: https://www.postgresql.org/docs/current/app-psql.html
[9]: /ja/database_monitoring/guide/managed_authentication
[10]: https://app.datadoghq.com/account/settings/agent/latest
[11]: /ja/agent/configuration/agent-commands/#agent-status-and-information
[12]: https://app.datadoghq.com/databases
[13]: /ja/integrations/amazon_rds
[14]: /ja/database_monitoring/troubleshooting/?tab=postgres
[15]: /ja/database_monitoring/setup_postgres/advanced_configuration/#configuring-column-statistics-collection
[15]: https://www.postgresql.org/docs/current/sql-explain.html
[16]: https://www.postgresql.org/docs/current/auto-explain.html
[17]: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_LogAccess.Concepts.PostgreSQL.overview.parameter-groups.html
[18]: /ja/integrations/amazon-rds/?tab=standard#log-collection
[19]: https://app.datadoghq.com/databases/setup
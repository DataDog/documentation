---
further_reading:
- link: /integrations/mongo/
  tag: ドキュメント
  text: 基本的な MongoDB インテグレーション
title: セルフホスト型 MongoDB の Database Monitoring の設定
---
Database Monitoring は、重要なメトリクス、低速な操作、操作サンプル、実行計画、レプリケーション状態の変化にアクセスできるようにすることで、MongoDB データベースに関する包括的な情報を提供します。MongoDB 向けの Database Monitoring を利用するには、Datadog Agent がインストールされ、MongoDB インスタンスに接続するよう設定されていることを確認してください。このガイドでは、セルフホスト型 MongoDB の Database Monitoring を設定する手順を説明します。

## 始める前に {#before-you-begin}

サポートされている MongoDB のメジャーバージョン
: 4.4、5.0、6.0、7.0、8.0、9.0

サポートされている MongoDB エディション
: Community, Enterprise

{{% dbm-mongodb-before-you-begin %}}

## セットアップ {#setup}

データベースで Database Monitoring を有効にするには: 

1. [Agent に MongoDB インスタンスへのアクセス権を付与する](#grant-the-agent-access-to-your-mongodb-instances)
2. [Agent をインストールして設定する](#install-and-configure-the-agent)

### Agent に MongoDB インスタンスへのアクセス権を付与する {#grant-the-agent-access-to-your-mongodb-instances}

Datadog Agent が統計情報とクエリを収集するには、MongoDB インスタンスへの読み取り専用アクセス権が必要です。

{{< tabs >}}
{{% tab "スタンドアロン" %}}

Mongo shell で MongoDB インスタンスに認証し、`admin` データベースに Datadog Agent 用の読み取り専用ユーザーを作成して、必要な権限を付与します: 

{{< code-block lang="shell" >}}
# Authenticate as the admin user.
use admin
db.auth("admin", "<YOUR_MONGODB_ADMIN_PASSWORD>")

# Create the user for the Datadog Agent.
db.createUser({
  "user": "datadog",
  "pwd": "<UNIQUE_PASSWORD>",
  "roles": [
    { role: "read", db: "admin" },
    { role: "read", db: "local" },
    { role: "clusterMonitor", db: "admin" }
  ]
})
{{< /code-block >}}

監視対象のデータベースで `datadog` ユーザーに追加の権限を付与します: 

{{< code-block lang="shell" >}}
db.grantRolesToUser("datadog", [
  { role: "read", db: "mydatabase" },
  { role: "read", db: "myotherdatabase" }
])
{{< /code-block >}}

または、すべてのデータベースを監視するために、`admin` データベースの `datadog` ユーザーに `readAnyDatabase` ロールを付与できます: 

{{< code-block lang="shell" >}}
db.grantRolesToUser("datadog", [
  { role: "readAnyDatabase", db: "admin" }
])
{{< /code-block >}}

{{% /tab %}}
{{% tab "レプリカセット" %}}

Mongo shell でレプリカセットのプライマリノードに認証し、`admin` データベースに Datadog Agent 用の読み取り専用ユーザーを作成して、必要な権限を付与します: 

{{< code-block lang="shell" >}}
# Authenticate as the admin user.
use admin
db.auth("admin", "<YOUR_MONGODB_ADMIN_PASSWORD>")

# Create the user for the Datadog Agent.
db.createUser({
  "user": "datadog",
  "pwd": "<UNIQUE_PASSWORD>",
  "roles": [
    { role: "read", db: "admin" },
    { role: "read", db: "local" },
    { role: "clusterMonitor", db: "admin" }
  ]
})
{{< /code-block >}}

監視対象のデータベースで `datadog` ユーザーに追加の権限を付与します: 

{{< code-block lang="shell" >}}
db.grantRolesToUser("datadog", [
  { role: "read", db: "mydatabase" },
  { role: "read", db: "myotherdatabase" }
])
{{< /code-block >}}

または、すべてのデータベースを監視するために、`admin` データベースの `datadog` ユーザーに `readAnyDatabase` ロールを付与できます: 

{{< code-block lang="shell" >}}
db.grantRolesToUser("datadog", [
  { role: "readAnyDatabase", db: "admin" }
])
{{< /code-block >}}

{{% /tab %}}
{{% tab "シャードクラスター" %}}

1. クラスター内の各シャードについて、そのプライマリノードに接続し、`admin` データベースに Datadog Agent 用の読み取り専用ユーザーを作成して、必要な権限を付与します: 

{{< code-block lang="shell" >}}
# Authenticate as the admin user.
use admin
db.auth("admin", "<YOUR_MONGODB_ADMIN_PASSWORD>")

# Create the user for the Datadog Agent.
db.createUser({
  "user": "datadog",
  "pwd": "<UNIQUE_PASSWORD>",
  "roles": [
    { role: "read", db: "admin" },
    { role: "read", db: "local" },
    { role: "clusterMonitor", db: "admin" }
  ]
})
{{< /code-block >}}

監視対象のデータベースで `datadog` ユーザーに追加の権限を付与します: 

{{< code-block lang="shell" >}}
db.grantRolesToUser("datadog", [
  { role: "read", db: "mydatabase" },
  { role: "read", db: "myotherdatabase" }
])
{{< /code-block >}}

または、すべてのデータベースを監視するために、`admin` データベースの `datadog` ユーザーに `readAnyDatabase` ロールを付与できます: 

{{< code-block lang="shell" >}}
db.grantRolesToUser("datadog", [
  { role: "readAnyDatabase", db: "admin" }
])
{{< /code-block >}}

2. 同じ手順に従い、`mongos` プロキシから同じユーザーを作成します。この操作により、構成サーバーにローカルユーザーが作成され、直接接続が可能になります。

{{% /tab %}}
{{< /tabs >}}

### パスワードの安全な保管 {#securely-store-your-password}
{{% dbm-secret %}}

### Agent のインストールと設定 {#install-and-configure-the-agent}

Datadog では、Agent を MongoDB ホストに直接インストールすることを推奨しています。MongoDB 固有のテレメトリに加えて、CPU、メモリ、ディスク、ネットワークなどのシステムテレメトリも収集できるためです。

#### 設定ファイルの作成 {#create-the-configuration-file}

{{< tabs >}}
{{% tab "スタンドアロン" %}}
{{% dbm-mongodb-agent-config-standalone %}}
{{% /tab %}}
{{% tab "レプリカセット" %}}
{{% dbm-mongodb-agent-config-replica-set %}}
{{% /tab %}}
{{% tab "シャードクラスター" %}}
{{% dbm-mongodb-agent-config-sharded-cluster %}}
{{% /tab %}}
{{< /tabs >}}

#### Agent のセットアップ {#set-up-the-agent}

{{< tabs >}}
{{% tab "Linux ホスト" %}}
{{% dbm-mongodb-agent-setup-linux %}}
{{% /tab %}}
{{% tab "Docker" %}}
{{% dbm-mongodb-agent-setup-docker %}}
{{% /tab %}}
{{% tab "Kubernetes" %}}
{{% dbm-mongodb-agent-setup-kubernetes %}}
{{% /tab %}}
{{< /tabs >}}

## クエリメトリクス {#query-metrics}

セルフホスト型 MongoDB のクエリメトリクスには MongoDB 8.0 以降が必要で、`$queryStats` 集計パイプラインを使用します。読み取りクエリ統計の収集は、MongoDB サーバーではデフォルトで無効になっています。各 `mongod` または `mongos` プロセスで有効にします。必要なサーバーパラメーターは、MongoDB のバージョンによって異なります。

### MongoDB 8.0.20 以降 {#mongodb-8020-or-later}

`internalQueryStatsSampleRate` を `1.0` (100% サンプリング) に設定します。

MongoDB の構成ファイルにパラメーターを追加します: 

{{< code-block lang="yaml" >}}
setParameter:
  internalQueryStatsSampleRate: 1.0
{{< /code-block >}}

または、コマンドラインで指定します: 

{{< code-block lang="shell" >}}
mongod --setParameter internalQueryStatsSampleRate=1.0
{{< /code-block >}}

次回の再起動まで実行時に有効にするには、以下を実行します: 

{{< code-block lang="javascript" >}}
db.adminCommand({setParameter: 1, internalQueryStatsSampleRate: 1.0})
{{< /code-block >}}

### MongoDB 8.0.0 から 8.0.19 まで {#mongodb-800-through-8019}

`internalQueryStatsRateLimit` を `-1` (レート制限なし) に設定します。

MongoDB の構成ファイルにパラメーターを追加します: 

{{< code-block lang="yaml" >}}
setParameter:
  internalQueryStatsRateLimit: -1
{{< /code-block >}}

または、コマンドラインで指定します: 

{{< code-block lang="shell" >}}
mongod --setParameter internalQueryStatsRateLimit=-1
{{< /code-block >}}

次回の再起動まで実行時に有効にするには、以下を実行します: 

{{< code-block lang="javascript" >}}
db.adminCommand({setParameter: 1, internalQueryStatsRateLimit: -1})
{{< /code-block >}}

クエリ統計の収集を制御するサーバーパラメーターの詳細については、[MongoDB クエリ統計のドキュメント][4] を参照してください。

### MongoDB 9.0 での書き込みクエリ統計 {#write-query-statistics-on-mongodb-90}

MongoDB 9.0 では、デフォルトで書き込み操作の 1% がサンプリングされます。すべての書き込みコマンドの統計を収集するには、各 `mongod` または `mongos` プロセスで `internalQueryStatsWriteCmdSampleRate` を `1.0` に設定します。この設定は、読み取りクエリのサンプリング設定とは独立しています。

次回の再起動まで実行時に書き込みクエリ統計を有効にするには、以下を実行します: 

{{< code-block lang="javascript" >}}
db.adminCommand({setParameter: 1, internalQueryStatsWriteCmdSampleRate: 1.0})
{{< /code-block >}}

## 収集されるデータ {#data-collected}

### 標準メトリクス {#standard-metrics}

MongoDB インテグレーションで収集されるメトリクスの包括的なリストについては、[MongoDB インテグレーションのドキュメント][2] を参照してください。

### クエリメトリクス {#query-metrics-1}

<div class="alert alert-info">
  クエリメトリクスには Datadog Agent 7.78 以降と MongoDB 8.0 以降が必要です。MongoDB 9.0 には Agent 7.85.0 以降が必要です。
</div>

クエリメトリクスは、MongoDB の操作のパフォーマンスに関する情報を提供します。詳細については、[クエリメトリクス][3] を参照してください。

クエリメトリクスを収集するには、[Agent にアクセス権を付与する](#grant-the-agent-access-to-your-mongodb-instances)セクションの説明に従って、必要な権限が付与されていることを確認してください。

以下の例に従って、`conf.d/mongo.d/conf.yaml` 設定ファイルでクエリメトリクスを有効にします: 

{{< highlight yaml "hl_lines=11-12" >}}
init_config:
instances:
  - hosts:
      - <HOST>:<PORT>
    username: datadog
    password: "ENC[datadog_user_database_password]"
    options:
      authSource: admin
    tls: true
    dbm: true
    query_metrics:
      enabled: true
    cluster_name: <MONGO_CLUSTER_NAME>
    reported_database_hostname: <DATABASE_HOSTNAME_OVERRIDE>
    additional_metrics: ["metrics.commands", "tcmalloc", "top", "collection"]
    collections_indexes_stats: true
    database_autodiscovery:
      enabled: true
{{< /highlight >}}

{{% dbm-mongodb-agent-data-collected %}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/api-app-keys/
[2]: /ja/integrations/mongo/?tab=standalone#metrics
[3]: /ja/database_monitoring/query_metrics/
[4]: https://github.com/mongodb/mongo/blob/master/src/mongo/db/query/query_stats/README.md#server-parameters
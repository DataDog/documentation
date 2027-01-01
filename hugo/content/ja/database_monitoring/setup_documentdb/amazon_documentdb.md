---
title: Amazon DocumentDB 向け Database Monitoring のセットアップ
---
Database Monitoring は、重要なメトリクス、操作サンプル、実行計画、レプリケーションの状態変化にアクセスできるようにすることで、Amazon DocumentDB (MongoDB 互換) データベースに関する包括的な情報を提供します。Amazon DocumentDB 向け Database Monitoring を活用するには、Datadog Agent がインストールされ、Amazon DocumentDB インスタンスに接続するよう設定されていることを確認してください。このガイドでは、Amazon DocumentDB 向け Database Monitoring をセットアップする手順を説明します。

## 始める前に {#before-you-begin}

サポートされている Amazon DocumentDB のメジャーバージョン
: 4.0.0 (Agent 7.84.x 以前のみ)、5.0.0<br /><br />
**注**: Agent 7.85.0 以降には、Amazon DocumentDB 5.0.0 以降が必要です。4.0.0 クラスターを監視するには、Agent 7.84.x を使用します。

サポートされている Amazon DocumentDB クラスターの種類
: インスタンスベースのクラスター。<br /><br />
**注**: Amazon DocumentDB Elastic クラスターはサポートされていません。

{{% dbm-documentdb-before-you-begin %}}

## セットアップ {#setup}

データベースで Database Monitoring を有効にするには:

1. [Agent に Amazon DocumentDB インスタンスへのアクセス権を付与する](#grant-the-agent-access-to-your-amazon-documentdb-instances)
2. [Agent をインストールして設定する](#install-and-configure-the-agent)
3. [(任意) Amazon DocumentDB インテグレーションをインストールする](#install-the-amazon-documentdb-integration)

### Agent に Amazon DocumentDB インスタンスへのアクセス権を付与する {#grant-the-agent-access-to-your-amazon-documentdb-instances}

Datadog Agent が統計とクエリを収集するには、Amazon DocumentDB インスタンスへの読み取り専用アクセスが必要です。

Mongo シェルでレプリカセットのプライマリノードに認証し、`admin` データベースに Datadog Agent 用の読み取り専用ユーザーを作成して、必要な権限を付与します:

{{< code-block lang="shell" >}}

# Authenticate as the admin user.

use admin
db.auth("admin", "<YOUR_AMAZON_DOCUMENTDB_ADMIN_PASSWORD>")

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

監視するデータベース内の `datadog` ユーザーに追加の権限を付与します:

{{< code-block lang="shell" >}}
db.grantRolesToUser("datadog", [
{ role: "read", db: "mydatabase" },
{ role: "read", db: "myotherdatabase" }
])
{{< /code-block >}}

また、すべてのデータベースを監視するには、`admin` データベース内の `datadog` ユーザーに `readAnyDatabase` ロールを付与することもできます:

{{< code-block lang="shell" >}}
db.grantRolesToUser("datadog", [
{ role: "readAnyDatabase", db: "admin" }
])
{{< /code-block >}}

### パスワードを安全に保存する {#securely-store-your-password}

{{% dbm-secret %}}

### Agent のインストールと設定 {#install-and-configure-the-agent}

Amazon DocumentDB クラスターを監視するには、クラスターに[リモートアクセス][1]できるホストに Datadog Agent をインストールして設定する必要があります。このホストは、Linux ホスト、Docker コンテナ、または Kubernetes ポッドのいずれかです。

#### 設定ファイルの作成 {#create-the-configuration-file}

{{% dbm-amazon-documentdb-agent-config-replica-set %}}

インスタンスの情報を充実させるために[Amazon DocumentDB インテグレーション][3]をインストールした場合、
Amazon DocumentDB インテグレーションのテレメトリを利用するには、設定にこのセクションを追加します。

```yaml
## @param aws - mapping - optional
## This block defines the configuration for Amazon DocumentDB instances.
## These values are only applied when `dbm: true` option is set.
#
aws:
    ## @param instance_endpoint - string - optional
    ## Equal to the Endpoint.Address of the instance the Agent is connecting to.
    ## This value is optional if the value of `host` is already configured to the instance endpoint.
    ##
    ## For more information on instance endpoints,
    ## see the AWS docs https://docs.aws.amazon.com/documentdb/latest/developerguide/API_Endpoint.html
    #
    instance_endpoint: <AMAZON_DOCUMENTDB_ENDPOINT>
    ## @param cluster_identifier - string - optional
    ## Equal to the cluster identifier of the instance the Agent is connecting to.
    ## This value is optional if the value of `cluster_name` is already configured to the cluster identifier.
    ##
    ## For more information on cluster identifiers,
    ## see the AWS docs https://docs.aws.amazon.com/documentdb/latest/developerguide/API_DBCluster.html
    #
    cluster_identifier: <AMAZON_DOCUMENTDB_CLUSTER_IDENTIFIER>
```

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

### Amazon DocumentDB インテグレーションのインストール {#install-the-amazon-documentdb-integration}

Amazon DocumentDB からより包括的なデータベースメトリクスを収集するには、[Amazon DocumentDB インテグレーション][3]をインストールします (任意)。

## 収集されるデータ {#data-collected}

### メトリクス {#metrics}

インテグレーションが収集するメトリクスの一覧については、[インテグレーションのドキュメント][2]を参照します。

{{% dbm-amazon-documentdb-agent-data-collected %}}

[1]: /ja/account_management/api-app-keys/
[2]: /ja/integrations/mongo/?tab=replicaset#metrics
[3]: /ja/integrations/amazon_documentdb/
[4]: /ja/integrations/amazon_documentdb/#metrics
---
description: RDS で管理される SQL Server 向けに Database Monitoring をインストールして構成します。
further_reading:
- link: /integrations/sqlserver/
  tag: ドキュメント
  text: 基本的な SQL Server インテグレーション
- link: /database_monitoring/troubleshooting/?tab=sqlserver
  tag: ドキュメント
  text: 一般的な問題のトラブルシューティング
- link: /database_monitoring/guide/sql_deadlock/
  tag: ドキュメント
  text: デッドロックモニタリングの設定
- link: /database_monitoring/guide/sql_extended_events/
  tag: ドキュメント
  text: クエリ完了およびクエリエラー収集の設定
- link: /database_monitoring/guide/parameterized_queries/
  tag: ドキュメント
  text: SQL クエリパラメーター値のキャプチャ
- link: /database_monitoring/guide/sql_real_execution_plans/
  tag: ドキュメント
  text: 実際の実行プランの収集
title: Amazon RDS 上の SQL Server 向けデータベースモニタリングの設定
---
Database Monitoring は、クエリメトリクス、クエリサンプル、Explain プラン、データベースの状態、フェイルオーバー、イベントを可視化し、Microsoft SQL Server データベースの詳細な状況を把握できるようにします。

データベースで Database Monitoring を有効にするには、次の手順を実行します。

1. [AWS インテグレーションの構成](#configure-the-aws-integration)
1. [Agent へのアクセス権の付与](#grant-the-agent-access)
1. [Agent のインストール](#install-the-agent)
1. [RDS インテグレーションのインストール](#install-the-rds-integration)

## 始める前に{#before-you-begin}

サポートされている SQL Server のバージョン
: 2014, 2016, 2017, 2019, 2022

{{% dbm-sqlserver-before-you-begin %}}

## AWS インテグレーションの構成 {#configure-the-aws-integration}

[Amazon Web Services インテグレーションタイル][2]の {{< ui >}}Resource Collection{{< /ui >}} セクションで {{< ui >}}Standard Collection{{< /ui >}} を有効にします。

## Agent へのアクセス権の付与 {#grant-the-agent-access}

Datadog Agent が統計とクエリを収集するには、データベースサーバーへの読み取り専用アクセス権が必要です。

サーバーに接続するための読み取り専用ログインを作成し、必要な権限を付与します。

```SQL
USE [master];
CREATE LOGIN datadog WITH PASSWORD = '<PASSWORD>';
GO
--Set context to msdb database and create datadog user
USE [msdb];
CREATE USER datadog FOR LOGIN datadog;
-- If not using either of Log Shipping Monitoring (available in Agent v7.50+), comment out the next line:
GRANT SELECT ON dbo.log_shipping_monitor_primary to datadog;
GRANT SELECT ON dbo.log_shipping_monitor_secondary to datadog;
-- If not using SQL Server Agent Monitoring (available in Agent v7.57+), comment out the next three lines:
GRANT SELECT ON dbo.sysjobs to datadog;
GRANT SELECT ON dbo.sysjobhistory TO datadog;
GRANT SELECT ON dbo.sysjobactivity to datadog;
GO
--Switch back to master and grant datadog user server permissions
USE [master];
GRANT VIEW SERVER STATE to datadog;
GRANT VIEW ANY DEFINITION to datadog;
GO
```

追加の各アプリケーションデータベースに `datadog` ユーザーを作成します。

```SQL
USE [database_name];
CREATE USER datadog FOR LOGIN datadog;
```

RDSでは`CONNECT ANY DATABASE`の付与が許可されていないため、これが必要です。Datadog Agent は、データベース固有のファイル I/O 統計を収集するために、各データベースに接続する必要があります。

### パスワードの安全な保存 {#securely-store-your-password}
{{% dbm-secret %}}

## Agent のインストール {#install-the-agent}

AWS はホストへの直接アクセスを許可しないため、Datadog Agent は SQL Server ホストと通信できる別のホストにインストールする必要があります。Agent のインストールと実行には、いくつかの方法があります。

{{< tabs >}}
{{% tab "Windows ホスト" %}}
{{% dbm-alwayson-cloud-hosted %}}

SQL Server のテレメトリの収集を開始するには、[Datadog Agent をインストール][1]し、`C:\ProgramData\Datadog\conf.d\sqlserver.d\conf.yaml` に SQL Server Agent の構成ファイルを作成します。利用可能なすべての構成オプションについては、[サンプル構成ファイル][2]を参照してください。

```yaml
init_config:
instances:
  - dbm: true
    host: '<HOSTNAME>,<PORT>'
    username: datadog
    password: 'ENC[datadog_user_database_password]'
    connector: adodbapi
    adoprovider: MSOLEDBSQL
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
    # After adding your instance endpoint, configure the Datadog AWS integration to pull additional cloud data such as CPU, Memory, etc.
    aws:
      instance_endpoint: '<INSTANCE_ENDPOINT>'
```

[Windows 認証][4]を使用するには、`connection_string: "Trusted_Connection=yes"` を設定し、`username` と `password` のフィールドを省略します。

`service` タグと `env` タグを使用して、共通のタグ付け方式でデータベースのテレメトリを他のテレメトリに関連付けます。これらのタグが Datadog 全体でどのように使用されるかについては、[統合サービスタグ付け][5]を参照してください。

### サポートされているドライバー {#supported-drivers}

#### Microsoft ADO {#microsoft-ado}

推奨される [ADO][6](ActiveX Data Objects) プロバイダーは [Microsoft OLE DB Driver][7]です。Agentが実行されているホストにドライバーがインストールされていることを確認してください。

```yaml
connector: adodbapi
adoprovider: MSOLEDBSQL19  # Replace with MSOLEDBSQL for versions 18 and lower
```

他の 2 つのプロバイダーである `SQLOLEDB` と `SQLNCLI` は、Microsoft によって非推奨とされているため、使用しないでください。

#### ODBC {#odbc}

推奨される ODBC ドライバーは [Microsoft ODBC Driver][8]です。Agent 7.51 以降、Linux Agent には ODBC Driver 18 for SQL Server がデフォルトで含まれています。Windowsの場合は、Agentが実行されているホストにドライバーがインストールされていることを確認してください。

```yaml
connector: odbc
driver: 'ODBC Driver 18 for SQL Server'
```

Agentの構成がすべて完了したら、[Datadog Agentを再起動][9]します。

### 検証 {#validate}

[Agent の status サブコマンドを実行][10]し、**Checks** セクション内の `sqlserver` を探します。Datadog の [Databases][11] ページに移動して利用を開始します。

[1]: https://app.datadoghq.com/account/settings/agent/latest?platform=windows
[2]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[3]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L353-L383
[4]: https://docs.microsoft.com/en-us/sql/relational-databases/security/choose-an-authentication-mode
[5]: /ja/getting_started/tagging/unified_service_tagging
[6]: https://docs.microsoft.com/en-us/sql/ado/microsoft-activex-data-objects-ado
[7]: https://docs.microsoft.com/en-us/sql/connect/oledb/oledb-driver-for-sql-server
[8]: https://docs.microsoft.com/en-us/sql/connect/odbc/download-odbc-driver-for-sql-server
[9]: /ja/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[10]: /ja/agent/configuration/agent-commands/#agent-status-and-information
[11]: https://app.datadoghq.com/databases
{{% /tab %}}

{{% tab "Linux ホスト" %}}
{{% dbm-alwayson-cloud-hosted %}}

SQL Server のテレメトリの収集を開始するには、まず [Datadog Agent をインストール][1]します。

Linux では、[Microsoft ODBC driver][2]などの ODBC SQL Server ドライバーもインストールする必要があります。インストール後、`odbc.ini` ファイルと `odbcinst.ini` ファイルを `/opt/datadog-agent/embedded/etc` フォルダーにコピーします。

`odbc` コネクタを使用し、`odbcinst.ini` ファイルに示されている適切なドライバーを指定します。

SQL Server Agent の構成ファイル `/etc/datadog-agent/conf.d/sqlserver.d/conf.yaml` を作成します。利用可能なすべての構成オプションについては、[サンプル構成ファイル][3]を参照してください。

```yaml
init_config:
instances:
  - dbm: true
    host: '<HOSTNAME>,<PORT>'
    username: datadog
    password: 'ENC[datadog_user_database_password]'
    connector: odbc
    driver: '<Driver from the `odbcinst.ini` file>'
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
    # After adding your instance endpoint, configure the Datadog AWS integration to pull additional cloud data such as CPU, Memory, etc.
    aws:
      instance_endpoint: '<INSTANCE_ENDPOINT>'
```

`service` タグと `env` タグを使用して、共通のタグ付け方式でデータベースのテレメトリを他のテレメトリに関連付けます。これらのタグが Datadog 全体でどのように使用されるかについては、[統合サービスタグ付け][5]を参照してください。

Agentの構成がすべて完了したら、[Datadog Agentを再起動][6]します。

### 検証{#validate-1}

[Agent の status サブコマンドを実行][7]し、**Checks** セクション内の `sqlserver` を探します。Datadog の [Databases][8] ページに移動して利用を開始します。

[1]: https://app.datadoghq.com/account/settings/agent/latest
[2]: https://docs.microsoft.com/en-us/sql/connect/odbc/linux-mac/installing-the-microsoft-odbc-driver-for-sql-server
[3]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[4]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L353-L383
[5]: /ja/getting_started/tagging/unified_service_tagging
[6]: /ja/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[7]: /ja/agent/configuration/agent-commands/#agent-status-and-information
[8]: https://app.datadoghq.com/databases
{{% /tab %}}

{{% tab "Docker" %}}
{{% dbm-alwayson-cloud-hosted %}}

Docker コンテナで実行される Database Monitoring Agent を構成するには、[Autodiscovery Integration Templates][1]を Agent コンテナの Docker ラベルとして設定します。

**注**: ラベルの Autodiscovery を機能させるには、Agent に Docker ソケットの読み取り権限が必要です。

お使いのアカウントと環境に合わせて値を置き換えてください。利用可能なすべての構成オプションについては、[サンプル構成ファイル][2]を参照してください。

```bash
export DD_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
export DD_AGENT_VERSION=<AGENT_VERSION>

docker run -e "DD_API_KEY=${DD_API_KEY}" \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -l com.datadoghq.ad.check_names='["sqlserver"]' \
  -l com.datadoghq.ad.init_configs='[{}]' \
  -l com.datadoghq.ad.instances='[{
    "dbm": true,
    "host": "<HOSTNAME>,<PORT>",
    "connector": "odbc",
    "driver": "ODBC Driver 18 for SQL Server",
    "username": "datadog",
    "password": "<PASSWORD>",
    "tags": [
      "service:<CUSTOM_SERVICE>"
      "env:<CUSTOM_ENV>"
    ],
    "aws": {
      "instance_endpoint": "<INSTANCE_ENDPOINT>"
    }
  }]' \
  registry.datadoghq.com/agent:${DD_AGENT_VERSION}
```

`service` タグと `env` タグを使用して、共通のタグ付け方式でデータベースのテレメトリを他のテレメトリに関連付けます。これらのタグがDatadog全体でどのように使用されるかについては、[統合サービスタグ付け][4]を参照してください。

### 検証{#validate-2}

[Agentのstatusサブコマンドを実行][5]し、**Checks**セクションの下にある`sqlserver`を探します。または、Datadog の [Databases][6] ページに移動して利用を開始します。

[1]: /ja/agent/faq/template_variables/
[2]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[3]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L353-L383
[4]: /ja/getting_started/tagging/unified_service_tagging
[5]: /ja/agent/configuration/agent-commands/#agent-status-and-information
[6]: https://app.datadoghq.com/databases
{{% /tab %}}

{{% tab "Kubernetes" %}}
{{% dbm-alwayson-cloud-hosted %}}

Kubernetes クラスターを実行している場合は、[Datadog Cluster Agent][1]を使用して Database Monitoring を有効にします。クラスターチェックがまだ有効になっていない場合は、先に [こちらの手順][2]に従って有効にします。

### Operator {#operator}

[Kubernetes とインテグレーションに関する Operator の手順][6]を参照し、次の手順で SQL Server インテグレーションを設定します。

1. 次の構成で `datadog-agent.yaml` ファイルを作成または更新します。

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
              sqlserver.yaml: |-
                cluster_check: true # Required for cluster checks
                init_config:
                instances:
                - host: <HOSTNAME>,<PORT>
                  username: datadog
                  password: 'ENC[datadog_user_database_password]'
                  connector: 'odbc'
                  driver: 'ODBC Driver 18 for SQL Server'
                  dbm: true
                  # Optional: For additional tags
                  tags:
                    - 'service:<CUSTOM_SERVICE>'
                    - 'env:<CUSTOM_ENV>'
                  # After adding your instance endpoint, configure the Datadog AWS integration to pull additional cloud data such as CPU, Memory, etc.
                  aws:
                    instance_endpoint: <INSTANCE_ENDPOINT>
    ```

2. 次のコマンドを使用して、Datadog Operator に変更を適用します。

    ```shell
    kubectl apply -f datadog-agent.yaml
    ```

### Helm {#helm}

次の手順に従って、Kubernetes クラスターに [Datadog Cluster Agent][1]をインストールします。お使いのアカウントと環境に合わせて値を置き換えてください。

1. Helm 用の [Datadog Agent のインストール手順][3]を完了します。
2. YAML 構成ファイル(Cluster Agent のインストール手順にある `datadog-values.yaml`)を更新し、次の内容を追加します。
    ```yaml
    clusterAgent:
      confd:
        sqlserver.yaml: |-
          cluster_check: true # Required for cluster checks
          init_config:
          instances:
          - dbm: true
            host: <HOSTNAME>,<PORT>
            username: datadog
            password: 'ENC[datadog_user_database_password]'
            connector: 'odbc'
            driver: 'ODBC Driver 18 for SQL Server'
            # Optional: For additional tags
            tags:
              - 'service:<CUSTOM_SERVICE>'
              - 'env:<CUSTOM_ENV>'
            # After adding your instance endpoint, configure the Datadog AWS integration to pull additional cloud data such as CPU, Memory, etc.
            aws:
              instance_endpoint: <INSTANCE_ENDPOINT>

    clusterChecksRunner:
      enabled: true
    ```

3. コマンドラインから上記の設定ファイルを使用してエージェントをデプロイします。
    ```shell
    helm install datadog-agent -f datadog-values.yaml datadog/datadog
    ```

<div class="alert alert-info">
Windowsの場合は、 <code>--set targetSystem=windows</code> コマンドに <code>helm install</code> 追記します。
</div>

### マウントされたファイルで設定する {#configure-with-mounted-files}

マウントした構成ファイルでクラスターチェックを設定するには、構成ファイルを Cluster Agent コンテナ内の次のパスにマウントします: `/conf.d/sqlserver.yaml`:

```yaml
cluster_check: true  # Required for cluster checks
init_config:
instances:
  - dbm: true
    host: <HOSTNAME>,<PORT>
    username: datadog
    password: 'ENC[datadog_user_database_password]'
    connector: 'odbc'
    driver: 'ODBC Driver 18 for SQL Server'
    # Optional: For additional tags
    tags:
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
    # After adding your instance endpoint, configure the Datadog AWS integration to pull additional cloud data such as CPU, Memory, etc.
    aws:
      instance_endpoint: <INSTANCE_ENDPOINT>
```

### Kubernetesサービスアノテーションで設定する {#configure-with-kubernetes-service-annotations}

ファイルをマウントする代わりに、インスタンスの構成を Kubernetes Service として宣言できます。Kubernetes 上で実行されている Agent に対してこのチェックを設定するには、次の構文を使用してサービスを作成します: 

```yaml
apiVersion: v1
kind: Service
metadata:
  name: sqlserver-datadog-check-instances
  annotations:
    ad.datadoghq.com/service.check_names: '["sqlserver"]'
    ad.datadoghq.com/service.init_configs: '[{}]'
    ad.datadoghq.com/service.instances: |
      [
        {
          "dbm": true,
          "host": "<HOSTNAME>,<PORT>",
          "username": "datadog",
          "password": "ENC[datadog_user_database_password]",
          "connector": "odbc",
          "driver": "ODBC Driver 18 for SQL Server",
          "tags": ["service:<CUSTOM_SERVICE>", "env:<CUSTOM_ENV>"],
          "aws": {
            "instance_endpoint": "<INSTANCE_ENDPOINT>"
          }
        }
      ]
spec:
  ports:
  - port: 1433
    protocol: TCP
    targetPort: 1433
    name: sqlserver
```

`deployment_type` フィールドと `name` フィールドの設定に関する詳細については、[SQL Server インテグレーション仕様][4]を参照します。

Cluster Agent は、この設定を自動的に登録し、SQL Server チェックの実行を開始します。

`datadog` ユーザーのパスワードがプレーンテキストで公開されるのを防ぐには、Agent の[シークレット管理パッケージ][5]を使用し、`ENC[]` 構文でパスワードを宣言します。


[1]: /ja/agent/cluster_agent
[2]: /ja/agent/cluster_agent/clusterchecks/
[3]: /ja/containers/kubernetes/installation/?tab=helm#installation
[4]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L353-L383
[5]: /ja/agent/configuration/secrets-management
[6]: /ja/containers/kubernetes/integrations/?tab=datadogoperator

{{% /tab %}}

{{< /tabs >}}

## Agent 設定の例 {#example-agent-configurations}
{{% dbm-sqlserver-agent-config-examples %}}

## RDS インテグレーションのインストール {#install-the-rds-integration}

AWS からより包括的なデータベースメトリクスとログを収集するには、[RDS インテグレーション][1]をインストールします。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/amazon_rds
[2]: https://app.datadoghq.com/integrations/amazon-web-services
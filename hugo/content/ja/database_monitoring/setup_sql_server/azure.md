---
description: Azure で管理されている SQL Server に Database Monitoring をインストールして設定します。
further_reading:
- link: /integrations/sqlserver/
  tag: ドキュメント
  text: 基本的なSQL Serverインテグレーション
- link: /database_monitoring/troubleshooting/?tab=sqlserver
  tag: ドキュメント
  text: 一般的な問題のトラブルシューティング
- link: /database_monitoring/guide/sql_deadlock/
  tag: ドキュメント
  text: デッドロックモニタリングの設定
- link: /database_monitoring/guide/sql_extended_events/
  tag: ドキュメント
  text: クエリ完了とクエリエラーの収集の設定
- link: /database_monitoring/guide/parameterized_queries/
  tag: ドキュメント
  text: SQL クエリのパラメータ値のキャプチャ
- link: /database_monitoring/guide/sql_real_execution_plans/
  tag: ドキュメント
  text: 実際の実行計画の収集
title: Azure SQL Server の Database Monitoring の設定
---
Database Monitoring は、クエリメトリクス、クエリサンプル、実行計画、データベースの状態、フェイルオーバー、イベントを公開することで、Microsoft SQL Server データベースの詳細な可視性を提供します。

データベースで Database Monitoring を有効にするには、次の手順を実行します。

1. [Agent にデータベースへのアクセス権を付与](#grant-the-agent-access)
2. [Agent のインストールと設定](#install-and-configure-the-agent)
3. [Azure インテグレーションのインストール](#install-the-azure-integration)

## 開始する前に {#before-you-begin}

サポートされている SQL Server のバージョン
: 2014、2016、2017、2019、2022、2025 (Agent 7.79 以降が必要)

{{% dbm-sqlserver-before-you-begin %}}

## Agent へのアクセス権の付与 {#grant-the-agent-access}

Datadog Agent が統計とクエリを収集するには、データベースサーバーへの読み取り専用アクセス権が必要です。

{{< tabs >}}

{{% tab "Azure SQL Database" %}}

読み取り専用ログインを作成してサーバーに接続し、必要な [Azure SQL ロール][1] を付与します。

```SQL
CREATE LOGIN datadog WITH PASSWORD = '<PASSWORD>';
CREATE USER datadog FOR LOGIN datadog;
ALTER SERVER ROLE ##MS_ServerStateReader## ADD MEMBER datadog;
ALTER SERVER ROLE ##MS_DefinitionReader## ADD MEMBER datadog;
-- If not using either of Log Shipping Monitoring (available in Agent v7.50+) or
-- SQL Server Agent Monitoring (available in Agent v7.57+), comment out the next three lines:
USE msdb;
CREATE USER datadog FOR LOGIN datadog;
GRANT SELECT to datadog;
```

このサーバー上の追加の各 Azure SQL Database へのアクセス権を Agent に付与します。

```SQL
CREATE USER datadog FOR LOGIN datadog;
```

**注:** Microsoft Entra ID のマネージド ID 認証もサポートされています。Azure SQL DB インスタンスでこれを設定する方法については、[ガイド][3] を参照してください。

Datadog Agent を設定する際は、特定の Azure SQL DB サーバー上にある各アプリケーションデータベースに対して、チェックインスタンスを 1 つ指定します。`master` やその他の [システムデータベース][2] は含めないでください。各データベースは分離されたコンピューティング環境で実行されているため、Datadog Agent は Azure SQL DB 内の各アプリケーションデータベースに直接接続する必要があります。これは、`database_autodiscovery` が Azure SQL DB では機能しないことも意味するため、有効にしないでください。

**注:** Azure SQL Database は分離されたネットワーク内にデータベースをデプロイします。各データベースは単一のホストとして扱われます。つまり、Azure SQL Database をエラスティックプールで実行している場合、プール内の各データベースは個別のホストとして扱われます。

```yaml
init_config:
instances:
  - host: '<SERVER_NAME>.database.windows.net,<PORT>'
    database: '<DATABASE_1>'
    username: datadog
    password: '<PASSWORD>'
    connector: 'odbc'
    driver: 'ODBC Driver 18 for SQL Server'
    # After adding your project and instance, configure the Datadog Azure integration to pull additional cloud data such as CPU, Memory, etc.
    azure:
      deployment_type: 'sql_database'
      fully_qualified_domain_name: '<SERVER_NAME>.database.windows.net'

  - host: '<SERVER_NAME>.database.windows.net,<PORT>'
    database: '<DATABASE_2>'
    username: datadog
    password: '<PASSWORD>'
    connector: 'odbc'
    driver: 'ODBC Driver 18 for SQL Server'
    # After adding your project and instance, configure the Datadog Azure integration to pull additional cloud data such as CPU, Memory, etc.
    azure:
      deployment_type: 'sql_database'
      fully_qualified_domain_name: '<SERVER_NAME>.database.windows.net'
```

Datadog Agent のインストールと設定の詳細については、[Agent のインストール](#install-the-agent)を参照してください。

[1]: https://docs.microsoft.com/en-us/azure/azure-sql/database/security-server-roles
[2]: https://docs.microsoft.com/en-us/sql/relational-databases/databases/system-databases
[3]: /ja/database_monitoring/guide/managed_authentication
{{% /tab %}}

{{% tab "Azure SQL Managed Instance" %}}

読み取り専用ログインを作成してサーバーに接続し、必要な権限を付与します。

#### SQL Server 2014 以降の場合{#for-sql-server-versions-2014}

```SQL
CREATE LOGIN datadog WITH PASSWORD = '<PASSWORD>';
CREATE USER datadog FOR LOGIN datadog;
GRANT CONNECT ANY DATABASE to datadog;
GRANT VIEW SERVER STATE to datadog;
GRANT VIEW ANY DEFINITION to datadog;
-- If not using either of Log Shipping Monitoring (available in Agent v7.50+) or
-- SQL Server Agent Monitoring (available in Agent v7.57+), comment out the next three lines:
USE msdb;
CREATE USER datadog FOR LOGIN datadog;
GRANT SELECT to datadog;
```

**注:** Azure マネージド ID 認証もサポートされています。Azure SQL DB インスタンスでこれを設定する方法については、[ガイド][1] を参照してください。

[1]: /ja/database_monitoring/guide/managed_authentication
{{% /tab %}}

{{% tab "Windows Azure VM 上の SQL Server" %}}

[Windows Azure VM 上の SQL Server][1] については、[セルフホスト型 SQL Server の Database Monitoring の設定][2] に従い、Windows Server ホスト VM に Datadog Agent を直接インストールします。

[1]: https://docs.microsoft.com/en-us/azure/azure-sql/virtual-machines/windows/sql-server-on-azure-vm-iaas-what-is-overview
[2]: /ja/database_monitoring/setup_sql_server/selfhosted/
{{% /tab %}}

{{< /tabs >}}

### パスワードの安全な保存 {#securely-store-your-password}
{{% dbm-secret %}}

## Agent のインストールと設定{#install-and-configure-the-agent}

Azure ではホストへの直接アクセスが許可されていないため、Datadog Agent は SQL Server ホストと通信可能な別のホストにインストールする必要があります。Agent のインストールと実行には、いくつかのオプションがあります。

{{< tabs >}}
{{% tab "Windows ホスト" %}}

SQL Server のテレメトリ収集を開始するには、まず [Datadog Agent をインストール][1] します。

SQL Server エージェントの構成ファイル `C:\ProgramData\Datadog\conf.d\sqlserver.d\conf.yaml` を作成します。利用可能なすべての構成オプションについては、[サンプル構成ファイル][2] を参照してください。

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
    # After adding your project and instance, configure the Datadog Azure integration to pull additional cloud data such as CPU, Memory, etc.
    azure:
      deployment_type: '<DEPLOYMENT_TYPE>'
      fully_qualified_domain_name: '<AZURE_INSTANCE_ENDPOINT>'
```

`deployment_type` および `fully_qualified_domain_name` フィールドの設定に関する詳細については、[SQL Server インテグレーションの仕様][3] を参照してください。

[Windows 認証][4] を使用するには、`connection_string: "Trusted_Connection=yes"` を設定し、`username` および `password` フィールドを省略します。

共通のタグ付けスキームを使用してデータベースのテレメトリを他のテレメトリとリンクさせるには、`service` および `env` タグを使用します。これらのタグが Datadog 全体でどのように使用されるかについては、[Unified Service Tagging][5] を参照してください。

### サポートされているドライバー{#supported-drivers}

#### Microsoft ADO{#microsoft-ado}

推奨される [ADO][6] プロバイダーは [Microsoft OLE DB Driver][7] です。Agent が実行されているホストにドライバーがインストールされていることを確認してください。

```yaml
connector: adodbapi
adoprovider: MSOLEDBSQL19  # Replace with MSOLEDBSQL for versions 18 and lower
```

他の 2 つのプロバイダーである `SQLOLEDB` と `SQLNCLI` は、Microsoft によって非推奨とされており、使用しないでください。

#### ODBC {#odbc}

推奨される ODBC ドライバーは [Microsoft ODBC Driver][8] です。Agent 7.51 以降、Linux 用 Agent には SQL Server 用 ODBC Driver 18 が含まれています。Windows の場合は、Agent が実行されているホストにドライバーがインストールされていることを確認してください。

```yaml
connector: odbc
driver: 'ODBC Driver 18 for SQL Server'
```

Agent の設定がすべて完了したら、[Datadog Agent を再起動][9] します。

### 検証{#validate}

[Agent の status サブコマンドを実行][10] し、**[Checks](チェック)** セクション内で `sqlserver` を探します。Datadog の [[Databases](データベース)][11] ページに移動して開始します。


[1]: https://app.datadoghq.com/account/settings/agent/latest?platform=windows
[2]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[3]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L797-L841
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
SQL Server のテレメトリ収集を開始するには、まず [Datadog Agent をインストール][1] します。

Linux では、Datadog Agent に加えて、[Microsoft ODBC driver][2] などの SQL Server 用 ODBC ドライバーもインストールする必要があります。SQL Server 用 ODBC ドライバーをインストールしたら、`odbc.ini` および `odbcinst.ini` ファイルを `/opt/datadog-agent/embedded/etc` フォルダーにコピーします。

`odbc` コネクタを使用し、`odbcinst.ini` ファイルに示されている適切なドライバーを指定します。

SQL Server Agent の構成ファイル `/etc/datadog-agent/conf.d/sqlserver.d/conf.yaml` を作成します。利用可能なすべての構成オプションについては、[サンプル構成ファイル][3] を参照してください。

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
    # After adding your project and instance, configure the Datadog Azure integration to pull additional cloud data such as CPU, Memory, etc.
    azure:
      deployment_type: '<DEPLOYMENT_TYPE>'
      fully_qualified_domain_name: '<AZURE_ENDPOINT_ADDRESS>'
```

`deployment_type` および `fully_qualified_domain_name` フィールドの設定に関する詳細については、[SQL Server インテグレーションの仕様][4] を参照してください。

`service` および `env` タグを使用して、共通のタグ付けスキームを通じてデータベースのテレメトリを他のテレメトリにリンクします。これらのタグが Datadog 全体でどのように使用されるかについては、[Unified Service Tagging][5] を参照してください。

Agent の設定がすべて完了したら、[Datadog Agent を再起動][6] します。

### 検証{#validate-1}

[Agent の status サブコマンドを実行][7] し、**[Checks](チェック)** セクション内で `sqlserver` を探します。Datadog の [[Databases](データベース)][8] ページに移動して開始します。


[1]: https://app.datadoghq.com/account/settings/agent/latest
[2]: https://docs.microsoft.com/en-us/sql/connect/odbc/linux-mac/installing-the-microsoft-odbc-driver-for-sql-server
[3]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[4]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L797-L841
[5]: /ja/getting_started/tagging/unified_service_tagging
[6]: /ja/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[7]: /ja/agent/configuration/agent-commands/#agent-status-and-information
[8]: https://app.datadoghq.com/databases
{{% /tab %}}
{{% tab "Docker" %}}
Docker コンテナで実行されている Database Monitoring Agent を設定するには、[Autodiscovery Integration Templates][1] を Agent コンテナの Docker ラベルとして設定します。

**注**: Agent が Docker ソケットに対する読み取り権限を持っていないと、ラベルの Autodiscovery は機能しません。

アカウントと環境に合わせて値を置き換えます。利用可能なすべての構成オプションについては、[サンプル構成ファイル][2] を参照してください。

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
    "azure": {
      "deployment_type": "<DEPLOYMENT_TYPE>",
      "fully_qualified_domain_name": "<AZURE_ENDPOINT_ADDRESS>"
    }
  }]' \
  registry.datadoghq.com/agent:${DD_AGENT_VERSION}
```

`deployment_type` および `fully_qualified_domain_name` フィールドの設定に関する詳細については、[SQL Server インテグレーションの仕様][3] を参照してください。

`service` および `env` タグを使用して、共通のタグ付けスキームを通じてデータベースのテレメトリを他のテレメトリにリンクします。これらのタグが Datadog 全体でどのように使用されるかについては、[Unified Service Tagging][4] を参照してください。

### 検証{#validate-2}

[Agent の `status` サブコマンドを実行][5]し、[**Checks**] セクションに `sqlserver` があるか確認します。または、Datadog の [Databases][6](データベース) ページに移動して開始します。


[1]: /ja/agent/faq/template_variables/
[2]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[3]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L797-L841
[4]: /ja/getting_started/tagging/unified_service_tagging
[5]: /ja/agent/configuration/agent-commands/#agent-status-and-information
[6]: https://app.datadoghq.com/databases
{{% /tab %}}
{{% tab "Kubernetes" %}}
Kubernetes クラスターを実行している場合は、[Datadog Cluster Agent][1] を使用して Database Monitoring を有効にします。クラスターチェックがまだ有効になっていない場合は、先に進む前に [こちらの手順][2] に従って有効にします。

### Operator {#operator}

[Kubernetes とインテグレーションに関する Operator の手順][6] を参照しながら、以下の手順に従って SQL Server インテグレーションをセットアップします。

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
              sqlserver.yaml: |-
                cluster_check: true # Make sure to include this flag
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
                  # After adding your project and instance, configure the Datadog Azure integration to pull additional cloud data such as CPU, Memory, etc.
                  azure:
                    deployment_type: '<DEPLOYMENT_TYPE>'
                    fully_qualified_domain_name: '<AZURE_ENDPOINT_ADDRESS>'
    ```

2. 次のコマンドを使用して、Datadog Operator に変更を適用します: 

    ```shell
    kubectl apply -f datadog-agent.yaml
    ```

### Helm {#helm}

以下の手順に従って、Kubernetes クラスターに [Datadog Cluster Agent][1] をインストールします。アカウントと環境に合わせて値を置き換えます。

1. Helm 用の [Datadog Agent インストール手順][3] を完了します。
2. YAML 設定ファイル(Cluster Agent のインストール手順にある `datadog-values.yaml`)を更新し、以下を追加します: 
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
            # After adding your project and instance, configure the Datadog Azure integration to pull additional cloud data such as CPU, Memory, etc.
            azure:
              deployment_type: '<DEPLOYMENT_TYPE>'
              fully_qualified_domain_name: '<AZURE_ENDPOINT_ADDRESS>'

    clusterChecksRunner:
      enabled: true
    ```

3. コマンドラインから、上記の設定ファイルを使用して Agent をデプロイします: 
    ```shell
    helm install datadog-agent -f datadog-values.yaml datadog/datadog
    ```

<div class="alert alert-info">
Windows の場合は追加します <code>--set targetSystem=windows</code> その <code>helm install</code> コマンドに。
</div>

### マウントされたファイルで設定する{#configure-with-mounted-files}

マウントされた設定ファイルを使用してクラスターチェックを設定するには、設定ファイルを Cluster Agent コンテナ内のパス: `/conf.d/sqlserver.yaml`: にマウントします。

```yaml
cluster_check: true  # Make sure to include this flag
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
    # After adding your project and instance, configure the Datadog Azure integration to pull additional cloud data such as CPU, Memory, etc.
    azure:
      deployment_type: '<DEPLOYMENT_TYPE>'
      fully_qualified_domain_name: '<AZURE_ENDPOINT_ADDRESS>'
```

### Kubernetesサービスアノテーションで設定する {#configure-with-kubernetes-service-annotations}

ファイルをマウントする代わりに、インスタンス設定を Kubernetes Service として宣言することもできます。Kubernetes 上で実行されている Agent に対してこのチェックを設定するには、次の構文を使用してサービスを作成します: 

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
          "azure": {
            "deployment_type": "<DEPLOYMENT_TYPE>",
            "fully_qualified_domain_name": "<AZURE_ENDPOINT_ADDRESS>"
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

`deployment_type` および `fully_qualified_domain_name` フィールドの設定に関する詳細は、[SQL Server インテグレーションの仕様][4] を参照してください。

Cluster Agent は、この設定を自動的に登録し、SQL Server チェックの実行を開始します。

`datadog` ユーザーのパスワードがプレーンテキストで公開されるのを防ぐには、Agent の [シークレット管理パッケージ][5] を使用し、`ENC[]` 構文でパスワードを宣言します。


[1]: /ja/agent/cluster_agent
[2]: /ja/agent/cluster_agent/clusterchecks/
[3]: /ja/containers/kubernetes/installation/?tab=helm#installation
[4]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L797-L841
[5]: /ja/agent/configuration/secrets-management
[6]: /ja/containers/kubernetes/integrations/?tab=datadogoperator
{{% /tab %}}
{{< /tabs >}}

## Agent 設定の例 {#example-agent-configurations}
{{% dbm-sqlserver-agent-config-examples %}}

## Azure インテグレーションのインストール {#install-the-azure-integration}

Azure からより包括的なデータベースメトリクスとログを収集するには、[Azure インテグレーション][1] をインストールします。

## その他の参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/azure
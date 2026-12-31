---
description: Google Cloud SQL で管理される SQL Server の Database Monitoring のインストールと構成
further_reading:
- link: /integrations/sqlserver/
  tag: ドキュメント
  text: SQL Serverインテグレーション
- link: /database_monitoring/guide/sql_deadlock/
  tag: ドキュメント
  text: デッドロックモニタリングの構成
- link: /database_monitoring/guide/sql_extended_events/
  tag: ドキュメント
  text: クエリ完了とクエリエラーの収集の構成
- link: /database_monitoring/guide/parameterized_queries/
  tag: ドキュメント
  text: SQL クエリパラメータ値のキャプチャ
- link: /database_monitoring/guide/sql_real_execution_plans/
  tag: ドキュメント
  text: 実際の実行計画の収集
title: Google Cloud SQL で管理される SQL Server の Database Monitoring のセットアップ
---
Database Monitoring は、クエリメトリクス、クエリサンプル、実行計画、データベースの状態、フェイルオーバー、イベントを可視化することで、Microsoft SQL Server データベースの詳細を把握できるようにします。

データベースで Database Monitoring を有効にするには、次の手順を実行します。

1. [Agent にデータベースへのアクセス権を付与する](#grant-the-agent-access)
2. [Agent のインストールと構成](#install-and-configure-the-agent)
3. [Cloud SQL インテグレーションのインストール](#install-the-cloud-sql-integration)

## 始める前に{#before-you-begin}

サポートされている SQL Server のバージョン
: 2014、2016、2017、2019、2022、2025 (Agent 7.79 以降が必要)

{{% dbm-sqlserver-before-you-begin %}}

## Agent にアクセス権を付与する{#grant-the-agent-access}

Datadog Agent が統計とクエリを収集するには、データベースサーバーへの読み取り専用アクセス権が必要です。

[Cloud SQLインスタンスに][1] `datadog` ユーザーを作成します。

エージェントの読み取り専用アクセスを維持するには、デフォルトの `CustomerDbRootRole` から `datadog` ユーザーを削除します。代わりに、Agent に必要な権限のみを明示的に付与します。

```SQL
GRANT VIEW SERVER STATE to datadog as CustomerDbRootRole;
GRANT VIEW ANY DEFINITION to datadog as CustomerDbRootRole;
ALTER SERVER ROLE CustomerDbRootRole DROP member datadog;
```

追加の各アプリケーションデータベースに `datadog` ユーザーを作成します。

```SQL
USE [database_name];
CREATE USER datadog FOR LOGIN datadog;
```

Google Cloud SQL では `CONNECT ANY DATABASE` の付与が許可されていないため、この手順が必要です。Datadog Agent は、データベース固有のファイル I/O 統計を収集するために、各データベースに接続する必要があります。

## Agent のインストールと構成{#install-and-configure-the-agent}

Google Cloud はホストへの直接アクセスを許可していないため、Datadog Agent は SQL Server ホストと通信できる別のホストにインストールする必要があります。Agent のインストールと実行には、いくつかの方法があります。

{{< tabs >}}
{{% tab "Windows ホスト" %}}
SQL Server のテレメトリの収集を開始するには、まず [Datadog Agent をインストール][1]します。

SQL Server Agent の構成ファイル `C:\ProgramData\Datadog\conf.d\sqlserver.d\conf.yaml` を作成します。利用可能なすべての構成オプションについては、[サンプル構成ファイル][2]を参照します。

```yaml
init_config:
instances:
  - dbm: true
    host: '<HOSTNAME>,<PORT>'
    username: datadog
    password: '<PASSWORD>'
    connector: adodbapi
    provider: MSOLEDBSQL
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
    # After adding your project and instance, configure the Datadog Google Cloud (GCP) integration to pull additional cloud data such as CPU, Memory, etc.
    gcp:
      project_id: '<PROJECT_ID>'
      instance_id: '<INSTANCE_ID>'
```

`project_id` フィールドと `instance_id` フィールドの設定について詳しくは、[SQL Server インテグレーション仕様][3]を参照します。

[Windows 認証][4]を使用するには、`connection_string: "Trusted_Connection=yes"` を設定し、`username` と `password` のフィールドを省略します。

`service` と `env` のタグを使用し、共通のタグ付け方式でデータベースのテレメトリを他のテレメトリに関連付けます。Datadog 全体でのこれらのタグの使い方については、[統合サービスタグ付け][5]を参照します。

### パスワードを安全に保存する{#securely-store-your-password}
{{% dbm-secret %}}

### サポートされているドライバー{#supported-drivers}

#### Microsoft ADO{#microsoft-ado}

推奨される[ADO][6]プロバイダーは[Microsoft OLE DB Driver][7]です。Agent を実行するホストにドライバーがインストールされていることを確認します。

```yaml
connector: adodbapi
adoprovider: MSOLEDBSQL19  # Replace with MSOLEDBSQL for versions 18 and lower
```

他の 2 つのプロバイダー `SQLOLEDB` と `SQLNCLI` は Microsoft によって非推奨とされているため、使用しないでください。

#### ODBC {#odbc}

推奨される ODBC ドライバーは [Microsoft ODBC Driver][8] です。Agent 7.51 以降、Linux 用 Agent には SQL Server 用の ODBC Driver 18 が含まれています。Windows では、Agent を実行するホストにドライバーがインストールされていることを確認します。

```yaml
connector: odbc
driver: 'ODBC Driver 18 for SQL Server'
```

Agent の構成がすべて完了したら、[Datadog Agent を再起動][9]します。

### 検証{#validate}

[Agent の status サブコマンドを実行][10]し、**[Checks](チェック)** セクションで `sqlserver` を確認します。Datadog の [[Databases](データベース)][11] ページに移動して開始します。


[1]: https://app.datadoghq.com/account/settings/agent/latest?platform=windows
[2]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[3]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L324-L351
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
SQL Server のテレメトリの収集を開始するには、まず [Datadog Agent をインストール][1]します。

Linux では、Datadog Agent を使用するために、[Microsoft ODBC driver][2] などの SQL Server 用 ODBC ドライバーもインストールする必要があります。SQL Server 用 ODBC ドライバーをインストールしたら、`odbc.ini` と `odbcinst.ini` のファイルを `/opt/datadog-agent/embedded/etc` フォルダーにコピーします。

`odbc` コネクターを使用し、`odbcinst.ini` ファイルに示されている適切なドライバーを指定します。

SQL Server Agent の構成ファイル `/etc/datadog-agent/conf.d/sqlserver.d/conf.yaml` を作成します。利用可能なすべての構成オプションについては、[サンプル構成ファイル][3]を参照します。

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
    # After adding your project and instance, configure the Datadog Google Cloud (GCP) integration to pull additional cloud data such as CPU, Memory, etc.
    gcp:
      project_id: '<PROJECT_ID>'
      instance_id: '<INSTANCE_ID>'
```

`project_id` フィールドと `instance_id` フィールドの設定について詳しくは、[SQL Server インテグレーション仕様][4]を参照します。

`service` と `env` のタグを使用し、共通のタグ付け方式でデータベースのテレメトリを他のテレメトリに関連付けます。Datadog 全体でのこれらのタグの使い方については、[統合サービスタグ付け][5]を参照します。

Agent の構成がすべて完了したら、[Datadog Agent を再起動][6]します。

### 検証{#validate-1}

[Agent の status サブコマンドを実行][7]し、**[Checks]** セクションで `sqlserver` を確認します。Datadog の [[Databases]][8] ページに移動して開始します。


[1]: https://app.datadoghq.com/account/settings/agent/latest
[2]: https://docs.microsoft.com/en-us/sql/connect/odbc/linux-mac/installing-the-microsoft-odbc-driver-for-sql-server
[3]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[4]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L324-L351
[5]: /ja/getting_started/tagging/unified_service_tagging
[6]: /ja/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[7]: /ja/agent/configuration/agent-commands/#agent-status-and-information
[8]: https://app.datadoghq.com/databases
{{% /tab %}}
{{% tab "Docker" %}}
Docker コンテナで実行される Database Monitoring Agent を構成するには、[Autodiscovery Integration Templates][1] を Agent コンテナの Docker ラベルとして設定します。

**注**: ラベルの Autodiscovery を機能させるには、Agent に Docker ソケットの読み取り権限が必要です。

アカウントと環境に合わせて値を置き換えます。利用可能なすべての構成オプションについては、[サンプル構成ファイル][2]を参照します。

```bash
export DD_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
export DD_AGENT_VERSION=<AGENT_VERSION>

docker run -e "DD_API_KEY=${DD_API_KEY}" \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -l com.datadoghq.ad.check_names='["sqlserver"]' \
  -l com.datadoghq.ad.init_configs='[{}]' \
  -l com.datadoghq.ad.instances='[{
    "dbm": true,
    "host": "<HOSTNAME>",
    "port": <SQL_PORT>,
    "connector": "odbc",
    "driver": "ODBC Driver 18 for SQL Server",
    "username": "datadog",
    "password": "<PASSWORD>",
    "tags": [
      "service:<CUSTOM_SERVICE>"
      "env:<CUSTOM_ENV>"
    ],
    "gcp": {
      "project_id": "<PROJECT_ID>",
      "instance_id": "<INSTANCE_ID>"
    }
  }]' \
  registry.datadoghq.com/agent:${DD_AGENT_VERSION}
```

`project_id` フィールドと `instance_id` フィールドの設定について詳しくは、[SQL Server インテグレーション仕様][3]を参照します。

`service` と `env` のタグを使用し、共通のタグ付け方式でデータベースのテレメトリを他のテレメトリに関連付けます。Datadog 全体でのこれらのタグの使い方については、[統合サービスタグ付け][4]を参照します。

### 検証{#validate-2}

[Agent の status サブコマンドを実行][5]し、**[Checks]** セクションで `sqlserver` を確認します。または、Datadog の [[Databases]][6] ページに移動して開始します。

[1]: /ja/agent/faq/template_variables/
[2]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[3]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L324-L351
[4]: /ja/getting_started/tagging/unified_service_tagging
[5]: /ja/agent/configuration/agent-commands/#agent-status-and-information
[6]: https://app.datadoghq.com/databases
{{% /tab %}}
{{% tab "Kubernetes" %}}
Kubernetes クラスターを使用している場合は、Database Monitoring に [Datadog Cluster Agent][1] を使用します。クラスターチェックがまだ有効になっていない場合は、次に進む前に [こちらの手順][2]に従って有効にします。

### Operator {#operator}

[Kubernetes とインテグレーションでの Operator の手順][6]を参考に、以下の手順で SQL Server インテグレーションをセットアップします。

1. `datadog-agent.yaml`ファイルを作成または更新し、以下の設定を記述します。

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
                  # After adding your project and instance, configure the Datadog Google Cloud (GCP) integration to pull additional cloud data such as CPU, Memory, etc.
                  gcp:
                    project_id: '<PROJECT_ID>'
                    instance_id: '<INSTANCE_ID>'
    ```

2. 以下のコマンドを使用して、Datadog Operatorに変更を適用します。

    ```shell
    kubectl apply -f datadog-agent.yaml
    ```

### Helm {#helm}

以下の手順に従って、Kubernetes クラスターに [Datadog Cluster Agent][1] をインストールします。アカウントと環境に合わせて値を置き換えます。

1. Helm 用の [Datadog Agent インストール手順][3]を実行します。
2. YAML 構成ファイル (Cluster Agent のインストール手順にある `datadog-values.yaml`) を更新し、以下を追加します。
    ```yaml
    clusterAgent:
      confd:
        sqlserver.yaml: |-
          cluster_check: true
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
            # After adding your project and instance, configure the Datadog Google Cloud (GCP) integration to pull additional cloud data such as CPU, Memory, etc.
            gcp:
              project_id: '<PROJECT_ID>'
              instance_id: '<INSTANCE_ID>'

    clusterChecksRunner:
      enabled: true
    ```

3. コマンドラインから上記の設定ファイルを使用して Agent をデプロイします: 
    ```shell
    helm install datadog-agent -f datadog-values.yaml datadog/datadog
    ```

<div class="alert alert-info">
Windows の場合は、以下を追記します。 <code>--set targetSystem=windows</code> に <code>helm install</code> コマンド。
</div>

### マウントしたファイルを使用した設定 {#configure-with-mounted-files}

マウントした設定ファイルを使用してクラスターチェックを設定するには、Cluster Agent コンテナ内のパス `/conf.d/sqlserver.yaml` に設定ファイルをマウントします: 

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
    # After adding your project and instance, configure the Datadog Google Cloud (GCP) integration to pull additional cloud data such as CPU, Memory, etc.
    gcp:
      project_id: '<PROJECT_ID>'
      instance_id: '<INSTANCE_ID>'
```

### Kubernetes サービスアノテーションを使用した設定 {#configure-with-kubernetes-service-annotations}

ファイルをマウントする代わりに、インスタンス設定を Kubernetes Service として宣言できます。Kubernetes 上で実行されている Agent に対してこのチェックを設定するには、次の構文でサービスを作成します: 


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
          "gcp": {
            "project_id": "<PROJECT_ID>",
            "instance_id": "<INSTANCE_ID>"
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

`project_id` フィールドと `instance_id` フィールドの設定について詳しくは、[SQL Server インテグレーション仕様][4]を参照してください。

Cluster Agent はこの設定を自動的に登録し、SQL Server チェックの実行を開始します。

`datadog` ユーザーのパスワードがプレーンテキストで公開されるのを防ぐには、Agent の[シークレット管理パッケージ][5]を使用し、`ENC[]` 構文でパスワードを宣言します。

[1]: /ja/agent/cluster_agent
[2]: /ja/agent/cluster_agent/clusterchecks/
[3]: /ja/containers/kubernetes/installation/?tab=helm#installation
[4]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L324-L351
[5]: /ja/agent/configuration/secrets-management
[6]: /ja/containers/kubernetes/integrations/?tab=datadogoperator
{{% /tab %}}
{{< /tabs >}}

## Agent 設定の例 {#example-agent-configurations}
{{% dbm-sqlserver-agent-config-examples %}}

## Google Cloud SQL インテグレーションのインストール {#install-the-google-cloud-sql-integration}

Google Cloud SQL からより包括的なデータベースメトリクスを収集するには、[Google Cloud SQL インテグレーション][2]をインストールします。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://cloud.google.com/sql/docs/sqlserver/create-manage-users#creating
[2]: /ja/integrations/google_cloudsql
---
description: Oracle Autonomous Database 向け Database Monitoring のインストールと構成
further_reading:
- link: /integrations/oracle/
  tag: ドキュメント
  text: 基本的な Oracle インテグレーション
title: Oracle Autonomous Database 向け Database Monitoring のセットアップ
---
{{% dbm-oracle-definition %}}

Agent は読み取り専用ユーザーとしてログインし、データベースから直接テレメトリを収集します。

## 始める前に {#before-you-begin}

{{% dbm-supported-oracle-versions-adb %}}

{{% dbm-supported-oracle-agent-version %}}

パフォーマンスへの影響
: Database Monitoring のデフォルトの Agent 構成は控えめですが、収集間隔やクエリのサンプリングレートなどを必要に応じて調整できます。ほとんどのワークロードでは、Agent が占める割合はデータベースのクエリ実行時間の 1% 未満、CPU の 1% 未満です。<br/><br/>
Database Monitoring は、基本の Agent 上でインテグレーションとして実行されます([ベンチマークを参照][1])。

プロキシ、ロードバランサー、および接続プーラー
: Agent は監視対象のホストに直接接続する必要があります。Agent は、プロキシ、ロードバランサー、または接続プーラーを介してデータベースに接続しないでください。各 Agent は基盤となるホスト名を把握し、フェイルオーバーが発生した場合でも、稼働中は同じホストに接続し続ける必要があります。Datadog Agent が実行中に異なるホストに接続すると、メトリクスの値が不正確になります。

データセキュリティに関する考慮事項
: Agent がデータベースから収集するデータと、その安全性を確保する方法については、[機密情報][2] を参照します。

## セットアップ {#setup}

Oracle データベースで Database Monitoring を有効にするには、次の手順を実行します。

1. [Datadog ユーザーの作成](#create-the-datadog-user)
1. [ユーザーへのデータベースアクセス権の付与](#grant-the-user-access-to-the-database)
1. [Agent のインストール](#install-the-agent)
1. [Agent の構成](#configure-the-agent)
1. [Oracle インテグレーションのインストールまたは確認](#install-or-verify-the-oracle-integration)
1. [セットアップの検証](#validate-the-setup)

### Datadog ユーザーの作成 {#create-the-datadog-user}

{{% dbm-create-oracle-user %}}

### ユーザーへのデータベースアクセス権の付与 {#grant-the-user-access-to-the-database}

```SQL
grant create session to datadog ;
grant select on v$session to datadog ;
grant select on v$database to datadog ;
grant select on v$containers to datadog;
grant select on v$sqlstats to datadog ;
grant select on v$instance to datadog ;
grant select on dba_feature_usage_statistics to datadog ;
grant select on V$SQL_PLAN_STATISTICS_ALL to datadog ;
grant select on V$PROCESS to datadog ;
grant select on V$SESSION to datadog ;
grant select on V$CON_SYSMETRIC to datadog ;
grant select on CDB_TABLESPACE_USAGE_METRICS to datadog ;
grant select on CDB_TABLESPACES to datadog ;
grant select on V$SQLCOMMAND to datadog ;
grant select on V$DATAFILE to datadog ;
grant select on V$SYSMETRIC to datadog ;
grant select on V$SGAINFO to datadog ;
grant select on V$PDBS to datadog ;
grant select on CDB_SERVICES to datadog ;
grant select on V$OSSTAT to datadog ;
grant select on V$PARAMETER to datadog ;
grant select on V$SQLSTATS to datadog ;
grant select on V$CONTAINERS to datadog ;
grant select on V$SQL_PLAN_STATISTICS_ALL to datadog ;
grant select on V$SQL to datadog ;
grant select on V$PGASTAT to datadog ;
grant select on v$asm_diskgroup to datadog ;
grant select on v$rsrcmgrmetric to datadog ;
grant select on v$dataguard_config to datadog ;
grant select on v$dataguard_stats to datadog ;
grant select on v$transaction to datadog;
grant select on v$locked_object to datadog;
grant select on v$lock to datadog ;
grant select on gv$lock to datadog ;
grant select on dba_objects to datadog;
grant select on cdb_data_files to datadog;
grant select on dba_data_files to datadog;
```

### パスワードの安全な保管 {#securely-store-your-password}
{{% dbm-secret %}}

### Agent のインストール {#install-the-agent}

Agent のインストール先を決めるには、[DBM セットアップアーキテクチャ][12] のドキュメントを参照します。Agent に外部の Oracle クライアントは必要ありません。

インストール手順については、[Agent のインストール手順][8] を参照します。

### Agent の構成 {#configure-the-agent}

Oracle Cloud からウォレットの zip ファイルをダウンロードして解凍します。

Oracle Agent の構成ファイル `/etc/datadog-agent/conf.d/oracle.d/conf.yaml` を作成します。利用可能なすべての構成オプションについては、[サンプル構成ファイル][11] を参照します。

**注:** `7.50.1` から `7.53.0` までの Agent リリースでは、構成サブディレクトリは `oracle-dbm.d` です。詳細については、[Agent 7.50.1+ での Oracle インテグレーションの構成][13] を参照します。

`protocol` と `wallet` の構成パラメーターを設定します。

```yaml
init_config:
instances:
  - server: '<HOST_1>:<PORT>'
    service_name: "<SERVICE_NAME>" # The Oracle CDB service name
    username: 'datadog'
    password: 'ENC[datadog_user_database_password]'
    protocol: TCPS
    wallet: <YOUR_WALLET_DIRECTORY>
    dbm: true
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
  - server: '<HOST_2>:<PORT>'
    service_name: "<SERVICE_NAME>" # The Oracle CDB service name
    username: 'datadog'
    password: 'ENC[datadog_user_database_password]'
    protocol: TCPS
    wallet: <YOUR_WALLET_DIRECTORY>
    dbm: true
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
```

Agent の構成がすべて完了したら、[Datadog Agent を再起動][4] します。

### セットアップの検証 {#validate-the-setup}

[Agent の status サブコマンドを実行][5] し、[**Checks**] セクションで `oracle` を探します。Datadog の [DBM Oracle Database Overview][7](DBM Oracle データベースの概要) ダッシュボードと [Databases][6](データベース) ページに移動して開始します。

## カスタムクエリ {#custom-queries}

Database Monitoring は、Oracle データベースのカスタムクエリをサポートしています。利用可能な構成オプションの詳細については、[conf.yaml.example][12] を参照します。

<div class="alert alert-danger">カスタムクエリを実行すると、Oracle から追加料金を請求される場合があります。</div>

[1]: /ja/database_monitoring/agent_integration_overhead/?tab=oracle
[2]: /ja/database_monitoring/data_collected/#sensitive-information
[3]: /ja/getting_started/tagging/unified_service_tagging
[4]: /ja/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[5]: /ja/agent/configuration/agent-commands/#agent-status-and-information
[6]: https://app.datadoghq.com/databases
[7]: https://app.datadoghq.com/dash/integration/30990/dbm-oracle-database-overview
[8]: https://app.datadoghq.com/account/settings/agent/latest
[9]: https://app.datadoghq.com/integrations/oracle
[11]: https://github.com/DataDog/datadog-agent/blob/main/cmd/agent/dist/conf.d/oracle.d/conf.yaml.example
[12]: /ja/database_monitoring/architecture/
[13]: /ja/integrations/guide/oracle-check-upgrade-7.50.1/

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
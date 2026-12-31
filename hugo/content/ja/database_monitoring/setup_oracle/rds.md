---
description: RDS Oracle 向け Database Monitoring のインストールと構成
further_reading:
- link: /integrations/oracle/
  tag: ドキュメント
  text: 基本的な Oracle インテグレーション
title: RDS Oracle 向け Database Monitoring のセットアップ
---
{{% dbm-oracle-definition %}}

Agent は、読み取り専用ユーザーとしてログインし、データベースから直接テレメトリを収集します。

## 始める前に {#before-you-begin}

{{% dbm-supported-oracle-versions-rds %}}

{{% dbm-supported-oracle-agent-version %}}

パフォーマンスへの影響
: Database Monitoring のデフォルトの Agent 設定は保守的ですが、収集間隔やクエリのサンプリングレートなどの設定をニーズに合わせて調整できます。ほとんどのワークロードでは、Agent がデータベースのクエリ実行時間に占める割合は 1% 未満で、CPU 使用率に占める割合も 1% 未満です。<br/><br/>
Database Monitoring は、ベースとなる Agent 上でインテグレーションとして動作します ([ベンチマークを参照][1])。

プロキシ、ロードバランサー、および接続プーラー
: Agent は、監視対象のホストに直接接続する必要があります。Agent は、プロキシ、ロードバランサー、または接続プーラーを介してデータベースに接続しないでください。各 Agent は基盤となるホスト名を把握し、フェイルオーバーが発生した場合でも、稼働期間を通じて単一のホストに接続し続ける必要があります。Datadog Agent が実行中に異なるホストに接続すると、メトリクスの値が不正確になります。

データセキュリティに関する考慮事項
: Agent がデータベースから収集するデータと、その安全性を確保する方法については、[機密情報][6]を参照します。

## セットアップ {#setup}

Oracle データベースで Database Monitoring を有効にするには、次の手順を完了します。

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
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SESSION','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$DATABASE','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$CONTAINERS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SQLSTATS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SQL','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$INSTANCE','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SQL_PLAN_STATISTICS_ALL','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('DBA_FEATURE_USAGE_STATISTICS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$PROCESS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$CON_SYSMETRIC','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('CDB_TABLESPACE_USAGE_METRICS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('CDB_TABLESPACES','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SQLCOMMAND','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$DATAFILE','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SGAINFO','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SYSMETRIC','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$PDBS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('CDB_SERVICES','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$OSSTAT','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$PARAMETER','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SQL','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$PGASTAT','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$ASM_DISKGROUP','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$RSRCMGRMETRIC','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$DATAGUARD_CONFIG','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$DATAGUARD_STATS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$TRANSACTION','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$LOCKED_OBJECT','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$LOCK','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('GV_$LOCK','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('DBA_OBJECTS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('CDB_DATA_FILES','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('DBA_DATA_FILES','DATADOG','SELECT',p_grant_option => false);
```
### パスワードの安全な保管 {#securely-store-your-password}
{{% dbm-secret %}}

### Agent のインストール {#install-the-agent}

Agent のインストール先を決めるには、[DBM セットアップアーキテクチャ][10]のドキュメントを参照します。Agentは、外部のOracleクライアントを必要としません。

インストール手順については、[Agent インストール手順][8]を参照します。

### Agent の構成 {#configure-the-agent}

Oracle Agent の conf ファイル `/etc/datadog-agent/conf.d/oracle.d/conf.yaml` を作成します。利用可能なすべての構成オプションについては、[サンプル conf ファイル][9]を参照します。

**注:**  `7.50.1` から `7.53.0` までの Agent リリースの構成サブディレクトリは `oracle-dbm.d` です。詳細については、[Agent 7.50.1 以降での Oracle インテグレーションの構成][11]を参照します。

```yaml
init_config:
instances:
  - server: '<RDS_INSTANCE_ENDPOINT_1>:<PORT>'
    service_name: "<SERVICE_NAME>" # The Oracle CDB service name
    username: 'datadog'
    password: 'ENC[datadog_user_database_password]'
    dbm: true
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
  - server: '<RDS_INSTANCE_ENDPOINT_2>:<PORT>'
    service_name: "<SERVICE_NAME>" # The Oracle CDB service name
    username: 'datadog'
    password: 'ENC[datadog_user_database_password]'
    dbm: true
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
```

Agent の構成がすべて完了したら、[Datadog Agent を再起動][2]します。

### セットアップの検証 {#validate-the-setup}

[Agent の status サブコマンドを実行][3]し、`oracle` が [**Checks**] セクションに表示されることを確認します。Datadog の [Dashboard][5](ダッシュボード) と [Databases][4](データベース) のページに移動して開始します。

## カスタムクエリ{#custom-queries}

Database Monitoringは、Oracleデータベースのカスタムクエリをサポートしています。利用可能な設定オプションの詳細については、[conf.yaml.example][9]を参照してください。

<div class="alert alert-danger">カスタムクエリを実行すると、Oracleによって追加のコストや料金が請求される場合があります。</div>

[1]: /ja/database_monitoring/agent_integration_overhead/?tab=oracle
[2]: /ja/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[3]: /ja/agent/configuration/agent-commands/#agent-status-and-information
[4]: https://app.datadoghq.com/databases
[5]: https://app.datadoghq.com/dash/integration/30990/dbm-oracle-database-overview
[6]: /ja/database_monitoring/data_collected/#sensitive-information
[7]: https://app.datadoghq.com/integrations/oracle
[8]: https://app.datadoghq.com/account/settings/agent/latest
[9]: https://github.com/DataDog/datadog-agent/blob/main/cmd/agent/dist/conf.d/oracle.d/conf.yaml.example
[10]: /ja/database_monitoring/architecture/
[11]: /ja/integrations/guide/oracle-check-upgrade-7.50.1/

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
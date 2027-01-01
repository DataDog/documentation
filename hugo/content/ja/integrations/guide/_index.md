---
aliases:
- /ja/integrations/guide/servicenow-service-graph-connector-setup/
cascade:
  algolia:
    category: Guide
    rank: 20
    subcategory: Integrations Guides
disable_toc: true
private: true
title: インテグレーションガイド
---
{{< header-list header="一般的なガイド" >}}
    {{< nextlink href="integrations/guide/requests" tag=" documentation" >}}Datadog インテグレーションのリクエスト{{< /nextlink >}}
    {{< nextlink href="/integrations/guide/reference-tables/" tag=" Documentation" >}}参照テーブルを使用したカスタムメタデータの追加{{< /nextlink >}}
    {{< nextlink href="source_code" tag=" Documentation" >}}Datadog ソースコードインテグレーション{{< /nextlink >}}
    {{< nextlink href="integrations/guide/high_availability" tag=" Documentation" >}}Datadog Agent の高可用性 (HA) サポート{{< /nextlink >}}
    {{< nextlink href="integrations/guide/cloud-metric-delay" tag=" cloud" >}}クラウドメトリクスの遅延{{< /nextlink >}}
    {{< nextlink href="integrations/guide/add-event-log-files-to-the-win32-ntlogevent-wmi-class" tag=" Windows" >}}`Win32_NTLogEvent` WMI クラスへのイベントログファイルの追加{{< /nextlink >}}
    {{< nextlink href="integrations/guide/retrieving-wmi-metrics" tag=" Windows" >}}WMI メトリクスの取得{{< /nextlink >}}
    {{< nextlink href="integrations/guide/mongo-custom-query-collection" tag=" MongoDB" >}}MongoDB カスタムメトリクスの収集{{< /nextlink >}}
    {{< nextlink href="integrations/guide/prometheus-metrics" tag=" Prometheus" >}}Prometheus メトリクスから Datadog メトリクスへのマッピング{{< /nextlink >}}
    {{< nextlink href="integrations/guide/prometheus-host-collection" tag=" Prometheus" >}}ホストからの Prometheus および OpenMetrics メトリクスの収集{{< /nextlink >}}
    {{< nextlink href="integrations/guide/freshservice-tickets-using-webhooks" tag=" Webhooks" >}}Webhook を使用した Freshservice チケット{{< /nextlink >}}
    {{< nextlink href="integrations/guide/hadoop-distributed-file-system-hdfs-integration-error" tag=" Hadoop" >}}Hadoop Distributed File System (HDFS) インテグレーションエラー{{< /nextlink >}}
    {{< nextlink href="integrations/guide/hcp-consul" tag=" Consul" >}}Datadog による HCP Consul の監視{{< /nextlink >}}
    {{< nextlink href="integrations/guide/agent-failed-to-retrieve-rmiserver-stub" tag=" kafka" >}}Agent が RMIServer スタブの取得に失敗{{< /nextlink >}}
    {{< nextlink href="integrations/guide/send-tcp-udp-host-metrics-to-the-datadog-api/" tag=" network" >}}TCP/UDP ホストメトリクスを Datadog API に送信{{< /nextlink >}}
    {{< nextlink href="integrations/guide/snmp-commonly-used-compatible-oids/" tag=" snmp" >}}SNMP で一般的に使用される OID と互換性のある OID{{< /nextlink >}}
    {{< nextlink href="integrations/guide/versions-for-openmetrics-based-integrations" tag=" openmetrics" >}}OpenMetrics ベースのインテグレーションのバージョン管理{{< /nextlink >}}
    {{< nextlink href="integrations/guide/cloud-foundry-setup" tag=" pivotal cloud foundry" >}}Pivotal Cloud Foundry の手動セットアップ{{< /nextlink >}}
    {{< nextlink href="integrations/guide/application-monitoring-vmware-tanzu" tag=" VMWare Tanzu" >}}VMware Tanzu 向け Datadog アプリケーションモニタリング{{< /nextlink >}}
    {{< nextlink href="integrations/guide/cluster-monitoring-vmware-tanzu" tag=" VMWare Tanzu" >}}VMware Tanzu 向け Datadog クラスターモニタリング{{< /nextlink >}}
    {{< nextlink href="integrations/guide/fips-integrations" tag=" fips" >}}FIPS 検証済み Agent インテグレーション{{< /nextlink >}}
    {{< nextlink href="integrations/guide/microsoft_teams_troubleshooting" tag=" Microsoft Teams" >}}Microsoft Teams のトラブルシューティング{{< /nextlink >}}
    {{< nextlink href="integrations/guide/microsoft_teams_migrate_legacy_connectors" tag=" Microsoft Teams" >}}Microsoft Teams の Office 365 コネクタからの移行{{< /nextlink >}}
    {{< nextlink href="integrations/guide/slack-actions" tag=" Slack" >}}インシデント、オンコール、モニター、ダッシュボード、ワークフロー、アカウント向けの Slack アクション{{< /nextlink >}}
    {{< nextlink href="integrations/guide/slack-message-storage" tag=" Slack" >}}Slack メッセージストレージ{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="AWS ガイド" >}}
    {{< nextlink href="getting_started/integrations/aws/" tag=" AWS" >}}CloudFormation を使用した AWS インテグレーションの自動セットアップ{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-agent-installation" tag=" AWS" >}}AWS インテグレーションを通じた Datadog インストルメンテーションのインストール{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-agent-installation-technical-reference" tag=" AWS" >}}AWS インテグレーションインストルメンテーションの技術リファレンス{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-terraform-setup" tag=" AWS" >}}Terraform を使用した AWS インテグレーションの自動セットアップ{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-organizations-setup" tag=" AWS" >}}Organizations 向け AWS インテグレーションのマルチアカウントセットアップ{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-manual-setup" tag=" AWS" >}}AWS インテグレーションの手動セットアップ{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-integration-troubleshooting" tag=" AWS" >}}AWS インテグレーションのトラブルシューティング{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-metric-name-filters" tag=" AWS" >}}API を使用した AWS メトリクス名フィルターの設定{{< /nextlink >}}
    {{< nextlink href="integrations/guide/monitor-your-aws-billing-details" tag=" AWS" >}}AWS 請求詳細の監視{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-asg-spot-assessment" tag=" AWS" >}}スポットインスタンス移行に向けた AWS Auto Scaling グループの評価{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-service-quotas" tag=" AWS" >}}AWS サービスクォータの監視{{< /nextlink >}}
    {{< nextlink href="integrations/guide/error-datadog-not-authorized-sts-assume-role" tag=" AWS" >}}エラー: Datadog に sts:AssumeRole を実行する権限がない{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose" tag=" AWS" >}}Amazon Data Firehose を使用した AWS CloudWatch メトリクスストリーム{{< /nextlink >}}
    {{< nextlink href="integrations/guide/amazon_cloudformation" tag=" AWS" >}}Using Amazon CloudFormation{{< /nextlink >}}
    {{< nextlink href="integrations/guide/events-from-sns-emails" tag=" AWS" >}}Amazon SNS メールから Datadog イベントを作成{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-integration-and-cloudwatch-faq" tag=" AWS" >}}AWS インテグレーションと CloudWatch に関する FAQ{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="AWS Marketplace ガイド" >}}
    {{< nextlink href="integrations/guide/aws-marketplace-datadog-trial" tag=" AWS Marketplace" >}}AWS Marketplace Datadog トライアルのセットアップ{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="Azure ガイド" >}}
    {{< nextlink href="integrations/guide/azure-integrations" tag=" Azure" >}}Azure インテグレーション{{< /nextlink >}}
    {{< nextlink href="integrations/guide/azure-advanced-configuration" tag=" Azure" >}}Azure の高度な設定{{< /nextlink >}}
    {{< nextlink href="integrations/guide/azure-native-integration" tag=" Azure" >}}Azure ネイティブインテグレーション{{< /nextlink >}}
    {{< nextlink href="integrations/guide/azure-cloud-adoption-framework" tag=" Azure" >}}Datadog を使用した Azure クラウド導入フレームワーク{{< /nextlink >}}
    {{< nextlink href="integrations/guide/azure-graph-api-permissions" tag=" Azure" >}}Microsoft Graph API Permissions for Monitoring Azure{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="Google Cloud ガイド" >}}
    {{< nextlink href="integrations/guide/gcp-metric-discrepancy" tag=" gcp" >}}Google Cloud メトリクスの不一致{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="Alibaba Cloud ガイド" >}}
    {{< nextlink href="integrations/guide/alibaba-cloud-integration-troubleshooting" tag="Alibaba Cloud" >}}Alibaba Cloud インテグレーションのトラブルシューティング{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="OCI ガイド" >}}
    {{< nextlink href="integrations/guide/oci-integration-troubleshooting" tag=" oci" >}}OCI インテグレーションのトラブルシューティング{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="JMX ガイド" >}}
    {{< nextlink href="integrations/guide/running-jmx-commands-in-windows" tag=" jmx" >}}Windows での JMX コマンドの実行{{< /nextlink >}}
    {{< nextlink href="integrations/guide/collecting-composite-type-jmx-attributes" tag=" jmx" >}}複合型 JMX 属性の収集{{< /nextlink >}}
    {{< nextlink href="integrations/guide/use-bean-regexes-to-filter-your-jmx-metrics-and-supply-additional-tags" tag=" jmx" >}}Bean の正規表現を使用した JMX メトリクスのフィルタリングと追加タグの付与{{< /nextlink >}}
    {{< nextlink href="integrations/guide/jmx_integrations/" tag=" jmx" >}}Jmxfetch を使用するインテグレーション{{< /nextlink >}}
    {{< nextlink href="integrations/guide/jmxfetch-fips/" tag=" jmx" >}}JMXFetch FIPS-140 モード{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="ServiceNow ガイド" >}}
   {{< nextlink href="integrations/guide/servicenow-itom-itsm-setup" >}}ServiceNow ITOM および ITSM のセットアップ{{< /nextlink >}}
   {{< nextlink href="integrations/guide/servicenow-cmdb-enrichment-setup" >}}ServiceNow CMDB エンリッチメントのセットアップ{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="データベースガイド" >}}
    {{< nextlink href="integrations/guide/collect-more-metrics-from-the-sql-server-integration" tag=" SQL Server" >}}SQL Server インテグレーションからより多くのメトリクスを収集{{< /nextlink >}}
    {{< nextlink href="integrations/guide/collect-sql-server-custom-metrics" tag=" SQL Server" >}}SQL Server のカスタムメトリクスの収集{{< /nextlink >}}
    {{< nextlink href="integrations/guide/use-wmi-to-collect-more-sql-server-performance-metrics" tag=" SQL Server" >}}WMI を使用して SQL Server のパフォーマンスメトリクスをさらに収集{{< /nextlink >}}
    {{< nextlink href="integrations/guide/connection-issues-with-the-sql-server-integration" tag=" SQL Server" >}}SQL Server インテグレーションの接続に関する問題{{< /nextlink >}}
    {{< nextlink href="integrations/guide/mysql-custom-queries" tag=" MySQL" >}}MySQL のカスタムクエリ{{< /nextlink >}}
    {{< nextlink href="integrations/guide/oracle-check-upgrade-7.50.1" tag=" Oracle" >}}Agent 7.50.1 以降での Oracle インテグレーションの設定{{< /nextlink >}}
    {{< nextlink href="integrations/guide/deprecated-oracle-integration" tag=" Oracle" >}}Agent 7.50.1 未満のバージョンでの Oracle インテグレーションの設定{{< /nextlink >}}
{{< /header-list >}}
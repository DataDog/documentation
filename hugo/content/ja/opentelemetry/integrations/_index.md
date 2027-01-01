---
further_reading:
- link: /opentelemetry/schema_semantics/metrics_mapping/
  tag: ドキュメント
  text: OpenTelemetry メトリクスのマッピング
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: ブログ
  text: OTel ユーザーが Datadog でデータベースをネイティブに監視する方法
title: インテグレーション
---
このページでは、Datadog がサポートする OpenTelemetry (OTel) インテグレーションについて説明します。これらのインテグレーションにより、Datadog で OpenTelemetry を使用してオブザーバビリティデータを収集および監視できます。

## 概要 {#overview}

OpenTelemetry (OTel) インテグレーションは、OpenTelemetry 標準を使用してさまざまなソースからオブザーバビリティデータ (メトリクス、トレース、ログ) を収集できるようにするコンポーネントです。これらのインテグレーションは、テレメトリデータを受信、処理し、Datadog などのオブザーバビリティバックエンドにエクスポートする OpenTelemetry Collector と連携するように設計されています。

すべての OpenTelemetry インテグレーションの包括的なリストについては、[OpenTelemetry Registry][1] を参照してください。このレジストリは、OpenTelemetry エコシステムにおけるレシーバー、エクスポーター、およびその他のコンポーネントに関する情報を提供します。

Datadog がサポートする OpenTelemetry インテグレーションは、OpenTelemetry Collector レシーバーに基づいて構築されており、そのメトリクスはすぐに使えるダッシュボードに反映されます。Datadog が、インテグレーションページで説明されているように構成されたレシーバーからメトリクスを受信すると、そのインテグレーションのダッシュボードが自動的に読み込まれます。インストールする必要はありません。

## メトリクスの料金 {#metric-pricing}

Datadog は、サポートされている OpenTelemetry レシーバーからのメトリクスを追加料金なしで収集します。これらの無料のメトリクスは以下の通りです。
- 各レシーバーの`metadata.yaml`ファイルで定義されています。
- [Metrics Mappings][14] の表に記載されています。

例えば、[`dockerstatsreceiver`][15] `metadata.yaml` ファイルには、追加料金なしで収集できるメトリクスが記載されています。

<div class="alert alert-danger">OpenTelemetry レシーバーのドキュメントに従ってレシーバーを構成します。レシーバーの構成が正しくないと、メトリクスがカスタムメトリクスとして分類され、追加料金が発生する可能性があります。</div>

## Datadog がサポートする OpenTelemetry インテグレーション {#datadog-supported-opentelemetry-integrations}

Datadog は、以下の OpenTelemetry インテグレーションをサポートしています。必要なインテグレーションが見つかりませんか？[リクエストしてください][21]。

### APM (アプリケーションパフォーマンス監視) {#apm-application-performance-monitoring}

アプリケーションのパフォーマンスを監視および最適化します: 

- [トレースメトリクス][2] - ヒット数、エラー数、所要時間などの APM 統計を生成します
- [ランタイムメトリクス][3] - Java、.NET、Go アプリケーションのランタイムメトリクスを収集します

### コレクター {#collector}

OpenTelemetry Collector の健全性とパフォーマンスを監視します: 

- [コレクター健全性メトリクス][4] - OpenTelemetry Collector のパフォーマンスを追跡します
- [Datadog Extension][17] - Datadog Infrastructure Monitoring で Collector の構成とビルド情報を表示します
- [OpAMP Extension][25] - Datadog Extension の代わりに、Fleet Automation で Collector の構成と健全性を表示します

### コンテナとホスト {#containers-and-hosts}

コンテナ化された環境とホストシステムに関する情報を得ます: 

- [Docker メトリクス][5] - Docker コンテナのパフォーマンスを監視します
- [ホストメトリクス][6] - CPU、ディスク、メモリ使用量などのシステムメトリクスを追跡します
- [Kubernetes メトリクス][18] - Kubernetes インフラストラクチャのメトリクスを収集し、リソースデータを Kubernetes Explorer に送信します
- [Podman メトリクス][16] - Podman コンテナのパフォーマンスを監視します

### Web サーバーおよびプロキシ {#web-servers-and-proxies}

Web サーバーおよびプロキシ技術を監視します: 

- [Apache Web サーバーメトリクス][7] - Apache HTTP Server からメトリクスを収集します
- [NGINX メトリクス][8] - NGINX Web サーバーのパフォーマンスを監視します
- [IIS メトリクス][9] - Internet Information Services (IIS) のメトリクスを追跡します
- [HAProxy メトリクス][10] - HAProxy ロードバランサーのパフォーマンスを監視します

### データベースおよびメッセージング {#databases-and-messaging}

データベースおよびメッセージングシステムを監視します: 

- [MongoDB メトリクス][22] - MongoDB データベースのパフォーマンスを追跡します
- [MySQL メトリクス][11] - MySQL データベースのパフォーマンスを追跡します
- [PostgreSQL メトリクス][19] - PostgreSQL データベースのパフォーマンスを追跡します
- [Redis メトリクス][23] - Redis のパフォーマンスとメモリ使用量を追跡します
- [SQL Server メトリクス][20] - SQL Server データベースのパフォーマンスを追跡します
- [Kafka メトリクス][12] - Apache Kafka メッセージングプラットフォームを監視します
- [RabbitMQ メトリクス][24] - RabbitMQ ブローカーとキューを監視します

### ビッグデータおよび処理 {#big-data-and-processing}

ビッグデータ処理フレームワークを監視します: 

- [Apache Spark メトリクス][13] - Apache Spark のパフォーマンスメトリクスを追跡します

## インテグレーションのリクエストとフィードバック {#request-an-integration-or-share-feedback}

新しいインテグレーションをリクエストする場合や、既存のインテグレーションについてフィードバックを送る場合は、[OpenTelemetry インテグレーションの製品プレビュー用フォーム][21] に入力します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://opentelemetry.io/ecosystem/registry/
[2]: /ja/opentelemetry/integrations/trace_metrics
[3]: /ja/opentelemetry/integrations/runtime_metrics/
[4]: /ja/opentelemetry/integrations/collector_health_metrics/
[5]: /ja/opentelemetry/integrations/docker_metrics/
[6]: /ja/opentelemetry/integrations/host_metrics/
[7]: /ja/opentelemetry/integrations/apache_metrics/
[8]: /ja/opentelemetry/integrations/nginx_metrics/
[9]: /ja/opentelemetry/integrations/iis_metrics/
[10]: /ja/opentelemetry/integrations/haproxy_metrics/
[11]: /ja/opentelemetry/integrations/mysql_metrics/
[12]: /ja/opentelemetry/integrations/kafka_metrics/
[13]: /ja/opentelemetry/integrations/spark_metrics/
[14]: /ja/opentelemetry/mapping/metrics_mapping/#metrics-mappings
[15]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/dockerstatsreceiver/metadata.yaml
[16]: /ja/opentelemetry/integrations/podman_metrics/
[17]: /ja/opentelemetry/integrations/datadog_extension/
[18]: /ja/opentelemetry/integrations/kubernetes_metrics/
[19]: /ja/opentelemetry/integrations/postgres_metrics/
[20]: /ja/opentelemetry/integrations/sqlserver_metrics/
[21]: https://www.datadoghq.com/product-preview/otel-integrations/
[22]: /ja/opentelemetry/integrations/mongodb_metrics/
[23]: /ja/opentelemetry/integrations/redis_metrics/
[24]: /ja/opentelemetry/integrations/rabbitmq_metrics/
[25]: /ja/opentelemetry/integrations/opamp_extension/
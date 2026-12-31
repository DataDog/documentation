---
aliases:
- /ja/database_monitoring/guide/clickhouse/
description: ClickHouse データベースでの Database Monitoring のセットアップ
disable_sidebar: true
further_reading:
- link: /database_monitoring/guide/clickhouse_agent_upgrade
  tag: ドキュメント
  text: 7.84 より前の Agent バージョンからの ClickHouse インテグレーションのアップグレード
- link: https://www.datadoghq.com/blog/database-monitoring-for-clickhouse/
  tag: ブログ
  text: Datadog Database Monitoring で ClickHouse のクエリパフォーマンスを監視する
title: ClickHouse のセットアップ
---
<div class="alert alert-info">
この機能はプレビュー版で、Datadog Agent v7.84 以降が必要です。7.84 より前の Agent バージョンで ClickHouse 用 Database Monitoring を設定する場合は、アップグレード前に <a href="/database_monitoring/guide/clickhouse_agent_upgrade/">ClickHouse インテグレーションのアップグレード</a>を参照して追加の権限を付与します。ClickHouse プレビュー版の Datadog Database Monitoring に参加しているお客様は、プレビュー版期間中に発生した使用量が<strong>請求されません</strong>。追加の有効化は不要です。以下の設定手順に従って開始してください。
</div>

### サポートされている ClickHouse のバージョン {#clickhouse-versions-supported}

|                              | セルフホスト型 | ClickHouse Cloud |
| ---------------------------- | ----------- | ---------------- |
| ClickHouse 23.x              | {{< X >}}   | {{< X >}}        |
| ClickHouse 24.x              | {{< X >}}   | {{< X >}}        |
| ClickHouse 25.x              | {{< X >}}   | {{< X >}}        |
| ClickHouse 26.3              | {{< X >}}   | {{< X >}}        |

### ホスティングタイプ別のセットアップ手順 {#setup-instructions-by-hosting-type}

ClickHouse データベースで Database Monitoring をセットアップする方法については、ホスティングタイプを選択します。

{{< card-grid card_width="300px" >}}
  {{< image-card href="/database_monitoring/setup_clickhouse/selfhosted" src="integrations_logos/clickhouse.png" alt="セルフホスト型" title="セルフホスト型" >}}
  {{< image-card href="/database_monitoring/setup_clickhouse/cloud" src="integrations_logos/clickhouse.png" alt="ClickHouse Cloud" title="ClickHouse Cloud" >}}
{{< /card-grid >}}

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
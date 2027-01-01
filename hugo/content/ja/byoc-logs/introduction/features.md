---
aliases:
- /ja/cloudprem/introduction/features/
description: BYOC for Logs でサポートされている Datadog Log Explorer の機能を確認する
further_reading:
- link: https://www.datadoghq.com/blog/byoc-cross-cluster-queries/
  tag: ブログ
  text: チームや AI (人工知能) エージェント向けのクロスクラスタークエリで、Datadog BYOC 全体のデータを統合する
title: サポートされている機能
---
## 概要 {#overview}

Datadog BYOC (Bring Your Own Cloud) for Logs は、主要な Log Explorer 機能をセルフホスト環境にもたらします。このページでは、利用可能な機能と SaaS (Software as a Service) プラットフォームとの違いを説明し、ログワークフローの計画に役立つ情報を提供します。

## サポートされている機能 {#supported-features}

### 検索と可視化 {#search-and-visualization}

- 任意のログ属性に対する全文検索
- リスト、時系列、トップリスト、テーブル、ツリーマップ、円グラフ、散布図の可視化
- フィールドとパターンへのグループ化 (月次のタイムシフトを除く)
- グループ化と並べ替え (カウントユニークによるグループ化と並べ替えを含む)
- フラットグループクエリ
- ファセットベースのフィルタリングとドリルダウン
- CSV (カンマ区切り値) のダウンロード
- ページネーション
- Notebooks (プレビュー)
- [Notebooks での DDSQL クエリ][2] (プレビュー)

### ダッシュボードとモニター {#dashboards-and-monitors}

- BYOC データを使用したダッシュボード
- BYOC インデックス上のログモニター

### インデックス管理 {#index-management}

- 独立した保持期間とルーティングルールを持つ複数のインデックス

### アクセス制御 {#access-control}

- [Log Restriction Queries][1] による RBAC (ロールベースのアクセス制御)

### 相関付け {#correlation}

- BYOC のログから Datadog SaaS に送信されたメトリクスへの相関付け
- BYOC のログから Datadog SaaS に送信されたトレースへの相関付け
- BYOC のログから Datadog SaaS に送信されたプロセスへの相関付け

### 処理 {#processing}

- Observability Pipelines による設定可能な処理パイプライン
- Observability Pipeline 接続

### AI 機能 {#ai-features}

- Bits Investigation (プレビュー)
- MCP Server (プレビュー)

<div class="alert alert-info">Bits Investigation および MCP Server はプレビュー版です。これらの機能が BYOC データに対して実行するクエリは、パフォーマンスが低下する可能性があります。</div>

## サポートされていない機能 {#unsupported-features}

BYOC は以下の機能をサポートしていません: 

- SIEM (セキュリティ情報イベント管理)
- Watchdog
- フェデレーション検索
- LiveTail
- ログコンテキストビュー

### サポートされていないクエリ機能 {#unsupported-query-capabilities}

- CIDR (クラスレスドメイン間ルーティング) クエリ
- トランザクションごとのグループ化
- 高度なクエリ機能: 
  - 計算フィールド (DDSQL クエリ内のインライン計算フィールドを含む)
  - Grok 抽出 (クエリ時の解析)

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/api/latest/logs-restriction-queries/
[2]: /ja/byoc-logs/guides/query_logs_with_ddsql/
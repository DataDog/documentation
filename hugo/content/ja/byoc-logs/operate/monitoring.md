---
aliases:
- /ja/cloudprem/operate/monitoring/
description: BYOC for Logs デプロイメントの特定のメトリクスの監視方法
title: BYOC for Logs の監視
---
## ダッシュボード {#dashboards}

BYOC (Bring Your Own Cloud) for Logs は、主要な BYOC メトリクスを監視する、すぐに使えるダッシュボードを提供します。

### セットアップ {#setup}

これらのメトリクスは [DogStatsD][1] によってエクスポートされます。以下のいずれかを選択できます。

- DogStatsD をスタンドアロンサービスとして実行する、または
- Datadog Agent を実行する (DogStatsD がデフォルトで含まれています)

これらのメトリクスをエクスポートするには、組織の API (アプリケーションプログラミングインターフェース) キーを使用して、いずれかのオプションを設定します。BYOC クラスターが Datadog に接続されると、OOTB (out-of-the-box) ダッシュボードが自動的に作成され、[ダッシュボード一覧][2] からアクセスできます。

<div class="alert alert-info">ダッシュボードに分布メトリクスを表示するには、<a href="/metrics/distributions/#enabling-advanced-query-functionality">高度なクエリ機能を有効にする</a>必要があります。</div>

### 収集されるデータ {#data-collected}

| メトリクス | 説明 |
|---|---|
| **indexed_events.count**<br/>(カウンター) | インデックス化されたイベントの数 |
| **indexed_events_bytes.count**<br/>(カウンター) | インデックス化されたバイト数 |
| **ingest_requests.count**<br/>(カウンター) | インジェストリクエストの数 |
| **ingest_requests.duration_seconds**<br/>(ヒストグラム) | インジェストリクエストのレイテンシー |
| **object_storage_delete_requests.count**<br/>(カウンター) | オブジェクトストレージに対する削除リクエストの数 |
| **object_storage_get_requests.count**<br/>(カウンター) | オブジェクトストレージに対する取得リクエストの数 |
| **object_storage_get_requests_bytes.count**<br/>(カウンター) | GET リクエストを使用してオブジェクトストレージから読み取られた合計バイト数 |
| **object_storage_put_requests.count**<br/>(カウンター) | オブジェクトストレージに対する PUT リクエスト数 |
| **object_storage_put_requests_bytes.count**<br/>(カウンター) | PUT リクエストを使用してオブジェクトストレージに書き込まれた合計バイト数 |
| **pending_merge_ops.gauge**<br/>(ゲージ) | 保留中のマージ操作数 |
| **search_requests.count**<br/>(カウンター) | 検索リクエスト数 |
| **search_requests.duration_seconds**<br/>(ヒストグラム) | 検索リクエストのレイテンシー |
| **metastore_requests.count**<br/>(カウンター) | メタストアリクエスト数 |
| **metastore_requests.duration_seconds**<br/>(ヒストグラム) | メタストアリクエストのレイテンシー |
| **cpu.usage.gauge**<br/>(ゲージ) | CPU (中央処理装置) 使用率 |
| **uptime.gauge**<br/>(ゲージ) | サービスの稼働時間 (s) |
| **memory.allocated_bytes.gauge**<br/>(ゲージ) | 割り当てられたメモリ (バイト) |
| **disk.bytes_read.counter**<br/>(カウンター) | ディスクから読み取られた合計バイト数 |
| **disk.bytes_written.counter**<br/>(カウンター) | ディスクに書き込まれた合計バイト数 |
| **disk.available_space.gauge**<br/>(ゲージ) | 利用可能なディスク容量 (バイト) |
| **disk.total_space.gauge**<br/>(ゲージ) | ディスクの合計容量 (バイト) |
| **network.bytes_recv.counter**<br/>(カウンター) | ネットワーク経由で受信した合計バイト数 |
| **network.bytes_sent.counter**<br/>(カウンター) | ネットワーク経由で送信した合計バイト数 |

<!-- ## Alerts, autoscaling, upgrades

Coming soon. -->

[1]: https://docs.datadoghq.com/ja/extend/dogstatsd/?tab=hostagent
[2]: https://app.datadoghq.com/dashboard/lists?q=byoc&p=1
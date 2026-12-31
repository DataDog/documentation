---
description: BYOC for Logs を本番環境で確実に実行するための推奨事項
further_reading:
- link: /byoc-logs/operate/sizing/
  tag: ドキュメント
  text: クラスターのサイジング
- link: /byoc-logs/operate/monitoring/
  tag: ドキュメント
  text: BYOC for Logs の監視
- link: /byoc-logs/operate/troubleshooting/
  tag: ドキュメント
  text: トラブルシューティング
title: BYOC for Logs の本番環境におけるベストプラクティス
---
## 概要 {#overview}

このページでは、一般的なデプロイの問題を減らすために、本番環境で BYOC (Bring Your Own Cloud) for Logs を実行する際の運用上のベストプラクティスを概説します。

## 最初からモニタリングを有効化 {#enable-monitoring-from-the-start}

本番環境のトラフィックを送信する前に、BYOC のモニタリングを設定します。モニタリングがないと、インジェストや検索の問題を診断することが困難になります。

1. BYOC と同じクラスターに Datadog Agent (またはスタンドアロンの DogStatsD) をデプロイします。
2. BYOC のメトリクスが [すぐに使えるダッシュボード][1] に表示されることを確認します。
3. 主要なメトリクスが報告されていることを確認します: `indexed_events.count`、`search_requests.count`、`disk.available_space.gauge`。

詳細なセットアップ手順については、[Monitor BYOC for Logs][2] を参照してください。

## Helm の podSize パラメーターの使用 {#use-the-podsize-helm-parameter}

CPU とメモリのリソース制限を手動で設定する代わりに、常に Helm チャートの `indexer.podSize` パラメーターと `searcher.podSize` パラメーターを使用します。

`podSize` パラメーターは、各ティアに合わせて調整されたコンポーネント固有の設定 (キャッシュサイズ、キュー制限、同時検索設定) を自動的に構成します。これらの調整された値を使用せずにリソースを手動で設定すると、パフォーマンスが低下する可能性があります。

```yaml
indexer:
  podSize: xlarge   # 4 vCPUs, 16 GB RAM + tuned settings
searcher:
  podSize: 2xlarge  # 8 vCPUs, 32 GB RAM + tuned settings
```

利用可能なサイズとその構成の全リストについては、[Helm チャートのサイジングティア][3] を参照してください。

## インデクサーの永続ストレージの構成 {#configure-persistent-storage-for-indexers}

インデクサーは、スプリットをオブジェクトストレージにアップロードする前に、先行書き込みログ (WAL) を使用してデータを一時的にバッファリングします。インデクサーポッドが再起動した場合のデータ損失を防ぐために、永続ボリュームを構成します。

**推奨構成**:
- **サイズ**: インデクサーポッドあたり 250 GB 以上
- **ストレージクラス**: ネットワーク接続型ブロックストレージ (例: AWS の `gp3`、GCP の Persistent Disk、Azure の Managed Disks)

**注**: WAL は複製されないため、ローカル SSD は推奨されません。エフェメラルディスクは、ディスク障害が発生した場合にデータ損失を招く可能性があります。組み込みの冗長性を確保するためにネットワーク接続型ストレージを使用し、本番環境へのデプロイでは常に永続ボリュームを有効にします。

Helm の値の例:
Helm の値の例:

```yaml
indexer:
  persistentVolume:
    enabled: true
    storage: 250Gi
    storageClass: gp3
```

## メタストアデータベースの自動バックアップの有効化 {#enable-automated-backups-on-your-metastore-database}

BYOC は、クラウドプロバイダーに応じて、PostgreSQL データベース (Amazon RDS、Cloud SQL、または Azure Database for PostgreSQL) にメタデータを保存します。災害復旧のために、このデータベースの自動バックアップを有効にします。

たとえば AWS では、RDS インスタンスを作成する際に、`--backup-retention-period` に 0 以外の値を設定します。コマンドの例については、[RDS データベースの作成][5] を参照してください。

## インデクサーのディスク容量の監視 {#monitor-disk-capacity-on-indexers}

インデクサーのディスク使用量は、WAL にデータが蓄積する際やマージ操作中に増加します。ディスク容量が不足すると、インデクサーはログの取り込みを停止します。

- 利用可能な容量が合計容量の 20% を下回ったときに通知するアラートを `disk.available_space.gauge` に設定します。
- `pending_merge_ops.gauge`を監視します。保留中のマージのバックログが増加している場合、インデクサーの処理が追いついていない可能性があります。

## クエリパターンに基づくサーチャーのスケーリング {#scale-searchers-based-on-your-query-patterns}

サーチャーのサイジングは、取り込み量よりもクエリパターンに大きく依存します:

- **単語検索** (例: `status:error AND service:web`): リソース要件が低い
- **集計クエリ** (時系列、トップリスト、パーセンタイル): CPU とメモリの要件が高く、特に数日間にわたる時間範囲で顕著です

検索のタイムアウトやダッシュボードの読み込み遅延が発生する場合は、容量を調整します:
1. サーチャーポッドの数を増やします。
2. ポッドあたりのメモリを増やすために、より大きな `searcher.podSize` を使用します (特に集計負荷の高いワークロードの場合)。

## AWS での Lambda 検索オフロードの使用 {#use-lambda-search-offloading-on-aws}

AWS では、BYOC を使用してリーフ検索操作を AWS Lambda にオフロードできます。ピーク時のクエリ負荷に合わせてサーチャーポッドをプロビジョニングする代わりに、Lambda が超過分を自動的に処理します。

これは次のような場合に役立ちます:
- クエリ負荷に大きなピークがある場合 (インシデント発生時や営業時間中など)
- 時折発生する負荷の高い集計クエリのためにサーチャーを過剰にプロビジョニングすることを避けたい場合
- 常設のサーチャー容量を追加せずに、長期間を対象に検索したい場合

Lambda オフロードを有効にすると、通常時のクエリ負荷に合わせた少数のサーチャーポッドを稼働させ、負荷の急増を Lambda で吸収できます。セットアップ手順については、[Lambda Search Offloading][4] を参照してください。

## Helm チャートのバージョンを最新の状態に維持 {#keep-your-helm-chart-version-up-to-date}

BYOC の改善やバグ修正は、Helm チャートの更新を通じて提供されます。

Datadog リポジトリを更新し、既存の値ファイルを使用して最新のチャートバージョンにアップグレードします:

```shell
helm repo update datadog
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  --namespace datadog-byoc-logs \
  --values values.yaml
```

アップグレード前に利用可能なチャートのバージョンを一覧表示するには:

```shell
helm search repo datadog/cloudprem --versions
```

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dashboard/lists?q=byoc&p=1
[2]: /ja/byoc-logs/operate/monitoring/
[3]: /ja/byoc-logs/operate/sizing/#helm-chart-sizing-tiers
[4]: /ja/byoc-logs/configure/lambda/
[5]: /ja/byoc-logs/install/aws_eks/#create-an-rds-database
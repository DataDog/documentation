---
aliases:
- /ja/cloudprem/troubleshooting/
- /ja/cloudprem/operate/troubleshooting/
further_reading:
- link: /byoc-logs/architecture/
  tag: ドキュメント
  text: BYOC for Logs アーキテクチャ
- link: /observability_pipelines/scaling_and_performance/
  tag: ドキュメント
  text: オブザーバビリティパイプラインのスケーリングとパフォーマンス
title: トラブルシューティング
---
## 概要 {#overview}

このページでは、Datadog BYOC (Bring Your Own Cloud) for Logs のデプロイまたは運用時に発生する可能性がある一般的な問題のトラブルシューティング方法を説明します。これには、一般的なエラーメッセージ、診断手順、およびアクセス権限、ストレージ構成、コンポーネントの健全性に関連する問題を解決するためのヒントが含まれています。このガイドを使って問題を診断するか、[Datadog サポート][1]に問い合わせる前に状況を把握します。


## コンポーネントの健全性 {#component-health}

### ポッドが起動しない場合 {#pods-not-starting}

**ポッドイベントを確認します:**

```bash
kubectl describe pod -n datadog-byoc-logs <pod-name>
```

**一般的な問題:**
- リソース不足: `kubectl describe nodes` を使ってノードの容量を確認します
- イメージプルエラー: ネットワーク接続とイメージの可用性を確認します
- シークレットが見つからない: `kubectl get secrets -n datadog-byoc-logs` を使ってシークレットが存在することを確認します

## アクセス権限 {#access-permissions}

最も一般的なエラーは、オブジェクトストレージまたはメタストアへのアクセス権限に起因します。トラブルシューティングには `kubectl` を使用して、BYOC コンポーネントであるインデクサーポッド、メタストアポッド、サーチャーポッドのログを確認します。

## メタストアエラー {#metastore-errors}

### メタストアが PostgreSQL に接続できない {#metastore-cannot-connect-to-postgresql}

**エラー**: `failed to connect to metastore: connection error: pool timed out`

**解決策**: クラスターから PostgreSQL に接続できることを確認します:

```shell
kubectl run psql-client \
  --rm -it \
  --image=bitnami/postgresql:latest \
  --command -- psql "host=<HOST> port=<PORT> dbname=<DATABASE> user=<USERNAME> password=<PASSWORD>"
```

一般的な原因:
- クラスターネットワークから PostgreSQL にアクセスできません
- ファイアウォールルールが接続をブロックしています
- `byoc-logs-metastore-uri` シークレット内のホスト、ポート、または認証情報が正しくありません

**エラー**: `failed to connect to metastore: invalid port number`

**解決策**: メタストア URI 内のパスワードが URL エンコードされていることを確認します。特殊文字はエスケープする必要があります:

```
# Correct format
postgresql://user:abc%2Fdef%2Bghi%3D@host:5432/byoc-logs

# Incorrect format (fails)
postgresql://user:abc/def+ghi=@host:5432/byoc-logs
```

### インデックスが見つからない、またはコンソールに複数のクラスターが表示される {#index-not-found-or-multiple-clusters-in-the-console}

**症状:** インデクサーのログに次の内容が繰り返し表示されます:

```
ERROR quickwit: command failed error=metastore error `index `datadog` not found`
```

クラスターが最終的にクラッシュし、BYOC コンソールには 1 つのはずのクラスターが複数表示されます。

**原因:** メタストア URI が正しく設定されていないため、メタストアはローカルのファイルベースのストアにフォールバックします。メタストアポッドが再起動するたびにファイルが消去され、新しいメタストアが作成されるため、すべてのインデックスメタデータが失われます。ログ内の先行するエラーが設定ミスを示していることがよくあります:

```
ERROR quickwit: command failed error=failed to resolve metastore uri postgresql://user:***redacted***@<host>/<database>
```

**解決策:** メタストア URI が正しく設定されていることを確認します。メタストアポッドにポートフォワードし、実行中の設定を確認します:

```bash
kubectl port-forward -n datadog-byoc-logs <pod-name> 7280:7280
curl -s http://localhost:7280/api/v1/config
```

`metastore_uri` が PostgreSQL インスタンスを指していることを確認します。パスワードに特殊文字が含まれている場合は、URL エンコードされていることを確認します ([メタストアが PostgreSQL に接続できない](#metastore-cannot-connect-to-postgresql)を参照)。

## ストレージエラー {#storage-errors}

AWS/GKE/Azure の認証情報やリージョンを誤って設定した場合、インデクサーのログに kind が `Unauthorized` または `Internal` のエラーメッセージが表示されます:

```
Command failed: Another error occurred. `Metastore error`. Cause: `StorageError(kind=Unauthorized, source=failed to fetch object: s3://my-bucket/datadog-index/some-id.split)`
```

対処: ポッドがバケットにアクセスできるか確認します。

## インジェストの問題 {#ingestion-issues}

### BYOCインデクサーでのインジェストエラー {#ingest-errors-on-byoc-logs-indexers}

**症状:** インデクサーのログにインジェストエラーが表示されるか、OOTB ダッシュボードの `ingest_requests.count` メトリクスで失敗が確認されます。

**一般的な原因:**
- **インデクサーのサイズ不足:** CPU 使用率と `pending_merge_ops.gauge` メトリクスを確認します。マージ操作が滞っている場合は、インデクサーにさらに多くの CPU または追加のポッドが必要です。
- **ディスクフル:** `disk.available_space.gauge` を確認します。書き込み先行ログ (WAL) がいっぱいになると、インデクサーは新しいデータの受け入れを停止します。永続ボリュームのサイズを増やすか、インデクサーポッドを追加します。

BYOC の前段で Observability Pipelines を使用している場合は、Observability Pipelines の[スケーリングとパフォーマンス][2]ページを参照します。

### 時折発生する 429 (Too Many Requests) エラー {#occasional-429-too-many-requests-errors}

429 エラーの発生率が低い場合は、それ自体は問題ではありません。Datadog Agent または Observability Pipelines がペイロードをバッファリングし、自動的にリクエストを再試行します。

429 エラーは通常、クラスターのシャードが一時的に不足していることを意味します。一般的なトリガー:

- 初期デプロイ時や再起動後、クラスターが安定するまでの間
- インジェストスループットが急激に増加したとき
- インデクサーポッドがダウンしたとき
- インジェストがしばらく停止し、シャードがスケールダウンしたとき

懸念すべきなのは、429 エラーが続いてクライアントバッファがあふれることです。429 エラーが続く場合は、クラスターのサイズが不足している可能性があるため、インデクサーポッドを追加するか、`indexer.podSize` を増やします。

**クライアント側のログ損失の監視:** 以下の Datadog Agent メトリクスを監視して、ドロップされたログを検出します:

| メトリクス | 測定内容 |
|--------|------------------|
| `datadog.logs.bytes_missed` | ファイルのローテーション後に末尾まで読み取れなかったログのバイト数 (Agent が前のファイルをまだ読み終えていなかったため)。|
| `datadog.logs_client_http_destination.payloads_dropped` | HTTP エラーが原因でドロップされたログペイロード。Agent はほぼすべてのエラーで再試行するため、値がゼロでない場合は実際に問題が発生していることを示します。|

いずれかのメトリクスが上昇している場合は、Datadog サポートにお問い合わせください。

## 検索パフォーマンス {#search-performance}

### クエリのタイムアウト {#queries-timing-out}

**症状:** Log Explorer での検索クエリがエラーを返すか、想定以上に時間がかかります。ダッシュボードウィジェットに [No Data](データなし) と表示されるか、読み込みスピナーが表示されます。

**一般的な原因:**
- **サーチャーポッドの不足:** サーチャーの CPU 使用率を確認します。ポッドの CPU 使用率が高い場合は、レプリカを追加するか、`searcher.podSize` を増やします。
- **全イベント検索を伴うワイルドカードクエリ:** `*:*abcd*`) のようなクエリは、単一のフィールドを対象とするプレフィックスクエリやタームクエリよりも大幅に負荷が高くなります。より具体的なフィールドやクエリタームの使用を検討します。
- **集計を伴う広い時間範囲:** 複数日にわたる集計クエリ (時系列、トップリスト、パーセンタイル) は、大量のデータをスキャンします。時間範囲を絞り込むか、サーチャーのリソースを追加します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/help/
[2]: /ja/observability_pipelines/scaling_and_performance/
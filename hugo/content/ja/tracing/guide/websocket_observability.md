---
description: Datadog APM を使用して、アプリケーション内の WebSocket 接続、メッセージ、およびライフサイクルイベントをトレースします。
further_reading:
- link: /tracing/
  tag: ドキュメント
  text: Datadog APM トレーシングについて学ぶ
- link: /tracing/glossary/
  tag: ドキュメント
  text: APM の用語と概要
title: WebSocket のオブザーバビリティ
---
## 概要 {#overview}

WebSocket のオブザーバビリティは、アプリケーション内の WebSocket 接続に対する包括的なトレーシングを提供します。この機能は、HTTP ハンドシェイク、送受信メッセージ、および接続終了イベントをキャプチャし、トレース内で WebSocket セッションのライフサイクル全体を監視できるようにします。

## 要件 {#requirements}

### トレーサーのバージョン {#tracer-versions}

以下のトレーサーバージョンは、WebSocket のオブザーバビリティを標準でサポートしています。

| トレーサー   | バージョン    |
|----------|------------|
| Node.js  | `>=5.82.0` |
| Python   | `>=4.3.0`  |
| Java     | `>=1.59.0` |
| PHP      | `>=1.8.0`  |

### 互換性のあるライブラリ {#compatible-libraries}

以下のライブラリバージョンがサポートされています。

| 言語 | ライブラリ                       | バージョン   |
|----------|-------------------------------|-----------|
| Node.js  | `ws`                          | `>=8.0.0` |
| Python   | ASGI                          | `>=2.0`   |
| Java     | `javax.websocket`             | `>=1.0`   |
| Java     | `jakarta.websocket`           | `>=2.0`   |
| Java     | `org.eclipse.jetty.websocket` | `12.0.x`  |
| PHP      | `ratchet/pawl`                | `>=0.4`   |
| PHP      | `cboden/ratchet`              | `>=0.4`   |

## 仕組み {#how-it-works}

WebSocket のオブザーバビリティは、WebSocket セッションのライフサイクル全体をトレースします。

1. **HTTP ハンドシェイク**: WebSocket 接続を確立する最初の HTTP アップグレードリクエスト
2. **受信メッセージ**: アプリケーションが受信したメッセージ
3. **送信メッセージ**: アプリケーションから送信されたメッセージ
4. **接続クローズ**: WebSocket 接続が終了したとき

受信した WebSocket メッセージごとに、個別のトレースが作成されます。受信、送信、およびクローズのスパンは、スパンリンクを使用して元の HTTP ハンドシェイクスパンにリンクされます。このアプローチにより、ハンドシェイクとそれに続くすべてのメッセージ間の関係を維持しながら、トレースを管理しやすくします。

### トレース構造 {#trace-structure}

**HTTP ハンドシェイク**
- 通常の HTTP サーバーまたはクライアントスパン
- 接続がアップグレードされたときに終了します(接続が閉じられたときではありません)
- `http.upgraded: websocket`でタグ付けされます

**メッセージスパン**
- 各受信メッセージは、ハンドシェイクスパンへのリンクを持つ新しいトレースルートを作成します
- 各送信メッセージは、ハンドシェイクスパンへのリンクを持つ現在のトレースコンテキスト内にスパンを作成します
- スパンリンクは、`dd.kind` 属性を使用して関係を示します: 
  - `executed_by`: 受信メッセージ用
  - `resuming`: 送信メッセージ用

**接続終了スパン**
- ピアによって開始された接続の終了: 新しいトレースルートを作成します(受信メッセージと同様)
- ローカルで開始された接続の終了: 現在のトレースにスパンを作成します(送信メッセージと同様)

## 構成 {#configuration}

### サンプリング動作の制御 {#control-sampling-behavior}

受信 WebSocket メッセージのトレースは、デフォルトで HTTP ハンドシェイクのトレースからサンプリングの決定を継承します。これにより、WebSocket セッション全体をキャプチャし、不完全なトレースを防ぐことができます。

このサンプリング決定は、すべての送信 WebSocket メッセージに適用できるわけではありません。例えば、アプリケーションが Kafka キューでメッセージをリッスンし、メッセージを受信した後に WebSocket メッセージを送信する場合があります。Kafka キューからのメッセージ受信がサンプリングされない場合、関連する WebSocket 送信もサンプリングされません。

```sh
# Inherit sampling from handshake (default)
DD_TRACE_WEBSOCKET_MESSAGES_INHERIT_SAMPLING=true

# Sample messages independently
DD_TRACE_WEBSOCKET_MESSAGES_INHERIT_SAMPLING=false
```

これを `false` に設定すると、サンプリングレートが低くてもメッセージをサンプリングしたい、通信量の少ない WebSocket アプリケーションで役立ちます。

### 個別のトレースと単一のトレース {#separate-traces-vs-single-trace}

デフォルトでは、WebSocket メッセージはハンドシェイクにリンクされた個別のトレースを作成します。短期間の WebSocket 接続の場合、すべてのメッセージを単一のトレースに保持できます: 

```sh
# Create separate traces for each message (default)
DD_TRACE_WEBSOCKET_MESSAGES_SEPARATE_TRACES=true

# Keep all messages in the handshake trace
DD_TRACE_WEBSOCKET_MESSAGES_SEPARATE_TRACES=false
```

接続して少数のメッセージを交換し、すぐに接続を閉じるアプリケーションには `false` を使用します。

### セッション ID のタグ付け {#tag-session-ids}

WebSocket ライブラリがセッション ID を提供している場合は、それをスパンタグに含めることができます: 

```sh
DD_TRACE_WEBSOCKET_TAG_SESSION_ID=true
```

<div class="alert alert-info">すべての WebSocket ライブラリに、組み込みのセッション ID の概念があるわけではありません。お使いのライブラリがセッション ID を提供していない場合、この設定は効果がありません。トレーサーはセッション ID を生成しません。</div>

### WebSocket のオブザーバビリティの無効化 {#disable-websocket-observability}

WebSocket のトレースを無効にするには、環境変数を `false` に設定します: 

```sh
DD_TRACE_WEBSOCKET_MESSAGES_ENABLED=false
```

## スパンタグとメトリクス {#span-tags-and-metrics}

### HTTP ハンドシェイクスパン {#http-handshake-span}

| タグ名 | 値 | タイプ |
|----------|-------|------|
| `http.upgraded` | `websocket` | meta |
| `websocket.session.id` | セッション識別子(利用可能でタグ付けが有効な場合) | meta |

### 受信メッセージスパン {#incoming-message-spans}

**セマンティック規約**
- **サービス**: HTTP ハンドシェイクスパンと同じ
- **操作**: `websocket.receive`
- **リソース**: `websocket` の後に、HTTP メソッドを含まないハンドシェイクのリソース名が続きます(例: `websocket /ws`)
- **スパンの種類**: `consumer`
- **スパンタイプ**: `websocket`

**タグ**

| タグ名 | 値 | タイプ |
|----------|-------|------|
| `websocket.message.type` | `text` または `binary` | meta |
| `websocket.session.id` | セッション識別子(利用可能でタグ付けが有効な場合) | meta |
| `websocket.message.length` | バイト単位のメッセージサイズ | metrics |
| `websocket.message.frames` | メッセージ内のフレーム数 | metrics |
| `websocket.message.receive_time` | すべてのフレームを受信するまでの合計時間(ns 単位) | metrics |
| `websocket.duration.style` | `handler` または `blocking`(以下の「継続時間のスタイル」を参照) | meta |
| `_dd.dm.inherited` | `1`(継承されたサンプリング決定を示します) | metrics |
| `_dd.dm.service` | サンプリングを決定したスパンのサービス名 | meta |
| `_dd.dm.resource` | サンプリングを決定したスパンのリソース名 | meta |

**継続時間のスタイル**
- **handler**: スパンは、メッセージを処理するハンドラー関数の実行時間を測定します
- **blocking**: スパンは、ブロッキング読み取りが完了してから次の読み取りが開始されるまでを測定します(非同期イテレーターまたはブロッキングループの場合。Python でのみ使用されます)

### 送信メッセージスパン {#outgoing-message-spans}

**セマンティック規約**
- **サービス**: 親スパンから継承するか、デフォルトのサービス名を使用します
- **操作**: `websocket.send`
- **リソース**: `websocket` の後に、HTTP メソッドを含まないハンドシェイクのリソース名が続きます(例: `websocket /ws`)
- **スパンの種類**: `producer`
- **スパンタイプ**: `websocket`

**タグ**

| タグ名 | 値 | タイプ |
|----------|-------|------|
| `websocket.message.type` | `text` または `binary` | meta |
| `websocket.session.id` | セッション識別子 (利用可能でタグ付けが有効な場合) | meta |
| `websocket.message.length` | バイト単位のメッセージサイズ | metrics |
| `websocket.message.frames` | メッセージ内のフレーム数 | metrics |
| `websocket.message.send_time` | 全フレームの送信にかかった合計時間 (ns 単位) | metrics |

### 接続クローズスパン {#connection-close-spans}

**セマンティック規約**
- **サービス**: HTTP ハンドシェイクスパンと同じ
- **操作**: `websocket.close`
- **リソース**: `websocket` の後に、HTTP メソッドを含まないハンドシェイクのリソース名が続きます (例: `websocket /ws`)
- **スパンの種類**: `consumer` (ピアによって閉じられた場合) または `producer` (ローカルで閉じられた場合)
- **スパンタイプ**: `websocket`

**タグ**

| タグ名 | 値 | タイプ |
|----------|-------|------|
| `websocket.session.id` | セッション識別子 (利用可能でタグ付けが有効な場合) | meta |
| `websocket.close.code` | WebSocket クローズステータスコード | meta |
| `websocket.close.reason` | クローズ理由の文字列 (提供されている場合) | meta |
| `_dd.dm.inherited` | `1` (ピアによって閉じられた場合のみ) | metrics |
| `_dd.dm.service` | 決定者スパンのサービス名 (ピアによって閉じられた場合のみ) | meta |
| `_dd.dm.resource` | 決定者スパンのリソース名 (ピアによって閉じられた場合のみ) | meta |

## 分散トレーシング {#distributed-tracing}

分散トレーシングをサポートするために、Datadog のようなツールはメッセージにメタデータを挿入します。HTTP や Kafka などのプロトコルでは、ヘッダーにメタデータを追加します。初期の WebSocket ハンドシェイクはヘッダーをサポートしていますが、個々のメッセージの送受信操作ではサポートしていません。一部のライブラリは任意のデータの追加をサポートしていますが (例えば、メッセージが JSON オブジェクトであることが保証されている場合)、すべてのライブラリでサポートされているわけではありません。このため、Datadog は WebSocket メッセージへの分散トレーシングメタデータの追加をサポートしていません。

ただし、ハンドシェイク中にトレース情報が判明しており、各メッセージをカウントできるため、接続識別子とメッセージカウンターを組み合わせることで、トレース識別子を推論できます。

分散トレーシングは、アップストリームの操作とダウンストリームの操作を関連付けます。ただし、バゲージ伝播のような他の機能はサポートされていません。

## スパンポインター {#span-pointers}

スパンポインターは、以下の属性を持つスパンリンクを使用して、関連する WebSocket メッセージを関連付けます。

| 属性 | 値 |
|-----------|-------|
| `link.name` | `span-pointer-down` (送信) または `span-pointer-up` (受信) |
| `dd.kind` | `span-pointer` |
| `ptr.kind` | `websocket` |
| `ptr.dir` | `d` (送信) または `u` (受信) |
| `ptr.hash` | トレース ID、スパン ID、メッセージカウンターを組み合わせたハッシュ |

メッセージカウンターは送信メッセージと受信メッセージで個別にインクリメントされるため、分散 WebSocket 通信における関連メッセージ間の正確な相関関係を把握できます。

Datadog のトレースビューでは、スパンリンクをクリックして、個々のスパンとハンドシェイクの間を移動できます。

## トレース統計 {#trace-statistics}

WebSocket スパンは、操作名が異なるため、HTTP スパンとは別のトレース統計を生成します:

- `websocket.receive`
- `websocket.send`
- `websocket.close`

この分離により、WebSocket トラフィックが既存の HTTP メトリクスやダッシュボードに影響を与えることを防ぎます。Datadog Agent は、これらのスパンの `consumer` と `producer` のスパンの種類に基づいて、統計を自動的に計算します。

## ベストプラクティス {#best-practices}

- **短期間の接続**: 少数のメッセージのみを交換する WebSocket 接続には `DD_TRACE_WEBSOCKET_MESSAGES_SEPARATE_TRACES=false` を使用します
- **長期間の接続**: トレースが大きくなりすぎるのを防ぐため、デフォルトの `DD_TRACE_WEBSOCKET_MESSAGES_SEPARATE_TRACES=true` を維持します
- **大量のトラフィックを扱うアプリケーション**: 可視性を維持しつつトレース量を制御するために、サンプリング設定を検討します
- **セッション追跡**: ライブラリがセッション ID を提供する場合は、デバッグを容易にするために `DD_TRACE_WEBSOCKET_TAG_SESSION_ID=true` を有効にします

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
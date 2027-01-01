---
aliases:
- /ja/cloudprem/introduction/network/
further_reading:
- link: /byoc-logs/configure/ingress/
  tag: ドキュメント
  text: BYOC for Logs の Ingress 設定
title: ネットワーク
---
このドキュメントでは、ログ用 BYOC (Bring Your Own Cloud) と Datadog がどのように通信するかを概説します。

## リバース接続 (デフォルト) {#reverse-connection-default}

[Operator 管理の BYOC デプロイメント][2]では、この接続方法を使用します。Datadog からのクエリやインデックス管理のためにパブリック Ingress を必要としません。

デフォルトでは、BYOC **searcher** ポッドは、お客様の API キーを使用して Datadog へのアウトバウンド WebSocket 接続を開始します。各 searcher ポッドは、`wss://<DD_SITE>/api/unstable/cloudprem-connection-gateway/connect` への独自の接続を維持します。

Datadog がこの設定を推奨する理由: 
- **ネットワークでインバウンドポートを開放する必要はありません**。
- **DNS レコードやパブリック Ingress は不要です。**
- お客様のインフラストラクチャから接続が開始されるため、ファイアウォールやセキュリティポリシーの設定が簡素化されます。

### リバース接続を介して流れるデータ {#what-flows-through-the-reverse-connection}

| データ | 方向 | 説明 |
|------|-----------|-------------|
| 検索クエリ | Datadog → BYOC | Log Explorer、ダッシュボード、モニターからのクエリ |
| クエリ結果 | BYOC → Datadog | 表示用に返される一致するログエントリ |
| インデックス管理 | Datadog → BYOC | インデックスの作成、更新、削除 |

### ネットワーク要件 {#network-requirements}

Searcher ポッドには、Datadog サイトへの **アウトバウンド HTTPS (ポート 443)** アクセスが必要です (例: `app.datadoghq.com`)。インバウンド接続は不要です。

環境で HTTP プロキシを使用している場合、BYOC は `HTTPS_PROXY`、`ALL_PROXY`、`NO_PROXY` の環境変数を使用した標準的なプロキシ構成をサポートしています。

### Datadogに接続するポッド {#which-pods-connect-to-datadog}

**searcher** ポッドのみがリバース接続を確立します。インデクサー、コントロールプレーン、メタストア、および janitor は、Datadog への接続を開始しません。

<div class="alert alert-warning">リバース接続を使用する場合は、少なくとも 1 つの searcher ポッドを稼働させておいてください。すべての searcher ポッドが利用できないか、スケールダウンされた場合 <code>0</code>、searcher ポッドが起動して再接続するまで、Datadog はリバース接続を介してクエリやインデックス管理リクエストをルーティングできません。</div>

## パブリックイングレス (任意) {#public-ingress-optional}

BYOC を設定してパブリックイングレスをデプロイし、Datadog が反対方向から接続を確立できるようにすることも可能です。

パブリックイングレスにより、Datadog はパブリックインターネット経由で BYOC クラスターを管理し、クエリを実行できるようになります。これにより、mTLS 認証を使用して BYOC gRPC API に安全にアクセスできます。BYOC イングレスの詳細については、[構成ページ][1]をご覧ください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/byoc-logs/configure/ingress/
[2]: /ja/byoc-logs/install/datadog_operator/
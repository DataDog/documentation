---
aliases:
- /ja/cloudprem/architecture/
- /ja/cloudprem/introduction/architecture/
description: Observability Pipelines と BYOC Logs エンジンが、環境内でログをどのように収集、保存、維持、クエリするかを理解します。
further_reading:
- link: /observability_pipelines/
  tag: ドキュメント
  text: Observability Pipelines
- link: /byoc-logs/install/
  tag: ドキュメント
  text: BYOC Logs のインストールの前提条件
- link: /byoc-logs/introduction/network/
  tag: ドキュメント
  text: BYOC Logs と Datadog の接続
title: アーキテクチャ
---
## 概要 {#overview}

{{< img src="/cloudprem/overview_architecture_v2.png" alt="ログソースが Observability Pipelines を通じて BYOC Logs エンジンにデータを送信する様子を示す BYOC Logs アーキテクチャ。このエンジンには、インデクサー、コンパクター、サーチャー、コントロールプレーン、メタストア、ジャニターが含まれており、オブジェクトストレージと PostgreSQL を使用します。サーチャーは Datadog UI に接続します。" style="width:100%;" >}}

BYOC (Bring Your Own Cloud) Logs は、主に 2 つのブロックで構成されています。

- [**Observability Pipelines**][1] は、ログを収集、処理、ルーティングします。
- **BYOC Logs エンジン**は、ログのインデックス作成、保存、クエリを行います。Datadog は、このエンジンを `datadog/cloudprem` Docker イメージとして配布しています。

Observability Pipelines Worker と BYOC Logs エンジンは、お客様の環境でログデータを処理します。Datadog はパイプライン設定 UI と [Log Explorer](ログエクスプローラー) をホストし、クエリをエンジンにルーティングします。

BYOC Logs エンジンは、コンピューティングとオブジェクトストレージを分離します。ワークロードの需要に応じてインジェスト、コンパクション、検索を個別にスケーリングしながら、ログデータをオブジェクトストレージに保持できます。

## アーキテクチャコンポーネント {#architecture-components}

### Observability Pipelines {#observability-pipelines}

Observability Pipelines は、BYOC Logs の取り込みブロックです。Observability Pipelines Worker は、Datadog Agent やその他のソースからログを受信し、パイプラインで定義された処理ルールを適用して、処理済みのログを BYOC Logs エンジンにルーティングします。Datadog でパイプラインを設定し、Worker はお客様の環境で実行されます。

### BYOC Logs エンジン {#byoc-logs-engine}

BYOC Logs エンジンは、お客様の環境で実行されます。Kubernetes デプロイメントでは、`datadog/cloudprem` イメージが異なる役割で実行されます。

**インデクサー**
: Observability Pipelines から処理済みログを受信し、*スプリット*と呼ばれるインデックスファイルを作成して、そのスプリットをオブジェクトストレージに書き込みます。

**コンパクター**
: オブジェクトストレージからスプリットを読み取り、それらをマージして、マージされたスプリットを書き戻します。コンパクターは専用ノードで実行され、マージ作業をインデックス作成から分離します。

**サーチャー**
: Datadogからのクエリを実行し、メタストアを通じてインデックスメタデータを読み取り、オブジェクトストレージから一致するデータを取得します。

**メタストア**
: オブジェクトストレージ内のスプリットの場所を含む、インデックスメタデータへのアクセスを提供します。メタストアは、このメタデータを PostgreSQL に永続化します。

**コントロールプレーン**
: インデクサー上で*インデックス作成パイプライン*と呼ばれるインデックス作成ジョブをスケジュールします。

**Janitor**
: 保持ポリシーの適用、期限切れスプリットのガベージコレクション、削除クエリジョブの実行といったメンテナンス作業を行います。

### データストア{#data-stores}

エンジンは、お客様の環境にある2つのデータストアを使用します。

- **オブジェクトストレージ**は、インデックス化されたログデータをスプリットとして保存します。サポートされているサービスには、Amazon S3、Azure Blob Storage、Google Cloud Storage、および S3 互換ストレージが含まれます。
- **PostgreSQL**は、メタストアで使用されるインデックスメタデータを保存します。

## データフロー{#data-flow}

### 取り込みとコンパクションの経路 {#ingestion-and-compaction-path}

ログはインジェスト中、お客様の環境内に留まります。

1. アプリケーションやその他のソースは、**Observability Pipelines Worker**にログを送信します。
2. Worker はログを処理し、BYOC Logs エンジンにルーティングします。
3. **インデクサー**はオブジェクトストレージ内にスプリットを作成し、メタストアを通じてそのメタデータを登録します。
4. **コンパクター**は専用ノード上で非同期にスプリットをマージし、マージされたスプリットをオブジェクトストレージに書き戻します。

**インジェスト中、ログデータがお客様の環境外に出ることはありません。**ログは、お客様自身のオブジェクトストレージにのみ保存されます。

### クエリパス{#query-path}

[Log Explorer] で BYOC Logs データを検索すると、クエリは Datadog と BYOC Logs エンジン間の安全な接続を経由します: 

1. Datadog UI は検索クエリを Datadog のバックエンドに送信します。
2. Datadog はリバース接続またはイングレスを通じて、クエリをエンジンに転送します。
3. **サーチャー**は PostgreSQL のメタデータを使用して、オブジェクトストレージから一致するデータを取得します。
4. エンジンは、表示のために一致した結果のみを Datadog に返します。

**クエリ結果のみが、お客様の環境と Datadog の間を移動します。**完全なデータセットはお客様のオブジェクトストレージ内に留まり、Datadog に転送されることはありません。

## Datadog UI への接続 {#connection-to-datadog-ui}

Datadog UI を BYOC Logs エンジンに接続するには、以下のいずれかの方法を使用します。[Datadog Operator][4] によって管理されるデプロイメントは、リバース接続のみをサポートしています: 

- **[リバース接続][2]**: エンジンから Datadog への安全な接続を開始させます。
- **[Datadog からの外部リクエスト][3]**: Datadog に DNS (Domain Name System) エンドポイントを提供し、リクエストを受け入れるようにパブリックイングレスを設定します。

## 詳細はこちら {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/observability_pipelines/
[2]: /ja/byoc-logs/introduction/network/
[3]: /ja/byoc-logs/configure/ingress/
[4]: /ja/byoc-logs/install/datadog_operator/
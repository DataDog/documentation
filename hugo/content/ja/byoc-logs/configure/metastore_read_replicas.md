---
description: BYOC for Logs の検索をスケールさせるために、データベースのリードレプリカを基盤とする読み取り専用メタストアを構成する方法を学びます。
further_reading:
- link: /byoc-logs/configure/
  tag: ドキュメント
  text: BYOC for Logs の構成
- link: /byoc-logs/operate/sizing/
  tag: ドキュメント
  text: クラスターのサイズ設定
- link: /byoc-logs/operate/best_practices/
  tag: ドキュメント
  text: ベストプラクティス
title: メタストアのリードレプリカ
---
## 概要 {#overview}

デフォルトでは、BYOC (Bring Your Own Cloud) for Logs クラスター内のインデクサーとサーチャーはすべて、同じメタストアデータベースからインデックスメタデータを読み取ります。データベースのリードレプリカを基盤とする読み取り専用メタストアをデプロイすることで、サーチャーが代わりにレプリカに対してクエリを実行するようにできます。これにより、インデックス作成とは独立して検索リクエストをスケールさせ、検索パスをインデックス作成パスから分離できます。

## 前提条件: リードレプリカデータベース {#prerequisite-a-read-replica-database}

メタストアの PostgreSQL データベースのリードレプリカインスタンスを 1 つ以上準備します。

<div class="alert alert-info">Amazon Aurora を使用している場合は、個々のリードレプリカエンドポイントの代わりにリーダーエンドポイントを使用します。リーダーエンドポイントは、利用可能なレプリカ間で負荷分散を行い、より優れた可用性を提供します。</div>

## リードレプリカ用 Kubernetes シークレットの作成 {#create-a-kubernetes-secret-for-the-read-replica}

読み取り専用メタストアには、`QW_METASTORE_READ_REPLICA_URI` という名前の環境変数が必要です。これを、プライマリメタストアの `QW_METASTORE_URI` と同様に、リードレプリカインスタンスの接続 URI に設定します。この URI を、BYOC 名前空間の Kubernetes シークレットに保存します: 

```shell
kubectl create secret generic byoclogs-metastore-read-replica-uri \
-n <NAMESPACE_NAME> \
--from-literal QW_METASTORE_READ_REPLICA_URI="postgres://<USERNAME>:<PASSWORD>@<READ_REPLICA_ENDPOINT>:<PORT>/<DATABASE>"
```

## 読み取り専用メタストアのデプロイ {#deploy-the-read-only-metastore}

読み取り専用メタストアをデプロイするには、`datadog-values.yaml` ファイルに `metastore_ro` セクションを追加します。最低限、`metastore_ro.enabled` を `true` に設定し、作成したシークレットを参照するように `extraEnvFrom` を構成します: 

{{< code-block lang="yaml" filename="datadog-values.yaml">}}
metastore_ro:
  enabled: true
  extraEnvFrom:
    - secretRef:
        name: byoclogs-metastore-read-replica-uri
{{< /code-block >}}

<div class="alert alert-info">残りの <code>metastore_ro</code> パラメーター (例:  <code>podSize</code>、リソースの要求と制限、ノードの配置) をプライマリに合わせて設定します。 <code>metastore</code> configuration.</div>

Helm チャートのリリースをアップグレードして、変更を適用します: 

```shell
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  -n <NAMESPACE_NAME> \
  -f datadog-values.yaml
```

アップグレード完了後、サーチャーは読み取り専用のメタストアを使用して検索リクエストを処理し、インデクサーは引き続きプライマリメタストアを使用します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
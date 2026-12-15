---
description: BYOC Logs デプロイメントのクラスター ID を、直接またはローリングマイグレーションを使用して変更します。
further_reading:
- link: /byoc-logs/install/
  tag: ドキュメント
  text: BYOC Logs のインストール
- link: /byoc-logs/operate/monitoring/
  tag: ドキュメント
  text: BYOC Logs の監視
title: BYOC Logs クラスターの名前変更
---
## 概要 {#overview}

`config.cluster_id` Helm の値は、Datadog 内の BYOC Logs クラスターを識別します。この値を変更すると、クラスターノードが再起動します。

クラスターの名前を変更すると、その BYOC Logs インデックス名が `byoc--<old_cluster_id>--<index_name>` から `byoc--<new_cluster_id>--<index_name>` に変更されます。古いインデックス名を使用しているモニターとダッシュボードを更新します。

名前の変更中にデプロイメントがアップグレードされないよう、名前の変更全体を通してインストール済みのチャートバージョンを使用します。

## ダウンタイムを伴う名前の変更 {#rename-with-downtime}

一時的なインジェストおよび検索の失敗が許容される場合は、この手順を使用します。

1. Helm の値ファイル内の `config.cluster_id` を変更します:

   ```yaml
   config:
     cluster_id: <NEW_CLUSTER_ID>
   ```

2. Helm リリースをアップグレードします:

   ```shell
   helm upgrade <RELEASE_NAME> datadog/cloudprem \
     --version <CHART_VERSION> \
     --namespace <NAMESPACE_NAME> \
     --values datadog-values.yaml
   ```

3. ロールアウトが完了するまで待機します。ロールアウト中は、クラスター ID が異なるノード間では通信できないため、インジェストや検索が中断される可能性があります。
4. すべてのポッドが準備完了状態であり、インジェストと検索が復旧していることを確認します。

## ダウンタイムなしでの名前の変更 {#rename-without-downtime}

`config.extra_cluster_ids` を使用して、名前の変更中に古いクラスター ID と新しいクラスター ID を持つノード間の通信を許可します。これらのエイリアスはノード間の通信にのみ適用され、古い Datadog インデックス名は保持されません。各ロールアウトを完了してから、次のロールアウトを開始します。

Helm の値に変更を加えるたびに、次のコマンドでリリースをアップグレードします:

```shell
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  --version <CHART_VERSION> \
  --namespace <NAMESPACE_NAME> \
  --values datadog-values.yaml
```

1. 古いクラスター ID を持つノードが新しいクラスター ID を受け入れるように構成します:

   ```yaml
   config:
     cluster_id: <OLD_CLUSTER_ID>
     extra_cluster_ids:
       - <NEW_CLUSTER_ID>
   ```

2. Helm リリースをアップグレードし、ロールアウトが完了するまで待ちます。
3. 古いクラスター ID との互換性を維持しながら、クラスター ID を変更します:

   ```yaml
   config:
     cluster_id: <NEW_CLUSTER_ID>
     extra_cluster_ids:
       - <OLD_CLUSTER_ID>
   ```

4. Helm リリースをアップグレードし、ロールアウトが完了するまで待ちます。
5. `extra_cluster_ids` を削除します:

   ```yaml
   config:
     cluster_id: <NEW_CLUSTER_ID>
   ```

6. Helm リリースをアップグレードし、ロールアウトが完了するまで待ちます。
7. すべてのポッドが準備完了状態であり、インジェストと検索が引き続き利用可能であることを確認します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
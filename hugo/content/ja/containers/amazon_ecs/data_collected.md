---
aliases:
- /ja/agent/amazon_ecs/data_collected
description: Amazon ECS 上の Datadog Agent によって収集されるメトリクス、ログ、イベントのリファレンスガイド
further_reading:
- link: /agent/amazon_ecs/logs/
  tag: ドキュメント
  text: アプリケーションログの収集
- link: /agent/amazon_ecs/apm/
  tag: ドキュメント
  text: アプリケーショントレースの収集
- link: /agent/amazon_ecs/data_collected/#metrics
  tag: ドキュメント
  text: ECS メトリクスの収集
title: Amazon ECS データ収集
---
## 収集データ {#data-collected}

### メトリクス {#metrics}

Amazon ECS on EC2 は、EC2 インスタンス上で実行される Docker Containers を管理するサービスです。

次のテーブルは、Amazon ECS 用の Agent または API クローラーによって収集されるメトリクスの一覧です。

{{< get-metrics-from-git "amazon-ecs" >}}

Docker container にデプロイされた Agent が収集するメトリクスには、Docker インテグレーションが収集するものと同じメトリクスも含まれます。メトリクスの完全なリストについては、[Docker インテグレーションメトリクス][1]を参照してください。

`ecs.containerinsights.*` で始まるメトリクスは、AWS インテグレーションの Metric Collection タブで **collect custom metrics** を有効にすることで収集できます。

**注**: Docker メトリクスには、`container_name`、`task_arn`、`task_family`、`task_name`、`task_version` のタグが付与されます。追加の設定は不要です。

### イベント {#events}

Amazon ECS インテグレーションは、クラスターやサービスによって出力されるイベントを収集します。これらは通常、以下のように表示されます。

{{< img src="integrations/amazon_ecs/aws_ecs_events.png" alt="Amazon ECS イベント" >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/ja/agent/docker/data_collected/#metrics
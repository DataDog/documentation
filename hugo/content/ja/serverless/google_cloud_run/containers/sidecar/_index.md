---
aliases:
- /ja/serverless/google_cloud_run/containers_sidecar/
further_reading:
- link: https://www.datadoghq.com/blog/pubsub-cloud-run-tracing
  tag: ブログ
  text: Datadog を使用した Cloud Run 上の Google Pub/Sub ワークロードのトレース
title: サイドカーインスツルメンテーション
type: multi-code-lang
---
まず、[Datadog-Google Cloud インテグレーション][1]をセットアップして、Google Cloud サービスからメトリクスとログを収集します。サービスアカウントに `cloud asset viewer` ロールを追加し、Google Cloud で Cloud Asset Inventory API を有効にすることを忘れないでください。

次に、以下からランタイムを選択し、アプリケーションをインスツルメントする手順を確認します。

{{% container-languages path="google_cloud_run/containers/sidecar" %}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/google-cloud-platform/
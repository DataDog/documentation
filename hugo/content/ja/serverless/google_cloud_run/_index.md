---
aliases:
- /ja/serverless/gcp
- /ja/serverless/google_cloud
- /ja/serverless/google
further_reading:
- link: /integrations/google-cloud-run/
  tag: ドキュメント
  text: Google Cloud Run インテグレーション
- link: /serverless/guide/disable_serverless
  tag: ドキュメント
  text: Serverless Monitoring を無効にする
- link: /opentelemetry/setup/otlp_ingest/serverless/?tab=gcp#cloud-run-and-cloud-run-functions
  tag: ドキュメント
  text: OTLP を使用して Cloud Run のトレースを Datadog に送信する
- link: https://www.datadoghq.com/blog/collect-traces-logs-from-cloud-run-with-datadog/
  tag: ブログ
  text: Cloud Run サービスからトレース、ログ、カスタムメトリクスを収集する
title: Google Cloud Run
---
Google Cloud Run は、自動スケーリング、組み込みの負荷分散、使用量に応じた課金に対応し、ステートレスコンテナとサーバーレス関数を実行できるフルマネージドのコンピューティングプラットフォームです。

Datadog は、[Google Cloud インテグレーション][1]を通じて Cloud Run の監視とログ収集を提供します。

Datadog では、Serverless Agent を使用して Cloud Run アプリケーションをインスツルメンテーションし、トレース、拡張メトリクス、カスタムメトリクス、およびログの直接収集を有効にするソリューションも提供しています。[拡張メトリクス][2]は、`gcp.run.container.enhanced.*` と `gcp.run.job.enhanced.*` の名前空間で区別されます。

インスツルメンテーションの手順を確認するには、以下からワークロードを選択します。

## ワークロードの選択 {#choose-your-workload}

{{< card-grid card_width="350px" >}}
  {{< image-card href="/serverless/google_cloud_run/containers" title="コンテナ" >}}
  {{< image-card href="/serverless/google_cloud_run/jobs" title="ジョブ" >}}
  {{< image-card href="/serverless/google_cloud_run/functions" title="関数" >}}
  {{< image-card href="/serverless/google_cloud_run/functions_1st_gen" title="関数" subtitle="(第 1 世代)" >}}
{{< /card-grid >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]:/ja/integrations/google_cloud_platform/
[2]:/ja/integrations/google-cloud-run/#metrics
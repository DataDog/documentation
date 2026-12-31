---
further_reading:
- link: https://www.datadoghq.com/blog/opentelemetry-instrumentation/
  tag: ブログ
  text: Datadog と OpenTelemetry のパートナーシップ
title: OpenTelemetry の構成
---
## 概要 {#overview}

OpenTelemetry を設定してデータ収集を最適化し、Datadog との適切な統合を確保します。調整が必要な構成領域を選択します。

{{< whatsnext desc=" " >}}
  {{< nextlink href="/opentelemetry/config/collector_batch_memory/" >}}バッチおよびメモリ構成の編集{{< /nextlink >}}
  {{< nextlink href="/opentelemetry/instrument/configuration/" >}}Datadog がサポートする環境変数を使用して OpenTelemetry の動作を構成する{{< /nextlink >}}
  {{< nextlink href="/opentelemetry/config/hostname_tagging/" >}}テレメトリのホスト識別とタグの付与を設定する{{< /nextlink >}}
  {{< nextlink href="/opentelemetry/config/log_collection/" >}}OpenTelemetry データのログ収集と処理を設定する{{< /nextlink >}}
  {{< nextlink href="/opentelemetry/config/otlp_receiver/" >}}メトリクス、ログ、トレースを収集するために、Collector で OTLP(OpenTelemetry Protocol) レシーバーを設定する{{< /nextlink >}}
{{< /whatsnext >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
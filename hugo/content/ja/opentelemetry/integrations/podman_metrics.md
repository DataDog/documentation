---
further_reading:
- link: /opentelemetry/setup/
  tag: ドキュメント
  text: OpenTelemetry データを Datadog に送信する
title: Podman メトリクス
---
## 概要 {#overview}

{{< img src="/opentelemetry/collector_exporter/podman_metrics.png" alt="CPU(中央処理装置) とメモリの使用量に関するメトリクスを表示する [Containers - Overview](コンテナ - 概要) ダッシュボード。" style="width:100%;" >}}

[Podman レシーバー][1] は、[Containers - Overview][5] ダッシュボードに表示されるメトリクスを収集します。

このダッシュボードには、すべてのコンテナランタイムからのメトリクスが表示されます。Podman データを表示するには、ダッシュボード上部の {{< ui >}}runtime{{< /ui >}} テンプレート変数を使用して `podman` を選択します。

詳細については、[Podman レシーバー][1] に関する OpenTelemetry プロジェクトのドキュメントを参照します。

## セットアップ {#setup}

この例では、OpenTelemetry Collector Contrib v0.154.0 のコンポーネント識別子を使用しています。他のバージョンやディストリビューションでは、お使いのディストリビューションがサポートする識別子を使用します。

Podman レシーバーは Podman API(アプリケーションプログラミングインターフェース) ソケットを読み取るため、Windows では実行できません。開始する前に、Podman API サービスを有効にします。rootful Podman の場合は `sudo systemctl enable --now podman.socket` を、rootless Podman の場合は `systemctl --user enable --now podman.socket` を実行します。ソケットを読み取ることができるユーザーとして Collector を実行します。

Collector の設定に以下の行を追加します。

```yaml
receivers:
  podman_stats:
    endpoint: unix:///run/podman/podman.sock
```

このエンドポイントは、rootful Podman 用のソケットです。Podman はデフォルトで rootless で実行されます。rootless Podman の場合は、`endpoint` を `unix:///run/user/<UID>/podman/podman.sock` に設定し、`<UID>` を Podman を実行するユーザーの ID(識別子) に置き換えます。

設定のメトリクスパイプラインの `receivers` リストに `podman_stats` を追加します。そのパイプラインに既にあるプロセッサはそのまま維持します。Datadog OTLP(OpenTelemetry Protocol) メトリクスインテークはデルタメトリクスのみを受け付けますが、このレシーバーは累積合計を生成するため、パイプラインには `cumulativetodelta` が必要です。[推奨されるコレクター設定][4] にはそれが含まれています。

すべての設定オプションについては、[Podman レシーバーのドキュメント][1] を参照します。

## 収集されたデータ {#data-collected}

{{< mapping-table resource="podman.csv">}}

OpenTelemetry と Datadog のメトリクス名の完全なマッピングについては、[OpenTelemetry メトリクスマッピング][2] を参照します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/podmanreceiver
[2]: /ja/opentelemetry/guide/metrics_mapping/
[4]: /ja/opentelemetry/setup/collector_exporter/
[5]: https://app.datadoghq.com/dash/integration/30657/containers---overview
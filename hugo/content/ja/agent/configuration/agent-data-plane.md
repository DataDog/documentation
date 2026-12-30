---
description: Datadog Agent で DogStatsD トラフィックを処理し、CPU とメモリの使用量を抑える高性能パイプライン、Agent
  Data Plane を有効にします。
further_reading:
- link: /extend/dogstatsd/
  tag: ドキュメント
  text: DogStatsD の概要
- link: /extend/dogstatsd/high_throughput/
  tag: ドキュメント
  text: 大量のメトリクスの送信
- link: /metrics/guide/agent-side-tag-aggregation/
  tag: ドキュメント
  text: エージェント側でのタグ集計
- link: /agent/architecture/
  tag: ドキュメント
  text: エージェントのアーキテクチャ
title: Agent Data Plane
---
{{< callout url="#" header="false" btn_hidden="true" >}}
Agent Data Plane はプレビュー版です。<a href="#default-enablement">デフォルトでの有効化</a>に記載されているデプロイメントを除き、デフォルトでは無効になっています。このページの手順を使用して有効にできます。
{{< /callout >}}

## 概要{#overview}

Agent Data Plane (ADP) は、メインの Datadog Agent と並行して動作する高性能なデータパイプラインです。大量のテレメトリを、より少なく、より予測しやすい CPU とメモリの使用量で処理するように設計されています。

ADP は DogStatsD パイプラインのみを実装しています。ADP が有効な場合、メインの Agent に代わって、すべての DogStatsD メトリクス、イベント、サービスチェックを受信、集計、転送します。インテグレーションやチェックからのメトリクスは、引き続きメインの Agent によって処理されます。

ADP は Datadog Agent に同梱されており、別途インストールする必要はありません。DogStatsD クライアント、ポート、ソケットに変更はなく、Datadog に送信されるメトリクスは ADP の有無にかかわらず同じです。

## 前提条件{#prerequisites}

ADP には、Agent バージョン 7.84.2 以降が必要です。

## デフォルトでの有効化{#default-enablement}

Datadog Operator が[`datadog-operator` Helm チャート][6]バージョン 2.33.0 以降でインストールされている場合、すべての Datadog サイトで、Datadog Operator によってデプロイされた Linux Agent に対して ADP がデフォルトで有効になります。

このデフォルト設定は、`spec.features.dataPlane.enabled` が `DatadogAgent` リソースに設定されておらず、Agent がバージョン 7.84.2 以降である場合にのみ適用されます。明示的な `spec.features.dataPlane.enabled` 設定が常に優先されます。

Operator が管理するすべての `DatadogAgent` リソースでデフォルトの有効化を無効にするには、`datadog-operator` チャートの `values.yaml` で `defaultDataPlaneEnabled.linux` を `false` に設定します。

{{< code-block lang="yaml" >}}
defaultDataPlaneEnabled:
  linux: false # true (default) or false
{{< /code-block >}}

### 変更履歴 {#changelog}

| 日付       | 変更内容 | バージョン |
|------------|--------|---------|
| 2026-11-19 | すべてのサイトで、Datadog Operator が管理する Linux Agent に対して ADP がデフォルトで有効になりました。| `datadog-operator` Helm チャート [2.33.0][9] |
| 2026-11-09 | AP1 および AP2 サイトで、Datadog Operator が管理する Linux Agent に対して ADP がデフォルトで有効になりました。| `datadog-operator` Helm チャート [2.32.0][7] |

## Agent Data Plane の有効化 {#enable-the-agent-data-plane}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Operator バージョン 1.27.0 以降では、`DatadogAgent` リソースに以下を追加します。

{{< code-block lang="yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    dataPlane:
      enabled: true
  override:
    nodeAgent:
      image:
        tag: "7.84.2" # use 7.84.2 or later
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}

Helm チャートバージョン 3.202.5 以降では、`values.yaml` に以下を追加します。

{{< code-block lang="yaml" >}}
datadog:
  dataPlane:
    enabled: true
agents:
  image:
    tag: "7.84.2" # use 7.84.2 or later
{{< /code-block >}}

{{% /tab %}}
{{% tab "ホスト" %}}

[`datadog.yaml`][1] ファイルに以下を追加し、[Agent を再起動][2]します。

{{< code-block lang="yaml" filename="datadog.yaml" >}}
data_plane:
  enabled: true
{{< /code-block >}}

[1]: /ja/agent/configuration/agent-configuration-files/#main-configuration-file
[2]: /ja/agent/configuration/agent-commands/#restart-the-agent

{{% /tab %}}
{{% tab "Docker および ECS" %}}

Agent コンテナに以下の環境変数を設定します。

{{< code-block lang="shell" >}}
DD_DATA_PLANE_ENABLED=true
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## 期待される動作 {#what-to-expect}

ADP が有効な場合: 

- **新しいコンテナまたはプロセスが実行されます**: 
  - Kubernetes では、Agent ポッドに `agent-data-plane` コンテナが含まれます。
  - Docker および ECS では、既存の Agent コンテナ内で `agent-data-plane` プロセスが実行されます。
  - Linux ホストでは、`datadog-agent-data-plane` systemd サービスが実行されます。
  - macOS ホストでは、`agent-data-plane` launchd サービスが実行されます。
  - Windows ホストでは、Agent が管理する `agent-data-plane` プロセスが実行されます。
- **リソース使用量が ADP 側に移ります**: メインの Agent が従来 DogStatsD の処理に使っていた CPU とメモリを、`agent-data-plane` コンテナまたはプロセスが使用します。単一のコンテナやプロセスではなく、Agent 全体のリソース使用量を比較します。DogStatsD トラフィック量の多いワークロードでは、通常、リソース使用量が全体として減少します。
- **ADP には独自のステータスとログがあります**: [Agent ステータス][2]の出力には、**Agent Data Plane** セクションが含まれます。ADP は、[Agent ログディレクトリ][3]内の `agent-data-plane.log` にログを書き込みます。
- **一部の DogStatsD チューニングオプションは効果がありません**: `dogstatsd_pipeline_count`、`dogstatsd_queue_size`、`dogstatsd_mem_based_rate_limiter`、`dogstatsd_stats_enable` などのオプションは無視されます。サポートされているオプションの全リストについては、[ADP 設定リファレンス][4]を参照してください。

### DogStatsD デバッグコマンドの実行 {#run-dogstatsd-debug-commands}

ADP が有効な場合は、`agent` バイナリではなく `agent-data-plane` バイナリを使用して DogStatsD デバッグコマンドを実行します。例えば、最も多く処理されたメトリクスを表示するには、次のようにします。

{{< tabs >}}
{{% tab "Kubernetes" %}}

{{< code-block lang="shell" >}}
kubectl exec -it <AGENT_POD_NAME> -c agent-data-plane -- agent-data-plane dogstatsd stats
{{< /code-block >}}

{{% /tab %}}
{{% tab "Docker" %}}

{{< code-block lang="shell" >}}
docker exec -it <AGENT_CONTAINER_NAME> agent-data-plane dogstatsd stats
{{< /code-block >}}

{{% /tab %}}
{{% tab "Linux および macOS" %}}

{{< code-block lang="shell" >}}
sudo -u dd-agent /opt/datadog-agent/embedded/bin/agent-data-plane dogstatsd stats
{{< /code-block >}}

{{% /tab %}}
{{% tab "Windows" %}}

管理者として PowerShell で以下を実行します。

{{< code-block lang="powershell" >}}
& "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent\agent-data-plane.exe" dogstatsd stats
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

次の表は、メインの Agent コマンドとそれに対応する ADP コマンドを示しています。

| メインの Agent コマンド                | ADP コマンド                                  |
|-----------------------------------|----------------------------------------------|
| `agent dogstatsd-stats`           | `agent-data-plane dogstatsd stats`           |
| `agent dogstatsd top`             | `agent-data-plane dogstatsd top`             |
| `agent dogstatsd-capture`         | `agent-data-plane dogstatsd capture`         |
| `agent dogstatsd-replay`          | `agent-data-plane dogstatsd replay`          |
| `agent dogstatsd dump-contexts`   | `agent-data-plane dogstatsd dump-contexts`   |

`agent-data-plane dogstatsd stats` コマンドは常に使用できます。`dogstatsd_stats_enable` を有効にしたり、Agent を再起動したりする必要はありません。

### Agent テレメトリ {#agent-telemetry}

[Go-Expvar インテグレーション][5]を使用して Agent の DogStatsD 内部を監視する場合、ADP が有効になっていると、メインの Agent の DogStatsD カウンターは `0` を報告します。これは、ADP が代わりにそのトラフィックを処理するため、想定どおりの動作です。ADP の内部メトリクスは、Agent の OpenMetrics テレメトリエンドポイント (`localhost:5000/telemetry`) を通じて公開され、`emitter:agent-data-plane` でタグ付けされます。一部のメトリクス名とタグは、メインの Agent が出力するものと異なります。

## リソース要件{#resource-requirements}

ADP の CPU 使用量は、1 秒あたりに受信する DogStatsD パケット数に応じて増加します。そのメモリ使用量は、アクティブなコンテキストの数に応じてスケーリングします。コンテキストとは、メトリクス名とそのタグセットの一意の組み合わせです。Kubernetes では、`agent-data-plane` コンテナにはデフォルトでリソースのリクエストや制限が設定されていません。

1 秒あたりの DogStatsD パケット数に基づき、次の表を使って `agent-data-plane` コンテナのリソースを設定します。

| 1 秒あたりのパケット数 | CPU リクエスト | メモリのリクエストと制限 |
|--------------------|-------------|--------------------------|
| 1,000 未満   | 150m        | 256Mi                    |
| 1,000〜10,000    | 500m        | 2Gi                      |
| 10,000〜50,000   | 2           | 2.5Gi                    |
| 50,000 超   | 2 以上   | 2.5Gi 以上            |

アクティブなコンテキストのピーク数がわかっている場合は、代わりにそのコンテキスト数に基づいてメモリサイズを決定します。メモリのリクエストと制限は、少なくとも 128 MiB にコンテキストあたり 2.5 KiB を加えた値に設定します。例えば、1,000,000 コンテキストの場合、約 2.5Gi が必要です。

Datadog では、`agent-data-plane` コンテナに CPU 制限を設定しないことを推奨しています。DogStatsD のトラフィック量は変動する可能性があり、CPU スロットリングによってパケットがドロップされることがあります。クラスターで CPU 制限が必要な場合は、観測されたピーク値を十分に上回る値に設定します。

DogStatsD のトラフィック量を測定するには、Agent の [OpenMetrics テレメトリーエンドポイント](#agent-telemetry) (`localhost:5000/telemetry`) の以下のメトリクスを使用します: 

| 測定項目        | メトリクス                                             |
|--------------------|----------------------------------------------------|
| 1 秒あたりのパケット数 | `dogstatsd__udp_packets`、`dogstatsd__uds_packets` |
| アクティブなコンテキスト数    | `aggregator__dogstatsd_contexts`                   |

パケットメトリクスはカウンターなので、レートとしてグラフ化すると 1 秒あたりのパケット数を確認できます。パケット数は [Agent status][2] の出力でも確認できます。これらは **DogStatsD** セクション、または ADP(Agent Data Plane) が有効な場合は **Agent Data Plane** セクションに表示されます。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

{{< code-block lang="yaml" >}}
spec:
  override:
    nodeAgent:
      containers:
        agent-data-plane:
          resources:
            requests:
              cpu: 500m
              memory: 2Gi
            limits:
              memory: 2Gi
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}

{{< code-block lang="yaml" >}}
agents:
  containers:
    agentDataPlane:
      resources:
        requests:
          cpu: 500m
          memory: 2Gi
        limits:
          memory: 2Gi
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

**注記**: 
- これらの値は、Datadog の自社インフラストラクチャ全体で観測された使用量に基づいています。多数の分布メトリクス、高いタグカーディナリティ、またはバッファリングされていない DogStatsD クライアントを使用するワークロードでは、より多くのリソースが必要になる場合があります。
- これらの値は `agent-data-plane` コンテナにのみ適用されます。メインの `agent` コンテナのサイズを個別に設定します。

## Agent Data Plane の無効化{#disable-the-agent-data-plane}

ADP を無効にすると、DogStatsD の処理はメインの Agent に戻ります。デプロイメントで ADP が [デフォルトで有効][8] になっている場合は、これらの設定を使用してオプトアウトします。

問題が原因で ADP を無効にする場合は、まず Datadog サポートに [フレアを送信][1] してください。フレアには、ADP が実行されている間のみ ADP の診断データが含まれます。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

`DatadogAgent` リソースに以下を設定します: 

{{< code-block lang="yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    dataPlane:
      enabled: false
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}

`values.yaml` に以下を設定します: 

{{< code-block lang="yaml" >}}
datadog:
  dataPlane:
    enabled: false
{{< /code-block >}}

{{% /tab %}}
{{% tab "ホスト" %}}

[`datadog.yaml`][1] ファイルに以下を設定し、[Agent を再起動][2] します: 

{{< code-block lang="yaml" filename="datadog.yaml" >}}
data_plane:
  enabled: false
{{< /code-block >}}

[1]: /ja/agent/configuration/agent-configuration-files/#main-configuration-file
[2]: /ja/agent/configuration/agent-commands/#restart-the-agent

{{% /tab %}}
{{% tab "Docker および ECS" %}}

Agent コンテナに以下の環境変数を設定します: 

{{< code-block lang="shell" >}}
DD_DATA_PLANE_ENABLED=false
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/agent/troubleshooting/send_a_flare/
[2]: /ja/agent/configuration/agent-status-page/
[3]: /ja/agent/configuration/agent-log-files/
[4]: https://github.com/DataDog/saluki/blob/main/docs/agent-data-plane/configuration/configuration.md
[5]: /ja/integrations/go_expvar/
[6]: https://github.com/DataDog/helm-charts/tree/main/charts/datadog-operator
[7]: https://github.com/DataDog/helm-charts/releases/tag/datadog-operator-2.32.0
[8]: #default-enablement
[9]: https://github.com/DataDog/helm-charts/releases/tag/datadog-operator-2.33.0
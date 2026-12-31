---
further_reading:
- link: /gpu_monitoring/setup
  tag: ドキュメント
  text: GPU Monitoring のセットアップ
- link: https://www.datadoghq.com/blog/datadog-gpu-monitoring/
  tag: ブログ
  text: Datadog GPU Monitoring で AI インフラストラクチャを最適化し、問題を解決する
- link: https://www.datadoghq.com/blog/monitor-tas-and-gang-scheduling-for-ai-training-in-kubernetes/
  tag: ブログ
  text: Kubernetes での AI トレーニング向けに TAS とギャングスケジューリングを監視する
- link: https://www.datadoghq.com/blog/how-kubernetes-dra-can-improve-gpu-utilization-and-cut-costs/
  tag: ブログ
  text: Kubernetes DRA で GPU 使用率を向上させ、コストを削減する方法
- link: https://www.datadoghq.com/architecture/gpu-monitoring/
  tag: アーキテクチャセンター
  text: GPU Monitoring リファレンスアーキテクチャ
title: GPU Monitoring
---
## 概要 {#overview}
Datadog の [GPU Monitoring][1] を使用すると、GPU フリートとそこで実行されている AI ワークロードのパフォーマンス、健全性、コストを 1 か所で把握し、最適化できます。GPU Monitoring を使用すると、次のことが可能になります。

- クラウド、オンプレミス、ネオクラウドプロバイダー全体で、GPU フリートの状況を一元的に把握できます。
- チーム、サービス、クラスターなどの単位で、GPU の非効率性と無駄な支出の主な要因を特定します。
- GPU で実行されている AI トレーニングおよび推論ワークロードのスループットとパフォーマンスを向上させます。
- アイドル状態のデバイスやゾンビプロセスなどの最適化の機会を特定し、無駄な支出を削減します。

GPU Monitoring は、主要なクラウドプロバイダー (AWS、GCP、Azure、Oracle Cloud)、オンプレミス、または CoreWeave や Lambda Labs などの GPU-as-a-Service プラットフォームにデプロイされたフリートをサポートしています。NVIDIA の DCGM などの個別のベンダーツールを手動でセットアップする必要はありません。

GPU アクセラレーションが有効なホストに Datadog Agent をデプロイすることで、GPU フリートに関するインサイトにアクセスできます。セットアップ手順については、[Set up GPU Monitoring][2] を参照してください。

## 主要機能 {#key-capabilities}

### 確信を持ってキャパシティを計画 {#capacity-plan-with-confidence}

{{< callout url="https://www.datadoghq.com/product-preview/gpu-monitoring-capacity-planning/" >}}
GPU Monitoring の [Capacity Planning](/gpu_monitoring/capacity_planning) は、アーリーアクセスプレビュー版です。アクセスをリクエストするには、フォームに記入してください。
{{< /callout >}}

ハイパースケーラー、オンプレミス、ネオクラウドプロバイダー全体にわたるフリートの規模と支出を表示します。

{{< img src="gpu_monitoring/funnel-3.png" alt="「GPUフリートの概要」というタイトルのファンネル可視化。合計、アクティブ、および有効なデバイスを表示します。活用されていないGPUコアとアイドル状態のデバイスを強調表示します。" style="width:100%;" >}}

- GPU の使用量とクォータをチーム、サービス、または任意のタグに紐付け、チーム間でより公平にキャパシティを割り当て、キャパシティ不足と非効率性を区別します。
- リソースの競合を特定し、GPU タイプごとの需要を予測することで、調達サイクルを短縮し、支出をより予測可能にします。
- ワークロードの実行が遅延したり、ワークロードが退避させられたりする原因を診断します。

{{< img src="gpu_monitoring/device_allocation.png" alt="GPU の割り当てを可視化するチャート。「デバイス割り当ての推移」というタイトルの折れ線グラフ。合計/割り当て済み/アクティブなデバイス数をプロットし、4 週間先までの予測を含みます。「クラウドプロバイダーインスタンスの内訳」というタイトルのドーナツチャート。フリート全体におけるクラウドプロバイダーインスタンスの構成比を表示します。さまざまな GPU デバイスの割り当て済み/合計を表示する「デバイスタイプの内訳」。" style="width:100%;" >}}

### AI ワークロードのスループットを最大化 {#maximize-ai-workload-throughput}

{{< callout btn_hidden="true" >}}
GPU Monitoring の [Training](/gpu_monitoring/training) と [Inference](/gpu_monitoring/inference) は、アーリーアクセスプレビュー版です。アクセスをリクエストするには、各ページのフォームに記入してください。
{{< /callout >}}

GPU リソースとメトリクス (GPU 使用率、電力、メモリなど) の傾向をホスト、ノード、またはポッドごとに時系列で分析し、デバイスがモデルやアプリケーションのパフォーマンスに与える影響を把握します。

- プラットフォームチームと ML チームでコンテキストを共有し、情報が分断されたツールを切り替えることなく、停滞したワークロードのトラブルシューティングを行います。
- ワークロードの低速化の原因が、ハードウェアの不具合、通信のボトルネック、メモリ帯域幅の制限、スケジューリングの問題のいずれであるかを特定します。
- 軽量で継続的なトレーシングを使用して、トレーニングおよび推論ワークロードのボトルネックを検出します。
- スループットを最も大きく改善する最適化に関する推奨事項を見つけます。

{{< img src="gpu_monitoring/training-page.png" alt="実行に関するインサイト、実行回数の時系列を示す棒グラフ、トレーニング実行のリストを表示する GPU Monitoring の Training ページ。" style="width:100%;" >}}

{{< img src="gpu_monitoring/inference-page3.png" alt="初回トークンまでの時間や出力トークンなど、モデルデプロイメントの主要なメトリクスを表示する GPU Monitoring の Inference ページ。" style="width:100%;" >}}

### 推論エンドポイントをベンチマーク {#benchmark-your-inference-endpoints}

[Benchmarks](/gpu_monitoring/benchmarks) を使用して、Datadog から、または Kubernetes クラスター内から、OpenAI 互換の推論エンドポイントに制御された負荷を送信し、ユーザーが体験する初回トークンまでの時間、出力トークンごとの時間、スループットを測定します。

- 各実行を以前の実行と比較して、モデルサーバー、その設定、または GPU への変更によって状況が改善したか悪化したかを確認します。
- 各実行を、それを処理したデプロイメントの GPU および推論サーバーのメトリクスと並べて確認します。
- 負荷スイープを実行し、レイテンシ目標の範囲内に収まる最大の同時実行数を見つけます。

### デバイスの信頼性を確保 {#safeguard-device-reliability}
GPU は高価で希少なリソースであり、標準的なサーバーよりも故障率が高くなります。GPU Monitoring は、すぐに使えるモニターとプロアクティブな推奨事項を提供し、ミッションクリティカルなワークロードに影響が出る前にハードウェアの問題を検出し、修復できるように支援します。

- 障害がクラスター全体に広がる前に、すぐに使えるアラートでサーマルスロットリングを早期に検知します。
- チームが迅速に対応できるよう、具体的な次の対応手順を示し、ECC エラーと XID エラーを事前に検出して修復します。
- 障害が連鎖する前に、不具合のある GPU を分離します。

### 無駄な支出の削減 {#reduce-wasted-spend}
GPU インフラストラクチャへの総支出を特定し、それらのコストを特定のワークロードやインスタンスに割り当てます。GPU の使用状況を関連するポッドやプロセスに直接関連付けます。

- GPU の総支出とアイドル状態の GPU にかかる支出を任意のタグと期間で内訳表示し、支出がどこに集中しているかを確認します。
- GPU の無駄な支出や非効率性の主な要因 (最も GPU を浪費しているチームなど) を特定し、社内のチャージバックやデータに基づいたクォータ管理の意思決定をサポートします。
- チームに GPU の使用状況と支出に関する明確なレポートを提供し、コスト最適化を日常業務の一部にします。

{{< img src="gpu_monitoring/cost-and-utilization2.jpg" alt="クラスター別の GPU 使用時間と推定コスト、およびアイドル時間とアイドルコストが最も高いクラスターを表示する [Cost & Utilization](コストと利用状況) ページ。" style="width:100%;" >}}

## 開始の準備 {#ready-to-start}

Datadog の GPU Monitoring の設定方法については、[Set up GPU Monitoring][2] を参照してください。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/gpu-monitoring
[2]: /ja/gpu_monitoring/setup
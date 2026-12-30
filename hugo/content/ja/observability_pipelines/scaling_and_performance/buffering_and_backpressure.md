---
aliases:
- /ja/observability_pipelines/performance/
- /ja/observability_pipelines/scaling_and_performance/handling_load_and_backpressure/
description: Observability Pipelinesがバッファリングとバックプレッシャーを使用して送信先の停止に対処する方法と、送信先のバッファ設定を構成する方法を学びます。
disable_toc: false
further_reading:
- link: observability_pipelines/set_up_pipelines#set-up-a-pipeline
  tag: ドキュメント
  text: パイプラインのセットアップ
- link: observability_pipelines/sources
  tag: ドキュメント
  text: ソース
- link: observability_pipelines/processors
  tag: ドキュメント
  text: プロセッサ
- link: observability_pipelines/destinations
  tag: ドキュメント
  text: 送信先
- link: observability_pipelines/guide/configure_durable_disk_buffers_on_kubernetes
  tag: ドキュメント
  text: Kubernetes上で耐久性のあるディスクバッファを構成する
- link: https://www.datadoghq.com/architecture/observability-pipelines-a-guide-to-sizing-scaling-and-performance/
  tag: アーキテクチャセンター
  text: Observability Pipelines：サイジング、スケーリング、パフォーマンスに関するガイド
title: バッファリングとバックプレッシャー
---
## 概要 {#overview}

Observability Pipelinesは、耐久性を確保し、送信先が利用できない場合の影響を軽減するように設計されています。送信先が利用できない場合（接続の問題など）、Observability Pipelines Workerは、接続が再確立されるか送信先がタイムアウトするまで、送信先への接続を再試行します。この間、イベントはパイプラインコンポーネントの内部バッファに蓄積され、最終的にソースによる新しいイベントの取り込みを妨げます。この動作は**バックプレッシャー**と呼ばれます。

送信先が停止した場合に、バックプレッシャーがアーキテクチャ全体にどのように伝播するかを考慮することが重要です。例えば、バックプレッシャーによってアプリケーションがObservability Pipelinesにログを送信できなくなり、それらのログがサービスに必要なメモリやディスクリソースを奪い合う可能性があります。バックプレッシャーがアプリケーションに到達するのを防ぐには、[送信先バッファを構成](#choosing-buffer-types)し、パイプラインのスループットに合わせてサイズを設定することで、送信先が利用できないときに Worker がバックプレッシャーを吸収できるようにします。また、[バッファがいっぱいになったときの動作](#choosing-buffer-on-full-behavior)を `drop newest`に設定すると、バッファがいっぱいになったときに受信イベントを破棄してバックプレッシャーを防ぐことができます。構成可能な送信先バッファの詳細については、[送信先バッファのセクション](#destination-buffers)を参照してください。

Observability Pipelines Workerのすべてのコンポーネントには、コンポーネント間のイベントの受け渡しを円滑にするためのインメモリバッファが備わっています。すべてのソースには、ワーカースレッドごとに1,000件のイベントを格納できるバッファがあります。ソースは、取り込み時にそれぞれのダウンストリームバッファにイベントを書き込みます。すべてのプロセッサには100件のイベントを格納できるインメモリバッファがあり、プロセッサはこのバッファから上流のイベントを取り出します。ソースバッファとプロセッサバッファは設定できません。

## 送信先バッファ {#destination-buffers}

デフォルトでは、送信先には 500 件のイベントを保持できるインメモリバッファがあります。このバッファは設定可能であり、以下のパラメータを制御できます。

- **バッファタイプ**: インメモリバッファまたはディスクバッファのいずれか
- **バッファサイズ**: バッファの最大バイト容量
- **バッファフル時の動作**: バッファのオーバーフロー時に、イベントをブロックしてバックプレッシャーを伝播させるか、受信イベントを破棄してバックプレッシャーの伝播を防ぐかを決定します。

これらの各設定について、ログ戦略に最も適したオプションを選択します。

### バッファタイプの選択 {#choosing-buffer-types}

**インメモリバッファ**は、耐久性よりもスループットを優先します。これらは大きな帯域幅を処理できますが、メモリバッファの内容はWorkerの再起動後には保持されません。

バックプレッシャーの伝播を防ぎたい場合で、再起動時にバッファ内のログが失われても問題ない場合は、インメモリバッファを使用します。

**ディスクバッファ**は、スループットよりも耐久性を優先します。ディスクバッファは最初にページキャッシュに書き込み、送信先がデータをすぐに送信しない場合はディスクにフラッシュします。ディスクバッファは、fsync を呼び出してデータファイルをディスクにフラッシュするまで、最大 500 ms 待機します。データファイルが前回のフラッシュから 500 ms 経過する前に最大サイズの 128 MB に達した場合、ディスクバッファはより頻繁にフラッシュします。ディスクバッファは順序付けされています。つまり、イベントはバッファに書き込まれた順序（先入れ先出し）でダウンストリームに送信されます。

データ損失を軽減する必要があり、かつディスクへのフラッシュ時にパイプラインのスループットが I/O によって制限される可能性が低い場合は、ディスクバッファを使用します。

### バッファフル時の動作の選択 {#choosing-buffer-on-full-behavior}

**ブロック**（デフォルト）: バッファがいっぱいの場合、受信イベントはバッファへの書き込みがブロックされます。イベントが破棄されないようにしたい場合は、このオプションを使用します。

**最新のイベントをドロップ**：バッファがいっぱいの場合、受信イベントはドロップされます。これにより、ソースはイベントの取り込みを継続でき、バックプレッシャーがアプリケーションに伝播するのを防ぐことができます。複数の送信先がある場合の動作については、[複数の送信先でバッファを使用する](#using-buffers-with-multiple-destinations)を参照してください。

この表は、メモリバッファとディスクバッファの違いを比較したものです。

| プロパティ| メモリバッファ| ディスクバッファ|
| -------------------------------------------------------- | ------------------------- | ------------------------------------ |
| | <br><br>| <br><br><br>**注**: Worker バージョン 2.20.x 以前では、最大バッファサイズは 500 GB です。      |
| パフォーマンス| 高い| 低い|
| 予期しない Worker の再起動やクラッシュに対する耐久性| なし| イベントは遅くとも 500 ms ごとにディスクにフラッシュされます|
| 予期しない再起動やクラッシュによるデータ損失| バッファ内のすべてのデータが失われます| 直前の 500 ms 間に書き込まれ、まだディスクにフラッシュされていないイベントを除き、バッファ内のデータは保持されます|
| 正常終了時のデータ損失| Worker は終了前に、バッファリングされたイベントを送信先に排出しようとします。[シャットダウン制限時間](#graceful-shutdown-and-draining)が経過する前にドレインされなかったイベントは失われる可能性があります。| Worker は終了前に、バッファリングされたイベントを送信先に排出しようとします。ドレインされなかったイベントはディスク上に残り、Workerの再起動後に送信されます。|

**注**: Kubernetes では、永続ボリュームが保持されている場合にのみ、ディスクバッファデータは Worker の再起動やクラッシュ後も保持されます。詳細については、[Kubernetes での永続ディスクバッファの設定][4]を参照します。

### 正常なシャットダウンとドレイン {#graceful-shutdown-and-draining}

Worker が `SIGTERM`信号を受信すると、新しいイベントの受け入れを停止し、終了前にパイプライン内のイベントを排出しようとします: 

1. Workerは準備ができていないことを報告し、新しいトラフィックの受信を停止します。
1. ソースは新しい接続の受け入れを停止します。処理中のリクエストは完了します。
1. プロセッサはイベントの処理を完了します。
1. 送信先はバッファリングされたイベントをダウンストリームにフラッシュします。
1. Workerが終了します。

Workerには内部的なグレースフルシャットダウンの時間制限があり、これは`DD_OP_GRACEFUL_SHUTDOWN_LIMIT_SECS`環境変数で設定できます。デフォルトは60秒です。期限までにドレインが完了しなかったコンポーネントは停止されます。メモリバッファに残っているイベントは失われる可能性があり、ディスクバッファに残っているイベントは Worker が再起動するまでディスク上に保持されます。

グレースフルシャットダウン中に Worker が 2 回目の `SIGTERM` 信号を受信した場合、それ以上のドレインを行わずに直ちに終了します。

**注記**:
- Kubernetes では、Worker がバッファをドレインできるように、ポッドの `terminationGracePeriodSeconds` 設定を十分に長くする必要があります。適切な時間の設定方法については、[シャットダウン時間制限の設定][5] を参照します。
- `DD_OP_GRACEFUL_SHUTDOWN_LIMIT_SECS` 環境変数は、Worker バージョン 2.19.0 以降で使用可能です。

### 複数の送信先でのバッファの使用 {#using-buffers-with-multiple-destinations}

イベントがプロセッサを通過した後、そのイベントはパイプラインのすべての送信先へファンアウトされます。いずれかの送信先からファンアウトへバックプレッシャーが伝播した場合、**すべて**の送信先がブロックされます。ブロックされた送信先がイベントの送信を正常に再開するまで、どの送信先からも追加のイベントは送信されません。

`drop_newest`on-full 動作は、送信先のバッファがいっぱいになると、受信したイベントを破棄します。これにより、その送信先からのバックプレッシャーがファンアウトに伝播するのを防ぎ、他の送信先がファンアウトからイベントを取り込み続けることができます。これは、1つの送信先へのイベントの確実な配信を確保したい一方で、別の送信先が利用できなくなった場合にバックプレッシャーの伝播を防ぐためにイベントが破棄されても問題ない場合に役立ちます。

### Kubernetes 永続ボリューム {#kubernetes-persistent-volumes}

Worker は Kubernetes の [StatefulSet][2] として実行されます。送信先に対してディスクバッファリングを有効にする場合は、`persistence.enabled: true` を設定して、Observability Pipelines の [Helm チャート][3] で Kubernetes の [永続ボリューム][1] を有効にする必要があります。ディスクバッファリングを有効にすると、イベントはまずバッファに送信されて永続ボリュームに書き込まれ、その後ダウンストリームに送信されます。

ディスクバッファと永続ボリュームのサイジング、グレースフルシャットダウンの設定、およびスケールダウンの処理の詳細については、[Kubernetes での耐久性のあるディスクバッファの設定][4] を参照します。

## バッファメトリクス {#buffer-metrics}

これらのメトリクスを使用して、バッファのパフォーマンスを分析します。特に記載がない限り、すべてのメトリクスは 1 秒間隔で出力されます。

{{< tabs >}}
{{% tab "ソース" %}}

{{% observability_pipelines/metrics/buffer/sources %}}

{{% /tab %}}
{{% tab "プロセッサ" %}}

{{% observability_pipelines/metrics/buffer/processors %}}

{{% /tab %}}
{{% tab "送信先" %}}

{{% observability_pipelines/metrics/buffer/destinations %}}

{{% /tab %}}
{{< /tabs >}}

### 非推奨のバッファメトリクス {#deprecated-buffer-metrics}

{{% observability_pipelines/metrics/buffer/deprecated_destination_metrics %}}

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://kubernetes.io/docs/concepts/storage/persistent-volumes/
[2]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/
[3]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml
[4]: /ja/observability_pipelines/guide/configure_durable_disk_buffers_on_kubernetes/
[5]: /ja/observability_pipelines/guide/configure_durable_disk_buffers_on_kubernetes/#set-the-shutdown-time-limit
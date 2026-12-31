---
description: Kubernetes 上の Observability Pipelines Worker が、再起動、再スケジュール、スケーリングの間もバッファリングされたイベントを保持できるように、ディスクバッファ、永続ボリューム、グレースフルシャットダウンを設定します。
disable_toc: false
further_reading:
- link: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/
  tag: ドキュメント
  text: バッファリングとバックプレッシャー
- link: /observability_pipelines/configuration/install_the_worker/?platform=kubernetes
  tag: ドキュメント
  text: Kubernetes に Worker をインストール
- link: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
  tag: ドキュメント
  text: パイプライン使用状況メトリクス
- link: /byoc-logs/operate/disk_buffer_durability/
  tag: ドキュメント
  text: 耐久性のある BYOC Logs の取り込みに向けたディスクバッファの設定
title: Kubernetes で耐久性のあるディスクバッファを設定
---
{{< jqmath-vanilla >}}

## 概要 {#overview}

Observability Pipelines Worker は、Kubernetes 上で [StatefulSet][1] として実行されます。宛先に [ディスクバッファ][2] を設定すると、Worker はバッファリングされたイベントを永続ボリュームに保存します。耐久性のあるディスクバッファを使用すると、Worker ポッドが再起動した場合、別のノードに再スケジュールされた場合、またはスケールダウンされた場合も、イベントは保持されます。

{{< img src="observability_pipelines/guide/durable_disk_buffers_kubernetes.png" alt="イベントは、保持ポリシーが適用されたネットワークストレージ上の永続ボリューム要求 (PVC: PersistentVolumeClaim) に書き込む宛先ディスクバッファを通過します。" style="width:75%;" >}}

このガイドでは、以下の方法について説明します。

保持したいバックログに合わせて- [ディスクバッファのサイズを設定](#size-the-disk-buffer)
各 Worker にバッファより大きい- [永続ボリュームを設定](#configure-persistent-volumes)
宛先に- [ディスクバッファを設定](#configure-the-destination-buffer)
終了する Worker がバッファを排出できるように、- [シャットダウンの制限時間を設定](#set-the-shutdown-time-limit)
- [バッファを監視](#monitor-your-buffers)し、スケールダウン後にボリュームに残った[イベントを復旧](#recover-events-left-on-a-retained-volume)

## 前提条件 {#prerequisites}

Kubernetes 上で耐久性のある宛先ディスクバッファを設定するには、以下の要件を満たす必要があります。

- Worker は以下の条件を満たします: 
   - Observability Pipelines の [Helm chart][3] を使用してインストールされている。[Kubernetes に Worker をインストール][4]を参照してください。
   - グレースフルシャットダウンの制限時間に対応したバージョン 2.19.0 以降である。
- クラスターには、永続ボリュームをプロビジョニングできる [StorageClass][5] があります。
   - **注:**: 一部のマネージド Kubernetes サービスには、デフォルトの StorageClass がありません。例えば、Amazon EKS 1.30 以降では、デフォルトの StorageClass は設定されていません。詳細については、[Amazon EKS storage][6] を参照してください。
- ストレージバックエンド用の [Container Storage Interface (CSI) driver][7] がインストールされています。

## ディスクバッファのサイズ設定 {#size-the-disk-buffer}

宛先が利用できない間に Worker がイベントを保持する期間に基づいて、ディスクバッファのサイズを設定します: 

1. 対応したい停止期間の合計バックログを計算します: 

   $$\text"total backlog" = \text"daily ingest volume" × {\text"outage hours"} / 24$$

1. 合計バックログを、稼働し続ける Worker の最小数で割ります: 

   $$\text"buffer size per Worker" = {\text"total backlog"} / {\text"minimum number of Workers"}$$

1. 停止期間の延長や取り込み率の上昇に対応できる容量を確保するため、切り上げます。

### バッファサイズ設定の例 {#buffer-sizing-example}

この例では、パイプラインは 1 日あたり 50 TB を取り込み、最低 25 台の Worker を実行します。バッファは、1 時間の停止中にイベントを保持する必要があります。

1. 1 時間の停止に対する合計バックログを計算します: 

   $$\text"50 TB" × 1 / 24 ≈ \text"2.08 TB"$$

1. 合計バックログを 25 台の Worker で分けます: 

   $$\text"2.08 TB" / 25 ≈ \text"83 GB per Worker"$$

1. 各 Worker のバッファサイズを 100 GB に切り上げます。全 Worker の合計バッファ容量は以下の通りです: 

   $$\text"100 GB" × 25 = \text"2.5 TB"$$

   50 TB/日では、バックログは 1 時間あたり約 2.08 TB 増加するため、バッファは約 1.2 時間分のイベントを保持します: 

   $$\text"2.5 TB" / {\text"2.08 TB per hour"} ≈ \text"1.2 hours"$$

**注:**: ディスクバッファの最大サイズは、Worker 1 台あたり 5 TB です。Worker バージョン 2.20.x 以前の場合、最大値は Worker 1 台あたり 500 GB です。

## 永続ボリュームの設定 {#configure-persistent-volumes}

送信先のバッファサイズと永続ボリュームのサイズは個別に設定されます。永続ボリュームを設定しても送信先でディスクバッファリングが有効になるわけではなく、ディスクバッファを設定してもボリュームがプロビジョニングされるわけではありません。

Helm チャートの `values.yaml` ファイルで、永続化を有効にし、ボリュームサイズを設定します。この例では、100 GB のバッファを保持するために、各 Worker に対して 120 GiB のボリュームをプロビジョニングします。

```yaml
persistence:
  enabled: true
  storageClassName: "<STORAGE_CLASS>"
  accessModes:
    - ReadWriteOnce
  size: 120Gi
  retentionPolicy:
    whenScaled: Retain
    whenDeleted: Retain
```

### ボリュームのサイズ設定 {#size-the-volume}

ファイルシステムのオーバーヘッドに必要な容量を確保するため、ボリュームをバッファサイズより少なくとも 20% 大きくします。宛先のバッファサイズには 10 進数のギガバイト (GB) を使用しますが、ボリュームサイズには 2 進数のギビバイト (GiB) を使用します。例えば、100 GB のバッファに合わせてボリュームのサイズを設定する場合: 

1. バッファサイズを GiB に変換します。1 GB は 10<sup>9</sup> バイト、1 GiB は 2<sup>30</sup> バイトなので、約 0.931 を掛けます: 

   $$\text"100 GB" × 0.931 ≈ \text"93 GiB"$$

1. ファイルシステムのオーバーヘッドとして 20% を追加します: 

   $$\text"93 GiB" × 1.2 ≈ \text"112 GiB"$$

`values.yaml` の例にある 120 GiB のボリュームは、この最小要件を満たしています。

### StorageClass を選択 {#choose-a-storageclass}

Amazon Elastic Block Store (EBS)、Google Compute Engine Persistent Disk、Azure Disk など、ネットワークストレージを基盤とする StorageClass を使用します。ネットワークストレージを基盤とする永続ボリュームは特定のノードに結び付けられていないため、ノードが削除されても保持されます。Kubernetes が Worker ポッドを再スケジュールすると、ボリュームは新しいポッドに再接続され、バッファリングされたイベントは保持されます。

### 保持ポリシーを設定 {#set-the-retention-policy}

`persistence.retentionPolicy` 設定は、StatefulSet がスケールダウンまたは削除されたときに、Worker の永続ボリューム要求 (PVC) に何が起こるかを制御します。デフォルトでは、Kubernetes は PVC を保持します。

`whenScaled: Retain`
: Worker がスケールダウンされたときに、その Worker の PVC とそこにバッファリングされたイベントを保持します。

`whenScaled: Delete`
: Worker がスケールダウンされたときに、その Worker の PVC とそこにバッファリングされたイベントを削除します。

`whenDeleted: Retain`
: StatefulSet が削除されたときに、すべての Worker の PVC とそこにバッファリングされたイベントを保持します。

`whenDeleted: Delete`
: StatefulSet が削除されたときに、すべての Worker の PVC とそこにバッファリングされたイベントを削除します。

スケールダウン後に保持された PVC 上のイベントについては、[スケーリングとバッファリングされたデータ](#scaling-and-buffered-data)のセクションを参照してください。

この設定は、ノードが取り除かれたときに永続ボリュームがどうなるかには影響しません。詳細については、[PersistentVolumeClaim の保持][9] を参照してください。

### デフォルトのポッド管理ポリシーを維持 {#keep-the-default-pod-management-policy}

Datadog では、永続ボリュームを使用する場合、Helm チャートのデフォルトの `podManagementPolicy: Parallel` 設定を維持することを推奨しています。

`podManagementPolicy` を `OrderedReady` に設定すると、Worker ポッドでボリュームのマルチアタッチエラーが発生する頻度が減少します。ただし、終了中のレプリカがグレースフルシャットダウンを完了するまで StatefulSet のスケールアップも妨げられるため、イベントの急増に対するパイプラインの応答が遅くなります。

`Parallel` 設定では、永続ボリュームが以前のノードから切り離される前に Kubernetes が再スケジュールされた Worker ポッドを新しいノードに割り当てると、そのポッドで一時的にボリュームのマルチアタッチエラーが発生する場合があります。ポッドは自動的に復旧します。詳細については、[Kubernetes で永続性を使用する場合のマルチアタッチエラー][10]を参照します。

## 送信先バッファの設定{#configure-the-destination-buffer}

耐久性のあるバッファリングが必要な各送信先で、ディスクバッファを設定します。Observability Pipelines UI で、送信先の [**Buffering Options**](バッファリングオプション)を有効にし、以下を設定します。

[- **Buffer type**](バッファの種類): [Disk](ディスク)
[- **Buffer size**](バッファサイズ): 計算で求めた Worker あたりのサイズ
[- **Behavior on full buffer**](バッファがいっぱいになったときの動作): [Block](ブロック)

API または Terraform でパイプラインを管理している場合、100 GB のバッファに対する送信先のバッファ設定は次の形式になります。

{{< tabs >}}
{{% tab "API" %}}

```json
"buffer": {
  "type": "disk",
  "max_size": 100000000000,
  "when_full": "block"
}
```

{{% /tab %}}
{{% tab "Terraform" %}}

```hcl
buffer {
  disk {
    max_size  = 100000000000
    when_full = "block"
  }
}
```

{{% /tab %}}
{{< /tabs >}}

`max_size` の値はバイト単位です。`when_full` が `block` に設定されている場合、バッファがいっぱいになると、イベントを破棄する代わりにバックプレッシャーが上流に伝播されます。`block` と `drop_newest` のトレードオフについては、[バッファがいっぱいになったときの動作の選択][8]を参照します。

## シャットダウン時間制限の設定{#set-the-shutdown-time-limit}

ロールアウトやスケールダウンなどで Worker ポッドが停止されると、Worker は新しいイベントの受け入れを停止し、バッファ内のイベントを送信先に送信します。シャットダウンの全手順については、[正常なシャットダウンとバッファ内イベントの送信][11]を参照します。

ポッドの `terminationGracePeriodSeconds` 設定は、Kubernetes がポッドを停止するまで待機する時間を制御します。この期間が終了した時点で Worker がまだドレイン中の場合、Kubernetes はポッドを停止し、残りのイベントは永続ボリュームに残ります。

チャートの `values.yaml` ファイルで `terminationGracePeriodSeconds` を設定します。デフォルトは 70 秒です。チャートは、Worker のドレイン制限である `DD_OP_GRACEFUL_SHUTDOWN_LIMIT_SECS` を、`terminationGracePeriodSeconds` より 10 秒短く設定します。環境変数を個別に設定する必要はありません。デフォルト設定では、Worker のドレイン時間は 60 秒です。

大きなディスクバッファの場合、ドレインに 60 秒以上かかることがあります。Worker に必要な時間を推定するには、環境内のドレインスループットを測定し、次のように計算します: 

$$\text"ドレイン時間 (秒)" = {\text"バッファサイズ (MB)"} / {\text"ドレインスループット (MB/s)"}$$

$$\text"terminationGracePeriodSeconds" = \text"ドレイン時間" × \text"安全係数" + \text"10 秒"$$

安全係数 (1.2 など) は、ドレインが測定時よりも遅い場合に備えて余裕を持たせるためのものです。追加の 10 秒は、`terminationGracePeriodSeconds` と Worker のドレイン制限との差を考慮したもので、これにより Worker はドレイン時間を完全に確保できます。

### シャットダウン時間制限の例 {#shutdown-time-limit-example}

この例では、Worker が 100 GB (100,000 MB) のバッファを 120 MB/s でドレインし、安全係数が 1.2 の場合を示します。

1. ドレイン時間を計算します: 

   $$\text"100,000 MB" / {\text"120 MB/s"} ≈ \text"833 seconds"$$

1. ドレイン時間に安全係数を掛け、10 秒を加算します: 

   $$\text"833 seconds" × 1.2 + 10 ≈ \text"1,010 seconds"$$

1. `terminationGracePeriodSeconds` を少なくとも 1,010 秒に設定します: 

   ```yaml
   terminationGracePeriodSeconds: 1010
   ```

   これにより、Worker は 1,000 秒かけてドレインできます。

## スケーリングとバッファリングされたデータ {#scaling-and-buffered-data}

Kubernetes は、StatefulSet 内の各ポッドに、ポッド名の一部となる固定の[序数インデックス][12]を割り当てます。例えば、3 つのレプリカを持つ StatefulSet には、`opw-observability-pipelines-worker-0`、`opw-observability-pipelines-worker-1`、`opw-observability-pipelines-worker-2` という名前のポッドがあります。各ポッドは独自の PVC を持っています。

- **スケールアップ**: Kubernetes は次の序数を持つポッドを作成し、各新しいポッドに PVC をアタッチします。
- **スケールダウン**: Kubernetes は、最も高い序数を持つポッドから順に削除します。`persistence.retentionPolicy.whenScaled` が `Delete` に設定されていない限り、それらの PVC は保持されます。

ディスクバッファが完全にドレインされる前にポッドが削除された場合、残りのイベントは保持された PVC 上に残ります。これらのイベントは、StatefulSet がその序数までスケールアップされるまで送信されません。その後、Kubernetes は同じ PVC を新しいポッドに再アタッチし、Worker がバッファをドレインします。

**注**: 処理量が一時的に急増した後など、StatefulSet がその序数まで二度とスケールアップされない場合、イベントはボリューム上に無期限に残ります。

{{< img src="observability_pipelines/guide/draining_worker_scale_down.png" alt="スケールダウン時に Worker がバッファをドレインするフローチャート。PVC に残されたイベントは、再びスケールアップした後に送信されます。" style="width:75%;" >}}

イベントが残される可能性を減らすには、Worker がバッファをドレインできるように、シャットダウンの制限時間を十分に長く設定します。[シャットダウン時間制限の設定](#set-the-shutdown-time-limit)セクションを参照します。

## バッファの監視{#monitor-your-buffers}

ディスクバッファを監視するには、以下の[パイプライン使用状況のメトリクス][13]を使用します。

`pipelines.data_dir_available_bytes`
: Worker がバッファを保存するボリューム上の空き容量。

`pipelines.data_dir_capacity_bytes`
: Worker がバッファを保存するボリューム上の合計容量。

`pipelines.buffer_size_events`
: 送信先のバッファ内にあるイベント数。

`pipelines.buffer_size_bytes`
: 送信先のバッファ内にあるバイト数。

バッファサイズのメトリクスに関する詳細は、[バッファのメトリクス][14]を参照します。

ディスクバッファを格納しているボリュームの容量が不足すると、部分的な書き込みによってバッファが破損します。Worker は繰り返し復旧を試みて `Disk buffer writer has encountered an unrecoverable error` をログに記録し、最終的にポッドは `CrashLoopBackOff` に入ります。復旧するには PVC を手動で削除する必要がありますが、これにより PVC 上にバッファリングされたすべてのイベントが破棄されます。

ボリュームの容量不足を防ぐため、単位変換を考慮した上で、バッファサイズよりも少なくとも 20% 大きくします。詳細は [ボリュームのサイズ設定](#size-the-volume)を参照します。また、`pipelines.data_dir_available_bytes` が `pipelines.data_dir_capacity_bytes` の 20% を下回ったときにアラートを出す[モニターを設定][15]します。

## 保持されたボリュームに残っているイベントの復旧{#recover-events-left-on-a-retained-volume}

Worker がスケールダウンされたときにバッファにイベントが残っていたかどうかを確認するには、`pipelines.buffer_size_events` を `host` でグラフ化します。`host` タグはポッド名です。ホストが報告を停止する前にメトリクスが `0` を報告していた場合、ポッドが終了した時点でバッファは空でした。

バッファが空でなかった場合は、残りのイベントを送信先に送信します: 

1. StatefulSet をスケールアップして、そのポッドの序数を含めます。例えば、Helm チャートのオートスケーリングを使用している場合は、一時的に `autoscaling.minReplicas` を増やします。
1. そのホストの `pipelines.buffer_size_events` が `0` に達するまで待機します。
1. StatefulSet をスケールダウンします。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/
[2]: /ja/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#destination-buffers
[3]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml
[4]: /ja/observability_pipelines/configuration/install_the_worker/?platform=kubernetes
[5]: https://kubernetes.io/docs/concepts/storage/storage-classes/
[6]: https://docs.aws.amazon.com/eks/latest/userguide/storage.html
[7]: https://kubernetes-csi.github.io/docs/drivers.html
[8]: /ja/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#choosing-buffer-on-full-behavior
[9]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/#persistentvolumeclaim-retention
[10]: /ja/observability_pipelines/monitoring_and_troubleshooting/troubleshooting/#multi-attach-error-when-using-persistence-on-kubernetes
[11]: /ja/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#graceful-shutdown-and-draining
[12]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/#ordinal-index
[13]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#process-metrics
[14]: /ja/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#buffer-metrics
[15]: /ja/monitors/types/metric/
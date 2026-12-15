---
aliases:
- /ja/cloudprem/operate/durable_autoscaling/
- /ja/byoc-logs/operate/durable_autoscaling/
description: BYOC Logs エンジンが利用できない場合や、ログを十分な速さで受け付けられない場合にログを保持できるよう、永続ディスクバッファを設定します。
further_reading:
- link: /byoc-logs/operate/sizing/
  tag: ドキュメント
  text: クラスターのサイジング
- link: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/
  tag: ドキュメント
  text: Observability Pipelines のバッファリングとバックプレッシャー
- link: /byoc-logs/operate/monitoring/
  tag: ドキュメント
  text: BYOC Logs の監視
title: 耐久性のある BYOC Logs 取り込みのためのディスクバッファの設定
---
{{< jqmath-vanilla >}}

{{< img src="cloudprem/operate/disk-buffer-durability.svg" alt="Observability Pipelines のディスクバッファと BYOC Logs エンジンを使用した、耐久性のある BYOC Logs 取り込みの図。" style="width:100%;" >}}

## 概要 {#overview}

BYOC Logs は、Observability Pipelines と BYOC Logs エンジンを組み合わせたものです。Observability Pipelines Workers は、BYOC Logs エンジンが利用できない場合や、受信レートに追いつけない場合に、ログを永続ディスクバッファに保存できます。これにより、ログを即座に破棄することなく、取り込みパスが回復するまでの時間を確保できます。

耐久性のあるセットアップには、4 つの要素があります。

- 保持したいバックログに対応できる十分なバッファ容量
- BYOC Logs 送信先でのディスクバッファリング
- 各 Worker のバッファ用の永続ボリューム
- 終了する Worker がバッファ内のログを送信し終えるための十分な時間

## 始める前に {#before-you-begin}

このガイドでは、以下の構成で BYOC Logs がデプロイされていることを前提としています。

- [BYOC Logs 送信先][1] が設定された Observability Pipelines
- [BYOC Logs エンジンデプロイメント][2]

## ディスクバッファのサイズを決める {#size-the-disk-buffer}

まず、BYOC Logs エンジンが利用できない場合に、Worker がログをどれだけの期間保持する必要があるかを決めます。次に、予想されるバックログを、稼働し続ける Worker の最小台数で分担できます。

例えば、総イングレスが 50 TB/日、Worker が 25 台、BYOC Logs エンジンの停止時間が 1 時間の場合を考えます。

1. **合計バックログ:** `50 TB × 1 hour ÷ 24 hours = 2.08 TB`
2. **Worker あたりのバッファ:** `2.08 TB ÷ 25 Workers ≈ 83 GB`

結果を切り上げることで、より長いインシデントやより高いイングレスレートに対応できる容量が確保されます。各 Worker に 100 GB のバッファがある場合、25 台の Worker で合計 2.5 TB のバッファ容量が得られます。これにより、50 TB/日のレートで約 1.2 時間分のログが保持されます。

## ディスクバッファの設定 {#disk-buffer-configuration}

Observability Pipelines UI または API を使用して BYOC Logs 送信先を編集する際、以下のバッファリングオプションを利用できます。

- **[Buffer type](バッファタイプ)**: [Disk](ディスク)
- **[Buffer size](バッファサイズ)**: 計算で求めた Worker あたりの容量
- **[Behavior on full buffer](バッファがいっぱいになったときの動作)**: [Block](ブロック)

25 台の Worker を使用する例では、送信先の設定は以下のようになります。

```json
"buffer": {
  "type": "disk",
  "max_size": 100000000000,
  "when_full": "block"
}
```

`max_size` の値はバイト単位で表されます (100 GB = 100,000,000,000 バイト)。バッファがいっぱいになると、`block` は Worker がログを破棄するのを防ぎ、バックプレッシャーを上流のアプリケーションに伝播させます。

## バッファの永続ストレージ {#persistent-storage-for-the-buffer}

デプロイ方法に合わせて設定を選択します。Observability Pipeline のバッファサイズは、Worker のボリュームサイズとは独立して設定します。

### Helm {#helm}

ディスクバッファリングの耐久性が確保されるのは、ストレージが Worker ポッドよりも長く存続する場合のみです。100 GB のバッファの例では、以下の Helm 値により、各 Worker に 120 GiB (約 129 GB) の永続ボリュームが割り当てられます。余分な容量により、バッファサイズを超える余裕が確保されます。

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

永続ボリュームは、Worker ポッドが再起動した場合でもバッファリングされたログを保持します。`Retain` ポリシーにより、Worker がスケールダウンされたり StatefulSet が削除されたりしたときにもボリュームが保持されます。

### Datadog Operator {#datadog-operator}

`DatadogBYOCCluster` の場合は、`spec.components.pipelines` の対応するエントリでストレージを設定します。同じ 100 GB のバッファに対して、以下のエントリは 120 GiB の永続ストレージを要求し、シャットダウンに 3600 秒の猶予を与えます。

```yaml
spec:
  components:
    pipelines:
      - name: default
        pipelineID: "<PIPELINE_ID>"
        replicas: 2
        ports:
          - name: otlp-grpc
            port: 4317
        terminationGracePeriodSeconds: 3600
        storage:
          volumeClaimTemplate:
            spec:
              accessModes:
                - ReadWriteOnce
              storageClassName: "<STORAGE_CLASS>"
              resources:
                requests:
                  storage: 120Gi
```

これらの設定を既存のエントリにマージし、その名前、パイプライン ID、ソースポート、その他の設定、および他のパイプラインエントリを保持します。Worker を作成する前に、ストレージ要件を選択します。完全な `byoc-cluster.yaml` マニフェストを適用し、その PVC がバインドされていることを確認します。パイプラインのディスクバッファは Datadog で個別に設定します。PVC を作成しても、送信先のバッファリングは有効になりません。

## シャットダウン前の Worker のドレイン {#draining-workers-before-shutdown}

Operator デプロイメントの場合は、`spec.components.pipelines` の対応するエントリで `terminationGracePeriodSeconds` を設定します。スタンドアロンの Worker Helm デプロイメントの場合は、Worker の values ファイルで設定します。

スケールダウンやロールアウトの間、Worker は新しいログの受け入れを停止し、バッファリングされたログを BYOC Logs エンジンに送信します。バッファが空になる前に Worker が終了した場合、ログは永続ボリューム上に残り、代替の Worker がそのボリュームを再アタッチするまで保持されます。

`terminationGracePeriodSeconds` 設定は、Kubernetes がポッドを終了するまで待機する時間を制御します。これにより、Worker は終了する前にバッファを空にする時間を確保できます。

この制限は、バッファの排出に使える時間を決定します。必要な時間は、環境内で測定された排出スループットから推定できます。

$$\text"drain time" = {\text"buffer size (MB)"} / {\text"drain throughput (MB/s)"}$$

$$\text"termination grace period" = \text"drain time" × \text"safety factor"$$

100 GB のバッファを 120 MB/s で排出する Worker の場合、安全係数 `1.2` を適用すると、次のようになります。

1. **排出時間:** `100,000 MB ÷ 120 MB/s ≈ 833 seconds`
2. **終了猶予期間:** `833 seconds × 1.2 ≈ 1000 seconds`

推定値は約 1000 秒ですが、この例では余裕を持たせるためにシャットダウン制限を 3600 秒に設定しています:

```yaml
terminationGracePeriodSeconds: 3600
```

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/observability_pipelines/destinations/datadog_byoc_logs/
[2]: /ja/byoc-logs/install/
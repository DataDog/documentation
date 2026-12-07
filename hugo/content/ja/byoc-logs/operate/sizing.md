---
aliases:
- /ja/cloudprem/configure/cluster_sizing/
- /ja/cloudprem/operate/sizing/
description: BYOC Logs のクラスターサイジング
further_reading:
- link: /byoc-logs/configure/ingress/
  tag: ドキュメント
  text: BYOC Logs のイングレス構成
- link: /byoc-logs/configure/pipelines/
  tag: ドキュメント
  text: BYOC Logs のログ処理構成
- link: /byoc-logs/introduction/architecture/
  tag: ドキュメント
  text: BYOC Logs のアーキテクチャ
title: クラスターサイジング
---
{{< jqmath-vanilla >}}

## 概要 {#overview}

BYOC (Bring Your Own Cloud) Logs クラスターのサイズを次の 3 ステップで決定します。

1. 1日あたりの取り込み量をTB/日単位で見積もります。
2. そのデータ量に適した[スターター構成](#starter-configurations)を選択します。
3. クラスターを監視し、レプリカ数とポッドサイズを調整します。

サーチャーの容量は、取り込み量だけでなく、クエリの同時実行数、クエリの複雑さ、スキャンされるデータ量に依存します。

これらの推奨事項は、AWS M6インスタンスタイプで使用されているような最新のx86 CPU、または他のクラウドプロバイダーの同等のCPUを前提としています。AWS GravitonのようなARMベースのCPUは、同等のスループットでより優れたコスト効率を提供する可能性があります。

## スターター構成 {#starter-configurations}

以下の合計値を出発点として使用します。

- **インデクサー:**1 日あたり 1 TB につき 2 vCPU
- **コンパクター:**1 日あたり 2 TB につき 1 vCPU
- **サーチャー:**インデクサーの vCPU 合計の約 2 倍。分析負荷の高いワークロードでは、表に示されている値の最大2倍が必要になる場合があります。

オブジェクトストレージの合計は、30日間の保持期間と6倍の圧縮率を前提としています。

|   1日あたりのデータ量 |  インデクサー | コンパクター |  サーチャー | オブジェクトストレージ |
|---------------:|----------:|-----------:|-----------:|---------------:|
|   **1 TB/日** |   2 vCPU |   0.5 vCPU |    4 vCPU |          ~5 TB |
|  **10 TB/日** |  20 vCPU |     5 vCPU |   40 vCPU |         ~50 TB |
| **100 TB/日** | 200 vCPU |    50 vCPU |  400 vCPU |        ~500 TB |

各ポッドの推奨サイズ

| 1 日あたりのデータ量        | インデクサー        | コンパクター      | サーチャー        |
|---------------------|----------------:|----------------:|-----------------:|
| **1日あたり30 TBまで** |  4 vCPU、16 GB |  4 vCPU、16 GB |  16 vCPU、64 GB |
| **1日あたり30 TB超** |  8 vCPU、32 GB |  8 vCPU、32 GB | 64 vCPU、256 GB |

<div class="alert alert-info">
<strong>請求とプロビジョニングの比較:</strong> プロビジョニングされたvCPUと請求対象のvCPUは異なります。本番環境のクラスターは、インジェストと検索の急増に対応できるよう、意図的に過剰なプロビジョニングが行われています。請求に関するガイダンスについては、Datadogの担当者にお問い合わせください。
</div>

## 各コンポーネントのサイズ設定 {#size-each-component}

スターター構成をコンポーネントごとに調整します。各コンポーネントの役割については、[アーキテクチャ][2]を参照してください。

### インデクサー {#indexers}

- **パフォーマンス:** 1日あたり1 TBにつき2 vCPU
- **メモリ:** 1 vCPUあたり4 GB RAM
- **ストレージタイプ:** ライトアヘッドログ用のネットワーク接続型ブロックストレージ。[インデクサーの永続ストレージを構成する][3]を参照してください。

{{% collapse-content title="イベント数によるサイジング" level="h4" expanded=false %}}
1 日あたりのイベント数はわかっていても、バイト単位のデータ量が不明な場合は、次の式で推定します。

$$\text"1日のボリューム (TB)" = {\text"1日のイベント数" × \text"平均イベントサイズ (バイト)"} / 10^{12}$$

例えば、1日あたり10億イベントで、平均サイズが1 KBの場合：

`1,000,000,000 × 1,000 / 1,000,000,000,000 = 1 TB/day`

一般的なログイベントのサイズは、500バイト（短いsyslog）から2～3 KB（Kubernetesタグ付きのJSON）の範囲です。正確な平均値を得るために、ログの代表的なサンプルを測定します。
{{% /collapse-content %}}

### コンパクター {#compactors}

- **パフォーマンス:** 1日あたり2 TBにつき1 vCPU
- **メモリ:** 1 vCPUあたり4 GB RAM
- **ストレージタイプ:** ローカルSSD。AWS M8gd のようなローカル SSD を搭載したインスタンスを使用します。

### サーチャー {#searchers}

サーチャーのサイズは、取り込み量だけでなく、想定される検索ワークロードに合わせて決定します。初期の目安として、インデクサーのvCPU合計の約2倍にします。

- **パフォーマンス:** タームクエリ（`status:error AND message:exception`）は通常、ワイルドカード検索やイベント全体の検索よりもCPU使用量が少なくなります。集計クエリには、より多くのCPUとメモリが必要です。
- **メモリ:** サーチャーvCPUあたり4 GBのRAM。同時に多数の集計リクエストが発生すると予想される場合は、RAM を多めに割り当てます。

検索レイテンシが高い場合は、サーチャーのレプリカを追加するか、ポッドあたりのメモリを増やします。[クエリパターンに基づいたサーチャーのスケール][4]を参照してください。

### その他のサービス {#other-services}

これらの軽量コンポーネントには、以下のリソースを割り当てます。

| サービス | vCPU | RAM | レプリカ |
|---------|-------|-----|----------|
| **コントロールプレーン** | 2 | 4 GB | 1 |
| **メタストア** | 2 | 4 GB | 2 |
| **ジャニター** | 2 | 4 GB | 1 |

### PostgreSQL database {#postgresql-database}

- **インスタンスサイズ:** ほとんどのユースケースでは、1 vCPUおよび4 GBのRAMを備えたPostgreSQLインスタンスで十分です。
- **Amazon RDS** では、`t4g.medium` インスタンスタイプから開始します。
- **高可用性:** 1つのスタンバイレプリカを使用してマルチAZデプロイメントを有効にします。

メタストアデータベースで自動バックアップを有効にします。[メタストアデータベースでの自動バックアップの有効化][5]を参照してください。

### オブジェクトストレージ {#object-storage}

BYOC Logsは、ログデータを圧縮してインデックスを作成してから、オブジェクトストレージに保存します。圧縮率は通常5倍から8倍であり、これは1日あたり1TBの取り込みに対して約125〜200GBの保存量に相当します。

$$\text"Stored data per day" = {\text"Daily volume"} / {\text"compression ratio"}$$

$$\text"Total storage" = \text"Stored data per day" × \text"retention period (days)"$$

<div class="alert alert-info">
アクティブなデータには、標準ティアのオブジェクトストレージ(S3 Standard や GCS Standard など)を使用します。S3 Infrequent AccessやGCS Nearlineなどの低コストティアは、BYOC Logsでの使用が検証されていません。
</div>

PUTリクエストのボリュームとコストを見積もるには、[オブジェクトストレージリクエストの見積もり][6]を参照してください。

## Helmチャートのサイジングティア {#helm-chart-sizing-tiers}

これらのプリセットはHelmデプロイメントに適用されます。`DatadogBYOCCluster`については、代わりに[Operatorリソース構成](#operator-resource-configuration)のセクションを参照してください。

`indexer.podSize` と `searcher.podSize` を、[スターター構成](#starter-configurations)のポッドごとの CPU とメモリに合わせて設定します。デフォルトは `xlarge` です。各プリセットでは、インジェストキューと検索キャッシュのサイズも設定されます。

| `podSize` | CPU | メモリ |
|---|---:|---:|
| `large` | 2 | 8Gi |
| `xlarge` | 4 | 16Gi |
| `2xlarge` | 8 | 32Gi |
| `4xlarge` | 16 | 64Gi |
| `6xlarge` | 24 | 96Gi |
| `8xlarge` | 32 | 128Gi |

{{% collapse-content title="実際の Kubernetes リクエスト" level="h3" expanded=false %}}
各 `podSize` は、kube-system、DaemonSets、アドオンのための余地を残すため、公称 CPU およびメモリよりも少ないリソースを要求します。予約量は [GKE ノード予約計算](https://docs.cloud.google.com/kubernetes-engine/docs/concepts/plan-node-sizes#resource_reservations)に従い、さらに DaemonSets とアドオン用にノードあたり CPU 250m とメモリ 512Mi を確保します。

| `podSize` | 実際の CPU リクエスト | 実際のメモリリクエスト/制限 |
|---|---:|---:|
| `large` | 1600m | 5700Mi |
| `xlarge` | 3600m | 13100Mi |
| `2xlarge` | 7600m | 28500Mi |
| `4xlarge` | 15600m | 59300Mi |
| `6xlarge` | 23600m | 90100Mi |
| `8xlarge` | 31600m | 120900Mi |

```text
Actual CPU request = (nominal pod CPU - Kubernetes system CPU reservation - 250m), rounded down to the nearest 100m
Actual memory request/limit = (nominal pod memory - Kubernetes system memory reservation - 512Mi), rounded down to the nearest 100Mi
```
{{% /collapse-content %}}

完全な構成については、[Helm チャートのサイジングマップ][1]を参照してください。

## Operator リソース構成 {#operator-resource-configuration}

Datadog Operator を使用して、`DatadogBYOCCluster` リソースの CPU リクエスト、メモリリクエストと制限、レプリカ、およびストレージを設定します。Operator は、メモリ制限とディスク容量からエンジンキャッシュとキューの設定を導き出します。クラスターの容量を選択し、その Kubernetes ノードをプロビジョニングします。

コンポーネントのリソースまたはレプリカ数が省略された場合、Operator は以下のデフォルト値を適用します: 

| コンポーネント | ポッドあたりの CPU リクエスト | ポッドあたりのメモリリクエストと制限 | レプリカ |
|---|---:|---:|---:|
| Indexer | `4` | `16Gi` | `2` |
| Searcher | `4` | `16Gi` | `2` |
| Metastore | `2` | `4Gi` | `2` |
| Control plane | `2` | `4Gi` | `1` |
| Janitor | `2` | `4Gi` | `1` |
| 各パイプラインの Workers | `2` | `4Gi` | `2` |

[インストール例][7]では、Metastore、Indexer、Searcher、Compactor、および Worker のレプリカ数を明示的に 1 に設定しています。必須コンポーネントにはデフォルトのリソースを使用し、Compactor には 4 CPU と 16 GiB のメモリを明示的に要求しています。合計は 20 CPU と 64 GiB のメモリであり、これには Operator、Agent、および Kubernetes のオーバーヘッドは含まれません。本番環境のリソースとレプリカ数を選択するには、[スターター構成](#starter-configurations)の推奨事項を使用します。

例えば、次のようにリソース設定を既存のコンポーネントにマージします: 

```yaml
spec:
  components:
    indexer:
      replicas: 2
      resources:
        requests:
          cpu: "4"
          memory: 16Gi
        limits:
          memory: 16Gi
      storage:
        volumeClaimTemplate:
          spec:
            accessModes:
              - ReadWriteOnce
            storageClassName: "<STORAGE_CLASS>"
            resources:
              requests:
                storage: 250Gi
```

マニフェスト内の他の必須フィールドを保持したまま、`kubectl apply -f byoc-cluster.yaml` を実行します。ワークロードを作成する前に、ストレージ要件を設定します。作成後にボリューム要求テンプレートを変更しても、そのボリュームのサイズは変更されません。

明示的なストレージ設定がない場合、Indexer と Worker はクラスターのデフォルトの StorageClass を使用して 30 GiB の永続ボリュームを要求します。Searcher はデフォルトで `emptyDir` を使用します。取り込みの耐久性とキャッシュの要件を満たすために、これらのデフォルト値を上書きします。[永続的な Worker バッファー][8]および [CRD リファレンス][9]を参照してください。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/helm-charts/blob/main/charts/cloudprem/sizing-map.yaml
[2]: /ja/byoc-logs/introduction/architecture/
[3]: /ja/byoc-logs/operate/best_practices/#configure-persistent-storage-for-indexers
[4]: /ja/byoc-logs/operate/best_practices/#scale-searchers-based-on-your-query-patterns
[5]: /ja/byoc-logs/operate/best_practices/#enable-automated-backups-on-your-metastore-database
[6]: /ja/byoc-logs/operate/object_storage_requests/
[7]: /ja/byoc-logs/install/datadog_operator/
[8]: /ja/byoc-logs/operate/disk_buffer_durability/
[9]: /ja/containers/datadog_operator/crd_byoccluster/
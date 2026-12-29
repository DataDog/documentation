---
aliases:
- /ja/cloudprem/configure/cluster_sizing/
- /ja/cloudprem/operate/sizing/
description: BYOC for Logs のクラスターサイジングについて学ぶ
further_reading:
- link: /byoc-logs/configure/ingress/
  tag: ドキュメント
  text: BYOC for Logs Ingress を構成する
- link: /byoc-logs/configure/pipelines/
  tag: ドキュメント
  text: BYOC for Logs でのログ処理を構成する
- link: /byoc-logs/introduction/architecture/
  tag: ドキュメント
  text: BYOC for Logs のアーキテクチャについて詳しく学ぶ
title: クラスターサイジング
---
{{< jqmath-vanilla >}}

## 概要 {#overview}

BYOC (Bring Your Own Cloud) for Logs クラスターのサイズを 3 つのステップで決定します。

1. 1 日あたりの取り込みボリュームを TB/日で推定します。
2. そのボリュームに適した [スターター構成](#starter-configurations)を選択します。
3. クラスターを監視し、レプリカ数とポッドサイズを調整します。

Searcher の容量は、取り込みボリュームだけでなく、クエリの同時実行数、クエリの複雑さ、スキャンされるデータ量に依存します。

これらの推奨事項は、AWS M6 インスタンスタイプで使用されているような最新の x86 CPU、または他のクラウドプロバイダーの同等の CPU を前提としています。AWS Graviton のような ARM ベースの CPU は、同等のスループットでより優れたコスト効率を提供する可能性があります。

## スターター構成 {#starter-configurations}

これらの合計を出発点として使用します。

- **インデクサー:** 1 TB/日あたり 2 vCPU
- **コンパクター:** 2 TB/日あたり 1 vCPU
- **サーチャー:** インデクサーの vCPU 合計の約 2 倍。分析負荷の高いワークロードでは、表に示されている値の最大2倍が必要になる場合があります。

オブジェクトストレージの合計は、30 日間の保持期間と 6 倍の圧縮率を前提としています。

|   日次ボリューム |  インデクサー | コンパクター |  サーチャー | オブジェクトストレージ |
|---------------:|----------:|-----------:|-----------:|---------------:|
|   **1 TB/日** |   2 vCPU |   0.5 vCPU |    4 vCPU |          ~5 TB |
|  **10 TB/日** |  20 vCPU |     5 vCPU |   40 vCPU |         ~50 TB |
| **100 TB/日** | 200 vCPU |    50 vCPU |  400 vCPU |        ~500 TB |

各ポッドの推奨サイズ

| 日次ボリューム        | インデクサー        | コンパクター      | サーチャー        |
|---------------------|----------------:|----------------:|-----------------:|
| **30 TB/日以下** |  4 vCPU、16 GB |  4 vCPU、16 GB |  16 vCPU、64 GB |
| **30 TB/日超** |  8 vCPU、32 GB |  8 vCPU、32 GB | 64 vCPU、256 GB |

<div class="alert alert-info">
<strong>課金とプロビジョニング:</strong> プロビジョニングされた vCPU と課金対象の vCPU は異なります。本番環境のクラスターは、インジェストと検索の急増に対応できるよう、意図的に過剰なプロビジョニングが行われています。課金に関する案内については、Datadog の担当者にお問い合わせください。
</div>

## 各コンポーネントのサイズ設定 {#size-each-component}

スターター構成をコンポーネントごとに調整します。各コンポーネントの役割については、[アーキテクチャ][2] を参照します。

### インデクサー {#indexers}

- **パフォーマンス:** 1 TB/日あたり 2 vCPU
- **メモリ:** 1 vCPU あたり 4 GB RAM
- **ストレージタイプ:** ライトアヘッドログ用のネットワーク接続ブロックストレージ。[インデクサーの永続ストレージを構成する][3] を参照します。

{{% collapse-content title="イベント数によるサイジング" level="h4" expanded=false %}}
1 日のイベント数はわかっているがバイト単位のボリュームが不明な場合は、次の式を使用して推定します。

$$\text"1日のボリューム (TB)" = {\text"1日のイベント数" × \text"平均イベントサイズ (バイト)"} / 10^{12}$$

例えば、1 日あたり 10 億イベントで平均サイズが 1 KB の場合: 

`1,000,000,000 × 1,000 / 1,000,000,000,000 = 1 TB/day`

一般的なログイベントのサイズは、500 バイト (短い syslog) から 2～3 KB (Kubernetes タグ付きの JSON) の範囲です。正確な平均値を得るために、ログの代表的なサンプルを測定します。
{{% /collapse-content %}}

### コンパクター {#compactors}

- **パフォーマンス:** 2 TB/日あたり 1 vCPU
- **メモリ:** 1 vCPU あたり 4 GB RAM
- **ストレージタイプ:** ローカル SSD。AWS M8gd のようなローカル SSD を搭載したインスタンスを使用します。

### サーチャー {#searchers}

サーチャーのサイズは、取り込み量だけでなく、予想される検索ワークロードに合わせて決定します。開始時の目安は、インデクサーの vCPU 合計の約 2 倍です。

- **パフォーマンス:** タームクエリ (`status:error AND message:exception`) は通常、ワイルドカード検索やイベント全体の検索よりも CPU 使用量が少なくなります。集計クエリには、より多くの CPU とメモリが必要です。
- **メモリ:** サーチャー vCPU あたり 4 GB の RAM。同時に多数の集計リクエストが発生することが予想される場合は、より多くの RAM を割り当てます。

検索レイテンシが高い場合は、サーチャーのレプリカを追加するか、ポッドあたりのメモリを増やします。[クエリパターンに基づいたサーチャーのスケール][4] を参照します。

### その他のサービス {#other-services}

これらの軽量コンポーネントに以下のリソースを割り当てます。

| サービス | vCPU | RAM | レプリカ |
|---------|-------|-----|----------|
| **コントロールプレーン** | 2 | 4 GB | 1 |
| **メタストア** | 2 | 4 GB | 2 |
| **ジャニター** | 2 | 4 GB | 1 |

### PostgreSQL database {#postgresql-database}

- **インスタンスサイズ:** ほとんどのユースケースでは、1 vCPU および 4 GB の RAM を備えた PostgreSQL インスタンスで十分です。
- **Amazon RDS の推奨事項:** Amazon RDS では、`t4g.medium` インスタンスタイプから開始します。
- **高可用性:** 1 つのスタンバイレプリカを使用して Multi-AZ デプロイメントを有効にします。

メタストアデータベースで自動バックアップを有効にします。[メタストアデータベースの自動バックアップを有効にする][5] を参照します。

### オブジェクトストレージ {#object-storage}

BYOC は、ログデータをオブジェクトストレージに保存する前に圧縮およびインデックス作成を行います。圧縮率は通常 5x から 8x であり、これは 1 日あたりに取り込まれる 1 TB に対して約 125-200 GB が保存されることを意味します。

$$\text"Stored data per day" = {\text"Daily volume"} / {\text"compression ratio"}$$

$$\text"Total storage" = \text"Stored data per day" × \text"retention period (days)"$$

<div class="alert alert-info">
アクティブなデータには、標準ティアのオブジェクトストレージ (S3 Standard や GCS Standard など) を使用します。S3 Infrequent Access や GCS Nearline などの低コストティアは、BYOC での使用が検証されていません。
</div>

PUT リクエストの件数とコストを見積もるには、[オブジェクトストレージリクエストの見積もり][6] を参照します。

## Helm チャートのサイジングティア {#helm-chart-sizing-tiers}

これらのプリセットは Helm デプロイメントに適用されます。`DatadogBYOCCluster`については、代わりに [Operator リソース構成](#operator-resource-configuration)セクションを参照します。

`indexer.podSize` と `searcher.podSize` を、[スターター構成](#starter-configurations)のポッドごとの CPU (中央処理装置) とメモリに一致するように設定します。デフォルトは `xlarge` です。各プリセットでは、インジェストキューと検索キャッシュのサイズも設定されます。

| `podSize` | CPU | メモリ |
|---|---:|---:|
| `large` | 2 | 8Gi |
| `xlarge` | 4 | 16Gi |
| `2xlarge` | 8 | 32Gi |
| `4xlarge` | 16 | 64Gi |
| `6xlarge` | 24 | 96Gi |
| `8xlarge` | 32 | 128Gi |

{{% collapse-content title="実際の Kubernetes リクエスト" level="h3" expanded=false %}}
各 `podSize` は、kube-system、DaemonSets、アドオン用の余地を残すため、公称 CPU とメモリより少ない量を要求します。予約量は [GKE (Google Kubernetes Engine) ノード予約計算](https://docs.cloud.google.com/kubernetes-engine/docs/concepts/plan-node-sizes#resource_reservations)に従い、さらに DaemonSets とアドオン用にノードあたり 250m の CPU と 512Mi のメモリが加算されます。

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

構成の全容については、[Helm チャートのサイジングマップ][1]を参照します。

## Operator リソース構成 {#operator-resource-configuration}

Datadog Operator を使用して、`DatadogBYOCCluster` リソースで CPU リクエスト、メモリリクエストと制限、レプリカ数、およびストレージを設定します。Operator は、メモリ制限とディスク容量からエンジンキャッシュとキューの設定を導出します。クラスターの容量を選択し、その Kubernetes ノードをプロビジョニングします。

コンポーネントのリソースやレプリカ数が省略された場合、Operator は以下のデフォルト値を適用します。

| コンポーネント | ポッドあたりの CPU リクエスト | ポッドあたりのメモリリクエストと制限 | レプリカ数 |
|---|---:|---:|---:|
| Indexer | `4` | `16Gi` | `2` |
| Searcher | `4` | `16Gi` | `2` |
| Metastore | `2` | `4Gi` | `2` |
| Control plane | `2` | `4Gi` | `1` |
| Janitor | `2` | `4Gi` | `1` |
| 各パイプラインの Workers | `2` | `4Gi` | `2` |

[インストール例][7]では、メタストア、インデクサー、サーチャー、コンパクター、および Worker のレプリカ数を明示的に 1 に設定しています。必須コンポーネントにはデフォルトのリソースを使用し、コンパクターには 4 CPU と 16 GiB のメモリを明示的に要求しています。合計は 20 CPU と 64 GiB のメモリですが、これには Operator、Agent、および Kubernetes のオーバーヘッドは含まれません。本番環境のリソースとレプリカ数を選択するには、[スターター構成](#starter-configurations)の推奨事項を使用します。

既存のコンポーネントにリソース設定をマージする例: 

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

明示的なストレージ設定がない場合、インデクサーと Worker はクラスターのデフォルトの StorageClass を使用して 30 GiB の永続ボリュームを要求します。サーチャーはデフォルトで`emptyDir`を使用します。取り込みの耐久性とキャッシュの要件を満たすために、これらのデフォルト値を上書きします。[永続的な Worker バッファー][8]と[CRD (カスタムリソース定義) リファレンス][9]を参照します。

## 参考資料 {#further-reading}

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
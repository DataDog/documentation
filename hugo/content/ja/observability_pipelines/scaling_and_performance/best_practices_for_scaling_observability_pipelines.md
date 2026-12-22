---
aliases:
- /ja/observability_pipelines/best_practices_for_scaling_observability_pipelines/
description: 大規模なデプロイメントで Observability Pipelines Worker をスケーリングするための、推奨されるアグリゲーターアーキテクチャ、インスタンスの最適化、およびキャパシティプランニングのプラクティスを学びます。
further_reading:
- link: https://www.datadoghq.com/architecture/op-vm-deployment/
  tag: アーキテクチャセンター
  text: Observability Pipelines VM デプロイメント
- link: https://www.datadoghq.com/architecture/observability-pipelines-kubernetes-deployment/
  tag: アーキテクチャセンター
  text: Kubernetes 向け Observability Pipelines のデプロイメント
- link: https://www.datadoghq.com/architecture/observability-pipelines-a-guide-to-sizing-scaling-and-performance/
  tag: アーキテクチャセンター
  text: 'Observability Pipelines: サイジング、スケーリング、パフォーマンスに関するガイド'
- link: https://www.datadoghq.com/architecture/observability-pipelines-sensitive-data-scanner-optimization/
  tag: アーキテクチャセンター
  text: Observability Pipelines Sensitive Data Scanner の最適化
title: Observability Pipelines スケーリングのベストプラクティス
---
<div class="alert alert-info">
このガイドは、大規模な本番環境レベルのデプロイメントを対象としています。
</div>

## 概要 {#overview}

ほかのサービスと同様に Observability Pipelines Worker をインフラストラクチャーにデプロイし、データのインターセプト、操作、および送信先への転送を行います。各 Observability Pipelines Worker インスタンスは独立して動作するように設計されており、ロードバランシングによってアーキテクチャをスケーリングできます。

このガイドでは、Observability Pipelines Worker を初めて利用する方に推奨されるアグリゲーターパターンについて説明します。具体的には以下のとおりです。

- [アーキテクチャモデルとアプローチ](#architecture)
- [インスタンスの最適化](#optimize-the-instance)を行うことで、Observability Pipelines Worker アグリゲーターを水平方向にスケーリングできます。
- Observability Pipelines Worker の[キャパシティプランニングとスケーリング](#capacity-planning-and-scaling)のためのリソース容量を見積もる際の開始点。

## アーキテクチャ {#architecture}

このセクションでは以下について説明します。

- アーキテクチャモデル:
	- [VM ベースのモデル](#vm-based-architecture)
	- [Kubernetes ベースのモデル](#kubernetes-based-architecture)
- [集中型と分散型のアプローチ](#centralized-vs-decentralized-approach)
- [VM ベースと Kubernetes ベースのアーキテクチャの選択](#choosing-a-vm-based-vs-kubernetes-based-architecture)

### アーキテクチャモデル {#architecture-models}

一般的なアーキテクチャモデルは 2 種類あります。

- **仮想マシンベース (VM ベース) のアーキテクチャ**: ロードバランサーを前面に配置したホストベースのモデル。
- **Kubernetes ベースのアーキテクチャ**: コンテナベースのモデルであり、クラスター外部のソースに対しては、オプションでイングレスコントローラーやロードバランサーを前面に配置できます (クラスター内部のリクエストは Kubernetes サービスが処理します)。

どちらのモデルも、一元化されたアプローチまたは分散型アプローチに適用できます。一元化されたアプローチでは、Worker はデータセンターやリージョンをまたいでグローバルな規模で動作します。分散型アプローチでは、Worker はローカルな規模、つまりデータソースが存在するリージョン、データセンター、またはクラスター内で動作します。多くのデータセンター、リージョン、またはクラウドプロバイダーのアカウントにまたがる大規模な環境では、ハイブリッドモデルが適している場合があります。

一般的に、Datadog では Worker をデータソースのできるだけ近くで運用することを推奨しています。これには管理やインフラストラクチャーのオーバーヘッドが増える可能性がありますが、ネットワーク転送の問題や単一障害点に関する懸念を軽減できます。

どちらのモデルについても、Datadog では Worker を[水平方向][1]にスケーリングして負荷の増加に対応し、高可用性を維持することを推奨しています。これは、マネージドインスタンスグループ (オートスケーリンググループなど) や Pod の水平オートスケーリングを使用して実現できます。

Worker は[垂直方向][2]にスケーリングすることもでき、追加構成なしで追加のコアとメモリを活用できます。Sensitive Data Scanner プロセッサーで多くのルールが有効になっている場合や負荷の高い処理を行うユースケースなど特定のプロセッサーでは、Worker に追加のコアを割り当てることで、並列スレッド実行が可能になり、メリットが得られます。垂直方向にスケーリングする場合、Datadog では、インスタンスのサイズを制限し、合計ボリュームの 33% を超えないように処理することを推奨しています。これにより、ノード障害が発生した場合でも高可用性を維持できます。

#### VM ベースのアーキテクチャ {#vm-based-architecture}

以下のアーキテクチャ図は、ホストベースのアーキテクチャを示しており、ロードバランサーがプッシュベースのソースからのトラフィックを受け入れます。プルベースのソースのみを使用している場合は、ロードバランサーは不要です。図では、Worker は処理ニーズに基づいてスケーリングするマネージドインスタンスグループの一部となっています。詳細については、[Observability Pipelines VM デプロイメント][9]を参照してください。

{{< img src="observability_pipelines/scaling_best_practices/vm-infra.png" alt="マネージドインスタンスグループの一部としての Worker を示す図" style="width:100%;" >}}


#### Kubernetes ベースのアーキテクチャ {#kubernetes-based-architecture}

以下のアーキテクチャ図はコンテナベースのアーキテクチャを示しており、Kubernetes サービスが StatefulSet へのルーターとして機能し、プッシュベースのソースからのトラフィックを受け入れます。クラスターの外部からテレメトリを送信する場合は、[service.type を `LoadBalancer` に設定][3]するか、[イングレスコントローラー][4]をインストールし、ルーティング用に[イングレス][5]を構成します。Worker は StatefulSet の一部として実行され、処理ニーズに基づいて容量を調整するための Pod の水平オートスケーリングをサポートします。VM ベースのアーキテクチャと同様、Worker も垂直方向にスケーリングでき、マルチコアを活用して並列処理を行うことができます。詳細については、[Kubernetes 向け Observability Pipelines のデプロイメント][10]を参照してください。

{{< img src="observability_pipelines/scaling_best_practices/containerized-infra.png" alt="statefulset の一部としての Worker を示す図" style="width:100%;" >}}

### VM ベースと Kubernetes ベースのアーキテクチャの選択 {#choosing-a-vm-based-vs-kubernetes-based-architecture}

次のような場合は、Kubernetes ベースのアーキテクチャを選択します。

- ログソースが Kubernetes クラスター内にあり、分散型アプローチを使用したい場合
- 組織で Kubernetes を多用しており、その扱いに習熟している場合

組織が VM 中心であり、Kubernetes に習熟していない場合は、VM ベースのアーキテクチャを選択します。

どちらのモデルを選択するかは、インフラストラクチャーの観点から、組織がどちらの運用により適しているかによって決まります。各モデルは、Observability Pipelines の主な制約となることが多い CPU 使用率に基づいて自動的にスケーリングできます。詳細については、[インスタンスを最適化する][6]を参照してください。

### 集中型と分散型のアプローチ {#centralized-vs-decentralized-approach}

Datadog では、データソースの可能な限り近くに Worker をデプロイする分散型アプローチを推奨しています。これは、リージョン、クラスター、データセンターなど、データが発生する各場所に Worker を配置することを意味します。分散型モデルは、データ量が多い環境に適しています。その理由は以下のとおりです。

- リージョン間またはデータセンター間のネットワーク転送を最小限に抑える
- リージョン間またはアカウント間のデータ転送に関連する潜在的なパフォーマンスの問題を回避する
- データソースの近くで処理を行うことで、データ転送コストの削減に役立つ
- 転送前にソースでデータを処理することで、ログ配信のレイテンシーを削減する

集中型デプロイメントは、Worker を単一の場所で実行し、複数のリージョン、クラスター、またはデータセンターからデータを集約します。単一の Worker プールは、複数の Kubernetes クラスターや AWS アカウントからデータを受信できます。このアプローチは、データ量が少ない場合や、それらの環境間でネットワークピアリングがすでに存在する場合に最適です。リージョンやアカウントをまたぐ大量のデータ転送には追加コストが発生する可能性があることに注意してください。

ハイブリッドモデルは、分散型アプローチと集中型アプローチの優れた妥協点であり、特に大規模で広範囲にわたるインフラストラクチャーのデプロイメントに適しています。たとえば、6 つのリージョンがあり、各リージョンに 10 個の Kubernetes クラスターがある場合、次のような方法を取る代わりに利用できます。

- 各クラスターに Worker をデプロイし、合計 60 件のデプロイメントを行う方法
- 1 つのリージョンに Worker をデプロイし、リージョン間でトラフィックをルーティングして単一障害点を生じさせる方法

ハイブリッドアプローチは、各リージョンに専用の Kubernetes クラスターまたはマネージドインスタンスグループを使用するため、デプロイメントは 6 件だけで済みます。各リージョン内の 10 個のクラスターは、そのリージョンの Observability Pipelines Worker (OPW) デプロイメントにデータを送信します。

## インスタンスを最適化する {#optimize-the-instance}

### インスタンスのサイジング {#instance-sizing}

12 個のプロセッサーを使用してデータを変換するパイプラインのパフォーマンスベンチマークに基づき、Worker は vCPU あたり 1 日約 1 TB を処理できます。たとえば、1 日あたり 4 TB のイベントがある場合、データ量に対応できるよう、十分なコンピューティングリソースと余裕を確保する必要があります。これは、2 コアのマシンまたはコンテナを 3 台、あるいは 6 コアのマシンまたはコンテナを 1 台使用することで実現できます。

Observability Pipelines Worker はほぼ常に CPU の制約を受け、CPU 使用率メトリクスは誤検知が発生しないため、オートスケーリングの最も確かな指標になります。Datadog では、Worker をオートスケーリンググループの一部としてデプロイするか、[Horizontal Pod Autoscaling][7] を有効にしてデプロイすることを推奨しています。静的に構成した VM やコンテナの台数に依存しないでください。これにより、トラフィックが急増してもデータ損失なく安全に処理でき、Worker がダウンした場合でも高可用性を維持できます。

高スループット環境では、大型のマシンタイプは一般的にネットワーク帯域幅が広いため、Datadog ではその使用を推奨しています。詳細については、クラウドプロバイダーのドキュメント (例: [Amazon EC2 インスタンスのネットワーク帯域幅][8]) を参照してください。

| クラウドプロバイダー| 推奨 (最小) |
| ------------- | ------------------------ |
| AWS           | c7i.xlarge               |
| Azure         | F4s v2       	           |
| Google Cloud  | c2-standard-4            |

**注**: 1 vCPU = ARM の物理 CPU 1 基、またはハイパースレッディング対応の Intel の物理 CPU 0.5 基。

### CPU のサイジング {#cpu-sizing}

Observability Pipelines Worker のワークロードのほとんどは CPU 性能が制約要因となるため、最新の CPU を使用することでパフォーマンスが向上します。

| クラウドプロバイダー| 推奨                                                        |
| ------------- | --------------------------------------------------------------------- |
| AWS           | 最新世代の Intel Xeon、8 vCPU (推奨)、最低 4 vCPU |
| Azure         | 最新世代の Intel Xeon、8 vCPU (推奨)、最低 4 vCPU |
| Google Cloud  | 最新世代の Intel Xeon、8 vCPU (推奨)、最低 4 vCPU |
| プライベート       | 最新世代の Intel Xeon、8 vCPU (推奨)、最低 4 vCPU |

### CPU アーキテクチャ {#cpu-architectures}

Observability Pipelines Worker は、最新の x86 および ARM CPU アーキテクチャで動作します。

### メモリのサイジング {#memory-sizing}

Observability Pipelines Worker のアフィン型システムにより、Observability Pipelines Worker のワークロードではメモリが制約要因になることはほとんどありません。そのため、Datadog では vCPU あたり最低 2 GiB のメモリを推奨しています。インメモリバッファリングとバッチ処理のため、送信先の数に応じてメモリ使用量が増加します。送信先が多い場合は、メモリを増やすことを検討してください。

### ディスクのサイジング {#disk-sizing}

Observability Pipelines Worker をインストールするには、500 MB のディスク容量が必要です。

## キャパシティプランニングとスケーリング {#capacity-planning-and-scaling}

### 見積もり用ユニット {#units-for-estimations}

以下のユニットはリソースキャパシティを見積もるための開始点ですが、ワークロードによって異なる場合があります。

| ユニット                  | サイズ      | Observability Pipelines Worker のスループット*|
| ----------------------| --------- | ----------------------------------------- |
| 非構造化ログイベント| ~512 バイト| ~10 MiB/s/vCPU                            |
| 構造化ログイベント  | ~1.5 KB   | ~25 MiB/s/vCPU                            |

*これらの数値は、見積もりを目的とした保守的な値です。1 vCPU = ARM の物理 CPU 1 基、または Intel の物理 CPU 0.5 基。

### スケーリング {#scaling}

#### 水平スケーリング {#horizontal-scaling}

水平スケーリングとは、複数の Observability Pipelines Worker インスタンス間でトラフィックを分散させることを指します。Observability Pipelines Worker はシェアードナッシングアーキテクチャを採用しており、スケーリングを複雑にするようなリーダーノードや調整は必要ありません。

プッシュベースのソースでは、Observability Pipelines Worker インスタンスの前にネットワークロードバランサーを配置し、必要に応じてインスタンス数を増減します。

プルベースのソースの場合、ロードバランサーは不要です。Observability Pipelines Worker をデプロイし、必要に応じてインスタンス数を増減します。Observability Pipelines Worker がデータの読み取りを要求すると、パブリッシュ/サブスクリプションシステムがデータへの排他的アクセスを調整します。

##### ロードバランシング {#load-balancing}

ロードバランサーは、エージェントなどのプッシュベースのソースにのみ必要です。Kafka などのプルベースのソースのみを使用している場合、ロードバランサーは不要です。

###### クライアントサイドのロードバランシング {#client-side-load-balancing}

クライアントサイドのロードバランシングは推奨されていません。クライアントサイドのロードバランシングとは、クライアントが複数の Observability Pipelines Worker インスタンス間でトラフィックのロードバランシングを行うことを指します。このアプローチは一見シンプルに思えますが、以下の理由から信頼性が低く、複雑になる可能性があります。

- 適切なフェイルオーバーを伴うロードバランシングは複雑です。この領域の問題はデータ損失やサービスを中断させるインシデントにつながる可能性があるため、慎重を要します。複数のタイプのクライアントを扱う場合、この問題はさらに深刻になります。
- Observability Pipelines Worker アグリゲーターの目的は、エージェントから責任を移すことであり、ロードバランシングを引き受けることもその一環です。

###### ロードバランサーのタイプ {#load-balancer-types}

Datadog では、Observability Pipelines Worker のプロトコル (TCP、UDP、HTTP) をサポートしているため、レイヤー 4 (L4) ロードバランサー (ネットワークロードバランサー) を推奨しています。HTTP トラフィック (レイヤー 7) のみを送信している場合でも、Datadog ではパフォーマンスとシンプルさの観点から L4 ロードバランサーを推奨しています。

| クラウドプロバイダー| 推奨                                                |
| ------------- | --------------------------------------------------------------|
| AWS           | AWS Network Load Balancer (NLB)                               |
| Azure         | Internal Azure Load Balancer                                  |
| Google Cloud  | Internal TCP/UDP Network Load Balancer                        |
| プライベート       | HAProxy、NGINX、またはレイヤー 4 をサポートするその他のロードバランサー |

###### ロードバランサーの構成 {#load-balancer-configurations}

クライアントとロードバランサーを構成する際、Datadog では以下の一般的な設定を推奨しています。

- シンプルなラウンドロビン負荷分散戦略を使用します。
- ゾーン間のトラフィックが非常に不均衡な場合を除き、ゾーン間負荷分散を有効にしないようにします。
- ターゲットの健全性を確認するために、Observability Pipelines Worker の健全性 API エンドポイントを使用するようロードバランサーを構成します。詳細については、[ヘルスチェックエンドポイントと、liveness プローブおよび readiness プローブを有効にする][11]を参照してください。
- Observability Pipelines Worker インスタンスがスケーリング時に自動的に登録または登録解除されるようにします。
- クライアントとロードバランサーの両方で、アイドルタイムアウトを 1 分以下に設定してキープアライブを有効にします。
- サポートされている場合は、エージェントでコネクションの同時実行とプーリングを有効にします。それがサポートされていない場合は、Observability Pipelines Worker をエッジにデプロイする統合アーキテクチャを検討してください。コネクションプーリングにより、大量のデータが複数のコネクションに分散され、トラフィックのバランスを調整しやすくなります。

###### ロードバランサーのホットスポット {#load-balancer-hot-spots}

ロードバランサーのホットスポットは、1 つ以上の Observability Pipelines Worker インスタンスが不釣り合いな量のトラフィックを受信したときに発生します。ホットスポットは通常、次の 2 つの理由のいずれかで発生します。

1. 大量のトラフィックが単一のコネクション経由で送信されている。
2. 1 つのアベイラビリティゾーンのトラフィックがほかのゾーンよりもはるかに多くなっている。

これらのケースでは、それぞれ以下の緩和策が推奨されます。

1. 大きなコネクションを複数のコネクションに分割します。ほとんどのクライアントは、データを複数のコネクションに分散させるコネクションの同時実行とプーリングをサポートしています。この施策により、ロードバランサーはコネクションを複数の Observability Pipelines Worker インスタンスに分散させることができます。クライアントがこれをサポートしていない場合は、Observability Pipelines Worker をエッジに追加デプロイできる統合アーキテクチャを検討してください。
2. ロードバランサーでゾーン間負荷分散を有効にします。ゾーン間負荷分散は、すべてのアベイラビリティゾーンのトラフィックをすべての Observability Pipelines Worker インスタンスに分散させます。

#### 垂直スケーリング {#vertical-scaling}

Observability Pipelines Worker の同時実行モデルは、すべての vCPU を活用できるよう自動的にスケーリングします。同時実行設定や構成の変更は必要ありません。垂直スケーリングを行う際、Datadog では、各インスタンスが全体のデータ量の 50% を超えて処理しないようにインスタンスのサイズに上限を設け、高可用性を確保するために少なくとも 2 つの Observability Pipelines Worker インスタンスをデプロイすることを推奨しています。

#### オートスケーリング {#auto-scaling}

オートスケーリングは、平均 CPU 使用率に基づいて行う必要があります。ほとんどのワークロードでは、Observability Pipelines Worker の性能は CPU によって制約されます。CPU 使用率は誤検知が発生しないため、オートスケーリングにとって最も強力なシグナルとなります。Datadog では、必要に応じて調整しながら以下の設定を使用することを推奨しています。

- 平均 CPU 使用率の目標値を 85% に設定します。
- スケールアップおよびスケールダウンには 5 分間の安定化期間を設けます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/#horizontal-scaling
[2]: /ja/observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/#vertical-scaling
[3]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L208-L209
[4]: https://kubernetes.io/docs/concepts/services-networking/ingress-controllers/
[5]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L238
[6]: /ja/observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/#optimize-the-instance
[7]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L70-L85
[8]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-network-bandwidth.html
[9]: https://www.datadoghq.com/architecture/op-vm-deployment/
[10]: https://www.datadoghq.com/architecture/observability-pipelines-kubernetes-deployment/
[11]: /ja/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/#enable-the-health-check-endpoint-and-the-liveness-and-readiness-probes
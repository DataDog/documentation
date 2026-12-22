---
description: CNM (Cloud Network Monitoring) を使用したアプリケーションの可用性の検出
further_reading:
- link: https://www.datadoghq.com/blog/apm-cnm-application-debugging/
  tag: ブログ
  text: APM (Application Performance Monitoring) と Cloud Network Monitoring を使用したアプリケーションの問題のデバッグ
- link: https://www.datadoghq.com/blog/cnm-best-practices/
  tag: ブログ
  text: Datadog Cloud Network Monitoring を使い始めるためのベストプラクティス
- link: https://www.datadoghq.com/blog/monitor-containers-with-cnm/
  tag: ブログ
  text: Datadog CNM を使用してコンテナ化されたネットワーク通信とサービスメッシュを使用したネットワーク通信を監視する方法
title: Network Insights を使用したアプリケーションの可用性の検出
---
## 概要 {#overview}

アプリケーションが相互に依存している場合、接続不良やサービス呼び出しの遅延により、アプリケーション層でエラーやレイテンシーが発生する可能性があります。Datadog の Cloud Network Monitoring (CNM) は、さまざまなアプリケーションやサービスにわたるレイテンシー、パケットロス、スループットなどのネットワークメトリクスを収集、分析し、関連付けることで、アプリケーションやネットワークの問題の解決に役立つインサイトを提供します。

## サービスと接続の検出 {#discovery-of-services-and-connectivity}

CNM は、エンティティ間のトラフィックを追跡し、通信しているリソースを特定し、その健全性ステータスを報告するように設計されています。

エンティティ間の基本的なトラフィックフローを調査するには、次の手順を実行します。

1. [Network Analytics][1] ページで、{{< ui >}}View clients as{{< /ui >}} と {{< ui >}}View servers as{{< /ui >}} のドロップダウンフィルターを `service` タグでグループ化するように設定し、サービス間のフローを調査します。ここでは、基本的なトラフィック単位である、送信元 IP からポートを介して宛先 IP のポートへ向かう通信を確認できます。

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_service_service.png" alt="クライアント IP とサーバー IP を強調表示し、サービス間の通信でグループ化した CNM 分析ページ">}}

   各行には 5 分間の接続が集計されています。ネットワークに詳しければ、一部の IP を特定のアドレスやホストとして認識できる場合もありますが、ネットワークが大規模で複雑になると難しくなります。最も関連性の高い集計レベルでは、次の例に示すように、これらの IP に関連付けられた各ホストまたはコンテナを、Datadog の `service`、`availability zone`、`pod` などのタグに関連付けます。

2. フィルターを使用して検索結果を絞り込みます。たとえば、すべての `orders-sqlserver*` ポッドのネットワークトラフィックをホストおよびアベイラビリティーゾーン別に表示するには、`client_pod_name:orders-sqlserver*` フィルターを使用します。

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_host_az.png" alt="特定のクライアントポッド名について、ホストとアベイラビリティーゾーンでグループ化した CNM 分析ページ">}}

この最初のステップにより、最も複雑なネットワークでも監視できるようになり、VM、コンテナ、サービス、クラウドリージョン、データセンターなど、環境内のエンドポイント間の接続に関するインサイトを得られます。

### サービス間の依存関係追跡 {#service-to-service-dependency-tracking}

CNM はサービス間の依存関係を追跡し、システムパフォーマンスの確保を支援します。重要な接続の検証とトラフィック量の把握に役立ち、重要な依存関係がすべて正常に機能していることを確認できます。

例えば、サービスレイテンシーの原因として、宛先エンドポイントに向けられるトラフィックが多すぎて、受信リクエストを効果的に処理しきれなくなっている可能性があります。

サービスレイテンシーの原因を分析するには、次の手順を実行します。

1. [Network Analytics][1] ページで、トラフィックを `service` で集計し、アラートやサービスレイテンシーが発生している可能性のあるクラウドリージョンでフィルタリングします。このビューには、そのリージョン内のすべてのサービス間依存関係パスが表示されます。

2. 依存関係テーブルを再送数またはレイテンシーに基づいて並べ替え、パフォーマンスの低下が最も著しい接続を特定します。たとえば、確立済みの TCP 接続数が異常に多く、再送数とレイテンシーも急増している場合、送信元からのリクエストが宛先のインフラストラクチャに過度な負荷をかけている可能性があります。

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_service_region_retransmits.png" alt="特定のクラウドリージョンについてサービスとリージョンでグループ化した CNM 分析ページ">}}

3. このページのトラフィックパスのいずれかをクリックして、サイドパネルを開きます。サイドパネルには、ネットワークの依存関係をさらにデバッグするための詳細なテレメトリーが表示されます。

4. サイドパネルのビューで {{< ui >}}Flows{{< /ui >}} タブを確認して通信プロトコルが TCP か UDP かを判断し、RTT、ジッター、送受信パケット数などのメトリクスを確認します。再送数が多い原因を調査している場合、この情報が原因の特定に役立ちます。

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_sidepanel_flows.png" alt="[Flows] タブを強調表示したトラフィックフローのサイドパネル">}}

## ネットワークトラフィックに関するインサイト {#insight-into-network-traffic}

Datadog CNMは、関連する分散トレース、ログ、インフラストラクチャデータを単一のビューに統合するため、問題を特定し、その発端となったアプリケーションからのリクエストまで遡って追跡できます。

以下の例では、[Network Analytics] の {{< ui >}}Traces{{< /ui >}} タブで送信元と宛先のエンドポイント間のリクエストの分散トレースを表示し、アプリケーションレベルのエラーが発生した場所を特定します。

問題がアプリケーションとネットワークのどちらにあるかを特定するには、次の手順を実行します。

1. [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Cloud Network{{< /ui >}} > {{< ui >}}Analytics{{< /ui >}}][1] に移動します。 
2. {{< ui >}}Summary{{< /ui >}} グラフで、通信量が多く RTT が高い通信パスをクリックします: 

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_isolate_series.png" alt="RTT が高いパスをクリックした CNM 分析ページ">}}

3. {{< ui >}}Isolate this series{{< /ui >}} をクリックします。これにより、この通信パス上のネットワークトラフィックだけを確認できるページが開きます。
4. このページで、ネットワーク通信パスのいずれかをクリックし、{{< ui >}}Flows{{< /ui >}} タブをクリックして RTT を確認します: 

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_sidepanel_rtt.png" alt="RTT の時間の列を強調表示した CNM サイドパネル">}}

   このページでは、CNM がネットワークメトリクスのラウンドトリップ時間 (RTT) とアプリケーションのリクエストレイテンシーを関連付け、問題がネットワークとアプリケーションのどちらにあるかを特定するのに役立ちます。この例では、RTT がやや高いものの、時間の経過とともに低下しており、さらに調査が必要であることを確認します。 
     
5. 同じページで、{{< ui >}}Traces{{< /ui >}} タブをクリックし、{{< ui >}}Duration{{< /ui >}} 列を調査します: 

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_traces_duration.png" alt="[Traces] タブと [Duration] 列を強調表示した CNM サイドパネル">}}

   ネットワークレイテンシー (RTT) は高いものの、アプリケーションのリクエストレイテンシー ([Duration]) は正常であるため、この場合はネットワークに問題がある可能性が高く、アプリケーションのコードを調査する必要はありません。

   逆に、*ネットワークレイテンシーが安定していても、アプリケーションのレイテンシー ([Duration]) が高い場合*、問題はアプリケーションに起因している可能性が高いため、{{< ui >}}Traces{{< /ui >}} タブのサービスパスのいずれかをクリックしてコードレベルのトレースを調査し、根本原因を特定できます。これにより、このサービスの APM フレームチャートが開きます: 

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_apm_traces.png" alt="CNM サイドパネルの [Traces] タブからサービスをクリックした後の APM フレームチャートのスクリーンショット">}}

### Network Map {#network-map}

Datadog の [Network Map][2] は、ネットワークトポロジーを視覚的に表現し、パーティション、依存関係、ボトルネックの特定に役立ちます。ネットワークデータを方向性のあるマップに統合するため、問題のある領域をより簡単に絞り込めます。さらに、`services`、`pods`、`cloud regions` など、環境内のタグ付けされた任意のオブジェクト間のネットワークトラフィックを可視化します。

大規模なコンテナ化環境の複雑なネットワークでも、Datadog の Network Map は、コンテナの構成が変化しても、方向を示す矢印 (エッジ) を使用してコンテナ、ポッド、デプロイメント間のリアルタイムのトラフィックフローを可視化し、トラブルシューティングを簡素化します。これにより、非効率性や誤設定を見つけることができます。例えば、マップを使用すると、同じクラスター内の Kubernetes ポッドが互いに直接通信せずにイングレスコントローラーを介して通信しているかどうかが分かり、レイテンシーの増加につながる可能性のある設定ミスを特定できます。

Kubernetes ポッドとその基盤となるサービスとの間に通信の問題があるかどうかを確認するには、次の手順を実行します: 

1. [Network Map][2] で、{{< ui >}}View{{< /ui >}} ドロップダウンを `pod_name` に、{{< ui >}}By{{< /ui >}} ドロップダウンを {{< ui >}}Client Availability Zone{{< /ui >}} に、{{< ui >}}Metric{{< /ui >}} ドロップダウンを {{< ui >}}Volume Sent{{< /ui >}} に設定します(エッジに表示する [メトリクス][6] です): 

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_network_map.png" alt="クラスタリングの例を示す CNM (Cloud Network Monitoring) Network Map ページ">}}

2. ノードにカーソルを合わせ、エッジ(または方向を示す矢印)を確認して、クラスター間とアベイラビリティゾーン間のトラフィックの流れを可視化します。この例では、すべてのポッド間にエッジがあることを確認します。エッジが表示されない場合は、誤設定の問題である可能性があります。

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_network_map_node.png" alt="クラスタリングの例を示し、特定のノードを強調表示した CNM Network Map ページ">}}

    The edge thickness is associated with the metric chosen from the drop down. In this particular example, a thicker edge is associated with the metric `volume sent`. Optionally, you can also navigate directly back to the [Network Analytics][1] page by clicking on the dotted edge directly to investigate the network connections further.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_network_map_thicker_edge.png" alt="クラスタリングの例を示し、太いエッジを強調表示した CNM Network Map ページ">}}

### サービスメッシュ {#service-mesh}

[Istio][4] のようなサービスメッシュはマイクロサービス間の通信の管理に役立ちますが、抽象化レイヤーが導入されるため、監視が複雑になります。Datadog CNM は、Istio が管理するネットワーク全体のトラフィックの流れを可視化し、Istio 環境を全面的に把握できるようにすることで、監視の複雑さを軽減します。Datadog は、帯域幅やリクエストのパフォーマンスなどの主要なメトリクスを監視し、コントロールプレーンの健全性をログに記録し、メッシュ全体でアプリケーションのリクエストをトレースします。

さらに、Datadog は [Envoy][5] の監視をサポートし、Istio のデータを Envoy プロキシメッシュと関連付けます。トラフィックは Envoy サイドカーを経由してルーティングされるため、Datadog はサイドカーをコンテナとしてタグ付けし、ユーザーがポッド間のレイテンシーの問題を特定・診断して、サービスメッシュとの関連を判断できるようにします。

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/service_mesh_edit_2.png" alt="サービスメッシュの例を示す CNM Network Map ページ">}}


## 参考資料 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/network
[2]: https://app.datadoghq.com/network/map
[3]: https://docs.datadoghq.com/ja/network_monitoring/performance/network_map/#map-clusters
[4]: https://istio.io/
[5]: https://istio.io/latest/docs/ops/deployment/architecture/#envoy
[6]: /ja/network_monitoring/cloud_network_monitoring/network_map/#usage
---
description: サービス、コンテナ、ポッド、ホスト、ネットワークパスがどのように接続されているかを可視化し、調査対象を特定のリソースや接続に絞り込みます。
further_reading:
- link: /network_monitoring/cloud_network_monitoring/setup/
  tag: ドキュメント
  text: Cloud Network Monitoring をセットアップする
- link: /network_monitoring/network_path/setup/
  tag: ドキュメント
  text: Network Path をセットアップする
- link: /network_monitoring/devices/
  tag: ドキュメント
  text: Network Device Monitoring
- link: /network_monitoring/devices/topology/
  tag: ドキュメント
  text: Device Topology Map
- link: /network_monitoring/cloud_network_monitoring/network_map/
  tag: ドキュメント
  text: CNM Network Map
- link: https://www.datadoghq.com/blog/datadog-l1-to-l7-map/
  tag: ブログ
  text: Datadog の L1 to L7 Map を使用して、サービスの依存関係をマッピングし、パフォーマンス低下の箇所を特定します。
site_support_id: network_l1_l7_map
title: L1 to L7 Map
---
{{< callout url="https://www.datadoghq.com/product-preview/l1-to-l7-map/" btn_hidden="false" header="プレビューに参加">}}
L1 to L7 Map はプレビュー版です。フォームに記入して、アクセスをリクエストします。
{{< /callout >}}

## 概要 {#overview}

{{< img src="network_performance_monitoring/l1_l7_map/l1-to-l7-map-overview.png" alt="サービスの [Resource View](リソースビュー) に表示された L1 to L7 Map には、アップストリームとダウンストリームの接続、構成スタック、詳細ペインが表示されています。" >}}

L1 to L7 Map は、アプリケーション、インフラストラクチャ、ネットワークのコンテキストを 1 つのマップに統合します。以下の用途に使用できます：

- **リソースを調査する**: サービス、コンテナ、ポッド、またはホストの稼働基盤と、通信先のリソースを確認します。再送や接続失敗などのネットワークシグナルにより、各接続の健全性が示されます。
- **接続を調査する**: 送信元と送信先を選択して、それらをサポートするリソース、観測されたトラフィック、Network Path を比較します。 {{< tooltip text="hops" tooltip="宛先に到達するまでの経路上でトラフィックが通過するルーターやその他のネットワークデバイス。" >}}。パスに沿った各セグメントのレイテンシーを確認します。

このマップは、Cloud Network Monitoring (CNM)、APM、Container Monitoring、Kubernetes、Network Path、および Network Device Monitoring (NDM) のデータを使用します。

L1 to L7 Map は、Datadog の他のネットワークマップとは異なります。

- [CNM Network Map][20] は、環境全体のリソースグループ間のトラフィックを表示します。L1 to L7 Map は、アプリケーション、インフラストラクチャ、ネットワークの各レイヤーにわたる 1 つのリソースまたは 1 つの接続を表示します。
- [Device Topology Map][13] は、ネットワークデバイス間の物理的な接続を表示します。L1 to L7 Map は、ネットワークデバイスをネットワークパス上のホップとして表示します。

マップの使用を開始するには、[L1 to L7 Map を操作する](#navigate-the-l1-to-l7-map)セクションを参照します。ステップバイステップのワークフローについては、[L1 to L7 Map で問題を調査する](#investigate-an-issue-with-the-l1-to-l7-map)セクションを参照します。

## 前提条件{#prerequisites}

L1 to L7 Map には、独自の Agent バージョン要件はありません。以下の Datadog 製品が収集するデータを使用します。使用する各製品の Agent とプラットフォームの要件に従います。

| 製品| 必須| マップに追加される情報|
|---|---|---|
| [Cloud Network Monitoring][1]| はい| リソース間のネットワークトラフィック、および各リソースが実行されているコンテナ、ポッド、ホスト（構成スタック）。CNM データがない場合、マップには構成スタックと観測されたトラフィックが省略された部分的なビューが表示されます。Network Path データは、利用可能な場合に表示されます。|
| [APM][2]| いいえ| 構成スタック内のサービス。|
| [Container Monitoring][3]| いいえ| コンテナで実行されるワークロードの、構成スタック内のコンテナ。|
| [Kubernetes][4] | いいえ | Kubernetes 上で実行されるワークロードの構成スタック内のポッド。|
| [Network Path][5] | いいえ | 送信元と宛先の間のホップごとのネットワークパス。エンドツーエンドのレイテンシー、プローブ損失、応答のないテスト実行を含みます。|
| [Network Device Monitoring][6] | いいえ | ネットワークパス上のホップとして表示されるネットワークデバイス用のサイドパネル。|

マップを使用する前に、[CNM][14] を開き、調査対象のリソースのトラフィックが表示されていることを確認します。表示されていない場合は、続行する前に [Cloud Network Monitoring をセットアップ][8] します。Network Path を使用する場合は、[Network Path][15] も開き、調査対象の送信元と宛先の間にパスが存在することを確認します。

## L1 to L7 Map の仕組み {#how-the-l1-to-l7-map-works}

### マップのレイアウト {#map-layout}

マップには、リソース間の2種類の関係が表示されます。

- **構成**: リソースが実行される場所。例えば、サービスはコンテナ上で実行され、コンテナはポッド内で実行され、ポッドはホスト上で実行されます。構成はネットワークトラフィックではありません。
- **接続**: リソース間のネットワーク通信。CNMは、Datadog Agentが観測したリソース間の実際のトラフィックを表示します。Network Pathは、そのテストがたどるルートをホップごとに表示します。

マップは、構成を_構成スタック_と呼ばれる縦方向のスタックとして、上から順に**サービス**、**コンテナ**、**ポッド**、**ホスト**の順で表示します。マップは、リソースに適用されないレイヤーをスキップします。

マップを見やすくするために、各リソースグループと各接続線には限られた数の項目が表示されます。残りの項目は **+N more** という項目に折りたたまれます。

レイアウトの残りの部分は、[Resource View] と [Connection View](接続ビュー) のどちらを使用しているかによって異なります。

#### [Resource View] のレイアウト {#resource-view-layout}

[Resource View] では、選択したリソースを中心に表示して強調します。このリソースを _探索対象リソース_と呼びます。そのコンポジションスタックがマップの中央に表示されます。サービスを探索すると、構成スタックにはそのサービスが実行されているコンテナ、ポッド、ホストが表示されます。コンテナ、ポッド、またはホストを探索すると、スタックにはその上で実行されているサービスも表示されます。

{{< img src="network_performance_monitoring/l1_l7_map/resource-view-layout.png" alt="ホストの [Resource View]。その上にサービス、コンテナ、ポッドがあり、アップストリームおよびダウンストリームの接続が表示されています。" style="width:60%;" >}}

探索対象リソースの接続は、スタックの両側に表示されます: 

- 探索対象リソースにトラフィックを送信するリソースは、左側の [**Upstream**](アップストリーム) の下に表示されます。
- 探索対象リソースからトラフィックを受信するリソースは、右側の [**Downstream**](ダウンストリーム) の下に表示されます。

アップストリームとダウンストリームのリソースは、探索対象のリソースと同じタイプです。例えば、サービスならサービス、ポッドならポッドです。例外は {{< tooltip text="external endpoints" tooltip="サービス、コンテナ、ポッド、またはホストではなく、IPアドレスまたはホスト名とポートによって識別される宛先です。" >}}であり、これはあらゆるタイプのリソースのダウンストリームに表示される可能性があります。CNM と Network Path の両方に同じ接続のデータがある場合、マップはそのデータを 1 本の線に統合します。

#### [Connection View] のレイアウト {#connection-view-layout}

[Connection View] では、マップの左側に送信元の構成スタックが、右側に宛先の構成スタックが表示されます。宛先がエンドポイントの場合、マップには送信元のスタックのみが表示されます。

{{< img src="network_performance_monitoring/l1_l7_map/connection-view-two-stacks-centered.png" alt="2 つのサービスの [Connection View]。各サービスの構成スタックがその下に表示され、その間に CNM の接続線があります。" style="width:60%;" >}}

送信元と宛先は、2 つのサービスや 2 つのポッドのように、同じタイプのリソースである必要があります。唯一の例外は、 {{< tooltip text="external endpoint" tooltip="サービス、コンテナ、ポッド、またはホストではなく、IP アドレスまたはホスト名とポートによって識別される宛先です。" >}}、あらゆる種類のソースの宛先になり得ます。

2 つのスタックの間で、マップは CNM データと Network Path データを別々の線として表示します: 

- **ネットワーク接続**: CNM がソースと宛先の間で観測するトラフィック。
- **ネットワークパス**: ソースが実行されているホストから、宛先が実行されているホスト、または宛先エンドポイントまでのルート。マップには各 {{< tooltip text="hop" tooltip="宛先に到達するまでの経路上でトラフィックが通過するルーターやその他のネットワークデバイス。" >}} をルートに沿って表示します。このルートはNetwork Pathに基づいています {{< tooltip text="test results" tooltip="Network Path は、ホストから宛先までテストを実行し、各テストがたどるルートを記録します。マップは、選択された期間のテスト結果を使用します。" >}}.

{{< img src="network_performance_monitoring/l1_l7_map/connection-view-network-path.png" alt="2 つの AS グループを経由してホストからエンドポイントに至るネットワークパス。セグメントのレイテンシと、その上にある CNM 接続線を含みます。" >}}

ソースと宛先がサービス、コンテナ、またはポッドである場合、テスト先が宛先の実行されているホストである場合にのみ、マップにパスが表示されます。宛先の前にあるロードバランサーなど、他の宛先へのパスは表示されません。

Network Path が複数のホストペアをテストする場合、マップには最も健全性の低いパスが表示されます。その他のパスは、[**+N more**] という項目にまとめられます。最も健全性の低いパスが、必ずしも 2 つのスタック内の最も健全性の低いホスト間を通るとは限りません。

マップはホップを同じ {{< tooltip text="autonomous system (AS)" tooltip="インターネットサービスプロバイダーやクラウドプロバイダーなど、1 つの組織が運用するネットワーク。" >}}。2 つのホップまたは AS グループ間の各線は、_ネットワークパスセグメント_です。

### マップのステータスとネットワーク信号 {#map-status-and-network-signals}

マップ上の各リソースと接続には、**健全**、**低下**、**重大**、または**不明**のステータスがあります。マップは、選択された期間におけるステータスを判断するために、CNM および Network Path のシグナルを使用します。CNM は、セットアップの失敗、リセット、再送などの TCP 接続シグナルを評価します。Network Path は、プローブ損失や応答のなかったテスト実行などのシグナルについて、TCP テストの実行結果を評価します。UDP および ICMP テストは、ステータスに影響しません。

#### リソースのステータス {#resource-status}

マップは、現在のビューでそのリソースに関連するネットワーク観測から、リソースのステータスを計算します。例えば、アップストリームまたはダウンストリームのリソースのステータスは、調査対象のリソースとのトラフィックのみを対象とします。接続ビューでは、ステータスはソースから宛先へのトラフィックのみを対象とします。リソースのステータスは、そのリソースを調査すると変化する可能性があります。

CNM ステータスが判明している場合、CNM がリソースのステータスを決定します。CNM ステータスが不明な場合、Network Path がステータスを決定します。どちらの製品にも十分なデータがない場合、ステータスは不明となります。

#### リレーションシップのステータス {#relationship-status}

2つのリソース間の各線は、リレーションシップを表します。そのステータスは、リレーションシップのタイプによって異なります。

- **CNM 接続**: ステータスは、その接続に対する CNM シグナルに基づきます。
- **ネットワークパス**: ステータスは、そのパスのテストに対する Network Path シグナルに基づきます。
- **結合接続**: リソースビューでは、CNM データと Network Path データを結合する線に、各製品のステータスが付きます。CNM ステータスが判明している場合、CNM がその線のステータスを決定します。それ以外の場合は、Network Path が決定します。
- **構成**: ステータスなし。構成ラインは、コンテナ上で実行されているサービスのような構造的な関係を表します。

#### ステータスカラー {#status-colors}

リソースの輪郭の色と接続線の色は、そのステータスを示します。

- **赤**: 重大
- **オレンジ**: 低下
- **緑**: 健全な接続
- **色なし**: 健全なリソース、または不明なリソースや接続。健全なリソースと不明なリソースを見分けるには、そのリソースにカーソルを合わせるか、詳細ペインの [**Related resources**](関連リソース) リストで確認します。

各グループ内では、最も深刻なステータスのリソースが最初に表示されます。

**注記**: ネットワークパスのセグメントは、ステータスによって色分けされません。すべてのパケットが {{< tooltip text="probes" tooltip="レイテンシと損失を測定するために、Network Path テストが宛先に送信するパケット。" >}} 失敗したセグメントには、点線上に [**FAILED**] と表示されます。

#### ネットワークシグナル {#network-signals}

マップには以下のシグナルが表示されます。一部のシグナルはステータスを設定し、残りはコンテキストのみを提供します。

| シグナル | ソース | 測定対象 | ステータスへの影響 |
|---|---|---|---|
| セットアップ失敗率 | CNM | 拒否された接続やタイムアウトした接続など、確立に失敗した TCP 接続の割合。| Critical または Degraded に設定可能 |
| リセット率 | CNM | リセットされた TCP 接続の割合。| Critical に設定可能 |
| 再送率 | CNM | 再送された TCP パケットの割合。| Degraded に設定可能 |
| 送信 | CNM | クライアントが送信する平均スループット。| なし |
| 未応答実行率 | Network Path | 応答がなかったテスト実行の割合。| Critical（重大）を設定可能 |
| プローブ損失率 | Network Path | 宛先に到達しなかったプローブの割合。| Degraded（低下）を設定可能 |
| エンドツーエンドレイテンシ | Network Path | ソースと宛先の間の平均往復時間。| なし |

## L1 to L7 Map の操作 {#navigate-the-l1-to-l7-map}

### マップの表示 {#open-the-map}

マップを開くには、[[**Network Monitoring > L1 to L7**](ネットワーク監視 > L1 to L7)][7] に移動します。

{{< img src="network_performance_monitoring/l1_l7_map/landing-page.png" alt="[L1 to L7 Map](L1 to L7 マップ) ページ。検索フィールドと、[Resource View](リソースビュー) または [Connection View](接続ビュー) を選択するトグルがあります。" style="width:70%;" >}}

[L1 to L7 Map] ページで、ビューを選択します: 

[- **Resource View**]: 1 つのサービス、コンテナ、ポッド、またはホストから開始します。検索フィールドで、リソースタイプ ([**Service**](サービス)、[**Container**](コンテナ)、[**Pod**](ポッド)、または [**Host**](ホスト)) を選択し、リソースを検索します。[**Popular across your network**](ネットワーク全体で人気) リストからリソースを選択することもできます。
[- **Connection View**](接続ビュー): [**Source**](ソース)と [**Destination**](宛先)を検索して選択します。

#### 別の製品からマップを開く{#open-the-map-from-another-product}

リソースまたは接続を選択した状態で、他の Datadog 製品からマップを開くこともできます。[**Explore Relationships**](関係を探索)をクリックすると、[Resource View](リソースビュー)でリソースが開き、[**Explore connection**](接続を探索)をクリックすると、[Connection View] で接続が開きます。

| リンク元 | リンクの場所 |
|---|---|
| Cloud Network Monitoring| CNM (Cloud Network Monitoring) の分析テーブルで、行のアクションメニューを開くか、接続のサイドパネルを開きます。[**Explore connection**] をクリックします。このアクションは、行の両側が単一のサービス、コンテナ、ポッド、またはホストであり、両側が同じタイプである場合にのみ表示されます。|
| APM| トレース内のスパンの [**Network**](ネットワーク) タブで、[**Explore Relationships**] をクリックします。|
| Kubernetes Explorer| ポッドのサイドパネルの [**Network**] タブで、[**Explore Relationships**] をクリックします。|
| Containers| コンテナのサイドパネルの [**Network**] タブで、[**Explore Relationships**] をクリックします。|
| Infrastructure List| ホストのサイドパネルの [**Network**] タブで、[**Explore Relationships**] をクリックします。|

### 詳細ペインを使用する{#use-the-details-pane}

マップの右側にある詳細ペインには、探索されたリソース、フィルタリングされたリソース、またはソースと宛先の間の接続に関する情報が表示されます。

#### リソースビューの詳細ペイン{#details-pane-in-resource-view}

リソースビューでは、詳細ペインに、探索またはフィルタリングされたリソースについて以下が表示されます。

- リソースのステータス ([**HEALTHY**](正常)や [**CRITICAL**](重大)など)。
- **[View details](詳細を表示)**。これをクリックすると、マップ上にリソースのサイドパネルが開き、ログやトレースなどの詳細データが表示されます。
- リソースをその製品で開くためのリンク (サービスの場合は [**View in APM**](APM で表示)、ポッドの場合は [**View in Kubernetes**](Kubernetes で表示)など)。リンクの横にあるドロップダウンを使用して、別の製品でリソースを開きます。
- インフラストラクチャのコンテキスト（環境、アベイラビリティーゾーン、VPC、データセンター、セキュリティグループなど）。
- CNM、Network Path、APMやInfrastructureなどの他の製品から取得したリソースのメトリクスと、選択した期間におけるそのグラフ。
[- **Related resources**](関連リソース)。マップ上のリソースの検索可能なリストで、ステータス順に並んでいます。

{{< img src="network_performance_monitoring/l1_l7_map/details-pane-resource-view-context.png" alt="[Resource View] のマップ横にある詳細ペイン。サービスのステータス、[View details] および [View in APM] ボタン、タグ、グラフが表示されます。" >}}

#### [Connection View] の詳細ペイン{#details-pane-in-connection-view}

[Connection View] では、詳細ペインにソースと宛先の間の接続について以下が表示されます。

- ソースと宛先のステータス ([**HEALTHY**] や [**CRITICAL**] など)。
[- **View connection in CNM**](CNM で接続を表示)。これをクリックすると、CNM で接続が開きます。宛先がエンドポイントの場合、ボタンは [**View network path**](ネットワーク経路を表示)になります。ボタンの横にあるドロップダウンを使用して、別の製品で接続を開きます。
- CNM および Network Path の接続メトリクスと、選択した期間のグラフ。グラフには各製品独自のデータが使用されるため、値がマップのホバーサマリーの値と異なる場合があります。
[- **Related resources**]。接続の両側にあるリソースの検索可能なリストで、ステータス順に並んでいます。

{{< img src="network_performance_monitoring/l1_l7_map/details-pane-connection-view-context.png" alt="[Connection View] のマップ横にある詳細ペイン。ソースと宛先のステータス、および [View connection in CNM] ボタンが表示されます。" >}}

### マップの表示内容を変更する{#change-what-the-map-shows}

マップの読み込み後、表示内容を変更できます。

- 宛先を追加するには、マップ上部の検索フィールドの横にある [**Add destination**](宛先を追加)をクリックします。マップが [Connection View] に切り替わります。
- ソースまたは宛先を削除するには、詳細ペインにあるカードの [**X**] をクリックします。宛先を削除すると、マップはソースの [Resource View] に戻ります。ソースを削除すると、宛先が探索対象のリソースになります。宛先がエンドポイントである場合、ソースを削除できません。
- 別のリソースや接続を探索するには、その上にカーソルを合わせて [**Explore**](探索)または [**Explore connection**] をクリックします。
- 折りたたまれたグループ内のリソースを表示するには、グループの下部にある [**+N more**](ほか N 件)をクリックします。詳細ペインにはグループのリソースが一覧表示され、マップは変更されません。

#### グループでフィルタリング{#filter-by-group}

マップの左下隅にある [**Groups**](グループ)パネルを使用して、マップに表示するリソースを特定のインフラストラクチャグループのものに絞り込みます。たとえば、1つの環境またはアベイラビリティーゾーン内のリソースのみを表示します。パネルには以下のファセットがあります。

[- **Environment**](環境)
[- **Availability zone (AZ)**](アベイラビリティーゾーン)
[- **Virtual private clouds (VPC)**](仮想プライベートクラウド)
[- **Data centers**](データセンター)
[- **Security groups**](セキュリティグループ)

マップをフィルタリングするには、次の手順を実行します。

1. [**Groups**] パネルを展開します。
1. ファセット内の値を見つけるか、[**Search groups**](グループを検索)を使用します。
1. 値を含めるか除外するか、[**only**](のみ)を選択してその値だけを表示します。マップ、詳細ペイン、およびグループ数がそれに応じて更新されます。

グループフィルターは、別のリソースや接続を探索する際にも適用されたままとなり、検索フィールドでの候補が制限されます。**≥ N**のファセット数は概算であり、**—**はその数を取得できないことを意味します。詳細を表示するには、カウントにカーソルを合わせます。

### リソースと接続にカーソルを合わせる{#hover-over-resources-and-connections}

マップ上の任意のアイテムにカーソルを合わせると、その概要が表示されます。サマリーから実行できるアクションは、アイテムのタイプによって異なります。

#### リソースのサマリー{#resource-summaries}

リソースのサマリーには、そのタイプ、ステータス、および利用可能なメトリクスが表示されます。サマリーでは、Healthy (正常) ステータスは [**OK**](正常)、Degraded (状態が低下) ステータスは [**WARNING**](警告)と表示されます。

{{< img src="network_performance_monitoring/l1_l7_map/resource-summary-hover.png" alt="[WARNING] ステータスのコンテナのホバーサマリー。セットアップ失敗率、リセット率、再送信率、および [Filter](フィルター) ボタンと [Explore] ボタンが表示されています。" style="width:50%;" >}}

サマリーから、次の操作が可能です。

- [**Filter**] をクリックして、マップを絞り込みます。探索対象のリソースは、マップの中央に留まります。
    - 構成スタック内のリソースの場合、マップはそのリソース（_フィルター済みリソース_と呼ばれます）と、それが実行されているポッドやホストなどの関連リソースに絞り込まれます。詳細ペインには、フィルター済みリソースが表示されます。
    - アップストリームまたはダウンストリームのリソースの場合、マップは探索対象のリソースとの接続に絞り込まれます。詳細ペインには、その接続が表示されます。
    - フィルターを解除するには、マップ上部の [**Filtered to**](フィルター対象) の横にある [**X**](閉じる) をクリックします。
- [**Explore**](探索) をクリックして、そのリソースを探索対象のリソースにします。マップがそのリソースを中心に再描画されます。
- アップストリームリソースの場合は、[**Add as source**](ソースとして追加) をクリックします。ダウンストリームリソースの場合は、[**Add as destination**](宛先として追加) をクリックします。マップは、そのリソースと探索対象のリソースとの接続を表示する [Connection View](接続ビュー) に切り替わります。

**注**: エンドポイントには [**Explore**] アクションがありません。エンドポイントへの接続を調査するには、[**Add as destination**] をクリックします。

#### ネットワーク接続のサマリー{#network-connection-summaries}

ネットワーク接続のサマリーには、CNM(Cloud Network Monitoring) の [**Failed setup rate**](セットアップ失敗率)、[**Reset rate**](リセット率)、[**Retransmit rate**](再送率)、[**Sent**](送信) スループットが表示されます。[Resource View](リソースビュー) で Network Path も接続をテストしている場合、サマリーには [**End-to-end latency**](エンドツーエンドレイテンシ)、[**Probe loss rate**](プローブ損失率)、[**Unanswered run rate**](無応答実行率) が追加されます。

{{< img src="network_performance_monitoring/l1_l7_map/connection-summary-hover.png" alt="[Resource View] に表示される接続のホバーサマリー。CNM と Network Path のシグナル、および接続を探索または開くためのボタンを含みます。" >}}

サマリーから [**Explore connection**](接続を探索) をクリックして [Connection View] で接続を開くか、[**View in CNM**](CNM で表示) をクリックします。Network Path が接続をテストしている場合は、[**View in Network Path**](Network Path で表示) をクリックすることもできます。

#### ネットワークパスセグメントのサマリー{#network-path-segment-summaries}

ネットワークパスセグメントのサマリーには、パス全体のシグナルである [**End-to-end latency**]、[**Probe loss rate**]、[**Unanswered run rate**] が表示されます。パスのすべてのセグメントに同じ値が表示されます。セグメントを比較するには、各セグメントの線にあるレイテンシラベルを使用します。すべてのプローブが失敗したセグメントでは、点線上に [**FAILED**](失敗) と表示されます。

{{< img src="network_performance_monitoring/l1_l7_map/path-segment-summary-hover.png" alt="ネットワークパスセグメントのホバーサマリー。プローブ損失率、無応答実行率、エンドツーエンドレイテンシ、および [View in Network Path] ボタンを含みます。" >}}

サマリーから [**View in Network Path**] をクリックすると、パスの両端のホストでフィルタリングされた Network Path エクスプローラーが開きます。ソースと宛先がサービス、コンテナ、またはポッドである場合は、[**Explore connection**] をクリックして、パスの両端のホストの [Connection View] を開くこともできます。

#### ネットワークパスホップのサマリー{#network-path-hop-summaries}

ホップのサマリーには、IP(インターネットプロトコル) アドレス、AS(自律システム) 名、AS 番号、都市、国、および [**Hop RTT Latency**](ホップの往復時間レイテンシ) が表示されます。

{{< img src="network_performance_monitoring/l1_l7_map/path-hop-summary-hover-wide.png" alt="ネットワークパスホップのホバーサマリー。IPアドレス、AS名と番号、場所、ホップレイテンシ、通過回数が表示されます。" style="width:70%;" >}}

NDM(Network Device Monitoring) で監視されているネットワークデバイスであるホップの場合、サマリーにはデバイスの詳細へのリンクも含まれます。ホップをクリックして、デバイスのサイドパネルを開きます。

### マップ上のアイテムをクリック{#click-items-on-the-map}

リソースをクリックすると、そのサイドパネルがマップ上に開きます。たとえば、ホストをクリックすると、ホストのサイドパネルが開きます。ネットワークデバイスであるホップをクリックすると、NDMのデバイスサイドパネルが開きます。

{{< img src="network_performance_monitoring/l1_l7_map/resource-side-panel.png" alt="マップ上のサービスをクリックした後にL1～L7マップ上に開かれる、サービスのAPMサイドパネル。" >}}

[**+N more**](さらに +N 件) をクリックすると、詳細ペインに、その項目が表すリソース、接続、またはネットワークパスの検索可能なリストが表示されます。

単一の接続線、ネットワークパスセグメント、またはASグループをクリックしても、マップや詳細ペインは変更されません。AS グループ内のホップを表示するには、グループにカーソルを合わせ、[**Expand**](展開) をクリックします。

## L1～L7マップで問題を調査する{#investigate-an-issue-with-the-l1-to-l7-map}

### 状態が悪化したリソースの原因を特定する{#find-the-cause-of-a-degraded-resource}

サービスなどのリソースの動作が遅い、または正常に機能していない場合に、このワークフローを使用します。これにより、原因がリソースの依存関係、インフラストラクチャ、接続のいずれにあるかを判断できます。

1. [Resource View] で、APM(Application Performance Monitoring) で高レイテンシが発生しているサービスなど、状態が悪化したリソースを選択します。
1. 期間を問題が発生し始めた時間帯に設定します。
1. アップストリームおよびダウンストリームのリソースと構成スタックを確認します。赤色の [Critical](重大) またはオレンジ色の [Degraded](低下) のリソースや接続にカーソルを合わせると、そのシグナルを確認できます。

    **注**: マップのステータスはネットワークシグナルのみに基づいているため、最初に選択したリソースが赤色ではない場合があります。
1. 問題がリソースの実行基盤であるインフラストラクチャに起因するかどうかを確認するには、状態が悪化したコンテナ、ポッド、またはホストにカーソルを合わせ、[**Explore**] をクリックします。マップがそのリソースを中心に再描画され、そのリソース上で実行されている他のサービスや、通信先のリソースが表示されます。
1. 問題が接続にあるかどうかを確認するには、状態が悪化した接続にカーソルを合わせ、[**Explore connection**] をクリックします。マップが [Connection View] に切り替わります。続けるには、[接続のどこで状態が悪化しているかを特定する](#find-where-a-connection-degrades)ワークフローに従います。
1. 原因と思われるものが見つかったら、詳細ペインから操作を続行します。[**View details**](詳細を表示) をクリックして、リソースのサイドパネルを開きます。リソースを対応する製品で開くには、[**View in APM**](APM で表示) などの製品リンクをクリックします。

### 接続のどこで状態が悪化しているかを特定する{#find-where-a-connection-degrades}

2つのリソース間で通信できない場合や、通信が遅い場合にこのワークフローを使用します。これにより、接続のネットワークシグナルと、パスに沿った各セグメントのレイテンシを確認できます。

1. 2 つのリソースの [Connection View] を開きます。L1 to L7 Map ページで 2 つのリソースを選択し、ソースが探索対象のリソースである状態で [**Add destination**](宛先を追加) をクリックするか、2 つのリソース間の接続で [**Explore connection**] をクリックします。
1. 期間を問題が発生し始めた時間帯に設定します。
1. 2 つのスタック間のネットワーク接続にカーソルを合わせ、セットアップ失敗率、リセット率、再送率を確認します。
1. 2 つのスタック間のネットワークパスを確認します。各セグメントの線のラベルにはそのセグメントのレイテンシが表示され、[**FAILED**](失敗) はすべてのプローブが失敗したセグメントを示します。AS(自律システム) グループ内のホップを確認するには、グループにカーソルを合わせ、[**Expand**](展開) をクリックします。ホップにカーソルを合わせると、そのレイテンシを確認できます。
1. ホップが NDM(Network Device Monitoring) によって監視されているネットワークデバイスである場合は、そのホップをクリックしてデバイスのサイドパネルを開きます。
1. CNM(Cloud Network Monitoring) で基盤となるトラフィックを調査するには、詳細ペインで [**View connection in CNM**](CNM で接続を表示) をクリックします。
1. Network Path のテストを確認するには、ネットワークパスのセグメントにカーソルを合わせ、[**View in Network Path**](Network Path で表示) をクリックします。Network Path エクスプローラーが開き、パスの両端にあるホストでフィルタリングされます。

## トラブルシューティング {#troubleshooting}

### マップを利用できません {#the-map-is-not-available}

L1 to L7 Map が [**Network Monitoring**](ネットワークモニタリング) の下に表示されない場合は、組織が Preview にアクセスできることを確認します。組織で CNM を使用していない場合、ページにはマップを利用できない旨と、CNM を設定するためのリンクが表示されます。L1 to L7 Map は、Datadog for Government サイトでは利用できません。マップにアクセスできない場合は、[Datadogサポート][12]にお問い合わせください。

### マップに一部しか表示されない、または何も表示されない {#the-map-shows-a-partial-view-or-is-empty}

選択した時間枠において、選択したリソースまたは接続のトラフィックデータが CNM に存在しない場合、マップにはデータの一部のみが表示されるか、接続されたリソースがまったく表示されません。CNM データがない場合、マップは構成スタックやリソース間のトラフィックを表示できません。Network Path データは、利用可能な場合に表示されます。

データが表示されないのは、そのリソースに対して CNM が設定されていないか、リソースにトラフィックがなかったことが原因である可能性があります。マップでは、これらのケースを区別することはできません。

1. ワークロードに対して CNM が設定されていない場合は、[Cloud Network Monitoring を設定][8]します。
1. CNM が設定されている場合は、[CNM][14] でリソースまたは接続を開き、トラフィックがある時間枠を見つけます。マップ上で同じ時間枠を選択します。
1. CNM でトラフィックが表示されているにもかかわらずマップで一部しか表示されない場合は、[Datadog サポート][12]にお問い合わせください。リソース名と時間枠を記載してください。

### サービス、コンテナ、またはポッドが表示されない {#a-service-container-or-pod-is-missing}

[APM][2]、[Containers Explorer][18]、[Kubernetes Explorer][16] など、対応する製品でワークロードが表示されるか確認します。サービスが見つからない場合は、ホスト、ポッド、またはコンテナから調査を開始します。各レイヤーを追加する製品については、[前提条件](#prerequisites)セクションを参照します。

### ホストが IP(インターネットプロトコル) アドレスとして表示される {#a-host-appears-as-an-ip-address}

Datadog Agent がホストにインストールされていない可能性があります。ホストの構成スタックを確認するには、[Agent をインストール][9]します。

### 接続にホップバイホップのパスがない{#a-connection-has-no-hop-by-hop-path}

送信元と宛先に対して Network Path が設定されていない場合は、[Network Path をセットアップ][10]し、それらの間でテストを作成します。

選択した時間枠に、Network Path で送信元と宛先の間の結果が得られていることを確認します。確認するには、[Network Path][15] で送信元と宛先を開きます。CNM のトラフィックは、同じ送信元と宛先に対して Network Path テストや完全なルートが存在することを保証するものではありません。送信元と宛先がサービス、コンテナ、またはポッドの場合、テストの宛先が、宛先のサービス、コンテナ、またはポッドが稼働するホストである場合にのみ、マップにパスが表示されます。宛先の前にあるロードバランサーなど、他の宛先へのパスは表示されません。

### ホップがデバイスではなくIPアドレスとして表示される{#a-hop-appears-as-an-ip-address-instead-of-a-device}

NDM がそのデバイスを監視しているかどうかを確認します。監視していない場合、ホップは利用可能な AS または場所の情報とともに IP アドレスとして表示されます。ホップからデバイスのサイドパネルを開くには、そのデバイスに対して [NDM をセットアップ][11]します。

### ステータスやメトリクスが他の製品と異なる{#a-status-or-metric-is-different-in-another-product}

同じ時間枠で同じリソースまたは接続を比較し、各製品がどのシグナルを表示しているかを確認します。マップのステータスはネットワークシグナルに基づいているため、[APM][2] や [Infrastructure List][17] におけるリソースの健全性とは異なる場合があります。詳細については、[マップのステータスとネットワークシグナル](#map-status-and-network-signals)のセクションを参照します。

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/network_monitoring/cloud_network_monitoring/
[2]: /ja/tracing/
[3]: /ja/containers/
[4]: /ja/containers/kubernetes/
[5]: /ja/network_monitoring/network_path/
[6]: /ja/network_monitoring/devices/
[7]: https://app.datadoghq.com/network/l1-to-l7-map
[8]: /ja/network_monitoring/cloud_network_monitoring/setup/
[9]: /ja/agent/
[10]: /ja/network_monitoring/network_path/setup/
[11]: /ja/network_monitoring/devices/setup/
[12]: /ja/help/
[13]: /ja/network_monitoring/devices/topology/
[14]: https://app.datadoghq.com/network
[15]: https://app.datadoghq.com/network/path
[16]: /ja/containers/monitoring/kubernetes_explorer/
[17]: /ja/infrastructure/list/
[18]: /ja/containers/monitoring/containers_explorer/
[20]: /ja/network_monitoring/cloud_network_monitoring/network_map/
---
aliases:
- /ja/network_monitoring/devices/network_topology_map
- /ja/network_monitoring/devices/device_topology_map
code_lang: topology
code_lang_weight: 0
further_reading:
- link: https://www.datadoghq.com/blog/visualize-network-device-topology/
  tag: ブログ
  text: Device Topology Map でオンプレミスネットワーク全体の関係を可視化
- link: /network_monitoring/devices/data
  tag: ドキュメント
  text: Network Device Monitoring で収集されるデータ
- link: https://www.datadoghq.com/blog/monitor-snmp-with-datadog/
  tag: ブログ
  text: Datadog による SNMP の監視
title: Device Topology Map
type: multi-code-lang
---
## 概要 {#overview}

[Network Device Topology Map][2] は、[Cloudcraft][7] の図を使用して、ネットワークの物理的な接続をインタラクティブに視覚化します。このマップは、デバイス、そのインターフェース、およびそれらの間の関係を自動的に検出して表示します。この可視化機能は、ネットワークデバイスの問題を特定し、上流と下流への影響を把握し、接続の問題をトラブルシューティングし、インフラストラクチャ内のトラフィックの流れについて洞察を得るのに役立ちます。

{{< img src="/network_device_monitoring/network_topology_map/network_topology_map_new_4.mp4" alt="ユーザーがチーム、サービス、ベンダーのタグを Network Device Topology Map に追加し、デバイスを選択して NDM デバイスビューを開きます。" video="true" >}}

## セットアップ {#setup}

Datadog Agent バージョン 7.52 以降では、トポロジーデータが自動的に収集されます。追加のインストールは不要です。

### 前提条件 {#prerequisites}

1. デバイスで SNMP (Simple Network Management Protocol) を使用した LLDP (Link Layer Discovery Protocol) や CDP (Cisco Discovery Protocol) が有効になっていること。接続されたデバイスが相互に検出できるよう、同じプロトコルを使用します。LLDP はより一般的な選択肢であるため、通常は LLDP が推奨されます。
2. Datadog Agent バージョン 7.52 以降がインストールされていること。

## ナビゲーションオプション {#navigation-options}

[Network Topology Map](ネットワークトポロジーマップ) では、以下のナビゲーションオプションを利用できます。

### Group by {#group-by}

{{< ui >}}Group By{{< /ui >}} の下で、`location` や `vendor` などのタグを使用して、デバイスの視覚化方法を選択します。

{{< img src="/network_device_monitoring/network_topology_map/device-topology-group_by_2.png" alt="場所とベンダーのタグを表示する [Group by](グループ化) コントロール。" style="width:90%;" >}}

### デバイスのフィルタリング {#filter-devices}

{{< ui >}}\+ Filter{{< /ui >}} ドロップダウンを選択して、Device Topology Map に表示されるデバイスを絞り込みます。

{{< img src="/network_device_monitoring/network_topology_map/device_topology_filter_3.png" alt="フィルタードロップダウンが開いている Device Topology Map。" style="width:90%;" >}}

**注:**  {{< ui >}}Filter Devices{{< /ui >}} 設定は、検索バーのデバイスファセットでフィルタリングするクエリを含め、すべてのクエリで Device Topology Map に表示されるデバイスを決定します。

### リソース {#resources}

{{< ui >}}Resource{{< /ui >}} ドロップダウンを使用して、ファイアウォール、アクセスポイント、ルーターなどの特定のデバイスタイプで図をフィルタリングします。

{{< img src="/network_device_monitoring/network_topology_map/resources_dropdown.png" alt="[Resources](リソース) ドロップダウンが開き、[Unmonitored Device](監視対象外のデバイス) のチェックが外れている Device Topology Map。" style="width:30%;" >}}

デフォルトでは、{{< ui >}}Unmonitored Device{{< /ui >}} オプションはオフになっており、Network Device Monitoring で直接監視されず、隣接する監視対象デバイスから LLDP/CDP を通じて検出されたデバイスは非表示になります。このオプションをオンにすると、これらの監視対象外のデバイスが図に表示されます。

## デバイスの調査 {#investigating-devices}

Device Topology Map では、ネットワークの物理的な接続の概要を表示するだけでなく、個々のデバイスを調査して、その接続、フロー、全体的なステータスを把握できます。デバイスにカーソルを合わせるとステータスと主要なメトリックが表示され、クリックすると IP アドレス、タグ、スループット、CPU、メモリなどの詳細を含む NDM デバイスビューが開きます。

デバイスを調査する際は、デバイスビューの右上にある {{< ui >}}Open Device Page{{< /ui >}} ドロップダウンをクリックして、[NetFlow Monitoring][1] やその他の関連ページに移動し、詳しく調査します。

{{< img src="/network_device_monitoring/network_topology_map/network_topology_map_device_inspect_view_7.png" alt="デバイスが選択され、NDM デバイスビューに情報が表示されている Network Device Topology Map。" style="width:100%;" >}}

### 依存関係 {#dependencies}

NDM デバイスビューの {{< ui >}}Dependencies{{< /ui >}} セクションでは、物理的に接続されているネットワークデバイス、エンドポイント、VPN トンネルの数が一目でわかるほか、隣接デバイスのグラフも表示されます。

{{< img src="/network_device_monitoring/network_topology_map/topology_dependencies_2.png" alt="接続されたデバイスのグラフを含む [Dependencies](依存関係) セクションを表示している NDM デバイスビュー。" style="width:100%;" >}}

{{< ui >}}View dependencies{{< /ui >}} をクリックして、デバイスページ全体を開きます。{{< ui >}}Dependencies{{< /ui >}} タブで、{{< ui >}}VPN tunnels{{< /ui >}}、{{< ui >}}Network devices{{< /ui >}}、または {{< ui >}}Endpoints{{< /ui >}} オプションを選択して、依存関係ビューを切り替えます。

<div class="alert alert-info">
VPN の依存関係には、<a href="/network_monitoring/devices/vpn_monitoring/">VPN Monitoring</a> の設定が必要です。エンドポイントの依存関係には、<a href="/infrastructure/end_user_device_monitoring/">End User Device Monitoring (EUDM)</a> の設定が必要です。
</div>

#### VPN トンネル {#vpn-tunnels}

{{< ui >}}VPN tunnels{{< /ui >}} ビューには、トポロジーグラフと、接続された VPN のピア IP アドレス、プロトコル、インターフェース、宛先サブネットを示すテーブルが並べて表示されます。

{{< img src="/network_device_monitoring/network_topology_map/network_topology_map_VPN_tunnels.png" alt="[VPN tunnels](VPN トンネル) タブが選択された NDM デバイスページの [Dependencies] タブ。トポロジーグラフと、接続された VPN のテーブルが表示されています。" style="width:100%;" >}}

#### ネットワークデバイス {#network-devices}

{{< ui >}}Network devices{{< /ui >}} ビューには、トポロジーグラフと、接続されたデバイスのステータス、デバイス名、IP アドレス、モニター、ローカルインターフェース、リモートインターフェースを示すテーブルが並べて表示されます。

{{< img src="/network_device_monitoring/network_topology_map/network_topology_map_network_devices.png" alt="[Network devices](ネットワークデバイス) タブが選択された NDM デバイスページの [Dependencies] タブ。ステータスごとに色分けされた 11 台の接続済みデバイスのトポロジーグラフと、接続済みデバイスの詳細を示すテーブルが表示されています。" style="width:100%;" >}}

#### エンドポイント {#endpoints}

{{< ui >}}Endpoints{{< /ui >}} ビューには、トポロジーグラフと、エンドユーザーデバイスおよびそのステータスのテーブルが並べて表示されます。グラフ内のエンドポイントを選択すると、詳細を表示し、[EUDM][12]でそのエンドポイントにアクセスできます。

{{< img src="/network_device_monitoring/network_topology_map/network_topology_map_endpoints.png" alt="[Endpoints](エンドポイント) タブが選択された NDM デバイスページの [Dependencies] タブ。5 台の接続済みエンドユーザーデバイスのトポロジーグラフ(1 台のデバイスの詳細ビューが開いている状態)と、接続済みデバイスの詳細を示すテーブルが表示されています。" style="width:100%;" >}}

### ネットワークパス {#network-paths}

NDM デバイスページの {{< ui >}}Network paths{{< /ui >}} タブには、そのデバイスを通過する [ネットワークパス][13] が表示されます。リストには、各パスの送信元と宛先、および平均到達性と平均レイテンシが表示されます。パスをクリックして、詳細を表示します。

トポロジグラフには、選択したデバイスを通過する各パスの送信元と宛先が表示されます。

{{< ui >}}View tests{{< /ui >}} をクリックして、Network Path で関連するテストを開きます。

### メトリック {#metrics}

NDM デバイスビューの {{< ui >}}Metrics{{< /ui >}} タブをクリックすると、CPU 使用率、メモリ使用率、スループットなど、デバイスの主要なメトリックを確認できます。概要統計が上部に表示され、各メトリックが時系列のグラフとして表示されます。{{< ui >}}View all metrics{{< /ui >}} をクリックして、収集されたメトリックの全リストを確認します。

{{< img src="/network_device_monitoring/network_topology_map/metrics_3.png" alt="[Metrics](メトリック) タブを開いた NDM デバイスビュー。CPU、メモリ、スループットのグラフが表示されています。" style="width:100%;" >}}

### トラフィック {#traffic}

{{< ui >}}Traffic{{< /ui >}} タブをクリックして、デバイスの合計、インバウンド、アウトバウンドのスループットを表示します。トラフィックグラフには経時的なアクティビティが表示され、{{< ui >}}Top Conversations{{< /ui >}} テーブルには、ビットレート、パケットレート、合計バイト数とともに、トラフィック量が最も多い送信元から宛先へのフローが一覧表示されます。{{< ui >}}View traffic{{< /ui >}} をクリックして、デバイスの概要ページおよび [NetFlow Monitoring][1] で詳しく調査します。

{{< img src="/network_device_monitoring/network_topology_map/traffic_2.png" alt="スループット統計、トラフィックグラフ、[Top Conversations](上位の通信) テーブルが表示されている、[Traffic](トラフィック) タブを開いた NDM デバイスビュー。" style="width:100%;" >}}

### イベント {#events}

{{< ui >}}Events{{< /ui >}} タブをクリックして、Syslog メッセージと SNMP トラップを 1 つの統合ビューで表示します。フィルターを使用して、イベントタイプ別に結果を絞り込みます。イベント量の急増が視覚的に強調表示されるため、エラーの特定と調査に役立ちます。

{{< img src="/network_device_monitoring/network_topology_map/events.png" alt="[Events](イベント) タブを開いた NDM デバイスビュー。Syslog メッセージと SNMP トラップが表示されています。" style="width:100%;" >}}

### フローの詳細を表示{#view-flow-details}

{{< ui >}}Open Device Page{{< /ui >}} ドロップダウンをクリックして {{< ui >}}NetFlow Monitoring{{< /ui >}} を選択すると、デバイスのトラフィックの送信元、宛先、量を調査できます。データはデバイスの `@device.ip` に基づいて自動的にフィルタリングされます。詳細については、[NetFlow Monitoring][1] を参照してください。

{{< img src="/network_device_monitoring/network_topology_map/netflow_tab_4.png" alt="[Open Device Page](デバイスページを開く) ドロップダウンに [NetFlow Monitoring] オプションが表示されている NDM デバイスビュー。" style="width:100%;" >}}

### デバイス設定{#device-settings}

NDM デバイスビューで {{< ui >}}Device Settings{{< /ui >}} アイコンをクリックして、[Device Settings](デバイス設定) パネルを開きます。{{< ui >}}Information{{< /ui >}} タブには、一般情報 (名前、名前空間、説明)、ネットワーク情報 (IP アドレス、サブネット、地理的位置情報)、ハードウェア情報 (モデル、ベンダー、OS、バージョン) が表示されます。{{< ui >}}Tags{{< /ui >}} タブでは、デバイスに関連付けられたタグを表示および管理できます。

{{< img src="/network_device_monitoring/network_topology_map/device_settings.png" alt="NDM デバイスの [Device Settings] パネル。[Information](情報) タブに一般情報、ネットワーク情報、ハードウェア情報が表示されています。" style="width:90%;" >}}

### リンクの詳細{#link-details}

デバイス間のリンクをクリックすると、トラフィック量、帯域幅使用率、エラー、破棄数などの接続の詳細を確認でき、[Device Overview][10](デバイスの概要) または [NetFlow Monitoring][11] でデータを表示することもできます。

{{< img src="/network_device_monitoring/network_topology_map/link_details.mp4" alt="デバイス間のリンクをクリックして、追加のリンク詳細を表示しているユーザー。" video="true" >}}

### アイコンの凡例{#icon-legend}

SNMP デバイスには、[デバイスプロファイル][4]で定義された各デバイスノードのデバイスタイプに基づいて、対応するアイコンが割り当てられます。

<table>
  <colgroup>
    <col style="width:20%">
    <col style="width:20%">
  </colgroup>
  <tr>
    <th>アイコン</th>
    <th>説明</th>
  </tr>
  <tr>
    <td style="text-align:center;">{{<img src="/network_device_monitoring/network_topology_map/icons/access-point.png" alt="アクセスポイントアイコン" style="width:10%; border:none;" popup="false">}}</td>
    <td>アクセスポイント</td>
  </tr>
  <tr>
    <td style="text-align:center;">{{<img src="/network_device_monitoring/network_topology_map/icons/firewall.png" alt="ファイアウォールアイコン" style="width:10%; border:none;" popup="false">}}</td>
    <td>ファイアウォール</td>
  </tr>
  <tr>
    <td style="text-align:center;">{{<img src="/network_device_monitoring/network_topology_map/icons/router.png" alt="ルーターアイコン" style="width:10%; border:none;" popup="false">}}</td>
    <td>Router</td>
  </tr>
  <tr>
   <td style="text-align:center;">{{<img src="/network_device_monitoring/network_topology_map/icons/server.png" alt="サーバーアイコン" style="width:10%; border:none;" popup="false">}}</td>
    <td>Server</td>
  </tr>
  <tr>
    <td style="text-align:center;">{{<img src="/network_device_monitoring/network_topology_map/icons/switch.png" alt="スイッチアイコン" style="width:10%; border:none;" popup="false">}}</td>
    <td>スイッチ</td>
  </tr>
  <tr>
    <td style="text-align:center;">{{<img src="/network_device_monitoring/network_topology_map/icons/device.png" alt="デバイスアイコン" style="width:10%; border:none;" popup="false">}}</td>
    <td>デバイス</td>
  </tr>
</table>

## トラブルシューティング {#troubleshooting}

Network Topology Map の使用中に問題が発生した場合は、以下のトラブルシューティングのガイドラインを参照します。さらにサポートが必要な場合は、[Datadog support][5] にお問い合わせください。

### 空のマップメッセージ {#empty-map-message}

{{< img src="/network_device_monitoring/network_topology_map/no_devices_found.png" alt="NDM が設定されていない場合、またはフィルタリングによってデバイスが除外された場合に表示される「デバイスが見つかりません」というメッセージです。" style="width:80%;" >}}

NDM が設定されていないため、デバイスがありません。

### 接続が見つかりません / 表示する接続済みデバイスがありません {#no-connections-found-no-connected-devices-to-show}

{{< img src="/network_device_monitoring/network_topology_map/no_connections_found.png" alt="NDM が設定されていない場合、またはフィルタリングによってデバイスが除外された場合に表示される「デバイスが見つかりません」というメッセージです。" style="width:80%;" >}}

-  監視対象外のデバイスを表示するには、{{< ui >}}Unmonitored Device{{< /ui >}} をオンにします。
-  分類タグを使用して、情報階層を含むマップビューを理解しやすくします。

### 表示されないデバイス/接続 {#missing-devicesconnections}

デバイストポロジーマップのデータは、SNMP (Simple Network Management Protocol) で収集された LLDP (Link Layer Discovery Protocol) と CDP (Cisco Discovery Protocol) の情報に基づいています。マップにデバイスや接続が表示されない場合は、以下を確認してください。

-  Datadog Agent バージョン 7.52 以降がインストールされていること。
-  デバイスで LLDP や CDP が有効であり、それらの情報を SNMP で取得できること。

以下のコマンドを使用して、デバイスが LLDP と CDP のデータを公開していることを確認します。

LLDP データの場合: 

```yaml
sudo -u dd-agent datadog-agent snmp walk <DEVICE_IP> 1.0.8802
```
CDP データの場合
```yaml:
sudo -u dd-agent datadog-agent snmp walk <DEVICE_IP> 1.3.6.1.4.1.9.9.23
```

### 表示されない接続またはリンク {#missing-connections-or-links}

デバイスが LLDP または CDP でトポロジーデータを公開しているにもかかわらず、一部の接続が表示されない場合は、{{< ui >}}Unmonitored Device{{< /ui >}} がオン (チェック済み) になっていることを確認します。監視されていないデバイスへの接続は、このオプションがオンになっている場合にのみ表示されます。

### マップ上に表示される監視されていないデバイス{#unmonitored-devices-showing-on-map}

デバイストポロジーマップには、LLDP または CDP で検出されたすべてのデバイスが表示されます。これらは、SNMP でまだ監視されていない新しいデバイスか、対応する監視対象デバイスに [対応付け](#device-resolution) られなかった既存のデバイスである可能性があります。
{{< ui >}}Unmonitored Device{{< /ui >}} を選択すると、これらのノードを非表示にできます。

### マップ上で重複しているデバイス{#device-duplicated-on-map}

デバイストポロジーマップには、LLDP または CDP、あるいはその両方で検出されたすべてのデバイスが表示されます。場合によっては、これらのデバイスはすでに SNMP で監視されていますが、対応する監視対象デバイスに [対応付け](#device-resolution) られないことがあります。この場合、デバイスは 2 つのノードとして表示され、1 つは監視対象デバイスを、もう 1 つは LLDP/CDP で検出されたデバイスを表します。
{{< ui >}}Unmonitored Device{{< /ui >}} を選択して、監視対象外のノードを非表示にします。

### マップ上の境界線のないノードまたは黒いノード{#borderless-or-black-nodes-on-the-map}

デバイストポロジーマップ上の境界線のないノードまたは黒いノードは、LLDP または CDP で検出されたデバイスのうち、NDM で監視するように構成されていないものや、対応する [監視対象デバイス](#device-resolution) に対応付けられないものを表している可能性があります。

## デバイスの対応付け{#device-resolution}

デバイストポロジーマップは、NDM で監視されているデバイスとその物理接続の概要を示します。トポロジーのリンクデータは、SNMP で収集された LLDP (Link Layer Discovery Protocol) または CDP (Cisco Discovery Protocol) の情報に基づいています。
LLDP または CDP で検出された接続は、すでに SNMP で監視されているデバイスに対応している場合があります。デバイスの対応付けとは、検出されたデバイスを監視対象デバイスと照合することです。

### デバイスの対応付けの失敗{#device-resolution-failures}

デバイスが NDM で監視されていない場合、または LLDP や CDP のデータが不十分で、検出されたデバイスを監視対象デバイスと照合できない場合、デバイスの対応付けに失敗することがあります。

## 次のステップ {#next-steps}

NDM には、インフラストラクチャを監視するための複数の可視化ツールが用意されています: 

- **[Device Geomap][9]**: 各拠点のデバイスの地理的分布を表示し、地域的な問題やカバレッジのギャップを特定します。
- **[Device Overview][10]**: 個々のデバイスの詳細なメトリクスとパフォーマンスデータにアクセスします。
- **[NetFlow Monitoring][1]**: ネットワーク全体のトラフィックフローと帯域幅使用率を分析します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/network_monitoring/netflow/
[2]: https://app.datadoghq.com/devices/maps/topology 
[3]: /ja/network_monitoring/devices/snmp_metrics/?tab=snmpv2#autodiscovery
[4]: /ja/network_monitoring/devices/profiles/
[5]: /ja/help
[6]: /ja/network_monitoring/devices/snmp_metrics/?tab=snmpv2#ping
[7]: /ja/datadog_cloudcraft/
[8]: /ja/network_monitoring/devices/topology
[9]: /ja/network_monitoring/devices/geomap
[10]: https://app.datadoghq.com/devices
[11]: https://app.datadoghq.com/devices/netflow
[12]: /ja/infrastructure/end_user_device_monitoring/
[13]: /ja/network_monitoring/network_path/
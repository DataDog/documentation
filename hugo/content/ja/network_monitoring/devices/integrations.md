---
aliases:
- /ja/network_monitoring/devices/sd-wan
description: Network Device Monitoring (NDM)でサポートされているインテグレーションを確認する
further_reading:
- link: /network_monitoring/devices/data
  tag: doc
  text: SNMP メトリクスリファレンス
- link: https://www.datadoghq.com/blog/monitor-meraki/
  tag: ブログ
  text: Datadog で Cisco Meraki を監視する
- link: https://www.datadoghq.com/architecture/network-observability-sd-wan-reference-architecture/
  tag: アーキテクチャセンター
  text: SD-WAN リファレンスアーキテクチャ
title: NDM でサポートされているインテグレーション
---
## 概要 {#overview}

Network Device Monitoring (NDM)は、ルーター、スイッチ、ファイアウォール、SD-WANプラットフォーム、仮想インフラストラクチャ向けのインテグレーションに対応しており、その数は増え続けています。以下の表を使用して、NDM の収集をサポートするインテグレーションと、それぞれの Datadog への接続方法を確認します。

<div class="alert alert-info">以下に示すインテグレーション以外にも、NDMには80を超える<a href="/network_monitoring/devices/supported_devices/">サポート対象ベンダー</a>向けの組み込みSNMPプロファイルが含まれています。</div>

## ソフトウェア定義ネットワーク {#software-defined-networking}

以下のインテグレーションは、NDM収集をサポートする**ソフトウェア定義およびエッジネットワーキングプラットフォーム**を対象としています。SD-WAN は、ソフトウェア定義ネットワーク (SDN) の原則を使用して広域ネットワーク (WAN) のパフォーマンスを管理および最適化するネットワーキング技術の一種です。これらは、分散サイト全体にわたるリンクの健全性、スループット、接続性に関する可視性を提供します。

{{< card-grid card_width="130px" >}}
  {{< image-card href="/integrations/cisco-aci/" src="integrations_logos/cisco-aci_small.svg" alt="cisco-aci" >}}
  {{< image-card href="/integrations/cisco-sdwan/" src="integrations_logos/cisco-sdwan_small.svg" alt="cisco-sdwan" >}}
  {{< image-card href="/integrations/velocloud-sd-wan/" src="integrations_logos/velocloud-sd-wan_small.svg" alt="velocloud" >}}
  {{< image-card href="/integrations/fortinet-fortimanager/" src="integrations_logos/fortinet-fortimanager_small.svg" alt="fortinet fortimanager" >}}
  {{< image-card href="/integrations/versa/" src="integrations_logos/versa-networks-logo-small.svg" alt="versa" >}}
  {{< image-card href="/integrations/hpe-aruba-edgeconnect/" src="integrations_logos/snmp-aruba_small.svg" alt="hpe aruba edgeconnect" >}}
{{< /card-grid >}}

| インテグレーション | 概要 | 収集タイプ |
|---|---|---|
| [Cisco ACI](/integrations/cisco-aci/) | APIC REST APIを介して、Cisco Application Centric Infrastructure (ACI)ファブリックトポロジ、エンドポイントグループの健全性、およびテナントポリシーのステータスを監視します。| エージェントベース |
| [Cisco SD-WAN](/integrations/cisco-sdwan/) | vManage REST APIを介して、Cisco Catalyst SD-WAN (vManage)からデバイスの健全性、トンネルステータス、およびWANリンクパフォーマンスメトリクスを収集します。| エージェントベース |
| [VMware VeloCloud SD-WAN](/integrations/velocloud-sd-wan/) | VMware VeloCloud Orchestrator APIから、SD-WANエッジデバイスの健全性、リンク品質、およびアプリケーションパフォーマンスを監視します。| クローラーベース |
| [Fortinet FortiManager](/integrations/fortinet-fortimanager/) | JSON-RPC APIを介して、Fortinet FortiManagerから管理対象デバイスのインベントリ、ポリシー展開ステータス、およびシステム健全性メトリクスを収集します。| クローラーベース |
| [Versa Networks](/integrations/versa/) | Versa Director APIを介して、Versa SD-WANアプライアンスのデバイス健全性、SLAパフォーマンス、およびアプリケーション認識型ルーティングのメトリクスを監視します。| エージェントベース |
| [HPE Aruba EdgeConnect](/integrations/hpe-aruba-edgeconnect/) | OrchestratorおよびアプライアンスのREST APIを介して、Orchestratorによって管理されるEdgeConnect SD-WANアプライアンスのデバイス健全性、インターフェースおよびトンネルのパフォーマンス、QoS、および回線SLAメトリクスを監視します。| エージェントベース |

## ワイヤレスネットワーキング {#wireless-networking}

以下のインテグレーションは、NDM の収集をサポートする **ワイヤレスネットワーキングプラットフォーム**を対象としています。これらのインテグレーションにより、ワイヤレスインフラストラクチャ全体のワイヤレスアクセスポイント、クライアント接続、およびネットワークパフォーマンスを可視化できます。

{{< card-grid card_width="200px">}}
  {{< image-card href="/integrations/meraki/" src="integrations_logos/meraki.png" alt="meraki" >}}
  {{< image-card href="/integrations/juniper-mist/" src="integrations_logos/juniper-mist_small.svg" alt="juniper-mist" >}}
  {{< image-card href="/integrations/aruba-central/" src="integrations_logos/aruba-central_small.svg" alt="aruba-central" >}}
  {{< image-card href="/integrations/cisco-catalyst-center/" src="integrations_logos/cisco_small.svg" alt="cisco catalyst center" >}}
{{< /card-grid >}}

| インテグレーション | 概要 | 収集タイプ |
|---|---|---|
| [Cisco Meraki](/integrations/meraki/) | Meraki Dashboard API を介して、Cisco Meraki のクラウド管理ネットワークからネットワークデバイスのステータス、クライアント数、およびアップリンクのパフォーマンスを収集します。| クローラーベース |
| [Juniper Mist](/integrations/juniper-mist/) | Juniper Mist APIを通じて、アクセスポイント、スイッチ、ゲートウェイを含む、クラウド管理型のJuniper Mistのワイヤレス、有線、およびWANネットワークインフラストラクチャのエンドツーエンドの可視性を提供します。| クローラーベース |
| [Aruba Central](/integrations/aruba-central/) | Aruba Central APIを通じて、アクセスポイントやスイッチを含む、Aruba Centralで管理されているネットワークデバイスの健全性とパフォーマンスのメトリクスを監視します。| クローラーベース |
| [Cisco Catalyst Center](/integrations/cisco-catalyst-center/) | Catalyst Center REST APIを通じて、デバイスインベントリ、サイトおよびクライアントの健全性スコア、Assuranceの問題などを含め、Cisco Catalyst Centerで管理されているスイッチ、ルーター、ワイヤレスコントローラー、およびアクセスポイントを監視します。| エージェントベース |

## ネットワークおよびセキュリティ管理 {#network-and-security-management}

以下のインテグレーションは、NDM の収集をサポートする **ファイアウォール管理プラットフォーム**を対象としています。これらのインテグレーションにより、セキュリティインフラストラクチャ全体にわたるファイアウォールのインベントリ、健全性、およびパフォーマンスを可視化できます。

{{< card-grid card_width="130px" >}}
  {{< image-card href="/integrations/pan-firewall/" src="integrations_logos/palo-alto-panorama_small.svg" alt="palo alto networks panorama" >}}
{{< /card-grid >}}

| インテグレーション | 概要 | 収集タイプ |
|---|---|---|
| [Palo Alto Networks Panorama](/integrations/pan-firewall/#metrics) | Panoramaで管理されているファイアウォールを検出し、PAN-OS XML APIを通じて各ファイアウォールからインベントリ、高可用性、インターフェース、トンネル、ルーティング、およびリソースのメトリクスを収集します。| エージェントベース |

## 仮想化 {#virtualization}

NDM は、SNMP または API ベースのインテグレーションを通じてネットワークテレメトリを公開する **仮想化環境**も監視できます。これらのインテグレーションにより、ホストレベルのパフォーマンスと物理ネットワークのメトリクスを関連付けることができます。

{{< card-grid card_width="200px">}}
  {{< image-card href="/integrations/vsphere/" src="integrations_logos/vsphere.png" alt="vsphere" >}}
  {{< image-card href="/integrations/openstack/" src="integrations_logos/openstack.png" alt="openstack" >}}
  {{< image-card href="/integrations/proxmox/" src="integrations_logos/proxmox_small.svg" alt="proxmox" >}}
{{< /card-grid >}}

| インテグレーション | 概要 | 収集タイプ |
|---|---|---|
| [VMware vSphere](/integrations/vsphere/) | vCenter APIを通じて、vSphereホスト、仮想マシン、データストア、およびクラスターのリソース使用率とネットワークパフォーマンスを監視します。| エージェントベース |
| [OpenStack](/integrations/openstack/) | Nova、Neutron、CinderなどのOpenStackサービスから、ハイパーバイザー、VM、および仮想ネットワークのメトリクスを収集します。| エージェントベース |
| [Proxmox VE](/integrations/proxmox/) | Proxmox REST APIを通じて、Proxmox Virtual Environmentのノード、VM、およびコンテナのリソース使用状況とクラスターの健全性を監視します。| エージェントベース |

## 次のステップ {#next-steps}

- すぐに利用できるプロファイルの一覧については、[サポートされている NDM デバイス][1]のリストを確認します。
- [カスタム SNMP プロファイルを追加][2]して、ここに記載されていないデバイスにも NDM の監視対象を拡張する方法を確認します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/network_monitoring/devices/supported_devices
[2]: /ja/network_monitoring/devices/profiles/
---
aliases:
- /ko/network_monitoring/devices/sd-wan
description: Network Device Monitoring(NDM)에서 지원하는 통합 기능을 알아보세요.
further_reading:
- link: /network_monitoring/devices/data
  tag: 문서
  text: SNMP 메트릭 참조
- link: https://www.datadoghq.com/blog/monitor-meraki/
  tag: 블로그
  text: Datadog으로 Cisco Meraki 모니터링하기
- link: https://www.datadoghq.com/architecture/network-observability-sd-wan-reference-architecture/
  tag: 아키텍처 센터
  text: SD-WAN 참조 아키텍처
title: NDM 지원 통합
---
## 개요 {#overview}

Network Device Monitoring(NDM)은 라우터, 스위치, 방화벽, SD-WAN 플랫폼 및 가상 인프라를 위한 점점 더 많은 통합 기능을 지원합니다. 아래 표를 사용하여 NDM 수집을 지원하는 통합 기능과 각 통합 기능이 Datadog에 연결되는 방식을 확인하세요.

<div class="alert alert-info">아래 표시된 통합 기능 외에도 NDM에는 80개 이상의 <a href="/network_monitoring/devices/supported_devices/">지원되는 공급업체</a>를 위한 내장 SNMP 프로필이 포함되어 있습니다.</div>

## 소프트웨어 정의 네트워킹 {#software-defined-networking}

다음 통합 기능은 NDM 수집을 지원하는 **소프트웨어 정의 및 에지 네트워킹 플랫폼**을 다룹니다. SD-WAN은 소프트웨어 정의 네트워킹(SDN) 원칙을 사용하여 광역 네트워크(WAN)의 성능을 관리하고 최적화하는 네트워킹 기술의 한 유형입니다. 분산된 사이트 전반의 링크 상태, 처리량 및 연결성에 대한 가시성을 제공합니다.

{{< card-grid card_width="130px" >}}
  {{< image-card href="/integrations/cisco-aci/" src="integrations_logos/cisco-aci_small.svg" alt="cisco-aci" >}}
  {{< image-card href="/integrations/cisco-sdwan/" src="integrations_logos/cisco-sdwan_small.svg" alt="cisco-sdwan" >}}
  {{< image-card href="/integrations/velocloud-sd-wan/" src="integrations_logos/velocloud-sd-wan_small.svg" alt="velocloud" >}}
  {{< image-card href="/integrations/fortinet-fortimanager/" src="integrations_logos/fortinet-fortimanager_small.svg" alt="fortinet fortimanager" >}}
  {{< image-card href="/integrations/versa/" src="integrations_logos/versa-networks-logo-small.svg" alt="versa" >}}
  {{< image-card href="/integrations/hpe-aruba-edgeconnect/" src="integrations_logos/snmp-aruba_small.svg" alt="hpe aruba edgeconnect" >}}
{{< /card-grid >}}

| 통합 | 요약 | 수집 유형 |
|---|---|---|
| [Cisco ACI](/integrations/cisco-aci/) | APIC REST API를 통해 Cisco Application Centric Infrastructure(ACI) 패브릭 토폴로지, 엔드포인트 그룹 상태 및 테넌트 정책 상태를 모니터링합니다. | Agent 기반 |
| [Cisco SD-WAN](/integrations/cisco-sdwan/) | vManage REST API를 통해 Cisco Catalyst SD-WAN(vManage)에서 장치 상태, 터널 상태 및 WAN 링크 성능 메트릭을 수집합니다. | Agent 기반 |
| [VMware VeloCloud SD-WAN](/integrations/velocloud-sd-wan/) | VMware VeloCloud Orchestrator API를 통해 SD-WAN 에지 장치 상태, 링크 품질 및 애플리케이션 성능을 모니터링합니다. | Crawler 기반 |
| [Fortinet FortiManager](/integrations/fortinet-fortimanager/) | JSON-RPC API를 통해 Fortinet FortiManager에서 관리형 장치 인벤토리, 정책 배포 상태 및 시스템 상태 메트릭을 수집합니다. | Crawler 기반 |
| [Versa Networks](/integrations/versa/) | Versa Director API를 통해 Versa SD-WAN 어플라이언스의 장치 상태, SLA 성능 및 애플리케이션 인식 라우팅 메트릭을 모니터링합니다. | Agent 기반 |
| [HPE Aruba EdgeConnect](/integrations/hpe-aruba-edgeconnect/) | Orchestrator 및 어플라이언스 REST API를 통해 Orchestrator에서 관리하는 EdgeConnect SD-WAN 어플라이언스의 장치 상태, 인터페이스 및 터널 성능, QoS 및 회선 SLA 메트릭을 모니터링합니다. | Agent 기반 |

## 무선 네트워킹 {#wireless-networking}

다음 통합은 NDM 수집을 지원하는 **무선 네트워킹 플랫폼**을 다룹니다. 이러한 통합은 무선 인프라 전반의 무선 액세스 포인트, 클라이언트 연결 및 네트워크 성능에 대한 가시성을 제공합니다.

{{< card-grid card_width="200px">}}
  {{< image-card href="/integrations/meraki/" src="integrations_logos/meraki.png" alt="meraki" >}}
  {{< image-card href="/integrations/juniper-mist/" src="integrations_logos/juniper-mist_small.svg" alt="juniper-mist" >}}
  {{< image-card href="/integrations/aruba-central/" src="integrations_logos/aruba-central_small.svg" alt="aruba-central" >}}
  {{< image-card href="/integrations/cisco-catalyst-center/" src="integrations_logos/cisco_small.svg" alt="cisco catalyst center" >}}
{{< /card-grid >}}

| 통합 | 요약 | 수집 유형 |
|---|---|---|
| [Cisco Meraki](/integrations/meraki/) | Meraki Dashboard API를 통해 Cisco Meraki 클라우드 관리형 네트워크에서 네트워크 장치 상태, 클라이언트 수 및 업링크 성능을 수집합니다. | Crawler 기반 |
| [Juniper Mist](/integrations/juniper-mist/) | Juniper Mist API를 통해 액세스 포인트, 스위치 및 게이트웨이를 포함하여 클라우드 관리형 Juniper Mist 무선, 유선 및 WAN 네트워크 인프라에 대한 엔드투엔드 가시성을 제공합니다. | Crawler 기반 |
| [Aruba Central](/integrations/aruba-central/) | Aruba Central API를 통해 Aruba Central에서 관리하는 액세스 포인트와 스위치 등 네트워크 장치의 상태 및 성능 메트릭을 모니터링합니다. | Crawler 기반 |
| [Cisco Catalyst Center](/integrations/cisco-catalyst-center/) | Catalyst Center REST API를 통해 Cisco Catalyst Center에서 관리하는 스위치, 라우터, 무선 컨트롤러 및 액세스 포인트의 장치 인벤토리, 사이트 및 클라이언트 상태 점수, Assurance 문제 등을 모니터링합니다. | Agent 기반 |

## 네트워크 및 보안 관리 {#network-and-security-management}

다음 통합은 NDM 수집을 지원하는 **방화벽 관리 플랫폼**을 다룹니다. 이러한 통합은 보안 인프라 전반의 방화벽 인벤토리, 상태 및 성능에 대한 가시성을 제공합니다.

{{< card-grid card_width="130px" >}}
  {{< image-card href="/integrations/pan-firewall/" src="integrations_logos/palo-alto-panorama_small.svg" alt="palo alto networks panorama" >}}
{{< /card-grid >}}

| 통합 | 요약 | 수집 유형 |
|---|---|---|
| [Palo Alto Networks Panorama](/integrations/pan-firewall/#metrics) | PAN-OS XML API를 통해 Panorama에서 관리하는 방화벽을 검색하고 각 방화벽에서 인벤토리, 고가용성, 인터페이스, 터널, 라우팅 및 리소스 메트릭을 수집합니다. | Agent 기반 |

## 가상화 {#virtualization}

NDM은 SNMP 또는 API 기반 통합을 통해 네트워크 텔레메트리를 제공하는 **가상화된 환경**도 모니터링할 수 있습니다. 이러한 통합은 호스트 수준의 성능과 물리적 네트워크 메트릭을 상호 연관시키는 데 도움이 됩니다.

{{< card-grid card_width="200px">}}
  {{< image-card href="/integrations/vsphere/" src="integrations_logos/vsphere.png" alt="vsphere" >}}
  {{< image-card href="/integrations/openstack/" src="integrations_logos/openstack.png" alt="openstack" >}}
  {{< image-card href="/integrations/proxmox/" src="integrations_logos/proxmox_small.svg" alt="proxmox" >}}
{{< /card-grid >}}

| 통합 | 요약 | 수집 유형 |
|---|---|---|
| [VMware vSphere](/integrations/vsphere/) | vCenter API를 통해 vSphere 호스트, 가상 머신, 데이터 저장소 및 클러스터의 리소스 활용도와 네트워크 성능을 모니터링합니다. | Agent 기반 |
| [OpenStack](/integrations/openstack/) | Nova, Neutron 및 Cinder를 포함한 OpenStack 서비스에서 하이퍼바이저, VM 및 가상 네트워크 메트릭을 수집합니다. | Agent 기반 |
| [Proxmox VE](/integrations/proxmox/) | Proxmox REST API를 통해 Proxmox Virtual Environment 노드, VM 및 컨테이너의 리소스 사용량과 클러스터 상태를 모니터링합니다. | Agent 기반 |

## 다음 단계 {#next-steps}

- 기본적으로 제공되는 프로필의 전체 목록을 보려면 [지원되는 NDM 장치][1] 목록을 확인하세요.
- 여기에 나열되지 않은 장치로 NDM을 확장하기 위해 [사용자 지정 SNMP 프로필을 추가][2]하는 방법을 알아보세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/network_monitoring/devices/supported_devices
[2]: /ko/network_monitoring/devices/profiles/
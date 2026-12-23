---
description: 서비스, 컨테이너, 포드, 호스트 및 네트워크 경로가 어떻게 연결되는지 시각화하고, 특정 리소스나 연결로 조사를 좁혀보세요.
further_reading:
- link: /network_monitoring/cloud_network_monitoring/setup/
  tag: 설명서
  text: Cloud Network Monitoring 설정
- link: /network_monitoring/network_path/setup/
  tag: 설명서
  text: Network Path 설정
- link: /network_monitoring/devices/
  tag: 설명서
  text: Network Device Monitoring
- link: /network_monitoring/devices/topology/
  tag: 설명서
  text: 장치 토폴로지 맵
- link: /network_monitoring/cloud_network_monitoring/network_map/
  tag: 설명서
  text: CNM Network Map
- link: https://www.datadoghq.com/blog/datadog-l1-to-l7-map/
  tag: 블로그
  text: Datadog의 L1 to L7 Map으로 서비스 종속성을 매핑하고 성능 저하 지점을 정확히 찾아내세요.
site_support_id: network_l1_l7_map
title: L1 to L7 Map
---
{{< callout url="https://www.datadoghq.com/product-preview/l1-to-l7-map/" btn_hidden="false" header="미리 보기에 참여하세요!">}}
L1 to L7 Map은 미리 보기 상태입니다. 액세스를 요청하려면 양식을 작성하세요.
{{< /callout >}}

## Overview {#overview}

{{< img src="network_performance_monitoring/l1_l7_map/l1-to-l7-map-overview.png" alt="서비스의 Resource View에 표시된 L1 to L7 Map으로, 업스트림 및 다운스트림 연결, 구성 스택, 세부 정보 창이 포함되어 있습니다." >}}

L1 to L7 Map은 애플리케이션, 인프라 및 네트워크 컨텍스트를 하나의 맵으로 통합합니다. 다음 용도로 사용하세요.

- **리소스 조사**: 서비스, 컨테이너, 포드 또는 호스트가 무엇에서 실행되는지, 어떤 리소스와 통신하는지 확인하세요. 재전송 및 연결 실패와 같은 네트워크 신호는 각 연결의 상태를 보여줍니다.
- **연결 조사**: 소스와 대상을 선택하여 지원 리소스, 관찰된 트래픽 및 Network Path를 비교하세요. {{< tooltip text="hops" tooltip="대상으로 가는 도중에 트래픽이 통과하는 라우터 또는 기타 네트워크 장치입니다." >}}. 경로를 따라 각 세그먼트의 지연 시간을 확인하세요.

이 맵은 Cloud Network Monitoring(CNM), APM, Container Monitoring, Kubernetes, Network Path 및 Network Device Monitoring(NDM)의 데이터를 사용합니다.

L1 to L7 Map은 Datadog의 다른 네트워크 맵과 다음과 같은 차이점이 있습니다.

- [CNM Network Map][20]은 환경 전반의 리소스 그룹 간 트래픽을 보여줍니다. L1 to L7 Map은 애플리케이션, 인프라 및 네트워크 계층 전반에 걸쳐 하나의 리소스 또는 하나의 연결을 보여줍니다.
- [Device Topology Map][13]은 네트워크 장치 간의 물리적 연결을 보여줍니다. L1 to L7 Map은 네트워크 장치를 네트워크 경로상의 홉으로 보여줍니다.

맵을 사용하려면 [L1 to L7 Map 탐색](#navigate-the-l1-to-l7-map) 섹션을 참조하세요. 단계별 워크플로를 보려면 [L1 to L7 Map으로 문제 조사](#investigate-an-issue-with-the-l1-to-l7-map) 섹션을 참조하세요.

## 전제 조건 {#prerequisites}

L1 to L7 Map은 자체적인 Agent 버전 요구 사항이 없습니다. 이 맵은 다음 Datadog 제품이 수집하는 데이터를 사용합니다. 사용하는 각 제품의 Agent 및 플랫폼 요구 사항을 따르세요.

| 제품 | 필수 | 맵에 추가되는 항목 |
|---|---|---|
| [Cloud Network Monitoring][1] | 예 | 리소스 간의 네트워크 트래픽과 각 리소스가 실행되는 컨테이너, 포드 및 호스트(구성 스택). CNM 데이터가 없으면 맵에는 구성 스택과 관찰된 트래픽이 생략된 부분적인 뷰가 표시됩니다. Network Path 데이터는 사용 가능한 경우에 표시됩니다. |
| [APM][2] | 아니요 | 구성 스택 내의 서비스. |
| [Container Monitoring][3] | 아니요 | 컨테이너에서 실행되는 워크로드에 대한 구성 스택 내의 컨테이너. |
| [Kubernetes][4] | 아니요 | Kubernetes에서 실행되는 워크로드의 구성 스택에 포함된 포드. |
| [Network Path][5] | 아니요 | 소스와 대상 간의 홉별 네트워크 경로(종단 간 지연 시간, 프로브 손실 및 응답 없는 테스트 실행 포함). |
| [Network Device Monitoring][6] | 아니요 | 네트워크 경로상의 홉으로 표시되는 네트워크 장치용 측면 패널. |

맵을 사용하기 전에 [CNM][14]을 열고 조사하려는 리소스에 대한 트래픽이 표시되는지 확인하세요. 표시되지 않으면 계속하기 전에 [Cloud Network Monitoring 설정][8]을 수행하세요. Network Path를 사용하는 경우 [Network Path][15]도 열고 조사하려는 소스와 대상 간에 경로가 있는지 확인하세요.

## L1 to L7 Map의 작동 방식{#how-the-l1-to-l7-map-works}

### 맵 레이아웃{#map-layout}

맵은 리소스 간의 두 가지 유형의 관계를 보여줍니다.

- **구성**: 리소스가 실행되는 위치입니다. 예를 들어, 서비스는 컨테이너에서 실행되고, 컨테이너는 포드에서 실행되며, 포드는 호스트에서 실행됩니다. 구성은 네트워크 트래픽이 아닙니다.
- **연결**: 리소스 간의 네트워크 통신입니다. CNM은 Datadog Agent가 관찰한 대로 리소스 간의 실제 트래픽을 보여줍니다. Network Path는 테스트가 홉 단위로 거치는 경로를 보여줍니다.

맵은 구성을 _구성 스택_이라는 수직 스택으로 표시하며, 위에서 아래로 **서비스**, **Containers**, **포드**, **호스트** 순서로 보여줍니다. 맵은 리소스에 적용되지 않는 계층을 건너뜁니다.

맵을 읽기 쉽게 유지하기 위해 각 리소스 그룹과 각 연결선은 제한된 수의 항목을 보여줍니다. 나머지는 **+N more** 항목으로 축소됩니다.

나머지 레이아웃은 Resource View 또는 Connection View에 따라 달라집니다.

#### Resource View 레이아웃{#resource-view-layout}

Resource View에서 맵은 _탐색된 리소스_라고 하는 선택된 리소스를 중심으로 강조 표시합니다. 해당 구성 스택이 맵 중앙에 나타납니다. 서비스를 탐색할 때 스택은 해당 서비스가 실행되는 컨테이너, 포드 및 호스트를 보여줍니다. 컨테이너, 포드 또는 호스트를 탐색할 때 스택은 그 위에서 실행되는 서비스도 보여줍니다.

{{< img src="network_performance_monitoring/l1_l7_map/resource-view-layout.png" alt="서비스, 컨테이너, 포드가 위에 표시되고 업스트림 및 다운스트림 연결이 함께 표시된 호스트의 Resource View." style="width:60%;" >}}

탐색된 리소스의 연결은 스택 양쪽에 나타납니다.

- 탐색된 리소스로 트래픽을 보내는 리소스는 왼쪽의 **Upstream** 아래에 나타납니다.
- 탐색된 리소스로부터 트래픽을 받는 리소스는 오른쪽의 **Downstream** 아래에 나타납니다.

업스트림 및 다운스트림 리소스는 서비스를 탐색하면 서비스가, 포드를 탐색하면 포드가 표시되는 것처럼 탐색된 리소스와 동일한 유형입니다. 예외는 {{< tooltip text="external endpoints" tooltip="서비스, 컨테이너, 포드 또는 호스트가 아닌 IP 주소나 호스트 이름 및 포트로 식별되는 대상입니다." >}}이며, 이는 모든 유형의 리소스 다운스트림에 나타날 수 있습니다. CNM과 Network Path 모두 동일한 연결에 대한 데이터를 가지고 있을 때, 맵은 해당 데이터를 하나의 선으로 결합합니다.

#### Connection View 레이아웃{#connection-view-layout}

Connection View에서 맵은 왼쪽에 소스의 구성 스택을, 오른쪽에 대상의 구성 스택을 표시합니다. 대상이 엔드포인트인 경우 맵은 소스의 스택만 표시합니다.

{{< img src="network_performance_monitoring/l1_l7_map/connection-view-two-stacks-centered.png" alt="두 서비스의 Connection View로, 각 서비스의 구성 스택이 그 아래에 있고 그 사이에 CNM 연결선이 표시됩니다." style="width:60%;" >}}

소스와 대상은 두 서비스나 두 포드와 같이 동일한 유형의 리소스여야 합니다. 한 가지 예외는 {{< tooltip text="external endpoint" tooltip="서비스, 컨테이너, 포드 또는 호스트가 아닌 IP 주소나 호스트 이름 및 포트로 식별되는 대상입니다." >}}이며, 이는 모든 유형의 소스에 대한 대상이 될 수 있습니다.

두 스택 사이에서 맵은 CNM 및 Network Path 데이터를 별도의 선으로 표시합니다:

- **네트워크 연결**: CNM이 소스와 대상 간에 관찰하는 트래픽입니다.
- **Network Path**: 소스가 실행되는 호스트에서 대상이 실행되는 호스트까지 또는 대상 엔드포인트까지의 경로입니다. 맵은 각 {{< tooltip text="hop" tooltip="대상으로 가는 도중에 트래픽이 통과하는 라우터 또는 기타 네트워크 장치입니다." >}} 을 경로를 따라 표시하며, 이는 Network Path를 기반으로 합니다. {{< tooltip text="test results" tooltip="Network Path는 호스트에서 대상으로 테스트를 실행하고 각 테스트가 거치는 경로를 기록합니다. 맵은 선택한 시간 범위의 테스트 결과를 사용합니다." >}}의 VPC CIDR 블록에 대해 아웃바운드 포트 443이 허용되지 않았을 수 있습니다.

{{< img src="network_performance_monitoring/l1_l7_map/connection-view-network-path.png" alt="두 개의 AS 그룹을 통과하여 호스트에서 엔드포인트로 이어지는 네트워크 경로이며, 그 위에 세그먼트 지연 시간과 CNM 연결 선이 표시됩니다." >}}

소스와 대상이 서비스, 컨테이너 또는 포드인 경우, 테스트의 대상이 해당 대상이 실행되는 호스트일 때만 맵에 경로가 표시됩니다. 대상 앞의 로드 밸런서와 같은 다른 대상으로의 경로는 표시되지 않습니다.

Network Path가 둘 이상의 호스트 쌍을 테스트할 때 맵은 가장 상태가 좋지 않은 경로를 표시합니다. 다른 경로는 **+N more** 항목으로 축소됩니다. 가장 상태가 좋지 않은 경로가 반드시 두 스택에서 가장 상태가 좋지 않은 호스트 사이를 잇는 것은 아닙니다.

맵은 동일한 {{< tooltip text="autonomous system (AS)" tooltip="인터넷 서비스 제공업체나 클라우드 제공업체와 같이 한 조직이 운영하는 네트워크입니다." >}}. 두 홉 또는 AS 그룹 사이의 각 선은 _네트워크 경로 세그먼트_입니다.

### 맵 상태 및 네트워크 신호 {#map-status-and-network-signals}

맵의 각 리소스와 연결에는 **Healthy**, **Degraded**, **Critical** 또는 **Unknown** 상태가 있습니다. 맵은 CNM 및 Network Path 신호를 사용하여 선택한 기간 동안의 상태를 결정합니다. CNM은 연결 설정 실패, 재설정, 재전송과 같은 TCP 연결 신호를 평가합니다. Network Path는 프로브 손실 및 응답 없는 실행과 같은 신호에 대해 TCP 테스트 실행을 평가합니다. UDP 및 ICMP 테스트는 상태에 영향을 주지 않습니다.

#### 리소스 상태 {#resource-status}

맵은 현재 뷰에서 해당 리소스와 관련된 네트워크 관측값을 기반으로 리소스의 상태를 계산합니다. 예를 들어, 업스트림 또는 다운스트림 리소스의 상태는 탐색된 리소스와의 트래픽만 포함합니다. Connection View에서 상태는 소스에서 대상으로의 트래픽만 포함합니다. 리소스의 상태는 탐색할 때 변경될 수 있습니다.

CNM은 CNM 상태를 알 수 있을 때 리소스의 상태를 결정합니다. CNM 상태가 알 수 없음인 경우, Network Path가 상태를 결정합니다. 두 제품 모두 데이터가 충분하지 않으면 상태는 알 수 없음입니다.

#### 관계 상태 {#relationship-status}

두 리소스 사이의 각 선은 관계를 나타냅니다. 상태는 관계 유형에 따라 다릅니다:

- **CNM 연결**: 상태는 연결에 대한 CNM 신호를 기반으로 합니다.
- **네트워크 경로**: 상태는 경로 테스트에 대한 Network Path 신호를 기반으로 합니다.
- **결합된 연결**: Resource View에서 CNM 및 Network Path 데이터를 결합한 선은 각 제품으로부터 상태를 가져옵니다. CNM 상태를 알 수 있는 경우 CNM이 선의 상태를 결정합니다. 그렇지 않으면 Network Path가 결정합니다.
- **구성**: 상태 없음. 구성선은 컨테이너에서 실행 중인 서비스와 같은 구조적 관계를 나타냅니다.

#### 상태 색상 {#status-colors}

리소스의 외곽선 색상과 연결선의 색상은 해당 상태를 보여줍니다:

- **빨간색**: 심각
- **주황색**: 저하
- **녹색**: 정상 연결
- **색상 없음**: 정상 리소스 또는 알 수 없는 리소스나 연결. 정상 리소스와 알 수 없는 리소스를 구분하려면 리소스 위에 마우스를 올리거나 세부 정보 창의 **Related resources** 목록에서 찾으세요.

각 그룹 내에서 가장 심각한 상태의 리소스가 먼저 표시됩니다.

**참고**: Network Path 세그먼트는 상태별로 색상이 지정되지 않습니다. 모든 패킷이 {{< tooltip text="probes" tooltip="지연 시간과 손실을 측정하기 위해 Network Path 테스트가 대상으로 보내는 패킷입니다." >}} 실패한 세그먼트는 점선에 **FAILED**로 표시됩니다.

#### 네트워크 신호 {#network-signals}

맵에 다음 신호가 나타납니다. 일부 신호는 상태를 설정하고, 나머지는 컨텍스트만 제공합니다:

| 신호 | 소스 | 측정 항목 | 상태에 미치는 영향 |
|---|---|---|---|
| 설정 실패율 | CNM | 거부되거나 시간 초과된 연결과 같이 열리지 못한 TCP 연결의 비율입니다. | 심각 또는 저하로 설정 가능 |
| 재설정률 | CNM | 재설정된 TCP 연결의 비율입니다. | 심각으로 설정 가능 |
| 재전송률 | CNM | 재전송된 TCP 패킷의 비율입니다. | 저하로 설정 가능 |
| 전송됨 | CNM | 클라이언트가 전송하는 평균 처리량입니다. | 없음 |
| 응답 없는 실행률 | Network Path | 응답을 받지 못한 테스트 실행의 비율입니다. | 심각으로 설정 가능 |
| 프로브 손실률 | Network Path | 대상에 도달하지 못한 프로브의 비율입니다. | 저하로 설정 가능 |
| 종단 간 지연 시간 | Network Path | 소스와 대상 간의 평균 왕복 시간입니다. | 없음 |

## L1 to L7 Map 탐색 {#navigate-the-l1-to-l7-map}

### 맵 열기 {#open-the-map}

맵을 열려면 [**Network Monitoring > L1 to L7**][7]으로 이동합니다.

{{< img src="network_performance_monitoring/l1_l7_map/landing-page.png" alt="Resource View 또는 Connection View를 선택하는 토글과 검색 필드가 있는 L1 to L7 Map 페이지입니다." style="width:70%;" >}}

L1 to L7 Map 페이지에서 보기를 선택합니다.

- **Resource View**: 서비스, 컨테이너, 포드 또는 호스트 하나로 시작합니다. 검색 필드에서 리소스 유형(**Service**, **Container**, **Pod** 또는 **Host**)을 선택하고 리소스를 검색합니다. **Popular across your network** 목록에서 리소스를 선택할 수도 있습니다.
- **Connection View**: **Source**와 **Destination**을 검색하고 선택합니다.

#### 다른 제품에서 맵 열기 {#open-the-map-from-another-product}

리소스나 연결이 선택된 상태로 다른 Datadog 제품에서 맵을 열 수도 있습니다. **Explore Relationships**는 리소스를 Resource View에서 열고, **Explore connection**은 연결을 Connection View에서 엽니다.

| 출처 | 링크를 찾을 수 있는 곳 |
|---|---|
| Cloud Network Monitoring | CNM 분석 표에서 행의 작업 메뉴를 열거나 연결의 측면 패널을 엽니다. **Explore connection**을 클릭합니다. 이 작업은 행의 각 측면이 단일 서비스, 컨테이너, 포드 또는 호스트이고 양쪽이 동일한 유형인 경우에만 나타납니다. |
| APM | 트레이스 내 스팬의 **Network** 탭에서 **Explore Relationships**를 클릭합니다. |
| Kubernetes Explorer | 포드 측면 패널의 **Network** 탭에서 **Explore Relationships**를 클릭합니다. |
| Containers | 컨테이너 측면 패널의 **Network** 탭에서 **Explore Relationships**를 클릭합니다. |
| Infrastructure List | 호스트 측면 패널의 **Network** 탭에서 **Explore Relationships**를 클릭합니다. |

### 세부 정보 창 사용 {#use-the-details-pane}

맵 오른쪽에 있는 세부 정보 창에는 탐색된 리소스, 필터링된 리소스 또는 소스와 대상 간의 연결에 대한 정보가 표시됩니다.

#### Resource View의 세부 정보 창 {#details-pane-in-resource-view}

Resource View에서 세부 정보 창에는 탐색하거나 필터링한 리소스에 대한 다음 정보가 표시됩니다.

- 리소스의 상태(예: **HEALTHY** 또는 **CRITICAL**).
- **View details**: 맵 위에 리소스의 측면 패널을 열어 로그 및 트레이스와 같은 추가 데이터를 표시합니다.
- 서비스의 경우 **View in APM**, 포드의 경우 **View in Kubernetes**처럼 해당 제품에서 리소스를 여는 링크입니다. 링크 옆의 드롭다운을 사용하여 다른 제품에서 리소스를 여세요.
- 환경, 가용 영역, VPC, 데이터 센터, 보안 그룹과 같은 인프라 컨텍스트입니다.
- 선택한 기간 동안의 차트와 함께 CNM, Network Path 및 APM, Infrastructure와 같은 기타 제품에서 가져온 리소스의 메트릭입니다.
- **Related resources**: 맵에 있는 리소스를 상태별로 정렬한 검색 가능한 목록입니다.

{{< img src="network_performance_monitoring/l1_l7_map/details-pane-resource-view-context.png" alt="Resource View에서 맵 옆에 있는 세부 정보 창으로, 서비스 상태, View details 및 View in APM 버튼, 태그와 차트가 표시됩니다." >}}

#### Connection View의 세부 정보 창 {#details-pane-in-connection-view}

Connection View에서 세부 정보 창에는 소스와 목적지 간 연결에 대한 다음 정보가 표시됩니다.

- 소스와 목적지의 상태(예: **HEALTHY** 또는 **CRITICAL**).
- **View connection in CNM**: CNM에서 연결을 엽니다. 목적지가 엔드포인트인 경우 버튼은 **View network path**입니다. 버튼 옆의 드롭다운을 사용하여 다른 제품에서 연결을 여세요.
- CNM 및 Network Path에서 가져온 연결 메트릭과 선택한 기간에 대한 차트입니다. 차트는 각 제품의 자체 데이터를 사용하므로 해당 값은 맵의 마우스 오버 요약에 있는 값과 다를 수 있습니다.
- **Related resources**: 연결 양쪽의 리소스를 상태별로 정렬한 검색 가능한 목록입니다.

{{< img src="network_performance_monitoring/l1_l7_map/details-pane-connection-view-context.png" alt="Connection View에서 맵 옆에 있는 세부 정보 창으로, 소스와 목적지의 상태 및 View connection in CNM 버튼이 표시됩니다." >}}

### 맵에 표시되는 내용 변경 {#change-what-the-map-shows}

맵이 로드된 후 표시되는 내용을 변경할 수 있습니다.

- 목적지를 추가하려면 맵 상단의 검색 필드 옆에 있는 **Add destination**를 클릭합니다. 맵이 Connection View로 전환됩니다.
- 소스나 목적지를 제거하려면 세부 정보 창의 해당 카드에서 **X**를 클릭합니다. 목적지를 제거하면 맵이 소스에 대한 Resource View로 돌아갑니다. 소스를 제거하면 목적지가 탐색된 리소스가 됩니다. 목적지가 엔드포인트인 경우 소스를 제거할 수 없습니다.
- 다른 리소스나 연결을 탐색하려면 해당 항목 위에 마우스를 올리고 **Explore** 또는 **Explore connection**을 클릭합니다.
- 축소된 그룹의 리소스를 보려면 그룹 하단의 **+N more**를 클릭합니다. 세부 정보 창에 그룹의 리소스가 나열되며 맵은 변경되지 않습니다.

#### 그룹별 필터링 {#filter-by-group}

맵 왼쪽 하단에 있는 **Groups** 패널을 사용하여 특정 인프라 그룹의 리소스만 맵에 표시하도록 범위를 좁힐 수 있습니다. 예를 들어, 특정 환경이나 가용성 영역의 리소스만 표시할 수 있습니다. 패널에는 다음과 같은 패싯이 있습니다.

- **Environment**
- **Availability zone (AZ)**
- **Virtual private clouds (VPC)**
- **Data centers**
- **Security groups**

맵을 필터링하려면 다음 단계를 따릅니다.

1. **Groups** 패널을 확장합니다.
1. 패싯에서 값을 찾거나 **Search groups**을 사용합니다.
1. 값을 포함하거나 제외하거나 **only**를 선택하여 해당 값만 표시합니다. 맵, 세부 정보 창 및 그룹 개수가 일치하도록 업데이트됩니다.

그룹 필터는 다른 리소스나 연결을 탐색할 때도 계속 적용되며, 검색 필드의 제안 항목을 제한합니다. **≥ N**의 패싯 개수는 근사치이며, **—**은 개수를 사용할 수 없음을 의미합니다. 자세한 내용을 보려면 개수 위로 마우스를 가져가세요.

### 리소스 및 연결 위로 마우스 가져가기 {#hover-over-resources-and-connections}

맵의 항목 위로 마우스를 가져가면 요약 정보를 볼 수 있습니다. 요약에서 사용할 수 있는 작업은 항목 유형에 따라 다릅니다.

#### 리소스 요약 {#resource-summaries}

리소스 요약에는 리소스 유형, 상태 및 사용 가능한 메트릭이 표시됩니다. 요약에서는 정상 상태를 **OK**로, 성능 저하 상태를 **WARNING**으로 표시합니다.

{{< img src="network_performance_monitoring/l1_l7_map/resource-summary-hover.png" alt="WARNING 상태인 컨테이너의 마우스 오버 요약과 설정 실패율, 재설정률, 재전송률, Filter 및 Explore 버튼." style="width:50%;" >}}

요약에서 다음 작업을 수행할 수 있습니다.

- **Filter**를 클릭하여 맵의 표시 범위를 좁힙니다. 탐색된 리소스는 맵 중앙에 유지됩니다.
    - 구성 스택에 있는 리소스의 경우 맵이 해당 리소스(이하 _필터링된 리소스_)와 그 리소스가 실행되는 포드 및 호스트와 같은 관련 리소스로 좁혀집니다. 세부 정보 창에 필터링된 리소스가 표시됩니다.
    - 업스트림 또는 다운스트림 리소스의 경우 맵이 탐색된 리소스와의 연결로 좁혀집니다. 세부 정보 창에 해당 연결이 표시됩니다.
    - 필터를 지우려면 맵 상단에 있는 **Filtered to** 옆의 **X**를 클릭합니다.
- **Explore**를 클릭하여 해당 리소스를 탐색된 리소스로 만듭니다. 맵이 해당 리소스를 중심으로 다시 그려집니다.
- 업스트림 리소스의 경우 **Add as source**를 클릭합니다. 다운스트림 리소스의 경우 **Add as destination**을 클릭합니다. 맵이 해당 리소스와 탐색된 리소스 간의 연결을 위한 Connection View로 전환됩니다.

**참고**: 엔드포인트에는 **Explore** 작업이 없습니다. 엔드포인트에 대한 연결을 조사하려면 **Add as destination**을 클릭합니다.

#### 네트워크 연결 요약 {#network-connection-summaries}

네트워크 연결 요약에는 CNM의 **Failed setup rate**, **Reset rate**, **Retransmit rate** 및 **Sent** 처리량이 표시됩니다. Resource View에서 Network Path도 연결을 테스트하는 경우 요약에 **End-to-end latency**, **Probe loss rate** 및 **Unanswered run rate**이 추가됩니다.

{{< img src="network_performance_monitoring/l1_l7_map/connection-summary-hover.png" alt="CNM 및 Network Path 신호와 탐색 또는 열기 버튼이 포함된 Resource View의 연결 호버 요약입니다." >}}

요약에서 **Explore connection**을 클릭하여 Connection View에서 연결을 열거나 **View in CNM**을 클릭합니다. Network Path가 연결을 테스트할 때 **View in Network Path**를 클릭할 수도 있습니다.

#### 네트워크 경로 세그먼트 요약 {#network-path-segment-summaries}

네트워크 경로 세그먼트에 대한 요약에는 전체 경로의 신호인 **End-to-end latency**, **Probe loss rate** 및 **Unanswered run rate**이 표시됩니다. 경로의 모든 세그먼트는 동일한 값을 보여줍니다. 세그먼트를 비교하려면 각 세그먼트 선에 있는 지연 시간 레이블을 사용하세요. 모든 프로브가 실패한 세그먼트는 점선 위에 **FAILED**로 표시됩니다.

{{< img src="network_performance_monitoring/l1_l7_map/path-segment-summary-hover.png" alt="프로브 손실률, 응답 없는 실행률, 종단 간 지연 시간 및 View in Network Path 버튼이 포함된 네트워크 경로 세그먼트의 마우스 오버 요약입니다." >}}

요약에서 **View in Network Path**를 클릭하여 경로 끝에 있는 호스트로 필터링된 Network Path 탐색기를 엽니다. 소스와 대상이 서비스, 컨테이너 또는 포드인 경우 **Explore connection**을 클릭하여 경로 끝에 있는 호스트에 대한 Connection View를 열 수도 있습니다.

#### 네트워크 경로 홉 요약 {#network-path-hop-summaries}

홉에 대한 요약에는 IP 주소, AS 이름, AS 번호, 도시, 국가 및 **Hop RTT Latency** (해당 홉까지의 왕복 시간)가 표시됩니다.

{{< img src="network_performance_monitoring/l1_l7_map/path-hop-summary-hover-wide.png" alt="IP 주소, AS 이름 및 번호, 위치, 홉 지연 시간, 통과 횟수가 포함된 네트워크 경로 홉의 마우스 오버 요약입니다." style="width:70%;" >}}

NDM에서 모니터링하는 네트워크 장치인 홉의 경우, 요약에 해당 장치의 세부 정보로 연결되는 링크도 포함됩니다. 홉을 클릭하여 장치의 측면 패널을 엽니다.

### 맵의 항목 클릭 {#click-items-on-the-map}

리소스를 클릭하면 맵 위에 해당 리소스의 측면 패널이 열립니다. 예를 들어, 호스트를 클릭하면 호스트 측면 패널이 열립니다. 네트워크 장치인 홉을 클릭하면 NDM의 장치 측면 패널이 열립니다.

{{< img src="network_performance_monitoring/l1_l7_map/resource-side-panel.png" alt="맵에서 서비스를 클릭한 후 L1 to L7 Map 위에 열린 서비스용 APM 측면 패널입니다." >}}

**+N more** 항목을 클릭하면 세부 정보 창에 해당 항목이 나타내는 리소스, 연결 또는 네트워크 경로의 검색 가능한 목록이 표시됩니다.

단일 연결 선, 네트워크 경로 세그먼트 또는 AS 그룹을 클릭해도 맵이나 세부 정보 창은 변경되지 않습니다. AS 그룹의 홉을 보려면 그룹 위에 마우스를 올리고 **Expand**를 클릭하세요.

## L1 to L7 Map으로 문제 조사 {#investigate-an-issue-with-the-l1-to-l7-map}

### 성능이 저하된 리소스의 원인 찾기 {#find-the-cause-of-a-degraded-resource}

서비스와 같은 리소스가 느리거나 실패할 때 이 워크플로를 사용하세요. 이 워크플로는 원인이 리소스의 종속성, 인프라 또는 연결 중 어디에 있는지 파악하는 데 도움이 됩니다.

1. Resource View에서 APM상 지연 시간이 높은 서비스와 같이 성능이 저하된 리소스를 선택합니다.
1. 문제 발생 시점으로 시간 범위를 설정합니다.
1. 업스트림 및 다운스트림 리소스와 구성 스택을 검토합니다. 빨간색(Critical) 또는 주황색(Degraded) 리소스나 연결 위에 마우스를 올려 신호를 확인합니다.

    **참고**: 맵 상태는 네트워크 신호를 기반으로 하므로 시작한 리소스가 빨간색이 아닐 수도 있습니다.
1. 리소스가 실행되는 인프라에서 문제가 발생하는지 확인하려면 성능이 저하된 컨테이너, 포드 또는 호스트 위에 마우스를 올리고 **Explore**를 클릭합니다. 맵이 해당 인프라를 중심으로 다시 그려지며, 그 위에서 실행되는 다른 서비스와 해당 인프라가 통신하는 리소스가 표시됩니다.
1. 연결에 문제가 있는지 확인하려면 성능이 저하된 연결 위에 마우스를 올리고 **Explore connection**을 클릭합니다. 맵이 Connection View로 전환됩니다. 계속하려면 [연결 성능 저하 위치 찾기](#find-where-a-connection-degrades) 워크플로를 따르세요.
1. 가능한 원인을 찾으면 세부 정보 창에서 계속 진행합니다. **View details**를 클릭하여 리소스의 측면 패널을 엽니다. 제품에서 리소스를 열려면 **View in APM**과 같은 제품 링크를 클릭하세요.

### 연결 성능 저하 위치 찾기 {#find-where-a-connection-degrades}

이 워크플로는 두 리소스가 통신할 수 없거나 통신 속도가 느릴 때 사용하세요. 이 워크플로는 연결의 네트워크 신호와 경로를 따라 각 세그먼트의 지연 시간을 확인하는 데 도움이 됩니다.

1. 두 리소스에 대한 Connection View를 엽니다. L1 to L7 Map 페이지에서 두 리소스를 선택하고, 탐색 중인 리소스가 소스인 경우 **Add destination**을 클릭하거나 두 리소스 간의 연결에서 **Explore connection**을 클릭합니다.
1. 문제 발생 시점으로 시간 범위를 설정합니다.
1. 두 스택 간의 네트워크 연결 위로 마우스를 가져가 연결 설정 실패율, 재설정률, 재전송률을 확인합니다.
1. 두 스택 간의 네트워크 경로를 확인합니다. 각 세그먼트 라인의 레이블은 해당 세그먼트의 지연 시간을 보여주며, **FAILED**는 모든 프로브가 실패한 세그먼트를 표시합니다. AS 그룹의 홉을 보려면 그룹 위로 마우스를 가져간 다음 **Expand**를 클릭합니다. 홉 위로 마우스를 가져가 지연 시간을 확인합니다.
1. 홉이 NDM에서 모니터링하는 네트워크 장치인 경우, 홉을 클릭하여 장치의 측면 패널을 엽니다.
1. CNM에서 기본 트래픽을 검사하려면 세부 정보 창에서 **View connection in CNM**을 클릭합니다.
1. Network Path 테스트를 검사하려면 네트워크 경로 세그먼트 위로 마우스를 가져간 다음 **View in Network Path**를 클릭합니다. Network Path 탐색기가 열리고 경로 양 끝에 있는 호스트로 필터링됩니다.

## 문제 해결 {#troubleshooting}

### 지도를 사용할 수 없음 {#the-map-is-not-available}

**Network Monitoring** 아래에 L1 to L7 Map이 나타나지 않으면 조직에 Preview 액세스 권한이 있는지 확인하세요. 조직에서 CNM을 사용하지 않는 경우, 페이지에 지도를 사용할 수 없다는 메시지와 함께 CNM 설정 링크가 표시됩니다. L1 to L7 Map은 Datadog for Government 사이트에서 사용할 수 없습니다. 지도에 액세스할 수 없는 경우 [Datadog 지원][12]에 문의하세요.

### 지도가 부분적으로 표시되거나 비어 있음 {#the-map-shows-a-partial-view-or-is-empty}

선택한 시간 범위 동안 선택한 리소스나 연결에 대한 CNM 트래픽 데이터가 없으면 지도에 데이터의 일부만 표시되거나 연결된 리소스가 전혀 표시되지 않습니다. CNM 데이터가 없으면 지도에 구성 스택이나 리소스 간 트래픽을 표시할 수 없습니다. Network Path 데이터는 사용 가능한 경우에 표시됩니다.

데이터가 누락된 것은 해당 리소스에 대해 CNM이 설정되지 않았거나 리소스에 트래픽이 없음을 의미할 수 있습니다. 지도는 이러한 경우를 구분하지 않습니다.

1. 워크로드에 대해 CNM이 설정되지 않은 경우 [Cloud Network Monitoring을 설정][8]하세요.
1. CNM이 설정된 경우 [CNM][14]에서 리소스나 연결을 열고 트래픽이 있는 시간 범위를 찾으세요. 지도에서 동일한 시간 범위를 선택하세요.
1. CNM에는 트래픽이 표시되지만 지도에는 일부만 표시되는 경우 [Datadog 지원팀][12]에 문의하세요. 리소스 이름과 시간 범위를 포함하세요.

### 서비스, 컨테이너 또는 포드가 누락됨 {#a-service-container-or-pod-is-missing}

[APM][2], [Containers Explorer][18] 또는 [Kubernetes Explorer][16]와 같은 해당 제품에 워크로드가 나타나는지 확인하세요. 서비스가 누락된 경우 호스트, 포드 또는 컨테이너에서 조사를 시작하세요. 각 계층을 추가하는 제품에 대해서는 [필수 구성 요소](#prerequisites) 섹션을 참조하세요.

### 호스트가 IP 주소로 표시됨 {#a-host-appears-as-an-ip-address}

호스트에 Datadog Agent가 설치되지 않았을 수 있습니다. 호스트에 [Agent를 설치][9]하여 구성 스택을 확인하세요.

### 연결에 홉별 경로가 없음 {#a-connection-has-no-hop-by-hop-path}

소스 및 대상에 대해 Network Path가 설정되지 않은 경우 [Network Path를 설정][10]하고 그 사이에 테스트를 생성하세요.

선택한 시간 범위 동안 Network Path에 소스 및 대상에 대한 결과가 있는지 확인하세요. [Network Path][15]에서 소스 및 대상을 열어 확인하세요. CNM의 트래픽이 동일한 소스 및 대상에 대해 Network Path 테스트나 완전한 경로가 존재함을 보장하지는 않습니다. 소스와 대상이 서비스, 컨테이너 또는 포드인 경우, 테스트 대상이 해당 대상이 실행되는 호스트일 때만 지도에 경로가 표시됩니다. 대상 앞에 있는 로드 밸런서 등 다른 목적지로 향하는 경로는 표시되지 않습니다.

### 홉이 장치 대신 IP 주소로 표시됨 {#a-hop-appears-as-an-ip-address-instead-of-a-device}

NDM이 장치를 모니터링하는지 확인하세요. 그렇지 않은 경우, 홉은 사용 가능한 AS 또는 위치 정보와 함께 IP 주소로 표시됩니다. 홉에서 장치의 측면 패널을 열려면 해당 장치에 대해 [NDM을 설정][11]하세요.

### 다른 제품에서 다르게 표시되는 상태나 메트릭 {#a-status-or-metric-is-different-in-another-product}

동일한 시간 범위 동안 동일한 리소스나 연결을 비교하고 각 제품이 어떤 신호를 표시하는지 확인하세요. 지도 상태는 네트워크 신호를 기반으로 하므로 [APM][2] 또는 [Infrastructure List][17]에 표시되는 리소스의 상태와 다를 수 있습니다. 자세한 내용은 [지도 상태 및 네트워크 신호](#map-status-and-network-signals) 섹션을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/network_monitoring/cloud_network_monitoring/
[2]: /ko/tracing/
[3]: /ko/containers/
[4]: /ko/containers/kubernetes/
[5]: /ko/network_monitoring/network_path/
[6]: /ko/network_monitoring/devices/
[7]: https://app.datadoghq.com/network/l1-to-l7-map
[8]: /ko/network_monitoring/cloud_network_monitoring/setup/
[9]: /ko/agent/
[10]: /ko/network_monitoring/network_path/setup/
[11]: /ko/network_monitoring/devices/setup/
[12]: /ko/help/
[13]: /ko/network_monitoring/devices/topology/
[14]: https://app.datadoghq.com/network
[15]: https://app.datadoghq.com/network/path
[16]: /ko/containers/monitoring/kubernetes_explorer/
[17]: /ko/infrastructure/list/
[18]: /ko/containers/monitoring/containers_explorer/
[20]: /ko/network_monitoring/cloud_network_monitoring/network_map/
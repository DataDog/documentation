---
description: CNM을 사용한 애플리케이션 가용성 감지
further_reading:
- link: https://www.datadoghq.com/blog/apm-cnm-application-debugging/
  tag: 블로그
  text: APM 및 Cloud Network Monitoring을 사용한 애플리케이션 문제 디버깅
- link: https://www.datadoghq.com/blog/cnm-best-practices/
  tag: 블로그
  text: Datadog Cloud Network Monitoring 시작을 위한 모범 사례
- link: https://www.datadoghq.com/blog/monitor-containers-with-cnm/
  tag: 블로그
  text: Datadog CNM으로 컨테이너화 및 서비스 메시 네트워크 통신을 모니터링하는 방법
title: Network Insights를 사용해 애플리케이션 가용성 탐지하기
---
## 개요 {#overview}

애플리케이션이 서로 의존할 때 연결 상태가 좋지 않거나 서비스 호출이 느리면 애플리케이션 계층에서 오류와 지연 시간이 발생할 수 있습니다. Datadog의 Cloud Network Monitoring(CNM)은 다양한 애플리케이션과 서비스 전반에 걸쳐 지연 시간, 패킷 손실, 처리량과 같은 네트워크 메트릭을 캡처, 분석 및 상관관계 분석하여 애플리케이션 및 네트워크 문제를 해결하기 위한 실행 가능한 통찰력을 제공합니다.

## 서비스 및 연결 검색 {#discovery-of-services-and-connectivity}

CNM은 엔티티 간의 트래픽을 추적하고, 통신 중인 리소스를 확인하며, 상태를 보고하도록 설계되었습니다.

엔티티 간의 기본적인 트래픽 흐름을 검사하려면 다음 단계를 수행합니다.

1. [Network Analytics 페이지][1]에서 {{< ui >}}View clients as{{< /ui >}} 및 {{< ui >}}View servers as{{< /ui >}} 드롭다운 필터를 설정하여 `service` 태그별로 그룹화하고 서비스 간 흐름을 검사합니다. 여기에서 기본적인 트래픽 단위인 소스 IP가 포트를 통해 대상 IP의 포트로 통신하는 것을 관찰할 수 있습니다.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_service_service.png" alt="CNM 분석 페이지, 클라이언트 및 서버 IP가 강조 표시된 서비스 간 그룹화">}}

   각 행은 5분 분량의 연결을 집계합니다. 일부 IP는 특정 주소나 호스트로 인식할 수 있지만, 네트워크에 대한 친숙도에 따라 더 크고 복잡한 네트워크에서는 이 작업이 어려워집니다. 가장 관련성 높은 집계 수준은 다음 예와 같이 이러한 IP와 관련된 각 호스트 또는 컨테이너를 Datadog의 `service`, `availability zone`, `pod` 등과 같은 태그에 연결하는 것입니다.

2. 필터를 사용하여 검색 결과를 좁힙니다. 예를 들어, 모든 `orders-sqlserver*` 포드의 네트워크 트래픽을 호스트 및 가용성 영역별로 보려면 `client_pod_name:orders-sqlserver*` 필터를 사용합니다.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_host_az.png" alt="CNM 분석 페이지, 특정 클라이언트 포드 이름에 대한 호스트 및 가용성 영역별 그룹화">}}

이 첫 번째 단계를 통해 가장 복잡한 네트워크를 모니터링하고 VM, 컨테이너, 서비스, 클라우드 리전, 데이터 센터 등과 같은 환경 내 엔드포인트 간 연결에 대한 통찰력을 얻기 시작할 수 있습니다.

### 서비스 간 종속성 추적 {#service-to-service-dependency-tracking}

CNM은 서비스 간의 종속성을 추적하며, 이는 시스템 성능을 보장하는 데 필수적입니다. 이는 중요한 연결을 확인하고 트래픽 볼륨을 강조 표시하여 모든 중요한 종속성이 작동 중인지 확인하는 데 도움이 됩니다.

예를 들어, 대상 엔드포인트로 너무 많은 트래픽이 전달되어 들어오는 요청을 효과적으로 처리하기 어려워지는 것이 서비스 지연의 원인일 수 있습니다.

서비스 지연의 원인을 분석하려면 다음 단계를 수행합니다.

1. [Network Analytics][1] 페이지에서 트래픽을 `service`별로 집계하고, 경고나 서비스 지연이 감지되는 클라우드 리전을 필터링합니다. 이 뷰는 해당 리전 내의 모든 서비스 간 종속성 경로를 표시합니다. 

2. 재전송 또는 지연 시간을 기준으로 종속성 표를 정렬하여 성능 저하가 가장 심각한 연결을 식별합니다. 예를 들어, 재전송 및 지연 시간의 급증과 함께 비정상적으로 많은 수의 설정된 TCP 연결이 확인되는 경우, 소스가 과도한 요청을 보내 대상의 인프라에 부담을 주고 있음을 나타낼 수 있습니다.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_service_region_retransmits.png" alt="CNM 분석 페이지, 특정 클라우드 리전에 대해 서비스 및 리전별로 그룹화">}}

3. 이 페이지의 트래픽 경로 중 하나를 클릭하여 측면 패널을 엽니다. 측면 패널은 네트워크 종속성을 추가로 디버깅하는 데 도움이 되는 더 자세한 텔레메트리를 제공합니다. 

4. 측면 패널 뷰에서 {{< ui >}}Flows{{< /ui >}} 탭을 확인하여 통신 프로토콜이 TCP인지 UDP인지 확인하고, RTT, Jitter, 송수신 패킷 등의 메트릭을 검토합니다. 높은 재전송 횟수를 조사 중인 경우, 이 정보가 원인을 파악하는 데 도움이 될 수 있습니다.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_sidepanel_flows.png" alt="트래픽 흐름의 측면 패널, Flows 탭 강조 표시">}}

## 네트워크 트래픽에 대한 인사이트 {#insight-into-network-traffic}

Datadog CNM은 관련 분산 추적, 로그 및 인프라 데이터를 단일 뷰로 통합하여 문제를 식별하고 애플리케이션에서 발생한 최초 요청까지 거슬러 추적할 수 있도록 합니다.

아래 예시에서 Network Analytics 아래의 {{< ui >}}Traces{{< /ui >}} 탭을 확인하여 소스 및 대상 엔드포인트 간 요청의 분산 추적을 확인하면 애플리케이션 수준 오류가 발생하는 위치를 정확히 파악하는 데 도움이 될 수 있습니다.

문제가 애플리케이션 문제인지 네트워크 문제인지 식별하려면 다음 단계를 수행할 수 있습니다.

1. [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Cloud Network{{< /ui >}} > {{< ui >}}Analytics{{< /ui >}}][1]로 이동합니다.  
2. {{< ui >}}Summary{{< /ui >}} 그래프에서 볼륨이 많고 RTT 시간이 긴 통신 라인을 클릭합니다.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_isolate_series.png" alt="RTT 시간이 높은 경로를 클릭하는 CNM 분석 페이지">}}

3. {{< ui >}}Isolate this series{{< /ui >}}를 클릭합니다. 이 작업을 수행하면 이 통신 라인에서만 네트워크 트래픽을 관찰할 수 있는 페이지가 열립니다.
4. 이 페이지에 있는 동안 네트워크 통신 경로 중 하나를 클릭한 다음 {{< ui >}}Flows{{< /ui >}} 탭을 클릭하여 RTT 시간을 관찰합니다.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_sidepanel_rtt.png" alt="RTT 시간 열이 강조 표시된 CNM 사이드패널">}}

   이 페이지에서 CNM은 네트워크 메트릭 왕복 시간(RTT)과 애플리케이션 요청 지연 시간을 상호 연관시켜 문제가 네트워크 문제인지 애플리케이션 문제인지 식별하도록 돕습니다. 이 특정 예시에서는 RTT 시간이 약간 높지만 시간이 지남에 따라 감소했으며 추가 조사가 필요함을 알 수 있습니다.  
     
5. 동일한 페이지에서 {{< ui >}}Traces{{< /ui >}} 탭을 클릭하고 {{< ui >}}Duration{{< /ui >}} 열을 조사합니다. 

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_traces_duration.png" alt="Traces 탭과 Duration 열이 강조 표시된 CNM 사이드패널">}}

   네트워크 지연 시간(RTT)은 높지만 애플리케이션 요청 지연 시간(Duration)은 정상이므로, 이 경우 문제는 네트워크와 관련이 있을 가능성이 높으며 앱 코드를 조사할 필요는 없습니다. 

   반대로 *네트워크 지연 시간은 안정적이지만 애플리케이션 지연 시간(Duration)이 높은 경우*, 문제는 앱에서 발생했을 가능성이 높으며 {{< ui >}}Traces{{< /ui >}} 탭에서 서비스 경로 중 하나를 클릭하면 해당 서비스의 APM 플레임 그래프로 이동하여 코드 수준의 추적을 살펴보고 근본 원인을 찾을 수 있습니다.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_apm_traces.png" alt="CNM 사이드패널의 Traces 탭에서 서비스를 클릭한 후의 APM 플레임 그래프 스크린샷">}}

### Network Map {#network-map}

Datadog의 [Network Map][2]은 네트워크 토폴로지를 시각적으로 표현하여 파티션, 종속성 및 병목 현상을 식별하는 데 도움을 줍니다. 네트워크 데이터를 방향성 맵으로 통합하여 문제가 있는 영역을 더 쉽게 격리할 수 있습니다. 또한 `services`에서 `pods`, `cloud regions`에 이르기까지 환경 내에서 태그가 지정된 모든 객체 간의 네트워크 트래픽을 시각화합니다.

대규모 컨테이너화된 환경의 복잡한 네트워크에서 Datadog의 Network Map은 컨테이너가 변경되어도 방향 화살표 또는 엣지를 사용해 컨테이너, 포드 및 배포 간의 실시간 트래픽 흐름을 시각화하여 문제 해결을 간소화합니다. 이를 통해 비효율성과 잘못된 구성을 발견할 수 있습니다. 예를 들어, 맵을 통해 동일한 클러스터 내의 Kubernetes 포드가 서로 직접 통신하지 않고 인그레스 컨트롤러를 통해 통신하고 있는지 확인할 수 있으며, 이는 지연 시간을 증가시킬 수 있는 잘못된 구성을 나타냅니다. 

Kubernetes 파드와 그 기반 서비스 간에 통신 문제가 있는지 확인하려면 다음 단계를 수행합니다.

1. [Network Map][2]에서 {{< ui >}}View{{< /ui >}} 드롭다운을 `pod_name`로, {{< ui >}}By{{< /ui >}} 드롭다운을 {{< ui >}}Client Availability Zone{{< /ui >}}로, {{< ui >}}Metric{{< /ui >}} 드롭다운을 {{< ui >}}Volume Sent{{< /ui >}}로 설정합니다(이는 엣지가 나타낼 [메트릭][6]입니다).

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_network_map.png" alt="클러스터링 예시를 보여주는 CNM Network Map 페이지">}}

2. 노드 위로 마우스를 가져가 엣지(또는 방향 화살표)를 관찰하여 클러스터와 가용성 영역 간의 트래픽 흐름을 시각화합니다. 이 특정 예시에서는 모든 파드 사이에 엣지가 있음을 확인합니다. 엣지가 없으면 구성 오류가 있다는 의미일 수 있습니다.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_network_map_node.png" alt="특정 노드가 강조 표시된 클러스터링 예시를 보여주는 CNM Network Map 페이지">}}

    The edge thickness is associated with the metric chosen from the drop down. In this particular example, a thicker edge is associated with the metric `volume sent`. Optionally, you can also navigate directly back to the [Network Analytics][1] page by clicking on the dotted edge directly to investigate the network connections further.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/cnm_network_map_thicker_edge.png" alt="더 두꺼운 엣지가 강조 표시된 클러스터링 예시를 보여주는 CNM Network Map 페이지">}}

### 서비스 메시 {#service-mesh}

[Istio][4]와 같은 서비스 메시는 마이크로서비스 통신 관리를 돕지만, 추상화 계층을 도입하여 모니터링의 복잡성을 가중시킵니다. Datadog CNM은 Istio 관리 네트워크 전반의 트래픽 흐름을 시각화하고 Istio 환경에 대한 완전한 가시성을 제공함으로써 이러한 복잡성을 단순화합니다. Datadog은 대역폭 및 요청 성능과 같은 주요 메트릭을 모니터링하고, 제어 평면 상태를 기록하며, 메시 전반의 애플리케이션 요청을 추적합니다.

또한 Datadog은 [Envoy][5] 모니터링을 지원하여 Istio 데이터와 Envoy 프록시 메시를 상호 연결합니다. 트래픽이 Envoy 사이드카를 통해 라우팅되므로 Datadog은 이를 컨테이너로 태그 지정하여 사용자가 파드 간의 지연 시간 문제를 식별 및 진단하고 해당 문제가 서비스 메시와 관련이 있는지 확인할 수 있도록 합니다.

   {{< img src="network_performance_monitoring/guide/detecting_network_insights/service_mesh_edit_2.png" alt="서비스 메시 예시를 보여주는 CNM Network Map 페이지">}}


## 추가 자료 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/network
[2]: https://app.datadoghq.com/network/map
[3]: https://docs.datadoghq.com/ko/network_monitoring/performance/network_map/#map-clusters
[4]: https://istio.io/
[5]: https://istio.io/latest/docs/ops/deployment/architecture/#envoy
[6]: /ko/network_monitoring/cloud_network_monitoring/network_map/#usage
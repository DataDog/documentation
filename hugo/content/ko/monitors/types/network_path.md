---
description: Network Path 데이터를 사용하여 대상으로 향하는 네트워크 트래픽 흐름을 모니터링하고 왕복 시간, 패킷 손실 및 지터에
  대한 경보를 설정하세요.
further_reading:
- link: /monitors/notify/
  tag: 설명서
  text: 모니터 알림 설정하기
- link: /monitors/downtimes/
  tag: 설명서
  text: 모니터 뮤트를 위한 가동 중지 예약
- link: /monitors/status/
  tag: 설명서
  text: 모니터 상태 점검하기
- link: /network_monitoring/network_path/
  tag: 설명서
  text: Network Path 개요
title: Network Path Monitor
---
## 개요 {#overview}

[Network Path][1]는 소스에서 대상까지의 네트워크 트래픽 흐름을 시각적으로 나타냅니다. 조직에 대해 Network Path를 활성화한 후, Network Path 메트릭이 설정된 임계값을 초과할 때 경보를 받을 수 있도록 Network Path 모니터를 생성할 수 있습니다. 예를 들어, 특정 소스와 대상 간의 패킷 손실률을 모니터링하고 이 비율이 설정된 임계값을 넘으면 경보를 받을 수 있습니다.

## 모니터 생성 {#monitor-creation}

Datadog에서 Network Path 모니터를 생성하려면 기본 탐색 메뉴의 [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Network Path{{< /ui >}}][2] 경로를 사용합니다.

### 검색 쿼리 정의 {#define-search-query}

1. 대시보드의 Network Path 시계열 위젯과 동일한 논리를 사용하여 검색 쿼리를 구성합니다.
2. 모니터링할 데이터 유형({{< ui >}}Test Runs{{< /ui >}} 또는 {{< ui >}}Hops{{< /ui >}})을 선택합니다.
   * {{< ui >}}Test Runs{{< /ui >}}은 소스 및 대상과 같은 경로 수준 메타데이터와 요약된 홉 정보를 포함한 종단 간 traceroute 결과를 나타냅니다. 이 데이터 세트는 대부분의 모니터링 사용 사례에 충분합니다.
   * {{< ui >}}Hops{{< /ui >}}는 연속된 홉 간의 지연 시간 및 추가적인 홉별 속성과 같은 상세한 홉 수준 데이터를 나타냅니다. 이 데이터 세트는 더 심층적인 홉별 분석을 위한 것으로, 사용 빈도를 낮게 유지해야 합니다.
3. 이벤트 수, 패싯 또는 측정값 중에서 모니터링할 대상을 선택합니다.
   * **Network Path 이벤트 수 모니터링:** 검색창을 선택적으로 사용하고 패싯이나 측정값은 선택하지 않습니다. Datadog은 선택한 데이터 유형에 대해 선택한 기간 동안의 Network Path 이벤트 수를 평가한 다음 이를 임계값 조건과 비교합니다.
   {{< img src="monitors/monitor_types/network_path/event_count_network_path_query.png" alt="Network Path 이벤트 수 모니터링을 위한 구성 예시" style="width:100%;" >}}

   * **패싯 모니터링:** 패싯을 선택하면 모니터는 해당 패싯의 `Unique value count`에 대한 경보를 발생시킵니다.
   {{< img src="monitors/monitor_types/network_path/facet_network_path_query.png" alt="패싯 모니터링을 위한 구성 예시" style="width:100%;" >}}
   * **측정값 모니터링:** 측정값을 선택하면 모니터는 Network Path 패싯의 숫자 값에 대한 경보를 발생시킵니다(메트릭 모니터와 유사함). 집계 유형(`min`, `avg`, `sum`, `median`, `pc75`, `pc90`, `pc95`, `pc98`, `pc99` 또는 `max`)을 선택합니다.
   {{< img src="monitors/monitor_types/network_path/measure_network_path_query.png" alt="측정값 모니터링을 위한 구성 예시" style="width:100%;" >}}
4. (선택 사항) Network Path 이벤트를 여러 차원으로 그룹화합니다.

   쿼리와 일치하는 모든 Network Path 이벤트는 최대 4개의 패싯 값을 기준으로 그룹으로 집계됩니다. 여러 차원으로 그룹화할 때 Datadog은 첫 번째 차원의 상위 값을 결정한 다음, 해당 첫 번째 차원의 상위 값 내에서 두 번째 차원의 상위 값을 결정하는 방식으로 진행합니다. 패싯당 제한은 차원 수에 따라 다릅니다.
   * **1개 패싯**: 상위 1,000개 값
   * **2개 패싯**: 패싯당 상위 30개 값(최대 900개 그룹)
   * **3개 패싯**: 패싯당 상위 10개 값(최대 1,000개 그룹)
   * **4개 패싯**: 패싯당 상위 5개 값(최대 625개 그룹)

   Network Path 모니터가 여러 쿼리나 수식을 사용하는 경우 각 차원에 대한 상위 또는 하위 값의 수를 사용자 지정할 수 있습니다.

   총 제한은 패싯 수와 관계없이 1000개 조합입니다. 차원의 제한을 늘려 총합이 1000을 초과하면 Datadog은 조합이 1000 이내가 되도록 다른 차원을 조정합니다. 기본적으로 처음 세 차원은 각각 10개의 상위 값을 사용하고 네 번째 차원은 5개의 상위 값을 사용합니다.

   예를 들어, 검색 쿼리에 네 개의 그룹화가 있는 Network Path 모니터는 다음과 같이 구성할 수 있습니다.
   * **첫 번째 패싯**: 상위 10개 값
   * **두 번째 패싯**: 상위 10개 값
   * **세 번째 패싯**: 상위 5개 값
   * **네 번째 패싯**: 상위 2개 값
5. (선택 사항) 여러 쿼리를 추가하고 수식 및 함수를 적용합니다.
   * **여러 쿼리**: {{< ui >}}Add Query{{< /ui >}}을 클릭하여 여러 Network Path 데이터 세트를 서로 비교해 분석합니다.
   * **수식 및 함수**: 원하는 쿼리를 추가한 후 {{< ui >}}Add Function{{< /ui >}} 아이콘을 클릭하여 수학적 계산을 추가합니다.

### 메트릭 정의 {#metric-definitions}

다음 표에는 모니터를 생성할 수 있는 다양한 Network Path 메트릭이 나열되어 있습니다.

| 메트릭 | 메트릭 이름 | 정의 |
| ---| ---| ---|
| E2E 프로브 RTT 지연 시간(평균) | `e2e_probe.rtt.avg` | 프로브에 대해 측정된 종단 간 왕복 시간(RTT)으로, 모든 프로브 패킷에 걸쳐 목적지로부터 응답을 받는 데 소요된 평균 시간을 나타냅니다. |
| E2E 프로브 전송 패킷 수 | `e2e_probe.packets_sent` | 전송된 패킷 수입니다. |
| E2E 프로브 수신 패킷 수 | `e2e_probe.packets_received` | 응답을 받은 패킷 수입니다. |
| E2E 프로브 패킷 손실 | `e2e_probe.packet_loss_percentage` | 응답을 받지 못한 전송 패킷의 비율입니다. |
| E2E 프로브 지터 | `e2e_probe.jitter` | 연속된 패킷 간의 왕복 시간(RTT) 변동입니다. |

## 경보 조건 설정 {#set-alert-conditions}

쿼리 값이 임계값을 넘을 때 트리거되도록 모니터를 구성하고, 복구 임계값 및 평가 지연에 대한 고급 경보 옵션을 사용자 지정합니다. 자세한 내용은 [모니터 구성][3]을 참조하세요.

## 알림 {#notifications}

{{< ui >}}Configure notifications and automations{{< /ui >}} 섹션에 대한 자세한 지침은 [Notifications][4] 페이지를 참조하세요.

## 일반 모니터 {#common-monitors}

다음 일반 모니터를 사용하여 Network Path에 모니터를 생성할 수 있습니다. 이 모니터들은 네트워크 트래픽에 문제나 비정상적인 동작이 발생할 경우 경보를 받기 위한 좋은 시작점을 제공합니다.

### 왕복 시간(RTT) {#round-trip-time-rtt}

RTT 모니터는 소스에서 대상까지의 네트워크 경로에 대한 평균 왕복 시간이 임계값을 초과하면 경보를 보냅니다. 이를 모니터링하면 네트워크 내의 성능 문제와 병목 현상이 더 심각한 상태로 확대되기 전에 선제적으로 해결하는 데 도움이 됩니다.

{{< img src="monitors/monitor_types/network_path/common_monitors_round_trip_time_rtt.png" alt="소스 표시 이름 및 대상 호스트 이름별로 그룹화된 테스트 실행의 E2E 프로브 RTT 평균을 표시하도록 구성된 Network Path 모니터 쿼리" style="width:80%;" >}}

### 패킷 손실 {#packet-loss}

패킷 손실 모니터는 소스에서 대상으로 도달하지 못하는 패킷 수가 증가할 경우 경보를 보냅니다. 패킷 손실을 모니터링하면 안정적인 연결을 보장하고 가용성이나 애플리케이션 성능에 영향을 줄 수 있는 문제를 감지하는 데 도움이 됩니다.

{{< img src="monitors/monitor_types/network_path/common_monitors_packet_loss.png" alt="소스 표시 이름 및 대상 호스트 이름별로 그룹화된 테스트 실행의 E2E 프로브 패킷 손실 평균을 표시하도록 구성된 Network Path 모니터 쿼리" style="width:80%;" >}}

### 지터 {#jitter}
지터 모니터는 네트워크 경로의 RTT 분산에 변화가 있을 경우 경보를 보냅니다. 이 모니터를 사용하여 네트워크 일관성을 보장하고 네트워크 정체, 대역폭 제한 또는 장비 결함과 같은 문제를 추적하세요.

{{< img src="monitors/monitor_types/network_path/common_monitors_jitter.png" alt="소스 표시 이름 및 대상 호스트 이름별로 그룹화된 테스트 실행의 E2E 프로브 지터 평균을 표시하도록 구성된 Network Path 모니터 쿼리" style="width:80%;" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/network_monitoring/network_path/
[2]: https://app.datadoghq.com/monitors/create/network-path
[3]: /ko/monitors/configuration/
[4]: /ko/monitors/notify/
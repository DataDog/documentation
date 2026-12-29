---
aliases:
- /ko/tracing/servicemap
- /ko/tracing/visualization/services_map/
description: Service Map은 Datadog APM에 의해 수집되고 있는 데이터를 시각화합니다.
further_reading:
- link: /tracing/trace_collection/
  tag: 설명서
  text: 애플리케이션에서 APM 트레이싱을 설정하는 방법 알아보기
- link: https://www.datadoghq.com/blog/service-map/
  tag: 블로그
  text: Datadog의 Service Map 소개
- link: https://www.datadoghq.com/videos/dash-keynote-creating-context-with-service-maps/
  tag: 블로그
  text: 서비스 맵으로 컨텍스트 생성하기(Datadog+Airbnb)
title: Service Map
---
Service Map은 애플리케이션을 모든 해당 구성 요소 [서비스][1]로 분해하고 이러한 서비스 사이에서 관찰된 종속성을 실시간으로 그리므로 병목 현상을 식별하고 데이터가 아키텍처를 통해 어떻게 흐르는지 이해할 수 있습니다.

{{< img src="tracing/visualization/services_map/service_map_overview_3.png" alt="Service Map 개요" >}}

## 설정 {#setup}

Service Map은 Datadog APM 및 RUM에 의해 수집되는 데이터를 시각화합니다. [서비스][1]를 보기 위해 별도의 설정은 필요하지 않습니다.

## 사용 방법 {#ways-to-use-it}

Service Map은 서비스 및 서비스 상태에 대한 개요 정보를 제공합니다. 이를 통해 불필요한 정보를 걸러내고 문제 영역을 격리할 수 있습니다. 또한 이 보기에서 Datadog이 수집한 다른 텔레메트리에 직접 액세스할 수 있습니다.

## 서비스의 종속성 식별 {#identifying-a-services-dependencies}

서비스 맵은 서로 다른 환경에 있는 종속성을 포함하여 서비스의 종속성에 대한 전체적인 그림을 제공합니다. 예를 들어, 서비스가 환경 `prod`에만 배포된 경우에도 맵은 `staging` 및 기타 환경에 있는 서비스와의 연결 관계를 보여줍니다. 

## 팀 또는 애플리케이션별 그룹화 {#grouping-by-team-or-application}

Service Map을 팀 또는 애플리케이션별로 그룹화하면 서비스 소유권과 애플리케이션 종속성을 명확하게 파악할 수 있습니다. 이는 복잡한 마이크로서비스 아키텍처를 더 세분화된 수준에서 시각화하여 조직이 필요한 정보에 빠르게 도달할 수 있도록 지원하므로 특히 유용합니다. 

## 필터링과 범위 변경 비교 {#filtering-versus-changing-scopes}

Service Map은 패싯 또는 서비스 이름에 대한 퍼지 문자열 일치를 사용하여 필터링할 수 있습니다. 패싯은 Datadog이 서비스 데이터에 자동으로 적용하는 태그이며 서비스 유형(예: 웹 서버, 데이터베이스, 캐시), 마지막 배포 시간 또는 모니터 상태를 포함합니다. 필터링은 수백 또는 수천 개의 노드가 있는 마이크로서비스 환경에서 특히 유용합니다. 서비스를 인시던트 상태별로 필터링하여 진행 중이거나 해결된 인시던트와 관련된 서비스를 식별하고 관련 Service Page에서 인시던트 데이터, 리소스, Datadog Teams 정보를 비롯한 주요 정보를 추출할 수도 있습니다. 또한 Service Map의 범위를 특정 시간 범위로 지정하여 변화하는 아키텍처를 추적할 수 있습니다.

서비스의 범위는 `env` 및 선택적인 [두 번째 기본 태그][3]에 의해서도 지정됩니다. 드롭다운을 사용하여 다른 범위를 선택하면 해당 범위 내의 서비스로 구성된 완전히 다른 맵이 그려집니다. 이러한 서비스는 다른 환경에 있는 서비스를 호출하거나 해당 서비스에 의해 호출될 수 없습니다.

## 검사 {#inspection}

서비스 위로 마우스를 가져가면 해당 서비스가 강조 표시되고 방향성을 더 잘 보여주기 위해 요청 트래픽이 움직이는 선으로 표시됩니다.

{{< img src="tracing/visualization/services_map/servicemap-anim.mp4" alt="Service Map" video="true" width="90%" >}}

서비스를 클릭하면 해당 서비스를 검사할 수 있습니다. 이렇게 하면 해당 서비스가 격리되어 다른 서비스에서 들어오는 요청의 소스와 이 서비스가 다른 서비스에 보내는 데이터 요청이 표시됩니다. 일반적으로 왼쪽에 있는 서비스는 고객과 더 가깝고, 오른쪽에 있는 서비스는 근본 원인일 가능성이 더 높습니다.

검사 페이지에서는 각 노드를 검사할 수 있으므로 한 번에 하나의 종속성씩 Service Map을 살펴볼 수 있습니다.

{{< img src="tracing/visualization/services_map/servicemap.png" alt="Service Map" style="width:90%;">}}

필터(검색창 또는 패싯을 통해 적용됨)에 있는 두 서비스가 필터에 포함되지 않은 하나 이상의 서비스로 연결되어 있으면 노드가 접힙니다.

{{< img src="tracing/visualization/services_map/service_map_collapsed.png" alt="Service Map의 접힌 노드" style="width:50%;">}}

## 'service' 태그 {#the-service-tag}

서비스를 클릭하면 추가 필터링 옵션이 표시됩니다.

{{< img src="tracing/visualization/services_map/service_map_inspect_menu_2.png" alt="Service Map 태그" style="width:40%;">}}

service 태그는 Datadog에서 특별한 의미를 가지며, APM 서비스를 식별하고 이를 제품의 다른 부분과 연결하는 데 사용됩니다.

다음 스크린샷에서는 `service:fse-auto-process`에 대한 대시보드 쿼리를 보여줍니다. APM에 의해 이 항목에 자동으로 태그가 지정됩니다.

{{< img src="tracing/visualization/services_map/servicedash.png" alt="Service Map 대시보드" style="width:90%;">}}

동일한 키로 Host Map 또는 로그에 이 태그를 사용하면 Datadog이 애플리케이션을 로그, 인프라 또는 사용자 지정 비즈니스 메트릭에 연결할 수 있습니다. 위에 표시된 시각화 메뉴의 각 옵션을 선택하면 `service` 범위에서 수집된 데이터에 맞는 보기로 전환됩니다.

{{< img src="tracing/visualization/services_map/servicemaptags.png" alt="Service Map 태그" style="width:80%;">}}

또한 {{< ui >}}Say what's happening{{< /ui >}} 섹션에서 서비스별로 모니터에 태그를 지정할 수 있습니다. 이를 통해 사용자 지정 비즈니스 메트릭을 포함한 모든 메트릭에 대한 모니터를 서비스와 연결할 수 있습니다. 모니터 상태는 Service Map에 직접 노출됩니다.

{{< img src="tracing/visualization/services_map/servicemon.png" alt="Service Map 모니터" style="width:90%;">}}

## 데이터 최신성 및 의미 {#data-freshness-and-meaning}

### 노드 및 에지 {#nodes-and-edges}

노드는 APM에서 계측된 그대로의 서비스를 나타내며 [카탈로그][4]에 있는 서비스와 일치합니다. 에지는 한 서비스에서 다른 서비스로의 집계 호출을 나타냅니다. 이러한 상호 작용은 각 개별 [트레이스][5]의 플레임 차트에 표시됩니다.

새 서비스 또는 연결은 계측된 직후에 나타나며, 30일 동안 해당하는 트레이스가 확인되지 않으면 자동으로 만료됩니다. 모든 서비스 맵을 쿼리하여 지난 30일 이내에 데이터가 있는 노드를 볼 수 있습니다. 노드는 선택된 시간 범위 내에 데이터가 있는 경우에만 그래프에 나타납니다.

{{< img src="tracing/visualization/services_map/servicenodes.mp4" alt="Service Map 노드" video="true" width="90%">}}

### 색상 {#color}

서비스 노드 테두리는 해당하는 서비스 상태에 따라 빨간색 또는 노란색으로 표시됩니다. [서비스 상태][7]는 Watchdog 이상 징후, 호출 모니터, 인시던트 전반의 시그널을 각 서비스에 대한 단일 상태로 통합합니다. 서비스 상태를 사용하여 즉각적인 주의가 필요한 서비스를 빠르게 식별하세요.

### 이용 가능 여부 {#availability}

Service Map은 루트 스팬을 포함하는 완전한 트레이스를 기반으로 렌더링됩니다. 지정한 쿼리 기간 동안 일부 스팬이 누락되면 해당 기간 동안 맵 보기를 사용하지 못할 수 있습니다. [APM 연결 오류][6]가 발생하고 스팬이 삭제될 때 이 문제를 겪을 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/glossary/#services
[3]: /ko/tracing/guide/setting_primary_tags_to_scope/#add-a-second-primary-tag-in-datadog
[4]: https://app.datadoghq.com/services
[5]: /ko/tracing/glossary/#trace
[6]: /ko/tracing/troubleshooting/connection_errors
[7]: /ko/tracing/services/service_page/#service-health
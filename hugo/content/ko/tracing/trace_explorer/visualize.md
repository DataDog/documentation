---
aliases:
- /ko/tracing/trace_search_and_analytics/request_flow_map
- /ko/tracing/trace_explorer/request_flow_map/
description: 스팬을 목록으로 보거나 스팬을 시계열, 상위 목록 등으로 집계하여 볼 수 있습니다.
further_reading:
- link: tracing/trace_explorer/
  tag: 설명서
  text: Trace Explorer
- link: https://www.datadoghq.com/blog/apm-request-flow-map-datadog
  tag: 블로그
  text: 요청 흐름 맵 상세 정보
title: 스팬 시각화
---
## 개요 {#overview}

시각화는 쿼리된 스팬 데이터가 표시되는 방식을 정의합니다. 관련 시각화를 선택하여 개별 이벤트를 보여 주는 **목록**이나 집계 결과를 보여 주는 **시계열** 또는 **상위 목록** 등 유용한 정보를 표시하세요. 

## 목록 보기 {#list-view}

목록 보기는 [검색 창 쿼리][1] 필터 및 [시간 범위][2]로 정의된 선택된 컨텍스트와 일치하는 스팬 목록을 표시합니다.

표에서 열로 표시할 관심 정보를 선택하세요. 다음 방법으로 열을 관리하세요.

- 표 헤더 행에서 열을 **정렬**, **재배치** 또는 **제거**합니다.
- 왼쪽의 패싯 패널에서 패싯을 선택하거나, 특정 스팬을 클릭한 후 트레이스 사이드 패널에서 패싯을 선택하여 필드에 대한 열을 **추가**합니다. {{< ui >}}Options{{< /ui >}} 버튼을 사용하여 열을 추가할 수도 있습니다.

{{< img src="tracing/trace_explorer/visualize/list_view_table_controls.mp4" alt="표 표시 구성" video=true style="width:80%;">}}

목록 시각화에서 스팬의 기본 정렬은 타임스탬프 기준이며, 가장 최근 스팬이 맨 위에 표시됩니다. 측정값의 최저 또는 최고 값을 가진 스팬을 먼저 표시하거나 태그 값에 따라 스팬을 사전순으로 정렬하려면 해당 열을 {{< ui >}}by{{< /ui >}} 열로 지정하세요.


열 구성은 문제 해결 컨텍스트의 다른 요소와 함께 저장된 뷰에 저장됩니다.

트레이스가 잘못되었거나 불완전한 경우 일부 스팬에서 트레이스의 `Latency Breakdown` 항목이 누락될 수 있습니다. 예를 들어, 오류 및 희귀 샘플러는 전체 트레이스를 캡처한다는 보장 없이 트레이스의 일부를 캡처합니다. 이 경우, 트레이스가 완전할 때만 의미가 있는 일관되지 않거나 오해의 소지가 있는 지연 시간 정보가 표시되지 않도록 데이터가 생략됩니다.

쿼리가 오류 스팬으로 필터링된 경우, {{< ui >}}Group into Issues{{< /ui >}} 옵션을 선택하여 개별 오류 스팬 대신 [Error Tracking][5] 이슈 목록을 시각화하세요. 이슈 목록에서 이슈를 클릭하면 이슈 패널이 열리고 이 오류 그룹에 대한 추가 정보에 액세스할 수 있습니다.

{{< img src="tracing/trace_explorer/visualize/trace_explorer_issue_grouping.png" alt="Error Tracking 이슈 그룹화" style="width:100%;">}}

이슈 세부 정보에서 `See all errors`을 클릭하여 이 이슈 아래에 그룹화된 개별 오류 스팬을 확인합니다.

**참고**: `Errors` 그룹화로 다시 전환하여 핑거프린트가 없는 오류, 즉 연결된 이슈가 없는 오류를 포함한 개별 오류를 확인합니다.

## 시계열 {#timeseries}

시계열을 사용하여 선택한 기간 동안 [측정값][3](또는 고유 태그 값의 개수)의 변화를 시각화하고, 선택적으로 최대 3개의 태그(그룹화)로 데이터를 분할합니다.

**참고**: [Live Explorer][4](15분)는 하나의 차원으로만 그룹화할 수 있습니다.

집계된 보기는 추가 쿼리 옵션을 사용하여 **측정된 태그 차원**, 쿼리를 **그룹화**할 차원, **집계 기간**을 정의합니다. 예를 들면 다음과 같습니다.

1. `Duration` 측정값을 볼지 선택합니다.

   {{< img src="tracing/trace_explorer/visualize/group_by_measured_dimension.png" alt="측정된 차원" style="width:100%;">}}

2. `Duration` 측정값에 대한 집계 함수를 선택합니다. 측정값을 선택하면 집계 함수를 선택할 수 있으며, 정성적 속성을 선택하면 고유 개수가 표시됩니다.

   {{< img src="tracing/trace_explorer/visualize/group_by_aggregation_function.png" alt="집계 함수" style="width:100%;">}}

3. 차원별로 쿼리를 그룹화합니다(예: `Resource`).

   {{< img src="tracing/trace_explorer/visualize/group_by_dimension.png" alt="분할 차원" style="width:100%;">}}

4. 선택한 태그를 기준으로 표시할 상위 또는 하위 값의 개수를 선택합니다.

    {{< img src="tracing/trace_explorer/visualize/group_by_top_bottom.png" alt="상위 하위 X개 값" style="width:100%;">}}

5. 롤업 기간을 선택합니다(예: `10min`).

    {{< img src="tracing/trace_explorer/visualize/group_by_rollup_period.png" alt="롤업 기간" style="width:100%;">}}

다음 Trace Explorer 시계열 보기에서는 지난 4시간 동안 `Duration`의 95번째 백분위수에 따른 서비스 `shopist-web-ui`의 상위 10개 리소스 이름 변화를 보여줍니다.

{{< img src="tracing/trace_explorer/visualize/timeseries_view.png" alt="시계열 보기" style="width:100%;">}}

시계열에 대한 추가 표시 옵션으로 {{< ui >}}roll-up interval{{< /ui >}}, 결과 표시 방식인 {{< ui >}}bars{{< /ui >}}(개수 및 고유 개수에 권장), {{< ui >}}lines{{< /ui >}}(통계 집계에 권장) 또는 {{< ui >}}areas{{< /ui >}}, 그리고 {{< ui >}}colorset{{< /ui >}}를 선택합니다.

## 상위 목록 {#top-list}

상위 목록을 사용하여 스팬 수, 고유 태그 값의 수 또는 하나의 태그 차원으로 분할된 측정값을 시각화합니다.

예를 들어, 다음 상위 목록은 스팬 수를 기준으로 지난 하루 동안 결제 시 오류가 발생한 상위 10명의 웹사이트 고객을 보여줍니다.

{{< img src="tracing/trace_explorer/visualize/top_list_view.png" alt="상위 목록 보기" style="width:100%;">}}

## 표 {#table}

표를 사용하여 선택한 측정값 또는 스팬 수에 따라 최대 3개의 차원 조합에서 상위 값을 시각화하세요.

**참고**: 단일 차원으로 그룹화된 표 시각화는 상위 목록과 동일하지만 표시 방식만 다릅니다.

다음 표는 `Env`, `Service` 및 `Error type`별 오류 스팬 수를 보여줍니다.

{{< img src="tracing/trace_explorer/visualize/table_view.png" alt="표 보기" style="width:100%;">}}

## 요청 흐름 맵 {#request-flow-map}

[요청 흐름 맵][6]은 APM의 [서비스 맵][7] 및 [실시간 탐색][8] 기능을 결합하여 스택을 통한 요청 경로를 보여줍니다. 태그의 모든 조합으로 트레이스의 범위를 지정하고 모든 서비스 간의 요청 흐름을 나타내는 동적 맵을 생성하세요.

{{< img src="tracing/live_search_and_analytics/request_flow_map/Overview.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="서비스 간의 요청 흐름과 요청 시간 및 오류율을 보여주는 요청 흐름 맵" >}}

예를 들어, 요청 흐름 맵을 사용하여 트래픽이 많은 서비스를 식별하거나 특정 엔드포인트에 대한 요청으로 생성된 데이터베이스 호출 수를 추적할 수 있습니다. [섀도 배포][9] 또는 사용자 지정 스팬 태그로 설정된 기능 플래그를 사용하는 경우, 요청 흐름 맵을 사용하여 요청 간의 요청 지연 시간을 비교하고 코드 변경이 성능에 미칠 영향을 예측할 수 있습니다. 

### 요청 흐름 맵 탐색 {#navigating-the-request-flow-map}

- 두 서비스를 연결하는 선에 마우스를 올리면 해당 서비스 간의 요청, 오류 및 지연 시간에 대한 메트릭을 볼 수 있습니다. **참고**: 강조 표시된 연결선은 처리량이 가장 높은 연결 또는 가장 일반적인 경로를 나타냅니다.

- {{< ui >}}Export{{< /ui >}}을 클릭하여 현재 요청 흐름 맵의 PNG 이미지를 저장하세요. 이 기능을 사용하여 실시간 아키텍처 다이어그램이나 특정 사용자 흐름으로 범위를 지정한 다이어그램을 생성하세요.

- 맵에서 서비스를 클릭하면 해당 서비스의 상태, 성능, 인프라 및 런타임 메트릭을 볼 수 있습니다.

{{< img src="tracing/live_search_and_analytics/request_flow_map/ServicePanel.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="선택한 서비스에 대한 메트릭 및 메타데이터가 포함된 요청 흐름 맵 측면 패널" >}}

- 맵은 표시된 서비스 수에 따라 적절한 레이아웃을 자동으로 선택합니다. {{< ui >}}Cluster{{< /ui >}} 또는 {{< ui >}}Flow{{< /ui >}}을 클릭하여 레이아웃을 전환합니다.

- RUM 애플리케이션은 [RUM과 Traces를 연결][10]한 경우 요청 흐름 맵에 표시됩니다.

{{< img src="tracing/live_search_and_analytics/request_flow_map/RUMService.mp4" alt="요청 흐름 맵에서 RUM 애플리케이션의 서비스 세부 정보로 이동하는 방법을 보여주는 동영상" video=true style="width:100%;">}}


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/trace_explorer/query_syntax/#search-syntax
[2]: /ko/tracing/trace_explorer/query_syntax/#time-range
[3]: /ko/tracing/trace_explorer/facets/#quantitative-facets-measures
[4]: /ko/tracing/trace_explorer/?tab=timeseriesview#live-search-for-15-minutes
[5]: /ko/tracing/error_tracking/
[6]: https://app.datadoghq.com/apm/flow-map
[7]: /ko/tracing/services/services_map/
[8]: /ko/tracing/trace_explorer/
[9]: /ko/tracing/services/deployment_tracking/#shadow-deploys
[10]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser
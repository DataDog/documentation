---
aliases:
- /ko/real_user_monitoring/explorer/group/
description: 필드별로 RUM 이벤트를 그룹화하고 집계하여 패턴을 분석하고, 성능을 측정하며, 사용자 행동에 대한 인사이트를 얻습니다.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: 설명서
  text: 이벤트 검색
title: RUM 이벤트 그룹화
---
## 개요 {#overview}

Real User Monitoring(RUM) 이벤트는 개별적으로나 집합적으로나 가치가 있습니다. 검색 쿼리에는 이벤트의 하위 집합을 집계하기 위한 정보가 포함되어 있습니다. 

{{< img src="real_user_monitoring/explorer/group_into_fields-2.png" alt="검색 쿼리의 필드별 그룹화 섹션" style="width:100%;" >}}

이벤트를 그룹화, 집계 및 측정하기 위해 선택한 필드는 시각화 유형을 전환해도 유지됩니다.

## 필드별 집계 {#aggregate-by-fields}

필터 쿼리와 일치하는 모든 RUM 이벤트는 하나 이상의 이벤트 패싯 값을 기준으로 그룹으로 집계됩니다. 집계 외에도 다음과 같은 측정값을 추출할 수 있습니다.

- 그룹당 이벤트 수

  {{< img src="real_user_monitoring/explorer/group-count-of-events.png" alt="이벤트 수별 그룹화" style="width:90%;" >}}

- 그룹당 패싯에 대한 코드화된 값의 고유 개수

  {{< img src="real_user_monitoring/explorer/group-unique-count-coded-values-2.png" alt="코드화된 값의 고유 개수별 그룹화" style="width:90%;" >}}

- 그룹당 패싯의 수치 값에 대한 통계 연산(최솟값, 최댓값, 평균, 백분위수 등)

  {{< img src="real_user_monitoring/explorer/group-statistical-operations-2.png" alt="통계 연산을 사용한 필드별 그룹화" style="width:90%;" >}}

단일 패싯에 대해 여러 값을 가진 개별 이벤트는 해당 개수만큼의 집계에 포함됩니다. 예를 들어, `country:france` 및 `browser:chrome` 속성이 있는 RUM 이벤트는 `country:france` 집계에서 한 번, `browser:chrome` 집계에서 한 번 계산됩니다.

{{< ui >}}Group into fields{{< /ui >}} 집계는 [상위 목록][1] 시각화의 경우 1개의 차원을 지원하며, [시계열][2], [목록][3] 및 [표][4] 시각화의 경우 최대 3개의 차원을 지원합니다. 차원이 여러 개인 경우 먼저 첫 번째 차원의 상위 값을 결정하고, 그 값들 내에서 두 번째 차원의 상위 값을 결정한 다음, 두 번째 차원의 상위 값들 내에서 세 번째 차원의 상위 값을 결정하는 식으로 진행됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/visualize#top-list
[2]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/visualize#timeseries
[3]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/visualize#lists
[4]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/visualize#nested-tables
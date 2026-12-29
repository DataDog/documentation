---
aliases:
- /ko/monitors/service_level_objectives/event/
- /ko/monitors/service_level_objectives/metric/
- /ko/service_management/service_level_objectives/metric/
description: 메트릭을 사용한 SLO 정의
further_reading:
- link: /metrics/
  tag: 설명서
  text: 메트릭 관련 추가 정보
- link: /service_level_objectives/
  tag: 설명서
  text: SLO 개요, 구성 및 계산
- link: https://www.datadoghq.com/blog/define-and-manage-slos/
  tag: 블로그
  text: Datadog으로 SLO를 관리한 모범 사례
- link: https://learn.datadoghq.com/courses/getting-started-slos
  tag: 학습 센터
  text: Service Level Objectives (SLO) 시작 가이드
title: 메트릭 기반 SLO
---
## 개요 {#overview}

메트릭 기반 SLO는 좋은 이벤트와 나쁜 이벤트를 구분하는 카운트 기반 데이터 스트림에 유용합니다. 메트릭 쿼리는 시간 경과에 따른 좋은 이벤트의 합계를 전체 이벤트의 합계로 나누어 서비스 수준 지표(SLI)를 계산합니다. [APM 스팬][1], [RUM 이벤트][2], [로그][3]에서 생성된 사용자 지정 메트릭을 포함하여 모든 메트릭을 사용하여 SLO를 생성할 수 있습니다. SLO 구성 및 계산 방법에 대한 개요는 [서비스 수준 목표][4] 페이지를 참조하세요.

{{< img src="service_level_objectives/metric/metric_slo_side_panel.png" alt="메트릭 기반 SLO 예시" >}}

## 설정 {#setup}

[SLO 상태 페이지][5]에서 {{< ui >}}\+ New SLO{{< /ui >}}를 클릭합니다. 그런 다음 [{{< ui >}}By Count{{< /ui >}}][6]를 선택합니다.

### 쿼리 정의 {#define-queries}

1. 정의해야 할 쿼리는 {{< ui >}}Sum of the good events{{< /ui >}} 및 {{< ui >}}Sum of the bad events{{< /ui >}} 두 가지입니다. <br>이 쿼리는 SLI를 계산하는 데 사용되며, SLI는 좋은 이벤트와 나쁜 이벤트를 합친 수에 대한 좋은 이벤트의 비율로 정의됩니다.<br> <div class="alert alert-danger">총 이벤트 쿼리는 레거시 SLO 정의입니다. UI 및 API를 통해 총 이벤트를 사용하는 SLO를 수정할 수는 있지만, 총 이벤트 쿼리를 생성하려면 API를 사용해야 합니다. </div>
SLO 계산이 올바르게 작동하도록 하려면 쿼리에 COUNT, RATE 또는 백분위수가 활성화된 DISTRIBUTION 메트릭을 사용해야 합니다. 자세한 내용은 [쿼리][9]를 참조하세요.
1. {{< ui >}}FROM{{< /ui >}} 필드를 사용하여 태그를 통해 특정 그룹을 포함하거나 제외합니다.
1. 백분위수가 활성화된 DISTRIBUTION 메트릭의 경우, `count values...` 애그리게이터를 사용하여 계산할 메트릭 값의 수치 임계값을 지정해야 합니다. 이 기능은 Threshold Queries라고 하며, 수치 임계값과 일치하는 원시 값의 수를 계산하여 분자와 분모에 대한 카운트를 생성할 수 있습니다. 자세한 내용은 [Threshold Queries][7]를 참조하세요.
1. 선택적으로, 백분위수가 활성화된 DISTRIBUTION 메트릭의 경우 `count values..` 애그리게이터 바로 오른쪽에 있는 드롭다운을 사용하여 특정 그룹별로 SLI를 분류할 수 있습니다.
1. 선택적으로, COUNT 또는 RATE 메트릭의 경우 `sum by` 애그리게이터를 사용하여 특정 그룹별로 SLI를 분류할 수 있습니다.

**예:** HTTP 반환 코드를 추적 중이고 메트릭에 `code:2xx OR code:3xx OR code:4xx OR code:5xx`와 같은 태그가 포함된 경우. 좋은 이벤트의 합계는 `sum:httpservice.hits{code:2xx} + sum:httpservice.hits{code:4xx}`가 됩니다. 그리고 `bad` 이벤트는 `sum:httpservice.hits{code:5xx}`이 됩니다.

`HTTP 3xx`는 왜 제외됩니까? - 이는 일반적으로 리디렉션이므로 SLI에 유리하거나 불리하게 계산해서는 안 되지만, 3xx가 아닌 다른 오류 코드는 계산에 포함해야 합니다. `total`의 경우 `HTTP 3xx`을 제외한 모든 유형이 필요하고, `numerator`의 경우 `OK` 유형의 상태 코드만 필요합니다.

#### 메트릭 기반 SLI를 위한 다중 그룹 {#multi-group-for-metric-based-slis}

메트릭 기반 SLI를 사용하면 SLI의 가장 중요한 속성에 집중할 수 있습니다. 편집기에서 `datacenter`, `env`, `availability-zone`, `resource`과 같은 태그나 기타 관련 그룹을 사용하여 메트릭 기반 SLI에 그룹을 추가할 수 있습니다.

{{< img src="service_level_objectives/metric/good_bad_events_creation.png" alt="그룹화된 메트릭 기반 SLO 편집기" >}}

이러한 SLI를 그룹화하면 세부 정보 패널에서 각 개별 그룹의 상태, 정상 요청 수 및 남은 오류 예산을 시각화할 수 있습니다.

{{< img src="service_level_objectives/metric/good_bad_events_status.png" alt="메트릭 기반 SLO 그룹 결과" >}}

기본적으로 막대 그래프는 전체 SLO에 대한 정상 및 비정상 요청의 총 수를 보여줍니다. 표에서 해당 행을 클릭하여 막대 그래프의 범위를 개별 그룹의 정상 및 비정상 요청 수로 좁힐 수 있습니다. 또한 막대 그래프 바로 아래 범례에서 적절한 옵션을 선택하여 정상 요청 수나 비정상 요청 수를 표시하거나 숨길 수 있습니다.

### SLO 목표 설정 {#set-your-slo-targets}

SLO 목표는 목표 백분율과 시간 창으로 구성됩니다. 메트릭 기반 SLO의 목표를 설정할 때 목표 백분율은 SLO의 분모에 지정된 총 이벤트 중 정상 이벤트가 차지해야 하는 비율을 지정하며, 시간 창은 목표를 추적할 롤링 기간을 지정합니다.

예시: `99% of requests should be error-free over the past 7 days`.

SLO가 목표 비율을 초과하는 동안 SLO 상태는 녹색 글꼴로 표시됩니다. 목표 비율을 위반하면 SLO 상태는 빨간색 글꼴로 표시됩니다. SLO 위반에 근접하고 있음을 나타내기 위해 목표 비율보다 낮은 경고 비율을 선택적으로 포함할 수도 있습니다. 경고 비율을 위반하면(단, 목표 비율은 위반하지 않은 경우) SLO 상태는 노란색 글꼴로 표시됩니다.

**참고:** 메트릭 기반 SLO 목표에는 소수점 셋째 자리까지 허용됩니다. SLO의 세부 정보 UI에 표시되는 정밀도는 `num_target_decimal_places + 1 = 4 decimal places`까지입니다. 표시되는 정확한 정밀도는 분모 쿼리의 값 크기에 따라 달라집니다. 분모 값의 크기가 클수록 표시할 수 있는 정밀도가 높아지며, 최대 소수점 넷째 자리까지 표시할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/ko/tracing/generate_metrics/
[2]: https://docs.datadoghq.com/ko/real_user_monitoring/measure_health_with_metrics/create_custom_metrics
[3]: https://docs.datadoghq.com/ko/logs/log_configuration/logs_to_metrics/#overview
[4]: /ko/service_level_objectives
[5]: https://app.datadoghq.com/slo
[6]: https://app.datadoghq.com/slo/new/metric
[7]: /ko/metrics/distributions/#threshold-queries
[8]: /ko/service_level_objectives/monitor/
[9]: https://docs.datadoghq.com/ko/dashboards/querying/#advanced-graphing
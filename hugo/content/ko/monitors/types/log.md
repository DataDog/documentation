---
aliases:
- /ko/monitors/monitor_types/log
- /ko/monitors/create/types/log/
description: 인덱싱된 로그를 모니터링하여 보안 위협을 탐지하고, 문제를 해결하며, 로그 패턴이 정의된 임계값을 초과할 때 경보를 보냅니다.
further_reading:
- link: /logs/
  tag: 설명서
  text: Log Management 개요
- link: /monitors/notify/
  tag: 설명서
  text: 모니터 알림 설정하기
- link: /monitors/downtimes/
  tag: 설명서
  text: 모니터 뮤트를 위한 가동 중지 예약
- link: /monitors/status/
  tag: 설명서
  text: 모니터 상태 점검하기
- link: https://www.datadoghq.com/blog/cidr-queries-datadog-log-management/
  tag: 블로그
  text: CIDR 표기법 쿼리를 사용해 네트워크 트래픽 로그 필터링
- link: https://learn.datadoghq.com/courses/log-investigations
  tag: 학습 센터
  text: 경보 및 조사를 위한 로그 추적
title: 로그 모니터
---
## 개요 {#overview}

로그는 보안 조사에 필수적이며, 위협 탐지, 규정 준수 추적 및 보안 모니터링을 지원합니다. Log Management 시스템은 로그를 관측 가능성 데이터와 연관시켜 신속하게 근본 원인을 탐지합니다. Log Management는 효율적인 문제 진단, 문제 해결 및 보안 감사도 지원합니다.

조직에서 [Log Management가 활성화][1]되면, 지정된 로그 유형이 특정 기간 동안 사용자 정의 임계값을 초과할 때 경보를 보내도록 로그 모니터를 만들 수 있습니다. 로그 모니터는 [인덱싱된 로그][2]만 평가합니다.

**참고**: 로그 모니터의 최대 이동 시간 범위는 `2 days`입니다.

## 모니터 생성 {#monitor-creation}

Datadog에서 로그 모니터를 만들려면 기본 탐색 메뉴에서 [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Logs{{< /ui >}}][3]로 이동하세요.

<div class="alert alert-info">계정당 로그 모니터는 기본적으로 1000개로 제한됩니다. 이 제한에 도달한 경우 <a href="/monitors/configuration/?tab=thresholdalert#alert-grouping">다중 경보</a>를 사용하거나 <a href="/help/">Contact Support</a>를 이용하는 것을 고려하세요.</div>

### 검색 쿼리 정의 {#define-the-search-query}

검색 쿼리를 정의하면 검색 필드 위의 그래프가 업데이트됩니다.

1. [Log Explorer 검색][4]과 동일한 논리를 사용하여 검색 쿼리를 구성하세요. Log Explorer에 표시될 수 있는 [Flex Tier 로그][10]는 모니터에서 지원되지 않습니다. Standard Tier 로그만 지원됩니다.
2. 로그 수, [패싯][5], 속성 또는 [측정값][6]을 기준으로 모니터링하도록 선택하세요.
    * {{< ui >}}Monitor over a log count{{< /ui >}}: 검색창을 사용하고(선택 사항) 속성이나 측정값은 **선택하지** 마세요. Datadog은 선택한 시간 범위 동안의 로그 수를 평가한 다음 임계값 조건과 비교합니다.
    * {{< ui >}}Monitor over a facet or an attribute{{< /ui >}}: 속성이 선택된 경우 모니터는 해당 속성의 {{< ui >}}Unique value count{{< /ui >}}을 기준으로 경보를 보냅니다. 예를 들어 `user.email`와 같은 속성이 있는 경우 고유 값 개수는 고유한 사용자 이메일의 수입니다. 모든 속성을 모니터에 사용할 수 있지만 패싯만 자동 완성에 표시됩니다.
    * {{< ui >}}Monitor over measure{{< /ui >}}: [측정값][6]을 선택한 경우 모니터는 로그 패싯의 수치를 기준으로 경보를 보내며(메트릭 모니터와 유사), 집계(`min`, `avg`, `sum`, `median`, `pc75`, `pc90`, `pc95`, `pc98`, `pc99` 또는 `max`)를 선택해야 합니다.
3. 여러 차원을 기준으로 로그 그룹화(선택 사항):

   Datadog은 쿼리와 일치하는 모든 로그를 태그, 속성 및 최대 4개의 패싯 값을 기준으로 그룹으로 집계합니다. 차원이 여러 개인 경우 먼저 첫 번째 차원을 기준으로 상위 값을 결정하고, 그 상위 값 내에서 두 번째 차원의 상위 값을 결정하는 방식으로 마지막 차원까지 순차적으로 결정합니다. 차원 제한은 전체 차원 수에 따라 달라집니다.
   * **1개 패싯**: 상위 1,000개 값
   * **2개 패싯**: 패싯당 상위 30개 값(최대 900개 그룹)
   * **3개 패싯**: 패싯당 상위 10개 값(최대 1,000개 그룹)
   * **4개 패싯**: 패싯당 상위 5개 값(최대 625개 그룹)

   로그 모니터에 여러 쿼리나 수식이 정의된 경우 각 차원에 대해 상위 또는 하위 값의 수를 선택할 수 있습니다.

   패싯 수와 관계없이 전체 제한은 상위 1000개 값입니다. 이 값을 1000보다 크게 늘리면 Datadog은 결과 조합 수가 1000개 미만이 되도록 다른 차원의 상위 값 개수를 조정합니다. 각 그룹화의 기본값은 상위 10개 값이며, 네 번째 그룹화만 기본값이 상위 5개 값입니다.

   예를 들어 검색 쿼리에 네 개의 그룹화가 있는 로그 모니터는 다음과 같이 구성할 수 있습니다.
   * **첫 번째 패싯**: 상위 10개 값
   * **두 번째 패싯**: 상위 10개 값
   * **세 번째 패싯**: 상위 5개 값
   * **네 번째 패싯**: 상위 2개 값

4. (선택 사항) {{< ui >}}Σ Modify Query{{< /ui >}} 메뉴를 사용하여 다음과 같이 쿼리를 구체화합니다.
   * **함수 및 수식**: 쿼리 결과를 변환하고 결합합니다. [함수][11] 및 [수식][12]을 참조하세요.
   * **고급 검색**: 엔터티 목록, 고객 등급 또는 상관관계가 있는 이벤트와 같은 선별된 데이터 세트로 경보 범위를 지정합니다. [하위 쿼리][13] 및 [Reference Tables][14]를 참조하세요.

   [Log Explorer][4]의 고급 검색에서 직접 모니터를 생성할 수도 있습니다.

5. (선택 사항) 경보 그룹화 전략을 구성합니다.
    * {{< ui >}}Simple-Alert{{< /ui >}}: 단순 경보는 모든 보고 소스에 걸쳐 집계됩니다. 집계된 값이 설정된 조건을 충족하면 경보 하나가 발생합니다. 이는 단일 호스트의 메트릭이나 여러 호스트에 걸친 메트릭의 합계를 모니터링하는 데 가장 적합합니다. 이 전략을 선택하면 알림 노이즈를 줄일 수 있습니다.
    * {{< ui >}}Multi Alert{{< /ui >}}: 다중 경보는 그룹 파라미터에 따라 각 소스별로 경보를 적용합니다. 설정된 조건을 충족하는 각 그룹에 대해 경보 이벤트가 생성됩니다. 예를 들어 `system.disk.in_use`을 `device` 기준으로 그룹화하면 공간이 부족한 각 장치에 대해 별도의 경보를 받을 수 있습니다.

### 경보 조건 설정 {#set-alert-conditions}

쿼리가 임계값과 비교하여 다음 조건 중 하나를 충족하면 경보가 발생합니다.
- `above`
- `above or equal to`
- `below`
- `below or equal to`
- `equal to`
- `not equal to`

선택적으로 {{< ui >}}Advanced Options{{< /ui >}}에 경보 복구 임계값과 경고 복구 임계값을 설정하여 복구 조건을 추가할 수 있습니다. API를 사용하는 경우 `options.thresholds`에서 `critical_recovery` 및 `warning_recovery`를 사용하세요. 자세한 내용은 [복구 임계값][15]을 참조하세요.

#### 데이터 없음 및 미만 경보 {#no-data-and-below-alerts}

기본적으로 로그 모니터는 NO DATA 상태로 전환되지 않습니다. 개수 쿼리는 누락된 데이터를 임계값에 대해 0으로 평가하며, 평균과 같은 다른 집계는 마지막으로 알려진 상태를 표시합니다. 쿼리와 일치하는 로그가 없거나 이전에 데이터를 보고하던 그룹이 보고를 중단할 때 NO DATA를 표시하려면 누락된 데이터 옵션을 {{< ui >}}Show NO DATA{{< /ui >}} 또는 {{< ui >}}Show NO DATA and notify{{< /ui >}}으로 설정하세요.

특정 쿼리와 일치하는 모든 그룹이 로그 전송을 중단했을 때 알림을 받으려면 조건을 `below 1`로 설정하세요. 이는 모든 집계 그룹에 걸쳐 주어진 시간 범위 내에 모니터 쿼리와 일치하는 로그가 없을 때 알림을 보냅니다.

모니터를 임의의 차원(태그 또는 패싯)으로 분할하고 `below` 조건을 사용하는 경우, 특정 그룹에 로그가 있고 그 수가 임계값 미만이거나 **모든** 그룹에 로그가 없을 **때만** 경보가 트리거됩니다.

**예시**:

* 이 모니터는 모든 서비스에 대한 로그가 없는 경우에만 트리거됩니다.
  {{< img src="monitors/monitor_types/log/log_monitor_below_by_service.png" alt="서비스별로 분할된 아래 모니터" style="width:60%;" >}}
* 이 모니터는 서비스 `backend`에 대한 로그가 없는 경우 트리거됩니다.
  {{< img src="monitors/monitor_types/log/log_monitor_below_condition.png" alt="백엔드 서비스에 대한 아래 모니터" style="width:60%;" >}}

#### 고급 경보 조건 {#advanced-alert-conditions}

고급 경보 옵션(평가 지연, 새 그룹 지연 등)에 대한 자세한 지침은 [모니터 구성][7] 페이지를 참조하세요.

### Notifications {#notifications}

{{< ui >}}Configure notifications and automations{{< /ui >}} 섹션에 대한 자세한 지침은 [Notifications][8] 페이지를 참조하세요.

#### 로그 샘플 및 위반 값 톱리스트 {#log-samples-and-breaching-values-toplist}

로그 모니터가 트리거되면 알림 메시지에 샘플이나 값을 추가할 수 있습니다. 메시지가 없는 로그는 샘플에 포함되지 않습니다. 로그 속성 내용을 모니터 메시지에 추가하려면 모니터 메시지 본문에서 로그 모니터 [템플릿 변수][9]를 직접 사용하세요.

| 모니터 설정                    | 알림 메시지에 추가 가능 |
|----------------------------------|--------------------------------------|
| 그룹화되지 않은 단순 경보 로그 수 | 최대 10개의 로그 샘플                |
| 그룹화된 단순 경보 로그 수   | 최대 10개의 패싯 또는 측정값    |
| 그룹화된 다중 경보 로그 수    | 최대 10개의 로그 샘플                |
| 그룹화되지 않은 단순 경보 측정값   | 최대 10개의 로그 샘플                |
| 그룹화된 단순 경보 측정값     | 최대 10개의 패싯 또는 측정값    |
| 그룹화된 다중 경보 로그 측정값  | 최대 10개의 패싯 또는 측정값.    |

이 값은 Slack, Jira, 웹후크, Microsoft Teams, Pagerduty 및 이메일로 전송되는 알림에 사용할 수 있습니다. **참고**: 복구 알림에는 샘플이 표시되지 않습니다.

로그 샘플을 비활성화하려면 {{< ui >}}Configure notification & automations{{< /ui >}} 섹션 하단의 확인란 선택을 해제합니다. 확인란 옆의 텍스트는 (위에서 언급한) 모니터의 그룹화 방식을 기준으로 합니다.

#### 예시 {#examples}

상위 10개 위반 값 표 포함:
{{< img src="monitors/monitor_types/log/top_10_breaching_values.png" alt="상위 10개 위반 값" style="width:60%;" >}}

경보 알림에 10개 로그 샘플 포함:
{{< img src="monitors/monitor_types/log/10_sample_logs.png" alt="상위 10개 위반 값" style="width:60%;" >}}

## Further Reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/logs/
[2]: /ko/logs/log_configuration/indexes/
[3]: https://app.datadoghq.com/monitors/create/log
[4]: /ko/logs/explorer/search/
[5]: /ko/logs/explorer/facets/
[6]: /ko/logs/explorer/facets/#measures
[7]: /ko/monitors/configuration/#advanced-alert-conditions
[8]: /ko/monitors/notify/
[9]: /ko/monitors/notify/variables/?tab=is_alert#matching-attributetag-variables
[10]: /ko/logs/log_configuration/flex_logs/
[11]: /ko/logs/explorer/analytics/#functions
[12]: /ko/logs/explorer/analytics/#formulas
[13]: /ko/logs/explorer/advanced_search/#filter-logs-with-subqueries
[14]: /ko/logs/explorer/advanced_search/#filter-logs-based-on-reference-tables
[15]: /ko/monitors/guide/recovery-thresholds/
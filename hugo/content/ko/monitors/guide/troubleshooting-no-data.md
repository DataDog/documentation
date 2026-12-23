---
description: 모니터 평가에서 데이터 없음(No Data) 문제를 진단하고 해결하는 방법을 알아보세요.
further_reading:
- link: /monitors/configuration/
  tag: 설명서
  text: 모니터링 구성
- link: /monitors/guide/adjusting-no-data-alerts-for-metric-monitors/
  tag: 설명서
  text: 메트릭 모니터의 데이터 없음 경보 조정
- link: /monitors/notify/
  tag: 설명서
  text: 모니터링 알림
title: 모니터의 데이터 없음 문제 해결
---
## 개요 {#overview}

모니터에 `No Data` 상태가 표시되거나 예상대로 평가되지 않는 경우, 확인해야 할 몇 가지 구성 설정과 데이터 특성이 있습니다. 이 가이드는 모니터 평가에서 `No Data` 문제를 진단하고 해결하는 데 도움을 주며, 특히 다음 내용을 다룹니다.
- [예상치 못하게 데이터 없음으로 표시되는 모니터의 원인 파악 및 문제 해결](#troubleshooting-unexpected-no-data-monitors).
- [데이터 없음 경보가 *발생하지 않는* 모니터 문제 해결](#troubleshooting-missing-no-data-alerts).

가장 일반적인 세 가지 문제를 확인하기 위해 [주요 구성 설정](#key-configuration-settings)부터 시작하세요.

## 주요 구성 설정 {#key-configuration-settings}

모니터에 `No Data` 상태가 표시되지만 데이터가 있을 것으로 예상되는 경우, 다음 세 가지 설정을 먼저 확인하세요.

평가 기간(경보 시간 범위)
: {{< ui >}}Evaluation Details{{< /ui >}}에서 찾을 수 있는 이 설정은 모니터가 쿼리를 평가하는 데 사용하는 기간을 정의합니다. 너무 짧은 기간은 충분한 데이터 포인트를 캡처하지 못할 수 있습니다.

평가 지연 / 새 그룹 지연
: {{< ui >}}Advanced Options{{< /ui >}}에서 찾을 수 있는 이 설정은 모니터가 데이터를 평가하기 전에 지연 시간을 추가합니다. 이는 클라우드 공급자 메트릭과 같이 지연되어 보고되는 메트릭에 매우 중요합니다.
  - **AWS 및 크롤러 기반 메트릭**: 최소 15분(900초) 지연을 권장합니다.
  - 희소 데이터 처리에 대한 자세한 내용은 [New Group Delay][1]를 참조하세요.

전체 평가 기간의 데이터 필요
: {{< ui >}}Advanced Options{{< /ui >}}에서 찾을 수 있는 이 설정은 모니터가 경보를 보내기 전에 전체 평가 기간의 데이터를 필요로 하는지 여부를 결정합니다.
  - {{< ui >}}Do not require{{< /ui >}}: 모니터가 부분 데이터를 기반으로 평가합니다(희소 메트릭에 권장됨).
  - {{< ui >}}Require{{< /ui >}}: 모니터가 전체 평가 기간의 데이터가 확보될 때까지 기다린 후 평가합니다.

{{< img src="/monitors/guide/troubleshooting_no_data/key_configuration_ui.png" alt="모니터 구성 UI의 주요 구성 설정" style="width:80%;" >}}

## 예상치 못한 데이터 없음 모니터 문제 해결 {#troubleshooting-unexpected-no-data-monitors}

다음 섹션을 사용하여 데이터가 있을 것으로 예상되는데 모니터에 `No Data` 상태가 표시되는 이유를 파악하세요.

{{% collapse-content title="메트릭 그래프에 데이터가 없는 경우" level="h3" %}}

#### 근본 원인 {#root-cause}
메트릭을 그래프로 표시하면 모니터에 `No Data` 상태가 표시됩니다. 데이터가 없기 때문에 데이터가 나타나지 않습니다.

#### 데이터 존재 여부 확인 {#verify-whether-data-exists}
1. 메트릭(AWS 메트릭 또는 사용자 지정 메트릭 등)을 식별합니다.
2. 노트북이나 대시보드에서 그래프로 표시합니다.
3. 그래프 범위를 모니터와 동일한 시간 범위로 설정합니다.
4. 데이터 포인트가 나타나는지 확인합니다.

#### (그룹을 찾을 수 없음)과 데이터 없음의 차이 이해{#understanding-no-groups-found-vs-no-data}
비슷해 보이지만 `(no groups found)`은 다중 경보 모니터(태그별로 그룹화됨)에만 해당합니다. 이는 모니터가 평가할 활성 엔터티가 없음을 나타내는 반면, `No Data`은 메트릭 자체가 비어 있음을 의미하며 모니터의 **If data is missing** 설정에 의해 제어됩니다.

`(no groups found)` 일반적으로 다음과 같은 경우에 발생합니다.

- 새 설정: 모니터가 생성된 이후 어떤 그룹에 대해서도 데이터를 수신하지 못했습니다.
- 기간 만료: 이전에 활성화되었던 그룹이 보고를 중단하여 모니터 메모리에서 삭제되었습니다. 보존 기간은 모니터 유형에 따라 다릅니다. 사용자 지정 보존을 지원하는 다중 경보 모니터의 경우 {{< ui >}}Remove the non-reporting group after{{< /ui >}} 옵션을 사용하여 변경할 수 있습니다. 자세한 내용은 [그룹 보존 시간][3]을 참조하세요.

{{% /collapse-content %}}

{{% collapse-content title="드물거나 지연되는 데이터" level="h3" %}}

#### 근본 원인 {#root-cause-1}
데이터는 존재하지만 일관되게 나타나지 않거나 늦게 도착합니다.

#### 데이터 빈도 확인 {#verify-data-frequency}
1. 평가 기간의 2-3배에 해당하는 시간 동안 메트릭을 그래프로 표시하세요.
   - 예: 5분 평가 기간의 경우, 지난 15분을 그래프로 표시하세요.
2. 메트릭이 드물게 보고되거나 지연됨을 나타내는 데이터 포인트 사이의 빈 구간 또는 불규칙한 보고 간격을 확인하세요.

#### 가능한 해결 방법 {#possible-solutions}
- [메트릭 모니터 고급 옵션][6]에서 {{< ui >}}Do not require a full window of data for evaluation{{< /ui >}} 설정을 활성화하세요.
- 더 많은 데이터 포인트를 캡처하려면 평가 기간을 늘리세요.
- 데이터 수집 지연을 고려하여 평가 지연을 추가하세요.
- `avg`, `min`, `max`과 같은 집계의 경우 더 긴 시간 범위를 고려하세요.

이러한 변경 사항을 적용하는 방법을 알아보려면 [메트릭 모니터의 데이터 없음 경보 조정][2]을 참조하세요.

{{% /collapse-content %}}

{{% collapse-content title="롤업이 포함된 쿼리의 데이터 없음" level="h3" %}}

#### 근본 원인 {#root-cause-2}
데이터가 존재함에도 불구하고 모니터에 `No Data` 상태가 표시됩니다. 쿼리에 [`rollup`][7] 함수가 포함된 경우, 이것이 `No Data`의 원인일 수 있습니다.

#### 이 현상이 발생하는 이유 {#why-this-happens}
롤업은 메트릭 데이터를 버킷으로 집계합니다. 모니터에 완전한 버킷이 최소 하나도 없으면 `No Data` 상태를 보고합니다. 또한 롤업 간격은 모니터 쿼리의 시작과 끝이 아니라 UNIX 시간에 맞춰 조정됩니다. 모니터는 소량의 데이터 샘플만 포함하는 불완전한 롤업 간격을 평가할 수 있으며, 그 결과 `No Data` 상태가 될 수 있습니다.

예를 들어, 모니터에 4분 롤업과 20분 평가 기간이 있는 경우 4분마다 하나의 데이터 포인트가 생성되어 평가 기간 내에 최대 5개의 데이터 포인트가 생성됩니다. {{< ui >}}Require Full Window{{< /ui >}} 옵션이 활성화된 경우, 기간이 완전히 채워지지 않아 평가 결과가 'No Data'가 될 수 있습니다.

#### 해결 방법 {#solution}
<div class="alert alert-tip">장기간에 걸쳐 하나의 집계 값을 모니터링하거나 희소 메트릭(일반적으로 24시간 이상)을 모니터링하는 경우가 아니라면, Datadog은 모니터 쿼리에서 롤업을 사용하지 않는 것을 권장합니다. 롤업에 대한 자세한 내용은 <a href="/dashboards/functions/rollup/#rollups-in-monitors">모니터의 롤업</a>에서 확인하세요.</div>

모니터 쿼리에서 롤업을 사용하는 경우 롤업 기간 이상의 평가 지연을 추가하세요. 이렇게 하면 모니터가 평가할 최소 하나의 데이터 버킷을 확보할 수 있습니다. 예를 들어, 1시간 롤업에는 3600초의 평가 지연이 필요합니다.

{{% /collapse-content %}}

{{% collapse-content title="태그의 N/A 값" level="h3" %}}

#### 근본 원인 {#root-cause-3}
모니터에는 `No Data` 상태가 표시되지만 대시보드에는 데이터가 존재합니다. 메트릭에 모니터가 그룹화하는 하나 이상의 태그가 누락되었습니다.

#### 이런 현상이 발생하는 이유 {#why-this-happens-1}
메트릭에 모니터 쿼리가 그룹화하는 하나 이상의 태그가 누락되면 Datadog은 해당 태그에 N/A를 할당합니다. 대시보드에서는 N/A 값이 자동으로 표시되지만, 모니터는 AND 논리를 사용하므로 지정된 모든 태그가 메트릭에 존재해야 합니다. 필수 태그가 N/A인 경우 모니터는 `No Data` 상태를 보고합니다. 예를 들어, `env:production`로 범위가 지정된 쿼리는 `env` 태그가 N/A인 메트릭과 일치하지 않습니다.

#### N/A 태그 값 식별 {#identify-na-tag-values}
N/A 태그 값이 모니터에서 데이터 없음 상태를 유발하는지 확인합니다.
1. 모니터 쿼리로 노트북 또는 대시보드를 만듭니다.
2. N/A 태그 값이 있는 그룹을 찾습니다.

#### 해결 방법 {#solution-1}
모니터 쿼리에 지정된 모든 태그가 메트릭 데이터에 있는지 확인합니다. 태그가 누락된 경우(N/A로 표시됨) 메트릭 제출을 업데이트하여 필요한 모든 태그를 포함하거나, 항상 사용 가능한 태그로만 그룹화하거나 범위를 지정하도록 모니터 쿼리를 조정합니다.

{{% /collapse-content %}}

{{% collapse-content title="불충분한 과거 데이터(이상 및 예측 모니터)" level="h3" %}}

#### 근본 원인 {#root-cause-4}
표준 모니터와 달리 이상 및 예측 모니터는 평가를 위해 과거 데이터에 의존합니다. 충분한 과거 데이터가 없으면 결과를 생성할 수 없으며 `No Data` 상태를 보고합니다.

#### 이런 현상이 발생하는 이유 {#why-this-happens-2}
- 이상 모니터는 기준선을 설정하기 위해 최소 3개 시즌(일간 또는 주간과 같은 반복 주기)의 과거 데이터가 필요합니다.
- 예측 모니터는 예측 기간의 길이에 따라 다양한 양의 과거 데이터가 필요합니다.

쿼리에 롤업이 포함된 경우 [롤업이 있는 쿼리에 데이터 없음 표시](#query-with-a-rollup-shows-no-data)를 참조하세요.

#### 해결 방법 {#solution-2}
메트릭에 데이터가 더 쌓일 때까지 기다립니다.

{{% /collapse-content %}}

{{% collapse-content title="NaN 값을 사용한 산술 연산" level="h3" %}}

#### 근본 원인 {#root-cause-5}
산술 식의 쿼리 중 하나라도 NaN을 반환하면 모니터가 `No Data` 상태를 보고합니다.

#### 이런 현상이 발생하는 이유 {#why-this-happens-3}
산술 식의 일부가 NaN(숫자가 아님, 0으로 나누려는 경우 등에 발생할 수 있음)이면 전체 식이 NaN이 되어 평가되지 않습니다. 예를 들면 다음과 같습니다.
- 식: `a + b`.
- `a` 값이 NaN이면 `a + b` 값도 NaN입니다.
- 모니터가 평가되지 않습니다.

<div class="alert alert-info">예외는 다음을 사용하는 쿼리로, <code>as_count()</code> 누락된 값에 대해 NaN 대신 0을 반환합니다. 자세한 내용은 <a href="/monitors/guide/as-count-in-monitor-evaluations/">as_count() 설명서</a>를 참조하세요.</div>

#### NaN 쿼리 식별 {#identify-the-nan-query}
산술 식의 각 부분을 별도로 그래프로 표시하여 어떤 쿼리가 NaN을 반환하는지 확인합니다.
1. 노트북 또는 대시보드를 만듭니다.
2. 산술 식의 각 부분을 별도로 그래프로 표시합니다.
3. 어떤 쿼리가 NaN을 반환하는지 식별합니다.
4. 최소 하나의 쿼리가 `No Data` 기준을 충족하면 모니터가 예상대로 작동한 것입니다.

{{% /collapse-content %}}

## 수신되지 않은 데이터 없음 경보 문제 해결 {#troubleshooting-missing-no-data-alerts}

`No Data` 경보가 예상되는데 수신되지 않는 경우 필수 설정이 되어 있는지 확인합니다.
1. {{< ui >}}If data is missing{{< /ui >}} 값을 {{< ui >}}Show NO DATA and notify{{< /ui >}}로 설정합니다.
    {{< img src="/monitors/guide/troubleshooting_no_data/enabling_no_data_notifications.png" alt="모니터 구성에서 데이터 없음 알림 활성화" style="width:90%;" >}}
2. {{< ui >}}Notification message{{< /ui >}}의 필수 조건:
   - 조건부 블록 없이 모든 상태 변경에 적용되거나,
   - 다음 `{{#is_no_data}}` 템플릿 변수를 포함합니다.
   ```
   {{#is_no_data}}
   데이터 없음: {{monitor.name}}의 보고가 중단되었습니다.
   데이터 파이프라인을 확인하여 메트릭이 예상대로 보고되고 있는지 확인하세요.
   {{/is_no_data}}
   ```

### Additional settings to check 
If your monitor still isn't alerting as expected, verify the following:
  - Set the `No Data` timeframe to at least 2x the evaluation window.
  - Remove conditional blocks that exclude `No Data` from the notification message, or add the `{{#is_no_data}}` 템플릿 변수.
  - 모니터 구성에서 {{< ui >}}No Data notification{{< /ui >}} 설정이 활성화되어 있는지 확인합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/monitors/configuration/#new-group-delay
[2]: /ko/monitors/guide/adjusting-no-data-alerts-for-metric-monitors/
[3]: /ko/monitors/configuration/?tab=thresholdalert#group-retention-time
[6]: /ko/monitors/types/metric/?tab=threshold#advanced-alert-conditions
[7]: /ko/dashboards/functions/rollup/
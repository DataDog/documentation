---
aliases:
- /ko/monitors/service_level_objectives/burn_rate/
- /ko/service_management/service_level_objectives/burn_rate/
description: 모니터를 사용한 SLO burn rate 경보 설정
further_reading:
- link: https://learn.datadoghq.com/courses/understanding-slos
  tag: 학습 센터
  text: Service Level Objectives(SLO) 이해하기
- link: https://www.datadoghq.com/blog/burn-rate-is-better-error-rate/
  tag: 블로그
  text: Burn rate는 더 나은 오류율입니다.
- link: https://www.datadoghq.com/blog/rum-synthetic-slos-slis/
  tag: 블로그
  text: RUM 및 합성 SLI를 사용한 더 나은 SLO 구축
title: 소진율 경보
---
{{< jqmath-vanilla >}}

## 개요 {#overview}

SLO burn rate 경보는 SLO 오류 예산 소진율이 지정된 임계값을 초과하고 특정 기간 동안 지속될 때 사용자에게 알립니다. 예를 들어, SLO의 30일 목표에 대해 지난 5분 동안 측정한 지난 1시간의 burn rate가 14.4 이상이면 경보를 설정할 수 있습니다. 또한 burn rate가 7.2 이상으로 관찰되는 경우처럼 경보를 설정할 임계값보다 약간 낮은 임계값에서 선택적으로 경고를 받도록 설정할 수 있습니다.

Burn rate 경보는 다음 SLO 유형에서 사용할 수 있습니다.

- [메트릭 기반 SLO][1], 
- [모니터 기반 SLO][2](메트릭, 통합, APM 메트릭, 이상, 예측 또는 이상치 모니터 등 메트릭 모니터 유형으로만 구성된 경우) 및
- [타임 슬라이스 SLO][7]

{{< img src="service_level_objectives/burn_rate/slo-burn-rate-alert-v2.png" alt="Burn rate 경보 구성">}}

## Burn rate 경보 작동 방식 {#how-burn-rate-alerts-work}

Burn rate는 [Google이 만든][3] 단위가 없는 값으로, SLO의 목표 기간 대비 오류 예산이 얼마나 빨리 소진되는지를 나타냅니다. 예를 들어 30일 목표의 경우, burn rate가 1이면 해당 비율이 일정하게 유지될 때 정확히 30일 후에 오류 예산이 완전히 소진됨을 의미합니다. Burn rate가 2이면 일정하게 유지될 경우 15일 후에 오류 예산이 소진되고, burn rate가 3이면 10일 후에 소진되는 식입니다.

이 관계는 다음 공식으로 나타낼 수 있습니다.

$${\text"SLO 목표 기간" \text" (7, 30 또는 90일)"} / \text"burn rate" = \text"오류 예산이 완전히 소진될 때까지의 시간"\$$

Burn rate 경보는 관찰된 burn rate를 측정할 때 최근 '오류율'을 계산에 사용합니다. 여기서 '오류율'은 *특정 기간* 동안의 전체 동작 대비 잘못된 동작의 비율을 의미합니다.

$$\text"오류율" = 1 - {\text"특정 기간 동안의 정상 동작" / \text"특정 기간 동안의 전체 동작"}$$

'동작'의 단위는 SLO 유형에 따라 다릅니다. 메트릭 기반 SLO는 (성공 또는 실패한 요청 수와 같은) 항목의 발생 횟수를 추적하는 반면, 모니터 기반 SLO는 (모니터의 가동 중지 시간 및 가동 시간과 같은) 시간의 양을 추적합니다.

SLO 목표(예: 99.9%)를 설정할 때 오류 예산은 허용되는 신뢰성 부족의 양입니다.

$$\text"error budget" = 100% - \text"SLO Target"$$

다시 말해, 오류 예산(분수 형태)은 유지해야 하는 이상적인 오류율입니다. 따라서 burn rate는 이상적인 오류율의 배수로 해석할 수도 있습니다. 예를 들어, 30일 동안 99.9% SLO의 경우 SLO의 burn rate가 10이라면 오류 예산이 3일 안에 완전히 소진될 속도이며 관찰된 오류율이 이상적인 오류율의 10배라는 의미입니다. 

$$(\text"burn rate") (\text"ideal error rate") = \text"observed error rate"$$
$$(10)(0.001) = 0.01$$

이상적으로는 (새로운 기능으로 애플리케이션을 발전시키는 데 투자함에 따라) SLO 목표 기간 동안 항상 burn rate를 1로 유지하도록 노력해야 합니다. 하지만 실제로는 문제나 사고가 발생하면 해결될 때까지 burn rate가 급격히 증가하면서 변동합니다. 따라서 burn rate에 대한 경보를 설정하면 SLO 목표를 달성하지 못할 수 있을 만큼 빠르게 오류 예산을 소모하는 문제가 발생했을 때 선제적으로 알림을 받을 수 있습니다.

Burn rate 경보를 구성할 때는 burn rate 임계값과 함께 관찰된 burn rate를 측정할 '긴 경보 윈도우' 및 '짧은 경보 윈도우'를 지정합니다. 긴 경보 윈도우는 시간 단위로 지정되며, 모니터가 중요한 문제에 해당하는 충분히 긴 기간 동안 burn rate를 측정하도록 보장합니다. 이는 사소한 문제로 인해 모니터가 불안정한 경보를 트리거하는 것을 방지합니다. 짧은 경보 윈도우는 분 단위로 지정됩니다. 이는 최근 burn rate가 여전히 임계값을 초과하는지 확인하여 실제 문제가 종료된 후 모니터가 빠르게 복구되도록 합니다. Google은 짧은 윈도우를 긴 윈도우의 1/12로 설정할 것을 권장합니다. 하지만 Datadog에서는 API나 Terraform을 통해 프로그래밍 방식으로 짧은 윈도우를 사용자 지정할 수 있습니다. Burn rate 경보가 평가되는 전체 공식은 다음과 같습니다.

$$(\text"long window error rate" / {1 - \text"SLO target"} ≥ \text"burn rate threshold") ∧ (\text"short window error rate" / {1 - \text"SLO target"} ≥ \text"burn rate threshold") = \text"ALERT"$$

## 최대 burn rate 값 {#maximum-burn-rate-values}

위에서 언급했듯이 이 공식을 사용하여 긴 경보 윈도우와 짧은 경보 윈도우 모두에서 관찰된 burn rate를 평가할 수 있습니다. 

$$\text"오류율" / {1 - \text"SLO 목표"}$$

관찰할 수 있는 최대 오류율은 1입니다(예: 주어진 기간 동안 전체 동작의 100%가 잘못된 동작인 경우). 이는 burn rate 경보에 사용할 수 있는 최대 burn rate 값이 있음을 의미합니다. 

$$\text"max burn rate" = 1 / {1 - \text"SLO target"}$$

SLO 목표가 낮을수록 가능한 최대 burn rate 값도 낮아집니다. 이 값보다 높은 burn rate 임계값을 설정하려고 하면 경보가 트리거될 수 없습니다. Burn rate 경보의 조건을 위 공식으로 결정된 최대값보다 높은 값으로 설정하면 SLO의 오류율이 100%를 초과할 때(불가능한 경우) 알림을 보내도록 burn rate 경보에 지시하는 것입니다. 따라서 유용하지 않은 경보가 실수로 생성되는 것을 방지하기 위해 Datadog은 최대값을 초과하는 burn rate 값을 설정한 burn rate 경보의 생성을 차단합니다.

## burn rate 값 선택 {#picking-burn-rate-values}

경보에 사용할 burn rate 값은 SLO에서 사용하는 목표와 시간 범위에 따라 다릅니다. Burn rate 경보를 구성할 때는 burn rate 임계값 자체와 긴 경보 윈도우를 설정하는 데 주력해야 합니다. Datadog은 Google의 제안대로 처음에는 짧은 경보 윈도우를 긴 경보 윈도우의 1/12로 유지하고, 경보를 사용한 후 필요에 따라 값을 조정할 것을 권장합니다. 가능한 최대 burn rate는 이전 섹션에서 설명한 관계에 따라 제한됩니다.

### 접근 방식 #1: 오류 예산 소진까지 걸리는 시간 {#approach-1-time-to-error-budget-depletion}

Burn rate 임계값을 정할 때는 앞서 설명한 관계를 떠올려 보세요.

$$\text"SLO 목표 기간(7일, 30일 또는 90일)" / \text"소진율" = \text"오류 예산이 완전히 소진될 때까지의 시간"$$
Burn rate에 대해 식을 풀고, 오류 예산이 완전히 소진되기까지 걸리는 시간 중 중요한 문제로 간주할 만한 값을 선택하세요. 

긴 경보 윈도우에는 높아진 burn rate가 사소한 일시적 문제가 아니라 실제 문제를 나타낸다고 판단하기 위해 지속되어야 하는 기간을 선택하세요. 선택한 burn rate가 높을수록 더 짧은 긴 경보 윈도우와 조합해야 합니다(심각도가 높은 문제를 더 빨리 포착할 수 있도록).

### 접근 방식 #2: 이론적 오류 예산 소진 {#approach-2-theoretical-error-budget-consumption}

또는 이론적 오류 예산 소진을 기준으로 소진율과 긴 시간 범위의 조합을 고려할 수 있습니다.

$$\text"소진율" = {\text"SLO 목표 기간(시간 단위) " * \text" 소진된 오류 예산의 비율"} / {\text"긴 시간 범위(시간 단위) " * 100%}$$

예를 들어, 7일 SLO에서 긴 시간 범위를 1시간으로 설정하고 이론적 오류 예산 소진율이 10%일 때 경보를 받으려면 다음 소진율을 선택해야 합니다.

$$\text"소진율" = {7 \text"일" * 24 \text"시간" * 10% \text"오류 예산 소진"} / {1 \text"시간" * 100%} = 16.8$$

**참고:** 메트릭 기반 SLO의 경우, 접근 방식 #2의 관계는 긴 시간 범위에 포함된 총 발생 횟수를 SLO 목표 기간 전체로 외삽합니다. 실제로는 메트릭 기반 SLO가 이동 시간 범위에서 추적하는 총 발생 횟수가 하루 동안 달라질 가능성이 높으므로, 관찰된 오류 예산 소진량은 이 관계와 정확히 일치하지 않을 수 있습니다. 소진율 경보는 상당한 양의 오류 예산이 소진되기 전에 이를 예측하기 위한 것입니다. 모니터 기반 SLO의 경우, 시간은 항상 일정한 속도로 흐르기 때문에 이론적 오류 예산 소진량과 실제 오류 예산 소진량이 동일합니다. 예를 들어, 1시간의 시간 범위에는 항상 60분의 모니터 데이터가 포함됩니다.

## 모니터 생성 {#monitor-creation}

1. [SLO 상태 페이지][4]로 이동합니다.
2. 새 SLO를 생성하거나 기존 SLO를 편집한 다음, {{< ui >}}Save and Set Alert{{< /ui >}} 버튼을 클릭합니다. 기존 SLO의 경우, SLO 세부 정보 사이드 패널에서 {{< ui >}}Set up Alerts{{< /ui >}} 버튼을 클릭하여 경보 설정으로 바로 이동할 수도 있습니다.
3. {{< ui >}}Step 1: Setting alerting conditions{{< /ui >}}에서 {{< ui >}}Burn Rate{{< /ui >}} 탭을 선택합니다.
4. 특정 긴 시간 범위에서 특정 소진율이 측정될 때 경보가 발생하도록 설정합니다.
   * 소진율 값은 다음 범위에 있어야 합니다.
     $$0 < \text"burn rate" ≤ 1 / {1 - \text"SLO target"}$$
   * Datadog은 긴 시간 범위에 대해 최대 48시간의 값을 지원합니다. 긴 시간 범위는 `1 hour <= long window <= 48 hours` 범위 내에 있어야 합니다.
   * 그러면 UI에서 짧은 시간 범위가 `short window = 1/12 * long window` 값으로 자동 계산됩니다.
   * [API 또는 Terraform](#api-and-terraform)을 사용하여 다른 짧은 시간 범위 값을 지정할 수 있지만, 항상 긴 시간 범위보다 작아야 합니다.
5. [알림 정보][4]를 {{< ui >}}Configure notifications and automations{{< /ui >}} 섹션에 추가합니다.
6. SLO 구성 페이지에서 {{< ui >}}Save and Exit{{< /ui >}} 버튼을 클릭합니다.

### 그룹이 포함된 SLO에 대한 Alerting {#alerting-for-slos-with-groups}

그룹이 포함된 메트릭 기반 및 타임 슬라이스 SLO의 경우, SLO 그룹 또는 전체 SLO를 기준으로 소진율 경보를 설정할 수 있습니다. 그룹을 기준으로 경보를 설정하는 경우, [경보 집계][8]를 구성하여 단일 경보 또는 다중 경보를 사용하도록 할 수 있습니다. 모니터 기반 SLO의 경우, 전체 SLO를 기준으로만 소진율 경보를 설정할 수 있습니다.

### 예시 {#examples}

다음은 7일, 30일, 90일 목표에 대한 Datadog 권장 값 표입니다. 

- 이 예제는 99.9% 목표를 가정하지만, 96%만큼 낮은 목표에도 적합합니다(96%의 최대 소진율은 25입니다). 그러나 더 낮은 목표를 사용하는 경우 [최대 소진율 값](#maximum-burn-rate-values) 섹션에 설명된 대로 더 낮은 임계값이 필요할 수 있습니다. Datadog은 이론적 오류 예산 소진량에 더 작은 값을 사용하거나 긴 시간 범위에 더 큰 값을 적용하는 [접근 방식 #2](#approach-2-theoretical-error-budget-consumption)를 권장합니다.
- 메트릭 기반 SLO의 경우, 이론적 오류 예산 소진량은 긴 경보 시간 범위에서 관찰된 총 발생 횟수를 SLO 목표 기간 전체로 외삽하여 계산됩니다. 

7일 목표:

| 소진율 | 긴 시간 범위 | 짧은 시간 범위 | 이론적 오류 예산 소진량 |
|---|---|---|---|
| 16.8  | 1시간  | 5분  | 10%  |
| 5.6  | 6시간  | 30분  | 20%  |
| 2.8  | 24시간  | 120분  | 40%  |

30일 목표:

| 소진율 | 긴 시간 범위 | 짧은 시간 범위 | 이론적 오류 예산 소진량 |
|---|---|---|---|
| 14.4  | 1시간  | 5분  | 2%  |
| 6  | 6시간  | 30분  | 5%  |
| 3  | 24시간  | 120분  | 10%  |

90일 목표:

| 소진율 | 긴 시간 범위 | 짧은 시간 범위 | 이론적 오류 예산 소진량 |
|---|---|---|---|
| 21.6  | 1시간  | 5분  | 1%  |
| 10.8  | 6시간  | 30분  | 3%  |
| 4.5  | 24시간  | 120분  | 5%  |

**권장 사항:** 소진율 경보가 계속 너무 불안정하다면 짧은 시간 범위를 약간 더 크게 설정해야 한다는 의미입니다. 단, 짧은 시간 범위를 크게 설정할수록 문제가 종료된 후 모니터가 복구되는 속도가 느려진다는 점에 유의하세요.

### API 및 Terraform {#api-and-terraform}

[create-monitor API 엔드포인트][5]를 사용하여 SLO 소진율 경보를 생성할 수 있습니다. 다음은 지난 1시간과 지난 5분 동안 소진율 14.4가 측정되면 경보를 발생시키는 소진율 경보 쿼리의 예시입니다. *slo_id*를 소진율 경보를 구성하려는 SLO의 영숫자 ID로 바꾸고, *time_window*를 SLO 구성에 사용된 목표에 따라 7d, 30d 또는 90d 중 하나로 바꾸세요.

```
burn_rate("slo_id").over("time_window").long_window("1h").short_window("5m") > 14.4
```

또한, [Terraform의 datadog_monitor 리소스][6]를 사용하여 SLO 소진율 경보를 생성할 수도 있습니다. 다음은 위와 동일한 쿼리 예시를 사용하여 메트릭 기반 SLO에 대한 소진율 경보를 구성하기 위한 .tf 예시입니다.

**참고:** SLO 소진율 경보는 Terraform 공급자 v2.7.0 이하 버전 및 v2.13.0 이상 버전에서만 지원됩니다. v2.7.0과 v2.13.0 사이의 버전은 지원되지 않습니다.

```
resource "datadog_monitor" "metric-based-slo" {
    name = "SLO Burn Rate Alert Example"
    type  = "slo alert"
    
    query = <<EOT
    burn_rate("slo_id").over("time_window").long_window("1h").short_window("5m") > 14.4
    EOT

    message = "Example monitor message"
    monitor_thresholds {
      critical = 14.4
    }
    tags = ["foo:bar", "baz"]
}
```


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/service_level_objectives/metric/
[2]: /ko/service_level_objectives/monitor/
[3]: https://sre.google/workbook/alerting-on-slos/
[4]: https://app.datadoghq.com/slo
[5]: /ko/api/v1/monitors/#create-a-monitor
[6]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/monitor
[7]: /ko/service_level_objectives/time_slice
[8]: /ko/monitors/configuration/#set-alert-aggregation
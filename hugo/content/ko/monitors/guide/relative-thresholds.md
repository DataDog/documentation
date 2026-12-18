---
description: 상대 임계값(미리 보기)을 구성하여 백분위수 쿼리, 복구 임계값 및 제한 사항을 포함한 과거 기준선과 메트릭 값을 비교합니다.
title: 상대 임계값
---
## 개요 {#overview}

{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
상대 임계값은 미리 보기 상태이며 메트릭 모니터에 사용할 수 있습니다.
{{< /callout >}}

상대 임계값을 사용하면 고정된 임계값을 선택하지 않고도 메트릭이 과거 동작에서 벗어날 때 경보를 보낼 수 있습니다.

100 ms와 같은 특정 값을 초과할 때 경보를 보내는 대신 과거 기준선의 배수를 초과할 때 경보를 보냅니다. 예를 들어, 메트릭이 지난주 평균의 `1.5x`을 초과할 때 경보를 보냅니다.

상대 임계값은 서비스, 호스트 또는 기타 그룹 간에 정상 값이 다르거나 시간이 지남에 따라 점진적으로 변경되는 메트릭에 유용합니다. 이는 알려진 정도의 변화를 감지하려는 경우 정적 임계값 및 이상 탐지에 대한 대안을 제공합니다.

## 상대 임계값 작동 방식 {#how-relative-thresholds-work}

상대 임계값은 다음 두 값을 비교합니다.

- **현재 값**: 지난 5분 동안의 평균과 같이 모니터의 평가 기간 동안 계산된 메트릭 값입니다.
- **과거 임계값**: 과거 메트릭 데이터에서 계산되고 계수가 곱해진 임계값입니다.

예를 들어, 다음과 같은 경우에 경고하도록 모니터를 구성합니다.

`Average over the last 5 minutes > 1.5x the average over the last week`

서비스의 과거 평균 요청 대기 시간이 200 ms인 경우 경보 임계값은 300 ms입니다. 과거 평균이 나중에 250 ms로 증가하면 경보 임계값은 375 ms가 됩니다.

정적 임계값과 달리 임계값이 메트릭의 과거 동작에 적응합니다.

### 과거 기준선 {#historical-baseline}

과거 임계값은 더 긴 시간 창에 대한 집계를 사용하여 계산됩니다. 집계 및 시간 창은 기준선이 과거 동작에 어떻게 반응하는지를 결정합니다.

상대 임계값은 1주에서 6개월까지의 과거 창을 지원합니다.

과거 임계값은 매일 UTC 자정에 다시 계산됩니다. 계산된 임계값은 업데이트 사이에 일정하게 유지되며, 모니터는 구성된 평가 빈도에 따라 현재 메트릭 값을 계속 평가합니다.

일일 재계산은 모든 단기 변동에 즉각적으로 반응하지 않으면서 장기적인 변화에 적응하는 안정적인 기준선을 제공합니다.

### 그룹화된 모니터 {#grouped-monitors}

`service`, `host` 또는 `region`와 같은 차원별로 그룹화된 모니터의 경우, Datadog은 각 그룹에 대해 별도의 과거 임계값을 계산합니다.

예를 들어, `service`별로 그룹화된 모니터는 다음과 같은 값을 가질 수 있습니다.

| 서비스 | 과거 평균 | 승수 | 경보 임계값 |
|---|---:|---:|---:|
| 서비스 A | 100 ms | `1.5x` | 150 ms |
| 서비스 B | 400 ms | `1.5x` | 600 ms |
| 서비스 C | 800 ms | `1.5x` | 1,200 ms |

각 서비스는 자체 임계값에 따라 독립적으로 평가됩니다.

그룹별 임계값을 사용하면 별도의 정적 임계값 없이도 단일 모니터로 서로 다른 정상 작동 특성을 가진 서비스를 커버할 수 있습니다.

## 상대 임계값 구성 {#configure-a-relative-threshold}

상대 임계값을 구성하려면 다음 단계를 따릅니다.

1. [메트릭 모니터][1]를 생성하거나 편집합니다.
2. 메트릭과 평가 기간을 정의합니다.
3. 경보 조건에서 상대 임계값을 선택합니다.
4. 임계값 집계 및 룩백 기간을 선택합니다.
5. 승수를 설정합니다. 증가를 감지하려면 1보다 큰 승수를 사용하고, 감소를 감지하려면 1보다 작은 승수를 사용합니다.
6. 선택적으로 복구 임계값을 구성합니다.
7. 저장하기 전에 미리보기 그래프에서 계산된 임계값을 확인합니다.

### 쿼리 구문 {#query-syntax}

상대 임계값은 수식 및 함수 쿼리를 사용하는 메트릭 모니터에서 지원됩니다.

모니터 쿼리는 계산된 임계값의 플레이스홀더로 `threshold`을 사용합니다.

```text
formula("query1").rollup("avg").last("5m") > threshold
```

과거 임계값은 `options.thresholds.critical_query`에 정의됩니다.

```text
formula("query1").rollup("avg").last("1w").multiplier(1.5)
```

과거 쿼리는 다음과 같은 구조를 가집니다.

```text
formula("<EXPRESSION>").rollup("<AGGREGATION>").last("<WINDOW>").multiplier(<FACTOR>)
```

- `formula`: 메트릭 쿼리 변수를 참조하는 수식입니다. 수식에는 산술 표현식이 포함될 수 있습니다.
- `rollup`: `avg` 또는 `percentile`와 같이 과거 값을 계산하는 데 사용되는 집계입니다. 모니터 쿼리와 과거 쿼리는 서로 다른 집계를 사용할 수 있습니다.
- `last`: `1w` 또는 `1mo`과 같은 과거 조회 기간입니다.
- `multiplier`: 집계된 과거 값에 적용되는 숫자 승수입니다. 경보 임계값 쿼리에 필요합니다.

승수는 개별 데이터 포인트가 아닌 과거 집계 결과에 적용됩니다. `1.5x` 임계값에는 쿼리에서 `.multiplier(1.5)`을 사용합니다.

경보 승수는 0보다 커야 하며, `1x`과 같아서는 안 되고, 소수점 이하 두 자리까지만 허용됩니다.

`options.thresholds.critical_query`과 동일한 구문을 사용하여 `options.thresholds.critical_recovery_query`에 선택적 복구 쿼리를 정의합니다. 복구 승수는 선택 사항입니다. 설정된 경우, `1x`와 경보 승수 사이의 값이어야 하며 양쪽 경계값은 포함하지 않습니다.

### API 예시 {#api-examples}

#### 증가 시 경보 {#alert-on-an-increase}

다음 예시는 작업별로 그룹화된 5분간의 평균 작업 소요 시간이 해당 작업의 과거 주간 평균의 `1.5x`배를 초과할 때 경보를 보냅니다.

```json
{
  "name": "Job duration above historical baseline",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"avg\").last(\"5m\") > threshold",
  "message": "Job duration is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(1.5)",
      "critical_recovery_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(1.2)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "avg:example.job.duration{env:prod} by {job}"
      }
    ]
  }
}
```

`example.job.duration`을 메트릭으로 바꿉니다.

이 예시에서는 다음과 같습니다.

- 현재 평균 기간이 `1.5x` 과거 주간 평균을 초과하면 모니터가 `ALERT` 상태가 됩니다.
- 현재 평균이 `1.2x` 과거 주간 평균 이하로 떨어지면 모니터가 복구됩니다.
- 각 작업마다 고유한 계산 임계값이 있습니다.

#### 감소 시 경보 {#alert-on-a-drop}

다음 예시는 서비스별로 그룹화된 15분간의 평균 서비스 처리량이 해당 서비스의 과거 주간 평균의 `0.5x`배보다 낮아질 때 경보를 보냅니다. 감소 경보를 위해 모니터 쿼리에 `< threshold`을 사용합니다.

```json
{
  "name": "Service throughput below historical baseline",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"avg\").last(\"15m\") < threshold",
  "message": "Service throughput is below its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(0.5)",
      "critical_recovery_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(0.9)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "avg:example.service.throughput{env:prod} by {service}"
      }
    ]
  }
}
```

`example.service.throughput`을 메트릭으로 바꿉니다.

이 예시에서는 다음과 같습니다.

- 15분간의 평균 처리량이 `0.5x` 과거 주간 평균보다 낮아지면 모니터가 `ALERT` 상태가 됩니다.
- 현재 평균이 `0.9x` 과거 주간 평균 이상으로 상승하면 모니터가 복구됩니다.
- 각 서비스마다 고유한 계산 임계값이 있습니다.

추가 구성 옵션은 [Monitors API][2]를 참조하세요.

### 백분위수 쿼리 {#percentile-queries}

상대 임계값은 백분위수가 활성화된 [분포 메트릭][6]에 대한 백분위수 집계를 지원합니다. 모니터의 평가 기간에 사용할 집계와 과거 기간에 사용할 집계를 각각 독립적으로 선택합니다.

`p95:example.request.duration{env:prod} by {service}`과 같은 메트릭 변수의 경우:

- 메트릭 변수의 `p95:` 접두사는 백분위수 순위를 설정하며, 이 경우 95백분위수입니다.
- `.rollup("percentile")` `.last(...)`에서 지정한 기간의 분포 데이터 전체에 대해 해당 백분위수를 계산합니다.
- `.rollup("avg")` 해당 기간의 쿼리 시계열 값의 평균을 계산합니다. `p95:` 변수를 사용하면 시계열의 p95 값들의 평균이 됩니다.

**참고:** p95 값의 평균과 전체 기간의 분포 데이터에서 계산된 p95는 다를 수 있습니다. `.rollup("avg")`을 `p95:` 변수와 함께 사용해도 변수가 `avg:`로 변경되지는 않습니다.

다음 예시에서는 두 기간 모두에 동일한 `p95:` 변수를 사용합니다. 각 서비스에는 고유한 임계값이 있으며 `1.5x` 승수는 과거 집계 후에 적용됩니다.

| 비교 | 5분 동안의 현재 값 | 1주 동안의 과거 임계값 |
|---|---|---|
| 백분위수 대 백분위수 | 분포 데이터의 p95 | `1.5x` 분포 데이터의 p95 |
| 백분위수 대 평균 | 분포 데이터의 p95 | `1.5x` p95 시계열 값들의 평균 |
| 평균 대 백분위수 | p95 시계열 값들의 평균 | `1.5x` 분포 데이터의 p95 |

`example.request.duration`을 백분위수가 활성화된 분포 메트릭으로 바꾸세요.

{{< tabs >}}
{{% tab "백분위수 대 백분위수" %}}

5분 동안의 p95 요청 지속 시간이 `1.5x` 과거 주간 p95를 초과하면 경고합니다.

```json
{
  "name": "Request duration p95 above historical p95",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"percentile\").last(\"5m\") > threshold",
  "message": "Request duration p95 is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"percentile\").last(\"1w\").multiplier(1.5)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "p95:example.request.duration{env:prod} by {service}"
      }
    ]
  }
}
```

{{% /tab %}}
{{% tab "백분위수 대 평균" %}}

5분 동안의 p95 요청 지속 시간이 `1.5x` 지난 주의 p95 시계열 값들의 평균을 초과하면 경고합니다.

```json
{
  "name": "Request duration p95 above historical average of p95",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"percentile\").last(\"5m\") > threshold",
  "message": "Request duration p95 is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(1.5)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "p95:example.request.duration{env:prod} by {service}"
      }
    ]
  }
}
```

{{% /tab %}}
{{% tab "평균 대 백분위수" %}}

5분 동안의 p95 요청 지속 시간 시계열 값들의 평균이 `1.5x` 과거 주간 p95를 초과하면 경고합니다.

```json
{
  "name": "Average request duration p95 above historical p95",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"avg\").last(\"5m\") > threshold",
  "message": "Average request duration p95 is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"percentile\").last(\"1w\").multiplier(1.5)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "p95:example.request.duration{env:prod} by {service}"
      }
    ]
  }
}
```

{{% /tab %}}
{{< /tabs >}}

## 제한 사항 {#limitations}

상대 임계값에는 다음과 같은 제한 사항이 있습니다.

| 제한 사항 | 설명 |
|---|---|
| 모니터 유형 | 수식 및 함수 쿼리를 사용하는 메트릭 모니터에 대해 지원됩니다. |
| 과거 윈도우 | 1주에서 6개월 사이여야 하며 모니터의 평가 윈도우만큼 길거나 그보다 길어야 합니다. |
| 임계값 유형 | 심각 임계값 쿼리와 심각 복구 임계값 쿼리를 지원합니다. 이 미리 보기에서는 상대 경고 임계값이 지원되지 않습니다. |
| 정적 임계값 | 상대 임계값과 정적 임계값은 동일한 모니터에서 결합할 수 없습니다. |
| 쿼리 결과 | 임계값 쿼리는 현재 평가된 값과 비교할 수 있는 각 일치 그룹에 대해 숫자 임계값을 생성해야 합니다. |
| 과거 데이터 | 그룹에 대한 임계값을 계산하려면 충분한 과거 데이터를 사용할 수 있어야 합니다. |
| 업데이트 빈도 | 과거 임계값은 모든 모니터 평가 시가 아니라 매일 다시 계산됩니다. |

모니터 쿼리와 과거 쿼리는 비교할 수 있는 호환 가능한 결과를 생성해야 합니다. Datadog이 그룹에 대한 과거 임계값을 계산할 수 없는 경우, 모니터는 해당 그룹에 대한 비교를 수행할 수 없습니다. 예를 들어, 그룹에 일치하는 과거 데이터가 없을 수 있습니다.

과거 데이터가 없을 경우, 모니터의 [데이터 없음 설정][3]에 따라 평가 가능한 결과가 없는 상황을 처리하는 방식이 결정됩니다.

## 상대 임계값 사용 사례 {#use-cases-for-relative-thresholds}

상대 임계값을 사용하여 설정된 기준선에서 의미 있는 변화를 감지하세요. 예상되는 변화는 비율로 표현할 수 있어야 합니다.

{{% collapse-content title="성능 회귀 감지" level="h3" expanded=false %}}

요청 지연 시간, 처리 기간 또는 대기열 처리 시간과 같은 메트릭을 모니터링하세요.

예를 들어, 작업의 실행 시간이 `1.5x` 과거 평균을 초과하면 경고합니다. 단일 그룹화된 모니터는 실행 시간이 다른 작업 전반의 회귀를 감지합니다.

{{% /collapse-content %}}

{{% collapse-content title="기준선이 다른 리소스 모니터링" level="h3" expanded=false %}}

각 리소스에 대해 개별 임계값을 선택하지 않고 여러 서비스 또는 호스트를 모니터링하세요.

예를 들어, 한 서비스는 일반적으로 CPU를 10% 소비하고 다른 서비스는 60%를 소비할 수 있습니다. 상대 임계값은 단일 그룹화된 모니터를 사용하여 각 서비스의 정상적인 동작에서 발생하는 증가를 식별할 수 있습니다.

{{% /collapse-content %}}

{{% collapse-content title="시간이 지남에 따라 증가하는 워크로드 모니터링" level="h3" expanded=false %}}

비즈니스나 서비스가 발전함에 따라 예상 값이 점진적으로 증가하거나 감소하는 메트릭을 모니터링하세요.

예를 들어, 정기적으로 예약된 데이터 처리 작업의 처리 시간이 `1.5x` 과거 평균을 초과하면 경고합니다.

임계값이 시간이 지남에 따라 조정되므로 정상적인 운영 조건이 변경될 때마다 정적 임계값을 반복적으로 조정할 필요가 없습니다.

{{% /collapse-content %}}

## 상대 임계값에 대한 대안 {#alternatives-to-relative-thresholds}

상대 임계값은 현재 값을 하루에 한 번 업데이트되는 집계된 과거 기준선과 비교합니다. 이 접근 방식은 메트릭에 고정된 실패 지점, 0에 가까운 기준선, 뚜렷한 반복 패턴, 제한된 과거 데이터 또는 하루에 한 번보다 더 자주 변경되는 예상 범위가 있는 경우 제대로 작동하지 않습니다. 다음 섹션에서는 각 사례를 설명하고 대안을 권장합니다.

{{% collapse-content title="알려진 절대 제한값이 있는 메트릭" level="h3" expanded=false %}}

메트릭에 명확한 실패 경계가 있는 경우 정적 임계값을 사용하세요.

예를 들어, 디스크 사용량이 90%를 초과할 때 경보를 발생시키는 것이 디스크 사용량이 `1.5x` 과거 평균을 초과할 때 경보를 발생시키는 것보다 일반적으로 더 적절합니다.

상대 임계값은 지속적인 성능 저하와 함께 상승할 수 있으며, 잠재적으로 비정상적인 값이 기준선의 일부가 되도록 허용할 수 있습니다.

{{% /collapse-content %}}

{{% collapse-content title="0에 가까운 기준선" level="h3" expanded=false %}}

과거 값이 0이거나 작은 경우 상대 비교는 오해의 소지가 있을 수 있습니다.

예를 들어, 시간당 오류가 1건에서 3건으로 증가하는 것은 200% 증가이지만, 의미 있는 인시던트를 나타내지 않을 수 있습니다.

발생량이 적은 메트릭의 작은 변화가 경보를 트리거하지 않아야 할 때는 절대 임계값 사용을 고려하세요.

{{% /collapse-content %}}

{{% collapse-content title="일간 또는 주간 계절성이 있는 메트릭" level="h3" expanded=false %}}

상대 임계값은 특정 시간대나 요일에 대한 예상 동작을 모델링하는 대신 더 긴 기간에 걸쳐 과거 데이터를 집계합니다.

예를 들어, 요청량은 업무 시간보다 야간에 지속적으로 적을 수 있습니다. 야간 트래픽을 일주일 전체 평균과 비교하면 원치 않는 경보가 발생할 수 있습니다.

반복적인 패턴이 강한 메트릭의 경우 [이상 탐지 모니터][4] 또는 [변경 경보][5]를 고려하십시오.

{{% /collapse-content %}}

{{% collapse-content title="수명이 짧은 그룹 또는 희소 데이터" level="h3" expanded=false %}}

상대 임계값은 의미 있는 기준선을 계산하기 위해 충분한 과거 데이터가 필요합니다.

새로운 서비스, 임시 리소스 또는 드물게 보고되는 메트릭은 충분한 과거 관측치가 없을 수 있습니다. 이는 평가를 방해하거나 정상적인 동작을 정확하게 나타내지 않는 기준선을 생성할 수 있습니다.

이러한 경우에는 정적 임계값이나 데이터의 예상 빈도에 맞춰 설계된 모니터를 고려하세요.

{{% /collapse-content %}}

{{% collapse-content title="지속적으로 변화하는 예상 범위" level="h3" expanded=false %}}

과거 임계값은 매일 업데이트되며 장기적인 동작과의 편차를 탐지하기 위한 것입니다.

예상 범위가 변화하는 조건에 지속적으로 적응해야 하는 경우, 이상 탐지와 같은 다른 탐지 방법을 고려하세요.

{{% /collapse-content %}}

[1]: /ko/monitors/types/metric/
[2]: /ko/api/latest/monitors/#create-a-monitor
[3]: /ko/monitors/configuration/?tab=thresholdalert#no-data
[4]: /ko/monitors/types/anomaly/
[5]: /ko/monitors/types/change-alert/
[6]: /ko/metrics/distributions/#enabling-advanced-query-functionality
---
aliases:
- /ko/metrics/otlp
description: OTLP 메트릭 유형(합계, 게이지, 히스토그램, 요약)이 Datadog 메트릭 유형에 어떻게 매핑되는지 이해하세요.
further_reading:
- link: metrics/distributions
  tag: 설명서
  text: 분포에 대해 자세히 알아보기
- link: opentelemetry/
  tag: 설명서
  text: OpenTelemetry에 대해 자세히 알아보기
- link: /opentelemetry/guide/otlp_delta_temporality/
  tag: 가이드
  text: OpenTelemetry로 델타 시간성 메트릭 생성
title: OTLP Metrics Types
---
## 개요 {#overview}

Datadog Agent와 OpenTelemetry Collector는 OpenTelemetry로 계측된 애플리케이션에서 생성할 수 있는 OpenTelemetry 형식(OTLP)의 메트릭을 수집할 수 있습니다.

Datadog Agent와 OpenTelemetry Collector는 다음 OTLP 메트릭 유형을 지원합니다.
- 합계
- 게이지
- 히스토그램
- 요약

이러한 OTLP 메트릭 유형은 다음과 같이 Datadog 메트릭 유형에 매핑됩니다.

- COUNT
- GAUGE
- DISTRIBUTION
- HISTOGRAM (Explicit, Exponential)

단일 OTLP 메트릭은 의미를 나타내는 접미사가 포함된 여러 Datadog 메트릭에 매핑될 수 있습니다.

**참고**: OpenTelemetry는 측정값을 OTLP 메트릭(합계, 게이지, 히스토그램)으로 내보낼 수 있는 메트릭 API 계측기(`Gauge`, `Counter`, `UpDownCounter`, `Histogram` 등)를 제공합니다. OTLP 메트릭은 다른 소스에서도 생성될 수 있습니다. 애플리케이션과 라이브러리는 생성하는 OTLP 메트릭을 사용자 지정할 수 있습니다. OpenTelemetry SDK 또는 OTLP 생성 애플리케이션의 설명서를 읽고 생성되는 OTLP 메트릭과 이를 사용자 지정하는 방법을 이해하세요.

**참고**: OpenTelemetry 프로토콜은 [누적 및 델타 시간성][2]이라는 두 가지 메트릭 시간 표현 방식을 지원하며, 이는 아래 설명된 메트릭에 영향을 미칩니다. CUMULATIVE로 설정하면 애플리케이션(또는 수집기) 시작 중에 일부 데이터 포인트가 삭제될 수 있으므로 OpenTelemetry 구현의 시간성 기본 설정을 **DELTA**로 설정하세요. 자세한 내용은 [OpenTelemetry로 델타 시간성 메트릭 생성][3]을 참조하세요.

## 메트릭 유형 {#metric-types}

### 매핑 {#mapping}


{{< tabs >}}
{{% tab "합계" %}}

OTLP 합계는 시간 창에 걸쳐 보고된 측정값의 합계를 나타냅니다. 예를 들어, 합계를 사용하여 데이터베이스에 대한 총 연결 횟수 또는 엔드포인트에 대한 총 요청 개수를 추적할 수 있습니다. 합계에는 매핑에 영향을 주는 두 가지 특성이 있습니다:

- *집계 시간성*(누적 또는 델타일 수 있음). 델타 메트릭은 시간 창이 겹치지 않는 반면, 누적 메트릭은 고정된 시작 시점부터의 시간 창을 나타냅니다.
- *단조성*. 단조 합계는 절대 감소하지 않으며 기본 카운트에 추가하는 것만 지원합니다.

기본 매핑은 다음과 같습니다:
1. 누적 단조 합계의 경우, 연속된 데이터 포인트 간의 델타가 계산되어 Datadog에 카운트로 보고됩니다. 첫 번째 데이터 포인트는 저장되지만 보고에서는 제외됩니다. OTLP 페이로드의 값을 복구하려면 [`cumsum` 산술 함수][1]를 사용하세요.
2. 누적 비단조 합계는 Datadog 게이지로 내보내집니다.
3. 델타 합계는 Datadog 카운트로 내보내집니다.

   이러한 카운트를 이에 상응하는 Datadog 레이트 메트릭과 결합하는 경우, [OpenTelemetry 카운트의 정확한 초당 수치 확인하기][2]를 참조하세요.

[1]: /ko/dashboards/functions/arithmetic/#cumulative-sum
[2]: /ko/metrics/open_telemetry/query_metrics/#get-accurate-per-second-views-of-opentelemetry-counts
{{% /tab %}}
{{% tab "Gauge" %}}

OTLP 게이지는 특정 시점의 샘플링된 값을 나타냅니다. 주어진 시간 창의 마지막 값만 OTLP 메트릭에 포함됩니다.

OTLP 게이지는 집계 의미 체계를 제공하지 않으므로 Datadog 게이지에 매핑됩니다. 정수 및 부동 소수점 게이지 데이터 포인트 모두 Datadog 형식의 부동 소수점 숫자로 매핑됩니다. 

{{% /tab %}}
{{% tab "Histogram" %}}

OTLP는 값 분포를 나타내기 위해 두 가지 히스토그램 유형을 정의합니다:

- **명시적 버킷 히스토그램**: 고정된 사용자 정의 또는 SDK 기본 버킷 경계를 사용합니다. 각 버킷은 해당 범위 내에 속하는 측정된 값의 개수를 계산합니다. 또한 합계와 개수를 저장하며, 선택적으로 최솟값과 최댓값도 저장합니다.
- **지수 히스토그램**: 작은 상대 오차로 높은 동적 범위를 허용하는 스케일 매개변수(`base = 2^(2^(-scale))`)를 기반으로 동적으로 계산된 버킷 경계를 사용합니다. Datadog은 `[-4, 8]` 범위의 스케일을 지원합니다.

두 유형 모두 매핑에 영향을 주는 한 가지 기능을 가지고 있습니다:

- *집계 시간성*(누적 또는 델타일 수 있음). 델타 메트릭은 시간 창이 겹치지 않는 반면, 누적 메트릭은 고정된 시작 시점부터의 시간 창을 나타냅니다.

두 히스토그램 시간성 유형에 대한 기본 매핑은 다음과 같습니다:

- **델타(기본값 및 권장 사항)**: 명시적 버킷 및 지수 히스토그램은 네이티브로 수집되며 원래 버킷 구조가 보존된 상태로 저장됩니다. 개수가 0인 히스토그램은 삭제됩니다.
- **누적**: 연속된 데이터 포인트 간의 델타가 계산되어 Datadog에 분포로 보고됩니다. 개수가 0인 델타는 보고되지 않습니다.

**참고**: 구성 지침은 [OpenTelemetry로 델타 시간성 메트릭 생성][3]을 참조하세요.

백분위수 집계는 네이티브 버킷 구조에서 직접 계산됩니다. 최솟값과 최댓값은 제공될 때 저장되며, 원본 데이터에 없는 경우 버킷 경계에서 파생됩니다.

[3]: /ko/opentelemetry/guide/otlp_delta_temporality/

{{% /tab %}}
{{% tab "요약" %}}

OTLP 요약은 시간 창에 걸친 모집단에 대한 분위수 정보를 전달하는 레거시 유형입니다. OTLP 요약 유형은 OpenTelemetry SDK에서 생성되지 않지만 하위 호환성을 위해 다른 구성 요소에서 생성될 수 있습니다.

`<METRIC_NAME>.sum`
: 애플리케이션이 메트릭 생성을 시작한 이후 값의 합계입니다.<br>
**Datadog 인앱 유형**: COUNT

`<METRIC_NAME>.count`
: 모집단의 값 개수입니다. <br>
**Datadog 인앱 유형**: COUNT

`<METRIC_NAME>.quantile`, `quantile` 태그가 지정된 값
: 주어진 분위수의 값입니다.<br>
**Datadog 인앱 유형**: GAUGE

{{% /tab %}}
{{< /tabs >}}

### 속성 매핑 {#attribute-mapping}

OTLP는 데이터 포인트 수준 속성과 리소스 속성이라는 두 가지 종류의 속성을 지원합니다. 이러한 속성은 OpenTelemetry 의미 체계 규칙을 따를 수 있으며 잘 알려진 의미 체계를 가집니다.

Datadog Agent 및 Datadog OTLP 수집은 데이터 포인트 수준 속성을 태그로 매핑합니다. OpenTelemetry 의미 체계 규칙을 따르는 리소스 속성은 해당하는 Datadog 규칙이 있으면 그 규칙으로 매핑됩니다.

Collector의 OTLP HTTP 내보내기를 사용할 때 모든 리소스 속성을 태그로 추가하려면 [`dd-otel-metric-config` 헤더][6]에서 `resource_attributes_as_tags` 항목을 구성하세요.

### 예시 {#example}

{{< tabs >}}
{{% tab "합계" %}}

단일 애플리케이션에서 OpenTelemetry Counter 계측기를 사용 중이며, 기본적으로 누적 **단조** 합계 유형의 메트릭을 내보낸다고 가정합니다. 다음 표는 Datadog 동작을 요약한 것입니다:

| 수집 기간 | 카운터 값    | OTLP 합계 값 | Datadog에 보고된 값 | Datadog 인앱 유형 | 참고                                          |
|-------------------|-------------------|----------------|---------------------------| ------------------- |------------------------------------------------|
| #1                | [1,1,1,2,2,2,3,3] | 15             | 없음                      |  COUNT              | 첫 번째 수집 기간 값은 보고되지 않습니다. |
| #2                | [3,4,1,2]         | 25             | 10                        |  COUNT              | 값의 차이가 보고됩니다.     |
| #3                | []                | 25             | 0                         |  COUNT              | 이 기간에는 새로운 값이 보고되지 않았습니다.    |

단일 애플리케이션에서 OpenTelemetry UpDownCounter 계측기를 사용 중이며, 기본적으로 누적 합계 유형의 메트릭을 내보낸다고 가정합니다. 다음 표는 Datadog 동작을 요약한 것입니다.

| 수집 기간 | UpDownCounter 값 | OTLP 합계 값 | Datadog에 보고된 값 | Datadog 인앱 유형 |
|-------------------|----------------------|----------------|---------------------------| ------------------- |
| #1                | [1,1,1,2,2,2,3,3]    | 15             | 15                        | GAUGE               |
| #2                | [3,-4,1,2]           | 17             | 17                        | GAUGE               |
| #3                | [-1]                 | 16             | 16                        | GAUGE               |

{{% /tab %}}
{{% tab "Gauge" %}}

단일 애플리케이션에서 OpenTelemetry 게이지 계측기 `temperature`를 사용 중이라고 가정합니다.
다음 표는 Datadog 동작을 요약한 것입니다.

| 수집 기간 | 게이지 계측기 | OTLP 게이지 값 | Datadog에 보고된 값 | Datadog 인앱 유형 |
|-------------------|------------------|------------------|---------------------------| ------------------- |
| #1                | 71.5             | 71.5             | 71.5                      | GAUGE               |
| #2                | 72               | 72               | 72                        | GAUGE               |
| #3                | 70               | 70               | 70                        | GAUGE               |

{{% /tab %}}
{{% tab "Histogram" %}}

두 웹 서버 `webserver:web_1` 및 `webserver:web_2`에서 OpenTelemetry 히스토그램 계측기 `request.response_time.histogram`을 사용한다고 가정합니다. 주어진 수집 기간에 `webserver:web_1`에서 값 `[1,1,1,2,2,2,3,3]`로 메트릭을 보고하고, `webserver:web_2`에서 값 `[1,1,2]`로 동일한 메트릭을 보고한다고 가정합니다. 이 수집 기간 동안, 다음과 같은 다섯 가지 집계가 두 웹 서버에서 수집한 모든 값의 전역 통계적 분포를 나타냅니다.

| 메트릭 이름                                | 값  | Datadog 인앱 유형 |
| ------------------------------------------ | ------ | ------------------- |
| `avg:request.response_time.distribution`   | `1.73` | GAUGE               |
| `count:request.response_time.distribution` | `11`   | COUNT               |
| `max:request.response_time.distribution`   | `3`    | GAUGE               |
| `min:request.response_time.distribution`   | `1`    | GAUGE               |
| `sum:request.response_time.distribution`   | `19`   | COUNT               |

추가 집계의 구성 방법을 알아보려면 [분포에 대해 자세히 알아보기][1]를 읽어보세요.

또는 `counters` 모드를 사용 중이고 `send_aggregation_metrics` 플래그가 활성화되어 있으며 히스토그램 버킷 경계가 `[-inf, 2, inf]`로 설정된 경우, 다음 메트릭이 보고됩니다.

| 메트릭 이름                                 | 값  | 태그                                | Datadog 인앱 유형 |
| ------------------------------------------- | ------ | ------------------------------------| ------------------- |
| `request.response_time.distribution.count`  | `8`    | 해당 없음                                 | COUNT               |
| `request.response_time.distribution.sum`    | `15`   | 해당 없음                                 | COUNT               |
| `request.response_time.distribution.max`    | `3`    | 해당 없음                                 | GAUGE               |
| `request.response_time.distribution.min `   | `1`    | n/a                                 | GAUGE               |
| `request.response_time.distribution.bucket` | `6`    | `lower_bound:-inf`, `upper_bound:2` | GAUGE               |
| `request.response_time.distribution.bucket` | `2`    | `lower_bound:2`, `upper_bound:inf`  | GAUGE               |

[1]: /ko/metrics/distributions
{{% /tab %}}
{{% tab "요약" %}}

웹 서버 한 대에서 레거시 OTLP 요약 메트릭 `request.response_time.summary`을 제출한다고 가정합니다. 특정 수집 기간 동안 웹 서버가 `[1,1,1,2,2,2,3,3]` 값을 가진 메트릭을 보고한다고 가정합니다. 최솟값, 최댓값, 중앙값 분위수가 활성화된 경우 다음 메트릭이 보고됩니다.

| 메트릭 이름                                   | 값  | 태그                                | Datadog 인앱 유형 |
| --------------------------------------------- | ------ | ------------------------------------| ------------------- |
| `request.response_time.distribution.count`    | `8`    | 해당 없음                                 | COUNT               |
| `request.response_time.distribution.sum`      | `15`   | 해당 없음                                 | COUNT               |
| `request.response_time.distribution.quantile` | `1`    | `quantile:0`                        | GAUGE               |
| `request.response_time.distribution.quantile` | `2`    | `quantile:0.5`                      | GAUGE               |
| `request.response_time.distribution.quantile` | `3`    | `quantile:1.0`                      | GAUGE               |


{{% /tab %}}
{{< /tabs >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ko/opentelemetry/schema_semantics/hostname/
[2]: https://opentelemetry.io/docs/reference/specification/metrics/data-model/#temporality
[3]: /ko/opentelemetry/guide/otlp_delta_temporality/
[4]: https://www.datadoghq.com/blog/engineering/computing-accurate-percentiles-with-ddsketch/
[5]: /ko/metrics/distributions/
[6]: /ko/opentelemetry/setup/collector_exporter/#dd-otel-metric-config-header
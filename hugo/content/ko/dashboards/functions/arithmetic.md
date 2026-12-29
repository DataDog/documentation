---
aliases:
- /ko/graphing/functions/arithmetic/
description: 절댓값, 반올림, 로그, 지수, 누적 합계를 포함한 수학 연산을 메트릭에 수행합니다.
title: 산술
---
## 산술 쿼리 함수 {#arithmetic-query-functions}

그래프 편집기에서 **Modify > Arithmetic**을 선택하여 이러한 함수를 쿼리에 적용합니다.

### 절댓값 {#absolute}

| 함수 | 설명                             | 예시                 |
| :----    | :-------                                | :---------              |
| `abs()`  | 메트릭의 절댓값을 그래프로 표시합니다. | `abs(<METRIC_NAME>{*})` |

이 사인 시계열 `sin{*}`을 변환합니다.

{{< img src="dashboards/functions/arithmetic/sinus.png" alt="사인 함수" style="width:80%;">}}

다음 시계열 `abs(sin{*})`로 변환합니다.

{{< img src="dashboards/functions/arithmetic/sinus_abs.png" alt="abs가 포함된 사인 함수" style="width:80%;">}}

### 로그 {#logarithm}

#### 밑이 2인 로그 {#log-base-2}

| 함수 | 설명                               | 예시                  |
| :----    | :-------                                  | :---------               |
| `log2()` | 메트릭의 밑이 2인 로그를 그래프로 표시합니다. | `log2(<METRIC_NAME>{*})` |

Example:

메트릭 `x{*}`의 값이 각 데이터 포인트마다 1씩 증가하면 `log2(x{*})`의 형태는 다음과 같습니다.

{{< img src="dashboards/functions/arithmetic/log2.png" alt=" log2 함수" style="width:80%;">}}

#### 밑이 10인 로그 {#log-base-10}

| 함수  | 설명                                | 예시                   |
| :----     | :-------                                   | :---------                |
| `log10()` | 메트릭의 밑이 10인 로그를 그래프로 표시합니다. | `log10(<METRIC_NAME>{*})` |

Example:

메트릭 `x{*}`의 값이 각 데이터 포인트마다 1씩 증가하면 `log10(x{*})`의 형태는 다음과 같습니다.

{{< img src="dashboards/functions/arithmetic/log10.png" alt="log10 함수" style="width:80%;">}}

### 누적 합계 {#cumulative-sum}

| 함수   | 설명                                                          | 예시                    |
| :----      | :-------                                                             | :---------                 |
| `cumsum()` | 표시된 시간 창에 걸쳐 메트릭의 누적 합계를 그래프로 표시합니다. | `cumsum(<METRIC_NAME>{*})` |

예시:

메트릭 `const_1{*}`의 값이 `1`인 상수라면 `cumsum(const_1{*})`의 형태는 다음과 같습니다.

{{< img src="dashboards/functions/arithmetic/cumsum.png" alt="abs를 포함한 누적 합계 함수" style="width:80%;">}}

#### 모니터에서의 누적 합계 {#cumulative-sum-in-monitors}

누적 합계 함수는 시각적 함수이므로 모니터 쿼리에서는 누적 합계를 사용하지 않는 것이 좋습니다. 대시보드나 노트북에서 사용하면 데이터 포인트는 선택한 시간 범위에 따른 값을 반영합니다. 모니터는 사용할 시간 범위를 알 수 없으므로 모니터에서는 제대로 적용되지 않습니다.

대신 모니터 평가 기간에 [누적 시간 창][1]을 구성하세요.

### 지수 {#exponent}

| 함수 | 설명 | 예시 |
| :----    | :-------    | :------ |
| `pow()`  | 메트릭 또는 상수의 각 데이터 포인트를 다른 메트릭 또는 상수를 지수로 하여 거듭제곱합니다. | `pow(<METRIC_NAME>{*}, CONSTANT)`, `pow(<METRIC_NAME>{*}, <METRIC_NAME>{*})`, `pow(CONSTANT, <METRIC_NAME>{*})`, `pow(CONSTANT, CONSTANT)` |

수식에서 지수 계산이 필요할 때 `pow()`를 사용하세요. 예를 들어, `pow(<METRIC_NAME>{*}, 2)`으로 메트릭을 제곱하거나 `pow(2, <METRIC_NAME>{*})`을 사용하여 메트릭을 지수로 사용할 수 있습니다.

### 적분 {#integral}

| 함수     | 설명                       | 예시                             |
| :----        | :-------                          | :---------                          |
| `integral()` | 메트릭의 적분을 그래프로 표시합니다. | `integral(<METRIC_NAME>{*})` |

**참고**: Datadog의 `integral()`는 주어진 메트릭에 대해 표시된 시간 창 내의 모든 연속적인 지점 쌍에 걸친 `[time delta] x [value delta]`의 누적 합계입니다.

{{< img src="dashboards/functions/arithmetic/integral.png" alt="abs를 포함한 적분 함수" style="width:80%;">}}

## 반올림 {#rounding}

그래프 편집기에서 **Modify > Rounding**을 선택하여 이러한 함수를 쿼리에 적용합니다.

| 함수 | 설명 | 예시 |
| :----    | :-------    | :------ |
| `ceil()` | 메트릭의 각 지점을 가장 가까운 정수로 올림합니다. | `ceil(<METRIC_NAME>{*})` |
| `floor()` | 메트릭의 각 지점을 가장 가까운 정수로 내림합니다. | `floor(<METRIC_NAME>{*})` |
| `round()` | 메트릭의 각 지점을 가장 가까운 값으로 반올림합니다. 선택적으로 정밀도를 선택할 수 있습니다. | `round(<METRIC_NAME>{*})`, `round(<METRIC_NAME>{*}, <DECIMAL_PLACES>)` |

`round()`의 선택적 두 번째 인수를 사용하여 유지할 소수 자릿수를 설정하세요.

## 수식 함수 {#formula-functions}

그래프 편집기의 수식 필드에 이 함수들을 직접 입력합니다.

### 최솟값 및 최댓값 {#minimum-and-maximum}

| 함수 | 설명 | 예시 |
| :---- | :------- | :--------- |
| `minimum()` | 두 개 이상의 입력값에서 각 지점의 최솟값을 반환합니다. | `minimum(a, b, c)` |
| `maximum()` | 두 개 이상의 입력값에서 각 지점의 최댓값을 반환합니다. | `maximum(a, b, c, d, 100)` |

시간 범위 내의 각 지점에 대해 `minimum()` 및 `maximum()`는 나열된 쿼리와 상수 중에서 최솟값 또는 최댓값을 반환합니다.

`minimum()` 및 `maximum()`는 두 개 이상의 입력값과 함께 사용합니다. 이 예시에서 `a`, `b`, `c` 및 `d`은 그래프 편집기에서 할당된 쿼리 레이블입니다. `minimum(a / 2, b, c)`와 같은 산술 식을 사용할 수도 있습니다.

**참고**: 기본적으로 `NaN` 값과 비교하면 `NaN`을 반환합니다. `NaN`와 비교할 때 숫자 값을 반환하려면 `minimum()`의 마지막 인수로 `'fmin'`을 추가하거나 `maximum()`의 마지막 인수로 `'fmax'`을 추가합니다.

```text
minimum(a, b, c, 'fmin')
maximum(a, b, c, d, 100, 'fmax')
```

모든 입력이 `NaN`인 지점은 `NaN` 상태로 유지됩니다.

### 평균 {#mean}

| 함수 | 설명 | 예시 |
| :---- | :------- | :--------- |
| `mean()` | 하나 이상의 입력에 걸쳐 각 지점의 평균을 계산합니다. | `mean(a, b, c, d, 100)` |

시간 범위 내의 각 지점에서 `mean()`는 나열된 쿼리와 상수의 평균을 반환합니다. `mean(a, b)` 및 `(a + b) / 2`는 동일합니다. `mean()` 사용 시 `mean(a)`, `mean(a, b, c, d, 100)` 또는 `mean(a, 10)`과 같은 입력을 하나 이상 지정합니다.

예를 들어, `mean(a, b, c, d, 100)` 및 `((((a + b) + c) + d) + 100) / 5`는 동일합니다.

## 기타 함수 {#other-functions}

{{< whatsnext desc="다른 사용 가능한 함수는 다음을 참조하세요." >}}
    {{< nextlink href="/dashboards/functions/algorithms" >}}Algorithmic: 메트릭에 대한 이상 또는 이상치 탐지를 수행합니다.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/count" >}}Count: 메트릭에서 0이 아니거나 null이 아닌 값의 개수를 계산합니다. {{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/exclusion" >}}제외: 메트릭의 특정 값을 제외합니다.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/interpolation" >}}Interpolation: 메트릭의 기본값을 채우거나 설정합니다.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/rank" >}}순위 매기기: 메트릭의 부분 집합만 선택합니다. {{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/rate" >}}Rate: 메트릭에 대한 사용자 지정 미분값을 계산합니다.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/regression" >}}Regression: 메트릭에 머신러닝 함수를 적용합니다.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/rollup" >}}Rollup: 메트릭에 사용되는 원시 데이터 포인트의 수를 제어합니다. {{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/smoothing" >}}스무딩: 메트릭 변동을 부드럽게 합니다.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/timeshift" >}}타임시프트: 타임라인을 따라 메트릭 데이터 포인트를 이동합니다. {{< /nextlink >}}
{{< /whatsnext >}}

[1]: /ko/monitors/configuration/?tab=thresholdalert#cumulative-time-windows
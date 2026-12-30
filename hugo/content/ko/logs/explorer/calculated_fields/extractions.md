---
description: Log Explorer에서 Grok 또는 정규식 패턴을 사용하여 쿼리 시 로그에서 값을 추출하세요.
further_reading:
- link: /logs/explorer/calculated_fields/
  tag: 설명서
  text: 계산된 필드에 대해 자세히 알아보세요.
title: 추출
---
## 개요 {#overview}

Calculated Fields Extractions를 사용하면 Log Explorer에서 쿼리 시 구문 분석 규칙을 적용할 수 있습니다. 이를 통해 파이프라인을 수정하거나 데이터를 다시 수집하지 않고도 원시 로그 메시지나 속성에서 값을 추출할 수 있습니다. [Tap to Parse](#tap-to-parse)를 사용하여 추출 규칙을 자동으로 생성하거나, 특정 요구 사항에 맞게 직접 Grok 또는 정규식 패턴을 정의할 수 있습니다. 추출 패턴은 [Grok 표현식](#grok) 또는 명명된 캡처 그룹이 포함된 [정규 표현식(regex)](#regex)으로 작성할 수 있습니다.

추출은 수식보다 먼저 실행되므로, 계산된 필드 수식은 추출이 생성하는 필드를 참조할 수 있습니다. 반대로 계산된 필드에서 값을 추출하는 것은 불가능합니다.

추출 계산된 필드를 만들려면 [계산된 필드 만들기][1]를 참조하세요.

## Tap to Parse {#tap-to-parse}

{{< site-region region="gov,gov2" >}}<div class="alert alert-warning">Tap to Parse는 다음 항목에 사용할 수 없습니다 {{< region-param key="dd_site_name" >}}대신 사용합니다.</div>{{< /site-region >}}

Tap to Parse를 사용하여 로그 데이터에서 추출 규칙을 자동으로 생성하세요. Datadog이 로그 메시지를 분석하여 Grok 규칙 또는 정규식 패턴을 생성합니다.

{{< img src="/logs/explorer/calculated_fields/extractions/calculated_fields_parse_ai.png" alt="Datadog 계산된 필드에서 Tap to Parse 사용 예시" style="width:100%;" >}}

로그 측면 패널에서 Tap to Parse에 액세스하는 방법은 두 가지가 있습니다.

1. 복사 버튼 옆의 {{< ui >}}Tap{{< /ui >}}을 클릭합니다.
2. 로그 메시지의 특정 부분을 강조 표시하고 팝업 메뉴에서 {{< ui >}}Tap{{< /ui >}}을 클릭합니다.

{{< ui >}}Tap{{< /ui >}}을 클릭하면 Datadog이 계산된 필드 양식을 자동으로 채웁니다.

1. {{< ui >}}Extract from{{< /ui >}}: 기본값은 전체 로그 메시지입니다. 드롭다운을 변경하여 개별 속성을 대신 구문 분석할 수 있습니다.
2. {{< ui >}}Log sample{{< /ui >}}: 선택한 로그로 자동 채워집니다.
3. {{< ui >}}Parsing rule{{< /ui >}}: 로그 샘플에서 자동으로 생성됩니다.

필요에 따라 생성된 규칙을 검토하고 수정하세요. 수동으로 편집하거나 {{< ui >}}Generate a new rule{{< /ui >}}을 클릭하여 Datadog이 다시 시도하도록 할 수 있습니다. 로그 샘플을 수정, 삽입 또는 교체하여 다양한 로그 형식에 대해 규칙을 테스트할 수도 있습니다.

<div class="alert alert-tip">'좋아요' 또는 '싫어요' 버튼을 사용하여 인라인 피드백을 제공하고 기능 개선에 기여하세요.</div>

## 패턴 유형 {#pattern-types}

추출 패턴을 Grok 또는 정규식으로 작성합니다.

### Grok {#grok}

추출 필드는 Grok 패턴을 사용하여 로그 속성에서 값을 식별하고 캡처합니다. Grok 패턴은 다음 형식의 하나 이상의 토큰으로 구성됩니다.

```
%{PATTERN_NAME:field_name}
```
- `PATTERN_NAME`: Grok 매처.
- `field_name`: 추출된 계산 필드의 이름.

여러 패턴을 함께 연결하여 복잡한 로그 메시지를 구문 분석할 수 있습니다.

<div class="alert alert-warning">쿼리 시 <a href="/logs/explorer/calculated_fields/">Log Explorer</a>에서 수행하는 Grok 구문 분석은 제한된 기능만 지원합니다. 이것은 <strong>data</strong>, <strong>integer</strong>, <strong>notSpace</strong>, <strong>number</strong>, <strong>word</strong> 매처와 <strong>number</strong>, <strong>integer</strong> 필터를 지원합니다. 장기적인 구문 분석이 필요한 경우 로그 파이프라인을 정의하세요.</div>

Log Explorer의 쿼리 시간 Grok 구문 분석은 제한된 하위 집합의 매처와 필터를 지원합니다. 각 매처 또는 필터는 다음 형식의 Grok 패턴에 사용됩니다.

```
%{MATCHER:field_name}
```

#### 매처 {#matchers}

| 매처 | Grok 패턴 예시 |
| ------- | -------------------- |
| `data`<br>_문자의 임의 시퀀스(non-greedy)_ | `status=%{data:status}` |
| `word`<br>_영숫자_ | `country=%{word:country}` |
| `number`<br>_부동 소수점 숫자_ | `value=%{number:float_val}` |
| `integer`<br>_정수 값_ | `count=%{integer:count}` |
| `notSpace`<br>_공백이 아닌 문자_ | `path=%{notSpace:request_path}` |

#### 필터 {#filters}
필터를 적용하여 추출된 값을 숫자 유형으로 변환합니다. 필터는 매처와 동일한 패턴 구문을 사용합니다.

| 필터 | Grok 패턴 예시|
| ------ | -------------------- |
| `number`<br>_숫자 문자열을 숫자로 구문 분석_ | `latency=%{number:lat}` |
| `integer`<br>_숫자 문자열을 정수로 구문 분석_ | `users=%{integer:user_count}` |

#### 예시 {#example}

**로그 라인**:

```
country=Brazil duration=123ms path=/index.html status=200 OK
```

**추출 Grok 규칙**:

```
country=%{word:country} duration=%{integer:duration} path=%{notSpace:request_path} status=%{data:status}
```
**결과 계산된 필드**:
- `#country = Brazil`
- `#duration = 123`
- `#request_path = /index.html`
- `#status = 200 OK`

### 정규식 {#regex}

추출된 값은 항상 문자열입니다. `%{integer:status}`와 같은 Grok 규칙과 달리, 정규식 추출은 자료형을 변환하지 않습니다. 추출된 값을 숫자로 사용하려면 산술 수식에서 참조합니다.

#### 지원되는 구문 {#supported-syntax}

| 기능 | 예시 | 설명 |
|---|---|---|
| 리터럴 텍스트 | `error` | 리터럴 문자 |
| 임의의 문자 | `.` | 줄 바꿈을 제외한 임의의 문자 |
| 문자 클래스 | `[a-z0-9]`, `[^abc]` | 집합 내의 문자 하나 또는 집합에 없는 문자 하나 |
| 축약 문자 클래스 | `\d`, `\w`, `\s`, `\D`, `\W`, `\S` | 숫자, 단어 문자 또는 공백 문자와 각각의 부정형 |
| 유니코드 속성 클래스 | `\p{L}+` | 모든 글자 등 유니코드 속성에 따른 문자 |
| 선택 | `error\|timeout` | 두 선택지 중 하나 |
| 그룹 | `(error\|timeout)`, `(?:error\|timeout)` | 패턴의 일부를 그룹화합니다. `(?:…)` 캡처하지 않는 그룹 |
| 명명된 캡처 그룹 | `(?<status>\d+)` | 일치 항목을 이름으로 캡처합니다. 추출에 필요함 |
| 수량자 | `a*`, `a+`, `a?`, `a{2,4}` | 반복. `*`는 0회 이상, `+`는 1회 이상 일치하며, `?`은 항목을 선택 사항으로 만들고 `{m,n}`은 반복 횟수의 범위를 설정합니다. 가능한 한 많이 일치 |
| 게으른 수량자 | `.*?end` | 동일하게 반복하되 가능한 한 적게 일치 |
| 앵커 | `^ERROR`, `timeout$` | 기본적으로 전체 값의 시작 또는 끝 |
| 단어 경계 | `\berror\b` | 단어 문자와 비단어 문자 사이의 위치로, `error`은 일치하지만 `errors`는 일치하지 않습니다 |
| 문자 이스케이프 | `\n`, `\r`, `\t` | 줄 바꿈, 캐리지 리턴, 탭 |
| 메타문자 이스케이프 | `\.`, `\*`, `\(` | 특수 의미가 아닌 문자 자체 |

여기에 나열된 구문만 지원됩니다. 다른 구문을 사용하는 패턴도 실행될 수 있지만 그 동작은 보장되지 않습니다.

값에는 스택 트레이스와 같이 여러 줄이 포함될 수 있습니다. `.`로 줄 바꿈을 일치시키려면 패턴 시작 부분에 `(?s)`를 추가합니다. 각 줄의 시작과 끝에서 `^` 및 `$`를 일치시키려면 패턴 시작 부분에 `(?m)`를 추가합니다.

표시된 대로 단일 백슬래시를 사용하여 패턴을 작성합니다. [수식 정규식 함수][2]에서 패턴은 따옴표로 묶인 문자열 인수이며 각 백슬래시는 두 번 입력해야 합니다.

#### 캡처 그룹 규칙 {#capture-group-rules}

패턴은 다음 규칙을 따라야 합니다.

- 최소 하나의 캡처 그룹을 포함해야 합니다.
- 모든 캡처 그룹은 이름을 지정해야 합니다.
  - `(?<name>…)`을 사용하며 `(…)`는 사용하지 않습니다.
  - 필드를 생성하지 않고 그룹화하려면 `(?:…)`를 사용합니다.
- 각 이름은 고유해야 합니다. 이 이름이 추출된 필드의 이름이 됩니다.
- 각 이름은 문자로 시작해야 하며, 문자와 숫자(`[A-Za-z][A-Za-z0-9]*`)만 포함할 수 있습니다. `client_ip`, `http.status` 또는 `client-ip`과 같은 이름은 유효한 캡처 그룹 이름이 아닙니다.

#### 예시 {#example-1}

**로그 라인**:

```plaintext
10.0.0.14 GET /api/v1/orders 503
```

**정규식 패턴**:

```plaintext
(?<ip>\S+) (?<method>\S+) /api/(?:v\d+)/(?<resource>\S+) (?<status>\d+)
```

이 패턴은 다음 캡처 그룹 규칙을 따릅니다.

- 네 그룹에는 각각 `ip`, `method`, `resource`, `status`라는 이름이 있습니다.
- 각 이름은 고유합니다.
- 각 이름은 문자와 숫자만 사용합니다.
- 그룹 `(?:v\d+)`에는 이름이 없습니다. 버전 세그먼트를 그룹화하지만 필드는 생성하지 않습니다.

**결과 계산된 필드**:

- `#ip = 10.0.0.14`
- `#method = GET`
- `#resource = orders`
- `#status = 503`

추출된 필드를 기준으로 필터링, 그룹화 및 정렬할 수 있습니다. 패턴이 일치하지 않는 로그에는 해당 값이 없습니다.

#### 잘못된 패턴 {#invalid-patterns}

아래의 각 패턴은 캡처 그룹 규칙 하나를 위반합니다.

| 패턴 | 문제 |
|---|---|
| `(?:\S+) (?:\S+) (?:\S+) (?:\S+)` | 이름이 지정된 그룹이 없습니다. 패턴에는 최소 하나가 필요합니다. |
| `(?<ip>\S+) (?<ip>\S+)` | 이름 `ip`가 두 번 사용되었습니다. 각 이름은 고유해야 합니다. |
| `(?<client_ip>\S+)` | 이름에 밑줄이 포함되어 있습니다. 이름에는 문자와 숫자만 사용할 수 있습니다. |
| `(?<1status>\d+)` | 이름이 숫자로 시작합니다. 이름은 문자로 시작해야 합니다. |

#### 패턴 성능 {#pattern-performance}

Datadog은 일치 항목이 시작되어야 하는 위치를 알 수 있을 때 패턴을 가장 빠르게 매칭합니다. `^` 또는 리터럴 텍스트로 시작하는 패턴은 해당 시작 지점을 제공합니다. `.*`로 시작하는 패턴은 시작 지점을 제공하지 않으므로 값의 모든 위치에서 시도됩니다.

짧은 값에서는 그 차이가 미미합니다. 스택 트레이스와 같은 큰 값에서는 고정되지 않은 패턴이 쿼리 속도를 저하시킬 수 있습니다. 또한 일치하는 항목이 없다는 결과를 반환하는 대신 오류가 발생해 쿼리가 실패할 수도 있습니다. 값의 시작 위치를 예측할 수 있는 경우 `^`로 패턴을 고정하고, 리터럴의 양쪽을 `.*`로 감싸지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/logs/explorer/calculated_fields/#create-a-calculated-field
[2]: /ko/logs/explorer/calculated_fields/formulas/#regex
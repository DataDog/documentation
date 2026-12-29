---
description: 단일 프로세서에서 이벤트에 사용자 지정 Vector Remap Language(VRL) 스크립트를 실행하여 속성과 태그를 추가,
  업데이트 또는 삭제합니다.
further_reading:
- link: /events/pipelines_and_processors/
  tag: 설명서
  text: Pipelines 및 프로세서
- link: https://vector.dev/docs/reference/vrl/
  tag: 외부 사이트
  text: Vector Remap Language(VRL) 참조
- link: https://vector.dev/docs/reference/vrl/functions/
  tag: 외부 사이트
  text: VRL 함수 참조
title: VRL Processor
---
{{< callout url="#" btn_hidden="true" header="미리 보기에 참여하세요!" >}}
Event Management용 VRL 프로세서는 현재 미리 보기 상태입니다. 액세스를 요청하려면 Datadog 계정 팀에 문의하세요.
{{< /callout >}}

## Overview {#overview}

VRL 프로세서를 사용하여 파이프라인을 통과하는 각 이벤트에서 사용자 지정 [Vector Remap Language(VRL)][1] 스크립트를 실행합니다. 단일 스크립트로 여러 작업을 적용할 수 있습니다. 예를 들어 이벤트 메시지나 제목을 다시 작성하고, 태그를 추가하고, 집계 키를 설정하고, 사용자 지정 속성을 추가하거나 삭제할 수 있습니다.

## VRL 프로세서 생성 {#create-a-vrl-processor}

1. [Event Management Pipelines][2]로 이동하여 프로세서를 추가할 파이프라인을 엽니다.
1. 프로세서를 추가하고 프로세서 유형으로 {{< ui >}}VRL Processor{{< /ui >}}를 선택합니다.
1. 프로세서 이름을 입력합니다. 이름을 비워 두면 프로세서가 `VRL Processor`로 저장됩니다.
1. VRL 스크립트를 입력합니다. 일반적인 사용 사례부터 시작하려면 {{< ui >}}Add Library Function{{< /ui >}}를 클릭하세요. 자세한 내용은 [VRL 스크립트 작성](#write-a-vrl-script) 섹션을 참조하세요.

    {{< img src="events/pipelines/vrl_processor_create.png" alt="프로세서 유형, 이름 및 VRL 스크립트가 포함된 VRL 프로세서 양식" style="width:80%;" >}}
1. 선택적으로 샘플 이벤트를 사용하여 스크립트를 테스트합니다. [스크립트 테스트](#test-the-script) 섹션을 참조하세요.
1. {{< ui >}}Add{{< /ui >}}(또는 기존 프로세서를 편집할 때는 {{< ui >}}Save{{< /ui >}})를 클릭합니다.

   프로세서를 저장하면 스크립트가 유효성 검사를 거칩니다. 스크립트가 컴파일되지 않거나, 차단된 함수를 호출하거나, 업데이트할 수 없는 필드에 쓰기를 시도하면 스크립트 편집기 아래에 문제의 줄과 열이 포함된 오류가 표시됩니다.

## VRL 스크립트 작성 {#write-a-vrl-script}

사용자 지정 VRL 스크립트는 이벤트 필드와 속성을 읽고, 업데이트하고, 삭제할 수 있습니다.

프로세서는 전체 스크립트가 성공적으로 실행된 경우에만 스크립트의 업데이트를 적용합니다. 그렇지 않은 경우 프로세서는 스크립트의 업데이트를 전혀 적용하지 않습니다. 예를 들어, `!`로 호출된 함수가 실패하거나 스크립트가 필드에서 허용하지 않는 값을 설정할 때 이런 현상이 발생합니다. 이벤트는 삭제되지 않으며, 이 프로세서의 업데이트 없이 파이프라인의 나머지 부분을 계속 통과합니다. 스크립트가 수행할 수 있는 작업에 대한 기타 제한 사항은 [제한 사항](#limitations) 섹션을 참조하세요.

### 이벤트 필드 액세스 {#access-event-fields}

스크립트는 이벤트를 `.`에서 객체로 인식합니다. 이벤트 필드에 액세스하려면 `.` 뒤에 `.title`, `.custom.region`, `.message` 또는 `.tags`와 같은 경로를 사용합니다.

사용 가능한 모든 필드를 읽을 수 있습니다. 업데이트할 수 있는 이벤트 필드 목록은 [이벤트 필드 업데이트](#update-event-fields) 섹션을 참조하세요.

### 이벤트 필드 업데이트 {#update-event-fields}

기존 필드에 새 값을 설정하거나, 사용자 지정 속성을 추가하거나, 특정 필드 또는 속성을 삭제하여 이벤트를 업데이트할 수 있습니다.

다음 표에는 업데이트할 수 있는 필드가 나열되어 있습니다. 표에 없는 필드는 업데이트할 수 없습니다.

각 필드에 대해 표는 다음을 보여줍니다.

- **이벤트 범주**: 필드가 경고 이벤트, 변경 이벤트 또는 모든 이벤트에 적용되는지 여부입니다.
- **허용된 작업**: 필드에 쓰기, 삭제 또는 둘 다 수행할 수 있는지 여부입니다.
- **허용된 값**: 필드에 설정할 수 있는 유형 또는 값입니다. 필드를 업데이트할 때 할당하는 값은 필드의 허용된 값과 일치해야 합니다. 예를 들어, `priority`에는 문자열을 지정해야 하므로 `.priority = 1`는 허용되지 않습니다.

| 필드 | 이벤트 범주 | 허용된 작업 | 허용된 값 |
|-------|----------------|--------------------|-----------------|
| `message` | 전체 | 쓰기 | 문자열 |
| `tags` | 전체 | 쓰기 | `key:value` 문자열 배열 |
| `title` | 전체 | 쓰기 | 문자열 |
| `service` | 전체 | 쓰기 | 문자열 |
| `aggregation_key` | 전체 | 쓰기 | 문자열 |
| `custom` | 경보 | 쓰기, 삭제 | 경보 이벤트에 대한 사용자 지정 속성을 포함하는 객체입니다. `change_metadata`를 사용하여 변경 이벤트에 대한 사용자 지정 속성을 만듭니다. |
| `status` | 경보 | 쓰기 | `ok`, `warn` 또는 `error` |
| `priority` | 경보 | 쓰기 | `"1"`, `"2"`, `"3"`, `"4"` 또는 `"5"` (문자열로) |
| `links` | 경보 | 쓰기 | 객체 배열입니다. 각 `category`은 `runbook`, `documentation`, `dashboard` 또는 `resource`이어야 합니다. |
| `change_metadata` | 변경 | 쓰기, 삭제 | 변경 이벤트에 대한 사용자 지정 속성을 포함하는 객체입니다. `custom`를 사용하여 경보 이벤트에 대한 사용자 지정 속성을 만듭니다. |
| `author` | 변경 | 쓰기 | 객체입니다. `type`는 `system`, `user`, `api` 또는 `automation`이어야 합니다. |
| `changed_resource` | 변경 | 쓰기 | 객체. `type`은 [지원되는 변경된 리소스 유형][4]이어야 합니다. |
| `impacted_resources` | 변경 | 쓰기 | 객체 배열. 각 `type`은 [지원되는 영향받는 리소스 유형][4]이어야 합니다. |
| `new_value`, `prev_value` | 변경 | 쓰기 | 객체 |

### 필드 또는 속성 삭제 {#delete-fields-or-attributes}

사용자 지정 필드, 사용자 지정 필드 내의 속성 또는 배열의 요소를 삭제할 수 있습니다.

`.custom` 및 `.change_metadata`은 완전히 삭제할 수 있는 유일한 필드입니다. `del(.custom.raw_payload)`와 같이 이러한 필드 내부의 모든 속성도 삭제할 수 있습니다.

다른 쓰기 가능한 필드에서는 키나 배열 요소를 삭제할 수 있지만, 필드 자체를 삭제할 수는 없습니다. 예를 들어, `del(.tags[0])`은 첫 번째 태그를 제거합니다.

### 스크립트에서 이벤트 필터링 {#filter-events-in-the-script}

기본적으로 스크립트는 [파이프라인 필터][3]와 일치하는 모든 이벤트에서 실행됩니다. VRL 프로세서에는 자체 필터가 없습니다.

해당 이벤트의 하위 집합에 업데이트를 적용하려면 스크립트에서 `if` 블록과 같은 VRL 조건을 사용합니다. 예를 들면 다음과 같습니다.

```text
if includes(array!(.tags), "env:prod") {
  .priority = "1"
}
```

### 예시 {#examples}

#### 경보 이벤트 보강 {#enrich-an-alert-event}

다음 스크립트는 복구 알림을 OK로 표시하고, 프로덕션 이벤트의 우선순위를 높이며, 사용자 지정 속성과 서비스 태그를 추가합니다.

```text
# Mark recovery notifications as OK and raise the priority for production events
if contains(string(.message) ?? "", "recovered") {
  .status = "ok"
}
if includes(array!(.tags), "env:prod") {
  .priority = "1"
}

# Add a custom attribute and a tag based on the service
.custom.team = "payments"
if exists(.service) {
  .tags = push(array!(.tags), "owner_service:" + to_string!(.service))
}
```

#### JSON 메시지를 사용자 지정 속성으로 구문 분석 {#parse-a-json-message-into-custom-attributes}

다음 스크립트는 JSON 메시지를 사용자 지정 속성으로 구문 분석합니다. 메시지가 유효한 JSON이 아닌 경우, 스크립트는 실패하는 대신 아무런 업데이트도 수행하지 않습니다.

```text
if is_string(.message) {
  parsed = parse_json(string!(.message)) ?? null
  if is_object(parsed) {
    .custom.payload = object!(parsed)
  }
}
```

#### 변경 이벤트에 컨텍스트 추가 {#add-context-to-a-change-event}

다음 스크립트는 변경 이벤트에 사용자 지정 속성을 추가하고 제목에 접두사를 추가합니다.

```text
.change_metadata.reviewed_by = "release-bot"
.title = "[Deploy] " + string!(.title)
```

## 스크립트 테스트 {#test-the-script}

프로세서를 저장하기 전에 스크립트가 샘플 이벤트에 대해 수행하는 작업을 미리 볼 수 있습니다. 테스트는 프로세서를 저장할 때와 동일한 방식으로 스크립트의 유효성을 검사합니다.

<div class="alert alert-warning">유효성 검사를 통과한 스크립트라도 파이프라인에서 실행될 때 실패할 수 있습니다. 예를 들어, 다음과 같이 필드의 허용된 값과 일치하지 않는 값을 설정할 수 있습니다. <code>.priority = 1</code>. 이 경우 프로세서는 스크립트의 업데이트를 적용하지 않습니다.</div>

스크립트를 테스트하는 방법:

1. {{< ui >}}Input{{< /ui >}} 창에 샘플 이벤트를 JSON으로 붙여넣습니다. 예제 경보 이벤트로 시작하려면 Tab 키를 누릅니다.

    이벤트 측면 패널의 {{< ui >}}Event Attributes{{< /ui >}} 탭에 있는 JSON 객체를 사용할 수도 있습니다. 자세한 내용은 [탐색기 탐색][5]을 참조하세요. 스크립트가 `message` 또는 `tags`를 사용하는 경우 해당 필드를 JSON의 최상위 수준에 추가합니다. 측면 패널 JSON에는 해당 필드가 포함되어 있지 않습니다.

1. {{< ui >}}Run{{< /ui >}}를 클릭합니다.
1. {{< ui >}}Output{{< /ui >}} 창에서 변환된 이벤트를 검토합니다. `log`과 같은 로깅 함수의 메시지는 {{< ui >}}Console{{< /ui >}} 탭에 나타납니다. 유효성 검사 또는 샘플 이벤트에서 스크립트를 실행할 때 발생하는 오류는 {{< ui >}}Errors{{< /ui >}} 탭과 스크립트 편집기에 나타납니다.

{{< img src="events/pipelines/vrl_processor_test_sample.png" alt="Output 탭에 변환된 이벤트를 표시한 상태에서 샘플 경보 이벤트로 VRL 스크립트 테스트" style="width:80%;" >}}

## 제한 사항 {#limitations}

VRL 프로세서용 스크립트에는 다음과 같은 제한 사항이 있습니다.

- 스크립트는 최대 10,000바이트까지 가능합니다. ASCII 전용 스크립트의 경우 약 10,000자입니다. ASCII가 아닌 문자는 각각 1바이트보다 많은 용량을 사용하므로 최대 문자 수가 줄어듭니다.
- 오류가 발생할 수 있는 함수는 `!`(예: `parse_json!`), `??` 또는 `result, err = ...` 등을 사용하여 오류를 처리해야 합니다. 오류가 처리되지 않은 스크립트는 컴파일되지 않습니다.
- 사용할 수 없는 함수: `dns_lookup`, `encode_proto`, `get_env_var`, `get_hostname`, `get_secret`, `http_request`, `parse_proto`, `remove_secret`, `reverse_dns`, `set_secret`, `set_semantic_meaning` 및 `validate_json_schema`.
- 다른 이벤트 범주에 속하는 필드는 스크립트에서 사용할 수 없습니다. 예를 들어, `.status`은 변경 이벤트에서 사용할 수 없습니다. 이러한 필드에 대한 쓰기 작업은 건너뛰며, 스크립트의 나머지 부분은 계속 적용됩니다.
- `%` 경로로 작성된 메타데이터는 이벤트에 저장되지 않습니다.
- 타임스탬프 값은 이벤트에 저장할 수 없습니다. 예를 들어 `.custom.processed_at = now()`은 런타임 오류를 발생시키며, 이는 이 프로세서의 변경 사항이 적용되지 않음을 의미합니다. 먼저 타임스탬프를 `format_timestamp!(now(), "%+")`과 같이 문자열로 변환하세요.
- 19단계보다 깊게 중첩된 결과는 적용되지 않습니다.
- 이름이 밑줄(`_`)로 시작하는 속성은 Datadog용으로 예약되어 있으며 스크립트에서 사용할 수 없습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://vector.dev/docs/reference/vrl/
[2]: https://app.datadoghq.com/event/settings/pipelines
[3]: /ko/events/pipelines_and_processors/#create-a-pipeline
[4]: /ko/api/latest/events/post-an-event/
[5]: /ko/events/explorer/navigate/
---
description: 제공된 템플릿의 결과로 새 속성 추가
further_reading:
- link: /logs/log_configuration/pipelines
  tag: 설명서
  text: Datadog Pipelines 살펴보기
processor_type: string-builder-processor
title: 문자열 빌더 프로세서
---
## 개요 {#overview}

문자열 빌더 프로세서를 사용해 제공된 템플릿의 결과를 포함한 로그에 새 특성을 추가합니다(공백 또는 특수 문자 없이). 이렇게 하면 서로 다른 특성이나 원시 문자열을 특성 한 개로 집계할 수 있습니다.

템플릿은 원시 텍스트 및 `%{attribute_path}` 구문이 포함된 블록으로 정의됩니다.

**참고**:

* 이 프로세서는 블록에 값 또는 값 배열이 있는 속성만 허용합니다(아래 UI 섹션의 예 참조).
* 속성을 사용할 수 없는 경우(개체 또는 개체 배열), 선택에 따라 빈 문자열로 대체하거나 연산 전체를 건너뜁니다.
* 대상 속성이 이미 존재하는 경우 템플릿의 결과로 덮어씁니다.
* 템플릿의 결과는 1024자를 초과할 수 없습니다.

## 사용 사례 {#use-cases}
- 문자열 빌더가 `Actor %{usr.email} performed an event %{evt.name}`을 포함하는 속성을 구성하는 GSuite 로그처럼, 사용자와 작업이 포함된 메시지를 표시합니다.
- URL을 재구성하여 외부 애플리케이션으로 더 쉽게 이동할 수 있도록 합니다.


## 설정 {#setup}

[{{< ui >}}Pipelines{{< /ui >}} 페이지][1]에서 문자열 빌더 프로세서를 정의합니다.

{{< img src="logs/log_configuration/processor/stringbuilder_processor.png" alt="문자열 빌더 프로세서" style="width:80%;">}}

다음 로그와 템플릿 `Request %{http.method} %{http.url} was answered with response %{http.status_code}`을 사용하여 결과를 반환합니다. 예를 들면 다음과 같습니다.


```json
{
  "http": {
    "method": "GET",
    "status_code": 200,
    "url": "https://app.datadoghq.com/users"
  },
  "array_ids": [123, 456, 789],
  "array_users": [
    {"first_name": "John", "last_name": "Doe"},
    {"first_name": "Jack", "last_name": "London"}
  ]
}
```

다음을 반환함:

```text
Request GET https://app.datadoghq.com/users was answered with response 200
```

**참고**: `http`은 개체이므로 블록에서 사용할 수 없지만(`%{http}` 실패), `%{http.method}`, `%{http.status_code}` 또는 `%{http.url}`은 해당 값을 반환합니다. 블록은 값 배열에서 또는 한 배열 내의 특정 특성에서 사용할 수 있습니다.

* 예를 들어, 블록 `%{array_ids}`을 추가하면 다음이 반환됩니다.

   ```text
   123,456,789
   ```

* `%{array_users}`은 개체 목록이기 때문에 아무것도 반환하지 않습니다. 하지만 `%{array_users.first_name}`는 배열에 포함된 `first_name`의 목록을 반환합니다.

  ```text
  John,Jack
  ```

## 로그의 구문 분석 전후 상태 {#before-and-after-state-of-logs}

{{% collapse-content title="예: 문자열 빌더 프로세서로 읽기 쉬운 메시지 구성" level="h3" %}}

**변경 전:**

```json
{
  "usr": {
    "email": "alice@example.com"
  },
  "evt": {
    "name": "file_deleted"
  },
  "file": {
    "id": "abc123"
  }
}
```

**문자열 빌더 프로세서**

문자열 빌더 프로세서를 만들어 더 읽기 쉬운 요약 메시지를 생성합니다.


**처리 후:**

```json
{
  "usr": {
    "email": "alice@example.com"
  },
  "evt": {
    "name": "file_deleted"
  },
  "file": {
    "id": "abc123"
  },
  "summary": "Actor alice@example.com performed event file_deleted on file abc123"
}
```

이를 통해 대시보드나 워크플로우에서 사용자 대상 감사 메시지를 훨씬 쉽게 필터링, 검색 및 표시할 수 있습니다.

{{% /collapse-content %}}


## API {#api}

다음 문자열 빌더 프로세서 JSON 페이로드와 함께 [Datadog Log Pipeline API 엔드포인트][2]를 사용합니다.

```json
{
  "type": "string-builder-processor",
  "name": "<PROCESSOR_NAME>",
  "is_enabled": true,
  "template": "<STRING_BUILDER_TEMPLATE>",
  "target": "<TARGET_ATTRIBUTE>",
  "is_replace_missing": true
}
```

| 파라미터            | 유형    | 필수 | 설명                                                                                                                                       |
|----------------------|---------|----------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| `type`               | 문자열  | 예      | 프로세서의 유형입니다.                                                                                                                            |
| `name`               | 문자열  | 아니요       | 프로세서의 이름입니다.                                                                                                                            |
| `is_enabled`         | 부울 | 아니요       | 프로세서가 활성화되었는지 여부이며, 기본값은 `false`입니다.                                                                                          |
| `template`           | 문자열  | 예      | 하나 이상의 속성과 원시 텍스트가 있는 수식입니다.                                                                                               |
| `target`             | 문자열  | 예      | 템플릿의 결과를 포함하는 속성의 이름입니다.                                                                               |
| `is_replace_missing` | 부울 | 아니요       | `true`인 경우, `template`의 누락된 모든 속성을 빈 문자열로 바꿉니다. `false`인 경우 속성이 누락되면 연산을 건너뜁니다. 기본값: `false`. |


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs/pipelines
[2]: /ko/api/v1/logs-pipelines/
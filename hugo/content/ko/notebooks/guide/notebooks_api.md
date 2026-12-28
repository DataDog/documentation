---
description: 노트북을 Markdown 문서로 생성, 읽기, 편집하거나 개별 섹션, 작업 및 위젯을 업데이트하세요.
title: API를 통한 노트북 작업
---
{{< callout url="/help/" header="false" btn_hidden="true" >}}
Notebooks v2 API는 현재 미리 보기 상태이며 변경될 수 있습니다. 피드백이 있으면 [Datadog 지원팀](/help/)에 문의하세요.
{{< /callout >}}

Notebooks v2 API를 사용하여 스크립트, 통합 및 에이전트에서 노트북을 생성하고 유지 관리하세요. 전체 노트북을 Markdown으로 읽고 쓰거나, 정확한 텍스트 편집을 수행하거나, ID를 사용하여 섹션, 작업 또는 위젯을 처리하세요.

v1 및 v2 API는 동일한 노트북에서 작동합니다. 기존 v1 클라이언트는 계속해서 [v1 API][1]를 사용할 수 있습니다. 엔드포인트 스키마, 권한 및 응답 코드에 대해서는 [Notebooks API 참조][1]를 확인하세요. 콘텐츠 구문에 대해서는 [Notebooks Flavored Markdown][2]을 확인하세요.

## 표현 방식 선택 {#choose-a-representation}

서로 다른 HTTP 헤더와 함께 동일한 리소스 URL을 사용하세요.

| 헤더 | 목적 |
| --- | --- |
| `Accept: text/markdown` | H1 제목과 기타 메타데이터를 위한 YAML 프런트매터가 포함된 문서를 읽습니다. |
| `Accept: application/vnd.api+json` | 속성, 관계 및 ID가 포함된 JSON:API 리소스를 읽습니다. |
| `Content-Type: text/markdown` | Markdown 문서 또는 콘텐츠 조각을 작성합니다. |
| `Content-Type: application/json` | JSON 리소스 또는 콘텐츠 작업 요청을 작성합니다. |

요청 및 응답 형식은 독립적입니다. 예를 들어, JSON을 제출하고 Markdown 응답을 요청할 수 있습니다. 리소스 요청에서는 `application/vnd.api+json`도 사용할 수 있으며, JSON 콘텐츠 작업에는 `application/json`이 반드시 필요합니다. JSON 응답과 모든 오류에는 Markdown 요청에 대한 오류를 포함하여 `application/vnd.api+json`이 사용됩니다.

`Accept`이 없으면 응답은 기본적으로 JSON:API 형식으로 제공됩니다. 지원되지 않는 응답 형식에 대해서는 `406`이 반환되고, 요청의 `Content-Type`이 지원되지 않거나 누락된 경우에는 `415`이 반환됩니다.

## 노트북 생성 및 읽기 {#create-and-read-a-notebook}

예제에서는 API 키와 애플리케이션 키를 사용합니다. 환경에 `DD_API_KEY`와 `DD_APP_KEY`을 설정하세요. 애플리케이션 키에는 노트북에 대한 액세스 권한과 함께 읽기용 `notebooks_read` 및 쓰기용 `notebooks_write`이 필요합니다. 다른 인증 옵션은 [Authentication][3]을 참조하세요.

`notebook.md` 생성:

```markdown
---
tags:
  - "service:checkout"
time:
  live_span: 1h
---

# Checkout latency investigation

## Findings

Latency increased after the deploy.

## Next steps

- [ ] Check database connection wait time
```

문서를 API로 보내세요.

```shell
curl --request POST 'https://api.{{< region-param key="dd_site" >}}/api/v2/notebooks' \
  --header "DD-API-KEY: ${DD_API_KEY}" \
  --header "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  --header 'Content-Type: text/markdown' \
  --header 'Accept: application/vnd.api+json' \
  --data-binary @notebook.md
```

성공적인 생성은 `201`, 전체 노트북, 그리고 `Location` 헤더를 반환합니다. JSON 응답에서 `data.id`을 저장하세요. 후속 예제에서 `<NOTEBOOK_ID>`을 해당 ID로 바꾸세요.

노트북을 Markdown으로 읽으세요.

```shell
curl 'https://api.{{< region-param key="dd_site" >}}/api/v2/notebooks/<NOTEBOOK_ID>' \
  --header "DD-API-KEY: ${DD_API_KEY}" \
  --header "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  --header 'Accept: text/markdown'
```

### 제목 및 메타데이터 {#titles-and-metadata}

전체 문서 Markdown 응답은 선택적 프런트매터로 시작하며, 그 뒤에 노트북 제목이 포함된 H1이 옵니다. JSON `attributes.markdown`에는 동일한 H1이 포함되며, `attributes.title`은 동일하게 저장된 제목을 나타냅니다. 제목 H1은 노트북 본문의 섹션이 아닙니다.

전체 문서 쓰기는 선행 H1을 제목으로 사용합니다. 이후의 제목은 노트북 제목과 같더라도 본문에 남습니다. 조각 추가 및 섹션 교체 시 모든 제목이 본문 콘텐츠로 유지됩니다.

생성 시에는 H1의 제목, 명시적 JSON `title`, 또는 선행하는 비어 있지 않은 H1이 없을 경우 비어 있지 않은 프런트매터 `title`가 필요합니다. 비어 있는 H1과 비어 있는 프런트매터 제목은 없는 것으로 간주합니다. 제목이 제공되지 않은 업데이트는 기존 제목을 유지합니다. 명시적 JSON `title: ""`은 의도적으로 이를 지웁니다.

JSON 요청이 `title`와 문서 제목을 모두 제공하는 경우, 생성 시 두 값이 일치해야 합니다. 업데이트 시, 하나만 저장된 제목과 일치하면 다른 값이 우선합니다. 둘 다 서로 다른 값으로 변경되면 요청은 `422`을 반환합니다. 이 비교는 오래된 쓰기(stale-write) 보호를 제공하지 않습니다.

콘텐츠를 대체하지 않고 메타데이터를 업데이트하려면 JSON과 함께 `PATCH /api/v2/notebooks/<NOTEBOOK_ID>`을 사용하세요.

```json
{
  "data": {
    "type": "notebooks",
    "id": "<NOTEBOOK_ID>",
    "attributes": {
      "tags": ["service:checkout", "team:payments"]
    }
  }
}
```

생략된 속성은 변경되지 않은 상태로 유지됩니다. 전체 문서 Markdown PATCH는 본문을 대체하고 제공된 프런트매터 메타데이터를 적용합니다. 읽기 전용 프런트매터는 무시되며, 알 수 없는 쓰기 가능 필드는 거부됩니다. JSON 리소스 쓰기 시 메타데이터를 속성으로 제공하세요. 본문 전용 클라이언트는 아래의 콘텐츠 작업을 사용해야 합니다.

## 콘텐츠 작업 선택 {#choose-a-content-operation}

문서 변경 사항을 `POST /api/v2/notebooks/<NOTEBOOK_ID>/content`로 전송하세요.

| 작업 | 용도 | JSON `data` |
| --- | --- | --- |
| `append` | 노트북이나 섹션의 끝, 즉 하위 항목 뒤에 콘텐츠를 추가합니다. | `{"markdown":"More notes."}` |
| `replace` | 전체 문서나 섹션 하위 트리를 대체합니다. | `{"markdown":"## Findings\n\nUpdated notes."}` |
| `edit` | 정확히 일치하는 기존 텍스트를 대체하며, 선택적으로 섹션 내에서 수행할 수 있습니다. | `{"old_text":"before","new_text":"after"}` |
| `remove` | 본문을 지우거나 섹션 하위 트리를 제거합니다. | `data`을 생략하세요. |

JSON 요청에는 `operations` 배열이 포함됩니다. 하나의 추가, 교체 또는 제거 작업이나 1~100개의 편집으로 구성된 순차적 배치를 제공하세요. 혼합 배치 및 다중 비편집 작업은 거부됩니다. 각 작업은 고유한 섹션 범위를 가질 수 있습니다.

모든 성공적인 콘텐츠 요청은 `200`과 섹션 범위 요청, 삭제 및 no-op을 포함한 전체 결과 노트북을 반환합니다. 해당 응답을 쓰기 결과로 사용하세요. 작업 및 위젯 업데이트는 대신 업데이트된 작업 또는 위젯을 반환합니다.

전체 문서 교체 및 편집에는 제목 H1이 포함되므로 이를 변경하면 노트북 이름이 바뀔 수 있습니다. 추가 및 섹션 범위 작업은 제목을 유지합니다. 콘텐츠 작업은 다른 노트북 메타데이터를 변경하지 않습니다.

### 콘텐츠 추가 {#append-content}

```shell
curl --request POST 'https://api.{{< region-param key="dd_site" >}}/api/v2/notebooks/<NOTEBOOK_ID>/content' \
  --header "DD-API-KEY: ${DD_API_KEY}" \
  --header "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  --header 'Content-Type: application/json' \
  --header 'Accept: text/markdown' \
  --data '{"operations":[{"op":"append","data":{"markdown":"## Update\n\nThe rollback reduced latency."}}]}'
```

단일 작업에서도 Markdown을 사용할 수 있습니다. 명시적인 `op` 쿼리 매개변수를 설정하고 조각을 본문으로 보내세요.

```shell
curl --request POST 'https://api.{{< region-param key="dd_site" >}}/api/v2/notebooks/<NOTEBOOK_ID>/content?op=append' \
  --header "DD-API-KEY: ${DD_API_KEY}" \
  --header "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  --header 'Content-Type: text/markdown' \
  --header 'Accept: text/markdown' \
  --data-binary @update.md
```

JSON 요청의 경우 작업 필드를 본문에 넣으세요. Markdown 요청의 경우 쿼리에 넣으세요. JSON 작업과 작업 관련 쿼리 매개변수를 결합하면 값이 일치하더라도 `400`이 반환됩니다. 쿼리 값을 URL 인코딩하고 각 매개변수를 한 번씩 제공하세요.

### 정확한 텍스트 편집 수행 {#make-exact-text-edits}

기존 단락의 일부를 변경할 때는 편집을 사용하세요.

```json
{
  "operations": [
    {
      "op": "edit",
      "data": {
        "old_text": "Latency increased after the deploy.",
        "new_text": "Latency returned to normal after the rollback.",
        "expected_match_count": 1
      }
    }
  ]
}
```

일치는 문자 그대로이며, 대소문자를 구분하고, 중첩되지 않습니다. 공백이나 유니코드를 정규화하거나 정규식을 해석하지 않습니다. `old_text`은 비어 있지 않아야 합니다. 비어 있는 `new_text`은 일치 항목을 삭제합니다. `expected_match_count`은 기본값이 `1`이며 양의 정수여야 합니다. 모든 일치 항목은 개수가 예상 값과 같을 때만 대체됩니다.

배치에서는 나중에 수행되는 편집에 이전 편집의 결과가 반영됩니다. 배치는 원자적입니다. 편집이나 최종 유효성 검사가 실패하면 변경 사항이 저장되지 않습니다. 문서 크기 및 처리 제한으로 인해 편집이 100개 미만인 배치도 `413` 오류로 거부될 수 있습니다. 병렬 요청은 한 배치의 순서나 원자성을 제공하지 않습니다.

선택 사항인 요청 전체 `reasoning: {"explanation":"Correct the confirmed recovery time."}`은 문서에 설명을 추가하지 않고 콘텐츠가 변경된 이유를 기록합니다. 설명은 Markdown을 허용하며 1,000자 제한이 있습니다. `operations`과 함께 제공하세요. Markdown 요청에는 근거가 포함되지 않습니다.

### 섹션 내에서 작업 {#work-within-a-section}

섹션 ID를 찾으려면 `GET /api/v2/notebooks/<NOTEBOOK_ID>/sections`을 JSON으로 읽으세요. 한 섹션을 읽으려면 `/sections/<SECTION_ID>`을 가져오세요. ID는 문서 노드를 식별하며 제목 텍스트가 변경되어도 바뀌지 않습니다.

섹션을 바꾸려면 반환된 ID를 사용하세요.

```json
{
  "operations": [
    {
      "op": "replace",
      "scope": {"type": "notebook_sections", "id": "<SECTION_ID>"},
      "data": {"markdown": "## Findings\n\nThe rollback restored normal latency."}
    }
  ]
}
```

비어 있지 않은 섹션 대체 내용은 제목으로 시작해야 합니다. 첫 번째 제목은 선택한 섹션의 ID를 유지합니다. 대체 내용이 비어 있거나 공백만 있으면 해당 섹션이 제거됩니다. 제목 수준을 변경하면 주변 계층 구조가 재구성될 수 있으므로 응답에 전체 노트북이 포함됩니다.

편집 시 동일한 `scope`을 사용하여 일치 여부 확인과 일치 항목 수 계산을 해당 섹션으로 제한합니다. 사용할 수 없는 범위를 요청하면 오류가 반환되며, 서버는 요청 범위를 전체 문서로 확장하지 않습니다. 마크다운 요청의 경우 `scope[type]=notebook_sections`와 `scope[id]=<SECTION_ID>`을 모두 URL 인코딩된 쿼리 매개변수로 제공합니다.

범위를 생략하면 전체 문서를 대상으로 합니다. 명시적인 `notebooks` 범위는 ID가 노트북 URL과 일치할 때 동일하게 작동합니다.

## 작업 및 위젯 읽기 및 업데이트 {#read-and-update-tasks-and-widgets}

작업 상태 및 위젯 정의에는 구조화된 리소스를 사용합니다.

| 리소스 | 읽기 | 업데이트 |
| --- | --- | --- |
| 섹션 | `GET /sections` 또는 `/sections/<SECTION_ID>` | 범위가 지정된 콘텐츠 작업을 사용합니다. |
| 작업 | `GET /tasks` 또는 `/tasks/<TASK_ID>` | `PATCH /tasks/<TASK_ID>`을 `text`, `checked` 또는 둘 다와 함께 사용합니다. |
| 위젯 | `GET /widgets` 또는 `/widgets/<WIDGET_ID>` | `PATCH /widgets/<WIDGET_ID>`를 `definition`, `graph_size`, `time` 또는 `split_by`과 함께 사용합니다. |

경로는 `/api/v2/notebooks/<NOTEBOOK_ID>`을 기준으로 합니다. 리소스 PATCH 요청은 일치하는 ID, 리소스 유형(`notebook_tasks` 또는 `notebook_widgets`), `attributes`이 포함된 JSON:API `data` 객체를 사용합니다.

위젯 정의는 [대시보드 위젯 스키마][4]를 사용합니다. 제공된 `definition` 값은 전체 정의를 대체하므로 유지해야 할 필드를 보존합니다. 위젯 제목은 `definition.title`에 속합니다. 직렬화된 마크다운 펜스를 편집하는 대신 구조화된 위젯 엔드포인트를 사용하여 그래프를 변경합니다.

JSON 노트북 GET에 `?include=sections,tasks,widgets` 값을 추가하여 한 번의 응답으로 관련 리소스를 가져옵니다. 섹션 마크다운은 `fields[notebook_sections]`을 통해 선택적으로 사용할 수 있으며, 필드 선택에 대해서는 API 참조를 확인하세요. 마크다운 응답에서는 `include` 값이 무시됩니다. 섹션 목록 및 작업 목록 마크다운은 변경 내용을 다시 적용하기 위한 형식이 아니라 보고서입니다. 독립형 위젯 리소스는 JSON을 사용합니다.

## 충돌 및 불확실한 쓰기 처리 {#handle-conflicts-and-uncertain-writes}

보호된 편집에서는 최신 저장 문서의 내용과 정확히 일치하는지 확인합니다. 일치 항목 수 불일치, 누락된 섹션 또는 충돌하는 지속성 변경은 `409` 오류를 반환할 수 있습니다. 최신 상태를 읽고 오류에 포함된 `code` 및 `source` 값을 검사한 다음, 재시도하기 전에 의도한 편집을 조정합니다. 더 긴 정확히 일치하는 문자열이나 섹션 범위를 사용하여 모호한 일치 항목을 해결합니다.

요청 멱등성은 보장되지 않습니다. 성공적인 쓰기 작업 이후에 응답이 손실될 수 있습니다. 변경 작업을 반복하기 전에 노트북을 읽고 현재 상태를 확인합니다. 무분별하게 재시도하면 노트북이나 추가된 텍스트가 중복되거나 편집이 두 번 적용될 수 있습니다. 정확히 일치하는 가드만으로는 모든 편집을 안전하게 반복할 수 없습니다.

쓰기 작업은 기본적으로 위젯을 엄격하게 검증합니다. 호출자에게 지원되는 경우, `Prefer: handling=lenient`을 사용하면 복구 가능한 유효하지 않은 위젯을 플레이스홀더로 유지할 수 있습니다. `Preference-Applied: handling=lenient` 값은 해당 설정이 적용되었음을 확인해 줍니다. JSON의 `meta.warnings` 값이나 마크다운 프런트매터의 `warnings` 값을 검사하고, 보존된 위젯 정의를 복구한 다음, 다시 읽어 경고가 사라졌는지 확인합니다. 경고는 이전에 저장된 잘못된 위젯을 설명할 수도 있습니다.

[1]: /ko/api/latest/notebooks/
[2]: /ko/notebooks/notebooks_flavored_markdown/
[3]: /ko/api/latest/authentication/
[4]: /ko/dashboards/widgets/
---
description: Markdown, 위젯 블록, 표, 링크 및 노트북 메타데이터를 사용하여 노트북 콘텐츠를 작성하고 보존합니다.
title: Notebooks 전용 Markdown
---
Notebooks 전용 Markdown은 Datadog 노트북을 읽고, 쓰고, 편집하기 위한 Markdown 형식입니다. 이는 노트북 콘텐츠용 인코딩을 추가하여 [GitHub Flavored Markdown (GFM)][3]을 확장합니다. 또한 노트북 편집기가 Markdown 구조를 보존할 수 없을 때 콘텐츠가 어떻게 변경되는지 정의합니다.

Agent로 노트북 콘텐츠를 생성하거나, 통합을 구축하거나, Notebooks API에서 반환된 Markdown을 편집할 때 이 참조를 사용하세요.

API 인증, 콘텐츠 작업, 섹션 범위 및 오류 처리에 대해서는 [API를 통한 노트북 작업][1]을 참조하세요. Notebooks v2 API는 미리 보기 상태이며 변경될 수 있습니다.

## 여기서 시작 {#start-here}

대부분의 생성된 노트북에는 일반 Markdown으로 충분합니다:

```markdown
# Checkout latency investigation

Latency increased after the latest deploy. **Errors are unchanged.**

## Next steps

- [x] Compare latency before and after the deploy
- [ ] Check database connection wait time

| Signal          | Observation |
| --------------- | ----------- |
| Request latency | Increased   |
| Error rate      | Unchanged   |

> [!NOTE] Scope
> This investigation covers production traffic.

See the [runbook](https://example.com/runbooks/checkout).
```

전체 노트북의 Markdown에는 JSON API 응답에 포함된 경우에도 제목이 맨 앞의 H1으로 포함됩니다. Markdown 내보내기 및 `text/markdown` API 페이로드에는 [YAML frontmatter][2]로 노트북 메타데이터도 포함됩니다.

이 가이드의 예제는 디코딩된 Markdown을 보여줍니다. JSON 내에서 전송할 때는 JSON 직렬화 도구를 사용하여 줄 바꿈, 따옴표 및 백슬래시를 이스케이프 처리합니다. Markdown 이스케이프와 JSON 이스케이프는 별도의 단계입니다.

## Markdown 호환성 {#markdown-compatibility}

제목, 강조, 취소선, 코드, 링크, 이미지, 목록, 작업 목록, 블록 인용구, 주제 구분선 및 파이프 표의 기본 구문에는 [GFM 사양][3]을 사용합니다. 이 가이드의 규칙은 노트북별 확장 및 정규화에 대해 설명합니다.

Notebooks는 일부 GFM 구조를 정규화합니다. 표 셀, 중첩된 블록, 단락 간격 및 자동 링크에는 특정 동작이 있습니다. 원시 HTML은 지원되고 정리된 구조로 제한됩니다. GFM 사양 외부의 GitHub 기능은 GFM 호환성에 의해 암시되지 않습니다.

왕복 변환의 목표는 읽기 쉬운 콘텐츠와 지원되는 구조를 보존하는 것입니다. 내보내기는 구분 기호, 들여쓰기, 참조 레이블, URL 이스케이프 또는 표 구문을 변경할 수 있습니다. 바이트 단위의 동일성을 기대하기보다는 의미와 지원되는 구조를 비교합니다.

## 텍스트, 간격 및 코드 {#text-spacing-and-code}

제목은 1단계에서 6단계까지 지원합니다. 글머리 기호 목록, 번호 매기기 목록 및 작업 목록은 편집기에서 목록을 허용하는 위치에서 중첩을 지원합니다. 번호 매기기 목록은 반복되거나 건너뛴 번호를 포함해 각 항목에 적힌 번호를 보존합니다. 다른 Markdown 렌더러는 연속된 번호를 표시할 수 있습니다.

강제 줄 바꿈을 하려면 줄 끝에 백슬래시를 사용합니다. 다음 줄이 바로 아래에 나타납니다:

```markdown
First line.\
Second line.
```

새 단락을 시작하려면 빈 줄을 남겨 둡니다:

```markdown
First paragraph.

Second paragraph.
```

동일한 간격 규칙이 표 셀 내부에도 적용됩니다.

인라인 코드와 일반 펜스 코드는 내용을 그대로 유지합니다. 내용에 연속해서 나오는 백틱의 개수보다 긴 펜스를 사용합니다. 언어 식별자는 내보낼 때 정규화될 수 있습니다.

`dd-widget`, `mermaid` 및 `logs`은 [예약된 펜스 식별자][4]입니다. 이들은 노트북 콘텐츠 유형을 선택하므로 관련 없는 코드에 대한 일반적인 구문 강조 레이블로 사용하지 않습니다.

`md` 및 `markdown` 펜스는 모두 리터럴 Markdown 소스를 나타내며 `markdown` 펜스로 내보내집니다. 레거시 코드 블록은 편집 가능한 코드로 정규화되며, 레거시 Markdown 위젯은 일반 문서 콘텐츠로 내보내집니다.

## 링크, 칩 및 카드 {#links-chips-and-cards}

원하는 동작에 따라 링크 구문을 선택합니다.

| 입력                                        | 노트북 동작                                            |
| -------------------------------------------- | ------------------------------------------------------------ |
| `[Runbook](https://example.com/runbook)`     | 일반 링크.                                               |
| `[https://example.com](https://example.com)` | 레이블이 URL인 경우에도 일반 링크.             |
| 참조 링크 또는 HTML `<a>` 요소    | 일반 링크.                                               |
| `<https://example.com>`                      | 대상이 지원되는 경우 칩 또는 카드에 적합합니다. |
| 그대로 적은 URL `https://example.com`                   | 동일한 자동 변환 대상입니다.                  |
| 코드 내부의 URL                            | 리터럴 코드.                                                |

적합한 자동 URL은 텍스트 내에서 칩이 됩니다. 단락의 유일한 콘텐츠이고 포함하는 구조가 카드 사용을 허용할 때 카드가 될 수 있습니다. 제목, 목록 항목, 표 셀은 칩을 유지합니다. 콘텐츠는 카드를 위한 공간을 만들기 위해 컨테이너 밖으로 이동되지 않습니다.

명시적 링크는 전체 단락을 차지할 때도 링크로 유지됩니다. 멘션, 날짜, 드롭다운, 작업 버튼에 대해 문서화된 노트북 인코딩은 예외입니다. 해당 대상은 노트북 콘텐츠를 식별하며 일반 링크보다 먼저 인식됩니다.

내보낸 칩과 카드는 `<URL>`를 사용합니다. 상대 URL과 같이 자동 링크 구문을 사용할 수 없는 대상은 `[URL](URL)`으로 내보내지고 일반 링크로 다시 가져와집니다. 리치 링크 재구성을 위해서는 리졸버가 필요하며, 지원되지 않는 대상은 링크로 유지됩니다.

링크 레이블을 Markdown으로 이스케이프 처리합니다. 대상에서는 공백과 꺾쇠괄호를 정규화하고 괄호와 백슬래시를 이스케이프 처리합니다. 문자 참조 디코딩을 방지하려면 리터럴 `&copy;`을 `&amp;copy;`로 작성하고, `&page=2`과 같은 일반 쿼리 구분 기호는 변경하지 않습니다. Markdown 이스케이프 처리 전에 개별 쿼리 값을 URL 인코딩합니다.

이전 내보내기는 다르게 정규화될 수 있습니다. 이전에 `[URL](URL)` 형식으로 인코딩된 칩이 링크로 바뀔 수 있습니다. 대상과 읽기 가능한 콘텐츠는 표시 형식이 변경되더라도 유지되어야 합니다.

## 표 {#tables}

모든 행의 셀 개수가 동일하고, 첫 번째 행의 모든 셀이 헤더이며, 이후 행이 일반 셀인 경우 파이프 표를 사용합니다. 각 셀에는 줄 바꿈이나 명시적인 열 너비가 없는 단락이 하나 포함되어야 합니다.

```markdown
| Service  | Status        |
| -------- | ------------- |
| checkout | Investigating |
| payments | Healthy       |
```

코드 범위 및 URL 내부를 포함하여 리터럴 파이프를 `\|`로 이스케이프 처리합니다. 빈 셀은 빈 상태로 유지됩니다. 반복되는 공백만으로는 HTML이 필요하지 않습니다.

더 풍부한 구조를 위해서는 셀 내부에 Markdown을 포함한 HTML 표 태그를 사용합니다.

```markdown
<table>
<tr>
<td colwidth="120">

Checkout

</td>
<td colwidth="180">

**Investigation notes**

Latency increased after the deploy.

</td>
</tr>
</table>
```

표 셀 내부의 Markdown 주변에는 빈 줄을 유지합니다. 이를 통해 HTML 표 태그 사이에서 Markdown 구문 분석을 재개할 수 있습니다.

헤더 셀에는 `th`을 사용하고 일반 셀에는 `td`를 사용합니다. `colwidth="120"`와 같이 `colwidth`을 사용하여 개별 셀의 너비를 픽셀 단위로 설정합니다. 표 캡션은 표 바로 앞의 일반 텍스트가 됩니다.

표 셀에는 인라인 서식이 지정된 단락이 포함됩니다. 셀 내부의 목록, 제목, 인용문 및 중첩된 표는 읽기 순서에 따라 별도의 단락으로 평면화됩니다. 해당 텍스트와 지원되는 인라인 서식은 유지되지만, 블록 형식은 유지되지 않습니다. 코드 블록은 빈 줄을 포함하여 줄당 하나의 인라인 코드 단락이 됩니다. 가로 구분선은 빈 단락이 됩니다.

## 콜아웃 및 하이라이트 {#callouts-and-highlights}

콜아웃은 [GitHub 알림][5]에서 사용하는 `[!TYPE]` 블록 인용 구문을 사용합니다. Notebooks는 `TARGET`, `CHECK`, `QUESTION`, `PENDING` 유형을 추가하고 마커 라인에 선택적 레이블을 지원합니다:

```markdown
> [!WARNING] Before restarting
> Capture the current connection count.
```

인식되는 유형은 `NOTE`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`, `TARGET`, `CHECK`, `QUESTION`, `PENDING`입니다. 레이블에서 HTML처럼 보이는 텍스트를 이스케이프 처리합니다. 콜아웃이나 블록 인용 내부의 목록은 별도의 인용 단락이 됩니다.

하이라이트는 HTML `mark` 요소를 사용합니다:

```html
<mark data-highlight-color="yellow">Check this before the deploy.</mark>
```

지원되는 색상은 `blue`, `green`, `red`, `yellow`, `purple`입니다. 색상이 누락되면 기본값은 파란색이며, 잘못된 색상은 하이라이트를 생성하지 않습니다. 내보내기에는 이를 지원하는 렌더러를 위한 배경색 스타일도 포함됩니다. 색상 속성은 노트북의 의미를 전달합니다.

## 멘션 {#mentions}

사용자 및 팀 멘션은 `@` 레이블이 있는 리소스 링크를 사용합니다.

```markdown
[@handle](https://app.datadoghq.com/organization-settings/users?user_id=USER_ID)
[@team-name](https://app.datadoghq.com/organization-settings/teams?team_id=TEAM_ID)
```

예시 출처를 노트북의 [Datadog 사이트][6]로 바꾸고 플레이스홀더 ID를 실제 ID로 바꾸세요. 대상에는 식별 정보가 담겨 있습니다. 표시 이름이나 단순한 `@handle`만으로는 멘션을 재구성하기에 충분하지 않으며, 사용자 표시 이름은 내보내기/가져오기를 통해 완전히 보존되지 않습니다.

## 예약된 펜스 블록 {#reserved-fenced-blocks}

예약된 블록을 문서 수준에 배치하세요. 이들은 지원되는 위치에서만 노트북 위젯을 재구성합니다. 지원되지 않는 중첩 구조 내부에서 해당 페이로드는 일반 코드나 블록이 허용되지 않는 곳의 인라인 코드 단락으로 유지됩니다.

### 위젯 {#widgets}

`dd-widget` 펜스에는 JSON 위젯 엔벨로프가 포함되어 있습니다. 문서 API V2 출력에는 `id`, `definition` 및 적용 가능한 `graph_size`, `time`, `split_by` 필드가 포함됩니다.

예를 들어, 이 블록을 사용하여 편집 가능한 CPU 사용량 그래프를 추가하세요.

````markdown

```dd-widget
{
  "definition": {
    "type": "timeseries",
    "title": "CPU usage",
    "requests": [
      {
        "q": "avg:system.cpu.user{*}",
        "display_type": "line"
      }
    ]
  },
  "graph_size": "m"
}
```
````

API가 ID를 할당할 수 있도록 새 위젯에서는 `id`을 생략하세요. 반환된 위젯을 편집할 때는 변경하지 않는 ID 및 페이로드 필드를 보존하세요. [위젯 스키마][7]를 사용하여 새 정의를 구성하고 새 ID에 대한 수신 API의 규칙을 따르세요. 보존된 잘못된 정의는 여전히 잘못된 상태입니다.

위젯을 참조하는 마크다운과 위젯 엔벨로프를 함께 유지하세요. 다음 사용자가 편집 가능한 그래프를 필요로 한다면 위젯을 스크린샷으로 대체하지 마세요.

### Mermaid 다이어그램 {#mermaid-diagrams}

````markdown

```mermaid
graph LR
  Checkout --> Database
```
````

펜스와 다이어그램 소스는 노트북 콘텐츠로 유지됩니다. 다른 마크다운 렌더러는 소스를 코드로 표시할 수 있습니다.

### 저장된 로그 {#saved-logs}

`logs` 펜스에는 저장된 로그 이벤트 하나에 대한 JSON 객체가 포함되어 있습니다. 메시지, 타임스탬프, 상태, 태그, 속성, 선택적 `fetchEventId` 및 인식하지 못하는 필드를 포함한 모든 필드를 보존하세요. 저장된 스냅샷은 원본 로그의 보존 기간이 끝난 후에도 계속 볼 수 있습니다. 형식이 잘못된 JSON은 리터럴 코드로 계속 표시됩니다.

## 이미지 및 그래프 미리보기 {#images-and-graph-previews}

마크다운 이미지는 링크로 래핑된 이미지를 포함하여 인라인 또는 참조 구문을 사용할 수 있습니다.

```markdown
![Connection count](https://example.com/connection-count.png)

[![Graph preview](https://example.com/preview.png)](https://example.com/share)
```

두 번째 예시는 링크된 미리보기의 형태를 보여줍니다. 그래프를 재구성하려면 지원되는 Datadog 공유 URL이 필요합니다. 브라우저 그래프 내보내기는 일반적으로 이 형식을 사용합니다. 미리보기 이미지만으로는 편집 가능한 위젯을 재구성할 수 없습니다. 브라우저에서 가져올 때 문서 수준 단락에 단독으로 있는 지원되는 자동 공유 URL을 위젯으로 확장할 수도 있습니다. 명시적인 공유 링크는 링크로 유지됩니다.

이미지 위젯을 브라우저에서 내보내면 끝에 data-URI 참조가 포함될 수 있습니다. 문서 API 이미지 위젯은 `dd-widget`을 사용합니다. 이미지 표현은 호출자와 캡션, 크기 조정, 제목 또는 보존해야 하는 포함된 링크에 따라 다릅니다.

**배치:** 추출된 이미지와 링크된 미리보기는 원본 순서에 따라 해당 이미지나 미리보기를 포함하는 단락, 제목, 목록, 표 또는 인용/콜아웃 블록 전체 뒤에 배치됩니다. 주변 텍스트, 표 구조 및 작성자가 넣은 빈 단락은 그대로 유지됩니다. 이미지 추출로 비워진 독립형 단락만 제거됩니다.

**첨부 파일 처리:** 새로운 인라인 이미지 바이트는 첨부 파일로 저장됩니다. MCP를 포함한 API 쓰기는 문서를 저장하거나 완료된 콘텐츠를 반환하기 전에 보류 중인 이미지를 확인하고 새로운 첨부 파일 업로드를 완료합니다. 업로드에 실패하면 쓰기 작업이 진행되지 않습니다. 원격 URL은 서버에서 참조로 유지됩니다.

API 쓰기는 4 MiB보다 작은 비어 있지 않은 base64 PNG, JPEG 또는 GIF 소스를 허용합니다. 여기에는 이미지 위젯 `definition.url` 및 `definition.url_dark_theme`이 포함됩니다. 중복된 소스는 별도의 배치 및 메타데이터를 유지하면서 업로드를 공유할 수 있습니다. 브라우저 붙여넣기는 업로드 전에 보류 중인 이미지를 삽입하며, 파일 가져오기는 업로드가 완료될 때까지 기다립니다.

## 날짜, 드롭다운 및 작업 {#dates-dropdowns-and-actions}

내보내기에는 날짜, 드롭다운 및 작업을 인코딩하는 링크가 포함될 수 있습니다. 반환된 콘텐츠를 편집할 때 이러한 링크를 유지하세요. 내보내기를 편집할 때 아래 형식을 유지하세요. 해당 탐색 동작은 지원되는 API 계약이 아니므로 새 콘텐츠의 URL 템플릿으로 사용하지 마세요.

이 표에서 `TIMESTAMP`, `TEMPLATE_ID`, `OPTION_ID` 및 `…`은 노트북이나 호출자가 제공한 값을 나타냅니다. 이것들은 형식 스케치이며 완전한 페이로드가 아닙니다.

| 콘텐츠 | 인코딩 | 필수 컨텍스트 및 대체 |
| ------------------------ | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 날짜 또는 날짜/시간 | `[label](?start=TIMESTAMP&hasTime=true)`                                                     | `start`은 UNIX 에포크 이후의 밀리초 단위입니다. `hasTime=false`은 날짜만 의미합니다. 레이블은 내보내는 사용자의 시간대를 반영할 수 있습니다. 그것으로부터 타임스탬프를 추론하지 마세요. |
| 드롭다운 | `[label](#dropdown:TEMPLATE_ID/OPTION_ID)`                                                   | 메타데이터에 일치하는 드롭다운 템플릿이 필요합니다. 알 수 없는 템플릿은 연결되지 않은 레이블 텍스트가 되며, 누락되었거나 잘못된 옵션은 첫 번째 옵션으로 정규화될 수 있습니다.   |
| 시간 범위 작업 | `[label](?type=timeframeAction&start=…&end=…&paused=…&mode=…&color=…&buttonText=…)`          | 쿼리 필드에 구성이 포함됩니다. 선택적 필드가 없으면 가져오기 기본값이 사용됩니다.                                                                                          |
| 템플릿 변수 작업 | `[label](?type=templateVarAction&tvarName=…&tvarValues=…&tvarValues=…&color=…&buttonText=…)` | 반복된 `tvarValues` 항목에는 선택값이 포함됩니다. 모든 값을 보존하세요.                                                                                                           |

드롭다운은 참조 링크를 사용할 수도 있습니다.

```markdown
Status: [Investigating][dropdown-1]

[dropdown-1]: #dropdown:TEMPLATE_ID/OPTION_ID
```

조각을 복사할 때 참조 정의를 포함하거나 인라인 형식을 사용하세요. 어떤 형식이든 여전히 드롭다운 템플릿이 필요합니다. `dropdown-1`와 같은 참조 레이블은 안정적인 식별자가 아니며, 대상에 식별 정보가 담겨 있습니다.

## 댓글 및 인시던트 콘텐츠 {#comments-and-incident-content}

댓글 앵커는 댓글 포함을 지원하는 워크플로에서 내보내기와 가져오기 모두 명시적으로 선택해야 합니다.

```html
<mark data-comment-id="COMMENT_ID">Anchored text</mark>
<mark data-comment-id="COMMENT_ID" data-comment-status="resolved"
    >Resolved text</mark
>
```

댓글을 포함하지 않으면 텍스트는 앵커 없이 유지됩니다. 이 주석에는 댓글 본문, 작성자 또는 토론 기록이 포함되어 있지 않습니다. 지원되는 워크플로를 통해 앵커를 전달할 때는 ID를 유지하세요. 앵커만으로는 토론이 생성되지 않습니다.

인시던트 위젯과 후속 조치 목록에는 각각 전용 링크 형태와 스냅샷 형태가 있습니다. API 출력은 이를 인시던트 링크로 인코딩할 수 있습니다. 브라우저 내보내기에는 요약 표나 인시던트별 `link_type` 식별자가 포함된 인용 작업 목록이 포함될 수 있습니다. 재구성은 URL 및 문서화된 형태에 따라 다릅니다. 재구성된 인시던트 콘텐츠는 내보낸 요약의 고정된 사본이 아니라 실시간으로 갱신되는 콘텐츠입니다. 내보내기를 편집할 때는 이러한 형태를 그대로 유지하세요.

## 임베디드 마크업 {#embedded-markup}

여러 단락이나 명시적인 열 너비가 있는 [서식 있는 표][8]에는 HTML을 사용하고, 셀 내부에는 Markdown을 유지하세요. 지원되지 않는 HTML 태그는 리터럴 텍스트로 처리됩니다.

## 메타데이터 {#metadata}

Markdown 내보내기 및 `text/markdown` API 페이로드에는 문서 시작 부분의 `---`로 묶인 YAML 프런트매터 형식의 노트북 메타데이터가 포함됩니다. 메타데이터에는 태그, 시간 범위, 템플릿 변수 및 드롭다운 템플릿이 포함됩니다.

```markdown
---
tags:
    - service:checkout
    - team:payments
time:
    start: '2026-10-22T14:00:00.000Z'
    end: '2026-10-22T15:00:00.000Z'
---

# Checkout latency investigation

## Findings

Latency increased after the latest deploy.
```

Markdown 문서는 닫는 `---` 이후에 시작되며, 노트북 제목에 대한 H1이 포함됩니다. 제목 H1은 JSON `attributes.markdown`에도 포함되며, 저장된 본문의 섹션은 아닙니다. 전체 문서 API 쓰기는 이를 제목으로 사용하며, 조각 추가 및 섹션 교체는 해당 표제를 본문 콘텐츠로 유지합니다. 제목 업데이트 및 프런트매터 제목과의 호환성에 대해서는 [제목 및 메타데이터][9]를 참조하세요.

내보내기에는 `created_by`과 같은 읽기 전용 메타데이터도 포함될 수 있으며, 이는 가져오기 시 무시됩니다.

## Markdown 왕복 확인 {#check-a-markdown-round-trip}

통합이 사용하는 경로를 통해 콘텐츠를 테스트하세요. 브라우저 다운로드, 붙여넣기, 파일 가져오기 및 API 변환은 형식을 공유하지만 위젯, 이미지, 메타데이터 및 링크 해석 방식은 다릅니다.

- 가져오기, 내보내기, 다시 가져오기를 수행하세요. 리터럴 코드와 빈 단락을 포함하여 각 주기 후에 지원되는 콘텐츠와 구조를 확인하세요.
- 명시적 링크가 링크로 유지되는지, 자동 URL이 주변 텍스트를 포함하지 않는지 확인하세요.
- 이스케이프된 파이프, 여러 단락 및 통합이 출력하는 모든 너비가 포함된 표를 포함하세요.
- 위젯 페이로드, 드롭다운 메타데이터 및 참조 정의를 필요한 콘텐츠와 함께 유지하세요.
- 컨텍스트가 누락되거나 지원되지 않는 중첩이 있을 때 문서에 명시된 대체 동작을 확인하세요. 구문 분석에 성공했다고 해서 왕복 변환이 원본을 충실히 재현한다는 뜻은 아닙니다.
- 해결되지 않은 이미지 플레이스홀더와 이식 가능한 인코딩이 없는 콘텐츠를 포함하여 불완전한 변환이 있는지 확인하세요. 문자 그대로의 대체 텍스트는 소스의 구조는 보존하지 못해도 소스 자체는 보존할 수 있습니다.

[1]: /ko/notebooks/guide/notebooks_api/
[2]: #metadata
[3]: https://github.github.io/gfm/
[4]: #reserved-fenced-blocks
[5]: https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#alerts
[6]: /ko/getting_started/site/
[7]: /ko/dashboards/widgets/
[8]: #tables
[9]: /ko/notebooks/guide/notebooks_api/#titles-and-metadata
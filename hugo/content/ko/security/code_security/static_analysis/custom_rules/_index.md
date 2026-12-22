---
algolia:
  tags:
  - static analysis
  - datadog static analysis
  - code quality
  - SAST
  - custom rule
description: 코드의 보안 및 품질을 확인하기 위한 정적 분석 사용자 지정 규칙을 작성합니다.
is_beta: false
title: Static Code Analysis (SAST) 사용자 지정 규칙
---
{{% site-region region="gov,gov2" %}}
<div class="alert alert-warning">
    Code Security는 {{< region-param key="dd_site_name" >}} 사이트에서 지원되지 않습니다.
</div>
{{% /site-region %}}




[Datadog Static Code Analysis][1]를 사용하면 정적 분석 규칙을 사용자 지정 규칙으로 정의할 수 있습니다. 이러한 사용자 지정 규칙을 조직 내에서 공유할 수 있습니다.

## 규칙 구성 {#rule-organization}

SAST 규칙은 규칙 세트 내에서 구성됩니다. 규칙 세트는 규칙의 모음입니다. 제약은 없습니다
규칙 세트 내에서 규칙을 구성하는 방법에는 예를 들어, 특정 언어에 대한 규칙 세트를 원하는 사용자가 있는 반면 카테고리별로 원하는 사용자도 있을 수 있습니다.

규칙 세트의 이름은 문자, 숫자, 하이픈(`-`)만 포함해야 하며 고유해야 합니다. 유효한 규칙 세트 이름의 예는
`python-security`, `cobra-team-checks` 또는 `my-company-security-checks`입니다.

## VS Code 확장 프로그램으로 규칙 작성 {#write-rules-with-the-vs-code-extension}

[Datadog VS Code Extension][6]에는 사용자 지정 규칙을 대화형으로 작성하고 테스트할 수 있는 DDSA Rule Editor가 포함되어 있습니다.

{{< img src="security/code_security/static_analysis/rule-editor-vscode.mp4" alt="VS Code의 DDSA Rule Editor" video=true style="width:100%;" >}}

### 전제 조건 {#prerequisites}

VS Code 마켓플레이스에서 [Datadog VS Code Extension][6]을 설치하고 최신 상태로 유지합니다.

### 편집기 열기 {#open-the-editor}

**새 규칙을 만들려면**, 명령 팔레트({{< ui >}}Cmd+Shift+P{{< /ui >}} / {{< ui >}}Ctrl+Shift+P{{< /ui >}})를 열고 다음을 실행합니다.

```
Datadog: New DDSA Rule
```

**기존 규칙을 편집하려면**, 탐색기에서 `.yaml` 규칙 파일을 마우스 오른쪽 버튼으로 클릭하고 {{< ui >}}Datadog Code Security{{< /ui >}} > {{< ui >}}Open in DDSA Rule Editor{{< /ui >}}를 선택합니다.

[템플릿 저장소](#manage-rules-with-the-template-repository)에는 일치하는 규칙 YAML 파일을 편집기에서 자동으로 여는 `.ddsainclude` 파일이 포함되어 있습니다.

### 편집기 패널 {#editor-panels}

편집기에는 네 개의 패널이 있습니다:

| 패널 | 설명 |
|-------|-------------|
| 왼쪽 상단 | Tree-sitter 쿼리 |
| 오른쪽 상단 | 코드 샘플 및 스캔 결과 |
| 왼쪽 하단 | JavaScript 규칙 로직 |
| 오른쪽 하단 | AST 뷰어 및 콘솔 출력 |

### 규칙 테스트 {#test-your-rule}

작성하는 동안 위반 사항이 코드 샘플 패널에 실시간으로 물결 모양 밑줄로 표시됩니다. 전체 디렉터리에 대해 규칙을 실행하려면 오른쪽 상단 패널의 {{< ui >}}Scan results{{< /ui >}} 탭으로 전환합니다.

### 규칙 메타데이터 {#rule-metadata}

접을 수 있는 사이드바를 통해 내보내기 전에 이름, 설명, 범주, 심각도 및 언어와 같은 규칙 메타데이터를 설정할 수 있습니다.

### 규칙 저장 {#save-your-rule}

- **Cmd/Ctrl+S**: 현재 파일에 저장
- **Shift+Cmd/Ctrl+S**: 새 파일로 저장
- **내보내기 버튼**: 필수 필드의 유효성을 검사하고 YAML 파일로 저장합니다

## 템플릿 저장소로 규칙 관리 {#manage-rules-with-the-template-repository}

Datadog에서 사용자 지정 규칙을 관리하는 대안으로, [datadog-custom-rules-template][5] GitHub 저장소는 사용자 지정 규칙을 코드로 관리하기 위한 Git 기반 워크플로를 제공합니다. 이 기능은 [VS Code 확장 프로그램](#write-rules-with-the-vs-code-extension)과 함께 작동합니다. 확장 프로그램에서 규칙을 작성하고 테스트한 다음 `main`로 푸시하여 Datadog에 자동으로 동기화합니다.

### 시작하기 {#get-started}

1. [datadog-custom-rules-template][5] 저장소에서 **Use this template**을 클릭하여 복사본을 만듭니다.
2. Datadog 자격 증명을 GitHub 보안 비밀(secrets)로 추가합니다. [인증](#authentication)을 참조하세요.
3. `rulesets/my-custom-rules/`의 이름을 바꾸거나 `rulesets/` 아래에 새 규칙 세트 디렉터리를 추가합니다.
4. `main`에 푸시합니다. GitHub Action이 규칙을 자동으로 업로드합니다.

### 인증 {#authentication}

1. GitHub 저장소에서 {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Secrets and variables{{< /ui >}} > {{< ui >}}Actions{{< /ui >}}으로 이동합니다.
2. 세 가지 보안 비밀 추가:
   - `DD_API_KEY` — Datadog API 키입니다.
   - `DD_APP_KEY` — Datadog 애플리케이션 키입니다.
   - `DD_SITE` — [Datadog 사이트][7] 호스트 이름(예: `datadoghq.com`, `datadoghq.eu` 또는 `us3.datadoghq.com`)입니다.

### 동기화 작동 방식 {#how-sync-works}

`main`에 푸시할 때마다 GitHub Action이 `upload.py`를 실행하여 다음 작업을 수행합니다.
- **생성**: 저장소에 새로 추가된 규칙 세트 및 규칙을 생성합니다.
- **업데이트**: 콘텐츠가 변경된 규칙 세트 및 규칙을 업데이트합니다.
- **삭제**: 저장소에서 제거된 규칙 세트 및 규칙을 삭제합니다.

변경된 규칙만 API 호출을 트리거하며, 변경되지 않은 규칙은 건너뜁니다.

수동으로 동기화를 실행하려면 GitHub 저장소에서 {{< ui >}}Actions{{< /ui >}} 탭으로 이동하여 {{< ui >}}Upload Custom Rules{{< /ui >}}를 선택하고 {{< ui >}}Run workflow{{< /ui >}}을 클릭합니다.

### 규칙 파일 형식 {#rule-file-format}

각 규칙 세트 디렉터리에는 `ruleset.yaml`와 각 규칙에 대한 별도의 `.yaml` 파일이 포함되어 있습니다.

**`ruleset.yaml`**

```yaml
name: my-org-custom-rules
short_description: One-line summary
description: Longer description of what this ruleset covers.
```

**규칙 파일**

```yaml
name: your-rule-name
short_description: One-line summary
description: Detailed description.
category: BEST_PRACTICES     # SECURITY | BEST_PRACTICES | CODE_STYLE | ERROR_PRONE | PERFORMANCE
severity: ERROR              # ERROR | WARNING | NOTICE | INFO
language: JAVASCRIPT
tree_sitter_query: <TREE_SITTER_QUERY>    # See Anatomy of a custom rule
code: |-                                  # See Anatomy of a custom rule
  function visit(node, filename, code) { <RULE_LOGIC> }
tests: []
is_published: false          # Set to true when the rule is ready for scans
```

## 사용자 지정 규칙의 구조 {#anatomy-of-a-custom-rule}

사용자 지정 규칙은 세 가지 주요 구성 요소로 이루어져 있습니다:
 - 확인할 AST 요소를 캡처하는 **tree-sitter 쿼리**.
 - **JavaScript 코드**로, AST 요소를 처리하고 위반 사항을 보고합니다.
 규칙을 테스트하기 위한 - **테스트 코드**.

### Tree-sitter 쿼리 {#tree-sitter-query}

사용자 지정 규칙은 [tree-sitter 쿼리][3]를 사용하여 코드 추상 구문 트리(AST)를 쿼리하고 분석할 요소를 검색합니다. AST의 요소는 `@` 연산자를 사용하여 쿼리에 의해 캡처됩니다.

tree-sitter 쿼리에서 캡처된 모든 노드는 JavaScript 코드에 주입되어 추가로 처리되고
위반 사항을 생성합니다.

### JavaScript 코드 {#javascript-code}

JavaScript 코드는 `visit` 함수에 정의됩니다. 이 함수는 tree-sitter 쿼리가 일치할 때마다 트리거됩니다.
tree-sitter 쿼리가 함수 호출을 캡처하고 분석 대상 코드에 함수 호출이 10개 있다면, `visit` 함수가 10번 호출되며 호출할 때마다 해당 함수 호출의 캡처가 전달됩니다.

`visit` 함수는 `visit(node, path, code)` 서명을 가집니다:
 - `node`은 일치하는 tree-sitter 컨텍스트입니다.
 - `path`은 분석 중인 경로입니다(경로 또는 파일 이름에 대한 위반 사항을 필터링하는 데 유용함).
 - `code`은 분석 중인 코드입니다.

캡처된 노드를 가져오려면 `visit` 함수의 첫 번째 인수에 있는 `captures` 속성을 사용합니다. 예를 들어, 아래 코드는 tree-sitter 쿼리에서 `functionName`을 가져옵니다. 각 요소에는 다음 속성이 포함되어 있습니다:

 - `cstType`: 노드의 tree-sitter 유형입니다.
 - `start`: 노드의 시작 위치입니다. 위치에는 `line` 및 `col` 속성이 포함되어 있습니다.
 - `end`: 노드의 끝 위치입니다. 위치에는 `line` 및 `col` 속성이 포함되어 있습니다.
 - `text`: 노드의 콘텐츠입니다.

<div class="alert alert-danger"><code>line</code> and <code>col</code> 속성은 1부터 시작합니다. 값이 <code>line</code> or <code>col</code> 0으로 설정된 결과는 모두 무시됩니다.</div>

```javascript
function visit(node, filename, code) {
  const functionNameNode = node.captures["functionName"];
  console.log("cst type");
  console.log(functionNameNode.cstType);
  console.log("start line");
  console.log(functionNameNode.start.line);
}
```

분석기에는 규칙 작성을 돕는 몇 가지 도우미 함수가 포함되어 있습니다.
 - `buildError(startLine, startCol, endLine, endCol, message)`은 오류를 생성합니다.
 - `addError(error)`은 오류를 보고합니다.
 - `ddsa.getParent(node)`은 주어진 노드의 부모를 반환하며, 노드가 루트 노드이면 `undefined`를 반환합니다.
 - `ddsa.getChildren(node)`는 주어진 노드의 자식 노드 배열을 반환하며, 노드가 리프 노드이면 빈 배열을 반환합니다.

### 규칙 예시 {#rule-examples}

모든 Datadog 기본 규칙은 [Code Security][4]에서 확인할 수 있습니다. 이를 쉽게 분석하고 복사하여 자체 사용자 지정 규칙을 만들 수 있습니다.


[1]: https://app.datadoghq.com/ci/code-analysis
[2]: https://tree-sitter.github.io/
[3]: https://tree-sitter.github.io/tree-sitter/using-parsers/queries/index.html
[4]: https://app.datadoghq.com/ci/code-analysis/static-analysis/default-rulesets
[5]: https://github.com/DataDog/datadog-custom-rules-template
[6]: https://marketplace.visualstudio.com/items?itemName=Datadog.datadog-vscode
[7]: /ko/getting_started/site/
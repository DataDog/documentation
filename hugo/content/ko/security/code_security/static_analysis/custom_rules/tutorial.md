---
description: Datadog 내에서 사용자 지정 규칙을 정의하는 방법을 알아보세요.
title: 정적 코드 분석 사용자 지정 규칙 생성 튜토리얼
---
이 튜토리얼은 코드를 검사하기 위한 사용자 지정 규칙을 작성하는 방법을 보여줍니다. 이 튜토리얼에서는 `foo` 함수에 대한 Python 함수 호출에 `bar`라는 인수가 있는지 확인하는 매우 간단한 규칙을 사용합니다.

다음은 감지하려는 샘플 코드입니다.

```python
foo(bar)
```


## 1단계: 규칙 세트 만들기 {#step-1-create-a-ruleset}

[사용자 지정 규칙 세트][1]로 이동하여 `tutorial`이라는 이름의 새 규칙 세트를 만듭니다.

{{< img src="/security/code_security/custom_rule_tutorial_ruleset.png" alt="규칙 세트 생성" style="width:100%;" >}}

## 2단계: 규칙 만들기 {#step-2-create-a-rule}

`tutorial-rule`이라는 이름의 규칙을 만듭니다. `Python` 언어를 선택했는지 확인하세요.

### 2.1단계: 예제로 규칙 테스트하기 {#step-21-test-the-rule-with-an-example}

규칙을 테스트할 코드 예제를 추가합니다. 규칙(tree-sitter 캡처
또는 테스트 코드)을 수정하거나 업데이트할 때마다 Datadog은 해당 코드에 대해 규칙을 실행하고 피드백을 제공합니다.

파일명 `test.py`을 입력하고 아래 코드를 추가합니다.

```python
foo(bar)
foo(baz)
```

### 2.2단계: tree-sitter 쿼리 작성하기 {#step-22-write-a-tree-sitter-query}

코드에서 캡처할 노드를 정의하는 [tree-sitter 쿼리][2]를 작성합니다. 현재 예제에서,
목표는 함수 이름이 `foo`이고 인수 중 하나가 `bar`인 함수 호출을 캡처하는 것입니다.

tree-sitter 쿼리는 아래와 같습니다. 세 가지 캡처가 있습니다.
 - `funcName`로 함수 이름을 캡처하고 술어를 실행하여 해당 이름을 확인합니다.
 - `arg`로 인수 이름을 캡처합니다.
 - `func`로 모든 인수가 포함된 함수 호출을 캡처합니다. 이는 코드의 위반 사항을 보고하는 데 사용됩니다.

```
(call
    function: (identifier) @funcName
    arguments: (argument_list
        (identifier) @arg
    )
    (#eq? @funcName "foo")
    (#eq? @arg "bar")
)@func
```

### 2.3단계: JavaScript 규칙 코드 작성하기 {#step-23-write-javascript-rule-code}

위반 사항을 보고할 JavaScript 코드를 작성합니다. 코드는 먼저 캡처(`func` 및 `funcName`)를 가져온 다음 함수 이름이 `foo`와 다른지 확인하고, 다르면 반환합니다. 마지막으로 위반 사항을 보고합니다.

위반 사항은 규칙에 설정된 심각도와 범주를 사용하므로 `buildError`에 이를 인수로 전달하지 않습니다.

```javascript
function visit(query, filename, code) {
  // Get the func captures so that we can know the line/col where to put a violation
  const func = query.captures["func"];

  // Get the funcname to later get the name of the function
  const funcNameNode = query.captures["funcName"];

  // Check if the name of the function is not foo. This is already done in the tree-sitter query
  // and here only to show how to use getCodeForNode
  const funcNameFromCode = getCodeForNode(funcNameNode, code);
  if (funcNameFromCode !== "foo") {
    return;
  }

  // Report a violation
  addError(
    buildError(
      func.start.line, func.start.col,
      func.end.line, func.end.col,
      "do not use bar as argument"
    )
  )
}
```


{{< img src="/security/code_security/custom_rule_tutorial_rule_created.png" alt="규칙 생성" style="width:100%;" >}}


## 3단계: 규칙 사용 {#step-3-use-the-rule}

규칙을 사용하려면 다음 중 하나를 수행합니다.
 - 저장소 루트에 규칙 세트가 포함된 `code-security.datadog.yaml` 파일을 만듭니다.
 - 조직 전체 또는 저장소 수준 구성에 대해 [설정][3]에 규칙을 추가합니다.


이 규칙 세트만 사용하고 다른 규칙 세트는 사용하지 않는 유효한 구성은 다음과 같습니다. 이 구성은 AI 네이티브 SAST 규칙 세트를 포함하여 모든 기본 규칙 세트를 의도적으로 비활성화합니다.

```yaml
schema-version: v1.0
sast:
  use-default-rulesets: false
  use-rulesets:
    - tutorial
```

{{< img src="/security/code_security/custom_rule_tutorial_configuration2.png" alt="사용자 지정 규칙이 포함된 구성" style="width:100%;" >}}

[1]: https://app.datadoghq.com/ci/code-analysis/static-analysis/custom-rulesets
[2]: https://tree-sitter.github.io/tree-sitter/using-parsers/queries/index.html
[3]: https://app.datadoghq.com/security/configuration/code-security/settings
---
aliases:
- /ko/continuous_integration/intelligent_test_runner/go/
- /ko/continuous_integration/intelligent_test_runner/setup/go/
- /ko/intelligent_test_runner/setup/go
- /ko/tests/test_impact_analysis/setup/go/
code_lang: go
code_lang_weight: 0
further_reading:
- link: /continuous_integration/tests
  tag: 설명서
  text: 테스트 결과 및 성능 확인
- link: /continuous_integration/troubleshooting/
  tag: 설명서
  text: CI Visibility 문제 해결
title: Go용 Test Impact Analysis
type: multi-code-lang
---
## 호환성 {#compatibility}

Test Impact Analysis를 사용하려면 `ddtest >= 1.14.0`가 필요합니다.

## 설정 {#setup}

### Test Optimization {#test-optimization}

Test Impact Analysis를 설정하기 전에 [Go를 위한 Test Optimization][1]을 설정합니다. Agent를 통해 데이터를 보고하는 경우 v6.40 이상 또는 v7.40 이상을 사용하세요.

{{% ci-itr-activation-instructions %}}

## Test Impact Analysis를 활성화한 상태로 테스트 실행 {#run-tests-with-test-impact-analysis-enabled}

설정을 완료한 후 다음 코드 적용 범위 옵션과 함께 `ddtest instrument go test`를 사용하여 테스트를 실행합니다.

```bash
ddtest instrument go test -cover -covermode=count -coverpkg=./... ./...
```

1. `-cover`: Test Impact Analysis 기능은 내장된 Go 코드 적용 범위 프로세서를 사용하므로 `go test` 명령에서 코드 적용 범위 수집을 활성화해야 합니다.

2. `-covermode`: `count` 또는 `atomic`여야 합니다. `set`는 지원되지 않으므로 이 값을 설정하면 Test Impact Analysis가 비활성화됩니다.

3. `-coverpkg`: 각 테스트에 대한 코드 적용 범위 분석은 테스트 중인 패키지뿐만 아니라 모든 패키지 종속성에 적용되도록 구성되어야 합니다. 이렇게 하면 종속성이 변경될 경우 이 변경의 영향을 받는 테스트를 추적할 수 있습니다. 프로젝트 루트(go.mod 파일이 있는 곳)에서 테스트 명령을 실행하는 경우 `./...` 와일드카드를 사용할 수 있습니다. 그렇지 않은 경우 모든 패키지 종속성을 쉼표로 구분하여 수동으로 나열해야 합니다(`pattern1, pattern2, pattern3, ...`). 이를 위해 `go list ./...` 명령을 사용하여 모든 패키지 이름을 가져올 수 있습니다.

<div class="alert alert-danger">-coverpkg 값이 잘못되면 Test Impact Analysis가 테스트 적용 범위를 올바르게 추적하는 기능에 영향을 미칩니다.</div>

## 특정 테스트에 대한 건너뛰기 비활성화 {#disable-skipping-for-specific-tests}

Test Impact Analysis 동작을 재정의하여 특정 테스트를 건너뛰지 않도록 할 수 있습니다. 이러한 테스트를 건너뛸 수 없는 테스트라고 합니다.

### 테스트를 건너뛸 수 없도록 설정하는 이유 {#why-make-tests-unskippable}

Test Impact Analysis는 코드 적용 범위 데이터를 사용하여 테스트를 건너뛸지 여부를 결정합니다. 경우에 따라 이 데이터가 이러한 결정을 내리기에 충분하지 않을 수 있습니다.

예를 들면 다음과 같습니다.

- 텍스트 파일에서 데이터를 읽는 테스트.
- 테스트 중인 코드 외부의 API와 상호 작용하는 테스트(예: 원격 REST API).
- 테스트를 건너뛸 수 없도록 지정하면 Test Impact Analysis가 적용 범위 데이터와 관계없이 해당 테스트를 실행합니다.

### 테스트를 건너뛸 수 없는 것으로 표시 {#marking-tests-as-unskippable}

#### 개별 테스트 케이스 {#individual-test-case}

테스트 케이스에 `//dd:test.unskippable` 주석을 추가하여 건너뛸 수 없도록 표시합니다.

```go
import (
	"testing"
)

//dd:test.unskippable
func TestMyCustomTest(t *testing.T) {
  ...
}

```

#### 테스트 모음 {#test-suite}

파일 시작 부분에 `//dd:suite.unskippable` 주석을 추가하여 파일을 건너뛸 수 없는 것으로 표시합니다.

스위트를 건너뛸 수 없는 것으로 표시하면 Test Impact Analysis가 해당 스위트의 어떤 테스트 케이스도 건너뛰지 않습니다.

```csharp
import (
	"testing"
)

//dd:suite.unskippable

func TestMyCustomTest(t *testing.T) {
  ...
}

func TestMyCustomTest2(t *testing.T) {
  ...
}
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ko/continuous_integration/tests/go
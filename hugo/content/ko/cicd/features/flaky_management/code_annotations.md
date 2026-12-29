---
aliases:
- /ko/tests/flaky_management/code_annotations/
description: 코드 주석을 사용하여 개별 테스트를 Datadog 격리, 비활성화 및 자동 재시도에서 보호합니다.
further_reading:
- link: /tests/flaky_management/
  tag: 설명서
  text: 불안정 테스트 관리
- link: /tests/flaky_tests/auto_test_retries/
  tag: 설명서
  text: Auto Test Retries 구성
- link: /tests/flaky_tests/early_flake_detection/
  tag: 설명서
  text: Early Flake Detection 구성
title: 테스트 코드 주석
---
## 개요 {#overview}

코드 주석을 사용하여 Datadog 자동화에서 개별 테스트를 제외합니다. 예를 들어, 중요한 테스트를 격리나 비활성화로부터 보호하거나, 부작용이 있는 테스트를 Datadog이 재시도하지 못하도록 방지할 수 있습니다.

지원되는 테스트 코드 주석은 다음과 같습니다.
| 주석 | 효과 |
|------------|--------|
| 실패 억제 방지 | [Flaky Test Management][8]의 {{< ui >}}Quarantined{{< /ui >}} 및 {{< ui >}}Disabled{{< /ui >}} 상태를 재정의합니다. 이 주석을 사용하면 비활성화된 테스트도 계속 실행되며, 격리된 테스트의 실패는 여전히 빌드 실패로 처리됩니다. 이 주석은 재시도에 영향을 주지 않습니다. |
| 자동 재시도 비활성화 | Datadog [Auto Test Retries][1], [Early Flake Detection][2] 및 [Attempt to Fix][3] 재시도에서 테스트를 제외합니다. 테스트 프레임워크에 구성된 명시적 재시도는 계속 사용할 수 있습니다. |

두 주석을 독립적으로 적용하거나 결합하여 두 동작 모두에서 테스트를 제외할 수 있습니다.

## 전제 조건 {#prerequisites}


주석을 사용하려면 테스트 프레임워크용 Datadog SDK로 [Test Optimization][4]을 설정해야 합니다. SDK는 테스트 실행 중에 주석을 적용하고 JUnit XML 업로드는 테스트 완료 후에 발생하므로, [JUnit XML 보고서 업로드][9]와는 작동하지 않습니다.

## 테스트 코드 주석 범위 {#scope-of-test-code-annotations}

코드 주석은 JavaScript/TypeScript 및 Ruby에서 지원됩니다. 다른 언어는 지원되지 않습니다.

테스트 코드 주석은 다음 범위 규칙을 따릅니다.

- 주석은 Datadog 라이브러리가 해당 프레임워크에 대해 지원하는 자동화에만 영향을 미칩니다.
- 주석은 개별 테스트 선언에 적용됩니다. 매개변수화된 선언에 대한 주석은 생성된 모든 테스트 사례에 적용됩니다.
- 주석은 프레임워크 건너뛰기, 테스트 필터 및 예상 실패 동작을 유지합니다.
- 주석은 [Test Impact Analysis][5]를 재정의하지 않습니다. Test Impact Analysis에서 제외된 테스트나 파일은 계속 제외된 상태로 유지됩니다.
- 주석은 테스트 검색이나 불안정성 보고를 비활성화하지 않습니다.
- 주석은 테스트 소스 코드에서만 적용됩니다. 스팬에 `test.test_management.*` 주석 태그를 수동으로 설정해도 테스트 실행은 변경되지 않습니다.
- 주석은 Flaky Tests Management에서 테스트의 설정된 상태를 변경하지 않고 실행을 제어합니다.

## 언어별 설정 {#language-specific-setup}

{{< tabs >}}
{{% tab "JavaScript/TypeScript" %}}

### SDK 요구 사항 {#sdk-requirements}

지원되는 `dd-trace` 버전을 사용합니다.

| 릴리스 라인 | 최소 버전 |
|--------------|-----------------|
| v5 | [5.136.0][8] |
| v6 | [6.25.0][9] |

테스트 프레임워크에 [Test Optimization for JavaScript and TypeScript][10]를 구성합니다.

### 주석 이름 {#annotation-names}

`dd-trace`에서는 각 주석에 대한 도우미를 하나씩 제공합니다.

- `preventFailureSuppression`
- `noAutoRetry`

Cucumber.js는 도우미 대신 `@datadog_prevent_failure_suppression` 및 `@datadog_no_auto_retry` 시나리오 태그를 사용합니다.

### 테스트 콜백에 주석 달기 {#annotate-test-callbacks}

`preventFailureSuppression` 및 `noAutoRetry`를 `dd-trace/ci/test-annotations`에서 가져와 테스트 콜백을 래핑합니다. 예를 들어 Jest의 경우:

```javascript
const { preventFailureSuppression, noAutoRetry } = require('dd-trace/ci/test-annotations')

test('critical behavior', preventFailureSuppression(noAutoRetry(() => {
  expect(2 + 2).toBe(4)
})))
```

Mocha, Vitest, Cypress, Playwright 및 WebdriverIO Mocha 또는 Jasmine 테스트 선언에 전달된 콜백에 동일한 도우미를 사용합니다. `test.each` 또는 다른 매개변수화된 선언에 전달된 콜백에 적용하여 생성된 모든 케이스에 주석을 답니다. 도우미를 가져와도 추적기가 초기화되지 않습니다. Test Optimization 계측을 별도로 구성합니다.

Playwright의 경우 테스트 픽스처를 선언하는 콜백을 래핑합니다.

```javascript
import { test, expect } from '@playwright/test'
import { preventFailureSuppression, noAutoRetry } from 'dd-trace/ci/test-annotations'

test('critical behavior', preventFailureSuppression(noAutoRetry(async ({ page }) => {
  await page.setContent('<h1>Checkout</h1>')
  await expect(page.getByRole('heading')).toHaveText('Checkout')
})))
```

### Cucumber.js 시나리오에 주석 달기 {#annotate-cucumberjs-scenarios}

단계 정의를 래핑하는 대신 기본 시나리오 태그를 사용합니다.

```gherkin
@datadog_prevent_failure_suppression @datadog_no_auto_retry
Scenario: Critical behavior
  Given a customer has items in their cart
  When the customer completes checkout
  Then the order is confirmed
```

`Scenario Outline`의 태그는 모든 예제에 적용됩니다.

### 프레임워크 요구 사항 {#framework-requirements}

지원되는 테스트 프레임워크 및 버전은 [Test Optimization 호환성][13]을 참조하세요.

`jest.retryTimes`, Mocha 재시도, Playwright 재시도 설정 및 Cucumber.js `--retry`와 같은 명시적 프레임워크 재시도는 `noAutoRetry`가 있어도 계속 사용할 수 있습니다.

Playwright 직렬 그룹에서 `noAutoRetry`을 사용하면 전체 그룹이 Datadog 재시도에서 제외되므로 테스트가 필수 구성 요소와 함께 실행됩니다. 명시적 Playwright 재시도 설정은 계속 적용됩니다.

[8]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.136.0
[9]: https://github.com/DataDog/dd-trace-js/releases/tag/v6.25.0
[10]: /ko/tests/setup/javascript/
[13]: /ko/tests/setup/javascript/#compatibility

{{% /tab %}}

{{% tab "Ruby" %}}

### SDK 요구 사항 {#sdk-requirements-1}

`datadog-ci` gem 버전 [1.43.0][11] 이상을 사용합니다. [Test Optimization for Ruby][12]를 구성하고 테스트를 정의하기 전에 Datadog의 계측을 로드합니다.

### 주석 이름 {#annotation-names-1}

`datadog-ci`에서 각 동작에 대한 주석을 하나씩 제공합니다.

- `datadog_prevent_failure_suppression`
- `datadog_no_auto_retry`

### RSpec {#rspec}

테스트 예제에 메타데이터를 추가합니다.

```ruby
RSpec.describe "Critical behavior" do
  it "checks a critical behavior", datadog_prevent_failure_suppression: true, datadog_no_auto_retry: true do
    expect(2 + 2).to eq(4)
  end
end
```

### Minitest {#minitest}

테스트 메서드를 정의한 후 선언을 적용합니다.

```ruby
class CriticalTest < Minitest::Test
  def test_critical_behavior
    assert_equal 4, 2 + 2
  end

  datadog_prevent_failure_suppression :test_critical_behavior
  datadog_no_auto_retry :test_critical_behavior
end
```

정의되지 않은 메서드 이름은 경고와 함께 무시됩니다.

### Cucumber {#cucumber}

시나리오 또는 시나리오 개요에 네이티브 태그를 사용합니다.

```gherkin
@datadog_prevent_failure_suppression @datadog_no_auto_retry
Scenario: Critical behavior
  Given a customer has items in their cart
  When the customer completes checkout
  Then the order is confirmed
```

`Scenario Outline`의 태그는 모든 예제에 적용됩니다.

[11]: https://github.com/DataDog/datadog-ci-rb/releases/tag/v1.43.0
[12]: /ko/tests/setup/ruby/

{{% /tab %}}
{{< /tabs >}}

## 주석이 달린 테스트 실행 검색 {#find-annotated-test-runs}

주석이 있는 테스트 실행을 보려면 [Test Optimization Explorer][7]에서 다음을 사용하여 검색합니다.

- `@test.test_management.prevent_failure_suppression:true`
- `@test.test_management.no_auto_retry:true`

Datadog은 각 주석이 있을 때 `true`로 보고하고 없을 때는 해당 태그를 생략합니다. 계측이 주석을 발견하면 건너뛴 것으로 보고된 테스트에도 해당 주석이 포함됩니다.

Flaky Tests Management 태그는 주석이 실행 동작을 재정의하는 경우에도 할당된 상태를 계속 설명합니다. 예를 들어, **Prevent failure suppression** 주석이 있는 테스트는 `test.test_management.is_quarantined:true`를 유지하면서도 실패 시 테스트 명령이 실패하도록 할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tests/flaky_tests/auto_test_retries/
[2]: /ko/tests/flaky_tests/early_flake_detection/
[3]: /ko/tests/flaky_management/#confirm-fixes-for-flaky-tests
[4]: /ko/tests/setup/
[5]: /ko/tests/test_impact_analysis/
[7]: /ko/tests/explorer/
[8]: /ko/tests/flaky_management/#change-a-flaky-tests-state
[9]: /ko/tests/setup/junit_xml/
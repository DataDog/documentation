---
aliases:
- /ko/continuous_integration/intelligent_test_runner/swift/
- /ko/continuous_integration/intelligent_test_runner/setup/swift/
- /ko/intelligent_test_runner/setup/swift
- /ko/tests/test_impact_analysis/setup/swift/
code_lang: swift
code_lang_weight: 40
further_reading:
- link: /tests
  tag: 설명서
  text: 테스트 결과 및 성능 확인
- link: /tests/troubleshooting/
  tag: 설명서
  text: Test Optimization 문제 해결
title: Swift용 Test Impact Analysis
type: multi-code-lang
---
## 호환성 {#compatibility}

Test Impact Analysis는 `2.2.0`+ 버전의 [`dd-sdk-swift-testing`][1]에서만 지원됩니다.

### Swift Testing {#swift-testing}

Test Impact Analysis는 직렬 모드에서만 Swift Testing 프레임워크를 지원합니다. 병렬 처리를 비활성화해야 합니다.

- Xcode에서 테스트 계획 또는 스킴 설정의 병렬 실행을 비활성화합니다.
- Swift Package Manager로 실행할 때는 `--no-parallel` 플래그를 전달합니다.

```shell
swift test --no-parallel
```

SDK는 병렬 처리가 비활성화되었는지 자동으로 감지하고 그에 따라 Swift Testing에 대한 Test Impact Analysis를 활성화합니다. 이 감지를 재정의하려면 `DD_SWIFT_TESTING_TEST_IMPACT_ANALYSIS_ENABLED` 환경 변수를 `true` 또는 `false` 값으로 설정합니다.

## 설정 {#setup}

### Test Optimization {#test-optimization}

Test Impact Analysis를 설정하기 전에 [Test Optimization for Swift][2]를 설정합니다. 스킴 또는 테스트 계획의 테스트 설정에서 {{< ui >}}code coverage{{< /ui >}} 옵션을 활성화하거나, SPM 타겟을 사용하는 경우 Swift 테스트 명령에 `--enable-code-coverage` 항목을 추가해야 합니다.

Agent를 통해 데이터를 보고하는 경우 v6.40 이상 또는 v7.40 이상을 사용하세요.

{{% ci-itr-activation-instructions %}}

## Test Impact Analysis를 활성화한 상태로 테스트 실행 {#run-tests-with-test-impact-analysis-enabled}

설정이 완료되면 평소처럼 테스트를 실행합니다.

## 특정 테스트에 대한 건너뛰기 비활성화 {#disabling-skipping-for-specific-tests}

Test Impact Analysis 동작을 재정의하여 특정 테스트를 건너뛰지 않도록 할 수 있습니다. 이러한 테스트를 건너뛸 수 없는 테스트라고 합니다.

### 테스트를 건너뛸 수 없도록 설정하는 이유 {#why-make-tests-unskippable}

Test Impact Analysis는 코드 적용 범위 데이터를 사용하여 테스트를 건너뛸지 여부를 결정합니다. 경우에 따라 이 데이터가 이러한 결정을 내리기에 충분하지 않을 수 있습니다.

예를 들면 다음과 같습니다.

* 텍스트 파일에서 데이터를 읽는 테스트
* 테스트 중인 코드 외부의 API와 상호 작용하는 테스트(예: 원격 REST API)
* 외부 프로세스를 실행하는 테스트
* 전역 공유 상태에 의존하는 테스트(예: 다른 테스트나 프로세스에 의해 생성된 캐시)
* 포크된 프로세스를 사용하는 테스트(테스트별 코드 적용 범위는 메인 프로세스에 대한 적용 범위만 수집함)
* capybara 또는 selenium-webdriver를 사용하는 통합 테스트

테스트를 건너뛸 수 없도록 지정하면 Test Impact Analysis가 적용 범위 데이터와 관계없이 해당 테스트를 실행합니다.

### 테스트를 건너뛸 수 없는 것으로 표시 {#marking-tests-as-unskippable}

{{< tabs >}}
{{% tab "XCTest" %}}

```swift
import XCTest
import DatadogSDKTesting

class SomeTestCase: XCTestCase {
  func testMethod() {}
}

extension SomeTestCase: ExtendableTaggedType {
  static func extendableTypeTags() -> ExtendableTypeTags {
    withTagger { tagger in
      // Mark all class unskippable
      tagger.set(type: .tiaSkippable, to: false)
      // Set only one method unskippable
      tagger.set(instance: .tiaSkippable, to: false, method: #selector(testMethod))
    }
  }
}
```

{{% /tab %}}
{{% tab "Swift Testing" %}}

```swift
import Testing
import DatadogSDKTesting

// Mark an entire suite as unskippable
@Suite(.tags(.dd.tia.unskippable))
struct SomeSuite {
  @Test func testMethod() {}
}

// Mark only a specific test as unskippable
@Suite
struct SomeSuite {
  @Test(.tags(.dd.tia.unskippable))
  func testMethod() {}
}
```

{{% /tab %}}
{{< /tabs >}}

### Test Impact Analysis의 일시적 비활성화{#temporarily-disabling-test-impact-analysis}

`DD_TEST_IMPACT_ANALYSIS_ENABLED` 환경 변수를 `false` 또는 `0` 값으로 설정하여 로컬에서 Test Impact Analysis를 비활성화할 수 있습니다.

`DD_TEST_IMPACT_ANALYSIS_ENABLED` (필요시)
: Test Impact Analysis 커버리지 및 테스트 건너뛰기 기능 활성화<br />
**기본값**: `(true)`

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-swift-testing
[2]: /ko/tests/setup/swift
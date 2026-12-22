---
aliases:
- /ko/intelligent_test_runner/setup/ruby
- /ko/tests/test_impact_analysis/setup/ruby/
code_lang: ruby
code_lang_weight: 20
further_reading:
- link: /tests
  tag: 설명서
  text: 테스트 결과 및 성능 확인
- link: /tests/troubleshooting/
  tag: 설명서
  text: Test Optimization 문제 해결
title: Ruby용 Test Impact Analysis
type: multi-code-lang
---
## 호환성 {#compatibility}

Test Impact Analysis는 다음 버전 및 테스트 프레임워크에서만 지원됩니다.

* `datadog-ci >= 1.0`
* `Ruby >= 2.7`
* `rspec >= 3.0.0`
* `minitest >= 5.0.0`
* `cucumber >= 3.0.0`

## 설정 {#setup}

### Test Optimization {#test-optimization}

Test Impact Analysis를 설정하기 전에 [Ruby를 위한 Test Optimization][1]을 설정합니다. Agent를 통해 데이터를 보고하는 경우 v6.40 이상 또는 v7.40 이상을 사용하세요.

{{% ci-itr-activation-instructions %}}

## Test Impact Analysis를 활성화한 상태로 테스트 실행 {#run-tests-with-test-impact-analysis-enabled}

설정이 완료되면 평소처럼 테스트를 실행합니다.

## 알려진 제한 사항 {#known-limitations}

Test Impact Analysis는 코드 적용 범위 데이터를 사용하여 테스트를 건너뛸지 여부를 결정합니다. 특정 상황에서는 코드 커버리지 데이터만으로는 테스트를 건너뛸지 여부를 결정하기에 충분하지 않습니다.

### 커버리지 제한 사항 {#coverage-limitations}

코드 커버리지 수집 방식에는 다음과 같은 제한 사항이 적용됩니다.

* **기본적으로 Ruby 파일이 아닌 파일은 추적되지 않음**: 픽스처, YAML 구성 파일, i18n 번역 파일 또는 기타 데이터 파일과 같은 Ruby 파일이 아닌 파일의 변경 사항은 코드 커버리지로 감지되지 않습니다. 이러한 파일에서 데이터를 읽는 테스트는 해당 파일이 변경될 때 잘못 건너뛰어질 수 있습니다.
* **테스트 모음 수준 훅**: 테스트 모음 수준 훅(예: RSpec의 `before(:all)` 또는 `before(:context)`)에 대한 코드 커버리지는 개별 테스트가 아닌 전체 테스트 모음에 귀속됩니다. 이는 이러한 훅에서 수행된 설정에 의존하는 테스트의 건너뛰기 결정에 영향을 줄 수 있습니다.
* **포크된 프로세스**: 테스트별 코드 커버리지는 메인 프로세스에 대한 커버리지 정보만 수집합니다. 자식 프로세스를 생성하거나 포크된 실행을 사용하는 테스트는 해당 프로세스에서 실행되는 코드에 대한 커버리지가 수집되지 않습니다.

### 외부 종속성 {#external-dependencies}

외부 시스템과 상호 작용하는 테스트는 잘못 건너뛰어질 수 있습니다.

* 외부 API나 서비스(예: 원격 REST API)를 호출하는 테스트
* 외부 프로세스나 셸 명령을 실행하는 테스트
* 전역 공유 상태(예: 캐시, 데이터베이스 또는 다른 테스트나 프로세스에 의해 생성된 파일)에 의존하는 테스트

### 권장 사항 {#recommendations}

이러한 제한 사항이 발생하면 다음 접근 방식을 고려하세요.

* **테스트를 건너뛸 수 없음으로 표시**: 외부 호출을 수행하거나, 프로세스를 포크하거나, 전역 공유 상태에 의존하는 테스트는 항상 실행되도록 [건너뛸 수 없음으로 표시하세요](#marking-tests-as-unskippable).
* **사용자 지정 영향 파일 추가**: Ruby가 아닌 파일 중 테스트나 테스트 모음에 영향을 주는 파일을 확인할 수 있다면, [해당 파일을 테스트나 테스트 모음에 연결하세요](#add-custom-impacted-files). 파일 중 하나가 변경되면 Test Impact Analysis는 전체 테스트 세트를 실행하는 대신 연결된 테스트를 실행합니다.
* **추적된 파일 구성**: Ruby가 아닌 파일이 많은 테스트에 영향을 줄 수 있고 특정 테스트나 테스트 모음에 연결할 수 없는 경우, 해당 파일을 [추적된 파일 구성][2]에 추가하세요. 이렇게 하면 파일이 변경될 때 모든 테스트가 실행됩니다.

## 사용자 지정 영향 파일 추가 {#add-custom-impacted-files}

사용자 지정 영향 파일은 `datadog-ci >= 1.36.0`에서 지원됩니다.

Ruby 코드 커버리지는 Ruby 프로세스 외부에서 실행되는 파일을 관찰할 수 없습니다. 예를 들어, Capybara 테스트는 브라우저에서 JavaScript, TypeScript 또는 템플릿을 로드할 수 있습니다. 이러한 파일 중 하나가 변경되었는데 커버되는 Ruby 파일이 변경되지 않으면, Test Impact Analysis가 해당 변경 사항의 영향을 받는 테스트를 건너뛸 수 있습니다.

이러한 종속성을 사용자 지정 영향 파일로 등록하여 테스트 또는 테스트 모음에 연결하세요. 이렇게 하면 관련 없는 테스트를 건너뛰어 얻는 이점을 유지하면서 Test Impact Analysis에 더 완전한 커버리지 데이터를 제공할 수 있습니다.

### 테스트에 파일 추가{#add-files-for-a-test}

`before` 또는 `after` 훅에서 `Datadog::CI.active_test.add_impacted_files` 호출을 수행하세요. 개별 테스트에 영향을 주는 파일에 이 API를 사용하세요. 다음 RSpec 예제는 브라우저에서 수집된 프런트엔드 파일을 등록합니다.

```ruby
RSpec.configure do |config|
  config.after do
    loaded_frontend_files = javascript_files_loaded_by_browser.map do |path|
      File.expand_path(path, Dir.pwd)
    end

    Datadog::CI.active_test&.add_impacted_files(loaded_frontend_files)
  end
end
```

### 테스트 모음에 파일 추가 {#add-files-for-a-suite}

공유 프런트엔드 설정과 같이 테스트 모음의 모든 테스트에 영향을 주는 파일에 대해서는 `Datadog::CI.active_test_suite.add_impacted_files` 호출을 수행하세요.

```ruby
RSpec.configure do |config|
  config.before(:context) do
    Datadog::CI.active_test_suite&.add_impacted_files(
      [
        "app/frontend/test_setup.js",
        "app/frontend/components/shared_layout.tsx"
      ]
    )
  end
end
```

Test Impact Analysis는 기본적으로 테스트 수준 건너뛰기를 사용합니다. 이 모드에서는 테스트 모음의 첫 번째 테스트가 시작되기 전에 테스트 모음 수준 파일을 추가하세요. RSpec의 경우 `before(:context)` 훅을 사용하세요. 테스트가 시작된 후 테스트 모음 수준 파일을 추가하면 `RuntimeError`가 발생합니다.

### 파일 경로 요구 사항 {#file-path-requirements}

경로 배열을 `add_impacted_files`에 전달하세요. 각 호출은 이미 등록된 파일에 파일을 추가합니다. Datadog은 커버리지 데이터를 보낼 때 중복 경로를 제거합니다.

경로는 Git 리포지토리 내의 파일을 가리켜야 하며 다음 형식 중 하나를 사용해야 합니다.

* 리포지토리 루트로부터의 상대 경로(예: `app/frontend/components/checkout.tsx`).
* 리포지토리 내 파일에 대한 절대 경로.

경로에는 중복된 `.` 또는 `..` 세그먼트가 포함되어서는 안 됩니다. 수집기가 프로세스 작업 디렉터리를 기준으로 경로를 반환하는 경우, `File.expand_path(path, Dir.pwd)`을 사용해 정규화된 절대 경로로 변환하세요. Datadog은 리포지토리 외부의 절대 경로는 무시합니다. 파일을 등록할 때 파일이 존재할 필요는 없습니다.

## Rails 시스템 테스트 {#rails-system-tests}

Test Impact Analysis는 서버가 테스트 코드와 동일한 프로세스에서 실행되는 한 `ActionDispatch::SystemTestCase` 또는 `ApplicationSystemTestCase`를 사용하는 Rails 시스템 테스트를 지원합니다. 이는 Rails 시스템 테스트의 기본 동작입니다.

## 건너뛸 수 없는 테스트 {#unskippable-tests}

Test Impact Analysis 동작을 재정의하여 특정 테스트를 건너뛰지 않도록 할 수 있습니다. 이러한 테스트를 건너뛸 수 없는 테스트라고 합니다.

### 테스트를 건너뛸 수 없는 것으로 표시 {#marking-tests-as-unskippable}

{{< tabs >}}
{{% tab "RSpec" %}}
RSpec이 특정 블록에서 테스트를 건너뛰지 않게 하려면 `datadog_itr_unskippable` 메타데이터 키를 `true` 값으로 추가하세요. `describe`, `context` 또는 `it` 블록에 키를 추가하세요. 이 설정은 해당 블록의 모든 테스트를 건너뛸 수 없도록 표시합니다.

```ruby
# mark the whole file as unskippable
RSpec.describe MyClass, datadog_itr_unskippable: true do
  describe "#my_method" do
    context "when called without arguments" do
      it "works" do
      end
    end
  end
end

# mark one test as unskippable
RSpec.describe MyClass do
  describe "#my_method" do
    context "when called without arguments" do
      it "works", datadog_itr_unskippable: true do
      end
    end
  end
end

# mark specific block as unskippable
RSpec.describe MyClass do
  describe "#my_method", datadog_itr_unskippable: true do
    context "when called without arguments" do
      it "works" do
      end
    end
  end
end
```

{{% /tab %}}
{{% tab "Cucumber" %}}
Cucumber에서 전체 기능 파일을 건너뛸 수 없도록 표시하려면 `@datadog_itr_unskippable` 태그를 사용하세요. 이렇게 하면 Test Impact Analysis가 해당 기능 파일에 정의된 시나리오를 건너뛰지 못하게 됩니다.

특정 시나리오만 건너뛸 수 없도록 하려면 이 태그를 원하는 시나리오에 직접 적용하세요.

```ruby
@datadog_itr_unskippable
Feature: Unskippable feature
  Scenario: Say greetings
    When the greeter says greetings
    Then I should have heard "greetings"

Feature: An unskippable scenario

  @datadog_itr_unskippable
  Scenario: Unskippable scenario
    When the ITR wants to skip this scenario
    Then it will never be skipped

  Scenario: Skippable scenario
    When the ITR wants to skip this scenario
    Then it will be skipped
```

{{% /tab %}}
{{% tab "Minitest" %}}
전체 Minitest 하위 클래스를 건너뛸 수 없도록 하려면 `datadog_itr_unskippable` 메서드를 사용하세요. 하위 클래스 내의 특정 테스트를 건너뛸 수 없도록 표시하려면 이러한 테스트 메서드 이름을 `datadog_itr_unskippable` 메서드 호출의 인수로 제공하세요.

```ruby
# mark the whole class unskippable
class MyTest < Minitest::Test
  datadog_itr_unskippable

  def test_my_method
  end
end

# here only test1 and test2 are unskippable
class MyTest < Minitest::Test
  datadog_itr_unskippable "test1", "test2"

  def test1
  end

  def test2
  end

  def test3
  end
end
```

{{% /tab %}}
{{< /tabs >}}

### Test Impact Analysis 일시적 비활성화 {#temporarily-disabling-test-impact-analysis}

`DD_CIVISIBILITY_ITR_ENABLED` 환경 변수의 값을 `false` 또는 `0` 중 하나로 설정하면 로컬에서 Test Impact Analysis를 비활성화할 수 있습니다.

`DD_CIVISIBILITY_ITR_ENABLED` (필요시)
: Test Impact Analysis 커버리지 및 테스트 건너뛰기 기능 활성화<br />
**기본값**: `(true)`

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tests/setup/ruby
[2]: /ko/tests/test_impact_analysis/#tracked-files
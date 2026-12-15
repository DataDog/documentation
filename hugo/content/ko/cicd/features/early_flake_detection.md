---
aliases:
- /ko/tests/early_flake_detection
- /ko/tests/flaky_test_management/early_flake_detection
- /ko/tests/flaky_tests/early_flake_detection/
description: Early Flake Detection을 사용하여 기본 브랜치에 영향을 주기 전에 불안정성을 감지하세요.
further_reading:
- link: /tests
  tag: 설명서
  text: Test Optimization에 대해 알아보기
- link: /tests/flaky_test_management
  tag: 설명서
  text: 불안정한 테스트(Flaky Test) 관리에 대해 알아보기
- link: /pr_gates
  tag: 설명서
  text: PR 게이트에 대해 알아보기
title: Early Flake Detection
---
## 개요 {#overview}

Early Flake Detection은 개발 주기 초기에 [불안정한 테스트][1]를 식별하여 코드 품질을 향상시키는 Datadog의 테스트 불안정성 솔루션입니다. 불안정한 테스트에 대한 자세한 내용은 [불안정한 테스트 관리][2]를 참조하세요.

새로 추가된 테스트를 여러 번 실행함으로써 Datadog은 이러한 테스트가 기본 브랜치에 병합되기 전에 불안정성을 감지할 수 있습니다. 연구에 따르면 [불안정한 테스트의 최대 75%][3]가 이 접근 방식으로 식별될 수 있습니다.

알려진 테스트
: Datadog의 백엔드는 특정 테스트 서비스에 대한 고유한 테스트를 저장합니다. 테스트 세션이 실행되기 전에 Datadog 라이브러리는 이러한 알려진 테스트 목록을 가져옵니다.

새로운 테스트 감지
: 테스트가 알려진 테스트 목록에 없으면 **새로운** 테스트로 간주되어 최대 10회까지 자동으로 재시도됩니다.

불안정성 식별
: 테스트를 여러 번 실행하면 테스트가 간헐적으로 통과하거나 실패하게 만드는 경쟁 상태와 같은 문제를 발견하는 데 도움이 됩니다. 테스트 시도 중 하나라도 실패하면 해당 테스트에 불안정하다는 태그를 자동으로 지정합니다.

테스트를 여러 번 실행하면 불안정성을 유발하는 무작위 조건을 노출할 가능성이 높아집니다. Early Flake Detection은 안정적이고 신뢰할 수 있는 테스트만 기본 브랜치에 통합되도록 보장합니다.

{{< img src="continuous_integration/early_flake_detection_commit_new_test_explanation_new.png" alt="커밋에서 Early Flake Detection이 작동하는 방식" style="width:100%">}}

[PR Gate][4]를 사용하여 기능 브랜치의 병합을 차단하도록 선택할 수 있습니다. 자세한 내용은 [PR Gates 설명서][5]를 참조하세요.

Early Flake Detection에 의해 추가된 재시도는 테스트 스팬으로 청구되지 않습니다. 자세한 내용은 [CI/CD 최적화 청구][10]를 참조하세요.

## 개별 테스트를 재시도에서 제외 {#exclude-individual-tests-from-retries}

코드 주석을 사용하여 Early Flake Detection, Auto Test Retries 및 Attempt to Fix 재시도에서 개별 테스트를 제외하세요. 테스트 프레임워크에 구성된 명시적 재시도는 계속 사용할 수 있습니다. 예제 및 버전 요구 사항은 [Control Test Automation with Code Annotations][11]을 참조하세요.

## 설정 {#setup}

Early Flake Detection을 구현하기 전에 개발 환경에 대해 [Test Optimization][6]을 구성해야 합니다. Datadog Agent를 통해 데이터를 보고하는 경우 v6.40 이상 또는 v7.40 이상을 사용하세요.

### 구성 {#configuration}

Test Optimization을 위한 Datadog 라이브러리를 설정한 후 [{{< ui >}}CI/CD Optimization settings{{< /ui >}}][7]에서 Early Flake Detection을 구성하세요. 이 설정은 조직, 리포지토리 또는 테스트 서비스 수준에서 적용할 수 있습니다.

{{< img src="continuous_integration/early_flake_detection_test_settings-1.png" alt="CI/CD 설정의 Early Flake Detection 토글." style="width:100%" >}}

1. [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][7]를 엽니다.
1. 설정을 적용할 위치를 선택합니다.
   - {{< ui >}}Organization{{< /ui >}} 탭을 선택하여 조직 기본값을 업데이트합니다.
   - {{< ui >}}Repository-specific{{< /ui >}} 탭을 선택하여 단일 리포지토리에 대한 기본값을 재정의하거나 해당 테스트 서비스 중 하나에 재정의를 적용합니다.
1. {{< ui >}}Prevention{{< /ui >}}에서 {{< ui >}}Early Flake Detection{{< /ui >}}를 켭니다.

## 호환성 {#compatibility}
{{< tabs >}}
{{% tab "JavaScript/TypeScript" %}}

`dd-trace-js>=5.23.0`

테스트 프레임워크 호환성은 `playwright`를 제외하고 [Test Optimization Compatibility][1]와 동일하며, 해당 프레임워크는 `>=1.38.0`부터 지원됩니다.

[1]: /ko/tests/setup/javascript/?tab=cloudciprovideragentless#compatibility
{{% /tab %}}

{{% tab "Java" %}}

`dd-trace-java>=1.34.0`

테스트 프레임워크 호환성은 `Scala Weaver`를 제외하고 [Test Optimization Compatibility][2]와 동일합니다.

[2]: /ko/tests/setup/java/#compatibility
{{% /tab %}}

{{% tab ".NET" %}}

`dd-trace-dotnet>=2.51.0`

{{% /tab %}}

{{% tab "Python" %}}

`dd-trace-py >= 3.0.0`(`pytest >= 7.2.0`)

{{% /tab %}}

{{% tab "Ruby" %}}

`datadog-ci-rb>=1.5.0`

{{% /tab %}}

{{% tab "Go" %}}

`ddtest >= 1.14.0`

{{% /tab %}}

{{% tab "Swift" %}}

`dd-sdk-swift-testing>=2.5.2`

{{% /tab %}}

{{< /tabs >}}

<div class="alert alert-warning">
알려진 테스트가 100,000개를 초과하는 테스트 서비스에는 알려진 테스트 엔드포인트에서 페이지네이션을 지원하는 Datadog 라이브러리 버전이 필요합니다. 위의 최소 버전은 EFD의 초기 릴리스를 다루며, 페이지네이션 지원은 나중에 추가되었습니다. 이 기능이 없으면 라이브러리가 알려진 테스트 기준을 가져올 수 없으며 해당 세션에 대해 Early Flake Detection이 실행되지 않습니다.
</div>

다음 Datadog 라이브러리 버전은 알려진 테스트 엔드포인트에 대한 페이지네이션 지원을 추가합니다.

| 라이브러리                | 최소 버전 |
| ---------------------- | --------------- |
| `dd-trace-js`          | 5.94.0          |
| `dd-trace-java`        | 1.60.0          |
| `dd-trace-dotnet`      | 3.42.0          |
| `ddtrace` (Python)     | 4.6.0           |
| `datadog-ci` (Ruby)    | 1.27.0          |
| `ddtest` (Go)          | 1.14.0          |
| `dd-sdk-swift-testing` | 2.6.7           |

## Test Optimization Explorer에서 결과 탐색 {#explore-results-in-the-test-optimization-explorer}

[Test Optimization Explorer][8]에서 다음 패싯을 사용하여 Early Flake Detection을 실행하는 세션과 새로운 테스트를 쿼리할 수 있습니다.

* **테스트 세션**: Early Flake Detection을 실행하는 테스트 세션에는 `@test.early_flake.enabled` 태그가 `true`로 설정되어 있습니다.
* **새로운 테스트**: 새로운 테스트에는 `@test.is_new` 태그가 `true`로 설정되어 있으며, 이 테스트에 대한 재시도에는 `@test.is_retry` 태그가 `true`로 설정되어 있습니다.

## 문제 해결 {#troubleshooting}

Early Flake Detection에 문제가 있다고 의심되는 경우 [{{< ui >}}CI/CD Optimization settings{{< /ui >}}][7]을 열고 리포지토리 또는 테스트 서비스를 찾은 다음 Early Flake Detection을 끄세요.

### 새로운 테스트가 재시도되지 않음 {#a-new-test-is-not-being-retried}

이는 몇 가지 이유로 발생할 수 있습니다.

* 이 테스트는 이전에 실행된 적이 있습니다.
* 이 테스트는 실행하는 데 5분 넘게 걸립니다. 테스트 재시도로 인해 CI 파이프라인이 크게 지연될 수 있으므로, 너무 느린 테스트에는 Early Flake Detection을 실행하지 않는 메커니즘이 있습니다.

마지막으로, 테스트 서비스에 알려진 테스트가 100,000개를 초과하고 Datadog 라이브러리 버전이 알려진 테스트 엔드포인트에서 페이지네이션을 지원하지 않는 경우, 라이브러리가 알려진 테스트 기준을 가져올 수 없어 새로운 테스트가 식별되지 않습니다. 이를 방지하려면 최신 트레이서 버전으로 업데이트하세요.

### 새로운 테스트가 아닌데 재시도된 테스트 {#a-test-was-retried-that-is-not-new}

테스트가 14일 이상 활성화되지 않은 경우, 새로운 테스트로 다시 식별될 수 있습니다.

Datadog 라이브러리가 알려진 테스트의 전체 목록을 가져올 수 없는 경우, Datadog 라이브러리가 새로운 테스트가 아닌 테스트를 재시도할 수 있습니다. 이 오류로 인해 CI 파이프라인이 느려지는 것을 방지하는 메커니즘이 있지만, 문제가 발생하면 [Datadog 지원팀][9]에 문의하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/glossary/#flaky-test
[2]: /ko/tests/flaky_test_management
[3]: https://2020.splashcon.org/details/splash-2020-oopsla/78/A-Large-Scale-Longitudinal-Study-of-Flaky-Tests
[4]: /ko/pr_gates/
[5]: /ko/pr_gates/setup
[6]: /ko/tests
[7]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[8]: /ko/tests/explorer/
[9]: /ko/help/
[10]: /ko/account_management/billing/ci_visibility/#test-spans-generated-by-test-optimization-features
[11]: /ko/tests/flaky_management/code_annotations/
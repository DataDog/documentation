---
algolia:
  tags:
  - ci visibility
  - ci visibility billing
  - ci visibility billing questions
  - ci visibility pricing
  - test optimization billing
  - test optimization pricing
further_reading:
- link: /continuous_integration/pipelines
  tag: Documentation
  text: Pipeline Visibility에 대해 알아보기
- link: /continuous_integration/guides/ingestion_control
  tag: Documentation
  text: CI Visibility를 위한 수집 제어에 대해 알아보기
- link: /tests/
  tag: Documentation
  text: Test Optimization에 대해 알아보기
title: CI/CD 최적화 청구
---
## Overview {#overview}

이 가이드에서는 [CI Visibility][1]와 [Test Optimization][7]을 포함하는 CI/CD 최적화의 청구 시 고려 사항 일부를 나열합니다.

## 커미터 계산 {#counting-committers}

커미터는 Git 작성자 이메일 주소로 식별되는 활성 Git 기여자입니다. 청구 목적상 커미터가 특정 월에 3회 이상 커밋한 경우 청구 대상에 포함됩니다.

## 봇이 수행한 커밋 또는 GitHub UI에서 수행된 작업에 대한 청구 {#billing-for-commits-made-by-bots-or-actions-performed-in-the-github-ui}

검증된 봇이 수행하거나 GitHub UI에서 직접 수행된 작업으로 인한 커밋은 Datadog에서 청구하지 않습니다. 이러한 커밋은 청구 계산에서 자동으로 제외됩니다. 검증된 봇만 청구에서 제외됩니다.

## 특정 인원의 커밋 제외 {#excluding-commits-from-specific-people}

네, [제외 필터][2]를 사용하여 특정 인원의 커밋을 제외할 수 있습니다.

## 청구 데이터 보강 {#billing-enrichment}

청구 데이터 보강은 커미터의 이메일 주소를 조인 키로 사용하여 청구 가능한 커미터 메트릭을 [참조 표][5]의 데이터와 연관시킵니다. 이렇게 하면 `vp_name` 또는 `director_name`와 같은 태그가 청구 데이터에 추가되어 조직 구조별로 청구 데이터를 분류할 수 있습니다.

청구 데이터 보강 설정:

1. 커미터 이메일 주소가 포함된 열과 태그로 노출하려는 추가 열(예: `vp_name`)이 있는 [참조 표][5]를 만듭니다.
2. Datadog에서 [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Billing & Committers{{< /ui >}}][6]으로 이동합니다.
3. {{< ui >}}Enrich billing metrics{{< /ui >}}를 켭니다.
4. 사용할 {{< ui >}}Reference table{{< /ui >}} 항목을 선택합니다.
5. 청구 메트릭에 태그로 노출할 참조 표의 열인 {{< ui >}}Enrichment columns{{< /ui >}} 항목을 선택합니다. 모든 열을 포함하려면 비워 두세요.

<div class="alert alert-info">참조 표의 기본 키는 커미터 이메일 주소가 포함된 열이어야 합니다. Datadog은 기본 키를 사용하여 청구 데이터를 참조 표와 조인합니다.</div>

청구 데이터 보강이 설정되면 참조 표의 추가 태그가 기존 청구 가능 커미터 메트릭과 함께 표시됩니다.

## 이메일 주소가 다른 동일 커미터의 중복 제거 {#deduplicating-committers-across-email-addresses}

In some cases, a single developer's commits can be split across multiple Git author emails. For example, a developer might set a different email with `git config user.email` in different repositories. 위에서 설명한 3회 커밋 청구 기준을 충족하는 이메일이 여러 개인 경우, 각각 별도의 커미터로 집계됩니다.

For repositories hosted on GitHub, Datadog can map each Git author email to the underlying GitHub user so that the developer is counted once, even when they push under different emails. 이 기능을 사용하려면 영향을 받는 리포지토리에 `Contents: Read` 권한이 있는 Datadog [GitHub App][3]이 설치되어 있어야 합니다.

This mapping is available for GitHub repositories only. Repositories hosted on GitLab, Azure DevOps, or Bitbucket are not deduplicated.

If your committer count looks higher than expected for GitHub repositories, check that the Datadog GitHub App is installed on those repositories with the `Contents: Read` permission. [GitHub integration tile][4]에서 설치 상태를 검토할 수 있습니다.

## 테스트 스팬 집계 {#counting-test-spans}

Test Optimization에서 모든 개별 테스트 실행은 테스트 스팬으로 집계되지만, Test Optimization 기능이 생성하는 테스트 스팬은 제외됩니다. 테스트 스팬은 플랜에 포함된 커미터별 테스트 스팬 할당량을 초과하는 경우에만 청구서에 영향을 미칩니다.

### Test Optimization 기능이 생성한 테스트 스팬 {#test-spans-generated-by-test-optimization-features}

일부 Test Optimization 기능은 사용자를 대신하여 테스트를 실행하거나 보고합니다. 이러한 기능이 생성하는 테스트 스팬은 청구 대상 테스트 스팬으로 집계되지 않습니다.

- [Auto Test Retries][8], [Early Flake Detection][9] 및 [Attempt to Fix][10] 수정 흐름에서 발생하는 재시도. 테스트의 첫 번째 실행은 청구되지만, 해당 기능이 추가하는 재시도는 청구되지 않습니다.
- [Test Impact Analysis][11]에 의해 건너뛴 테스트.

이러한 테스트 스팬은 여전히 수집 및 인덱싱됩니다. 다른 테스트 스팬과 마찬가지로 [Test Optimization Explorer][12]에서 검색하고 분석할 수 있습니다.

청구 대상 테스트 스팬:

- 테스트 프레임워크에 구성된 재시도입니다.
- 코드 또는 테스트 프레임워크 구성에서 건너뛰는 테스트입니다.

이러한 예외는 커미터가 계산되는 방식에 영향을 주지 않습니다.

## Further Reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/continuous_integration/pipelines
[2]: /ko/continuous_integration/guides/ingestion_control
[3]: /ko/integrations/github/
[4]: https://app.datadoghq.com/integrations/github/
[5]: /ko/reference_tables/
[6]: https://app.datadoghq.com/ci/settings/ci-cd/billing-committers
[7]: /ko/tests/
[8]: /ko/tests/flaky_tests/auto_test_retries/
[9]: /ko/tests/flaky_tests/early_flake_detection/
[10]: /ko/tests/flaky_management/#confirm-fixes-for-flaky-tests
[11]: /ko/tests/test_impact_analysis/
[12]: /ko/tests/explorer/
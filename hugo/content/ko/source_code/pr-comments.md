---
description: 소스 코드 관리 통합을 통해 Datadog이 풀 요청에 자동화된 코멘트를 게시하는 방법을 알아보세요.
further_reading:
- link: /source_code/source-code-management/
  tag: 설명서
  text: 소스 코드 관리 제공업체 통합
- link: /pr_gates/
  tag: 설명서
  text: PR 게이트에 대해 알아보기
title: PR 코멘트
---
PR 코멘트는 Datadog의 [소스 코드 관리 통합][10]을 통해 추가되는 자동화된 코멘트로, 코드 변경 사항에서 감지된 문제를 개발자에게 알리고 경우에 따라 해결 방법을 제안합니다.

<div class="alert alert-warning">
  PR 코멘트는 공개 리포지토리의 풀 요청이나 소스 브랜치와 다른 리포지토리의 대상 브랜치를 대상으로 하는 풀 요청(포크된 리포지토리가 메인 리포지토리로 병합을 시도하는 경우)에서는 지원되지 않습니다.
</div>

노이즈와 혼란을 줄이기 위해 PR당 최대 31개의 고유 코멘트만 허용됩니다. 이러한 코멘트에는 다음이 포함됩니다:
* Datadog이 PR에서 감지한 모든 문제에 대한 상위 수준의 보기를 제공하기 위해 항상 하나의 요약 코멘트가 게시됩니다. 이 코멘트는 PR에 푸시된 새 커밋이 결과를 변경함에 따라 Datadog에 의해 편집됩니다.
* Code Security와 같이 인라인 코멘트를 게시하는 제품의 경우 최대 30개의 인라인 코멘트가 게시됩니다. 각 코멘트는 위반을 유발한 코드 라인에 표시됩니다. PR의 diff에서 30개가 넘는 위반 사항이 새로 발생하면 심각도가 가장 높은 위반 사항 30개가 게시됩니다.
* PR 코멘트(또는 [PR Gates][11])가 활성화된 제품이 아직 결과를 기다리는 중이면 Datadog은 PR 설명에 👀 반응을 게시합니다. 모든 결과가 수신된 이후:
  * 모든 결과가 긍정적이면 반응이 👍으로 변경됩니다.
  * 발견 결과가 하나라도 있으면 요약 코멘트에 해당 발견 결과에 대한 세부 정보가 포함되므로 👀 반응은 제거됩니다.

## CI Visibility를 위한 PR 코멘트 {#pr-comments-for-ci-visibility}

[소스 코드 관리 통합][10]이 올바르게 설치된 경우 [CI Visibility][7]에 처음 온보딩할 때 PR 코멘트가 기본적으로 활성화됩니다. Datadog은 풀 요청에서 감지된 실패한 작업을 요약하는 코멘트를 게시합니다.

{{< img src="source_code_integration/ci-visibility-pr-comment.png" alt="CI Visibility에서 감지한 실패한 작업을 요약하는 PR 코멘트" style="width:100%;">}}

CI Visibility의 PR 코멘트 비활성화:

1. [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][12]를 엽니다.
1. 설정을 적용할 위치를 선택합니다.
   - 모든 리포지토리에 대해 기본적으로 PR 코멘트를 비활성화하려면 {{< ui >}}Organization{{< /ui >}} 탭을 선택합니다.
   - {{< ui >}}Repository-specific{{< /ui >}} 탭을 선택하여 단일 리포지토리에 대해 PR 코멘트를 비활성화합니다.
1. {{< ui >}}General{{< /ui >}}에서 {{< ui >}}PR Comments{{< /ui >}}를 끕니다.

{{< ui >}}PR Comments{{< /ui >}} 설정은 CI Visibility와 Test Optimization 모두에 대한 PR 코멘트를 제어합니다.

## Code Security용 PR 코멘트 {#pr-comments-for-code-security}

[소스 코드 관리 통합][10]이 올바르게 설치된 경우 [Code Security][8]에 처음 온보딩할 때 PR 코멘트가 기본적으로 활성화됩니다. Datadog은 풀 요청에 두 가지 유형의 코멘트를 게시합니다.

1. 풀 요청에서 감지된 새로운 위반 사항을 요약하는 단일 코멘트.

{{< img src="source_code_integration/code-security-summary-pr-comment.png" alt="Code Security에서 감지된 새로운 위반 사항을 요약하는 PR 코멘트" style="width:100%;">}}

2. 풀 요청에서 감지된 각 위반 사항에 대한 인라인 코멘트로, 풀 요청의 diff에서 위반을 유발한 코드 줄에 직접 배치됩니다.

{{< img src="source_code_integration/code-security-inline-pr-comment.png" alt="Code Security에서 감지된 특정 위반 사항에 대한 인라인 코멘트" style="width:100%;">}}

Code Security에 대한 PR 코멘트를 비활성화하려면 [Code Security 리포지토리 설정][13]으로 이동하세요.

## Test Optimization용 PR 코멘트 {#pr-comments-for-test-optimization}

[소스 코드 관리 통합][10]이 올바르게 설치된 경우 [Test Optimization][9]에 처음 온보딩할 때 PR 코멘트가 기본적으로 활성화됩니다. Datadog은 풀 요청에서 감지된 실패한 테스트와 불안정한 테스트를 요약하는 코멘트를 게시합니다.

{{< img src="source_code_integration/test-optimization-pr-comment.png" alt="Test Optimization에서 감지된 실패한 테스트와 불안정한 테스트를 요약하는 PR 코멘트" style="width:100%;">}}

Test Optimization에 대한 PR 코멘트를 비활성화하려면 [CI Visibility용 PR 코멘트](#pr-comments-for-ci-visibility) 섹션에 설명된 대로 [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][12]에서 {{< ui >}}PR Comments{{< /ui >}}를 끕니다. 이 설정은 CI Visibility에 대한 PR 코멘트도 비활성화합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[7]: /ko/continuous_integration/
[8]: /ko/security/code_security/
[9]: /ko/tests/
[10]: /ko/source_code/source-code-management/
[11]: /ko/pr_gates
[12]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[13]: https://app.datadoghq.com/security/configuration/code-security/settings
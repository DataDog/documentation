---
aliases:
- /ko/tests/guides/setup_new_flaky_pr_gate/
description: 새로운 불안정한 테스트 풀 요청 게이트를 설정하는 방법을 알아보세요.
further_reading:
- link: /tests
  tag: 설명서
  text: Test Optimization에 대해 알아보기
- link: /tests/flaky_tests
  tag: 설명서
  text: 불안정한 테스트 알아보기
- link: /tests/flaky_management
  tag: 설명서
  text: 불안정한 테스트(Flaky Test) 관리에 대해 알아보기
title: 신규 불안정한 테스트 PR 게이트 설정
---
## 개요 {#overview}

[신규 불안정한 테스트 PR 게이트][3]는 최소 하나의 신규 불안정한 테스트를 도입하는 풀 요청을 차단합니다. 이는 기본 브랜치에 불안정한 테스트가 포함되지 않도록 하는 데 도움이 됩니다.

신규 불안정한 테스트란 다음 조건을 만족하는 테스트입니다.

- 풀 요청 브랜치에 추가되었으며 다른 브랜치에서 실행된 적이 없는 테스트.
- 처음으로 [불안정한 동작][2]을 보인 테스트.

<div class="alert alert-info"><a href="/tests/flaky_tests/early_flake_detection">Early Flake Detection</a> 및 <a href="/tests/flaky_management/#confirm-fixes-for-flaky-tests">Attempt To Fix</a>를 통한 자동 수정 확인은 네이티브 라이브러리에서만 지원되며, <a href="/tests/setup/junit_xml/">JUnit XML 업로드</a>에서는 지원되지 않습니다. JUnit XML 업로드를 사용하는 경우, 수정 사항을 수동으로 확인하고 <a href="/tests/flaky_management">Flaky Tests Management</a>에서 해당 테스트를 {{< ui >}}Fixed{{< /ui >}}로 표시합니다.</div>

시작에 앞서 다음 작업을 수행합니다.

- 사용하는 언어에 맞게 [Test Optimization][1]을 설정합니다.
- 신규 불안정한 테스트 탐지를 개선하려면 [Early Flake Detection][4]을 활성화합니다. [지원되는 기능][5]을 확인하세요.

## 작동 방식 {#how-it-works}

Datadog이 기능 브랜치에서 신규 불안정한 테스트를 하나 이상 탐지하면 PR 게이트가 실패합니다.

## PR 게이트 설정 {#set-up-the-pr-gate}

1. [Create Rule][3]로 이동하여 {{< ui >}}New Flaky Tests{{< /ui >}}을 선택합니다.

{{< img src="pr_gates/setup/flaky_tests.png" alt="풀 리퀘스트가 최소 하나의 신규 불안정한 테스트를 도입할 때 실패하는 PR 게이트 규칙" style="width:100%" >}}

2. 규칙을 평가할 저장소를 선택합니다. 기본적으로 조직의 모든 저장소에 적용됩니다.

3. **선택 사항**: 신규 불안정한 테스트 탐지를 개선하려면 [Early Flake Detection][4]을 활성화합니다.

PR 게이트를 생성하면 선택한 저장소의 풀 요청에 새로운 상태 확인이 표시됩니다.

{{< img src="pr_gates/setup/pr_gate_preview.png" alt="신규 불안정한 테스트 PR 게이트 미리보기" style="width:100%" >}}

## 풀 요청 내 {#in-a-pull-request}

다음 스크린샷은 GitHub를 예로 사용합니다. 상태 확인 및 선택적 PR 댓글이 풀 요청에 나타납니다.

Datadog이 새로운 불안정한 테스트를 감지하면 상태 확인이 실패합니다.

{{< img src="pr_gates/setup/failed_pr_gate.png" alt="새로운 불안정한 테스트가 감지되어 실패한 GitHub 풀 리퀘스트 검사" style="width:100%" >}}

[PR 댓글][6]이 활성화된 경우, Datadog은 새로운 불안정한 테스트와 해당 오류 메시지를 나열하는 댓글을 추가합니다.

{{< img src="pr_gates/setup/new_flaky_test_pr_comment.png" alt="새로운 불안정한 테스트를 보여주는 GitHub 풀 요청 댓글" style="width:100%" >}}

실패한 확인을 열면 Datadog이 Datadog UI에 PR 게이트 세부 정보를 표시합니다.

{{< img src="pr_gates/setup/pr_gate_detail.png" alt="Datadog PR 게이트 세부 정보 보기" style="width:100%" >}}

## PR 게이트 통과 {#make-the-pr-gate-pass}

PR 게이트는 불안정한 테스트가 [Flaky Tests Management][9]에서 {{< ui >}}Fixed{{< /ui >}}로 표시될 때까지 빨간색으로 유지됩니다.

새로운 불안정한 테스트를 Fixed로 표시하는 방법은 두 가지가 있습니다: 

1. **(권장)** 자동으로 트리거되는 [Attempt To Fix][8]
2. 수동으로 테스트를 [Fixed][12]로 표시


### 자동으로 트리거되는 Attempt To Fix {#automatically-triggered-attempt-to-fix}

새로운 불안정한 테스트가 [지원되는 네이티브 라이브러리][7] 중 하나에 의해 보고되면, 감지 후 다음 테스트 실행 시 [Attempt To Fix][8]가 자동으로 트리거됩니다. 네이티브 라이브러리가 테스트를 재시도하여 불안정성이 해결되었는지 확인합니다. 예상 흐름:

1. 개발자가 새 테스트를 푸시합니다.
1. CI가 실행되고 테스트가 새로 불안정한 것으로 감지됩니다.
1. 신규 불안정한 테스트 PR 게이트가 실패합니다.
1. 개발자가 수정 사항을 푸시합니다.
1. 네이티브 라이브러리는 수정 사항을 확인하기 위해 새로 불안정한 테스트를 재시도합니다.
    - 수정 사항이 적용되면 PR 게이트가 통과됩니다.
    - 수정 사항이 적용되지 않으면 PR 게이트가 실패합니다.

### 테스트를 수동으로 Fixed로 표시 {#manually-mark-the-test-as-fixed}

**참고**: 테스트가 [지원되는 네이티브 라이브러리][7]로 보고되는 경우에는 이 작업이 필요하지 않습니다.

새로 불안정한 테스트가 [JUnit XML 업로드][10]로 보고되는 경우, 수정 사항을 직접 확인한 다음 테스트를 수동으로 Fixed로 표시해야 합니다. 예상 흐름:

1. 개발자가 새 테스트를 푸시합니다.
1. CI가 실행되고 테스트가 새로 불안정한 것으로 감지됩니다.
1. 신규 불안정한 테스트 PR 게이트가 실패합니다.
1. 개발자가 수정 사항을 푸시합니다.
1. CI를 재시도하거나 프로그래밍 방식의 재시도를 사용하는 등 수정 사항을 수동으로 확인합니다.
    - 수정 사항이 적용되었다면 테스트를 수동으로 Fixed로 표시합니다. PR 게이트가 통과됩니다.
    - 수정 사항이 적용되지 않았다면 반복 작업을 계속합니다. PR 게이트가 실패합니다.

#### 새로운 불안정한 테스트를 수동으로 Fixed로 표시하는 방법 {#how-to-manually-mark-the-new-flaky-test-as-fixed}

Datadog UI에서 PR 게이트 세부 정보에 있는 링크를 클릭합니다.

{{< img src="pr_gates/setup/pr_gate_detail_test.png" alt="Flaky Tests Management 링크가 포함된 Datadog PR 게이트 세부 정보 보기" style="width:100%" >}}

이 링크를 클릭하면 Datadog UI에서 [Flaky Tests Management][9]가 열리고 해당 테스트가 선택됩니다.

{{< img src="pr_gates/setup/flaky_test_detail.png" alt="선택된 테스트가 포함된 Datadog Flaky Tests Management 보기" style="width:70%" >}}

상태를 {{< ui >}}Active{{< /ui >}}에서 {{< ui >}}Fixed{{< /ui >}}로 변경합니다.

{{< img src="pr_gates/setup/fix_flaky_test.png" alt="Fixed가 표시된 Datadog Flaky Tests Management 상태 메뉴" style="width:70%" >}}

## GitHub에서 PR 게이트 필수 설정 {#require-the-pr-gate-in-github}

GitHub를 사용하는 경우, 브랜치 보호 설정에서 PR 게이트를 필수 상태 확인으로 표시할 수 있습니다.

기본적으로 PR 게이트는 선택 사항이므로, 새로운 불안정한 테스트가 감지되어도 풀 요청을 병합할 수 있습니다.

{{< img src="pr_gates/setup/github_required_check.png" alt="PR 게이트 상태 확인을 요구하는 GitHub 브랜치 보호 규칙" style="width:70%" >}}

자세한 내용은 [상태 확인][11]에 관한 GitHub 설명서를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tests/
[2]: /ko/tests/flaky_tests
[3]: https://app.datadoghq.com/ci/pr-gates/rule/create?dataSource=test_optimization
[4]: /ko/tests/flaky_tests/early_flake_detection
[5]: /ko/tests/#supported-features
[6]: /ko/source_code/pr-comments/
[7]: /ko/tests/#setup
[8]: /ko/tests/flaky_management/#confirm-fixes-for-flaky-tests
[9]: /ko/tests/flaky_management
[10]: /ko/tests/setup/junit_xml/
[11]: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/about-status-checks
[12]: /ko/tests/flaky_management/#change-a-flaky-tests-state
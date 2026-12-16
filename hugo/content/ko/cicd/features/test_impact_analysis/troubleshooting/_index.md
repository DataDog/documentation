---
aliases:
- /ko/intelligent_test_runner/troubleshooting
- /ko/tests/test_impact_analysis/troubleshooting/
further_reading:
- link: /intelligent_test_runner
  tag: 설명서
  text: Test Impact Analysis에 대해 알아보기
title: Test Impact Analysis 문제 해결
---
## 개요 {#overview}

이 페이지는 Test Impact Analysis 관련 문제를 해결하는 데 도움이 되는 정보를 제공합니다. 추가 지원이 필요하면 [Datadog 지원][1]에 문의하세요.

## Test Impact Analysis가 작동하지 않음 {#test-impact-analysis-is-not-working}

[Test Impact Analysis][2]는 커밋 기록과 과거 테스트 실행의 코드 커버리지 정보를 분석하여 실행해야 할 테스트와 안전하게 건너뛸 수 있는 테스트를 결정하는 방식으로 작동합니다. Test Impact Analysis가 올바르게 작동하려면 최소한의 정보가 있어야 합니다.

- `git` 실행 파일이 테스트를 실행하는 호스트에서 사용 가능해야 합니다.
- 저장소에 지난 한 달 동안 최소 두 개의 커밋 기록이 있어야 합니다.
- Test Impact Analysis가 활성화된 과거 커밋의 테스트 실행에서 테스트 코드 커버리지를 수집한 기록이 있어야 합니다.
- git clone에 커밋 및 트리 기록이 포함되어 있어야 합니다. Test Impact Analysis는 기록이 없는 git 복제(`git clone --depth=1` )의 얕은 복제를 해제하려고 시도하지만, 이전 버전의 git에서는 작동하지 않을 수 있습니다. 자동 얕은 복제 해제는 일부 CI 공급자에서 추가 설정이 필요할 수 있습니다(예: Harness CI는 파이프라인이 git 명령을 실행할 수 있도록 [추가 구성][3]이 필요합니다). CI 작업에서 얕은 git 복제를 사용하는 경우, 다음 명령을 사용하여 부분 git 복제로 변경할 수 있습니다. `git clone --filter=blob:none`.

이러한 제한 사항으로 인해 Test Impact Analysis를 처음 활성화할 때는 건너뛴 테스트를 볼 수 없으며, 코드 커버리지가 자동으로 수집되므로 테스트 실행 시간이 평소보다 느릴 수 있습니다.

Test Impact Analysis는 지난 한 달간의 커밋 기록과 테스트 코드 커버리지 정보만 고려합니다. 또한 커밋이 이루어진 지 일주일이 넘은 후에 생성된 코드 커버리지 정보는 고려하지 않습니다.

### 예상보다 적게 건너뛴 테스트 {#fewer-tests-skipped-than-expected}

Test Impact Analysis가 예상보다 적은 테스트를 건너뛰는 예외적인 경우가 있습니다.

- Datadog은 가장 최근 커밋 30개를 분석하므로, Git 기록이 길면 건너뛰는 테스트 수가 줄어들 수 있습니다. 이 숫자는 분석할 코드 커버리지 데이터의 양에 따라 달라질 수 있습니다.
- 5,000개가 넘는 파일을 변경하는 커밋은 영향 분석 대상이 아니므로 해당 커밋의 커버리지 정보는 무시됩니다.
- 16,000개가 넘는 파일을 커버하는 테스트 또는 스위트는 절대 건너뛰지 않습니다.
- 소수의 테스트(약 0.04%)는 건너뛸 수 있더라도 실행될 수 있습니다.

Ruby를 사용하는 경우 `DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite`을 설정하여 스위트 수준 세분성으로 전환하면 건너뛰는 테스트 수를 늘릴 수 있습니다. 자세한 내용은 [테스트 병렬화 구성][8]을 참조하세요.

이러한 동작에 대한 자세한 내용은 [규모 및 정확도 제한][7]을 참조하세요.

### GitHub UI를 통해 포크 동기화 {#synchronizing-a-fork-through-githubs-ui}

[GitHub UI를 통해 포크 동기화][4]를 수행하면 생성된 동기화 커밋에 대해 모든 테스트가 실행됩니다.

### 풀 요청 이벤트에 의해 트리거된 GitHub Actions CI에서 커버리지 수집 {#collecting-coverages-on-github-actions-ci-triggered-by-pull-request-events}

[`pull_request` 트리거][5]를 사용하여 GitHub Actions CI에서 실행되는 테스트는 풀 요청 브랜치의 후속 커밋에서 건너뛰지 않을 수 있습니다. 이 트리거는 Test Impact Analysis에서 고려하지 않는 새로운 병합 커밋을 사용하여 변경 사항을 도입합니다.

### 커밋 스쿼시 및 병합 {#squash-and-merge-your-commits}

[스쿼시 및 병합][6]을 사용하여 커밋을 기본 브랜치에 통합하면 기능 브랜치의 git 기록이 손실됩니다. 결과적으로 Test Impact Analysis는 기능 브랜치에서 최근에 건너뛴 테스트를 기본 브랜치에서 건너뛰지 못할 수 있습니다.

## Test Impact Analysis가 테스트를 잘못 건너뜀 {#test-impact-analysis-incorrectly-skipped-a-test}

Test Impact Analysis는 코드 커버리지를 기반으로 테스트 영향 분석을 수행하여 특정 커밋 또는 커밋 세트에 의해 어떤 테스트가 영향을 받는지 결정합니다. 이 전략은 대부분의 테스트에 효과적이지만, Test Impact Analysis가 실행되어야 할 테스트를 건너뛸 수 있는 알려진 시나리오가 있습니다.

- 라이브러리 종속성 변경
- 컴파일러 옵션 변경
- 외부 서비스 변경
- 데이터 기반 테스트의 데이터 파일 변경

이러한 경우 중 하나를 포함하는 커밋을 작성하는 경우, Git 커밋 메시지 어디에든 `ITR:NoSkip` (대소문자 구분 없음)을 추가하여 Test Impact Analysis에서 테스트 건너뛰기를 강제로 비활성화할 수 있습니다.

### 타사 패키지로 잘못 감지된 패키지 {#packages-incorrectly-detected-as-third-party}

Python에서는 `sumy` 및 `sendgrid`와 같은 일부 패키지가 `test.*` 또는 `tests.*` 패키지 네임스페이스 아래에 모듈을 설치합니다. 3.16.1 이전의 `dd-trace-py` 버전에서는 동일한 이름의 폴더에 위치할 경우 테스트가 타사 패키지로 감지될 수 있습니다. 이러한 패키지 중 하나를 사용하는 경우 테스트에 대한 커버리지 데이터가 불완전할 수 있으며, 이로 인해 실행되어야 할 테스트가 건너뛰어질 수 있습니다. Datadog은 `dd-trace-py`를 3.16.1 버전 이상으로 업그레이드할 것을 권장합니다.

이전 버전의 `dd-trace-py`에서 이 문제를 방지하려면 `DD_THIRD_PARTY_DETECTION_EXCLUDES` 환경 변수를 해당 타사 패키지 목록(예: `DD_THIRD_PARTY_DETECTION_EXCLUDES=sumy,sendgrid`)으로 설정할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/help/
[2]: /ko/tests/test_impact_analysis/
[3]: https://developer.harness.io/kb/continuous-integration/articles/using_git_credentials_from_codebase_connector_in_ci_pipelines_run_step/
[4]: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/syncing-a-fork#syncing-a-fork-branch-from-the-web-ui
[5]: https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows#pull_request
[6]: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges#squash-and-merge-your-commits
[7]: /ko/tests/test_impact_analysis/#scale-and-accuracy-limits
[8]: /ko/tests/test_parallelization/configuration/#environment-variables
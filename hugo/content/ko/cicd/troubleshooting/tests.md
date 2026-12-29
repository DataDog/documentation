---
aliases:
- /ko/tests/troubleshooting/
further_reading:
- link: /continuous_integration/tests
  tag: 설명서
  text: CI 테스트 모니터링 방법 알아보기
title: Test Optimization 문제 해결
---
## 개요 {#overview}

이 페이지는 Test Optimization 관련 문제를 해결하는 데 도움이 되는 정보를 제공합니다. 추가 지원이 필요하면 [Datadog 지원][2]에 문의하세요.

## RUM 세션과 테스트가 연결되지 않음 {#rum-sessions-and-tests-are-not-linked}

RUM 세션과 테스트 결과가 연결되지 않은 경우 다음 원인을 확인하세요:

1. 테스트에 의해 생성된 RUM 세션이 샘플링에서 제외되었을 수 있습니다. [RUM 샘플링 모범 사례][24]를 참조하세요.
2. 대기 시간이 만료되기 전에 RUM 세션이 플러시되지 않았을 수 있습니다. `DD_CIVISIBILITY_RUM_FLUSH_WAIT_MILLIS` 환경 변수를 기본값인 500밀리초보다 높은 값으로 설정하세요.

## 테스트가 계측되었으나 Datadog에 데이터가 표시되지 않음 {#your-tests-are-instrumented-but-datadog-isnt-showing-any-data}

1. 계측 중인 언어의 [{{< ui >}}Tests{{< /ui >}}][3] 페이지로 이동하여 사용 중인 테스트 프레임워크가 **Compatibility** 섹션에서 지원되는지 확인하세요.
2. [{{< ui >}}Test Runs{{< /ui >}}][4] 섹션에 테스트 결과가 표시되는지 확인하세요. 해당 섹션에는 결과가 표시되지만 저장소 목록이나 개별 저장소를 볼 때 [{{< ui >}}Test Health{{< /ui >}}][5]에 결과가 표시되지 않는다면 Git 정보가 누락된 것입니다. 문제를 해결하려면 [Test Runs에는 데이터가 표시되지만 Test Health에는 표시되지 않음](#data-appears-in-test-runs-but-not-test-health)을 참조하세요.
3. Datadog Agent를 통해 데이터를 보고하는 경우, 테스트를 실행하는 호스트에서 Agent의 호스트 및 포트로 [네트워크 연결][15]이 가능한지 확인하세요. `DD_AGENT_HOST` 환경 변수에 적절한 Agent 호스트 이름을, `DD_TRACE_AGENT_PORT` 환경 변수에 적절한 포트를 설정하여 테스트를 실행하세요. SDK에서 [디버그 모드][6]를 활성화하여 Agent에 대한 연결을 확인할 수 있습니다.
4. Datadog으로 데이터를 직접 보고하는 경우('Agentless 모드'), 테스트를 실행하는 호스트에서 Datadog 호스트로 [네트워크 연결][16]이 가능한지 확인하세요. SDK에서 [디버그 모드][6]를 활성화하여 Datadog에 대한 연결을 확인할 수 있습니다.
5. 여전히 결과가 표시되지 않으면 [고객 지원팀에 문의][2]하여 문제 해결 도움을 받으세요.

## JUnit 테스트 보고서 업로드(`datadog-ci` 사용) 시 일부 또는 모든 테스트 누락 {#you-are-uploading-junit-test-reports-with-datadog-ci-but-some-or-all-tests-are-missing}
`datadog-ci` CLI를 사용하여 JUnit 테스트 보고서 파일을 업로드했는데 테스트가 보이지 않는다면, 보고서가 잘못된 것으로 간주되어 테스트가 제외되고 있을 가능성이 높습니다.

다음과 같은 경우 JUnit 테스트 보고서가 잘못된 것으로 간주됩니다:
* 보고된 테스트의 타임스탬프가 보고서 업로드 시점보다 **71시간** 넘게 이전인 경우.
* 이름이 없는 testsuite.

## Test Runs에는 데이터가 표시되지만 Test Health에는 표시되지 않음 {#data-appears-in-test-runs-but-not-test-health}

{{< ui >}}Test Runs{{< /ui >}} 탭에서는 테스트 결과 데이터를 볼 수 있지만 저장소 목록이나 개별 저장소를 볼 때 {{< ui >}}Test Health{{< /ui >}}에는 나타나지 않는다면, Git 메타데이터(저장소, 커밋 또는 브랜치)가 누락되었을 가능성이 큽니다. 이 경우가 맞는지 확인하려면 [{{< ui >}}Test Runs{{< /ui >}}][4] 섹션에서 테스트 실행을 열고 `git.repository_url`, `git.commit.sha` 또는 `git.branch`가 없는지 확인하세요. 이 태그들이 채워져 있지 않으면 [{{< ui >}}Test Health{{< /ui >}}][5] 페이지의 저장소 섹션에 아무것도 표시되지 않습니다.

1. 트레이서는 CI 공급자가 설정한 환경 변수가 있는 경우 이를 먼저 사용하여 Git 정보를 수집합니다. 지원되는 각 CI 공급자에 대해 SDK가 읽으려고 시도하는 환경 변수 목록은 [컨테이너 내에서 테스트 실행][7]을 참조하세요. 최소한 이 작업으로 저장소, 커밋 해시 및 브랜치 정보가 채워집니다.
2. 다음으로, 트레이서는 `.git` 폴더가 있는 경우 `git` 명령을 실행하여 Git 메타데이터를 가져옵니다. 이 작업으로 커밋 메시지, 작성자 및 커밋 수행자 정보를 포함한 모든 Git 메타데이터 필드가 채워집니다. `.git` 폴더가 존재하고 `git` 바이너리가 설치되어 `$PATH`에 있는지 확인하세요. 이 정보는 이전 단계에서 감지되지 않은 속성을 채우는 데 사용됩니다.
3. 환경 변수를 사용하여 수동으로 Git 정보를 제공할 수도 있으며, 이는 이전 단계에서 감지된 정보보다 우선합니다.

   Git 정보를 제공하기 위해 지원되는 환경 변수는 다음과 같습니다:

   `DD_GIT_REPOSITORY_URL` **(필수)**
   : 코드가 저장된 저장소의 URL입니다. HTTP 및 SSH URL이 모두 지원됩니다.<br/>
   **예시**: `git@github.com:MyCompany/MyApp.git`, `https://github.com/MyCompany/MyApp.git`

   `DD_GIT_COMMIT_SHA` **(필수)**
   : 전체(40자 길이의 SHA1) 커밋 해시입니다.<br/>
   **예시**: `a18ebf361cc831f5535e58ec4fae04ffd98d8152`

   `DD_GIT_COMMIT_AUTHOR_EMAIL` **(필수)**
   : 커밋 작성자 이메일입니다.<br/>
   **예시**: `john@example.com`

   `DD_GIT_COMMIT_AUTHOR_NAME`
   : 커밋 작성자 이름입니다.<br/>
   **예시**: `John Smith`

   `DD_GIT_COMMIT_AUTHOR_DATE`
   : ISO 8601 형식의 커밋 작성자 날짜입니다.<br/>
   **예시**: `2021-03-12T16:00:28Z`

   `DD_GIT_COMMIT_COMMITTER_EMAIL`
   : 커밋 커미터 이메일입니다.<br/>
   **예시**: `jane@example.com`

   `DD_GIT_COMMIT_COMMITTER_NAME`
   : 커밋 커미터 이름입니다.<br/>
   **예시**: `Jane Smith`

   `DD_GIT_COMMIT_COMMITTER_DATE`
   : ISO 8601 형식의 커밋 커미터 날짜입니다.<br/>
   **예시**: `2021-03-12T16:00:28Z`

   `DD_GIT_COMMIT_MESSAGE`
   : 커밋 메시지입니다.<br/>
   **예시**: `Set release number`

   `DD_GIT_BRANCH`
   : 테스트 중인 Git 브랜치입니다. 태그 정보를 대신 제공하는 경우 비워 두세요.<br/>
   **예시**: `develop`

   `DD_GIT_TAG`
   : 테스트 중인 Git 태그입니다(해당되는 경우). 브랜치 정보를 대신 제공하는 경우 비워 두세요.<br/>
   **예시**: `1.0.1`

4. CI 공급자 환경 변수를 찾을 수 없는 경우, 테스트 결과는 Git 메타데이터 없이 전송됩니다.

### 총 테스트 시간이 비어 있음 {#the-total-test-time-is-empty}
총 테스트 시간을 볼 수 없는 경우, 테스트 모음 수준의 가시성이 활성화되지 않았을 가능성이 높습니다. 확인하려면 [지원되는 기능][14]에서 사용 중인 언어가 테스트 모음 수준의 가시성을 지원하는지 확인하세요. 테스트 모음 수준의 가시성이 지원되는 경우 트레이서를 최신 버전으로 업데이트하세요.

SDK 버전을 업데이트한 후에도 총 시간이 표시되지 않으면 [Datadog 지원팀][2]에 문의하여 도움을 받으세요.

### 총 테스트 시간이 예상과 다름 {#the-total-test-time-is-different-than-expected}

#### 총 시간 계산 방법 {#how-total-time-is-calculated}
총 시간은 최대 테스트 세션 기간의 합계로 정의됩니다.

1. 테스트 세션 지문별로 그룹화된 테스트 세션의 최대 기간이 계산됩니다.
2. 최대 테스트 세션 기간이 합산됩니다.

## 일관되지 않은 Git 정보 {#inconsistent-git-information}

Datadog 네이티브 테스트 라이브러리는 다음 두 가지 소스에서 `git.*` 태그를 채웁니다:

- GitHub Actions의 [`GITHUB_SHA`][19] 또는 GitLab CI/CD의 [`CI_COMMIT_SHA`][20]와 같은 CI 공급자 환경 변수입니다. 이러한 값은 작업이 시작될 때 설정되며 나중에 작업이 로컬 체크아웃을 수정하더라도 업데이트되지 않습니다.
- `git` 실행 파일을 통한 로컬 Git 저장소입니다. 이는 커밋 메시지, 작성자, 커미터 세부 정보와 같이 CI 제공업체 변수에 포함되지 않을 수 있는 메타데이터를 제공합니다. 이 메타데이터는 테스트 실행 시 체크아웃된 커밋을 반영합니다.

이러한 소스는 서로 다른 커밋을 설명할 수 있으므로 보고된 `git.*` 태그가 일치하지 않을 수 있습니다.

GitHub Actions에서 [`pull_request`][21] 워크플로는 `GITHUB_SHA`을 병합 커밋으로 설정합니다. 워크플로가 테스트를 실행하기 전에 풀 요청의 헤드 커밋을 체크아웃하면 `git.commit.sha`은 병합 커밋에서 올 수 있고 `git.commit.message`는 체크아웃된 헤드 커밋에서 올 수 있습니다. `push` 워크플로에서 사용자 지정 [`actions/checkout` `ref` 입력][22]은 동일한 불일치를 생성할 수 있습니다.

GitLab CI/CD 작업에서 [`GIT_CHECKOUT: "false"`][23] 및 수동 체크아웃을 사용하면 CI 제공 메타데이터는 파이프라인 커밋을 설명하고 로컬 Git 메타데이터는 수동으로 체크아웃된 커밋을 설명하게 되어 불일치가 발생할 수 있습니다. 테스트를 실행하기 전에 `git checkout`, `git switch`, `git reset --hard`, `git merge`, `git rebase` 또는 `git commit`와 같은 명령을 실행해도 이러한 불일치가 발생할 수 있습니다.

다음 GitHub Actions 워크플로는 일치하지 않는 Git 메타데이터를 보고할 수 있습니다.

```yaml
name: test
on:
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          # GITHUB_SHA still points to the pull request merge commit.
          # The local checkout points to the pull request head commit.
          ref: ${{ github.event.pull_request.head.sha }}
      - run: npm test
        # git.commit.sha can come from GITHUB_SHA.
        # git.commit.message can come from the local Git checkout.
```

다음 GitLab CI/CD 작업은 유사한 불일치를 생성할 수 있습니다.

```yaml
test:
  variables:
    # CI_COMMIT_SHA still points to the commit that created the pipeline.
    # The runner does not update the working tree automatically.
    GIT_CHECKOUT: "false"
  script:
    - git fetch origin "$CUSTOM_REF"
    # The local checkout points to CUSTOM_REF before tests run.
    - git checkout "$CUSTOM_REF"
    - npm test
    # git.commit.sha can come from CI_COMMIT_SHA.
    # Other git.* tags can come from the local Git checkout.
```

일관된 메타데이터를 보고하려면 테스트를 실행하기 전에 관련 [`DD_GIT_*` 환경 변수](#data-appears-in-test-runs-but-not-test-health)를 명시적으로 설정합니다. 이러한 변수는 CI 제공업체 변수 및 로컬 Git 메타데이터보다 우선합니다. 작업을 트리거한 커밋이나 작업 중에 체크아웃된 사용자 지정 커밋과 같이 Datadog에서 보고할 커밋 메타데이터로 설정합니다.

## 예상과 다른 테스트 상태 수치 {#the-test-status-numbers-are-not-what-is-expected}

테스트 상태 숫자는 수집된 고유 테스트를 기준으로 계산됩니다. 테스트의 고유성은 테스트 스위트와 이름뿐만 아니라 테스트 매개변수와 테스트 구성에 의해서도 정의됩니다.

### 예상보다 낮은 수치 {#the-numbers-are-lower-than-expected}

수치가 예상보다 낮다면, 사용 중인 라이브러리나 테스트 데이터 수집 도구가 테스트 매개변수 및/또는 일부 테스트 구성을 수집하지 못할 가능성이 높습니다.

1. JUnit 테스트 보고서 파일을 업로드하는 경우:
    1. 서로 다른 환경 구성에서 동일한 테스트를 실행하는 경우, [업로드 중에 해당 구성 태그를 설정하고 있는지 확인하세요][10].
    2. 매개변수화된 테스트를 실행하는 경우, JUnit 보고서에 해당 정보가 없을 가능성이 매우 높습니다. [네이티브 라이브러리를 사용하여 테스트 데이터를 보고해 보세요][3].
2. 여전히 예상한 결과가 표시되지 않으면 [Datadog 지원팀에 문의하여][2] 문제 해결 도움을 받으세요.

### 통과/실패/건너뛰기 수치가 예상과 다름 {#the-passedfailedskipped-numbers-are-different-than-expected}

동일한 커밋에 대해 동일한 테스트가 여러 번 수집되었으나 상태가 다른 경우, 집계된 결과는 아래 표의 알고리즘을 따릅니다.

| **테스트 상태 - 첫 번째 시도** | **테스트 상태 - 재시도 #1** | **결과** |
|-----------------------------|----------------------------|------------|
| `Passed`                    | `Passed`                   | `Passed`   |
| `Passed`                    | `Failed`                   | `Passed`   |
| `Passed`                    | `Skipped`                  | `Passed`   |
| `Failed`                    | `Passed`                   | `Passed`   |
| `Failed`                    | `Failed`                   | `Failed`   |
| `Failed`                    | `Skipped`                  | `Failed`   |
| `Skipped`                   | `Passed`                   | `Passed`   |
| `Skipped`                   | `Failed`                   | `Failed`   |
| `Skipped`                   | `Skipped`                  | `Skipped`  |

## 기본 브랜치가 올바르지 않음 {#the-default-branch-is-not-correct}

### 제품에 미치는 영향 {#how-it-impacts-the-product}

기본 브랜치는 다음과 같은 제품의 일부 기능을 구동하는 데 사용됩니다.

- 테스트 페이지의 기본 브랜치 목록: 이 목록에는 기본 브랜치만 표시됩니다. 잘못된 기본 브랜치를 설정하면 기본 브랜치 목록에서 데이터가 누락되거나 잘못된 데이터가 표시될 수 있습니다.

- 새로운 불안정 테스트: 현재 기본 브랜치에서 불안정한 것으로 분류되지 않은 테스트입니다. 기본 브랜치가 올바르게 설정되지 않으면 새로 감지된 불안정 테스트 수가 잘못될 수 있습니다.

- Pipelines 목록: 파이프라인 목록에는 기본 브랜치만 표시됩니다. 잘못된 기본 브랜치를 설정하면 파이프라인 목록에서 데이터가 누락되거나 잘못된 데이터가 표시될 수 있습니다.

### 기본 브랜치 수정 방법 {#how-to-fix-the-default-branch}

관리자 권한이 있는 경우 [{{< ui >}}Repository Settings Page{{< /ui >}}][11]에서 업데이트할 수 있습니다.

## 특정 테스트 케이스의 실행 기록을 사용할 수 없는 문제 {#execution-history-is-not-available-for-a-specific-test-case}

동일한 문제의 다른 증상은 다음과 같습니다.
- 테스트 케이스가 불안정성을 보이더라도 불안정한 것으로 분류되지 않습니다.
- [Test Impact Analysis][12]을 통해 테스트 케이스를 건너뛸 수 없습니다.

하나 이상의 테스트 매개변수가 비결정적(예: 현재 날짜 또는 난수 포함)이기 때문에 [테스트 케이스 구성][13]이 불안정할 가능성이 높습니다.

이 문제를 해결하는 가장 좋은 방법은 테스트 실행 간에 테스트 파라미터가 동일한지 확인하는 것입니다.

## 세션 기록, 성능 또는 코드 커버리지 탭에 단일 실행만 표시됨 {#session-history-performance-or-code-coverage-tab-only-show-a-single-execution}

이는 불안정한 테스트 세션 지문으로 인해 발생할 가능성이 높습니다. Datadog은 테스트 세션 간의 대응 관계를 설정하기 위해 일련의 파라미터를 검사합니다. 테스트를 실행하는 데 사용된 테스트 명령이 그중 하나입니다. 테스트 명령에 임시 폴더와 같이 실행할 때마다 변경되는 문자열이 포함되어 있으면 Datadog은 해당 세션들이 서로 관련이 없다고 간주합니다. 예를 들면 다음과 같습니다.

- `yarn test --temp-dir=/var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`
- `mvn test --temp-dir=/var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`
- `bundle exec rspec --temp-dir=/var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`
- `dotnet test --results-directory /var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`

이는 `DD_TEST_SESSION_NAME` 환경 변수를 사용하여 해결할 수 있습니다. `DD_TEST_SESSION_NAME`을 사용하여 테스트 그룹을 식별합니다. 이 태그의 예시 값은 다음과 같습니다.

- `unit-tests`
- `integration-tests`
- `smoke-tests`
- `flaky-tests`
- `ui-tests`
- `backend-tests`

## Test Impact Analysis에서 절약된 시간이 표시되지 않음 {#test-impact-analysis-does-not-show-any-time-saved}

이 역시 불안정한 테스트 세션 지문으로 인해 발생합니다. 자세한 내용은 [세션 기록, 성능 또는 코드 커버리지 탭에 단일 실행만 표시됨](#session-history-performance-or-code-coverage-tab-only-show-a-single-execution) 섹션을 참조하세요.

## 불안정한 테스트 관리 태그가 누락되었거나 테스트 이벤트에서 태그의 순서가 예상과 다름 {#flaky-test-management-tags-are-missing-or-have-an-unexpected-order-in-test-events}

짧은 시간(1초 미만) 내에 불안정한 테스트를 여러 번 재시도하면 테스트 실행 이벤트에 예상치 못한 `@test.is_flaky`, `@test.is_known_flaky` 또는 `@test.is_new_flaky` 태그가 포함될 수 있습니다. 이는 불안정한 테스트 감지 시스템의 경합 상태로 인해 발생하는 알려진 제한 사항입니다. 경우에 따라 테스트 실행 이벤트가 순서대로 처리되지 않아 태그가 이벤트의 논리적 순서를 따르지 않을 수 있습니다.

## Vitest 테스트 기간 오버헤드가 높음 {#vitest-test-duration-overhead-is-high}

기본적으로 Vitest의 [`isolate`][17] 옵션은 `true`이므로 각 테스트 파일이 자체 포크 또는 스레드에서 실행됩니다. Vitest는 ESM을 우선 사용하며 계측을 위해 [import-in-the-middle][18]에 의존하므로 스위트가 시작될 때마다 설정 비용이 발생합니다. 격리 기능을 사용하면 파일마다 해당 설정 비용이 반복적으로 발생합니다. 설정 시간이 벽시계 시간을 압도할 수 있기 때문에 작고 빠른 스위트가 많을 때 그 영향이 가장 큽니다.

오버헤드를 줄이려면 Vitest 구성 파일에서 `isolate: false`를 설정하거나 테스트 명령에 `--no-isolate`를 전달하세요.

더 낮은 워커 시작 오버헤드로 Vitest 격리를 활성 상태로 유지하려면 `DD_EXPERIMENTAL_TEST_OPT_VITEST_NO_WORKER_INIT=true`를 설정하세요. 이 옵션은 `dd-trace` v5(`5.111.0`부터) 및 v6(`6.0.0`부터)에서 사용할 수 있습니다. 이 옵션은 Vitest `3.2.6` 이상 버전에서 격리된 Vitest 워커-풀 실행에 적용되며, 지원되지 않는 구성의 경우 일반 워커 계측으로 폴백됩니다.

이 모드는 Vitest 워커에서 `dd-trace`를 초기화하지 않으므로 다음 기능이 지원되지 않습니다.

- 사용자 지정 테스트 태그
- 사용자 지정 스팬
- 테스트 코드의 로그 상관관계
- 실패한 테스트 재실행

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.jenkins.io/doc/book/system-administration/viewing-logs/
[2]: /ko/help/
[3]: /ko/continuous_integration/tests/
[4]: https://app.datadoghq.com/ci/test/runs
[5]: https://app.datadoghq.com/ci/test/health
[6]: /ko/tracing/troubleshooting/tracer_debug_logs
[7]: /ko/continuous_integration/tests/containers/
[8]: https://github.com/travisjeffery/timecop
[9]: https://github.com/spulec/freezegun
[10]: /ko/continuous_integration/tests/junit_upload/?tabs=linux#collecting-environment-configuration-metadata
[11]: https://app.datadoghq.com/source-code/repositories
[12]: /ko/tests/test_impact_analysis/
[13]: /ko/tests/#parameterized-test-configurations
[14]: /ko/tests/#supported-features
[15]: /ko/agent/configuration/network/
[16]: /ko/tests/network/
[17]: https://vitest.dev/config/isolate
[18]: https://github.com/nodejs/import-in-the-middle
[19]: https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
[20]: https://docs.gitlab.com/ci/variables/predefined_variables/
[21]: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request
[22]: https://github.com/actions/checkout#usage
[23]: https://docs.gitlab.com/ci/runners/configure_runners/#git-checkout
[24]: /ko/real_user_monitoring/guide/best-practices-for-rum-sampling/
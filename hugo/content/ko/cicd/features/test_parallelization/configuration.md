---
aliases:
- /ko/tests/test_parallelization/configuration/
description: 테스트 병렬화 환경 변수, 병렬성 선택, 워커 설정 및 플랜 아티팩트를 구성합니다.
further_reading:
- link: /tests/test_parallelization/setup/
  tag: 설명서
  text: 테스트 병렬화 설정
- link: /tests/test_parallelization/troubleshooting/
  tag: 설명서
  text: 테스트 병렬화 문제 해결
- link: /tests/test_parallelization/best_practices/
  tag: 설명서
  text: 테스트 병렬화 모범 사례
title: 테스트 병렬화 구성
---
안내에 따라 설정하려면 [테스트 병렬화 설정](/tests/test_parallelization/setup/)을 참조하세요.

## 환경 변수 {#environment-variables}

대부분의 `ddtest` 설정은 CLI 플래그 또는 환경 변수로 전달할 수 있습니다. CLI 플래그가 환경 변수보다 우선합니다. 프레임워크를 명시적으로 설정하면 플랫폼도 설정됩니다. 감지 결과 여러 플랫폼이나 프레임워크가 일치하는 경우 명시적으로 선택하세요.

`ruby`을 `rspec` 또는 `minitest`과 함께 사용하고, `python`를 `pytest`과 함께 사용하며, `javascript`을 아래 나열된 JavaScript 프레임워크와 함께 사용하세요. 계획 및 실행 시 동일한 설정을 유지하세요.

`DD_TEST_OPTIMIZATION_RUNNER_PLATFORM`
: 프로그래밍 언어입니다.<br/>
**CLI 플래그:** `--platform`<br/>
**기본값:** 현재 디렉터리에서 자동 감지됨<br/>
**지원되는 값:** `ruby`, `python`, `javascript`

`DD_TEST_OPTIMIZATION_RUNNER_FRAMEWORK`
: 테스트 프레임워크입니다.<br/>
**CLI 플래그:** `--framework`<br/>
**기본값:** 현재 디렉터리에서 자동 감지됨<br/>
**지원되는 값:** `rspec`, `minitest`, `pytest`, `cucumber`, `cypress`, `jest`, `mocha`, `playwright`, `vitest`, `webdriverio` (별칭 : `wdio`)

`DD_TEST_OPTIMIZATION_RUNNER_COMMAND`
: 기본 테스트 명령을 재정의합니다. `ddtest`은 선택된 테스트 파일과 프레임워크별 설정을 제공합니다. RSpec, Minitest, pytest, Cucumber.js, Cypress, Jest, Mocha, Playwright 및 WebdriverIO에서 지원됩니다. Vitest는 이 설정을 거부합니다. 자세한 내용은 [사용자 지정 테스트 명령](#custom-test-commands)을 참조하세요.<br/>
**CLI 플래그:** `--command`<br/>
**기본값:** 비어 있음<br/>
**예시:** `bundle exec rspec --profile`, `pnpm jest --runInBand`, `pytest`

`DD_TEST_OPTIMIZATION_RUNNER_VITEST_CONFIG`
: 계획 및 실행을 위한 Vitest 구성 파일입니다. 상대 경로는 작업 디렉터리를 기준으로 해석되며, 이 설정은 해당 디렉터리를 변경하지 않습니다.<br/>
**CLI 플래그:** `--vitest-config`<br/>
**기본값:** 비어 있음(Vitest 구성 검색 사용)<br/>
**예시:** `vitest.ci.config.ts`

`DD_TEST_OPTIMIZATION_RUNNER_MIN_PARALLELISM`
: 계획 시 `ddtest`가 고려하는 최소 CI 노드 또는 워커 수입니다. 최대값보다 크지 않은 양의 정수를 사용하세요.<br/>
**CLI 플래그:** `--min-parallelism`<br/>
**기본값:** 물리적 CPU 수<br/>
**예시:** `1`

`DD_TEST_OPTIMIZATION_RUNNER_MAX_PARALLELISM`
: 계획 시 `ddtest`가 고려하는 최대 CI 노드 또는 워커 수입니다. 용량 예산 내에서 양의 정수를 사용하세요.<br/>
**CLI 플래그:** `--max-parallelism`<br/>
**기본값:** 물리적 CPU 수<br/>
**예시:** `8`

`DD_TEST_OPTIMIZATION_RUNNER_CI_JOB_OVERHEAD`
: 추가 CI 노드 또는 워커당 음수가 아닌 모델링된 오버헤드입니다. 값이 높을수록 더 적은 러너를 선호합니다.<br/>자세한 내용은 [병렬 처리 선택](#parallelism-selection)을 참조하세요.<br/>
**CLI 플래그:** `--ci-job-overhead`<br/>
**기본값:** `25s`<br/>
**예시:** `25s`, `45s`, `1m`, `1500ms`, `0s`

`DD_TEST_OPTIMIZATION_RUNNER_TARGET_TIME`
: 선택한 분할에 대한 목표 벽시계 시간입니다. `ddtest`는 이 벽시계 시간 이하의 분할을 먼저 고려합니다. 구성된 병렬성 범위 내에서 목표를 충족할 수 있는 분할이 없는 경우, `ddtest`는 예상 벽시계 시간이 가장 짧은 분할을 선택합니다. 자세한 내용은 [병렬성 선택](#parallelism-selection)을 참조하세요.<br/>
**CLI 플래그:** `--target-time`<br/>
**기본값:** `0s`<br/>
**예시:** `10m`, `300s`, `1500ms`, `0s`

`DD_TEST_OPTIMIZATION_RUNNER_CI_NODE`
: CI 노드 `N`에 할당된 파일만 실행합니다(여기서 `N`은 0부터 시작하는 인덱스입니다).<br/>
**CLI 플래그:** `--ci-node`<br/>
**기본값:** `-1` (CI 노드 모드 비활성화됨)<br/>
**예시:** `0`

`DD_TEST_OPTIMIZATION_RUNNER_CI_NODE_WORKERS`
: 이 CI 노드에서 시작할 워커 수입니다. 양의 정수를 사용하거나 `ncpu`를 사용하여 사용 가능한 모든 물리적 CPU를 사용합니다.<br/>
**CLI 플래그:** `--ci-node-workers`<br/>
**기본값:** `1`<br/>
**예시:** `2`, `ncpu`

`DD_TEST_OPTIMIZATION_RUNNER_WORKER_ENV`
: 각 워커 프로세스에 대한 환경 변수를 설정합니다. `{{nodeIndex}}` and `{{workerIndex}}` placeholders to give each worker a unique value. For more information, see [Worker environment variables](#worker-environment-variables).<br/>
**CLI flag:** `--worker-env`<br/>
**Default:** Empty<br/>
**Example:** `DB_NAME=testdb{{nodeIndex}}_{{workerIndex}};FIXTURE=fixture{{nodeIndex}}`

`DD_TEST_OPTIMIZATION_RUNNER_TESTS_LOCATION`
: 테스트 파일과 일치하는 글로브(glob) 하나입니다. 기본값은 RSpec에서는 `spec/**/*_spec.rb`, Minitest에서는 `test/**/*_test.rb`, pytest에서는 pytest 설정 또는 `**/{test_*,*_test}.py`, JavaScript 프레임워크에서는 자체 설정입니다. 글로브를 따옴표로 묶고 중괄호를 사용하여 루트를 결합하세요.<br/>**CLI 플래그:**`--tests-location`<br/>**별칭:**`KNAPSACK_PRO_TEST_FILE_PATTERN`<br/>**기본값:**프레임워크 기본값<br/>**예시:**`custom/spec/**/*_spec.rb`, `tests/**/*_test.py`, `packages/**/__tests__/**/*.test.ts`

`DD_TEST_OPTIMIZATION_RUNNER_TESTS_EXCLUDE_PATTERN`
: 검색에서 테스트 파일을 제외하는 데 사용되는 Glob 패턴입니다.<br/>
**CLI 플래그:** `--tests-exclude-pattern`<br/>
**별칭:** `KNAPSACK_PRO_TEST_FILE_EXCLUDE_PATTERN`<br/>
**기본값:** 비어 있음<br/>
**예시:** `spec/system/**/*_spec.rb`

`DD_TEST_OPTIMIZATION_RUNNER_TEST_DISCOVERY_CACHE`
: 복원된 테스트 검색 캐시 파일의 경로입니다. `ddtest`는 계획 전에 이를 가져오고 성공적인 전체 검색 후 내부 검색 캐시를 새로 고칩니다.<br/>
**CLI 플래그:** `--test-discovery-cache`<br/>
**기본값:** 비어 있음<br/>
**예시:** `.ddtest-cache/tests-discovery.json`

`DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE`
: Ruby 및 Python에서 Test Impact Analysis가 건너뛰는 단위를 제어합니다. Ruby 스위트 수준 건너뛰기를 사용하려면 `datadog-ci` 1.34.0 이상이 필요합니다. Python 스위트 모드는 pytest 컬렉션을 실행하지 않고 파일을 검색하며, 자세한 내용은 [pytest 스위트 모드](#pytest-suite-mode)를 참조하세요. 계획 및 테스트 작업 모두에서 환경 변수를 설정하세요. 유효하지 않은 값은 `test`로 대체됩니다.<br/>
**CLI 플래그:** `--test-skipping-mode`<br/>
**기본값:** `test`<br/>
**지원되는 값:** `test`, `suite`

`DD_TEST_OPTIMIZATION_RUNNER_FORCE_FULL_TEST_DISCOVERY`
: 프레임워크가 지원하는 경우 스위트 수준 건너뛰기 모드이거나 Test Impact Analysis가 비활성화된 경우에도 전체 테스트 검색을 요청합니다. 유효한 검색 캐시는 계속 재사용할 수 있습니다. 테스트를 다시 수집하려면 [검색 캐시 새로 고침](/tests/test_parallelization/best_practices/#cache-test-discovery)을 참조하세요.<br/>
**CLI 플래그:** `--force-full-test-discovery`<br/>
**기본값:** `false`<br/>
**지원되는 값:** `true`, `false`

`DD_TEST_OPTIMIZATION_RUNNER_STRICT_DISCOVERY`
: 전체 테스트 검색에서 오류가 발생하면 계획에 실패합니다. 전체 검색이 취소되면(예: 시간 초과로 인해), `ddtest`는 실패하는 대신 빠른 테스트 파일 검색으로 대체됩니다.<br/>
**CLI 플래그:** `--strict-discovery`<br/>
**기본값:** `false`<br/>
**예시:** `true`

`DD_TEST_OPTIMIZATION_RUNNER_RUNTIME_TAGS`
: 건너뛸 수 있는 테스트를 가져오는 데 사용되는 런타임 태그를 재정의하는 JSON 문자열입니다. `ddtest`가 건너뛸 수 있는 테스트를 계산하는 데 사용되는 CI 환경 외부에서 실행될 때 이를 사용하세요.<br/>
**CLI 플래그:** `--runtime-tags`<br/>
**별칭:** `DD_TEST_OPTIMIZATION_RUNTIME_TAGS`<br/>
**기본값:** 비어 있음<br/>
**예시:** `{"os.platform":"linux","os.version":"7.8.9","runtime.name":"ruby","runtime.version":"3.3.0"}`

`DD_TEST_OPTIMIZATION_RUNNER_REPORT_ENABLED`
: 명령 실행 후 `ddtest`가 사람이 읽을 수 있는 보고서를 출력할지 여부를 제어합니다. 이 설정은 환경 변수로만 사용할 수 있습니다.<br/>
**CLI 플래그:** 없음<br/>
**기본값:** `true`<br/>
**예시:** `false`

## 병렬성 선택 {#parallelism-selection}

`ddtest plan`는 실행 가능한 각 테스트 파일에 걸리는 시간을 추정하고 `--min-parallelism` 및 `--max-parallelism` 범위 내에서 유용한 병렬 처리 값을 비교합니다. 두 경계의 기본값은 프로세스에서 사용할 수 있는 물리적 CPU 수입니다. 플래너가 예산 내에서 선택할 수 있도록 둘 다 명시적으로 설정하세요.

CI 노드 모드에서 이 값은 CI 노드 수입니다. 단일 CI 노드에서 이 값은 워커 수입니다.

지속 시간 추정치는 Datadog 테스트 모음 p50 타이밍(사용 가능한 경우)을 기반으로 하며, 그렇지 않은 경우 로컬 검색 가중치로 대체됩니다. 각 후보 수는 예상되는 가장 느린 워커 시간과 노드 수에 `--ci-job-overhead`를 곱한 값을 더하여 점수가 매겨집니다.

점수가 동점일 경우, `ddtest`는 더 적은 CI 노드나 워커를 선호하며, 그다음으로 더 낮은 예상 벽시계 시간, 그다음으로 워커 간의 더 낮은 불균형을 선호합니다.

`ddtest` 는 `--ci-job-overhead` 설정을 사용하여 항상 최대 CI 노드 수를 선택하지 않도록 합니다. 기본값은 `25s`입니다. 이는 계획 추정치이며, CI 설정에 대한 측정값이 아닙니다.

CI 노드를 더 적게 사용하려면 `--ci-job-overhead`를 높이세요. 실제 경과 시간을 더 짧게 하려면 이 값을 줄이세요. `25s`, `1m` 또는 `1500ms`와 같은 지속 시간 값을 사용하세요. 오버헤드 페널티를 제거하려면 `0s`을 설정하세요. 이는 최대 개수를 강제하지 않으며, 유용한 파일 분할과 동률일 때의 선택 기준이 여전히 적용됩니다.

`ddtest`이 해당 목표값 이하의 분할을 먼저 평가하도록 하려면 음수가 아닌 `--target-time`을 설정하세요. `10m`, `300s` 또는 `1500ms`와 같은 지속 시간 값을 사용하세요. 기본값인 `0s`는 대상을 비활성화합니다.

대상을 충족하는 분할이 없으면 `ddtest`는 경고를 기록합니다. CI 작업 오버헤드는 무시하고 예상 벽시계 시간이 가장 낮은 분할을 선택합니다.

## 사용자 지정 테스트 명령{#custom-test-commands}

RSpec, Minitest, pytest, Cucumber.js, Cypress, Jest, Mocha, Playwright 또는 WebdriverIO에 대한 기본 명령을 재정의하려면 `--command`을 사용하세요. 재정의는 계획 및 실행에 적용됩니다. Vitest는 Node.js API를 사용하며 `--command` 및 `DD_TEST_OPTIMIZATION_RUNNER_COMMAND`를 모두 거부합니다. 대신 `--vitest-config` 및 [Vitest 구성](/tests/test_parallelization/best_practices/#vitest)을 사용하세요.

{{< code-block lang="bash" >}}
bin/ddtest run --platform ruby --framework rspec --command "bundle exec rspec --tag smoke"
{{< /code-block >}}

태그, 시드, 포맷터와 같은 옵션을 유지하세요. 테스트 파일 선택을 사용자 지정하려면 `DD_TEST_OPTIMIZATION_RUNNER_TESTS_LOCATION`을 사용하여 파일을 포함하고 `DD_TEST_OPTIMIZATION_RUNNER_TESTS_EXCLUDE_PATTERN`을 사용하여 파일을 제외하세요. 둘 다 `spec/requests/**/*_spec.rb`와 같은 파일 패턴을 허용합니다.

`ddtest` 할당된 파일과 검색 플래그를 제공합니다. 명령은 선택한 프레임워크의 인수를 지원해야 합니다. 임의의 셸 명령 체인 및 여러 프레임워크를 실행하는 스크립트는 지원되지 않습니다.

프레임워크 실행 파일 앞의 래퍼 구분 기호가 유지됩니다(예: `npx -- jest --runInBand`). 프레임워크 자체의 `--` 뒤에서는 해당 옵션이 끝납니다. 검색 플래그는 그 앞에 오고, 실행 시 그 뒤의 위치 기반 선택 항목은 할당된 파일로 대체됩니다.

RSpec의 경우, 사용자 지정 명령 및 `.rspec`에서 테스트 파일 및 디렉터리 경로를 제거하여 여러 워커에서 실행되지 않도록 하세요. 위의 포함/제외 설정을 사용하고 다른 옵션은 유지하세요.

Mocha의 경우 사용자 지정 명령에서 스위트 경로와 공유 `--file` 및 `--require` 설정을 유지합니다. `ddtest`는 검색 중에 스위트 경로를 사용하고 실행 중에 이를 각 워커의 할당된 파일로 대체합니다.

pytest의 경우 기본값은 `python -m pytest <files>`입니다. `--command`는 `-m pytest`을 추가하지 않고 해당 기본 명령을 대체합니다. 추가 pytest 옵션은 `PYTEST_ADDOPTS`에 유지하고, `ddtest`는 해당 값을 유지한 채 `--ddtrace`을 추가합니다.

테스트 워커는 비대화형으로 실행됩니다. 표준 입력이 닫혀 있으므로 프롬프트 및 대화형 디버거는 지원되지 않습니다.

### 위치 기반 파일 선택 {#positional-file-selections}

네이티브 프레임워크 검색 범위를 좁히려면 파일, 디렉터리 또는 따옴표로 묶인 글로브를 `ddtest plan`에 전달합니다.

{{< code-block lang="bash" >}}
bin/ddtest plan tests/unit tests/integration --min-parallelism 1 --max-parallelism 4
bin/ddtest run
{{< /code-block >}}

`--tests-location`과 달리 위치 기반 선택은 디렉터리를 허용합니다. `ddtest run`는 저장된 계획이 없을 때만 위치 기반 선택을 허용합니다. 저장된 선택 항목을 변경하려면 새 계획을 생성한 다음 위치 기반 인수 없이 실행합니다.

## Pytest 테스트 검색 {#pytest-test-discovery}

pytest의 경우, `ddtest`는 다음 우선순위를 사용하여 테스트 파일을 검색합니다.

1. `--tests-location`(설정된 경우).
2. `pytest.ini`, `pyproject.toml`, `tox.ini`, 또는 `setup.cfg`에서 가져온 Pytest 구성(`testpaths` 및 `python_files` 사용).
3. 내장 패턴 `**/{test_*,*_test}.py`.

`ddtest` pytest를 호출하기 전에 후보 글로브를 명시적 파일로 확인합니다. 여러 `testpaths` 및 `python_files` 항목이 결합됩니다. 사용자 지정 루트 또는 `-c`로 선택한 대체 구성의 경우 `'{tests/unit,tests/integration}/**/test_*.py'`과 같이 일치하는 `--tests-location`를 설정합니다. pytest 수집 재정의를 두 단계 모두에서 `PYTEST_ADDOPTS`에 유지합니다. 후보 글로브는 pytest 구성을 대체하지 않습니다.

Ruby 및 Python 전체 검색은 추적기가 없거나 수집이 실패할 때 파일 검색으로 대체될 수 있습니다. `--strict-discovery`를 사용하면 전체 검색 실패가 치명적인 오류로 처리되지만 전체 검색이 취소된 경우에는 여전히 폴백됩니다. 일반적으로 파일을 사용하는 모드에서도 전체 검색이 필요하면 `--force-full-test-discovery`을 사용하세요.

### Pytest 스위트 모드 {#pytest-suite-mode}

테스트 모듈이나 `conftest.py` 파일을 가져오지 않고 테스트 파일을 검색하려면 계획 및 테스트 작업 모두에서 건너뛰기 모드를 `suite`로 설정합니다.

{{< code-block lang="bash" >}}
export DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite
bin/ddtest plan --platform python --framework pytest --min-parallelism 1 --max-parallelism 10
bin/ddtest run --platform python --framework pytest
{{< /code-block >}}

또는 두 명령 모두에 `--test-skipping-mode suite`을 전달합니다. 기본값은 `test`입니다. 테스트 수준 건너뛰기로 돌아가려면 `test`을 선택하고 계획을 다시 생성합니다.

스위트 모드는 pytest 수집을 건너뛰어 계획 오버헤드를 줄입니다. 개별 테스트 건너뛰기 대신 전체 스위트 건너뛰기를 사용하며, 계획 중에 개별 테스트 수를 사용할 수 없습니다. `ddtest`은 스위트가 새로 생성되었거나 Test Optimization에서 일치하는 소스 파일 메타데이터가 없는 경우에도 파일을 실행 가능한 상태로 유지합니다. 계획에 Test Impact Analysis 건너뛰기를 적용하므로 Datadog 라이브러리는 실행 중에 유지된 파일을 다시 건너뛰지 않습니다. 테스트 보고 및 커버리지 수집은 계속 활성화됩니다.

파일 검색은 구성된 파일 패턴 및 필터를 사용하여 파일을 `.py`합니다. 명시적으로 선택된 경우에도 `.venv`, `venv`, `.tox`, `__pycache__`, `node_modules`, `site-packages` 및 `.git` 아래의 파일은 제외됩니다.

Pytest 선택기 및 종료 코드는 다음과 같이 작동합니다.

- 일반 파일 전용 계획은 `-k` 및 `-m`와 같은 선택기를 적용하지 않습니다. Pytest는 실행 중에 이를 적용합니다.
- 계획 중에 pytest 수집이 실행되면 이 선택기도 적용됩니다.
- 캐시된 검색은 이전 선택 항목을 재사용할 수 있습니다. 선택기를 변경한 후 [캐시 키에 포함하고 캐시를 새로 고칩니다](/tests/test_parallelization/best_practices/#cache-test-discovery).
- 일치하는 테스트가 없는 워커는 스위트 모드에서 성공하므로 완전히 선택 해제된 실행도 성공할 수 있습니다. 워커의 테스트 실패 및 수집 오류는 여전히 실행을 실패하게 합니다.
- 테스트 모드는 워커에서 발생한 pytest 종료 코드 5로 인한 실패를 유지하지만, 빈 계획은 pytest를 시작하지 않고도 성공할 수 있습니다.

리터럴 `datadog_itr_unskippable` 마커가 포함된 파일은 이를 포함하는 `conftest.py` 아래의 파일과 마찬가지로 실행 가능합니다. 이 보수적인 텍스트 검사는 주석도 인식합니다. 동적으로 구성되거나 가져온 마커의 경우 영향을 받는 파일이나 상위 `conftest.py`에 `datadog_itr_unskippable`를 포함하는 주석을 추가합니다. 이러한 주석은 `ddtest` 계획을 보호합니다. Test Impact Analysis를 사용해 pytest를 직접 실행할 때는 실제 pytest의 건너뛸 수 없는 마커를 사용합니다.

여러 스위트를 하나의 파일로 그룹화하는 사용자 지정 수집기에는 테스트 모드를 사용합니다. 스위트 모드는 전체 검색 캐시를 읽거나 새로 고치지 않습니다. `--force-full-test-discovery`을 사용하면 스위트 수준 건너뛰기 규칙을 변경하지 않고 수집 및 캐시 업데이트를 복원할 수 있습니다. `--strict-discovery`만으로는 수집이 활성화되지 않습니다.

## JavaScript 테스트 검색 및 계측 {#javascript-test-discovery-and-instrumentation}

JavaScript 검색은 각 프레임워크의 기본 구성을 사용합니다. 프레임워크가 Test Impact Analysis를 지원하는 경우, 건너뛰기는 스위트 수준에서 작동합니다. WebdriverIO는 Test Impact Analysis 건너뛰기 없이 밸런싱을 지원합니다.

| 프레임워크 | 검색 동작 | 실행 동작 |
| --------- | ------------------ | ------------------ |
| Cucumber.js | 직렬 드라이 런을 수행하고 Cucumber Messages를 사용하여 경로, 프로필, 태그 및 이름 필터로 선택된 기능 파일을 식별합니다. | 위치 기반 경로 및 재실행 파일을 워커에 할당된 기능 파일로 대체합니다. |
| Cypress | 테스트 유형 및 사양 패턴을 포함하여 유효한 Cypress 프로젝트 및 구성을 확인합니다. |  `--spec`을 워커에 할당된 사양 파일로 대체합니다. |
| Jest | `--listTests`을 사용해 Jest를 실행합니다. | `--runTestsByPath` 및 워커에 할당된 파일을 추가합니다. |
| Mocha | Mocha의 유효한 구성을 로드하고 `spec` 입력을 확인합니다. | 구성된 `spec` 입력을 워커에 할당된 파일로 대체합니다. |
| Playwright | `ddtest` 리포터를 사용해 `playwright test --list`을 실행하고, 선택 옵션 및 위치 기반 필터를 유지하며, 여러 프로젝트에 포함된 파일의 중복을 제거합니다. | 위치 기반 필터를 워커에 할당된 파일에 대한 정확한 파일 필터로 대체하고 `--shard` 및 대화형 UI 옵션을 제거합니다. |
| Vitest | 설치된 `vitest/node` API를 통해 Vitest/Vite 구성을 로드합니다. | 정규 파일 경로가 할당과 일치하는 프로젝트/풀 사양만 실행합니다. 파일은 여러 선택된 프로젝트에서 실행될 수 있습니다. |
| WebdriverIO | 적용되는 WebdriverIO 구성을 로드하고 선택한 기능별 설정에 대한 스펙 파일을 확인합니다. 그룹화된 사양은 거부됩니다. | 각 기능별 설정에서 선택한 항목을 유지하고 자체 샤딩을 비활성화한 상태로 할당된 파일을 실행합니다. |

Vitest 및 WebdriverIO를 제외하고, `ddtest`은 사용 가능한 경우 `node_modules/.bin` 아래의 로컬 프레임워크 실행 파일을 사용하며, 패키지 관리자를 대체 수단으로 사용합니다. WebdriverIO는 기본적으로 프로젝트 로컬 `node_modules/.bin/wdio` 실행 파일을 사용합니다. 사용자 지정 명령은 프레임워크를 직접 호출해야 하며, 선택적으로 패키지 관리자를 통해 호출할 수 있습니다. `--tests-location` 및 `--tests-exclude-pattern`은 검색된 파일을 추가로 제한합니다.

Vitest는 프로젝트에 설치된 패키지가 필요합니다. 두 단계 모두에서 동일한 `--vitest-config`을 사용합니다. 구성 또는 검색 오류 발생 시 더 광범위한 파일 시스템 스캔으로 대체되지 않고 실패합니다. `ddtest`이 분할을 담당할 때 자체 샤딩을 제거합니다.

실행 시 `ddtest`은 다음 순서로 Datadog 트레이서를 선택합니다.

1. `NODE_OPTIONS`에 있는 기존 Datadog CI require.
2. 계측 액션이나 사용자 환경에서 설정한 경우 `DD_TRACE_PACKAGE`에 지정된 절대 프리로드 경로.
3. 프로젝트에서 확인할 수 있는 `dd-trace/ci/init`.

명시적으로 지정한 프리로드가 유효하지 않으면 실행이 실패합니다. 액션으로 설치된 트레이서에는 프로젝트 의존성이나 `NODE_PATH`이 추가로 필요하지 않습니다. 기존 Node.js 옵션과 프로젝트 로더는 그대로 유지됩니다.

Vitest와 WebdriverIO도 Datadog 레지스터 임포트가 필요합니다. `ddtest`은 기존 임포트를 유지한 다음 `DD_TRACE_ESM_IMPORT`, 외부 트레이서에 인접한 `register.js`, 프로젝트 로컬 `dd-trace/register.js`을 확인합니다. 검색은 파일 목록 조회가 테스트 실행으로 보고되지 않도록 Datadog 프리로드를 제거합니다.

## 워커 환경 변수{#worker-environment-variables}

`--worker-env`를 사용하여 각 워커의 환경 변수를 설정하세요. 이 값은 `{{nodeIndex}}` and `{{workerIndex}}` 자리 표시자를 지원합니다.

`{{nodeIndex}}`
: `--ci-node` or `DD_TEST_OPTIMIZATION_RUNNER_CI_NODE`. In single-node runs, the value is `0`에서 가져온 CI 노드 인덱스입니다.

`{{workerIndex}}`
: 현재 CI 노드 내의 워커 프로세스 인덱스이며, `0`부터 시작합니다.

형식은 `ENV=value`입니다. 여러 값을 `;`으로 구분하세요.

예를 들어, 각 워커에 고유한 테스트 데이터베이스를 할당합니다.

{{< code-block lang="bash" >}}
bin/ddtest run \
  --platform ruby \
  --framework rspec \
  --worker-env "DB_NAME=testdb{{nodeIndex}}_{{workerIndex}}"
{{< /code-block >}}

`ddtest`는 변수가 설정되지 않은 경우 각 워커에 대해 `DD_TEST_SESSION_NAME`을 `<DD_SERVICE>-node-<nodeIndex>-worker-<workerIndex>`로 자동 설정합니다. `DD_TEST_SESSION_NAME`을 설정하면 `ddtest`는 이를 유지하고 각 워커를 시작하기 전에 동일한 자리 표시자를 확장합니다.

## 런타임 태그 안정화{#stabilize-runtime-tags}

Test Impact Analysis 건너뛰기 가능 테스트는 OS, 아키텍처, Ruby 버전과 같은 런타임 태그로 범위가 지정됩니다. `ddtest`에서 0개의 테스트를 건너뛰었다고 자주 보고하는 경우, CI 러너 간에 런타임 태그가 다른지 확인하세요. 예를 들어, AWS 러너는 작업마다 다른 `os.version` 값을 보고할 수 있습니다.

테스트 실행 환경을 설명하는 값을 사용합니다. 서로 다른 런타임 환경을 병합하지 않고 계획 단계와 워커에 동일한 재정의 값을 설정합니다. 예를 들면 다음과 같습니다.

{{< code-block lang="bash" >}}
export DD_TEST_OPTIMIZATION_RUNTIME_TAGS='{"os.architecture":"x86_64","os.platform":"linux","os.version":"6.8.0-aws","runtime.name":"ruby","runtime.version":"3.3.0"}'
bin/ddtest run
{{< /code-block >}}

`os.platform`, `os.architecture`, `os.version`, `runtime.name` 및 `runtime.version`의 전체 세트가 있으면 계획 단계 중에 런타임 프로브를 건너뜁니다. 부분 재정의는 감지된 값과 병합됩니다.

`ddtest` 또한 러너별 `DD_TEST_OPTIMIZATION_RUNNER_RUNTIME_TAGS` 환경 변수 및 `--runtime-tags` CLI 플래그를 허용합니다.

### 로컬에서 CI 런타임 태그 사용 {#use-ci-runtime-tags-locally}

CI의 Test Impact Analysis 결정을 로컬 머신에서 재사용하려면 대상 CI 환경의 런타임 태그를 제공합니다. 예를 들어, Linux CI와 macOS 개발 머신은 런타임 태그가 다르므로 건너뛸 수 있는 테스트를 자동으로 공유하지 않습니다.

1. [Test Optimization Explorer](https://app.datadoghq.com/ci/test-runs)에서 CI 테스트 실행을 엽니다. 테스트 세부 정보 패널에서 `os` 및 `runtime` 섹션을 찾습니다.
2. 해당 CI 실행에서 보고된 그대로 `os.architecture`, `os.platform`, `os.version`, `runtime.name` 및 `runtime.version`을 복사합니다.
3. `ddtest`을 실행하기 전에 로컬 변경 사항을 커밋합니다. Test Impact Analysis는 커밋된 변경 사항을 사용하여 건너뛸 수 있는 테스트를 결정합니다.
4. 복사한 태그를 JSON 객체로 `--runtime-tags`에 전달하거나 `DD_TEST_OPTIMIZATION_RUNNER_RUNTIME_TAGS`을 설정합니다.

예를 들어, CI 환경에서 다음 값을 보고하는 경우:

{{< code-block lang="bash" >}}
bin/ddtest run --runtime-tags '{"os.architecture":"x86_64","os.platform":"linux","os.version":"6.8.0-aws","runtime.name":"ruby","runtime.version":"3.3.0"}'
{{< /code-block >}}

Python의 경우 `runtime.name`은 `CPython`와 같은 구현 이름이고 `runtime.version`은 인터프리터 버전입니다. JavaScript의 경우 `runtime.name`에 `node`를 사용하고 Node.js 버전에서 `v22.16.0`과 같이 앞에 오는 `v`을 유지합니다.

## 플랜 아티팩트 {#plan-artifacts}

`ddtest plan`은 현재 작업 디렉터리에 `.testoptimization/` 디렉터리를 작성합니다. `ddtest run`를 실행하거나 해당 파일 목록을 사용하는 모든 작업에 숨김 파일을 포함한 전체 디렉터리를 복사합니다. 각 워크플로, 테스트 스위트 및 실행 환경에 대해 새로운 계획을 생성합니다. 종속성 캐시의 계획을 재사용하지 않습니다. 경로는 계획이 실행된 디렉터리를 기준으로 합니다.

대부분의 통합은 `.testoptimization/`을 생성된 아티팩트로 처리해야 합니다. 외부 소비자를 위한 안정적인 파일은 다음과 같습니다.

| 파일 | 설명 |
| ---- | ----------- |
| `.testoptimization/manifest.txt` | 플랜 레이아웃 버전입니다. |
| `.testoptimization/runner/test-files.txt` | 실행할 테스트 파일의 줄바꿈으로 구분된 목록입니다. 각 파일에는 건너뛰지 않은 테스트가 하나 이상 포함되어 있습니다. |
| `.testoptimization/runner/parallel-runners.txt` | 선택된 CI 노드 수 또는 워커 수입니다. 이 값은 계획에 실행할 테스트가 없는 경우에도 최소 1입니다. 테스트 작업을 건너뛰려면 `has_tests`을 사용합니다. |
| `.testoptimization/runner/skippable-percentage.txt` | Test Impact Analysis에 의해 건너뛴 테스트 시간의 백분율입니다. |
| `.testoptimization/runner/tests-split/runner-N` | 인덱스 `N`에 할당된 파일의 줄바꿈으로 구분된 목록입니다. |
| `.testoptimization/github/config` | GitHub Actions 매트릭스 출력으로, `ddtest`가 GitHub Actions를 탐지할 때 작성됩니다. |
| `.testoptimization/circleci/parameters.json` | CircleCI 연속 매개변수(`parallelism` 및 부울 `has_tests`)로, `ddtest`이 CircleCI를 감지하면 기록됩니다. |

GitHub Actions에서 `ddtest plan`은 `matrix`와 `has_tests`을 `$GITHUB_OUTPUT`에 작성합니다. `.testoptimization/github/config` 파일에는 `matrix` 출력만 포함되어 있습니다. `has_tests`는 계획에 실행할 테스트 파일이 하나 이상 포함된 경우 `true`이고, 그렇지 않으면 `false`입니다. 실행할 항목이 없을 때 테스트 작업을 건너뛰려면 [CI 설정 예시][1]를 참조하세요.

`.testoptimization/cache/http/` 아래의 HTTP 캐시는 Datadog SDK에 Test Optimization 데이터를 제공합니다. 계획과 함께 유지합니다. `runner/cache/` 및 `tests-discovery/` 아래의 파일은 `ddtest` 내부용이므로, 사용자 지정 통합에는 지원되는 파일 목록을 사용합니다.

## 다른 테스트 러너와 함께 플랜 사용 {#use-a-plan-with-another-test-runner}

다른 러너가 선택된 파일을 실행할 때는 `ddtest` 계획을 사용합니다. Test Optimization 계측을 활성 상태로 유지합니다. 파티셔닝을 담당할 주체를 하나 선택합니다. 해당 러너에 실행 가능한 파일의 전체 목록을 제공해 분할하도록 하거나, 전체 테스트 스위트를 다시 분할하지 않고 각 `runner-N` 할당을 사용합니다.

다른 러너가 사용할 수 있는 `test-files.txt` 및 러너별 `tests-split/runner-N` 파일에 대해서는 [ 플랜 아티팩트](#plan-artifacts)를 참조하세요.

예를 들어, Knapsack Pro와 함께 `.testoptimization/runner/test-files.txt`를 사용합니다.

{{< code-block lang="bash" >}}
KNAPSACK_PRO_TEST_FILE_LIST_SOURCE_FILE=.testoptimization/runner/test-files.txt bundle exec rake knapsack_pro:queue:rspec
{{< /code-block >}}

pytest의 경우, `PYTEST_ADDOPTS`를 사용하여 `ddtrace` 플러그인을 활성화하고 파일 목록을 `python -m pytest`로 전달합니다.

{{< code-block lang="bash" >}}
export PYTEST_ADDOPTS="${PYTEST_ADDOPTS:+$PYTEST_ADDOPTS }--ddtrace"
if [ -s .testoptimization/runner/test-files.txt ]; then
  xargs python -m pytest < .testoptimization/runner/test-files.txt
fi
{{< /code-block >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tests/test_parallelization/setup/#ci-examples
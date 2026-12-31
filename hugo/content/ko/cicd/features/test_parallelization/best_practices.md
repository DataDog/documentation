---
aliases:
- /ko/tests/test_parallelization/best_practices/
description: Ruby, Rails, Python, JavaScript 테스트 스위트에 대한 테스트 병렬화 계획 및 테스트 검색을 최적화하세요.
further_reading:
- link: /tests/test_parallelization/setup/
  tag: 설명서
  text: 테스트 병렬화 설정
- link: /tests/test_parallelization/configuration/
  tag: 설명서
  text: 테스트 병렬화 구성
- link: /tests/test_parallelization/troubleshooting/
  tag: 설명서
  text: 테스트 병렬화 문제 해결
title: 테스트 병렬화 모범 사례
---
[첫 번째 CI 실행을 설정한](/tests/test_parallelization/setup/) 후 이 옵션을 사용하세요. 계획과 실행 간에 프레임워크 설정을 일관되게 유지하세요.

## 병렬 처리 예산 선택 {#choose-a-parallelism-budget}

`--min-parallelism`와 `--max-parallelism`을 `ddtest plan`에 설정하거나, 자동으로 계획을 수립하는 경우에는 `ddtest run`에 설정하세요. CI 노드 모드에서 이 값은 노드 수를 나타냅니다. 단일 노드에서 이 값은 작업자 프로세스 수를 나타냅니다.

CPU, 메모리, 동시성 및 비용 제한 내에서 시작하세요. 설정 예제에서 제시한 최대 노드 수 10개는 예시 예산이지 CLI 기본값이 아닙니다. 두 CLI 한계값 모두 사용 가능한 물리적 CPU 수가 기본값입니다.

대표적인 CI 실행을 마친 후 실행 시간과 비용을 비교하세요. 작업이 테스트를 실행하는 시간보다 시작하거나 리소스를 확보하기 위해 경합하는 데 더 많은 시간을 쓴다면 최대값을 줄이세요. 테스트 스위트와 사용 가능한 용량을 고려할 때 효과가 있는 경우에만 최대값을 늘리세요.

- `--ci-job-overhead` 기본값은 `25s`입니다. 러너를 더 적게 사용하려면 늘리고, 예상 총 실행 시간을 줄이려면 낮추세요. `0s`은 오버헤드 페널티를 제거하지만 최대 개수를 강제하지는 않습니다.
- `--target-time` `10m`와 같은 목표 실행 시간을 설정합니다. 제한된 분할이 이를 충족하지 못하면 플래너는 경고를 표시하고 오버헤드 페널티 없이 가장 빠른 예상 분할을 선택합니다.
- `--ci-node-workers` 각 분산 노드 내의 프로세스를 제어하며 기본값은 `1`입니다. 리소스 격리를 확인한 후에만 늘리세요.

점수 산정 규칙은 [병렬 처리 선택](/tests/test_parallelization/configuration/#parallelism-selection)을 참조하세요.

## 작업자 격리 {#isolate-workers}

테스트 프레임워크가 이러한 리소스를 이미 격리하지 않는다면 동시 실행되는 작업자마다 별도의 데이터베이스, 포트, 임시 디렉터리 및 보고서 경로를 제공하세요. 여러 작업자가 노드를 공유할 때는 노드 인덱스와 작업자 인덱스를 모두 사용하세요.

{{< code-block lang="bash" >}}
bin/ddtest run --ci-node "$CI_NODE_INDEX" --ci-node-workers 2 \
  --worker-env 'DB_NAME=testdb{{nodeIndex}}_{{workerIndex}}'
{{< /code-block >}}

`ddtest`은 데이터베이스를 생성하지 않으므로 테스트 실행 전에 이에 맞는 리소스를 생성하세요. 애플리케이션이 읽는 변수 이름에 맞게 조정하세요. 모든 실행 작업에서 서비스, 픽스처, 애플리케이션 준비 상태 확인 및 브라우저 설치를 유지하세요. 머신을 공유하는 Cypress 프로세스는 동일한 Xvfb 디스플레이를 두고 경합해서는 안 됩니다.

다른 작업자의 결과가 덮어쓰이지 않도록 고유한 보고서 출력 경로를 사용하거나 별도의 업로드 이름을 사용하세요. 세션 이름 및 템플릿은 [작업자 환경 변수](/tests/test_parallelization/configuration/#worker-environment-variables)를 참조하세요.

## 스위트와 환경 분리 {#keep-suites-and-environments-separate}

각 스위트 및 OS/런타임 조합에 대한 계획을 생성하세요. 계획 및 실행을 동일한 디렉터리에서 수행하고, 일치하는 종속성, 구성, `DD_SERVICE` 및 Test Optimization 설정을 사용하세요.

모노레포에서는 패키지 디렉터리에서 실행하고 해당 패키지의 전체 `.testoptimization/` 디렉터리를 전송하세요. 독립적인 스위트에는 고유한 아티팩트 이름이나 파이프라인별 전송 키를 사용하세요. `ddtest` 할당 위에 두 번째 파티셔너를 추가하지 마세요.

## 계획 단계 최적화 {#optimize-the-planning-step}

테스트 병렬화 작업은 실행 전에 테스트를 검색하는 계획 단계를 추가합니다. 병렬 실행으로 절약한 시간이 계획 오버헤드로 상쇄되지 않도록 이 단계를 간단하게 유지하세요.

### Docker를 통해 시스템 종속성 사전 설치{#preinstall-system-dependencies-with-docker}

테스트에 운영 체제 패키지가 필요한 경우, CI 실행 시 매번 설치하는 대신 CI 기본 이미지에 포함합니다.

{{< code-block lang="dockerfile" filename="ci/Dockerfile.test" >}}
FROM ruby:3.3
RUN apt-get update && DEBIAN_FRONTEND=noninteractive \
    apt-get install -y --no-install-recommends imagemagick libpq-dev \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
{{< /code-block >}}

### 프로젝트 종속성 캐시{#cache-project-dependencies}

재사용 가능한 종속성을 **계획 작업과 실행 작업 모두**에서 복원하세요. 기존 작업 또는 orb 캐싱을 재사용하고 캐시 누락 시 종속성을 설치하세요. 키를 런타임 및 프로젝트의 실제 종속성 파일과 호환되도록 유지하세요.

세 가지 종류의 데이터를 분리하세요.

| 데이터 | 수명 | 사용 방법 |
| --- | --- | --- |
| 종속성 | 호환되는 실행 간 재사용 가능 | 기존 설치 단계 전에 복원합니다. |
| 검색 캐시 | 유효성 검사 후 재사용 가능 | 새 계획을 생성하기 전에 검색 파일을 가져옵니다. |
| 실행 계획 | 하나의 워크플로, 스위트 및 환경 | 전체 `.testoptimization/` 디렉터리를 테스트 작업으로 전송합니다. 계획 중에 이전 계획을 복원하지 마세요. |

GitHub Actions의 경우 Bundler 캐싱도 젬을 설치합니다.

{{< code-block lang="yaml" >}}
- uses: ruby/setup-ruby@v1
  with:
    ruby-version: "3.3"
    bundler-cache: true
{{< /code-block >}}

Python 프로젝트에서는 pip 캐싱과 함께 `actions/setup-python`을 사용하세요.

{{< code-block lang="yaml" >}}
- uses: actions/setup-python@v5
  with:
    python-version: "3.12"
    cache: pip
    cache-dependency-path: requirements.txt
- run: python -m pip install -r requirements.txt
{{< /code-block >}}

JavaScript 프로젝트에서는 npm 캐싱과 함께 `actions/setup-node`을 사용하세요.

{{< code-block lang="yaml" >}}
- uses: actions/setup-node@v4
  with:
    node-version: "22"
    cache: npm
    cache-dependency-path: package-lock.json
- run: npm ci
{{< /code-block >}}

프로젝트의 런타임 버전, 패키지 관리자 및 잠금 파일을 사용하세요. pip 및 npm 캐시에는 다운로드가 포함되어 있으며, 설치를 대체하지 않습니다. CircleCI에서는 `ruby/install-deps`과 같은 언어 오브 캐싱을 재사용하거나 기존 설치 단계 전에 패키지 관리자의 다운로드 디렉터리를 캐시하세요.

### 검색 중 데이터베이스 설정 건너뛰기{#skip-database-setup-during-discovery}

검색은 테스트 본문을 실행하지 않지만 구성, 테스트 모듈 또는 지원 코드를 로드할 수 있습니다. 수집에 필요한 설정을 유지하세요. 검색이 여전히 예상되는 스위트를 선택하는지 확인한 후에만 데이터베이스 설정, 마이그레이션, 시드 또는 픽스처를 건너뛰세요.

검색 중에 `DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED`는 `1`로 설정됩니다. 이 변수를 사용하여 계획 단계에서 비용이 많이 드는 설정 코드를 건너뜁니다.

예를 들어, Rails에서는 다음과 같습니다.

{{< code-block lang="ruby" >}}
# in seeds.rb
return if ENV["DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED"].present?
# your seeds here

# in rails_helper.rb
ActiveRecord::Migration.maintain_test_schema! unless ENV["DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED"].present?

RSpec.configure do |config|
  unless ENV["DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED"].present?
    config.use_transactional_fixtures = true
  else
    config.use_transactional_fixtures = false
    config.use_active_record = false
  end
end
{{< /code-block >}}

이 변경 사항을 적용한 후 테스트 검색이 더욱 빠르게 실행될 수 있고, 계획 단계에서 데이터베이스를 사용할 수 없을 때 발생하는 오류를 방지할 수 있습니다.

### 테스트 검색 캐시{#cache-test-discovery}

전체 테스트 검색에 시간이 많이 소요되는 경우, CI 실행 간에 `ddtest` 검색 파일을 캐시합니다. 계획 전에 CI 캐시를 복원하고 복원된 파일을 `ddtest`로 전달합니다.

{{< code-block lang="bash" >}}
DD_TEST_OPTIMIZATION_RUNNER_TEST_DISCOVERY_CACHE=.ddtest-cache/tests-discovery.json bin/ddtest plan
{{< /code-block >}}

계획을 완료하면 내부 검색 파일을 CI 캐시에 다시 저장합니다.

{{< code-block lang="bash" >}}
if [ -f .testoptimization/tests-discovery/tests.json ]; then
  mkdir -p .ddtest-cache
  cp .testoptimization/tests-discovery/tests.json .ddtest-cache/tests-discovery.json
fi
{{< /code-block >}}

`ddtest`은 누락되었거나 손상된 캐시, 일치하지 않는 플랫폼 또는 프레임워크 설정, 일치하지 않는 포함 또는 제외 설정, 사용할 수 없는 소스 커밋, 유효한 테스트 루트 아래의 변경 사항을 거부합니다. 모노레포에서 무효화는 프로젝트 디렉터리로 범위가 지정됩니다. 전체 검색이 성공한 후 캐시를 새로고침하세요.

CI 캐시 키에 종속성, 구성 및 `PYTEST_ADDOPTS` 또는 RSpec 태그와 같은 수집에 영향을 주는 선택기를 포함하세요. 이러한 설정은 테스트 파일을 변경하지 않고도 선택된 테스트를 변경할 수 있습니다. 이 캐시는 **새 계획**에 대한 입력이며, 계획을 대체하는 것이 아닙니다.

Test Impact Analysis 또는 테스트 건너뛰기가 비활성화된 경우(예: 기본 브랜치)에도 전체 검색을 요청하려면 `--force-full-test-discovery`을 사용하세요. 유효한 검색 캐시는 이 플래그와 함께 계속 재사용할 수 있습니다. 이 플래그가 없으면 스위트 모드는 전체 검색 캐시를 읽거나 새로 고치지 않습니다.

테스트를 다시 수집하려면 내부 캐시를 제거하고 해당 실행에 대해 복원된 캐시 가져오기를 비활성화하세요. CI 캐시 복원 단계를 건너뛰고 `--test-discovery-cache`도 생략하세요.

{{< code-block lang="bash" >}}
rm -f .testoptimization/tests-discovery/tests.json
DD_TEST_OPTIMIZATION_RUNNER_TEST_DISCOVERY_CACHE= bin/ddtest plan --force-full-test-discovery
{{< /code-block >}}

성공적으로 수집한 후 위의 복사 명령을 사용하여 새 검색 파일을 저장하세요.

### Ruby 및 Python에 스위트 수준 건너뛰기 사용 {#use-suite-level-skipping-for-ruby}

Ruby 또는 Python 테스트 검색이 여전히 병목 현상을 일으키는 경우, 스위트 수준 건너뛰기를 사용하도록 Test Impact Analysis를 구성하세요. 이 모드에서는 `ddtest plan`를 통해 개별 테스트 대신 파일을 검색할 수 있습니다. pytest의 경우 테스트 모듈 및 `conftest.py`의 수집과 가져오기가 방지됩니다. 또한 이 모드는 Test Impact Analysis가 전체 스위트를 건너뛰거나 실행하므로, 테스트 수준 건너뛰기의 정밀도를 낮추는 대신 계획 오버헤드를 줄입니다.

Ruby 스위트 수준 건너뛰기의 요구 사항은 `datadog-ci >= 1.34.0`입니다. 계획 및 테스트 실행에 대해 `DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite`를 설정합니다.

{{< code-block lang="bash" >}}
DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite bin/ddtest plan
DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite bin/ddtest run
{{< /code-block >}}

테스트 계획과 실행 작업이 별도로 이루어지는 CI 워크플로에서는 두 작업에 대해 변수를 설정합니다. 다른 명령으로 실행되는 Ruby 테스트의 경우 해당 명령에 대해 동일한 환경 변수를 설정하세요. Python의 경우 선택한 모드에 맞게 Datadog 라이브러리를 구성할 때 `ddtest run`을 사용합니다. 선택, 캐싱 및 건너뛸 수 없는 마커에 대해서는 [pytest 스위트 모드](/tests/test_parallelization/configuration/#pytest-suite-mode)를 참조하세요.

## pytest 구성{#configure-pytest}

`ddtest`는 기본적으로 `python -m pytest`로 pytest를 실행하고 선택한 테스트 파일을 추가합니다. 기본 명령을 재정의하려면 `--command`을 설정하세요. 예를 들어, `--command pytest`는 `python -m pytest` 대신 `pytest` 콘솔 스크립트를 실행합니다. `ddtest`는 `<command> <files>`를 실행하며 `-m pytest`를 추가하지 않습니다. `--ddtrace`를 `PYTEST_ADDOPTS`에 추가하여 기존 값을 보존하므로, `ddtrace` pytest 구성 변경 없이 pytest 플러그인이 로드됩니다. 기본 명령을 변경하지 않고 추가 pytest 플래그를 전달하려면 `PYTEST_ADDOPTS`를 사용하세요.

테스트 검색 시 `ddtest`는 `pytest.ini`, `pyproject.toml`, `tox.ini`, `setup.cfg`에서 `testpaths` 및 `python_files`를 읽어옵니다. pytest 구성에서 해당 설정을 정의하지 않으면 `ddtest`는 `**/{test_*,*_test}.py`를 사용합니다.

전체 검색 중에 `DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED`의 값은 `1`로 설정됩니다. [검색 중 데이터베이스 설정 건너뛰기](#skip-database-setup-during-discovery)와 유사하게, 계획 단계에서 비용이 많이 드는 설정 코드를 건너뛰려면 이 변수를 사용합니다. `--force-full-test-discovery` 설정이 없으면 스위트 모드는 pytest 수집을 완전히 건너뜁니다.

## JavaScript 프레임워크 구성 {#configure-javascript-frameworks}

Vitest를 제외하고 패키지 관리자, 프로필, 프로젝트 또는 구성 재정의가 필요한 경우 직접 프레임워크 명령을 사용하세요. 기존 옵션과 스위트 경계를 유지하세요. 구분 기호 및 지원되는 재정의에 대해서는 [사용자 지정 테스트 명령](/tests/test_parallelization/configuration/#custom-test-commands)을 참조하세요.

기존 [Test Optimization 계측][1]을 유지하세요. `ddtest`은 프로젝트 로더를 유지하고 환경 또는 프로젝트에서 Datadog 프리로드를 선택합니다. 액션으로 설치된 트레이서는 중복된 프로젝트 의존성이 필요하지 않습니다. Vitest는 Node.js API를 사용하며 아래에 별도의 구성 지침이 있습니다.

### Cucumber.js {#cucumberjs}

프로필을 선택하거나 Cucumber 필터를 전달할 때 `cucumber-js`을 직접 호출하는 명령을 사용하세요.

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework cucumber --command "pnpm exec cucumber-js --profile ci --tags=@smoke"
{{< /code-block >}}

계획 단계에서 `ddtest`은 직렬 드라이 런을 수행하고 Cucumber Messages를 사용하여 기능 파일을 검색합니다. 유효한 경로, 프로필, 태그 및 이름 필터에 의해 선택된 시나리오가 포함된 파일만 포함합니다. Cucumber는 지원 코드를 로드하지만 단계 또는 훅 본문을 실행하지는 않습니다. 실행 단계에서 `ddtest`는 Cucumber 옵션을 유지하면서 `--command`에 위치 인수로 지정된 기능 파일 경로와 재실행 파일을 각 작업자에 할당된 파일로 대체합니다. `ddtest`는 기능 파일 단위로 계획하므로 시나리오 라인 선택기보다 태그 또는 이름 필터를 사용하세요.

### Cypress {#cypress}

컴포넌트 테스트, 대체 프로젝트 루트 또는 사용자 지정 구성 파일을 선택할 때 Cypress를 직접 호출하는 명령을 사용합니다.

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework cypress --command "pnpm exec cypress run --project apps/web --component"
{{< /code-block >}}

`ddtest`은 계획 단계에서 Cypress에 유효한 구성을 확인하도록 요청하고, 실행 중에 명령 수준의 `--spec` 값을 각 워커에 할당된 파일로 대체합니다. Cypress는 구성을 확인하는 동안 프로젝트의 `setupNodeEvents` 함수를 호출하므로, 해당 함수의 부작용도 계획 단계에서 발생합니다. Cypress는 [수동 Test Optimization 계측][1]이 필요합니다.

### Jest {#jest}

`ddtest`는 로컬 `node_modules/.bin/jest` 실행 파일이 존재할 경우 이를 통해 Jest를 실행하고, 그렇지 않으면 `npx jest`를 통해 Jest를 실행합니다. 프로젝트에서 패키지 관리자나 래퍼를 통해 Jest를 실행할 때는 `--command`를 사용합니다.

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework jest --command "pnpm jest --runInBand"
{{< /code-block >}}

`ddtest`은 개별 Jest 테스트가 아닌 테스트 파일 및 스위트를 검색하고 분할합니다.

### Mocha {#mocha}

프레임워크 옵션을 전달할 때 Mocha를 직접 호출하는 명령을 사용합니다.

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework mocha --command "pnpm exec mocha --parallel"
{{< /code-block >}}

`ddtest`은 검색 중에 테스트 모듈을 로드하지 않고 Mocha의 유효한 구성을 읽습니다. 실행 중에 구성된 `spec` 입력을 각 워커에 할당된 파일로 대체하고 공유 `--file` 설정을 유지합니다.

### Playwright {#playwright}

구성, 프로젝트 또는 기타 Playwright 옵션을 선택할 때 `playwright test`을 직접 호출하는 명령을 사용합니다.

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework playwright --command "pnpm exec playwright test --config apps/web/playwright.config.ts --project chromium"
{{< /code-block >}}

Playwright의 `--shard` 옵션을 포함하지 않습니다. `ddtest`는 Playwright에 유효한 구성으로 테스트를 나열하도록 요청하고, 여러 프로젝트에서 공유하는 파일을 중복 제거하며, 각 워커에 할당된 파일만 전달합니다. 구성, 프로젝트, grep 및 위치 필터는 탐색 중에 유지됩니다. Playwright는 테스트를 나열하는 동안 테스트 모듈과 해당 최상위 코드를 로드하지만, 테스트 본문은 실행하지 않습니다. 실행 중에 `ddtest`은 구성, 프로젝트, grep, 리포터, 재시도 및 워커 옵션을 유지하고, 위치 필터를 대체하며, 워커가 비대화형으로 실행되므로 대화형 UI 옵션을 제거합니다. Playwright는 선택된 프로젝트와 관련된 종속성 및 정리 프로젝트를 실행할 책임이 있습니다.

### Vitest {#vitest}

[테스트 병렬화 호환성 요구 사항](/tests/test_parallelization/#compatibility) 및 [JavaScript Test Optimization 요구 사항](/tests/setup/javascript/#compatibility)을 따르세요. Vitest와 필요한 커버리지 또는 환경 패키지가 설치된 프로젝트 디렉터리에서 실행합니다.

`ddtest` Node.js API를 직접 호출합니다. `--command` 및 `DD_TEST_OPTIMIZATION_RUNNER_COMMAND`를 제거합니다. 기존 명령의 옵션을 선택한 Vitest 구성으로 이동합니다.

| 기존 CLI 옵션 | `test` | 하위의 Vitest 설정
| --- | --- |
| `--project unit` | `project: ['unit']` |
| `--testNamePattern smoke` | `testNamePattern: 'smoke'` |
| `--reporter junit` | `reporters: ['junit']` |
| `--outputFile reports/tests.xml` | `outputFile: 'reports/tests.xml'` |
| `--coverage` | `coverage.enabled: true` |
| `--passWithNoTests` | `passWithNoTests: true` |

기존 포함 및 제외 규칙, 설정, 정리, 스냅샷 정책, 커버리지 공급자 및 임계값을 유지합니다. 예를 들어, 기존 객체 구성에 프로젝트, 보고 및 커버리지 재정의가 필요한 경우 `vitest.ci.config.ts`에서 확장합니다.

{{< code-block lang="typescript" filename="vitest.ci.config.ts" >}}
import base from './vitest.config'

export default {
  ...base,
  test: {
    ...base.test,
    project: ['unit'],
    reporters: ['junit'],
    outputFile: 'reports/tests.xml',
    coverage: {
      ...base.test?.coverage,
      enabled: true,
    },
  },
}
{{< /code-block >}}

함수 또는 비동기 구성의 경우, 함수를 전개하는 대신 해석된 객체에 재정의를 적용합니다. 원래 명령에 필요한 재정의만 포함합니다.

두 단계 모두에서 동일한 구성을 선택합니다.

{{< code-block lang="bash" >}}
export DD_TEST_OPTIMIZATION_RUNNER_PLATFORM=javascript
export DD_TEST_OPTIMIZATION_RUNNER_FRAMEWORK=vitest
export DD_TEST_OPTIMIZATION_RUNNER_VITEST_CONFIG=vitest.ci.config.ts
bin/ddtest plan --min-parallelism 1 --max-parallelism 10
# On each CI node, after transferring the plan:
bin/ddtest run --ci-node "$CI_NODE_INDEX"
{{< /code-block >}}

`ddtest` 이전에 준비 및 npm 수명 주기 명령을 실행합니다. 어댑터는 패키지 스크립트를 호출하지 않습니다. 실행 환경에 환경 변수와 Node.js 로더를 유지합니다. 구성 또는 선택을 변경한 후 계획을 다시 생성합니다.

`ddtest` 할당된 표준 파일 경로에 대한 프로젝트 및 풀 사양만 실행합니다. 여러 프로젝트에서 선택한 파일은 각 프로젝트에서 실행될 수 있습니다. 할당이 다시 분할되지 않도록 기본 `test.shard`을 제거합니다. 감시 모드, UI, 벤치마크, 스냅샷 업데이트 및 보고서 병합을 위해 Vitest를 직접 사용합니다.

## Rails 외 프로젝트에서 Minitest 구성 {#configure-minitest-in-non-rails-projects}

Rails 외 Minitest 프로젝트의 경우, `ddtest`는 `bundle exec rake test`를 사용하고 `TEST_FILES` 환경 변수에서 선택한 파일을 전달합니다. 일반 파일 목록을 구성한 후 `TEST_FILES`을 읽도록 기존 `Rake::TestTask`을 업데이트합니다.

{{< code-block lang="ruby" >}}
Rake::TestTask.new(:test) do |test|
  # Keep the task's existing file list and other settings above this line.
  test.test_files = ENV["TEST_FILES"].split if ENV["TEST_FILES"]
end
{{< /code-block >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tests/setup/javascript/
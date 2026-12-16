---
aliases:
- /ko/tests/setup/bazel/python/
code_lang: python
code_lang_weight: 30
description: Bazel에서 Python 테스트 타겟에 대한 Test Optimization을 구성합니다.
further_reading:
- link: /tests/setup/bazel/
  tag: 설명서
  text: Bazel을 사용한 Test Optimization 구성
- link: /tests/explorer/
  tag: 설명서
  text: 테스트 결과 및 성능 확인
- link: /tests/troubleshooting/
  tag: 설명서
  text: Test Optimization 문제 해결
title: Python 테스트를 위한 Bazel 규칙
type: multi-code-lang
---
Datadog은 Python Test Optimization을 위한 공식 Bazel 규칙을 제공합니다. `dd_topt_py_test`을 사용하여 `pytest` 타겟이 Bazel 테스트 실행 중에 동기화된 Test Optimization 메타데이터를 읽고 페이로드를 쓰도록 구성합니다.

## 호환성 {#compatibility}

지원되는 테스트 프레임워크:

- `pytest`

다음 최소 버전을 사용합니다.

| 구성 요소 | 버전 |
|---|---|
| `datadog-rules-test-optimization` | `>=1.2.0` |
| `datadog-rules-test-optimization-python` | `>=1.2.0` |
| Python 런타임 예시 | `>=3.12` |

Bazel 규칙을 사용하는 저장소는 Python 툴체인, `pytest`, `ddtrace` 및 잠금 파일을 소유합니다.

## 전제 조건 {#prerequisites}

Bazel에서 Python 테스트를 위한 Test Optimization을 설정하기 전에 다음 사항을 확인합니다.

- CI 보안 저장소에 Datadog API 키를 구성합니다.
- `DD_SITE`를 `datadoghq.com`과 같은 Datadog 사이트로 설정합니다.
- `datadog-rules-test-optimization` 모듈을 확인할 수 있는 Bazel 워크스페이스를 사용합니다.
- 테스트 타겟에서 사용하는 Python 종속성 저장소에 `pytest` 및 `ddtrace`을 추가합니다.

## {#add-modules} 모듈을 추가합니다.

`MODULE.bazel`에 코어 모듈과 Python 컴패니언 모듈을 추가합니다.

```starlark
bazel_dep(name = "datadog-rules-test-optimization", version = "1.2.0")
git_override(
    module_name = "datadog-rules-test-optimization",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
)

bazel_dep(name = "datadog-rules-test-optimization-python", version = "1.2.0")
git_override(
    module_name = "datadog-rules-test-optimization-python",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
    strip_prefix = "modules/python",
)
```

코어 모듈과 Python 컴패니언 모듈에 동일한 커밋 SHA를 사용합니다.

## `WORKSPACE` 모드 {#use-workspace-mode}을 사용합니다.

Bzlmod가 비활성화된 경우 `WORKSPACE`에 코어 저장소를 선언합니다. 그런 다음 공개 Python 도우미를 사용하여 Python 컴패니언 저장소를 선언합니다.

```starlark
load("@bazel_tools//tools/build_defs/repo:git.bzl", "git_repository")

git_repository(
    name = "datadog-rules-test-optimization",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
)

load(
    "@datadog-rules-test-optimization//tools/python:workspace_repositories.bzl",
    "datadog_python_test_optimization_workspace_repositories",
)

datadog_python_test_optimization_workspace_repositories(
    rto_commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
    rules_python_repo_name = "rules_python",
)
```

사용하는 저장소는 Python 툴체인, `pip_parse` 또는 `pip.parse`, `pytest`, `ddtrace` 및 잠금 파일을 소유합니다.

## Test Optimization 메타데이터 구성 {#configure-test-optimization-metadata}

`MODULE.bazel`에 동기화 저장소를 구성합니다:

```starlark
topt = use_extension(
    "@datadog-rules-test-optimization//tools/core:test_optimization_sync.bzl",
    "test_optimization_sync_extension",
)

topt.test_optimization_sync(
    name = "test_optimization_data",
    service = "<SERVICE_NAME>",
    runtime_name = "python",
    runtime_version = "3.12",
)

use_repo(topt, "test_optimization_data")
```

## doctor 및 업로더 타겟 추가 {#add-doctor-and-uploader-targets}

doctor와 업로더 쌍을 추가합니다. 대규모 저장소에서는 `//tools/test_optimization` 같은 경량 패키지에 이러한 타겟을 넣습니다.

```starlark
load("@datadog-rules-test-optimization//tools/core:test_optimization_targets.bzl", "dd_test_optimization_targets")

dd_test_optimization_targets(
    name = "test_optimization",
    sync_repo_name = "test_optimization_data",
    expected_targets = [
        "//python/pkg:pkg_py_test",
    ],
)
```

이 매크로는 다음을 생성합니다.

- `//tools/test_optimization:dd_test_optimization_doctor`
- `//tools/test_optimization:dd_upload_payloads`

## Python 테스트 타겟 구성 {#configure-python-test-targets}

패키지 `BUILD.bazel` 파일에서 `dd_topt_py_test`을 사용합니다.

```starlark
load("@python_deps//:requirements.bzl", "requirement")
load("@datadog-rules-test-optimization-python//:topt_py_test.bzl", "dd_topt_py_test")
load("@test_optimization_data//:export.bzl", "topt_data")

py_library(
    name = "pkg_lib",
    srcs = ["main.py"],
)

dd_topt_py_test(
    name = "pkg_py_test",
    srcs = glob(["test_*.py"]),
    imports = ["example/python/pkg"],
    deps = [
        ":pkg_lib",
        requirement("ddtrace"),
        requirement("pytest"),
    ],
    topt_data = topt_data,
)
```

기본적으로 `dd_topt_py_test`에서는 `runner_mode = "managed_pytest"`을 사용합니다. 이 모드에서 매크로는 번들로 제공되는 pytest 진입점을 실행합니다. 아직 구성하지 않은 경우 `PYTEST_ADDOPTS=--ddtrace`을 설정하고 Test Optimization 메타데이터 경로를 테스트 프로세스에 전달합니다.

## 저장소 소유 pytest 래퍼 사용 {#use-a-repository-owned-pytest-wrapper}

저장소에 이미 Python 테스트 래퍼가 있는 경우 `runner_mode = "consumer_runner"`을 사용합니다.

```starlark
load("@python_deps//:requirements.bzl", "requirement")
load("@datadog-rules-test-optimization-python//:topt_py_test.bzl", "dd_topt_py_test")
load("@test_optimization_data//:export.bzl", "topt_data")
load("//tools/build:py_test.bzl", "repo_py_test")

dd_topt_py_test(
    name = "pkg_py_test",
    py_test_rule = repo_py_test,
    runner_mode = "consumer_runner",
    module_identifier = "example.python.pkg",
    srcs = glob(["test_*.py"]),
    deps = [
        requirement("ddtrace"),
        requirement("pytest"),
    ],
    topt_data = topt_data,
)
```

`consumer_runner` 모드에서는 저장소 소유 래퍼가 pytest를 실행하고 `dd_topt_py_test`에서 전달된 환경을 유지해야 합니다. 래퍼가 `PYTEST_ADDOPTS`을 설정하는 경우, `--no-ddtrace`로 플러그인을 의도적으로 비활성화하는 것이 아니라면 `--ddtrace`을 포함합니다.

## 테스트 실행 및 검증 {#run-and-validate-tests}

필수 Bazel 구성을 추가합니다.

```text
common:test-optimization --repo_env=DD_API_KEY
common:test-optimization --repo_env=DD_SITE
common:test-optimization --repo_env=DD_GIT_REPOSITORY_URL
common:test-optimization --repo_env=DD_GIT_BRANCH
common:test-optimization --repo_env=DD_GIT_TAG
common:test-optimization --repo_env=DD_GIT_COMMIT_SHA
common:test-optimization --repo_env=DD_PR_NUMBER
test:test-optimization --remote_download_outputs=all
```

테스트를 실행하고 로컬 페이로드와 강화를 검증한 다음 업로드합니다.

```bash
bazel test --config=test-optimization //python/pkg:pkg_py_test
bazel run --config=test-optimization //tools/test_optimization:dd_test_optimization_doctor
bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads -- --dry-run --validate-enrichment
DD_API_KEY=<DATADOG_API_KEY> DD_SITE=<DATADOG_SITE> bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads
```

업로드 자격 증명, 업로드 엔드포인트 또는 `DD_GIT_*` 값을 `--test_env`을 통해 전달해서는 안 됩니다.

## 다중 서비스 설정 {#multi-service-setup}

하나의 Bazel 워크스페이스에서 둘 이상의 Datadog 서비스에 대한 Python 테스트를 보고할 때 다중 동기화 확장을 사용합니다.

```starlark
topt = use_extension(
    "@datadog-rules-test-optimization//tools/core:test_optimization_multi_sync.bzl",
    "test_optimization_multi_sync_extension",
)

topt.test_optimization_multi_sync(
    name = "test_optimization_data",
    services = ["py-service-a", "py-service-b"],
    runtime_name = "python",
    runtime_version = "3.12",
)

use_repo(
    topt,
    "test_optimization_data",
    "test_optimization_data_py_service_a",
    "test_optimization_data_py_service_b",
)
```

테스트 타겟에서 `topt_data_by_service`을 전달하고 서비스를 선택합니다.

```starlark
load("@test_optimization_data//:export.bzl", "topt_data_by_service")

dd_topt_py_test(
    name = "pkg_py_test",
    srcs = glob(["test_*.py"]),
    imports = ["example/python/pkg"],
    deps = [
        requirement("ddtrace"),
        requirement("pytest"),
    ],
    topt_data = topt_data_by_service,
    topt_service = "py_service_a",
)
```

## 알려진 제한 사항 {#known-limitations}

- Bazel용 [Test Impact Analysis][1]는 지원되지 않습니다.
- Bazel용 [자동 커버리지 구성][2]은 지원되지 않습니다.
- `dd_topt_py_test` `pytest`을 지원합니다.
- `consumer_runner` 모드에서는 저장소 소유 래퍼가 ddtrace 플러그인을 활성화한 상태로 pytest를 실행해야 합니다.

## 문제 해결 {#troubleshooting}

### 타겟은 통과하지만 Datadog 에 테스트가 나타나지 않는 문제{#the-target-passes-but-no-tests-appear-in-datadog}

이는 사용자 지정 래퍼가 ddtrace 플러그인과 함께 pytest를 실행하지 않을 때 발생할 수 있습니다. 래퍼가 `dd_topt_py_test`의 환경을 유지하지 않거나 Datadog 매크로 대신 원시 `py_test` 타겟을 사용할 때도 발생할 수 있습니다.

이 문제를 해결하려면 다음을 확인합니다.

1. 타겟에서 `dd_topt_py_test`을 사용하는지 확인합니다.
1. `consumer_runner`을 사용하는 경우 래퍼가 `--ddtrace`을 사용하여 pytest를 실행하는지 확인합니다.
1. 업로드 전에 doctor 타겟을 실행합니다.
1. 실제 업로드 전에 업로더의 드라이런 강화 유효성 검사를 실행합니다.

### doctor의 누락된 페이로드 보고 {#the-doctor-reports-missing-payloads}

계측된 타겟이 실행되지 않았거나, 테스트 출력이 로컬로 다운로드되지 않았거나, 페이로드가 `TEST_UNDECLARED_OUTPUTS_DIR` 아래에 기록되지 않았을 때 발생할 수 있습니다.

이 문제를 해결하려면 다음을 확인합니다.

1. doctor를 실행하기 전에 정확한 `dd_topt_py_test` 타겟을 실행합니다.
1. 원격 실행의 경우 `test:test-optimization --remote_download_outputs=all` 항목을 `.bazelrc`에 추가합니다.
1. 타겟이 `pytest` 및 `ddtrace` 모두에 의존하는지 확인합니다.

### `consumer_runner` 분석 중 실패 {#consumer-runner-fails-during-analysis}

이는 `runner_mode = "consumer_runner"`에서 저장소 자체의 pytest 실행기 없이 기본 `py_test` 규칙을 사용할 때 발생할 수 있습니다.

이 문제를 해결하려면 `py_test_rule`을 사용해 저장소의 Python 테스트 래퍼를 전달하거나, ddtrace 플러그인을 사용해 pytest를 실행하는 명시적인 `main`을 전달하거나, `runner_mode = "managed_pytest"`을 사용합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tests/test_impact_analysis/
[2]: /ko/code_coverage/configuration/
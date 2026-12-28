---
aliases:
- /ko/tests/setup/bazel/go/
code_lang: go
code_lang_weight: 60
description: Bazel에서 Go 테스트 타겟에 대한 Test Optimization을 구성합니다.
further_reading:
- link: /tests/setup/bazel/
  tag: 설명서
  text: Bazel을 사용하여 Test Optimization 구성
- link: /tests/explorer/
  tag: 설명서
  text: 테스트 결과 및 성능 확인
- link: /tests/troubleshooting/
  tag: 설명서
  text: Test Optimization 문제 해결
title: Go 테스트를 위한 Bazel 규칙
type: multi-code-lang
---
Datadog은 Go Test Optimization을 위한 공식 Bazel 규칙을 제공합니다. 이 규칙은 [`ddtest instrument`][3]이 준비하는 Go SDK로 각 계측된 테스트를 빌드합니다. Go 모듈은 `go.mod`에 Datadog 요구 사항이 필요하지 않으며, 계측은 호스트에 Go 설치가 필요하지 않습니다. 가이드 부트스트랩은 권장되는 Test Optimization 기본값으로 Datadog의 `dd_topt_go_test` 매크로를 호출하는 로컬 `dd_go_test` 래퍼를 작성합니다. 부트스트랩 실행 후 패키지 `BUILD.bazel` 파일에서 `dd_go_test`를 사용합니다. 자체 래퍼를 유지 관리할 때 `dd_topt_go_test`을 직접 사용합니다.

## 호환성 {#compatibility}

지원되는 테스트 프레임워크:

- `testing` 패키지
- [Testify][4] 스위트

다음 최소 버전을 사용합니다.

| 구성 요소 | 버전 |
|---|---|
| `datadog-rules-test-optimization` | `>=2.0.0` |
| `datadog-rules-test-optimization-go` | `>=2.0.0` |
| `rules_go` | `>=0.59.0` |
| Go | `>=1.25.0` |
| `github.com/DataDog/dd-trace-go/v2`, 프로젝트가 이에 의존하는 경우 | `>=2.10.0` |

규칙은 사용하는 `ddtest` 릴리스를 고정하므로 `ddtest`를 설치할 필요가 없습니다.

## 전제 조건 {#prerequisites}

Bazel에서 Go 테스트를 위한 Test Optimization을 설정하기 전에:

- CI 보안 저장소에 Datadog API 키를 구성합니다.
- `DD_SITE`를 `datadoghq.com`과 같은 Datadog 사이트로 설정합니다.
- `datadog-rules-test-optimization` 모듈을 해석할 수 있는 Bazel 작업 공간을 사용합니다.
- 테스트 중인 Go 패키지에 Go 모듈을 사용합니다.

## 모듈 {#add-modules} 추가

코어 모듈, Go 컴패니언 모듈 및 `rules_go`을 `MODULE.bazel`에 추가합니다.

```starlark
bazel_dep(name = "datadog-rules-test-optimization", version = "2.0.0")
archive_override(
    module_name = "datadog-rules-test-optimization",
    urls = ["https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz"],
    sha256 = "2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f",
    strip_prefix = "rules_test_optimization-2.0.0",
)

bazel_dep(name = "datadog-rules-test-optimization-go", version = "2.0.0")
archive_override(
    module_name = "datadog-rules-test-optimization-go",
    urls = ["https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz"],
    sha256 = "2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f",
    strip_prefix = "rules_test_optimization-2.0.0/modules/go",
)

bazel_dep(name = "rules_go", version = "0.60.0")
```

코어 모듈과 Go 컴패니언 모듈에 동일한 아카이브와 체크섬을 사용합니다.

## `WORKSPACE` 모드 사용 {#use-workspace-mode}

Bzlmod가 비활성화된 경우, 업스트림 `rules_go`을 `io_bazel_rules_go`로 선언한 다음 코어 저장소를 선언합니다. 공용 Go 헬퍼를 사용하여 Go 컴패니언 저장소를 선언합니다. `rules_go` 설정 후 `topt_go_ddtest_workspace_repositories`을 호출하여 계측된 Go SDK를 선언하고 해당 툴체인을 등록합니다.

```starlark
load("@bazel_tools//tools/build_defs/repo:http.bzl", "http_archive")

http_archive(
    name = "io_bazel_rules_go",
    integrity = "sha256-htPcj1nSU1JPkzqvLzwFiWywtgX8NbRgwLSwOZlhJMY=",
    urls = ["https://github.com/bazel-contrib/rules_go/releases/download/v0.60.0/rules_go-v0.60.0.zip"],
)

http_archive(
    name = "datadog-rules-test-optimization",
    urls = ["https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz"],
    sha256 = "2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f",
    strip_prefix = "rules_test_optimization-2.0.0",
)

load(
    "@datadog-rules-test-optimization//tools/go:workspace_repositories.bzl",
    "datadog_go_test_optimization_workspace_repositories",
)

datadog_go_test_optimization_workspace_repositories(
    rto_commit = "4ee137661f3c1c5360cf5e9a35b286f280837779",
    datadog_fetch = "archive",
    rto_archive_url = "https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz",
    rto_archive_sha256 = "2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f",
    rto_archive_prefix = "rules_test_optimization-2.0.0",
)

load("@io_bazel_rules_go//go:deps.bzl", "go_register_toolchains", "go_rules_dependencies")

go_rules_dependencies()

load("@rules_shell//shell:repositories.bzl", "rules_shell_dependencies", "rules_shell_toolchains")

rules_shell_dependencies()

rules_shell_toolchains()

go_register_toolchains(version = "1.25.0")

load(
    "@datadog-rules-test-optimization-go//:topt_go_ddtest_repository.bzl",
    "topt_go_ddtest_workspace_repositories",
)

topt_go_ddtest_workspace_repositories(go_version = "1.25.0")
```

계측된 Go SDK 저장소는 `io_bazel_rules_go` 이름으로 `rules_go` 항목을 로드하므로, 헬퍼는 다른 이름으로 실행하면 실패합니다. 나머지 설정을 생성하려면 [대규모 저장소](#large-repositories)에 설명된 대로 `--workspace-mode`을 사용하여 부트스트랩을 실행합니다.

## 가이드 부트스트랩 실행{#run-guided-bootstrap}

단일 서비스 Go 워크스페이스의 경우 가이드 부트스트랩을 실행합니다.

```bash
bazel run @datadog-rules-test-optimization-go//:dd_topt_go_bootstrap -- \
  --guided \
  --service <SERVICE_NAME> \
  --runtime-version 1.25.0 \
  --write-bazelrc
```

부트스트랩은 로컬 래퍼 타겟과 `test-optimization`라는 이름의 관리형 `.bazelrc` 구성을 생성합니다. Go 모듈을 변경하거나 Go 명령을 실행하지 않습니다.

또한 부트스트랩은 계측할 Go SDK를 선택하는 관리형 블록을 `MODULE.bazel`에 추가합니다. `--runtime-version` 항목은 해당 SDK의 Go 버전을 설정합니다.

```starlark
topt_go_ddtest = use_extension(
    "@datadog-rules-test-optimization-go//:topt_go_ddtest_extension.bzl",
    "topt_go_ddtest",
)
topt_go_ddtest.sdk(go_version = "1.25.0")
```

부트스트랩을 사용하지 않는 경우, 루트 `MODULE.bazel`에 이 줄들을 추가하고 [설치 참조][5]에 설명된 대로 메타데이터 동기화, `test-optimization` Bazel 구성, doctor 및 uploader 타겟을 설정합니다. 대신 `go.mod` 파일에서 Go 버전을 읽으려면 `topt_go_ddtest.sdk(go_mod = "//:go.mod")` 항목을 사용합니다. `go.mod` 파일의 디렉토리는 Bazel 패키지여야 합니다.

Go 모듈이 워크스페이스 루트 아래에 있는 경우 해당 경로를 전달합니다.

```bash
bazel run @datadog-rules-test-optimization-go//:dd_topt_go_bootstrap -- \
  --guided \
  --service <SERVICE_NAME> \
  --runtime-version 1.25.0 \
  --go-module-dir path/to/go-module \
  --write-bazelrc
```

## 테스트 타겟 구성{#configure-test-targets}

부트스트랩이 로컬 래퍼를 작성한 후 패키지 `BUILD.bazel` 파일에서 생성된 `dd_go_test` 래퍼를 사용합니다. 래퍼는 `dd_topt_go_test` 항목을 호출합니다.

```starlark
load("@rules_go//go:def.bzl", "go_library")
load("//tools/build:dd_go_test.bzl", "dd_go_test")

go_library(
    name = "pkg_lib",
    srcs = ["main.go"],
)

dd_go_test(
    name = "pkg_go_test",
    srcs = ["main_test.go"],
    embed = [":pkg_lib"],
)
```

`WORKSPACE` 모드에서는 `@io_bazel_rules_go//go:def.bzl`에서 `go_library` 항목을 로드합니다.

매크로가 `rules_go` 제공자로부터 Go 가져오기 경로를 추론하고 일치하는 모듈별 Test Optimization 메타데이터를 선택할 수 있도록 `embed = [":pkg_lib"]` 항목을 사용합니다.

가이드 부트스트랩 대신 수동 래퍼를 사용하는 경우 `dd_topt_go_test` 항목을 호출합니다.

```starlark
load("@rules_go//go:def.bzl", "go_library")
load("@datadog-rules-test-optimization-go//:topt_go_test.bzl", "dd_topt_go_test")
load("@test_optimization_data//:export.bzl", "topt_data")

go_library(
    name = "pkg_lib",
    srcs = ["main.go"],
)

dd_topt_go_test(
    name = "pkg_go_test",
    srcs = ["main_test.go"],
    embed = [":pkg_lib"],
    topt_data = topt_data,
)
```

## 테스트 실행 및 검증{#run-and-validate-tests}

생성된 Bazel 구성을 사용하여 테스트를 실행합니다. 구성이 테스트 출력을 압축하므로 doctor와 uploader는 테스트 실행의 빌드 이벤트 파일을 통해 이를 읽습니다.

```bash
BEP_FLAGS="--bep-json=$PWD/bep.json --freshness-source=bep --freshness-mode=required --artifact-source=bep --artifact-staging-dir=$PWD/.topt/artifacts"
bazel test --config=test-optimization --build_event_json_file="$PWD/bep.json" //...
bazel run --config=test-optimization //:dd_test_optimization_doctor -- $BEP_FLAGS
bazel run --config=test-optimization //:dd_upload_payloads -- $BEP_FLAGS --dry-run --validate-enrichment
DD_API_KEY=<DATADOG_API_KEY> DD_SITE=<DATADOG_SITE> bazel run --config=test-optimization //:dd_upload_payloads -- $BEP_FLAGS
```

doctor와 uploader는 이 호출에서 실행된 테스트의 결과만 허용합니다. 모든 테스트 결과가 Bazel 캐시에서 나온 경우, doctor는 검증할 새로운 테스트 결과가 없다고 보고합니다.

Test Optimization 런타임 변수를 수동으로 설정할 필요는 없습니다. `dd_topt_go_test` 매크로는 생성된 테스트 타겟에 다음 변수를 추가합니다.

`DD_CIVISIBILITY_ENABLED`
: Go 테스트 프로세스에 대해 Test Optimization을 활성화합니다.

`DD_TEST_OPTIMIZATION_MANIFEST_FILE`
: Go 테스트 프로세스가 동기화된 Test Optimization 메타데이터를 가리키도록 합니다.

`DD_TEST_OPTIMIZATION_PAYLOADS_IN_FILES`
: 페이로드가 `TEST_UNDECLARED_OUTPUTS_DIR` 아래에 JSON 파일로 작성되도록 구성합니다.

`dd_topt_go_test`에 `env` 속성을 전달하는 경우, 이 변수들을 매크로용으로 예약해 두십시오.

## 대규모 저장소 {#large-repositories}

대규모 WORKSPACE 저장소의 경우 부트스트랩 `--workspace-mode` 항목을 사용하여 전체 저장소 연결 구성을 출력합니다. Go 컴패니언 저장소가 이미 선언된 경우 헬퍼가 실패하므로, `io_bazel_rules_go` 선언을 유지하고 [`WORKSPACE` 모드 사용](#use-workspace-mode)의 블록 대신 나머지를 사용합니다. 출력에는 `rules_shell` 호출이 포함되지 않으므로 `go_rules_dependencies()` 뒤에 유지합니다.

```bash
bazel run @datadog-rules-test-optimization-go//:dd_topt_go_bootstrap -- \
  --workspace-mode \
  --print-workspace-snippet \
  --service <SERVICE_NAME> \
  --runtime-version 1.25.0 \
  --sync-repo-name test_optimization_data \
  --rto-commit 4ee137661f3c1c5360cf5e9a35b286f280837779 \
  --datadog-fetch archive \
  --rto-archive-url https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz \
  --rto-archive-sha256 2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f \
  --rto-archive-prefix rules_test_optimization-2.0.0
```

그런 다음 `--print-workspace-snippet` 없이 부트스트랩을 실행하여 로컬 스캐폴딩을 작성합니다. 부트스트랩은 `WORKSPACE` 파일을 편집하지 않습니다.

```bash
bazel run @datadog-rules-test-optimization-go//:dd_topt_go_bootstrap -- \
  --workspace-mode \
  --service <SERVICE_NAME> \
  --runtime-version 1.25.0 \
  --sync-repo-name test_optimization_data \
  --write-bazelrc \
  --write-wrapper-template \
  --wrapper-file dd_go_test.bzl
```

부트스트랩은 이 모드에서 doctor 및 uploader 타겟을 생성하지 않습니다. `//tools/test_optimization`과 같은 경량 패키지에 한 쌍을 정의하고 [테스트 실행 및 검증](#run-and-validate-tests)의 루트 타겟 대신 해당 레이블을 사용합니다. 이러한 타겟을 루트 `BUILD` 파일에 유지하는 소규모 저장소에서만 `--write-root-targets` 항목을 사용합니다.

저장소별 스케줄링, 태그, 불안정성 정책, Docker 기본값 및 플랫폼 제약 조건은 로컬 래퍼에 유지합니다. 최적화된 래퍼는 Test Optimization 연결 구성만 담당해야 합니다.

### 기존 Go SDK 계측{#instrument-an-existing-go-sdk}

기본적으로 규칙은 각 실행 플랫폼에 대해 공식 Go SDK를 다운로드합니다. 저장소에서 이미 선언한 SDK를 계측하려면 각 실행 플랫폼을 해당 SDK 루트의 파일에 매핑합니다. `go_version` 항목을 해당 SDK 버전으로 설정합니다.

```starlark
topt_go_ddtest.sdk(
    base_sdk_roots = {"linux_amd64": "@<GO_SDK_REPOSITORY>//:ROOT"},
    exec_platforms = ["linux_amd64"],
    go_version = "1.25.0",
)
```

SDK가 Go 실험 기능을 사용하는 경우 `experiments`에 나열합니다. `WORKSPACE` 모드에서는 `topt_go_ddtest_workspace_repositories`에 동일한 인수를 전달합니다.

### SDK 변형 추가{#add-sdk-variants}

계측된 테스트는 `data`의 바이너리 및 실행 도구를 포함하여 그 아래의 모든 Go 타겟을 계측된 SDK로 빌드합니다. 기본 SDK는 `sdk_version`을 설정하지 않은 타겟과 `1`, `1.25`, `1.25.0`처럼 해당 `go_version`과 일치하는 값을 처리합니다.

계측된 테스트 아래의 타겟이 `go_cross_binary(sdk_version = "1.25.0fips")`와 같은 다른 SDK를 선택하는 경우 동일한 `sdk_version`을 가진 SDK 변형을 추가합니다.

```starlark
topt_go_ddtest.sdk(
    experiments = ["boringcrypto"],
    go_version = "1.25.0",
    sdk_version = "1.25.0fips",
)
```

`WORKSPACE` 모드에서는 `topt_go_ddtest_workspace_repositories`에 변형을 전달합니다.

```starlark
topt_go_ddtest_workspace_repositories(
    go_version = "1.25.0",
    sdk_variants = [{
        "experiments": ["boringcrypto"],
        "go_version": "1.25.0",
        "sdk_version": "1.25.0fips",
    }],
)
```

## Orchestrion에서 마이그레이션{#migrate-from-orchestrion}

이전 버전의 규칙은 Orchestrion 및 `rules_go` 포크를 사용하여 Go 테스트를 계측했습니다. 워크스페이스를 `ddtest instrument`로 이전하려면 다음 단계를 따릅니다.

1. `dd_topt_go_test` 호출 및 래퍼에서 `orchestrion_mode` 및 `orchestrion_pin_files` 속성을 제거합니다. 이 속성들이 설정되어 있는 동안에는 마이그레이션 메시지와 함께 빌드가 실패합니다.
1. 포크를 가리키는 `rules_go` 재정의와 `rules_go_orchestrion_tool` 리포지토리가 있는 `orchestrion` 확장을 제거합니다. `WORKSPACE` 모드에서 업스트림 `rules_go`을 선언하고, Go 헬퍼의 `rules_go_fetch`, `rules_go_upstream` 및 `rules_go_variant` 인수를 제거한 다음, `dd_topt_go_orchestrion_tool_repo` 호출을 제거합니다.
1. `orchestrion.tool.go` 및 `orchestrion.yml`과 핀 역할만 했던 `go.mod`의 Orchestrion 및 `dd-trace-go` 요구 사항을 삭제합니다.
1. [모듈 추가](#add-modules)에 표시된 대로 모듈을 업데이트하고, `--dd-trace-go-version` 및 `--orchestrion-version`과 같은 제거된 플래그 없이 부트스트랩을 다시 실행합니다. 부트스트랩은 `MODULE.bazel`의 관리되는 Orchestrion 블록을 대체합니다. `WORKSPACE` 모드에서 [`WORKSPACE` 모드 사용](#use-workspace-mode)에 표시된 대로 `topt_go_ddtest_workspace_repositories`을 호출합니다.
1. 이전 버전에서 유효성 검사 스크립트를 생성한 경우, `--write-validation-script`을 사용하여 부트스트랩을 다시 실행해 스크립트를 다시 생성합니다. 이전 스크립트는 `rules_go` 포크의 대상을 쿼리하고 테스트가 실행되기 전에 종료됩니다.
1. 대상 메타데이터에서 `bazel.go.orchestrion.*` 키를 읽는 경우, 대신 `bazel.go.instrumentation.*` 및 `bazel.go.sdk.*`을 읽습니다.

## 알려진 제한 사항 {#known-limitations}

- Bazel용 [Test Impact Analysis][1]은 지원되지 않습니다.
- Bazel용 [커버리지 구성][2]은 지원되지 않습니다.
- Bzlmod를 사용하는 경우, `rules_go` `0.65.0`은 `go_deps`의 `golang.org/x/mod`와 `golang.org/x/sys`을 Go 1.26이 필요한 릴리스로 업그레이드합니다. 대상이 해당 릴리스에 의존하고 Go SDK가 1.25인 경우 `rules_go` `0.64.2` 또는 이전 버전을 사용합니다.

## 문제 해결 {#troubleshooting}

### 닥터의 누락된 페이로드 {#the-doctor-reports-missing-payloads} 보고

이는 계측된 테스트 대상이 실행되지 않았을 때 발생할 수 있습니다. 또한 테스트 출력이 로컬로 다운로드되지 않았거나 테스트 대상이 Datadog 래퍼 대신 원시 `go_test` 규칙을 사용할 때 발생할 수 있습니다.

이 문제를 해결하려면 다음 단계를 따릅니다.

1. 닥터를 실행하기 전에 정확한 `dd_go_test` 또는 `dd_topt_go_test` 대상을 실행합니다.
1. 원격 실행의 경우 `test:test-optimization --remote_download_outputs=all`을 `.bazelrc`에 추가합니다.
1. 테스트 명령에 `--config=test-optimization`이 포함되어 있는지 확인합니다. 이 구성이 없으면 래퍼가 원시 `go_test`을 빌드합니다.

### 닥터의 `full_bundle_no_match` {#the-doctor-reports-full-bundle-no-match} 보고

이는 매크로가 Go 테스트 대상을 모듈별 메타데이터 번들에 매핑할 수 없을 때 발생할 수 있습니다.

이 문제를 해결하려면 `go_library`과 `embed = [":pkg_lib"]`을 함께 사용하여 매크로가 `rules_go`에서 사용하는 것과 동일한 가져오기 경로를 유추하도록 합니다. 예상되는 모듈 레이블을 알고 있는 경우에만 `module_label_override`을 사용합니다.

### 테스트 실패: `need a Go SDK to instrument` {#the-test-fails-with-need-a-go-sdk-to-instrument}

이는 루트 모듈에 `topt_go_ddtest.sdk(...)` 태그가 없을 때 발생할 수 있습니다. 다른 모듈의 태그는 무시됩니다.

이 문제를 해결하려면 [안내형 부트스트랩 실행](#run-guided-bootstrap)에 표시된 대로 태그를 추가합니다. `WORKSPACE` 모드에서는 `topt_go_ddtest_workspace_repositories`을 호출합니다.

### 빌드 실패: `No instrumented Go SDK matches sdk_version` {#the-build-fails-with-no-instrumented-go-sdk-matches-sdk-version}

이는 계측된 테스트 아래의 대상이 어느 계측 SDK에서도 제공하지 않는 `sdk_version` 항목을 선택할 때 발생할 수 있습니다.

이 문제를 해결하려면 해당 `sdk_version`이 포함된 SDK 변형을 추가합니다. [SDK 변형 추가](#add-sdk-variants)를 참조하세요.

### 가져오기 실패: `base SDK` 및 `go_version` {#the-fetch-fails-with-base-sdk-and-go-version}

이는 `base_sdk_roots`의 SDK 버전이 `go_version`와 다를 때, 예를 들어 `go.mod`에서 `go` 지시문이 변경된 후에 발생할 수 있습니다.

이 문제를 해결하려면 `go_version` 값을 기본 SDK의 버전으로 설정하거나 `base_sdk_roots`의 대상 SDK를 해당 버전으로 지정합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tests/test_impact_analysis/
[2]: /ko/code_coverage/configuration/
[3]: /ko/tests/setup/go/
[4]: https://github.com/stretchr/testify
[5]: https://github.com/DataDog/rules_test_optimization/blob/v2.0.0/docs/Installation_Reference.md
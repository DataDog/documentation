---
aliases:
- /ko/tests/setup/bazel/java/
code_lang: java
code_lang_weight: 10
description: Bazel에서 Java 테스트 타겟에 대한 Test Optimization을 구성합니다.
further_reading:
- link: /tests/setup/bazel/
  tag: 설명서
  text: Bazel로 Test Optimization 구성
- link: /tests/explorer/
  tag: 설명서
  text: 테스트 결과 및 성능 확인
- link: /tests/troubleshooting/
  tag: 설명서
  text: Test Optimization 문제 해결
title: Java 테스트를 위한 Bazel 규칙
type: multi-code-lang
---
Datadog은 Java Test Optimization을 위한 공식 Bazel 규칙을 제공합니다. `dd_topt_java_test`을 사용하여 Java 테스트 타겟이 Datadog Java 트레이서와 함께 실행되고 Bazel 테스트 실행 중에 Test Optimization 페이로드를 작성하도록 구성합니다.

## 호환성 {#compatibility}

다음 최소 버전을 사용합니다.

| 구성 요소 | 버전 |
|---|---|
| `datadog-rules-test-optimization` | `>=1.2.0` |
| `datadog-rules-test-optimization-java` | `>=1.2.0` |
| Java 런타임 예시 | `>=17` |
| `dd-java-agent` 예시 | `>=1.60.0` |

Datadog Bazel 규칙은 Bazel로 실행되는 Java 테스트를 위한 공식 Test Optimization 설정 경로입니다.

## 전제 조건 {#prerequisites}

Bazel에서 Java 테스트의 Test Optimization을 설정하기 전:

- CI 보안 저장소에 Datadog API 키를 구성합니다.
- `DD_SITE`를 `datadoghq.com`와 같은 Datadog 사이트로 설정합니다.
- `datadog-rules-test-optimization` 모듈을 확인할 수 있는 Bazel 워크스페이스를 사용합니다.
- `dd-java-agent` JAR을 Bazel에서 사용할 수 있도록 합니다.

## 모듈 {#add-modules} 추가

`MODULE.bazel`에 코어 모듈과 Java 컴패니언 모듈을 추가합니다.

```starlark
bazel_dep(name = "datadog-rules-test-optimization", version = "1.2.0")
git_override(
    module_name = "datadog-rules-test-optimization",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
)

bazel_dep(name = "datadog-rules-test-optimization-java", version = "1.2.0")
git_override(
    module_name = "datadog-rules-test-optimization-java",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
    strip_prefix = "modules/java",
)
```

코어 모듈과 Java 컴패니언 모듈에 동일한 커밋 SHA를 사용합니다.

## `WORKSPACE` 모드 {#use-workspace-mode} 사용

Bzlmod가 비활성화된 경우, `WORKSPACE`에 코어 저장소를 선언합니다. 그런 다음 공개 Java 헬퍼를 사용하여 Java 컴패니언 저장소를 선언합니다.

```starlark
load("@bazel_tools//tools/build_defs/repo:git.bzl", "git_repository")

git_repository(
    name = "datadog-rules-test-optimization",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
)

load(
    "@datadog-rules-test-optimization//tools/java:workspace_repositories.bzl",
    "datadog_java_test_optimization_workspace_repositories",
)

datadog_java_test_optimization_workspace_repositories(
    rto_commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
    rules_java_repo_name = "rules_java",
)
```

소비 저장소는 Java 규칙, Java 툴체인, 테스트 프레임워크 종속성 및 `dd-java-agent` 아티팩트를 소유합니다.

## Test Optimization 메타데이터 구성 {#configure-test-optimization-metadata}

`MODULE.bazel`에 동기화 저장소를 구성합니다.

```starlark
topt = use_extension(
    "@datadog-rules-test-optimization//tools/core:test_optimization_sync.bzl",
    "test_optimization_sync_extension",
)

topt.test_optimization_sync(
    name = "test_optimization_data",
    service = "<SERVICE_NAME>",
    runtime_name = "java",
    runtime_version = "17",
)

use_repo(topt, "test_optimization_data")
```

`dd-java-agent` JAR을 Bazel 파일 종속성으로 선언합니다. `dd_topt_java_test` 매크로에는 `agent_jar` 라벨이 필요합니다.

```starlark
http_file = use_repo_rule("@bazel_tools//tools/build_defs/repo:http.bzl", "http_file")

http_file(
    name = "dd_java_agent",
    downloaded_file_path = "dd-java-agent.jar",
    urls = ["https://repo1.maven.org/maven2/com/datadoghq/dd-java-agent/1.60.0/dd-java-agent-1.60.0.jar"],
)
```

## doctor 및 업로더 타겟 추가 {#add-doctor-and-uploader-targets}

doctor 및 업로더 쌍을 추가합니다. 대규모 저장소에서는 이러한 타겟을 `//tools/test_optimization`와 같은 경량 패키지에 넣습니다.

```starlark
load("@datadog-rules-test-optimization//tools/core:test_optimization_targets.bzl", "dd_test_optimization_targets")

dd_test_optimization_targets(
    name = "test_optimization",
    sync_repo_name = "test_optimization_data",
    expected_targets = [
        "//java/pkg:pkg_java_test",
    ],
)
```

이 매크로는 다음을 생성합니다.

- `//tools/test_optimization:dd_test_optimization_doctor`
- `//tools/test_optimization:dd_upload_payloads`

## Java 테스트 타겟 구성 {#configure-java-test-targets}

패키지 `BUILD.bazel` 파일에서 `dd_topt_java_test`을 사용합니다.

```starlark
load("@datadog-rules-test-optimization-java//:topt_java_test.bzl", "dd_topt_java_test")
load("@test_optimization_data//:export.bzl", "topt_data")

java_library(
    name = "pkg_lib",
    srcs = ["Hello.java"],
)

dd_topt_java_test(
    name = "pkg_java_test",
    srcs = ["HelloTest.java"],
    deps = [":pkg_lib"],
    test_class = "com.example.pkg.HelloTest",
    stage_sources = True,
    topt_data = topt_data,
    agent_jar = "@dd_java_agent//file",
)
```

이 매크로는 `-javaagent`을 사용해 Datadog Java 트레이서를 주입하고 Agent JAR을 테스트 런타임 데이터에 추가합니다. 또한 Java 테스트 프로세스에 대한 Test Optimization을 활성화하고 페이로드가 `TEST_UNDECLARED_OUTPUTS_DIR` 아래에 JSON 파일로 기록되도록 구성합니다.

### 선택적 파라미터 {#optional-parameters}

`dd_topt_java_test`에 사용할 수 있는 선택적 파라미터는 다음과 같습니다.

| 파라미터 | 기본값 | 설명 |
|---|---|---|
| `stage_sources` | `false` | `true`인 경우, Java 트레이서가 `test.source.file`, `test.source.start` 및 `test.source.end` 태그를 채울 수 있도록 타겟의 직접 `srcs`을 테스트 런파일로 스테이징합니다. 이 설정이 없어도 테스트는 통과하고 페이로드를 업로드하지만, 소스 위치 메타데이터는 누락됩니다. |
| `java_test_rule` | `java_test` | 기본 `java_test` 규칙을 재정의합니다. 사용자 지정 테스트 매크로를 래핑할 때만 설정합니다. [저장소 소유 Java 래퍼 사용](#use-a-repository-owned-java-wrapper)을 참조하세요. |

## 저장소 소유 Java 래퍼 사용 {#use-a-repository-owned-java-wrapper}

저장소에 이미 Java 테스트 래퍼가 있는 경우 `java_test_rule`을 사용하여 전달합니다.

```starlark
load("@datadog-rules-test-optimization-java//:topt_java_test.bzl", "dd_topt_java_test")
load("@test_optimization_data//:export.bzl", "topt_data")
load("//tools/build:java_test.bzl", "repo_java_test")

dd_topt_java_test(
    name = "pkg_java_test",
    srcs = ["HelloTest.java"],
    deps = [":pkg_lib"],
    test_class = "com.example.pkg.HelloTest",
    java_test_rule = repo_java_test,
    stage_sources = True,
    topt_data = topt_data,
    agent_jar = "@dd_java_agent//file",
)
```

저장소 래퍼는 `dd_topt_java_test`에 의해 전달된 `env`, `jvm_flags`, `data`, `tags` 및 가시성 값을 유지해야 하며, 실제 Java 테스트 프로세스를 실행해야 합니다. 저장소별 기능 플래그, 스케줄링, 불안정한 테스트 정책 및 프레임워크 선택을 래퍼 계층에서 관리합니다.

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

테스트를 실행하고, 로컬 페이로드와 보강 데이터를 검증한 다음 업로드합니다.

```bash
bazel test --config=test-optimization //java/pkg:pkg_java_test
bazel run --config=test-optimization //tools/test_optimization:dd_test_optimization_doctor
bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads -- --dry-run --validate-enrichment
DD_API_KEY=<DATADOG_API_KEY> DD_SITE=<DATADOG_SITE> bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads
```

업로드 자격 증명, 업로드 엔드포인트 또는 `DD_GIT_*` 값을 `--test_env`를 통해 전달하지 않습니다.

## 다중 서비스 설정 {#multi-service-setup}

Bazel 워크스페이스 하나가 두 개 이상의 Datadog 서비스에 대한 Java 테스트를 보고할 때 다중 동기화 확장을 사용합니다.

```starlark
topt = use_extension(
    "@datadog-rules-test-optimization//tools/core:test_optimization_multi_sync.bzl",
    "test_optimization_multi_sync_extension",
)

topt.test_optimization_multi_sync(
    name = "test_optimization_data",
    services = ["java-service-a", "java-service-b"],
    runtime_name = "java",
    runtime_version = "17",
)

use_repo(
    topt,
    "test_optimization_data",
    "test_optimization_data_java_service_a",
    "test_optimization_data_java_service_b",
)
```

테스트 타겟에서 `topt_data_by_service`을 전달하고 서비스를 선택합니다.

```starlark
load("@test_optimization_data//:export.bzl", "topt_data_by_service")

dd_topt_java_test(
    name = "pkg_java_test",
    srcs = ["HelloTest.java"],
    test_class = "com.example.pkg.HelloTest",
    stage_sources = True,
    topt_data = topt_data_by_service,
    topt_service = "java_service_a",
    agent_jar = "@dd_java_agent//file",
)
```

## 알려진 제한 사항 {#known-limitations}

- Bazel용 [Test Impact Analysis][1]는 지원되지 않습니다.
- `dd_topt_java_test` `agent_jar` 라벨이 필요합니다.
- Bazel용 [자동 커버리지 설정][2]은 지원되지 않습니다.

## 문제 해결 {#troubleshooting}

### 테스트 타겟 실패: `agent_jar` 누락 {#the-test-target-fails-because-agent-jar-is-missing}

`dd_topt_java_test`에 Datadog Java 트레이서 JAR을 가리키는 라벨이 전달되지 않으면 발생할 수 있습니다.

이 문제를 해결하려면 `http_file`, `maven_install` 또는 저장소 소유 filegroup으로 JAR을 선언하고 `agent_jar`에 라벨을 전달합니다.

### 테스트는 실행되지만 Datadog에 결과가 표시되지 않음 {#tests-run-but-datadog-does-not-show-results}

이는 테스트 대상이 원시 `java_test` 규칙을 사용할 때 발생할 수 있습니다. 또한 페이로드 파일이 로컬로 다운로드되지 않았거나 업로더가 동기화된 컨텍스트 데이터를 받지 못했을 때 발생할 수 있습니다.

이 문제를 해결하려면 다음 단계를 수행합니다.

1. 타겟의 `dd_topt_java_test` 사용 여부를 확인합니다.
1. 원격 실행의 경우 `test:test-optimization --remote_download_outputs=all` 항목을 `.bazelrc`에 추가합니다.
1. 업로드 전에 doctor 타겟을 실행합니다.
1. 실제 업로드 전에 업로더 dry-run 보강 유효성 검사를 실행합니다.

### doctor에서 Git 메타데이터 누락을 보고함 {#the-doctor-reports-missing-git-metadata}

이는 메타데이터 동기화 중에 저장소 URL, 커밋 SHA, 브랜치 또는 태그 메타데이터를 사용할 수 없을 때 발생할 수 있습니다.

이 문제를 해결하려면 `--test_env` 대신 `--repo_env`을 통해 Git 메타데이터를 전달합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tests/test_impact_analysis/
[2]: /ko/code_coverage/configuration/
---
aliases:
- /ko/tests/setup/bazel/
description: Datadog의 공식 Bazel 규칙을 사용하여 Bazel 테스트 대상에 대한 Test Optimization을 구성합니다.
further_reading:
- link: /tests/setup/
  tag: 설명서
  text: Test Optimization 구성
- link: /tests/explorer/
  tag: 설명서
  text: 테스트 결과 및 성능 확인
- link: /tests/troubleshooting/
  tag: 설명서
  text: Test Optimization 문제 해결
title: Bazel을 사용하여 Test Optimization 구성
---
Datadog은 Test Optimization을 위한 공식 Bazel 규칙을 제공합니다. 이 규칙을 사용하여 Bazel 테스트 대상을 구성하세요. 이 규칙은 Test Optimization 메타데이터를 읽고, 테스트 실행 중에 로컬 페이로드 파일을 작성하며, Bazel 테스트가 완료된 후 Datadog에 테스트 결과를 업로드합니다. [`DataDog/rules_test_optimization` 리포지토리](https://github.com/DataDog/rules_test_optimization)에서 모든 규칙을 확인하세요.

Bazel 통합에서는 Datadog 메타데이터를 테스트 실행 중이 아닌 시점에 가져옵니다. 모듈 또는 리포지토리 확인 중에 Bazel은 Datadog에서 Test Optimization 메타데이터를 가져와 생성된 리포지토리를 통해 노출합니다. 테스트 실행 중에 언어별 매크로가 테스트 프로세스에 메타데이터 위치를 전달하고 `TEST_UNDECLARED_OUTPUTS_DIR` 아래에 페이로드가 기록되도록 구성합니다. 테스트가 완료된 후 `bazel run`를 사용하여 doctor 및 uploader 대상을 실행합니다.

[Test Impact Analysis][1] 및 자동 [커버리지 구성][5]은 Bazel에서 지원되지 않습니다.

## 언어 설정 페이지 {#language-setup-pages}

Bazel 테스트 대상에 대한 언어별 설정 페이지를 사용하세요.

{{< card-grid card_width="75px" >}}
  {{< image-card href="/tests/setup/bazel/go/" src="integrations_logos/golang-avatar.png" alt="Go" >}}
  {{< image-card href="/tests/setup/bazel/java/" src="integrations_logos/java_avatar.svg" alt="Java" >}}
  {{< image-card href="/tests/setup/bazel/python/" src="integrations_logos/python_avatar.svg" alt="Python" >}}
{{< /card-grid >}}

## 호환성 {#compatibility}

이 섹션에는 다음 언어 테스트 대상에 대한 설정 페이지가 포함되어 있습니다.

| 언어 | Bazel 매크로 | 참고 |
|---|---|---|
| Java | `dd_topt_java_test` | `dd-java-agent` JAR 레이블이 필요합니다. [Java 호환성][2]을 참조하세요. |
| Python | `dd_topt_py_test` | 관리형 `pytest` 러너 및 리포지토리 소유 pytest 래퍼를 지원합니다. [Python 호환성][3]을 참조하세요. |
| Go | `dd_topt_go_test` | `ddtest instrument`에서 준비하는 Go SDK로 각 테스트를 빌드합니다. [Go 호환성][4]을 참조하세요. |

각 언어 설정 페이지에 표시된 `datadog-rules-test-optimization` 버전과 핀을 사용하세요.

## Bazel 설정 흐름 작동 방식 {#how-the-bazel-setup-flow-works}

자세한 설정 가이드는 [언어별 설정 페이지](#language-setup-pages)를 참조하세요. 개략적으로, Bazel 설정은 네 부분으로 구성됩니다.

1. `datadog-rules-test-optimization` 모듈과 해당 언어용 컴패니언 모듈을 `MODULE.bazel`에 추가합니다.
1. Datadog 서비스 이름, 런타임 이름 및 런타임 버전으로 동기화 리포지토리를 구성합니다.
1. 계측이 적용된 각 테스트 대상에 대해 언어 테스트 규칙을 Datadog Bazel 매크로로 바꿉니다.
1. 테스트를 실행하고, doctor 대상으로 로컬 페이로드를 검증하고, uploader 드라이 런으로 보강을 검증한 다음, 페이로드를 업로드합니다.

원격 실행의 경우 Bazel이 테스트 출력을 로컬로 다운로드하도록 구성합니다.

```text
test:test-optimization --remote_download_outputs=all
```

로컬 `test.outputs` 디렉터리가 없으면, doctor와 uploader는 `bazel test` 이후에 페이로드 파일을 검사할 수 없습니다.

## 페이로드 업로드 {#upload-payloads}

Bazel 테스트가 완료된 후 업로드 흐름을 실행합니다. `//tools/test_optimization`를 doctor 및 uploader 대상을 선언한 패키지로 바꿉니다.

```bash
bazel test --config=test-optimization //...
bazel run --config=test-optimization //tools/test_optimization:dd_test_optimization_doctor
bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads -- --dry-run --validate-enrichment
DD_API_KEY=<DATADOG_API_KEY> DD_SITE=<DATADOG_SITE> bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads
```

`DD_API_KEY`, `DD_SITE`, `DD_GIT_*` 또는 업로드 엔드포인트 변수를 `--test_env`를 통해 전달하지 않습니다. `--repo_env`로 동기화 메타데이터를 전달하고, 업로드 자격 증명은 uploader 런타임에만 전달합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tests/test_impact_analysis/
[2]: /ko/tests/setup/bazel/java/#compatibility
[3]: /ko/tests/setup/bazel/python/#compatibility
[4]: /ko/tests/setup/bazel/go/#compatibility
[5]: /ko/code_coverage/configuration/
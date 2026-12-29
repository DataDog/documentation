---
aliases:
- /ko/continuous_integration/setup_tests/go
- /ko/continuous_integration/tests/go
- /ko/continuous_integration/tests/setup/go
- /ko/tests/setup/go/
code_lang: go
code_lang_weight: 10
further_reading:
- link: /continuous_integration/tests/containers/
  tag: 설명서
  text: 컨테이너 내 테스트를 위한 환경 변수 전달하기
- link: /continuous_integration/tests
  tag: 설명서
  text: 테스트 결과 및 성능 확인
- link: /tests/test_impact_analysis/go
  tag: 설명서
  text: Test Impact Analysis로 테스트 작업 속도 높이기
- link: /continuous_integration/troubleshooting/
  tag: 설명서
  text: CI Visibility 문제 해결
title: Go 테스트
type: multi-code-lang
---
## 호환성 {#compatibility}

지원되는 테스트 프레임워크:

- `testing` 패키지
- [Testify][3] 테스트 스위트

`ddtest instrument`는 Go 1.25 이상 툴체인이 필요하며 Linux, macOS 및 Windows에서 실행됩니다. 프로젝트의 `go.mod` 파일은 Go 1.21 이상을 선언할 수 있습니다. 프로젝트가 `github.com/DataDog/dd-trace-go/v2`에 의존하는 경우 v2.10.0 이상을 사용하세요.

<div class="alert alert-info">Bazel을 사용하여 Go 테스트를 실행하는 경우, Go 테스트용 Datadog <a href="/tests/setup/bazel/go/">Bazel 규칙</a>을 사용하세요.</div>

## 보고 메서드 구성 {#configuring-reporting-method}

테스트 결과를 Datadog에 보고하려면 `ddtest instrument`이 결과를 보내는 방식을 구성하세요.

{{< tabs >}}

{{% tab "자동 계측을 지원하는 CI 공급자" %}}
{{% ci-autoinstrumentation %}}
{{% /tab %}}

{{% tab "클라우드 CI 공급자" %}}
{{% ci-agentless %}}
{{% /tab %}}

{{% tab "온프레미스 CI 공급자" %}}
{{% ci-agent %}}
{{% /tab %}}

{{< /tabs >}}

## ddtest 설치{#installing-ddtest}

`ddtest`은 Datadog 명령줄 도구입니다. `ddtest instrument` 명령은 프로젝트에 종속성을 추가하거나 소스 코드 또는 `go.mod` 파일을 변경하지 않고 컴파일 시간에 Go 테스트에 Test Optimization을 추가합니다.

[최신 릴리스][1]에서 `ddtest`을 설치하세요.

```bash
curl -fsSL https://github.com/DataDog/ddtest/releases/latest/download/install.sh | bash
```

PowerShell에서 다음을 실행합니다.

```powershell
irm https://github.com/DataDog/ddtest/releases/latest/download/install.ps1 | iex
```

설치 스크립트는 실행 파일을 `~/.local/bin`에 배치하고 릴리스의 `SHA256SUMS` 파일과 대조하여 확인합니다. 이 디렉터리를 `PATH`에 추가하세요. GitHub Actions에서는 스크립트가 이후 단계를 위해 이를 추가합니다.

CI에서 릴리스를 고정하려면 `--version`를 전달하세요.

```bash
curl -fsSL https://github.com/DataDog/ddtest/releases/latest/download/install.sh | bash -s -- --version v1.14.0
```

## 테스트 계측 {#instrumenting-tests}

`ddtest instrument`을 구성하려면 테스트 프로세스를 시작하기 전에 다음 환경 변수를 설정하세요. 병렬 테스트 실행기의 경우, 모든 작업자가 상속받을 수 있도록 상위 프로세스에서 설정하세요.

`DD_SERVICE` (필요시)
: 테스트 중인 서비스 또는 라이브러리의 이름입니다.<br/>
**기본값**: 리포지토리 이름

`DD_ENV` (선택 사항)
: 테스트가 실행되는 환경의 이름입니다.<br/>
**기본값**: `(empty)`<br/>
**예시**: `local`, `ci`

`DD_CIVISIBILITY_AGENTLESS_ENABLED=true` (Agentless 모드 사용 시 필수)
: 테스트 결과를 Datadog으로 직접 전송하는 Agentless 모드를 활성화합니다.<br/>
**기본값**: `false`

`DD_API_KEY`(Agentless 모드 사용 시 필수)
: 테스트 결과 업로드를 인증하는 데 사용되는 Datadog API 키입니다. 이 변수는 Agentless 모드를 활성화하지 않습니다.<br/>
**기본값**: `(empty)`

`DD_SITE`(Agentless 모드 사용 시 선택 사항)
: 테스트 결과를 업로드할 [Datadog 사이트][2]입니다. US1 이외의 사이트를 사용할 때 이 구성을 설정하세요.<br/>
**기본값**: `datadoghq.com`

`DD_TRACE_AGENT_URL`(Datadog Agent를 사용할 때만)
: `http://hostname:port` 형식의 트레이스 수집용 Datadog Agent URL입니다.<br/>
**기본값**: `http://localhost:8126`

`DD_TEST_SESSION_NAME`(선택 사항)
: `unit-tests`, `integration-tests` 또는 `smoke-tests`와 같은 테스트 그룹을 식별합니다.<br/>
**기본값**: CI 작업 이름 및 테스트 명령, 또는 CI 작업 이름을 사용할 수 없는 경우 테스트 명령입니다.<br/>
**예시**: `unit-tests`, `integration-tests`, `smoke-tests`

테스트하려는 Go 모듈에서 `go test` 명령 앞에 `ddtest instrument`을 추가하세요.

```bash
ddtest instrument go test -race ./...
```

이 명령은 `go test`의 출력, 종료 상태 및 테스트 캐시를 유지합니다. Go 테스트 캐시에서 결과가 나오는 패키지는 테스트를 보고하지 않습니다. 모든 실행에서 모든 테스트를 보고하려면 `-count=1`를 추가하세요.

```bash
ddtest instrument go test -count=1 ./...
```

추가 옵션은 [`ddtest instrument` 문서][4]를 참조하세요.

### 테스트 래퍼 {#test-wrappers}

gotestsum으로 테스트를 실행하는 경우 gotestsum 명령 앞에 `ddtest instrument`를 추가하세요.

```bash
ddtest instrument gotestsum --format testname -- ./...
ddtest instrument go tool gotestsum -- ./...
```

`go test`을 실행하는 다른 명령(예: `make` 또는 스크립트)의 경우 `--go-shim` 옵션을 사용하세요.

```bash
ddtest instrument --go-shim make test
```

`--go-shim`을 사용하면 `PATH`에서 찾은 `go` 명령만 테스트 결과를 보고합니다. `$GOROOT/bin/go`을 전체 경로로 실행하거나 자체 `PATH`를 설정하는 스크립트는 Test Optimization 없이 `go test`을 실행합니다.

### Orchestrion에서 마이그레이션{#migrating-from-orchestrion}

`orchestrion go test`으로 테스트를 실행하는 경우, 명령을 `ddtest instrument go test` 명령으로 바꾸세요. Test Optimization을 위해서만 Orchestrion을 사용하는 경우, `orchestrion.tool.go` 파일을 삭제하고 `go.mod`에서 Orchestrion 요구 사항을 제거할 수도 있습니다.

테스트 중인 애플리케이션을 추적하기 위해 Orchestrion을 함께 사용하는 경우, 먼저 `github.com/DataDog/dd-trace-go/v2` 버전을 v2.10.0 이상으로 업그레이드하세요. Orchestrion을 유지하고 명령 앞에 `ddtest instrument` 명령을 추가하세요.

```bash
ddtest instrument orchestrion go test ./...
```

`ddtest instrument` 도구는 테스트를 보고하고, Orchestrion은 애플리케이션을 계측합니다. 기본적으로 테스트 중에 생성된 `dd-trace-go` 스팬은 테스트 트레이스에 합쳐져 Test Optimization으로만 전송됩니다. APM으로도 전송하려면 `DD_CIVISIBILITY_APM_SPANS_ENABLED=true` 값을 설정하세요.

## 알려진 제한 사항 {#known-limitations}

- `go test foo_test.go`처럼 테스트 파일을 직접 지정하는 `go test` 명령은 계측 없이 실행되며 경고를 출력합니다.
- Go 표준 라이브러리 테스트는 지원되지 않습니다.

[1]: https://github.com/DataDog/ddtest/releases/latest
[2]: /ko/getting_started/site/
[3]: https://github.com/stretchr/testify
[4]: https://github.com/DataDog/ddtest/tree/main/ddto#readme

## 추가 자료 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}
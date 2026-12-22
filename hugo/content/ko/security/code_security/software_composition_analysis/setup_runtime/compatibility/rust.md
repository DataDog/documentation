---
code_lang: rust
code_lang_weight: 60
title: Rust 호환성 요구 사항
type: multi-code-lang
---
## Code Security 기능 {#code-security-capabilities}

다음은 지정된 버전에서 Rust SDK(`datadog-opentelemetry` 크레이트)가 지원하는 Code Security 기능입니다:

| Code Security 기능                    | 최소 Rust SDK 버전    |
| ------------------------------------------- | ----------------------------|
| 런타임 Software Composition Analysis(SCA) | 0.7.0                       |
| Runtime Code Analysis (IAST)                | 지원되지 않음               |

## 언어 및 프레임워크 호환성 {#language-and-framework-compatibility}

### 지원되는 Rust 버전 {#supported-rust-versions}

Datadog Rust SDK는 오픈 소스입니다. 자세한 내용은 [GitHub 리포지토리][1]를 참조하세요.

최소 지원 Rust 버전(MSRV)은 1.91.1입니다. OpenTelemetry 및 관련 크레이트의 전체 지원 버전 목록은 [Rust 호환성 요구 사항][2]를 참조하세요.

## 종속성 감지 방법 {#how-dependencies-are-detected}

Rust SDK는 빌드 시점에 애플리케이션의 종속성을 기록합니다. `datadog-opentelemetry` 크레이트가 컴파일될 때, 해당 빌드 스크립트가 워크스페이스에 대해 `cargo metadata` 및 `cargo tree`를 실행하고 바이너리에 종속성 그래프를 포함합니다. 런타임에 SDK는 실행 중인 바이너리의 종속성을 보고합니다.

- 종속성은 릴리스 빌드에 대해서만 수집됩니다(`cargo build --release` 또는 `release`에서 상속된 프로필). 디버그 빌드는 종속성을 보고하지 않습니다.
- 디버그 빌드에 대해서도 종속성을 수집하려면 빌드할 때 `DD_TELEMETRY_DEPENDENCY_COLLECTION_ENABLED=true`을 설정하세요.
- 빌드 스크립트는 빌드 출력 디렉터리에서 워크스페이스를 찾습니다. 대상 디렉터리가 워크스페이스 외부에 있는 경우(예: `CARGO_TARGET_DIR`을 설정하거나 대상 디렉터리와 워크스페이스를 별도로 마운트한 컨테이너에서 빌드하는 경우), `.cargo/config.toml`에서 빌드 스크립트가 워크스페이스를 가리키도록 설정하세요.

  ```toml
  [env]
  CARGO_WORKSPACE_DIR = { value = "", relative = true }
  ```

종속성 수집으로 인해 빌드가 실패하는 경우는 없습니다. 디버그 빌드 등에서 수집을 건너뛰거나 텔레메트리가 비활성화된 경우, SDK는 시작 시 오류 로그를 남깁니다. 기타 수집 실패는 디버그 수준에서 로그로 기록되며, 런타임 SCA는 해당 서비스의 라이브러리를 보고하지 않습니다.

**참고**: 런타임 SCA에는 텔레메트리가 필요합니다. `DD_INSTRUMENTATION_TELEMETRY_ENABLED` 또는 `DD_TELEMETRY_DEPENDENCY_COLLECTION_ENABLED`을 `false`로 설정하지 마세요.

## Integrations {#integrations}

- **Runtime Software Composition Analysis(SCA)**는 모든 프레임워크에서 지원됩니다.

[1]: https://github.com/DataDog/dd-trace-rs
[2]: /ko/tracing/trace_collection/compatibility/rust
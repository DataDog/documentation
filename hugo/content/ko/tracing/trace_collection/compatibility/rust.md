---
code_lang: rust
code_lang_weight: 90
description: Datadog Rust 트레이서에 대한 호환성 요구 사항
further_reading:
- link: tracing/trace_collection/custom_instrumentation/rust
  tag: 설명서
  text: 애플리케이션 계측
- link: https://github.com/DataDog/dd-trace-rs
  tag: 외부 사이트
  text: dd-trace-rs 저장소
title: Rust 호환성 요구 사항
type: multi-code-lang
---
Datadog Rust SDK는 오픈 소스입니다. 자세한 내용은 [`dd-trace-rs` 저장소][1] 또는 [`datadog-opentelemetry` 크레이트][4]를 참조하세요.

## 언어 및 라이브러리 지원 {#language-and-library-support}

Rust SDK는 특정 버전의 Rust 컴파일러와 OpenTelemetry 크레이트에 의존합니다.

| 구성 요소 | 요구 사항 |
|---|---|
| Rust 버전 | 1.91.1 (MSRV) |
| [OpenTelemetry 크레이트][3] | 버전 0.33 |

## Integrations {#integrations}

Datadog Rust SDK는 자동 계측을 제공하지 않습니다.

OpenTelemetry API를 사용하여 애플리케이션을 수동으로 계측해야 합니다. 변수에는 다음이 포함됩니다.
- 함수 또는 작업에 대한 스팬 생성.
- 스팬에 속성(태그) 및 이벤트 추가.
- 분산 추적을 위한 트레이스 컨텍스트 수동 전파.

예제는 [Rust 사용자 지정 계측][2] 문서를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-rs
[2]: /ko/tracing/trace_collection/custom_instrumentation/rust
[3]: https://crates.io/crates/opentelemetry
[4]: https://crates.io/crates/datadog-opentelemetry
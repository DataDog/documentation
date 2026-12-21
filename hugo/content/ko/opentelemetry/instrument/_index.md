---
description: DDOT SDK 또는 업스트림 OpenTelemetry SDK를 사용하여 OpenTelemetry로 애플리케이션을 계측하세요.
  Kubernetes에서 OpenTelemetry Operator로 SDK를 주입하거나 직접 설치 및 관리하세요.
further_reading:
- link: https://opentelemetry.io/docs/concepts/instrumentation/
  tag: 외부 사이트
  text: OpenTelemetry 계측
- link: /opentelemetry/compatibility/
  tag: Documentation
  text: OpenTelemetry 기능 호환성
- link: /tracing/trace_collection/
  tag: Documentation
  text: Datadog SDK를 사용한 애플리케이션 계측
title: 애플리케이션 계측
---
## Overview {#overview}

Datadog을 위해 OpenTelemetry로 애플리케이션을 계측하려면 다음 단계를 따릅니다.

1. **애플리케이션 프로세스에 OpenTelemetry SDK 추가**: SDK가 로드되면 SDK의 제로 코드 계측이 지원되는 프레임워크 및 라이브러리의 스팬, 메트릭, 로그를 생성합니다. 중복 계측을 방지하려면 애플리케이션 프로세스당 하나의 SDK를 실행하세요.
2. **OpenTelemetry Collector 실행**(권장): OpenTelemetry Collector는 OTLP를 통해 애플리케이션의 텔레메트리를 수신하고, 이를 보강 및 처리한 후 Datadog으로 전송합니다. Datadog은 Kubernetes, 호스트 및 VM에서 이를 권장합니다. 서버리스 함수나 관리형 플랫폼과 같이 OpenTelemetry Collector를 실행할 수 없는 경우, 애플리케이션에서 OTLP를 Datadog으로 직접 보낼 수 있습니다.
3. **사용자 지정 계측 추가**(선택 사항): 비즈니스 로직에 대한 고유한 스팬, 메트릭, 로그 및 속성을 추가하세요.

Datadog은 Datadog 전용 기능을 위해 [DDOT SDK][6] 및 [DDOT Collector][1]와 같은 DDOT 구성 요소를 권장하며, 둘 다 현재 미리 보기 상태입니다. 업스트림 OpenTelemetry SDK 및 [업스트림 OpenTelemetry Collector][2]도 작동합니다. Datadog Agent를 통해서도 OpenTelemetry 데이터를 보낼 수 있습니다. [OpenTelemetry 데이터를 Datadog으로 전송하기][3]를 참조하세요.

이미 OpenTelemetry 또는 Datadog 계측이 있는 경우, [기존 계측 마이그레이션][12]을 참조하여 기존 계측을 OpenTelemetry로 전환하거나 기존 OpenTelemetry 설정을 Datadog에 맞게 조정하세요.

## 코딩 에이전트를 사용한 설정(권장) {#set-up-with-your-coding-agent-recommended}

Claude Code, Codex 또는 Cursor와 같은 코딩 에이전트에서 `dd-apm` 스킬을 사용하여 OpenTelemetry를 설정하세요. 계측 없음, OpenTelemetry SDK, Datadog SDK 또는 혼합된 환경 등 신규 및 기존 설정 모두에서 작동합니다.

- **Kubernetes 환경**: 이 스킬은 OpenTelemetry Operator를 통해 OpenTelemetry SDK를 설치하고 OpenTelemetry Collector를 설치하거나, 기존 설정을 조정하여 이미 적용된 OpenTelemetry 계측을 유지합니다. 그런 다음 Datadog에서 각 신호를 확인하고 실패 문제를 해결합니다.
- **호스트 및 VM 환경**: 이 스킬은 애플리케이션과 해당 빌드 및 배포 구성을 조정합니다. OpenTelemetry Collector를 설치하지 않으므로 먼저 하나를 설정하세요. [OpenTelemetry 데이터를 Datadog으로 전송하기][3]를 참조하세요.

<div class="alert alert-info"> <code>dd-apm</code> 스킬은 DDOT SDK 및 DDOT Collector와 같은 DDOT 구성 요소만 설정합니다. 업스트림 설정의 경우 아래에서 설정 방법과 OpenTelemetry SDK를 선택하세요.</div>

{{< skill-callout
    title="코딩 에이전트로 OpenTelemetry 설정"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

Kubernetes 환경에서는 `kubectl`이 대상 클러스터를 가리키도록 설정하세요. 비운영 클러스터로 시작하세요. 그런 다음 애플리케이션과 배포 구성을 소유한 리포지토리의 루트에서 코딩 에이전트를 시작하고 다음 프롬프트를 입력하세요.

{{< skill-callout
    title="코딩 에이전트에 프롬프트 입력"
    text="Copy this prompt into your AI coding agent after you install the `dd-apm` skill."
    action_name="copy_dd_apm_otel_setup_prompt"
    lang="text" >}}
이 리포지토리의 애플리케이션을 위해 내 Kubernetes 클러스터에 OpenTelemetry를 사용한 Datadog APM을 설정해 주세요
{{< /skill-callout >}}

동일한 프롬프트를 신규 설정과 마이그레이션 모두에 사용할 수 있습니다. 이 스킬은 먼저 리포지토리와 클러스터를 검사한 다음 각 변경 사항을 승인하도록 요청합니다. 코딩 에이전트의 변경 사항을 배포하기 전에 검토하세요.

OpenTelemetry를 직접 설정하려면 설정 방법과 OpenTelemetry SDK를 선택하세요.

## 설정 방법 선택 {#choose-a-setup-method}

| | OpenTelemetry Operator를 사용한 자동 주입 | 수동으로 관리되는 OpenTelemetry SDK |
|---|---|---|
| **작동 방식** | Kubernetes 환경에서 [OpenTelemetry Operator][4]는 시작 시 어노테이션이 지정된 파드에 OpenTelemetry SDK를 주입합니다. | 애플리케이션 빌드, 이미지 또는 시작 명령에 OpenTelemetry SDK를 추가합니다. |
| **코드 또는 이미지 변경** | 아니요 | 예, 빌드 또는 배포 시 |
| **플랫폼** | Kubernetes | Kubernetes, 기타 컨테이너, 호스트 및 서버리스 |
| **구성** | `Instrumentation` 리소스에 중앙 집중화하고 워크로드별 어노테이션으로 설정 | 환경 변수를 사용해 애플리케이션별로 설정 |
| **가장 적합한 용도** | 많은 Kubernetes 서비스를 동일한 방식으로 계측하는 데 가장 적합합니다. Datadog은 Kubernetes에서 이 방식을 권장합니다. | OpenTelemetry Operator를 사용할 수 없는 워크로드(예: Kubernetes 외부) |

Kubernetes에서 Datadog은 모든 Go 애플리케이션을 포함하여 수동으로 관리되는 SDK의 구성을 주입하기 위해 OpenTelemetry Operator도 사용할 것을 권장합니다. [워크로드에 어노테이션 추가][15]를 참조하세요.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/automatic_injection/" >}}OpenTelemetry Operator를 사용하여 OpenTelemetry SDK 주입{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/" >}}수동으로 관리되는 OpenTelemetry SDK 사용{{< /nextlink >}}
{{< /whatsnext >}}

## OpenTelemetry SDK 선택 {#choose-an-opentelemetry-sdk}

두 설정 방법 모두 동일한 단계로 DDOT SDK 및 업스트림 OpenTelemetry SDK를 지원합니다. 각 설정 페이지에서 별도의 탭으로 표시됩니다. Datadog은 DDOT SDK를 권장합니다.

| | DDOT SDK(미리 보기, 권장) | 업스트림 OpenTelemetry SDK |
|---|---|---|
| **정의** | Datadog 버전의 OpenTelemetry SDK | OpenTelemetry 프로젝트에서 유지 관리하는 OpenTelemetry SDK |
| **텔레메트리** | OpenTelemetry 의미 체계 규칙을 따르는 OTLP 기반의 트레이스, 메트릭 및 로그 | OpenTelemetry 의미 체계 규칙을 따르는 OTLP 기반의 트레이스, 메트릭 및 로그 |
| **Datadog 전용 기능** | Live Debugger, Dynamic Instrumentation, Continuous Profiler, SQL 쿼리 수준 Database Monitoring, Data Streams Monitoring, Data Jobs Monitoring, App and API Protection, Code Security, Feature Flags 및 원격으로 구성된 헤드 샘플링. 일부 기능은 [추가 기능용 Datadog Agent][14]가 필요합니다. [기능 호환성][8]을 참조하세요. | None |
| **지원** | Datadog에서 유지 관리 및 지원합니다. 미리 보기 기간에는 가능한 범위 내에서 지원합니다. | OpenTelemetry 커뮤니티에서 유지 관리합니다. Datadog의 가능한 범위 내 지원 |
| **언어** | Java, .NET, Node.js, Python 및 Go | 모든 OpenTelemetry 언어 |
| **최적의 용도** | Datadog 전용 기능 사용 | 기존 업스트림 설정을 유지하거나, 업스트림 OpenTelemetry 구성 요소만 허용하는 정책을 따르거나, DDOT SDK가 지원하지 않는 언어를 다루는 경우 |

둘 다 OpenTelemetry API와 동일한 핵심 구성을 사용합니다. SDK 패키지나 이미지를 변경하면서 코드 기반 계측을 유지할 수 있습니다. [DDOT SDK][6] 및 [업스트림 OpenTelemetry SDK][7]를 참조하세요. OpenTelemetry와 Datadog 네이티브 계측을 나란히 실행하려면 [혼합 OpenTelemetry 및 Datadog 네이티브 계측][13]을 참조하세요.

## 사용자 지정 계측 추가 {#add-custom-instrumentation}

<span id="customize-spans"></span>

제로 코드 계측은 지원되는 프레임워크 및 라이브러리를 다룹니다. 자체 코드에 대한 가시성을 확보하려면 고유한 스팬, 메트릭, 로그 및 속성을 추가합니다.

| | OpenTelemetry API를 사용한 코드 기반 계측 | Dynamic Instrumentation(DDOT SDK 전용) |
|---|---|---|
| **작동 방식** | 코드에서 OpenTelemetry API를 사용하여 스팬, 메트릭, 로그 및 속성을 생성합니다. | Datadog UI에서 스팬, 스팬 속성, 메트릭 및 로그를 추가합니다. 런타임에 적용됩니다. |
| **코드 변경 및 재배포** | 예 | 아니요 |
| **OpenTelemetry SDK** | DDOT SDK 및 업스트림 OpenTelemetry SDK | Datadog Agent를 사용하는 DDOT SDK |

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/code_based_instrumentation/" >}}OpenTelemetry API를 사용하여 스팬, 메트릭 및 로그 추가{{< /nextlink >}}
    {{< nextlink href="/tracing/trace_collection/dynamic_instrumentation/" >}}Dynamic Instrumentation(DDOT SDK)을 사용하여 스팬, 메트릭 및 로그 추가{{< /nextlink >}}
{{< /whatsnext >}}

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/opentelemetry/setup/ddot_collector/
[2]: /ko/opentelemetry/setup/collector_exporter/
[3]: /ko/opentelemetry/setup/
[4]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[6]: /ko/opentelemetry/instrument/ddot_sdks/
[7]: /ko/opentelemetry/instrument/upstream_otel_sdks/
[8]: /ko/opentelemetry/compatibility/#feature-compatibility
[12]: /ko/opentelemetry/instrument/migrate/
[13]: /ko/opentelemetry/instrument/mixed_instrumentation/
[14]: /ko/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons
[15]: /ko/opentelemetry/instrument/automatic_injection/#annotate-your-workloads
---
algolia:
  tags:
  - ebpf
  - ebpf profiler
  - full-host profiler
  - full host profiler
  - host profiler
  - opentelemetry ebpf profiler
  - otel profiler
  - otel ebpf
aliases:
- /ko/profiler/enabling/ebpf/
- /ko/profiler/ebpf/
description: OpenTelemetry(OTel) eBPF Profiler를 기반으로 구축된 Datadog Full-Host Profiler를
  활성화하여 Kubernetes 노드의 모든 프로세스에서 CPU 프로필을 수집하세요.
further_reading:
- link: getting_started/profiler
  tag: 설명서
  text: 프로파일러 시작하기
- link: https://www.datadoghq.com/blog/datadog-opentelemetry/
  tag: 블로그
  text: Datadog OpenTelemetry(DDOT)를 통한 원하는 속도에 맞춘 OpenTelemetry 전환
title: Full-Host Profiler 활성화
---
{{< callout url="#" btn_hidden="true" header="제한적 제공" >}}
Full-Host Profiler는 제한적으로 제공됩니다. 프로파일러가 처음 데이터를 전송하는 시점부터 14일 동안 무료로 사용해 보세요. 평가판 종료 후에도 계속 사용하려면 Datadog 계정 팀에 문의하세요.
{{< /callout >}}

Full-Host Profiler는 애플리케이션을 수정하거나 재시작하지 않고도 Kubernetes 노드의 모든 프로세스에서 CPU 프로필을 수집합니다. 이 프로파일러는 DaemonSet으로 실행되며 [OpenTelemetry eBPF Profiler][1]를 기반으로 구축되었습니다.

## 사용 사례 {#use-cases}

Full-Host Profiler로 수행할 수 있는 작업:

- **전체 플릿의 CPU 가시성 확보**: 각 서비스를 계측하지 않고도 클러스터 전체의 모든 프로세스를 프로파일링합니다.
- **네이티브 및 타사 워크로드 프로파일링**: C, C++, Rust 서비스와 프록시 및 데이터베이스와 같은 타사 또는 오픈 소스 구성 요소를 프로파일링합니다.
- **런타임 경계를 넘어 디버깅**: Python, Java 또는 Node.js에서 네이티브 라이브러리 및 커널로 이어지는 CPU 사용량을 추적합니다.
- **OpenTelemetry 기반 프로파일링 사용**: Datadog Agent와 함께 OTLP를 통해 프로필을 내보내거나 OpenTelemetry Helm 또는 Operator를 사용하여 독립형으로 내보냅니다.

## 지원되는 환경 {#supported-environments}

| 요구 사항 | 지원됨 |
|---|---|
| 운영 체제 | Linux |
| 커널 | 5.10 이상 |
| CPU 아키텍처 | `amd64` 또는 `arm64` |
| Kubernetes 워크로드 | `hostPID: true`를 사용하는 호스트 수준 DaemonSet(자체 관리형 Kubernetes, EC2 기반 EKS, GKE Standard, AKS VM 노드 풀) |
| Kubernetes 버전 | 독립형 OpenTelemetry 예제의 경우 1.30 이상 |

**지원되지 않음**: 호스트 또는 VM에 직접 설치, Kubernetes가 없는 Docker, 서버리스 런타임, 호스트 수준 DaemonSet이 없는 Kubernetes 모드(EKS on Fargate, GKE Autopilot, AKS 가상 노드 등).

### 지원되는 언어 및 런타임 {#supported-languages-and-runtimes}

Full-Host Profiler는 코드 변경이나 컴파일러 플래그 없이 컴파일된 바이너리와 관리형 또는 인터프리터 런타임을 프로파일링합니다.

- **컴파일 및 네이티브**: C, C++, Rust, Go, Zig 및 Linux 커널과 시스템 라이브러리([디버그 심볼](#debug-symbols) 참조).
- **관리형 및 인터프리터**: JVM(HotSpot), Python, Ruby, PHP, Node.js(V8), .NET, Perl 및 Erlang.

## 배포 {#deployment}

Kubernetes 클러스터에 맞는 배포 경로를 선택하세요.

{{< tabs >}}
{{< tab "Datadog Agent" >}}

<p>클러스터에서 이미 Datadog Agent(Agent의 Collector 포함)를 실행 중인 경우 이 경로를 사용하세요. Full-Host Profiler는 Agent DaemonSet의 사이드카로 실행되므로 Agent가 인프라 메타데이터로 프로파일을 보강합니다.</p>

{{< whatsnext desc=" " >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/bundled/helm.md" tag="GitHub" >}}Datadog Helm 차트 가이드{{< /nextlink >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/bundled/operator.md" tag="GitHub" >}}Datadog Operator 가이드{{< /nextlink >}}
{{< /whatsnext >}}

{{< /tab >}}
{{< tab "OpenTelemetry" >}}

<p>Datadog Agent가 필요 없는 OpenTelemetry 도구로 배포하려면 이 경로를 사용하세요. Full-Host Profiler는 자체 OpenTelemetry Collector DaemonSet으로 실행되며 다른 Collector 배포판과 함께 실행될 수 있습니다. 예제에는 Kubernetes 1.30 이상이 필요합니다.</p>

{{< whatsnext desc=" " >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/standalone/helm.md" tag="GitHub" >}}OpenTelemetry Helm 차트 가이드{{< /nextlink >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/standalone/operator.md" tag="GitHub" >}}OpenTelemetry Operator 가이드{{< /nextlink >}}
{{< /whatsnext >}}

{{< /tab >}}
{{< /tabs >}}

### 리소스 사용량 {#resource-usage}

밀집된 Kubernetes 클러스터에서 Datadog 테스트를 수행한 결과, Full-Host Profiler는 노드당 평균 약 15m CPU 및 350 MB 메모리를 사용합니다(실제 사용량은 노드 밀도, 프로세스 변동 및 디버그 심볼 처리에 따라 다름). 배포 예제에서는 기본 컨테이너 제한을 CPU `500m` 및 메모리 `1Gi`로 설정하며, 조정 지침은 [예상되는 오버헤드는 무엇인가요?][2]를 참조하세요.

## 배포 후 {#after-deploying}

프로파일은 몇 분 내에 [Datadog Profiler][3] 페이지에 나타납니다. Continuous Profiler로 성능 조사를 시작하려면 [Profiler 시작하기][4]를 참조하세요.

### 서비스 이름 지정 {#service-naming}

<div class="alert alert-info">개별적으로 식별하려는 각 워크로드에 <b>OTEL_SERVICE_NAME</b> 또는 <b>DD_SERVICE</b>를 설정하세요. 둘 다 설정된 경우, Datadog은 <b>DD_SERVICE</b>를 사용합니다.</div>

서비스 이름을 설정하지 않으면 프로파일러는 바이너리 이름을 대신 사용합니다. 인터프리터 언어의 경우, 이는 인터프리터 이름(`java` 또는 `python` 등)이므로 동일한 런타임을 사용하는 여러 서비스가 함께 그룹화됩니다.

환경 및 버전별로 프로필을 필터링하려면 `DD_ENV` 및 `DD_VERSION` 또는 `deployment.environment.name` 및 `service.version`을 `OTEL_RESOURCE_ATTRIBUTES`에 설정할 수도 있습니다. 전체 우선순위 세부 정보는 [Full-Host Profiler는 어떻게 서비스를 명명하나요?][5]를 참조하세요.

### 디버그 심볼 {#debug-symbols}

C, C++, Rust, Go와 같은 컴파일 언어의 경우, 프로필에 함수 이름이 표시되려면 디버그 심볼이 필요합니다.

Full-Host Profiler는 로컬에서 사용 가능한 디버그 심볼을 Datadog에 업로드합니다. 프로덕션 바이너리가 스트립된 경우, [디버그 심볼 업로드][6]를 참조하세요.

## Security {#security}

노드의 모든 프로세스를 프로파일링하려면 Full-Host Profiler에 호스트 수준의 프로세스 가시성이 필요하지만, 권한 있는 컨테이너로 실행되지는 않습니다. 배포 가이드에서는 다음과 같이 액세스를 제한합니다.

- **최소 권한**: `hostPID: true`로 실행되고, 기본 Linux 권한을 제거하며, eBPF 프로파일링에 필요한 권한만 추가합니다(`CAP_SYS_ADMIN` 제외).
- **강화된 컨테이너**: 읽기 전용 루트 파일 시스템을 사용하고, 기본 거부 seccomp 프로필을 적용하며, 배포 예제에서는 루트가 아닌 사용자로 실행됩니다.
- **선택적 AppArmor**: 바이너리 실행을 제한하는 프로필을 제공합니다.

전체 Linux 권한 목록, SELinux 참고 사항 및 네트워크 정책은 [Full-Host Profiler에는 어떤 보안 권한이 필요한가요?][7]를 참조하세요.

## OpenTelemetry와의 관계 {#relationship-to-opentelemetry}

Full-Host Profiler는 OpenTelemetry 프로토콜(OTLP)을 통해 프로필을 내보내는 [OpenTelemetry eBPF Profiler][1] 기반의 OpenTelemetry Collector 배포판입니다.

OTLP Profiles 신호는 [Alpha][8] 단계에 있으며, 신호와 업스트림 eBPF Profiler 모두 활발히 개발 중이므로 업스트림 릴리스에서 호환성이 깨지거나 성능 변화가 발생할 수 있습니다. Datadog은 OTLP Profiles 신호, OpenTelemetry eBPF Profiler, 그리고 추적-프로필 상관관계의 기반을 마련하는 [프로세스][9] 및 [스레드][10] 컨텍스트 공유 사양에 업스트림으로 적극 기여하고 있습니다.

이러한 업스트림 구성 요소를 기반으로 하는 Datadog 배포판은 Datadog에서 프로덕션 환경용으로 지원하며 다음 기능을 추가합니다.

- **대규모 테스트를 거친 기본값**: 수천 대의 호스트에서 오버헤드 및 안정성을 테스트한 구성입니다.
- **자동 디버그 심볼 업로드**: 별도의 CI 단계 없이 C, C++, Go 및 Rust 바이너리에 대한 로컬 디버그 심볼을 업로드합니다([디버그 심볼](#debug-symbols) 참조).
- **강화된 컨테이너 설정**: 비루트 사용자 지원, seccomp 프로필 및 선택적 AppArmor 프로필을 제공합니다([Security](#security) 참조).

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-ebpf-profiler
[2]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#what-overhead-should-i-expect
[3]: https://app.datadoghq.com/profiling
[4]: /ko/getting_started/profiler/
[5]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#how-does-the-host-profiler-name-services
[6]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#do-i-need-debug-symbols
[7]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#what-security-privileges-does-the-host-profiler-require
[8]: https://opentelemetry.io/blog/2026/profiles-alpha/
[9]: https://github.com/open-telemetry/opentelemetry-specification/pull/4719
[10]: https://github.com/open-telemetry/opentelemetry-specification/pull/4947
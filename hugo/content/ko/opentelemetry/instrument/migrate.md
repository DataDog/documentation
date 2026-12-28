---
description: 기존 계측을 워크로드별로 하나씩 DDOT SDK 또는 업스트림 OpenTelemetry SDK로 이동하세요. Datadog
  SDK, 업스트림 OpenTelemetry SDK 또는 기존 OpenTelemetry Operator나 OpenTelemetry Collector
  설정에서 시작하세요.
further_reading:
- link: /opentelemetry/instrument/troubleshooting/
  tag: Documentation
  text: 애플리케이션 계측 문제 해결
title: 기존 계측 마이그레이션
---
## Overview {#overview}

이 페이지를 사용하여 기존 계측을 OpenTelemetry로 이동하세요. 이 페이지는 다음 시작 지점을 다룹니다.

- [Datadog SDK](#from-datadog-sdks), 수동 관리 또는 Single Step Instrumentation을 통한 주입
- [업스트림 OpenTelemetry SDK](#from-upstream-opentelemetry-sdks)
- [기존 OpenTelemetry Operator 또는 OpenTelemetry Collector 설정](#from-an-existing-opentelemetry-operator-or-opentelemetry-collector-setup)
- [DDOT SDK, 업스트림 OpenTelemetry SDK로 복귀](#from-ddot-sdks-to-upstream-opentelemetry-sdks)

새 설정의 경우 [애플리케이션 계측][1]을 참조하십시오.

<div class="alert alert-info"><strong>Datadog은 코딩 에이전트</strong>와 <a href="#migrate-with-your-coding-agent-recommended"><code>dd-apm</code> 스킬</a>을 사용한 마이그레이션을 강력히 권장합니다. 마이그레이션은 SDK, OpenTelemetry Collector, OpenTelemetry Operator, Datadog Agent, 모니터 및 대시보드에 영향을 미치며, 올바른 변경 사항은 환경에 따라 다릅니다. 이 페이지의 단계는 주요 변경 사항을 요약합니다. 이 스킬은 각 설정에 대한 옵션을 다룹니다.</div>

## 마이그레이션 원칙 {#migration-principles}

- **먼저 설정 현황 파악**: 적절한 변경 사항은 환경에 따라 다릅니다.
  - SDK가 애플리케이션에 포함되는 방식: Single Step Instrumentation, OpenTelemetry Operator, 컨테이너 이미지 또는 시작 명령
  - OpenTelemetry Collector, OpenTelemetry Operator 또는 Datadog Agent가 이미 설치되어 있는지 여부, 설치 방법 및 소유자
  - 파이프라인 및 익스포터, 샘플링, 서비스 이름, 로그 수집, 사용 중인 Datadog 전용 기능 등 유지해야 할 구성

  `dd-apm` 스킬이 대신 이러한 현황을 파악합니다.
- **점진적 마이그레이션**: 비운영 환경에서 먼저 한 번에 하나 또는 몇 개의 워크로드를 이동하세요. 마이그레이션된 서비스와 마이그레이션되지 않은 서비스는 W3C Trace Context를 통해 동일한 트레이스 내에서 연결된 상태를 유지합니다([OpenTelemetry와 Datadog 네이티브 계측 혼용][13] 참조). 워크로드를 롤백하려면 OpenTelemetry 구성을 제거하세요.
- **워크로드당 하나의 SDK 실행**: 워크로드는 DDOT SDK 또는 Datadog SDK 중 하나를 실행합니다. DDOT SDK는 OTLP를 통해 OpenTelemetry 의미 체계를 사용합니다. Datadog SDK는 Datadog 프로토콜을 통해 Datadog 의미 체계를 사용합니다. Datadog Admission Controller와 OpenTelemetry Operator를 함께 사용하는 등 워크로드를 두 번 계측하지 마세요.
- **서비스 식별 정보 유지**: 워크로드가 Datadog에서 이미 사용 중인 서비스 이름, 환경 및 버전을 유지하세요. 그러면 해당 APM 서비스, 모니터 및 기록이 계속 유지됩니다.
- **전환 전 변경 사항 확인**: 워크로드의 모니터, SLO 및 대시보드를 나열하세요. 마이그레이션의 영향을 받는 항목을 업데이트하세요([변경 사항](#what-changes) 참조).

## 코딩 에이전트를 통한 마이그레이션(권장) {#migrate-with-your-coding-agent-recommended}

<span id="migrate-to-ddot-with-your-coding-agent-recommended"></span>
<span id="migrate-to-ddot-with-a-coding-agent-recommended"></span>

`dd-apm` 스킬은 Claude Code, Codex 또는 Cursor와 같은 코딩 에이전트와 함께 작동합니다. 이 스킬은 귀하의 리포지토리를 검사하며, 액세스 권한이 있는 경우 클러스터도 검사합니다. 그런 다음 확인한 내용을 바탕으로 OpenTelemetry SDK 구성, OpenTelemetry Collector, OpenTelemetry Operator의 `Instrumentation` 리소스 및 Datadog Agent를 조정합니다. Kubernetes 환경에서는 설정 내용을 확인하고 오류를 해결합니다.

<div class="alert alert-info"> <code>dd-apm</code> 스킬은 DDOT SDK 및 DDOT Collector와 같은 DDOT 구성 요소만 설정합니다. 업스트림 OpenTelemetry 구성 요소를 계속 사용하거나 DDOT에서 다시 해당 구성 요소로 이동하려면 아래 섹션의 단계를 따르세요.</div>

{{< skill-callout
    title="코딩 에이전트를 통한 OpenTelemetry 설정"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

`kubectl`을 대상 클러스터로 지정하세요. 비운영 클러스터로 시작하세요. 그런 다음 애플리케이션과 해당 배포 구성을 관리하는 리포지토리의 루트에서 코딩 에이전트를 시작하고 다음 프롬프트를 입력하세요.

{{< skill-callout
    title="코딩 에이전트용 프롬프트"
    text="Copy this prompt into your AI coding agent after you install the `dd-apm` skill."
    action_name="copy_dd_apm_otel_setup_prompt"
    lang="text" >}}
이 리포지토리의 애플리케이션을 위해 내 Kubernetes 클러스터에서 OpenTelemetry를 사용하여 Datadog APM을 설정하세요.
{{< /skill-callout >}}

동일한 프롬프트가 새 설정과 마이그레이션 모두에 적용됩니다. 이 스킬은 먼저 리포지토리와 클러스터를 검사하고 각 변경 사항을 승인하도록 요청합니다. 코딩 에이전트가 충돌 사항과 실행할 수 없었던 검사를 보고합니다. 변경 사항을 배포하기 전에 검토하세요.

## Datadog SDK에서 마이그레이션 {#from-datadog-sdks}

DDOT SDK는 Datadog SDK와 동일한 SDK 바이너리이며 구성만 다릅니다. 워크로드를 이동하려면 구성을 변경하세요.

1. **설치된 Datadog SDK 유지**: 해당 언어 페이지에서 [DDOT SDK 구성][3]을 추가하세요. 여기에는 핵심 구성, DDOT SDK를 활성화하는 변수, Datadog 관련 기능을 위해 권장되는 Datadog Agent가 포함됩니다.
2. **서비스 식별 정보 유지**: 워크로드가 Datadog에서 이미 사용 중인 `service`, `env`, `version`를 유지하세요. 이는 `DD_SERVICE`, `DD_ENV`, `DD_VERSION` 또는 `tags.datadoghq.com/*` 레이블에서 가져옵니다. 그렇지 않으면 마이그레이션된 워크로드가 Datadog APM에 새 서비스로 나타날 수 있습니다.
   - **Kubernetes 환경**: Datadog은 OpenTelemetry [Kubernetes 리소스 속성 규칙][14]을 권장합니다. `resource.opentelemetry.io/*` 포드 주석(예: `resource.opentelemetry.io/service.name` 및 `resource.opentelemetry.io/deployment.environment.name`)을 사용하여 서비스의 리소스 속성을 설정하세요. OpenTelemetry Operator가 OpenTelemetry SDK를 주입할 때 이를 읽습니다. OpenTelemetry Collector의 `k8s_attributes` 프로세서도 이를 읽습니다.

     `service.version`의 경우 컨테이너 이미지 태그를 사용하고, 버전마다 새 태그를 사용하세요. OpenTelemetry Operator와 `k8s_attributes` 프로세서는 태그에서 `service.version`를 도출하므로 릴리스마다 업데이트할 주석이 없습니다.

     예를 들어 `DD_VERSION` 또는 `tags.datadoghq.com/version` 레이블을 사용하여 버전을 이미지 태그와 다른 값으로 수동 설정했을 수 있습니다. 이 경우 Datadog은 해당 버전을 유지할 것을 권장합니다. 다음 세 곳에서 동일한 값으로 설정하세요:
     -  `tags.datadoghq.com/version` 포드 레이블
     -  `resource.opentelemetry.io/service.version` 포드 주석
     -  `OTEL_RESOURCE_ATTRIBUTES`의 `service.version` 항목

     [워크로드에 주석 달기][15]를 참조하세요.
   - **기타**: `OTEL_SERVICE_NAME`를 설정하세요. `deployment.environment.name`와 `service.version`을 `OTEL_RESOURCE_ATTRIBUTES`에 설정하세요.
3. **Single Step Instrumentation이 Datadog SDK를 주입하는 경우**: 워크로드를 DDOT SDK를 주입하는 [OpenTelemetry Operator][4]로 이동하세요. 이는 Java, .NET, Node.js 및 Python 워크로드에 적용됩니다. Ruby 및 PHP 워크로드에는 DDOT SDK가 없으므로 Single Step Instrumentation을 계속 사용하세요. 포드 템플릿에서:
   - 주입 주석과 `admission.datadoghq.com/enabled: "false"` 라벨을 추가하세요. 이 라벨은 Datadog Admission Controller가 Datadog SDK를 주입하지 못하도록 합니다.
   - `tags.datadoghq.com/*` 라벨을 `resource.opentelemetry.io/*` 주석과 동일한 값으로 유지하세요. Datadog Agent는 이러한 레이블을 사용하여 컨테이너에 대해 수집하는 텔레메트리에 태그를 지정합니다.

   ```yaml
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: my-service
     labels:
       # Datadog Unified Service Tagging: keep the current values
       tags.datadoghq.com/service: my-service
       tags.datadoghq.com/env: prod
       # Only if the version was set manually to a value that differs from the image tag
       tags.datadoghq.com/version: "1.2.3"
   spec:
     template:
       metadata:
         annotations:
           # <language>: java, dotnet, nodejs, or python
           instrumentation.opentelemetry.io/inject-<language>: <namespace>/<instrumentation-name>
           # OpenTelemetry service identity: the same values as the Datadog labels
           resource.opentelemetry.io/service.name: my-service
           resource.opentelemetry.io/deployment.environment.name: prod
           # Only if the version was set manually; otherwise service.version comes from the image tag
           resource.opentelemetry.io/service.version: "1.2.3"
         labels:
           tags.datadoghq.com/service: my-service
           tags.datadoghq.com/env: prod
           tags.datadoghq.com/version: "1.2.3" # only if the version was set manually
           # Stop the injection of the Datadog SDK by the Datadog Admission Controller
           admission.datadoghq.com/enabled: "false" # label values are strings: keep the quotes
       spec:
         containers:
           - name: my-service
             image: registry.example.com/my-service:1.2.3
             env:
               # The OpenTelemetry service identity, read from the pod annotations, so that each value is set once
               - name: OTEL_SERVICE_NAME
                 valueFrom:
                   fieldRef:
                     fieldPath: metadata.annotations['resource.opentelemetry.io/service.name']
               - name: OTEL_RESOURCE_ATTRIBUTES_DEPLOYMENT_ENVIRONMENT_NAME
                 valueFrom:
                   fieldRef:
                     fieldPath: metadata.annotations['resource.opentelemetry.io/deployment.environment.name']
               # Only if the version was set manually; otherwise remove it and its OTEL_RESOURCE_ATTRIBUTES entry
               - name: OTEL_RESOURCE_ATTRIBUTES_SERVICE_VERSION
                 valueFrom:
                   fieldRef:
                     fieldPath: metadata.annotations['resource.opentelemetry.io/service.version']
               - name: OTEL_RESOURCE_ATTRIBUTES
                 value: deployment.environment.name=$(OTEL_RESOURCE_ATTRIBUTES_DEPLOYMENT_ENVIRONMENT_NAME),service.version=$(OTEL_RESOURCE_ATTRIBUTES_SERVICE_VERSION)
   ```

   OpenTelemetry Operator는 OpenTelemetry SDK를 주입할 때 `resource.opentelemetry.io/*` 주석에서 서비스 ID를 설정하기도 합니다. 컨테이너에 `OTEL_SERVICE_NAME`와 `OTEL_RESOURCE_ATTRIBUTES`을 설정하면 ID가 명시됩니다. 또한 OpenTelemetry Operator 없이 워크로드를 구성할 때도 ID가 유지됩니다.
4. **워크로드가 OpenTelemetry Collector로 데이터를 전송하도록 설정**: Datadog은 현재 미리 보기 상태인 [DDOT Collector][5]를 DaemonSet으로 사용할 것을 권장합니다.
5. **확인 후 중복 수집 제거**: OpenTelemetry Collector가 동일한 텔레메트리를 수집하는지 확인한 후에만 로그 수집과 같은 Datadog Agent 수집 기능을 비활성화하세요. Live Debugger 및 Continuous Profiler와 같은 기능을 위해 포트 `8126`에서 Datadog Agent의 APM 리스너를 활성화된 상태로 유지하세요. SDK 설치를 위해 Single Step Instrumentation에 의존하는 서비스가 없는 경우 이를 비활성화할 수 있습니다.

OpenTelemetry API를 사용한 커스텀 계측은 계속 작동합니다. Java의 `@Trace`와 같이 Datadog API로 생성하는 스팬은 여전히 DDOT SDK를 거칩니다.

## 업스트림 OpenTelemetry SDK에서 {#from-upstream-opentelemetry-sdks}

<div class="alert alert-info">업스트림 OpenTelemetry SDK는 Datadog과 함께 작동합니다. 트레이스, 메트릭, 로그를 Datadog으로 보내기 위해 DDOT SDK로 마이그레이션할 필요는 없습니다. Datadog은 Live Debugger, Dynamic Instrumentation, Continuous Profiler와 같은 Datadog 전용 기능을 위해 DDOT SDK를 권장합니다. <a href="/opentelemetry/instrument/ddot_sdks/">DDOT SDK</a> 및 <a href="/opentelemetry/compatibility/">기능 호환성</a>을 참조하세요.</div>

DDOT SDK는 업스트림 OpenTelemetry SDK와 동일한 OpenTelemetry API 및 표준 구성을 사용합니다. 워크로드를 이동하려면:

1. **업스트림 OpenTelemetry SDK를 DDOT SDK로 교체**: `Instrumentation` 리소스의 자동 계측 이미지, SDK 패키지 또는 Go의 경우 빌드 도구를 변경합니다. [OpenTelemetry Operator를 사용한 자동 주입][4] 및 [언어 페이지][3]를 참조하세요.
2. **OpenTelemetry API 계측 및 표준 OpenTelemetry 환경 변수 유지**: DDOT SDK를 활성화하는 변수를 추가합니다.
3. **업스트림 OpenTelemetry SDK 설정 코드 검토**: 여기에는 애플리케이션이 생성하는 트레이서, 미터 및 로거 공급자, 프로세서, 내보내기가 포함됩니다. DDOT SDK가 이를 직접 설정합니다.
4. **애플리케이션이 등록하는 업스트림 OpenTelemetry 계측 라이브러리 확인**: DDOT SDK도 동일한 라이브러리를 계측하는 경우, 그중 하나만 유지하세요. [OpenTelemetry 계측 라이브러리][7]를 참조하세요.

## 기존 OpenTelemetry Operator 또는 OpenTelemetry Collector 설정에서 {#from-an-existing-opentelemetry-operator-or-opentelemetry-collector-setup}

<span id="existing-opentelemetry-operator-and-opentelemetry-collector-setups"></span>

- **OpenTelemetry Operator**: `Instrumentation` 리소스의 이미지를 DDOT SDK 이미지로 변경하세요. DDOT SDK를 활성화하는 변수를 추가하세요. [OpenTelemetry Operator를 사용한 자동 주입][4]을 참조하세요.
- **OpenTelemetry Collector**: 기존 파이프라인과 내보내기를 유지하고 Datadog으로의 내보내기를 추가하세요. 각 커넥터를 해당 내보내기와 페어링하세요: Datadog 커넥터는 Datadog 내보내기와, 스팬 메트릭 커넥터는 OTLP HTTP 내보내기와 페어링하세요. 두 조합을 섞지 마세요. Datadog 내보내기를 사용하면 스팬 메트릭 커넥터의 메트릭은 사용자 지정 메트릭으로 청구됩니다. OTLP HTTP 내보내기를 사용하면 Datadog 커넥터는 트레이스 메트릭을 생성하지 않습니다.

## DDOT SDK에서 업스트림 OpenTelemetry SDK로 전환{#from-ddot-sdks-to-upstream-opentelemetry-sdks}

1. DDOT SDK 이미지 또는 패키지를 업스트림 OpenTelemetry SDK로 다시 변경하세요. Go의 경우 빌드 도구를 변경하세요.
2. DDOT SDK 변수를 제거하세요.

OpenTelemetry API 계측 및 표준 구성은 그대로 유지됩니다. Live Debugger 및 Dynamic Instrumentation과 같은 Datadog 전용 기능은 더 이상 사용할 수 없습니다. Datadog 전용 API를 사용하는 코드는 변경이 필요할 수 있습니다.

## 변경 사항 {#what-changes}

| | Datadog SDK에서 DDOT SDK로 | 업스트림 OpenTelemetry SDK에서 DDOT SDK로 |
|---|---|---|
| **Datadog APM 작업 이름 및 트레이스 메트릭** (`trace.<operation>.hits`) | 예를 들어 Java에서는 이를 유지합니다`servlet.request`. Python, Node.js, .NET 및 Go에서는 일부 스팬이 다른 작업 이름을 사용합니다. 예를 들어, `http.server.request`이 `flask.request` 또는 `aspnet_core.request`을 대체합니다. | 일부 이름이 변경됩니다. DDOT SDK는 Java의 `servlet.request` 같은 통합별 이름을 사용할 수 있습니다. 업스트림 OpenTelemetry SDK를 사용하면 이러한 스팬에는 `http.server.request` 같은 이름이 지정됩니다. |
| **Datadog APM 리소스 이름 및 HTTP 태그** | OpenTelemetry 의미 체계 규칙을 따릅니다. HTTP 클라이언트 스팬과 프레임워크 경로가 없는 HTTP 서버 스팬은 메서드를 리소스 이름으로 사용합니다(예: `GET`). | 변경 없음 |
| **런타임 메트릭** | `jvm.memory.used` | 와 같은 OpenTelemetry 런타임 메트릭으로 대체됨 변경 없음 |
| **로그** | 트레이스-로그 상관관계를 위해 `DD_LOGS_INJECTION=true` 항목을 유지하세요. `DD_LOGS_OTEL_ENABLED`의 값은 언어에 따라 다릅니다. 각 [언어 페이지][3]를 참조하세요. | Java의 Log4j 2와 같이 업스트림 로깅 라이브러리 계측을 통해 OTLP로만 Datadog에 도달한 로그는 더 이상 내보내지지 않습니다. 표준 출력에서 이러한 로그를 수집하세요. |

워크로드를 전환하기 전에 다음 중 하나를 수행하는 모니터, SLO 및 대시보드를 업데이트하세요.

- 트레이스 메트릭 쿼리하기
- `operation_name` 또는 `resource_name`로 필터링
- 런타임 메트릭 사용

HTTP 클라이언트 스팬의 경우, `DD_TRACE_HTTP_CLIENT_PATH_RESOURCE_NAME_MAPPING`을 사용하여 요청 경로를 리소스 이름에 매핑합니다. 예를 들어, `/users/*:/users/?`의 결과는 `GET /users/?`입니다.

## 확인 {#verify}

마이그레이션된 각 워크로드에 대해 다음을 수행합니다.

1. DDOT SDK의 [시작 로그][10]에서 유효한 OpenTelemetry 구성을 확인합니다.
2. [Trace Explorer][11] 및 서비스 페이지에서 전환 전후의 서비스 트레이스, 트레이스 메트릭 및 로그를 비교합니다.
3. 트레이스가 마이그레이션하지 않은 서비스와 계속 연결되어 있는지 확인합니다.

문제가 발생하면 [애플리케이션 계측 문제 해결][12]을 참조하세요.

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/opentelemetry/instrument/
[3]: /ko/opentelemetry/instrument/manually_managed_sdks/
[4]: /ko/opentelemetry/instrument/automatic_injection/
[5]: /ko/opentelemetry/setup/ddot_collector/
[7]: /ko/opentelemetry/instrument/instrumentation_libraries/
[10]: /ko/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[11]: /ko/tracing/trace_explorer/
[12]: /ko/opentelemetry/instrument/troubleshooting/
[13]: /ko/opentelemetry/instrument/mixed_instrumentation/
[14]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[15]: /ko/opentelemetry/instrument/automatic_injection/#annotate-your-workloads
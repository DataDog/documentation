---
description: OpenTelemetry Operator와 Instrumentation 리소스를 사용하여 애플리케이션이나 이미지를 변경하지
  않고 주석이 달린 Kubernetes 워크로드에 DDOT SDK 또는 업스트림 OpenTelemetry SDK를 주입합니다.
further_reading:
- link: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
  tag: 외부 사이트
  text: OpenTelemetry Operator 자동 계측
- link: /opentelemetry/instrument/manually_managed_sdks/
  tag: Documentation
  text: 수동으로 관리되는 SDK
- link: /opentelemetry/instrument/configuration/
  tag: Documentation
  text: OpenTelemetry 환경 변수 지원
title: OpenTelemetry Operator를 사용한 자동 주입
---
## Overview {#overview}

Kubernetes에서 [OpenTelemetry Operator][1]는 코드나 이미지를 변경하지 않고 애플리케이션을 계측합니다. 워크로드에 주석을 달면 OpenTelemetry Operator가 포드가 시작될 때 OpenTelemetry SDK를 주입합니다. 구성은 OpenTelemetry Operator가 정의하는 Kubernetes 리소스 유형인 `Instrumentation` 커스텀 리소스 한 곳에서 관리합니다.

`Instrumentation` 리소스는 또한 OpenTelemetry Operator가 주입할 OpenTelemetry SDK(DDOT SDK 또는 업스트림 OpenTelemetry SDK)를 설정합니다. 둘 다 OpenTelemetry 의미 체계 규칙을 따르고, OTLP를 통해 텔레메트리를 전송하며, 표준 OpenTelemetry 구성을 사용합니다.

- **DDOT SDK** (미리 보기, 권장): DDOT SDK 이미지와 DDOT SDK를 활성화하는 환경 변수를 설정합니다. DDOT SDK는 Live Debugger, Dynamic Instrumentation, SQL 쿼리 수준 Database Monitoring, Data Streams Monitoring 및 Continuous Profiler와 같은 Datadog 전용 기능을 추가합니다.
- **업스트림 OpenTelemetry SDK**: OpenTelemetry 프로젝트의 기본 이미지를 유지합니다.

각 워크로드에 대해 OpenTelemetry Operator는 다음 중 하나를 주입합니다.

- **OpenTelemetry SDK 및 해당 구성**: Java, .NET, Node.js 및 Python 애플리케이션에 `instrumentation.opentelemetry.io/inject-<language>` 주석을 사용합니다.
- **OpenTelemetry SDK 구성만**: 이미 OpenTelemetry SDK가 포함된 워크로드에 `instrumentation.opentelemetry.io/inject-sdk` 주석을 사용합니다. 이는 [수동으로 관리되는 OpenTelemetry SDK][15]가 있는 애플리케이션과 Go 애플리케이션([Go 페이지][2] 참조)과 같이 컴파일 타임에 OpenTelemetry SDK로 빌드된 애플리케이션에 적용됩니다. 이러한 워크로드는 `spec.env` 및 `spec.exporter`과 같은 `Instrumentation` 리소스의 공통 구성만 가져옵니다.

{{< tabs >}}
{{% tab "DDOT" %}}

{{< img src="/opentelemetry/architecture/otel-architecture-ddot-and-datadog-agent.png" alt="OpenTelemetry Operator는 DDOT SDK, Datadog 버전의 OpenTelemetry SDK 또는 해당 구성만을 애플리케이션에 주입합니다. DDOT SDK는 추적, 메트릭 및 로그를 OTLP를 통해 DDOT Collector로 전송하며, 이는 이를 Datadog으로, 그리고 선택적으로 다른 OTLP 백엔드로 전송합니다. 추가 기능용 Datadog Agent: 핵심 OpenTelemetry 텔레메트리는 수집하지 않고 DDOT SDK를 위한 Remote Configuration을 프록시하며 추가 기능 데이터를 Datadog으로 전송하는 Agent." style="width:100%;" >}}

OpenTelemetry Operator는 워크로드만 설정합니다. DDOT SDK는 추적, 메트릭 및 로그를 OTLP를 통해 OpenTelemetry Collector로 전송합니다. 추가 기능을 사용하려면 Datadog은 Remote Configuration을 프록시하고 추가 기능 데이터를 전송하는 [추가 기능용 Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons)에도 연결할 것을 권장합니다.

{{% /tab %}}
{{% tab "업스트림 OpenTelemetry" %}}

{{< img src="/opentelemetry/architecture/otel-architecture-upstream.png" alt="OpenTelemetry Operator는 업스트림 OpenTelemetry SDK 또는 해당 구성만 애플리케이션에 주입합니다. 업스트림 OpenTelemetry SDK는 추적, 메트릭 및 로그를 OTLP를 통해 업스트림 OpenTelemetry Collector로 전송하며, 이는 이를 Datadog 및 선택적으로 다른 OTLP 백엔드로 전송합니다." style="width:100%;" >}}

OpenTelemetry Operator는 워크로드만 설정합니다. 업스트림 OpenTelemetry SDK는 추적, 메트릭 및 로그를 OTLP를 통해 OpenTelemetry Collector로 전송합니다.

{{% /tab %}}
{{< /tabs >}}

## Prerequisites {#prerequisites}

- Kubernetes 클러스터와 `kubectl`클러스터 전체 구성 요소를 설치할 권한이 있는 해당 클러스터에 대한 액세스.
- [Helm][20].
- [Datadog API 키][21].
- [Datadog 사이트][23]: {{< region-param key="dd_site" code="true" >}}.

## 구성 요소 설치 {#install-the-components}

세 가지 방법 중 하나로 OpenTelemetry Operator와 OpenTelemetry Collector를 설치합니다. DDOT SDK의 경우, Datadog은 추가 기능을 위한 Datadog Agent도 권장합니다. 이러한 구성 요소 중 일부가 클러스터에 이미 설치되어 있는 경우, Datadog은 코딩 에이전트가 이를 조정하도록 권장합니다. 직접 조정하려면 [자체 OpenTelemetry Operator 사용](#with-your-own-opentelemetry-operator)을 참조하세요.

### 코딩 에이전트 사용(권장) {#with-a-coding-agent-recommended}

<span id="install-or-adapt-with-your-coding-agent-recommended"></span>
<span id="install-or-adapt-with-a-coding-agent"></span>
<span id="adapt-an-existing-setup"></span>
<span id="adapt-to-ddot-with-a-coding-agent"></span>

`dd-apm` 스킬과 함께 Claude Code, Codex 또는 Cursor와 같은 코딩 에이전트를 사용합니다.

<div class="alert alert-info"> <code>dd-apm</code> 스킬은 DDOT SDK 및 DDOT Collector와 같은 DDOT 구성 요소만 설정합니다. 업스트림 설정에는 업스트림 구성 요소와 함께 <a href="#install-with-the-opentelemetry-kube-stack-installer">OpenTelemetry Kube Stack 설치 프로그램</a>을 사용합니다.</div>

{{< skill-callout
    title="코딩 에이전트를 통한 OpenTelemetry 설정"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

`kubectl`이 대상 클러스터를 가리키도록 설정합니다. 비운영 클러스터에서 시작합니다. 그런 다음 애플리케이션과 해당 배포 구성을 관리하는 리포지토리의 루트에서 코딩 에이전트를 시작하고 다음 프롬프트를 입력합니다.

{{< skill-callout
    title="코딩 에이전트에 입력할 프롬프트"
    text="Copy this prompt into your AI coding agent after you install the `dd-apm` skill."
    action_name="copy_dd_apm_otel_setup_prompt"
    lang="text" >}}
이 리포지토리의 애플리케이션을 위해 내 Kubernetes 클러스터에 OpenTelemetry를 사용하여 Datadog APM을 설정하세요.
{{< /skill-callout >}}

동일한 프롬프트가 새 설정과 마이그레이션 모두에 적용됩니다. 이 스킬은 먼저 리포지토리와 클러스터를 검사하고 각 변경 사항을 승인하도록 요청합니다.

애플리케이션에는 계측이 적용되지 않았을 수도 있고, OpenTelemetry SDK나 Datadog SDK가 적용되었거나 이들이 혼합되어 있을 수도 있습니다. 이 스킬은 이미 적용된 OpenTelemetry 계측을 유지합니다. [기존 계측 마이그레이션][19]도 참조하세요.

- **OpenTelemetry 설정이 없는 클러스터의 경우**: 이 스킬은 OpenTelemetry Operator를 통해 OpenTelemetry SDK를 설치하고 OpenTelemetry Collector도 설치하는 [OpenTelemetry Kube Stack 설치 프로그램](#install-with-the-opentelemetry-kube-stack-installer)을 실행합니다.
- **기존 설정이 있는 클러스터의 경우**: 이 스킬은 OpenTelemetry Collector, `Instrumentation` 리소스 및 OpenTelemetry SDK 구성을 조정합니다.

그런 다음 스킬이 설정을 확인하고 오류를 해결합니다.

### OpenTelemetry Kube Stack 설치 프로그램 사용{#with-the-opentelemetry-kube-stack-installer}

<span id="install-with-the-opentelemetry-kube-stack-installer"></span>
<span id="install-with-the-opentelemetry-kube-stack-installer-recommended"></span>

구성 요소를 직접 설치하려면 [OpenTelemetry Kube Stack Helm 차트][16]를 기반으로 구축된 Datadog의 OpenTelemetry Kube Stack 설치 프로그램을 사용합니다. 이 설치 프로그램은 DDOT 및 업스트림 구성 요소를 지원합니다. 한 번의 설치로 다음 두 가지가 설정됩니다.

- **워크로드의 자동 계측**: 설치 프로그램은 `Instrumentation` 리소스 및 `daemon` OpenTelemetry Collector와 함께 OpenTelemetry Operator를 배포합니다. 이 DaemonSet은 파드의 텔레메트리를 수신하고 이를 Kubernetes 및 호스트 메타데이터로 보강합니다.
- **Kubernetes 모니터링**: OpenTelemetry Collector는 클러스터도 모니터링합니다. `daemon` OpenTelemetry Collector는 각 노드의 호스트 및 kubelet 메트릭과 컨테이너 로그를 수집합니다. `cluster` OpenTelemetry Collector는 클러스터 수준 메트릭과 Kubernetes 이벤트를 수집합니다.

설치 프로그램은 클러스터에 cert-manager가 없는 경우 이를 설치하기도 합니다. DDOT의 경우, 기본적으로 DDOT SDK 애드온을 위한 Datadog Agent도 설치합니다. Datadog은 애드온에 이 Datadog Agent를 사용할 것을 권장하지만, 이는 선택 사항입니다. 이것(`DD_AGENT_ENABLED=false`)이 없어도 DDOT SDK는 여전히 트레이스, 메트릭 및 로그를 OpenTelemetry Collector로 전송합니다. 업스트림 설치는 Datadog Agent를 설치하지 않습니다.

설치 프로그램을 사용하려면 다음을 수행합니다.

1. 다음 방법 중 하나로 구성 요소를 설치합니다.
   - [Kubernetes 퀵스타트][25]의 1단계와 2단계를 따릅니다.
   - Datadog UI에서 [Kubernetes에 OpenTelemetry 설치][24]를 수행하면 클러스터용 명령이 생성됩니다.
2. [워크로드에 주석을 추가합니다](#annotate-your-workloads).

설치 프로그램의 옵션, 확인 단계 및 제거에 대해서는 [설치 프로그램의 README][6]를 참조하세요.

### 자체 OpenTelemetry Operator 사용{#with-your-own-opentelemetry-operator}

<span id="set-up-the-opentelemetry-operator-yourself"></span>

<span id="create-the-instrumentation-resource"></span>

클러스터에 이미 설치된 OpenTelemetry Operator 및 OpenTelemetry Collector를 사용하거나 OpenTelemetry Kube Stack 설치 프로그램 없이 설치하려면 다음을 수행합니다.

1. [자체 OpenTelemetry Operator 사용][22]의 단계를 따릅니다. 해당 페이지에서는 OpenTelemetry Collector DaemonSet, DDOT SDK 애드온용 Datadog Agent 및 `Instrumentation` 리소스를 다룹니다.
2. [워크로드에 주석을 추가합니다](#annotate-your-workloads).

## 워크로드에 주석 추가{#annotate-your-workloads}

각 워크로드의 포드 템플릿에 다음을 추가합니다. 두 종류의 OpenTelemetry SDK 모두 동일합니다.

- 애플리케이션 언어에 대한 주입 주석입니다.
- 서비스의 리소스 속성에 대한 주석입니다.
- Datadog Admission Controller의 주입에서 워크로드를 제외하는 레이블입니다.

```yaml
spec:
  template:
    metadata:
      annotations:
        # Inject the OpenTelemetry SDK: inject-java, inject-dotnet, inject-nodejs, or inject-python.
        # The value is the <namespace>/<name> of the Instrumentation resource: here, the installer's one
        instrumentation.opentelemetry.io/inject-java: opentelemetry-operator-system/opentelemetry-kube-stack
        # Service name and log source, as OpenTelemetry resource attributes.
        # The service version comes from the container image tag.
        resource.opentelemetry.io/service.name: my-service
        resource.opentelemetry.io/datadog.log.source: java
      labels:
        # Prevent double instrumentation: the Datadog Admission Controller (Datadog Operator, Single Step
        # Instrumentation) doesn't inject a Datadog SDK into this pod. It must be a label, with the value in quotes.
        admission.datadoghq.com/enabled: "false"
```

주입 주석의 값은 OpenTelemetry Operator가 `<namespace>/<name>`로 적용하는 `Instrumentation` 리소스입니다. OpenTelemetry Kube Stack 설치 프로그램은 `opentelemetry-operator-system` 네임스페이스에 `opentelemetry-kube-stack`을 생성합니다. 자체 `Instrumentation` 리소스를 생성하는 경우 해당 네임스페이스와 이름을 사용합니다. 워크로드의 네임스페이스에 `Instrumentation` 리소스가 하나뿐인 경우 `"true"`을 사용할 수도 있습니다.

`datadog.log.source` 리소스 속성을 `java`, `csharp`, `nodejs` 또는 `python`로 설정합니다. 로그를 구문 분석하는 Datadog [로그 통합 파이프라인][8]을 활성화합니다.

Datadog은 OpenTelemetry [Kubernetes 리소스 속성 규칙][17]에서 서비스의 리소스 속성을 파생할 것을 권장합니다. OpenTelemetry Operator는 SDK를 주입할 때 이러한 규칙을 따릅니다.

- **`service.name`**: `resource.opentelemetry.io/service.name` 주석을 사용하여 설정합니다. 주석이 없으면 값은 `app.kubernetes.io/instance` 또는 `app.kubernetes.io/name` 레이블에서 가져오거나, Deployment 이름과 같은 워크로드 이름에서 가져옵니다.
- **`service.version`**: 컨테이너 이미지 태그를 사용하고, 애플리케이션의 각 버전에 대해 새 태그를 사용합니다. OpenTelemetry Operator와 OpenTelemetry Collector의 `k8s_attributes` 프로세서는 태그에서 `service.version` 값을 파생합니다. 각 새 이미지는 새 버전이며 업데이트할 주석이 없습니다.
- **`service.namespace`** 및 **`service.instance.id`**: Kubernetes 네임스페이스와 네임스페이스, 포드 및 컨테이너 이름에서 가져오도록 합니다.

OpenTelemetry Operator는 예를 들어 `kubectl rollout restart deployment/my-app -n my-namespace` 이후에 포드가 다시 시작될 때 SDK를 주입합니다.

이미 OpenTelemetry SDK가 포함된 워크로드의 경우 `inject-<language>` 대신 `instrumentation.opentelemetry.io/inject-sdk` 주석을 동일한 값으로 사용합니다. 여기에는 Go 애플리케이션과 수동으로 관리되는 OpenTelemetry SDK가 있는 애플리케이션이 포함됩니다. 그러면 OpenTelemetry Operator는 `Instrumentation` 리소스의 구성만 환경 변수로 주입합니다.

```yaml
spec:
  template:
    metadata:
      annotations:
        # Inject only the OpenTelemetry SDK configuration: the application already includes its OpenTelemetry SDK
        instrumentation.opentelemetry.io/inject-sdk: opentelemetry-operator-system/opentelemetry-kube-stack
        resource.opentelemetry.io/service.name: my-service
        resource.opentelemetry.io/datadog.log.source: go
      labels:
        # Prevent double instrumentation by the Datadog Admission Controller
        admission.datadoghq.com/enabled: "false"
```

`inject-sdk` 사용 시 언어 섹션이 아닌 공유 `env` 목록만 적용됩니다. [DDOT `Instrumentation` 예시](/opentelemetry/instrument/automatic_injection/manual_setup/#create-the-instrumentation-resource)에서 Go 워크로드에는 `DD_LOGS_OTEL_ENABLED=true`이 적용됩니다. .NET, Node.js 또는 Python 애플리케이션에서 DDOT SDK를 수동으로 관리하는 경우 우선 적용되도록 컨테이너의 `env`에 `DD_LOGS_OTEL_ENABLED=false`을 설정합니다.

## Datadog 전용 기능 활성화 {#enable-datadog-specific-capabilities}

환경 변수를 사용하여 DDOT SDK의 Datadog 전용 기능을 켭니다. 여기에는 Continuous Profiler, SQL 쿼리 수준의 Database Monitoring, Data Streams Monitoring, Live Debugger 및 Dynamic Instrumentation이 포함됩니다. 다음 위치 중 하나에 변수를 설정합니다.

- **모든 워크로드의 경우**: `Instrumentation` 리소스의 `env` 목록.
- **단일 워크로드의 경우**: 우선 적용되는 해당 워크로드 컨테이너의 `env`.

예를 들면 다음과 같습니다.

```yaml
    # Continuous Profiler
    - name: DD_PROFILING_ENABLED
      value: "true"
    # SQL query-level Database Monitoring: service passes the service name to the database,
    # full also passes the trace context, disabled turns propagation off
    - name: DD_DBM_PROPAGATION_MODE
      value: service
    # Data Streams Monitoring
    - name: DD_DATA_STREAMS_ENABLED
      value: "true"
```

기능, 최소 버전 및 요구 사항은 [기능 호환성][9]을 참조하세요.

## 확인 {#verify}

1. 포드에 OpenTelemetry SDK의 초기화 컨테이너와 환경 변수가 있는지 `kubectl describe pod <POD_NAME> -n my-namespace` 등을 사용하여 확인합니다.
2. SDK의 유효 구성을 확인합니다. DDOT SDK의 경우 [시작 로그][10]를 사용합니다.
3. 트래픽을 생성합니다. 그런 다음 [Trace Explorer][11]에서 서비스의 추적을, [Metrics Explorer][12]에서 메트릭을, [Log Explorer][13]에서 로그를 찾습니다.

누락된 텔레메트리 및 기타 문제에 대해서는 [애플리케이션 계측 문제 해결][14]을 참조하세요.

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[2]: /ko/opentelemetry/instrument/manually_managed_sdks/go/
[6]: https://github.com/DataDog/opentelemetry-examples/tree/main/guides/kubernetes/configuration/opentelemetry-kube-stack#readme
[8]: /ko/opentelemetry/config/log_collection/#activate-log-integration-pipelines
[9]: /ko/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[10]: /ko/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[11]: /ko/tracing/trace_explorer/
[12]: /ko/metrics/explorer/
[13]: /ko/logs/explorer/
[14]: /ko/opentelemetry/instrument/troubleshooting/
[15]: /ko/opentelemetry/instrument/manually_managed_sdks/
[16]: https://github.com/open-telemetry/opentelemetry-helm-charts/tree/main/charts/opentelemetry-kube-stack
[17]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[19]: /ko/opentelemetry/instrument/migrate/
[20]: https://helm.sh/docs/intro/install/
[21]: https://app.datadoghq.com/organization-settings/api-keys
[22]: /ko/opentelemetry/instrument/automatic_injection/manual_setup/
[23]: /ko/getting_started/site/
[25]: /ko/opentelemetry/getting_started/kubernetes/
[24]: https://app.datadoghq.com/fleet/install-agent/latest?platform=kubernetes&telemetry_source=collector
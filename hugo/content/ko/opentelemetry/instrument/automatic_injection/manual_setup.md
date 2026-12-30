---
description: OpenTelemetry Kube Stack 설치 관리자 대신 직접 설치하고 관리하는 OpenTelemetry Operator
  및 OpenTelemetry Collector를 사용하여 Kubernetes에서 자동 주입을 설정합니다.
further_reading:
- link: /opentelemetry/instrument/automatic_injection/
  tag: Documentation
  text: OpenTelemetry Operator를 사용한 자동 주입
- link: /opentelemetry/setup/ddot_collector/kubernetes/
  tag: Documentation
  text: Kubernetes에 DDOT Collector 설치
- link: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
  tag: 외부 사이트
  text: OpenTelemetry Operator 자동 계측
title: 직접 관리하는 OpenTelemetry Operator 사용
---
## Overview {#overview}

클러스터에서 이미 OpenTelemetry Operator와 OpenTelemetry Collector를 실행 중이거나 [OpenTelemetry Kube Stack 설치 관리자][1] 대신 직접 설치하는 경우 이 페이지를 사용합니다. 다음 항목을 설정합니다:

1. OpenTelemetry Operator
2. DaemonSet으로 실행되는 OpenTelemetry Collector
3. DDOT SDK의 경우, DDOT SDK 애드온 전용으로 OpenTelemetry 설정과 함께 배포하는 Datadog Agent
4. OpenTelemetry Operator가 정의하는 Kubernetes 리소스 유형인 `Instrumentation` 사용자 지정 리소스 이는 OpenTelemetry SDK 이미지와 해당 구성을 제공합니다.

이미 설치된 구성 요소에 대한 단계는 건너뜁니다. 그런 다음 [워크로드에 주석을 추가][2]합니다.

## OpenTelemetry Operator 설치 {#install-the-opentelemetry-operator}

[OpenTelemetry Operator][3] 및 cert-manager를 설치합니다. OpenTelemetry Operator의 admission 웹훅에는 cert-manager가 필요합니다. 명령어는 [OpenTelemetry Operator 설치][4]를 참조하세요.

## DaemonSet으로 OpenTelemetry Collector 배포 {#deploy-the-opentelemetry-collector-as-a-daemonset}

Datadog은 OpenTelemetry Collector를 DaemonSet으로 실행할 것을 권장합니다. 각 노드의 OpenTelemetry Collector는 해당 노드에 있는 포드의 텔레메트리를 수신합니다. `k8s_attributes` 프로세서는 포드, 워크로드, 호스트 이름과 같은 포드의 Kubernetes 및 호스트 메타데이터로 텔레메트리를 보강합니다.

{{< tabs >}}
{{% tab "DDOT Collector(권장)" %}}

OpenTelemetry Operator를 사용하여 Preview 단계인 [DDOT Collector][11]를 DaemonSet으로 배포합니다. [Kubernetes에 DDOT Collector 설치][12]를 참조하세요.

[11]: /ko/opentelemetry/setup/ddot_collector/
[12]: /ko/opentelemetry/setup/ddot_collector/kubernetes/

{{% /tab %}}
{{% tab "업스트림 OpenTelemetry Collector" %}}

OpenTelemetry Collector Contrib의 Datadog 구성 요소와 함께 업스트림 OpenTelemetry Collector를 DaemonSet으로 배포합니다. [OpenTelemetry Collector 배포][13]를 참조하세요.

[13]: /ko/opentelemetry/setup/collector_exporter/deploy/

{{% /tab %}}
{{< /tabs >}}

포드가 OpenTelemetry Collector에 도달하기 위해 사용하는 엔드포인트를 확인합니다. 이를 `Instrumentation` 리소스에서 `<OTEL_COLLECTOR_HOST>`로 사용합니다.

## DDOT SDK 애드온을 위한 Datadog Agent 배포 {#deploy-the-datadog-agent-for-the-ddot-sdk-add-ons}

이 섹션은 DDOT SDK에만 적용됩니다. Datadog은 Live Debugger, Dynamic Instrumentation, Continuous Profiler와 같은 [DDOT SDK 애드온용 Datadog Agent][6]를 권장합니다.

1. Datadog Agent 배포 [Datadog Agent 추가][5]를 참조하세요.
2. Datadog Agent의 호스트를 확인합니다. 이를 `Instrumentation` 리소스의 `<DATADOG_AGENT_HOST>`로 사용합니다.

## 계측 리소스 생성 {#create-the-instrumentation-resource}

1. OpenTelemetry SDK에 해당하는 탭을 선택합니다.
2. `<OTEL_COLLECTOR_HOST>` 및 배포 환경을 사용자 값으로 바꿉니다. DDOT SDK의 경우 Datadog Agent가 필요한 애드온의 `<DATADOG_AGENT_HOST>`도 바꿉니다.
3. 명령을 실행하여 워크로드의 네임스페이스에 `Instrumentation` 리소스를 생성합니다.

{{< tabs >}}
{{% tab "DDOT SDK" %}}

```shell
kubectl apply -n my-namespace -f - <<'EOF'
apiVersion: opentelemetry.io/v1alpha1
kind: Instrumentation
metadata:
  name: ddot-instrumentation
spec:
  # Core configuration: OTLP export to the OpenTelemetry Collector, propagation, sampling, and environment
  exporter:
    endpoint: http://<OTEL_COLLECTOR_HOST>:4318
  propagators: [tracecontext, baggage]
  sampler:
    type: parentbased_always_on
  resource:
    resourceAttributes:
      deployment.environment.name: production
  env:
    - name: OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE
      value: delta
    # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
    - name: OTEL_TRACES_EXPORTER
      value: otlp
    - name: DD_TRACE_OTEL_ENABLED
      value: "true"
    - name: DD_TRACE_OTEL_SEMANTICS_ENABLED
      value: "true"
    - name: DD_METRICS_OTEL_ENABLED
      value: "true"
    # OTLP logs export: on for Java, and for Go through inject-sdk. The dotnet, nodejs, and python sections turn it off
    - name: DD_LOGS_OTEL_ENABLED
      value: "true"
    # Let the OpenTelemetry Collector compute the RED metrics
    - name: OTEL_TRACES_SPAN_METRICS_ENABLED
      value: "false"
    # Recommended: add the trace and span IDs to application logs, for trace-log correlation
    - name: DD_LOGS_INJECTION
      value: "true"
    # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
    - name: DD_AGENT_HOST
      value: <DATADOG_AGENT_HOST>
  # DDOT SDK images. The env of a language section takes precedence over the env list above
  java:
    image: datadog/dd-otel-autoinstrumentation-java:1.69.1-preview
  dotnet:
    image: datadog/dd-otel-autoinstrumentation-dotnet:3.59.0-preview
    env:
      # Load the DDOT SDK for .NET instead of the upstream OpenTelemetry SDK
      - name: CORECLR_PROFILER
        value: "{846F5F1C-F9AE-4B07-969E-05C26BC060D8}"
      - name: CORECLR_PROFILER_PATH
        value: /otel-auto-instrumentation-dotnet/linux/Datadog.Trace.ClrProfiler.Native.so
      - name: DD_DOTNET_TRACER_HOME
        value: /otel-auto-instrumentation-dotnet
      # Logs are collected from the standard output: OTLP export of the ILogger logs would duplicate them
      - name: DD_LOGS_OTEL_ENABLED
        value: "false"
  nodejs:
    image: datadog/dd-otel-autoinstrumentation-js:6.27-preview
    env:
      # Logs are collected from the standard output: OTLP logs export would turn off the log injection
      - name: DD_LOGS_OTEL_ENABLED
        value: "false"
  python:
    image: datadog/dd-otel-autoinstrumentation-python:4.17.2-preview
    env:
      # Logs are collected from the standard output: OTLP export of the logging module's logs would duplicate them
      - name: DD_LOGS_OTEL_ENABLED
        value: "false"
EOF
```

DDOT SDK를 활성화하는 네 가지 변수를 유지합니다.

`DD_LOGS_OTEL_ENABLED`의 값은 언어에 따라 다릅니다. 각 [언어 페이지][10]에서 그 이유를 확인할 수 있습니다.

- **`true`**: 공유 `env` 목록에서 Java 워크로드와 `inject-sdk` 주석이 달린 Go 워크로드의 경우.
- **`false`**: `dotnet`, `nodejs` 및 `python` 섹션에서 `env`가 우선합니다.

.NET, Node.js 및 Python의 로그는 표준 출력에서 수집됩니다. 여기에는 `DD_LOGS_INJECTION=true`에서 추가한 트레이스 ID와 스팬 ID가 포함됩니다.

Alpine과 같은 musl 기반 이미지를 사용하는 .NET 애플리케이션의 경우, 대신 `CORECLR_PROFILER_PATH`이 `linux-musl` 디렉터리를 가리키도록 지정합니다.

Datadog Agent는 Datadog 전용 기능만 제공합니다. 트레이스, 메트릭, 로그는 Datadog Agent 유무와 관계없이 OpenTelemetry Collector로 전송됩니다. [애드온을 위한 Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons)를 참조하세요.

[10]: /ko/opentelemetry/instrument/manually_managed_sdks/

{{% /tab %}}
{{% tab "업스트림 OpenTelemetry SDK" %}}

```shell
kubectl apply -n my-namespace -f - <<'EOF'
apiVersion: opentelemetry.io/v1alpha1
kind: Instrumentation
metadata:
  name: upstream-otel-instrumentation
spec:
  # Core configuration: OTLP export to the OpenTelemetry Collector, propagation, sampling, and environment
  exporter:
    endpoint: http://<OTEL_COLLECTOR_HOST>:4318
  propagators: [tracecontext, baggage]
  sampler:
    type: parentbased_always_on
  resource:
    resourceAttributes:
      deployment.environment.name: production
  env:
    - name: OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE
      value: delta
EOF
```

OpenTelemetry Operator는 기본적으로 릴리스의 업스트림 OpenTelemetry SDK 이미지를 사용합니다. 이를 고정하려면 `java`, `dotnet`, `nodejs` 및 `python` 섹션에서 `image`을 설정합니다.

{{% /tab %}}
{{< /tabs >}}

두 가지 사이를 전환하려면 이미지와 DDOT SDK 변수를 변경하십시오. 핵심 구성은 동일하게 유지됩니다.

## 다음 단계 {#next-steps}

1. [워크로드에 주석 달기][2] 주석에서 `Instrumentation` 리소스의 네임스페이스와 이름을 사용합니다(예: `my-namespace/ddot-instrumentation` 또는 `my-namespace/upstream-otel-instrumentation`). 워크로드의 네임스페이스에 `Instrumentation` 리소스가 하나뿐인 경우 `"true"`을 사용할 수도 있습니다.
2. [설정 검증][7]

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/opentelemetry/instrument/automatic_injection/#install-with-the-opentelemetry-kube-stack-installer
[2]: /ko/opentelemetry/instrument/automatic_injection/#annotate-your-workloads
[3]: https://opentelemetry.io/docs/platforms/kubernetes/operator/
[4]: /ko/opentelemetry/setup/ddot_collector/kubernetes/#install-the-opentelemetry-operator
[5]: /ko/opentelemetry/setup/ddot_collector/kubernetes/#install-the-core-datadog-agent-alongside-ddot
[6]: /ko/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons
[7]: /ko/opentelemetry/instrument/automatic_injection/#verify
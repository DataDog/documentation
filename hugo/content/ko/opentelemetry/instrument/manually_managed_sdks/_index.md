---
description: 애플리케이션 빌드나 배포에 DDOT SDK 또는 업스트림 OpenTelemetry SDK를 추가하고 환경 변수로 구성합니다.
further_reading:
- link: /opentelemetry/instrument/
  tag: Documentation
  text: 애플리케이션 계측
- link: /opentelemetry/instrument/configuration/
  tag: Documentation
  text: OpenTelemetry 환경 변수 지원
title: 수동으로 관리되는 SDK
---
## Overview {#overview}

수동으로 관리되는 OpenTelemetry SDK를 사용하면 애플리케이션 빌드, 이미지 또는 시작 명령에 OpenTelemetry SDK를 추가합니다. 환경 변수로 구성합니다. 이 접근 방식은 Kubernetes, 기타 컨테이너, 호스트 및 서버리스 환경에서 작동합니다. Kubernetes에서는 대신 OpenTelemetry Operator가 SDK를 주입하도록 할 수 있습니다. [애플리케이션 계측][1]을 참조하세요.

각 언어 페이지에는 DDOT SDK와 업스트림 OpenTelemetry SDK가 나란히 표시됩니다. 단계는 동일합니다. 핵심 구성(서비스 ID 및 OpenTelemetry Collector로의 OTLP 내보내기)을 설정하고, SDK를 설치하고, 애플리케이션을 시작합니다. DDOT SDK의 경우, 이를 활성화하는 몇 가지 환경 변수도 설정해야 합니다. SDK와 OpenTelemetry Collector를 각각 독립적으로 선택합니다.

Datadog은 코딩 에이전트와 `dd-apm` 스킬을 사용하여 OpenTelemetry를 설정할 것을 권장합니다. 이 스킬은 빌드 및 배포 구성을 포함하여 애플리케이션을 조정합니다. [코딩 에이전트로 설정][5]을 참조하세요.

<div class="alert alert-info"> <code>dd-apm</code> 스킬은 DDOT SDK 및 DDOT Collector와 같은 DDOT 구성 요소만 설정합니다. 업스트림 OpenTelemetry SDK의 경우 언어별 페이지를 참조하세요.</div>

{{< skill-callout
    title="코딩 에이전트로 OpenTelemetry 설정"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

{{< tabs >}}
{{% tab "DDOT(권장)" %}}

{{< img src="/opentelemetry/instrument/manually_managed_sdks/otel-manually-managed-ddot-and-datadog-agent.png" alt="빌드, 이미지 또는 시작 명령을 통해 Datadog 버전의 OpenTelemetry SDK인 DDOT SDK를 애플리케이션에 추가하고, 환경 변수인 OTEL_* 변수와 DDOT SDK를 활성화하는 DD_* 변수로 구성합니다. DDOT SDK는 추적, 메트릭 및 로그를 OTLP를 통해 DDOT Collector로 전송하며, DDOT Collector는 이를 Datadog으로 전송합니다. 애드온용 Datadog Agent는 핵심 OpenTelemetry 텔레메트리를 수집하지 않으며, DDOT SDK를 위한 Remote Configuration을 프록시하고 애드온 데이터를 Datadog으로 전송합니다." style="width:100%;" >}}

DDOT SDK는 추적, 메트릭 및 로그를 OTLP를 통해 OpenTelemetry Collector로 전송합니다. Live Debugger 및 Continuous Profiler와 같은 애드온을 사용하려면 Datadog은 [애드온용 Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons)를 사용하는 것을 권장합니다.

{{% /tab %}}
{{% tab "업스트림 OpenTelemetry" %}}

{{< img src="/opentelemetry/instrument/manually_managed_sdks/otel-manually-managed-upstream.png" alt="빌드, 이미지 또는 시작 명령을 통해 OpenTelemetry 커뮤니티에서 유지 관리하는 업스트림 OpenTelemetry SDK를 애플리케이션에 추가하고, 표준 OTEL_* 환경 변수로 이를 구성합니다. 업스트림 OpenTelemetry SDK는 추적, 메트릭 및 로그를 OTLP를 통해 업스트림 OpenTelemetry Collector로 전송하며, Collector는 이를 Datadog으로 전송합니다." style="width:100%;" >}}

업스트림 OpenTelemetry SDK는 추적, 메트릭 및 로그를 OTLP를 통해 OpenTelemetry Collector로 전송합니다.

{{% /tab %}}
{{< /tabs >}}

## Prerequisites {#prerequisites}

애플리케이션이 연결할 수 있는 OTLP 수신기가 필요합니다. Datadog은 현재 미리 보기 단계인 [DDOT Collector][2]를 권장합니다. [업스트림 OpenTelemetry Collector][3]도 사용할 수 있습니다. 텔레메트리 라우팅 요구 사항을 충족한다면 기존 OTLP 수신기를 계속 사용할 수 있습니다.

## 언어 선택 {#choose-your-language}

{{< card-grid card_width="170px" image_width="150" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/go/" src="integrations_logos/go-metro.png" alt="Go" >}}
{{< /card-grid >}}

다른 언어에 대해서는 [업스트림 OpenTelemetry SDK][4]를 참조하세요.

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/opentelemetry/instrument/
[2]: /ko/opentelemetry/setup/ddot_collector/
[3]: /ko/opentelemetry/setup/collector_exporter/
[4]: /ko/opentelemetry/instrument/upstream_otel_sdks/
[5]: /ko/opentelemetry/instrument/#set-up-with-your-coding-agent-recommended
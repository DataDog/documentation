---
code_lang: dotnet
code_lang_weight: 50
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: 설명서
  text: 단일 단계 APM 계측
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core/?tab=linux
  tag: 설명서
  text: .NET Core 애플리케이션 추적
- link: /tracing/other_telemetry/connect_logs_and_traces/dotnet/
  tag: 설명서
  text: .NET 로그와 트레이스 상호 연결
title: 사이드카를 사용한 .NET Cloud Run 컨테이너 계측
type: multi-code-lang
---
<div class="alert alert-info">샘플 애플리케이션은 <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/dotnet">GitHub에서 제공됩니다</a>.</div>

## 설정 {#setup}

### 계측 {#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="csharp" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="dotnet" %}}
   {{% /tab %}}

   {{% tab "YAML 배포" %}}
   {{% gcr-install-sidecar-yaml language="csharp" %}}
   {{% /tab %}}

   {{% tab "기타" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### APM 트레이싱 설정 {#set-up-apm-tracing}

   **참고**: [Datadog CLI 또는 Terraform 탭](#instrumentation)에서 단일 단계 계측(미리 보기)을 활성화한 경우, 이 섹션을 건너뛰세요.

   Dockerfile에 Datadog .NET SDK를 설치하세요.

   {{< tabs >}}
   {{% tab "표준 Linux(glibc)" %}}
{{< code-block lang="dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
ARG TRACER_VERSION
RUN curl -L -s "https://github.com/DataDog/dd-trace-dotnet/releases/download/v${TRACER_VERSION}/datadog-dotnet-apm_${TRACER_VERSION}_amd64.deb" --output datadog-dotnet-apm.deb && \
   dpkg -i datadog-dotnet-apm.deb
{{< /code-block >}}
   {{% /tab %}}

   {{% tab "Alpine(musl)" %}}
{{< code-block lang="dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
# For alpine use datadog-dotnet-apm-2.57.0-musl.tar.gz
ARG TRACER_VERSION
ADD https://github.com/DataDog/dd-trace-dotnet/releases/download/v${TRACER_VERSION}/datadog-dotnet-apm-${TRACER_VERSION}.tar.gz /tmp/datadog-dotnet-apm.tar.gz

RUN mkdir -p /dd_tracer/dotnet/ && tar -xzvf /tmp/datadog-dotnet-apm.tar.gz -C /dd_tracer/dotnet/ && rm /tmp/datadog-dotnet-apm.tar.gz
{{< /code-block >}}
   {{% /tab %}}
   {{< /tabs >}}

   최신 트레이서 버전을 보려면 [dd-trace-dotnet 릴리스][1]를 참조하세요.

   자세한 내용은 [.NET 애플리케이션 추적][2]을 참조하세요.

### 로그 설정 {#set-up-logs}

   [계측](#instrumentation) 단계에서 공유 볼륨을 생성했습니다. `DD_SERVERLESS_LOG_PATH` 환경 변수를 설정했을 수도 있으며, 기본값은 `/shared-volume/logs/app.log`입니다.

   `DD_SERVERLESS_LOG_PATH`에 설정된 파일에 로그를 기록하도록 로깅 라이브러리를 구성합니다. .NET에서 Datadog은 JSON 형식으로 로그를 기록할 것을 권장합니다. 예를 들어 `Serilog`과 같은 타사 로깅 라이브러리를 사용할 수 있습니다.

   {{< code-block lang="csharp" disable_copy="false" >}}
using Serilog;

const string LOG_FILE = "/shared-volume/logs/app.log";

builder.Host.UseSerilog((context, config) =>
{
    // Ensure the directory exists
    Directory.CreateDirectory(Path.GetDirectoryName(LOG_FILE)!);

    config.WriteTo.Console(new Serilog.Formatting.Json.JsonFormatter(renderMessage: true))
          .WriteTo.File(new Serilog.Formatting.Json.JsonFormatter(renderMessage: true), LOG_FILE);
});

logger.LogInformation("Hello World!");
{{< /code-block >}}

   Datadog은 고급 Datadog 로그 구문 분석을 활성화하려면 메인 컨테이너에서 `DD_LOGS_INJECTION=true` 환경 변수를, 사이드카 컨테이너에서 `DD_SOURCE=csharp` 환경 변수를 설정할 것을 권장합니다.

   자세한 내용은 [.NET 로그와 트레이스의 연관 관계][3]를 참조하세요.

### 사용자 지정 메트릭 전송 {#send-custom-metrics}

   커스텀 메트릭을 전송하려면, [DogStatsD 클라이언트를 설치][4]하고 [코드 예시를 참고][5]하세요. 서버리스에서는 *분포* 메트릭 유형만 지원됩니다.

### 애플리케이션 재배포 {#redeploy-your-application}

   이전 섹션에서 애플리케이션 코드나 Dockerfile을 변경한 경우, 컨테이너 이미지를 다시 빌드하고 Cloud Run 서비스를 재배포하세요. Datadog CLI로 계측했고 배포 시 Cloud Run 서비스 구성이 교체되는 경우, 재배포 후 `datadog-ci cloud-run instrument` 명령을 다시 실행하세요.

{{% serverless-init-env-vars-sidecar language="csharp" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## 문제 해결 {#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-dotnet/releases/
[2]: /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core/?tab=linux
[3]: /ko/tracing/other_telemetry/connect_logs_and_traces/dotnet/
[4]: /ko/extend/dogstatsd/?tab=dotnet#install-the-dogstatsd-client
[5]: /ko/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=dotnet#code-examples-5
---
code_lang: php
code_lang_weight: 70
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: 설명서
  text: 단일 단계 APM 계측
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/php/
  tag: 설명서
  text: PHP 애플리케이션 추적
- link: /tracing/other_telemetry/connect_logs_and_traces/php/
  tag: 설명서
  text: PHP 로그와 트레이스 상호 연결
title: 사이드카를 사용한 PHP Cloud Run 컨테이너 계측
type: multi-code-lang
---
<div class="alert alert-info">샘플 애플리케이션은 <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/php">GitHub에서 제공됩니다</a>.</div>

## 설정 {#setup}

### 계측 {#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="php" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="php" %}}
   {{% /tab %}}

   {{% tab "YAML 배포" %}}
   {{% gcr-install-sidecar-yaml language="php" %}}
   {{% /tab %}}

   {{% tab "기타" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### APM 트레이싱 설정 {#set-up-apm-tracing}

   **참고**: [Datadog CLI 또는 Terraform 탭](#instrumentation)에서 Single Step Instrumentation (Preview)를 활성화한 경우, 이 섹션을 건너뛰세요.

   Dockerfile에 Datadog PHP SDK를 설치합니다.

   {{< code-block lang="dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
RUN curl -LO https://github.com/DataDog/dd-trace-php/releases/latest/download/datadog-setup.php \
  && php datadog-setup.php --php-bin=all
{{< /code-block >}}

   `datadog-setup.php` 스크립트를 실행할 때 `--enable-appsec` 플래그로 App and API Protection을, `--enable-profiling` 플래그로 Profiling을 활성화할 수도 있습니다.

   Alpine Linux를 사용 중인 경우, 설치 프로그램을 실행하기 전에 `libgcc`를 설치해야 합니다.

   {{< code-block lang="shell" disable_copy="false" >}}
apk add libgcc
{{< /code-block >}}

   자세한 정보는 [PHP 애플리케이션 추적][1]을 참조하세요.

### 로그 설정 {#set-up-logs}

   [계측](#instrumentation) 단계에서 공유 볼륨을 생성했습니다. `DD_SERVERLESS_LOG_PATH` 환경 변수를 설정했을 수도 있으며, 기본값은 `/shared-volume/logs/app.log`입니다.

   `DD_SERVERLESS_LOG_PATH`에 설정된 파일에 로그를 기록하도록 로깅 라이브러리를 구성합니다. 예를 들면 다음과 같습니다.

   {{< code-block lang="php" disable_copy="false" >}}
const LOG_FILE = "/shared-volume/logs/app.log";

function logInfo($message) {
    Log::build([
        'driver' => 'single',
        'path' => LOG_FILE,
    ])->info($message);
}

logInfo('Hello World!');
{{< /code-block >}}

   Datadog은 고급 Datadog 로그 구문 분석을 활성화하려면 `DD_LOGS_INJECTION=true`(메인 컨테이너) 및 `DD_SOURCE=php`(사이드카 컨테이너) 환경 변수를 설정할 것을 권장합니다.

   자세한 정보는 [PHP 로그와 트레이스 상호 연결][2]을 참조하세요.

### 사용자 지정 메트릭 전송 {#send-custom-metrics}

   사용자 지정 메트릭을 전송하려면, [DogStatsD 클라이언트를 설치][3]하고 [코드 예시를 참고][4]하세요. 서버리스에서는 *분포* 메트릭 유형만 지원됩니다.

### 애플리케이션 재배포 {#redeploy-your-application}

   이전 섹션에서 애플리케이션 코드나 Dockerfile을 변경한 경우, 컨테이너 이미지를 다시 빌드하고 Cloud Run 서비스를 재배포하세요. Datadog CLI로 계측했고 배포 시 Cloud Run 서비스 구성이 교체되는 경우, 재배포 후 `datadog-ci cloud-run instrument` 명령을 다시 실행하세요.

{{% serverless-init-env-vars-sidecar language="php" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## 문제 해결 {#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/php/
[2]: /ko/tracing/other_telemetry/connect_logs_and_traces/php/
[3]: /ko/extend/dogstatsd/?tab=php#install-the-dogstatsd-client
[4]: /ko/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=php#code-examples-5
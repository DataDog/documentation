---
code_lang: ruby
code_lang_weight: 60
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: 설명서
  text: 단일 단계 APM 계측
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/ruby/
  tag: 설명서
  text: Ruby 애플리케이션 트레이싱
- link: /tracing/other_telemetry/connect_logs_and_traces/ruby/
  tag: 설명서
  text: Ruby 로그와 트레이스 상호 연결
title: 사이드카를 사용한 Ruby Cloud Run 컨테이너 계측
type: multi-code-lang
---
<div class="alert alert-info">샘플 애플리케이션은 <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/ruby">GitHub에서 제공됩니다</a>.</div>

## 설정 {#setup}

### 계측 {#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="ruby" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="ruby" %}}
   {{% /tab %}}

   {{% tab "YAML 배포" %}}
   {{% gcr-install-sidecar-yaml language="ruby" %}}
   {{% /tab %}}

   {{% tab "기타" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### APM 트레이싱 설정 {#set-up-apm-tracing}

   **참고**: [Datadog CLI 또는 Terraform 탭](#instrumentation)에서 Single Step Instrumentation(미리 보기)을 활성화했다면 이 섹션을 건너뛰세요.

   Gemfile에 `datadog` 젬을 추가합니다.

   {{< code-block lang="gemfile" disable_copy="false" >}}
source 'https://rubygems.org'
gem 'datadog'
{{< /code-block >}}

   SDK 구성 및 자동 계측 활성화 방법에 대한 자세한 내용은 [Ruby 애플리케이션 트레이싱][1]을 참조하세요.

### 로그 설정 {#set-up-logs}

   [계측](#instrumentation) 단계에서 공유 볼륨을 생성했습니다. `DD_SERVERLESS_LOG_PATH` 환경 변수를 설정했을 수도 있으며, 기본값은 `/shared-volume/logs/app.log`입니다.

   `DD_SERVERLESS_LOG_PATH`에 설정된 파일에 로그를 기록하도록 로깅 라이브러리를 구성합니다. 로그/트레이스 상관관계 및 기타 기능에 사용할 사용자 지정 형식을 설정할 수도 있습니다. Datadog은 고급 Datadog 로그 구문 분석을 활성화하려면 사이드카 컨테이너에 `DD_SOURCE=ruby` 환경 변수를 설정할 것을 권장합니다.

   그런 다음 로깅 라이브러리를 업데이트하세요. 예를 들어, Ruby의 기본 `logger` 라이브러리를 사용할 수 있습니다.

   {{< code-block lang="ruby" disable_copy="false" >}}
LOG_FILE = "/shared-logs/logs/app.log"
FileUtils.mkdir_p(File.dirname(LOG_FILE))

logger = Logger.new(LOG_FILE)
logger.formatter = proc do |severity, datetime, progname, msg|
  "[#{datetime}] #{severity}: [#{Datadog::Tracing.log_correlation}] #{msg}\n"
end

logger.info "Hello World!"
{{< /code-block >}}

   자세한 내용은 [Ruby 로그와 트레이스 상호 연결][2]을 참조하세요.

### 커스텀 메트릭 전송 {#send-custom-metrics}

   커스텀 메트릭을 전송하려면 [DogStatsD 클라이언트를 설치][3]하고 [코드 예시를 참고][4]하세요. 서버리스에서는 *분포* 메트릭 유형만 지원됩니다.

### 애플리케이션 재배포 {#redeploy-your-application}

   이전 섹션에서 애플리케이션 코드나 Dockerfile을 변경했다면 컨테이너 이미지를 다시 빌드하고 Cloud Run 서비스를 재배포하세요. Datadog CLI로 계측했고 배포 시 Cloud Run 서비스 구성이 교체되는 경우 재배포 후 `datadog-ci cloud-run instrument` 명령을 다시 실행하세요.

{{% serverless-init-env-vars-sidecar language="ruby" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## 문제 해결 {#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/ruby/#instrument-your-application
[2]: /ko/tracing/other_telemetry/connect_logs_and_traces/ruby/
[3]: /ko/extend/dogstatsd/?tab=ruby#install-the-dogstatsd-client
[4]: /ko/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=ruby#code-examples-5
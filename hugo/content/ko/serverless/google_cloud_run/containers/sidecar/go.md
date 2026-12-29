---
code_lang: go
code_lang_weight: 30
further_reading:
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/go/
  tag: 설명서
  text: Go 애플리케이션 추적하기
- link: /tracing/other_telemetry/connect_logs_and_traces/go/
  tag: 설명서
  text: Go 로그와 트레이스 상호 연결
title: 사이드카를 사용한 Go Cloud Run 컨테이너 계측
type: multi-code-lang
---
<div class="alert alert-info">샘플 애플리케이션은 <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/go">GitHub에서 제공됩니다</a>.</div>

## 설정 {#setup}

### 계측 {#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform %}}
   {{% /tab %}}

   {{% tab "YAML 배포" %}}
   {{% gcr-install-sidecar-yaml language="go" %}}
   {{% /tab %}}

   {{% tab "기타" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### APM 트레이싱 설정 {#set-up-apm-tracing}

   1. 메인 애플리케이션에 `dd-trace-go`에서 제공하는 SDK를 추가합니다.

      {{< code-block lang="shell" disable_copy="false" >}}
go get github.com/DataDog/dd-trace-go/v2/ddtrace/tracer
{{< /code-block >}}

   2. 트레이서를 초기화하려면 애플리케이션 코드에 다음을 추가합니다.
      {{< code-block lang="go" disable_copy="false" >}}
tracer.Start()
defer tracer.Stop()
{{< /code-block >}}

   추가 패키지를 추가할 수도 있습니다.

   {{< code-block lang="shell" disable_copy="false" >}}
# Enable Profiling
go get github.com/DataDog/dd-trace-go/v2/profiler

# Patch /net/http
go get github.com/DataDog/dd-trace-go/contrib/net/http/v2
{{< /code-block >}}

   자세한 내용은 [Go 애플리케이션 트레이싱][1] 및 [트레이서 README][2]를 참조하세요.

### 로그 설정 {#set-up-logs}

   [계측](#instrumentation) 단계에서 공유 볼륨을 생성했습니다. `DD_SERVERLESS_LOG_PATH` 환경 변수를 설정했을 수도 있으며, 기본값은 `/shared-volume/logs/app.log`입니다.

   `DD_SERVERLESS_LOG_PATH`에 설정된 파일에 로그를 기록하도록 로깅 라이브러리를 구성합니다. Go에서 Datadog은 JSON 형식으로 로그를 기록할 것을 권장합니다. 예를 들어 `logrus`과 같은 타사 로깅 라이브러리를 사용할 수 있습니다.

   {{< code-block lang="go" disable_copy="false" >}}
const LOG_FILE = "/shared-volume/logs/app.log"

os.MkdirAll(filepath.Dir(LOG_FILE), 0755)
logFile, err := os.OpenFile(LOG_FILE, os.O_CREATE|os.O_WRONLY|os.O_APPEND, 0666)
defer logFile.Close()

logrus.SetOutput(logFile)
logrus.SetFormatter(&logrus.JSONFormatter{})
logrus.AddHook(&dd_logrus.DDContextLogHook{})

logrus.WithContext(ctx).Info("Hello World!")
{{< /code-block >}}

   Datadog은 고급 Datadog 로그 구문 분석을 활성화하려면 사이드카 컨테이너에 `DD_SOURCE=go` 환경 변수를 설정할 것을 권장합니다.

   자세한 내용은 [Go 로그와 트레이스 상호 연결][3]을 참조하세요.

### 사용자 지정 메트릭 전송 {#send-custom-metrics}

   커스텀 메트릭을 전송하려면, [DogStatsD 클라이언트를 설치][4]하고 [코드 예시를 참고][5]하세요. 서버리스에서는 *분포* 메트릭 유형만 지원됩니다.

### 애플리케이션 재배포 {#redeploy-your-application}

   이전 섹션에서 애플리케이션 코드나 Dockerfile을 변경했다면 컨테이너 이미지를 다시 빌드하고 Cloud Run 서비스를 재배포하세요. Datadog CLI로 계측했고 배포 시 Cloud Run 서비스 구성이 교체되는 경우, 재배포 후 `datadog-ci cloud-run instrument` 명령을 다시 실행하세요.

{{% serverless-init-env-vars-sidecar language="go" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## 문제 해결 {#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/go/
[2]: https://github.com/DataDog/dd-trace-go?tab=readme-ov-file#installing
[3]: /ko/tracing/other_telemetry/connect_logs_and_traces/go/
[4]: /ko/extend/dogstatsd/?tab=go#install-the-dogstatsd-client
[5]: /ko/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=go#code-examples-5
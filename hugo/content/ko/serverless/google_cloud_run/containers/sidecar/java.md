---
code_lang: java
code_lang_weight: 40
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: 설명서
  text: 단일 단계 APM 계측
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/java/
  tag: 설명서
  text: Java 애플리케이션 추적
- link: /tracing/other_telemetry/connect_logs_and_traces/java/
  tag: 설명서
  text: Java 로그와 트레이스 상호 연결
title: 사이드카를 사용한 Java Cloud Run 컨테이너 계측
type: multi-code-lang
---
<div class="alert alert-info">샘플 애플리케이션은 <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/java">GitHub에서 제공됩니다</a>.</div>

## 설정 {#setup}

### 계측 {#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="java" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="java" %}}
   {{% /tab %}}

   {{% tab "YAML 배포" %}}
   {{% gcr-install-sidecar-yaml language="java" %}}
   {{% /tab %}}

   {{% tab "기타" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### APM 추적 설정 {#set-up-apm-tracing}

   **참고**: [Datadog CLI 또는 Terraform 탭](#instrumentation)에서 Single Step Instrumentation (Preview)을 사용 설정한 경우 이 섹션을 건너뜁니다.

   1. Dockerfile에 Datadog Java SDK를 추가합니다.

      {{< code-block lang="dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
ADD 'https://dtdg.co/latest-java-tracer' agent.jar
ENV JAVA_TOOL_OPTIONS="-javaagent:agent.jar"
{{< /code-block >}}

   2. SDK 아티팩트를 추가합니다.
      {{< tabs >}}
      {{% tab "Maven" %}}
{{< code-block lang="xml" disable_copy="false" >}}
<dependency>
  <groupId>com.datadoghq</groupId>
  <artifactId>dd-trace-api</artifactId>
  <version>DD_TRACE_JAVA_VERSION_HERE</version>
</dependency>
{{< /code-block >}}
      {{% /tab %}}

      {{% tab "Gradle" %}}
{{< code-block lang="groovy" disable_copy="false" >}}
implementation 'com.datadoghq:dd-trace-api:DD_TRACE_JAVA_VERSION_HERE'
{{< /code-block >}}
      {{% /tab %}}
      {{< /tabs >}}

      See [dd-trace-java releases][1] for the latest tracer version.

   3. 추적하려는 모든 메서드에 `@Trace` 주석을 추가합니다.

   자세한 정보는 [Java 애플리케이션 추적][2]을 참조하세요.

### 로그 설정 {#set-up-logs}

   [계측](#instrumentation) 단계에서 공유 볼륨을 생성했습니다. `DD_SERVERLESS_LOG_PATH` 환경 변수를 설정했을 수도 있으며, 기본값은 `/shared-volume/logs/app.log`입니다.

   `DD_SERVERLESS_LOG_PATH`에 설정된 파일에 로그를 기록하도록 로깅 라이브러리를 구성합니다. Java에서 Datadog은 JSON 형식으로 로그를 기록할 것을 권장합니다. 예를 들어 `Log4j 2`과 같은 타사 로깅 라이브러리를 사용할 수 있습니다.

   {{< code-block lang="java" disable_copy="false" >}}
private static final Logger logger = LogManager.getLogger(App.class);
logger.info("Hello World!");
{{< /code-block >}}

   {{< code-block lang="xml" filename="resources/log4j2.xml" disable_copy="false" >}}
<Configuration>
  <Appenders>
    <Console name="Console"><JsonLayout compact="true" eventEol="true" properties="true"/></Console>
    <File name="FileAppender" fileName="/shared-volume/logs/app.log">
      <JsonLayout compact="true" eventEol="true" properties="true"/>
    </File>
  </Appenders>
  <Loggers><Root level="info"><AppenderRef ref="FileAppender"/></Root></Loggers>
</Configuration>
{{< /code-block >}}

   Datadog은 고급 Datadog 로그 구문 분석을 활성화하려면 `DD_LOGS_INJECTION=true`(메인 컨테이너) 및 `DD_SOURCE=java`(사이드카 컨테이너) 환경 변수를 설정할 것을 권장합니다.

   자세한 정보는 [Java 로그와 트레이스 상호 연결][3]을 참조하세요.

### 사용자 지정 메트릭 전송 {#send-custom-metrics}

   커스텀 메트릭을 전송하려면, [DogStatsD 클라이언트를 설치][4]하고 [코드 예시를 참고][5]하세요. 서버리스에서는 *분포* 메트릭 유형만 지원됩니다.

### 애플리케이션 재배포 {#redeploy-your-application}

   이전 섹션에서 애플리케이션 코드나 Dockerfile을 변경한 경우 컨테이너 이미지를 다시 빌드하고 Cloud Run 서비스를 재배포합니다. Datadog CLI로 계측했고 배포 시 Cloud Run 서비스 구성이 교체되는 경우, 재배포 후 `datadog-ci cloud-run instrument` 명령을 다시 실행합니다.

{{% serverless-init-env-vars-sidecar language="java" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## 문제 해결 {#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-java/releases
[2]: /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/java/
[3]: /ko/tracing/other_telemetry/connect_logs_and_traces/java/
[4]: /ko/extend/dogstatsd/?tab=java#install-the-dogstatsd-client
[5]: /ko/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=java#code-examples-5
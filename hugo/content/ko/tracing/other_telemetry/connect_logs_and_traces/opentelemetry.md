---
aliases:
- /ko/tracing/connect_logs_and_traces/opentelemetry
code_lang: opentelemetry
code_lang_weight: 80
description: 애플리케이션 로그와 OpenTelemetry 트레이스를 연결하여 Datadog에서 상관관계를 분석하세요.
further_reading:
- link: /opentelemetry/setup/
  tag: 설명서
  text: OpenTelemetry 데이터를 Datadog으로 전송하기
- link: https://opentelemetry.io/docs/collector/
  tag: 외부 사이트
  text: 컬렉터 설명서
- link: https://www.datadoghq.com/blog/opentelemetry-instrumentation/
  tag: 블로그
  text: Datadog과 OpenTelemetry의 파트너십
- link: /logs/guide/ease-troubleshooting-with-cross-product-correlation/
  tag: 가이드
  text: 제품 간 상관관계를 활용하여 문제 해결을 간소화합니다.
title: OpenTelemetry 트레이스와 로그 상관관계 분석
type: multi-code-lang
---
## 개요 {#overview}

트레이스와 로그의 상관관계를 분석하면 트레이스의 특정 스팬에서 해당 작업 중에 생성된 로그로 직접 이동하여 문제를 조사할 수 있습니다. 이를 통해 오류나 성능 문제를 이해하는 데 필요한 정확한 컨텍스트를 제공하여 디버깅을 더 빠르고 직관적으로 수행할 수 있습니다.

## 요구 사항 {#requirements}

시작하기 전에 [unified service tagging][1]이 구성되었는지 확인하세요. 이는 Datadog의 모든 데이터 상관관계 분석에 필요합니다.

## 설정 {#setup}

Datadog에서 OpenTelemetry 트레이스와 로그의 상관관계를 분석하려면 다음을 수행해야 합니다.

- **트레이스 컨텍스트 주입**: 애플리케이션의 로거는 활성 트레이스의 `trace_id` 및 `span_id`를 로그에 추가하도록 구성되어야 합니다. 권장되는 방법은 OpenTelemetry를 지원하는 로깅 라이브러리나 어펜더를 사용하는 것입니다. 이 도구들은 활성 트레이스 컨텍스트를 자동으로 캡처하고 `trace_id` 및 `span_id`를 로그 레코드의 최상위 필드로 포함하며, 이는 상관관계 분석을 위한 표준 방법입니다.

- **Datadog으로 로그 전송**: 트레이스 컨텍스트가 포함된 로그를 수집하여 Datadog으로 전송해야 합니다.

### 1. 로그에 트레이스 컨텍스트 주입 {#1-inject-trace-context-into-your-logs}

다음 예제에서는 로깅 브리지 또는 자동 계측을 사용합니다. 이 도구들은 일반적인 로깅 라이브러리(예: `zap`, `Logback`, `Winston`)의 로그를 가로채어 OpenTelemetry 로그 데이터 모델로 변환한 다음 OpenTelemetry SDK로 전달합니다. 이 프로세스는 활성 트레이스 컨텍스트를 사용하여 로그를 자동으로 보강합니다.

완전하게 작동하는 애플리케이션 예제는 [Datadog OpenTelemetry 예제 저장소][2]를 참조하세요.

{{< tabs >}}
{{% tab "Go" %}}

먼저 초기화된 OpenTelemetry `LoggerProvider`가 있는지 확인하세요. 그런 다음 이를 사용하여 `zap` 로거 인스턴스를 생성하세요.

```go
import "go.opentelemetry.io/contrib/bridges/otelzap"

// Replace your standard zap logger with the otelzap-backed one
logger := zap.New(otelzap.NewCore(
    "my-service-name",
    otelzap.WithLoggerProvider(loggerProvider),
))

// Now, logs written with this logger are automatically correlated
logger.Info("Processing user request")
```

전체 애플리케이션에서 `LoggerProvider`의 구성 방법을 확인하려면 [예제 저장소의 전체 Go 예제][100]를 참조하세요.

[100]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/golang/calendar/main.go

{{% /tab %}}

{{% tab "Java" %}}

Java에서 트레이스 컨텍스트를 주입하려면 OpenTelemetry Logback Appender를 사용할 수 있습니다. `io.opentelemetry.instrumentation:opentelemetry-logback-appender-1.0` 종속성을 프로젝트에 추가하고 `logback.xml`에서 구성하세요.

```xml
<configuration>
  <appender name="OpenTelemetry"
      class="io.opentelemetry.instrumentation.logback.appender.v1_0.OpenTelemetryAppender">
    <immediateFlush>true</immediateFlush>
  </appender>

  <root level="INFO">
    <appender-ref ref="OpenTelemetry"/>
  </root>
</configuration>
```

완전하고 작동하는 구성 예제는 [예제 저장소의 전체 Java 예제][200]를 참조하세요.

[200]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/java/calendar/src/main/resources/logback.xml

{{% /tab %}}

{{% tab "Node.js" %}}

Node.js의 경우 `@opentelemetry/instrumentation-winston` 패키지를 [Winston][300]과 함께 사용하여 로그에 트레이스 컨텍스트를 자동으로 주입하세요. 필수 패키지를 설치하세요.

```shell
npm install winston @opentelemetry/instrumentation-winston
```

그런 다음 OpenTelemetry SDK 설정의 일부로 Winston 계측을 등록하세요.

```javascript
const { WinstonInstrumentation } = require('@opentelemetry/instrumentation-winston');
const { NodeSDK } = require('@opentelemetry/sdk-node');

const sdk = new NodeSDK({
  instrumentations: [
    new WinstonInstrumentation(),
    // ... other instrumentations
  ],
});
sdk.start();
```

계측이 등록되면 활성 트레이스 내에서 로그가 생성될 때 모든 Winston 로거에 `trace_id`, `span_id`, `trace_flags` 필드가 자동으로 포함됩니다:

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [new winston.transports.Console()],
});

// Logs emitted within a traced context automatically include trace_id and span_id
logger.info('Processing user request');
```

동일한 접근 방식이 `@opentelemetry/instrumentation-pino` 패키지를 사용하는 [Pino][301]에서도 작동합니다.

[300]: https://github.com/winstonjs/winston
[301]: https://github.com/pinojs/pino

{{% /tab %}}
{{< /tabs >}}

### 2. 로그 파이프라인 선택 {#2-choose-your-log-pipeline}

로그에 트레이스 컨텍스트 계측을 적용한 후에는 로그를 Datadog으로 전송해야 합니다. 가장 간단한 방법은 OTLP를 사용하여 애플리케이션에서 OpenTelemetry Collector로 직접 보내는 것입니다. 하지만 파일에서 로그를 스크랩하거나 Datadog Agent를 사용하여 로그를 수집할 수도 있습니다.

#### OTLP를 사용하여 로그 전송 {#send-logs-using-otlp}

이것이 가장 간단하고 직접적인 방법입니다. 애플리케이션이 OTLP 엔드포인트로 로그를 직접 보내므로 로컬 파일에 쓰고 구문 분석하는 복잡함을 피할 수 있습니다.

OpenTelemetry Collector와 Datadog Agent 모두 OTLP 로그를 수신할 수 있습니다.

1. **OTLP를 사용하여 로그를 내보내도록 애플리케이션 구성**: OpenTelemetry SDK 설정에서 `LogRecordProcessor`에 `OTLPLogExporter` 사용을 지정하세요. 다음 예제는 Python에서 이 작업을 수행하는 방법을 보여줍니다:
   ```python
   # In your OTel SDK setup for Python
   import logging
   from opentelemetry.sdk._logs import LoggerProvider, LoggingHandler
   from opentelemetry.sdk._logs.export import BatchLogRecordProcessor
   from opentelemetry.exporter.otlp.proto.grpc._log_exporter import OTLPLogExporter
   
   # Configure the OTLP Log Exporter to send to your Collector
   # Note: The endpoint should point to your OpenTelemetry Collector.
   # The default port is 4317 for gRPC and 4318 for HTTP.
   exporter = OTLPLogExporter(endpoint="localhost:4317", insecure=True)
   
   log_provider = LoggerProvider()
   log_provider.add_log_record_processor(BatchLogRecordProcessor(exporter))
   
   # Attach to the root logger
   handler = LoggingHandler(logger_provider=log_provider)
   logging.getLogger().addHandler(handler)
   ```
2. **OTLP 로그를 수신하고 내보내도록 Collector 구성**: Collector의 `config.yaml`에서 `otlp` 수신기를 활성화하고 `logs` 파이프라인에 추가하세요. [OpenTelemetry Collector 설정][7]의 OTLP HTTP 내보내기 구성을 사용하세요.
   ```yaml
   receivers:
     otlp:
       protocols:
         grpc:
         http:

   processors:
     resource_detection:
       detectors: [env, system]

   exporters:
     otlp_http:
       endpoint: https://otlp.${env:DD_SITE}
       headers:
         dd-api-key: ${env:DD_API_KEY}

   service:
     pipelines:
       logs:
         receivers: [otlp]
         processors: [resource_detection]
         exporters: [otlp_http]
   ```
   
#### 파일에서 로그 스크랩 {#scrape-logs-from-files}

이 접근 방식은 규정 준수나 기타 도구 사용을 위해 로컬 로그 파일을 유지해야 하는 요구 사항이 있는 경우 유용합니다.

Datadog이 로그와 트레이스의 상관관계를 분석하려면 로그 파일에 올바른 형식의 특정 필드가 포함되어야 합니다.
- `trace_id`: 트레이스의 ID입니다. 32자 소문자 16진수 문자열이어야 합니다.
- `span_id`: 스팬의 ID입니다. 16자 소문자 16진수 문자열이어야 합니다.

OpenTelemetry SDK는 일반적으로 이를 원시 형식(정수나 바이트 배열 등)으로 제공하며, 16진수 문자열로 형식화할 때 어떤 <code>0x</code> 접두사도 붙이면 안 됩니다.

##### JSON 로그 {#json-logs}

1. **애플리케이션이 JSON 로그를 출력하도록 구성**: 표준 로깅 라이브러리를 사용하여 로그를 JSON 형식으로 파일이나 `stdout`에 기록하세요. 다음 Python 예제는 표준 `logging` 라이브러리를 사용합니다.
2. **트레이스 컨텍스트 수동 주입**: 애플리케이션 코드에서 현재 스팬 컨텍스트를 가져와 `trace_id` 및 `span_id`을 로그 레코드에 추가하세요. 다음 Python 예제는 이를 자동으로 수행하기 위해 사용자 지정 `logging.Filter`을 만드는 방법을 보여줍니다.

   ```python
   import logging
   import sys
   from opentelemetry import trace
   from pythonjsonlogger import jsonlogger

   # 1. Create a filter to inject trace context
   class TraceContextFilter(logging.Filter):
       def filter(self, record):
           span = trace.get_current_span()
           if span.is_recording():
               span_context = span.get_span_context()
               record.trace_id = f'{span_context.trace_id:032x}'
               record.span_id = f'{span_context.span_id:016x}'
           return True

   # 2. Configure a JSON logger
   logger = logging.getLogger("my-json-logger")
   logger.setLevel(logging.DEBUG)

   # 3. Add the filter to the logger
   logger.addFilter(TraceContextFilter())

   handler = logging.StreamHandler(sys.stdout)
   formatter = jsonlogger.JsonFormatter(
       '%(asctime)s %(name)s %(levelname)s %(message)s %(trace_id)s %(span_id)s'
   )
   handler.setFormatter(formatter)
   logger.addHandler(handler)

   # Logs will now contain the trace_id and span_id
   logger.info("Processing user request with trace context.")
   ```

3. **Collector가 로그 파일을 스크랩하도록 구성**: Collector의 `config.yaml`에서 `filelog` 수신기를 활성화하세요. 로그 파일을 찾아서 JSON으로 구문 분석하도록 구성하세요.
   ```yaml
   receivers:
     filelog:
       include: [ /var/log/my-app/*.log ] # Path to your log files
       operators:
         - type: json_parser
           # The timestamp and severity fields should match your JSON output
           timestamp:
             parse_from: attributes.asctime
             layout: '%Y-%m-%d %H:%M:%S,%f'
           severity:
             parse_from: attributes.levelname
   # ... your logs pipeline ...
   ```

##### JSON이 아닌 로그 {#non-json-logs}

애플리케이션이 JSON 대신 일반 텍스트나 키-값 형식으로 로그를 출력하는 경우에도 트레이스와 연관시킬 수 있습니다. 트레이스 컨텍스트를 로그 문자열에 수동으로 주입하고 `regex_parser`을 사용해 이를 추출하도록 Collector를 구성해야 합니다.

다음 Node.js 예제는 사용자 지정 포맷터와 함께 Winston을 사용하여 일반 텍스트 로그 라인에 `trace_id` 및 `span_id`를 주입합니다.

```javascript
const { trace, context } = require('@opentelemetry/api');
const winston = require('winston');

// Custom format that injects trace context into plain text logs
const traceFormat = winston.format((info) => {
  const span = trace.getSpan(context.active());
  if (span) {
    const spanContext = span.spanContext();
    info.trace_id = spanContext.traceId;
    info.span_id = spanContext.spanId;
  }
  return info;
});

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    traceFormat(),
    winston.format.timestamp(),
    winston.format.printf(({ timestamp, level, message, trace_id, span_id }) => {
      return `${timestamp} ${level} trace_id=${trace_id || '0'} span_id=${span_id || '0'} ${message}`;
    })
  ),
  transports: [
    new winston.transports.File({ filename: '/var/log/my-app/app.log' })
  ],
});

// Output: 2025-01-15T12:00:00.000Z info trace_id=4bf92f3577b34da6a3ce929d0e0e4736 span_id=00f067aa0ba902b7 Processing request
logger.info('Processing request');
```

그런 다음 일반 텍스트 로그 라인에서 트레이스 컨텍스트를 추출하도록 Collector의 `filelog` 수신기에 `regex_parser`을 구성하세요.

```yaml
receivers:
  filelog:
    include: [ /var/log/my-app/*.log ]
    operators:
      - type: regex_parser
        regex: '^(?P<timestamp>\S+) (?P<severity>\S+) trace_id=(?P<trace_id>[a-f0-9]+) span_id=(?P<span_id>[a-f0-9]+) (?P<body>.*)$'
        timestamp:
          parse_from: attributes.timestamp
          layout: '%Y-%m-%dT%H:%M:%S.%fZ'
        severity:
          parse_from: attributes.severity
        trace:
          trace_id:
            parse_from: attributes.trace_id
          span_id:
            parse_from: attributes.span_id
# ... your logs pipeline ...
```

이 접근 방식은 모든 로깅 라이브러리나 언어에서 작동합니다. 주요 요구 사항은 다음과 같습니다.
- 로그 출력에 `trace_id` 및 `span_id`을 구문 분석 가능한 필드로 포함하세요.
- Collector의 `regex_parser`를 로그 형식에 맞게 구성하여 트레이스 컨텍스트 필드를 추출하세요.

#### Datadog Agent를 사용하여 로그 수집 {#collect-logs-using-the-datadog-agent}

Datadog Agent를 사용하여 직접 로그를 수집하는 경우(OpenTelemetry Collector를 통해 전송하지 않는 경우), 로그에 트레이스 ID가 포함되어 있는지 확인해야 합니다.

- **트레이스 ID 형식**: Datadog은 Datadog SDK에서 사용하는 `dd.trace_id` 및 `dd.span_id` 규칙뿐만 아니라 OpenTelemetry 표준인 `trace_id` 및 `span_id`도 자동으로 감지합니다. 표준에 대한 자세한 내용은 [OpenTelemetry 호환성 문서][6]를 참조하세요.

<div class="alert alert-info">로깅 계측에서 트레이스/스팬 ID에 다른 속성 이름을 사용하는 경우, 해당 속성이 <a href="/logs/log_configuration/pipelines/?tab=traceid#preprocessing">Preprocessing for JSON logs</a> 구성에 추가되어 유효한 트레이스 ID로 인식되도록 해야 합니다.</div>

- **속성 매핑**: Datadog Agent는 OTel 리소스 속성(예: `service.name`)을 Datadog의 표준 태그로 자동으로 변환하지 않습니다. unified service tagging을 유지하려면 로그 처리 파이프라인에서 이러한 속성을 수동으로 다시 매핑해야 할 수 있습니다.

## Datadog에서 상관관계가 있는 데이터 보기 {#view-correlated-data-in-datadog}

애플리케이션이 트레이스를 전송한 후에는 Datadog에서 로그와 트레이스 사이를 이동할 수 있습니다.

### 트레이스에서 로그로 {#from-a-trace-to-logs}

1. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][3]로 이동하세요.
2. 계측된 서비스에서 트레이스를 찾아 클릭하세요.
3. 플레임 그래프에서 임의의 스팬을 선택하여 세부 정보를 확인하세요.
4. {{< ui >}}Logs{{< /ui >}} 탭을 클릭하세요.

여기에서 해당 특정 스팬이 실행되는 동안 생성된 모든 로그를 볼 수 있습니다.

### 로그에서 트레이스로 {#from-a-log-to-a-trace}

1. [{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][4]로 이동하세요.
2. 계측된 서비스의 로그 항목을 찾아 클릭하세요.
3. {{< ui >}}Trace{{< /ui >}} 탭을 클릭하세요.

여기에서 로그를 생성한 스팬과 함께 연결된 트레이스의 플레임 그래프를 볼 수 있습니다. 

{{< ui >}}View Trace in APM{{< /ui >}}을 클릭하여 해당 로그 이벤트와 연결된 전체 APM 트레이스로 직접 피벗하고 전체 요청의 컨텍스트를 확인하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/opentelemetry/correlate/#prerequisite-unified-service-tagging
[2]: https://github.com/DataDog/opentelemetry-examples
[3]: https://app.datadoghq.com/apm/traces
[4]: https://app.datadoghq.com/logs
[5]: /ko/logs/log_configuration/processors
[6]: https://opentelemetry.io/docs/specs/otel/compatibility/logging_trace_context/
[7]: /ko/opentelemetry/setup/collector_exporter/
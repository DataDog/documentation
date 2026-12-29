---
aliases:
- /ko/opentelemetry/runtime_metrics/
- /ko/opentelemetry/integrations/runtime_metrics/go/
- /ko/opentelemetry/integrations/runtime_metrics/dotnet/
- /ko/opentelemetry/integrations/runtime_metrics/java/
further_reading:
- link: /tracing/metrics/runtime_metrics/
  tag: 설명서
  text: APM 런타임 메트릭
- link: /opentelemetry/mapping/metrics_mapping/
  tag: 설명서
  text: OpenTelemetry 메트릭 매핑
title: OpenTelemetry 런타임 메트릭
---
## 개요 {#overview}

런타임 메트릭은 메모리 사용량, 가비지 컬렉션, 병렬 처리를 포함하여 애플리케이션 성능에 대한 통찰력을 제공합니다. Datadog SDK는 지원되는 각 언어에 대해 [런타임 메트릭 수집][5]을 제공하며, OpenTelemetry(OTel)도 OpenTelemetry SDK를 통해 Datadog으로 전송할 수 있는 호환 가능한 런타임 메트릭을 수집합니다.

## 호환성 {#compatibility}

Datadog은 다음 언어에 대해 OpenTelemetry 런타임 메트릭을 지원합니다:
- Java
- .NET
- Go
- Node.js
- Python

호스트 및 컨테이너 메트릭 매핑에 대한 자세한 내용은 [OpenTelemetry 메트릭 매핑][1]을 참조하세요.

## 설정 지침 {#setup-instructions}

### 1. 전제 조건 {#1-prerequisites}

- [OpenTelemetry 메트릭을 Datadog으로 전송하도록 구성][2]했습니다.
- [Datadog의 해당 언어 통합][3]을 설치했습니다.

### 2. 애플리케이션 구성 {#2-configure-your-application}

언어를 선택하여 OpenTelemetry SDK가 런타임 메트릭을 전송하도록 구성하는 지침을 확인하세요.

**참고**: 런타임 메트릭은 `MeterProvider` 및 메트릭 내보내기 도구가 구성된 경우에만 내보내집니다. `OTEL_METRICS_EXPORTER` 환경 변수를 설정하거나 SDK 초기화 시 프로그래밍 방식으로 `metricReader`을 구성하세요. Go, Node.js 및 Python의 경우 MeterProvider를 수동으로 구성해야 하며, Java 및 .NET은 자동 계측 에이전트를 통해 이를 자동으로 구성합니다.

{{< tabs >}}
{{% tab "Java" %}}

#### 자동 계측 {#automatic-instrumentation}

Java 애플리케이션에 [OpenTelemetry 자동 계측][3]을 사용하는 경우 런타임 메트릭이 기본적으로 활성화됩니다.

#### 수동 계측 {#manual-instrumentation}

[OpenTelemetry 수동 계측][4]을 사용하는 경우 Java 버전에 대한 가이드를 따르세요.
- [Java 8][5]
- [Java 17][6]

#### 실험적 텔레메트리 {#experimental-telemetry}

실험적 OpenTelemetry 런타임 텔레메트리를 활성화하면 Java용 Datadog과 OpenTelemetry 간의 추가 메트릭 매핑이 제공될 수 있습니다. 활성화하려면 다음 환경 변수를 설정하세요.

```
OTEL_INSTRUMENTATION_RUNTIME_TELEMETRY_EMIT_EXPERIMENTAL_TELEMETRY=true
```

#### 추가 JMX 메트릭 {#additional-jmx-metrics}

기본 런타임 계측 외에 추가 JVM 메트릭을 수집하려면 [OpenTelemetry JMX Metric Scraper][9]를 설치하세요. 스크레이퍼는 JMX를 통해 MBean을 스크랩하고 이를 OpenTelemetry 메트릭으로 내보내며, Datadog은 이를 런타임 메트릭에 매핑합니다([수집된 데이터](#data-collected)의 [JVM Contrib 표](#jvm-contrib) 참조).

이러한 추가 메트릭을 수집하려면 `otel.jmx.target.source=legacy`로 스크레이퍼를 구성하세요. 스크레이퍼의 `instrumentation` 소스는 OpenTelemetry Java SDK에서 기본적으로 생성되는 것과 동일한 의미 체계 규칙 메트릭을 내보내므로 추가적인 커버리지를 제공하지 않습니다.

**참고**: 지원되는 최소 OpenTelemetry Java 에이전트 버전은 [2.0.0](https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/tag/v2.0.0)입니다.

[3]: https://opentelemetry.io/docs/instrumentation/java/automatic/
[4]: https://opentelemetry.io/docs/instrumentation/java/manual/
[5]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/instrumentation/runtime-telemetry/runtime-telemetry-java8/library
[6]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/instrumentation/runtime-telemetry/runtime-telemetry-java17/library
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/deltatorateprocessor
[9]: https://github.com/open-telemetry/opentelemetry-java-contrib/tree/main/jmx-scraper

{{% /tab %}}

{{% tab "Go" %}}

#### 수동 계측 {#manual-instrumentation-1}

OpenTelemetry Go 애플리케이션은 [수동으로 계측][3]됩니다. 런타임 메트릭을 활성화하려면 [런타임 패키지][4]에 대한 문서를 참조하세요.

**참고**: [`go.opentelemetry.io/contrib/instrumentation/runtime`][4]의 지원되는 최소 버전은 v0.46.0이며, Go 1.20+ 및 [OpenTelemetry Go SDK v1.21.0+](https://github.com/open-telemetry/opentelemetry-go/releases/tag/v1.21.0)도 필요합니다.

[3]: https://opentelemetry.io/docs/instrumentation/go/manual/
[4]: https://pkg.go.dev/go.opentelemetry.io/contrib/instrumentation/runtime
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/transformprocessor
[9]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/cumulativetodeltaprocessor

{{% /tab %}}

{{% tab ".NET" %}}

#### 자동 계측 {#automatic-instrumentation-1}

.NET 애플리케이션에 [OpenTelemetry 자동 계측][3]을 사용하는 경우, 런타임 메트릭이 기본적으로 활성화됩니다.

#### 수동 계측 {#manual-instrumentation-2}

[OpenTelemetry 수동 계측][4]을 사용하는 경우, [OpenTelemetry.Instrumentation.Runtime 라이브러리][5]에 대한 문서를 참조하세요.

#### 메트릭 내보내기 간격 {#metric-export-interval}

.NET OTel SDK의 기본 메트릭 내보내기 간격은 Datadog .NET SDK의 기본값과 다릅니다. Datadog은 .NET 서비스에서 [OTEL_METRIC_EXPORT_INTERVAL][7] 환경 변수를 설정하여 기본 Datadog 메트릭 내보내기 간격과 일치시킬 것을 권장합니다.

```
OTEL_METRIC_EXPORT_INTERVAL=10000
```

**참고**: 지원되는 최소 .NET OpenTelemetry SDK 버전은 [1.5.0](https://github.com/open-telemetry/opentelemetry-dotnet/releases/tag/core-1.5.0)입니다.

[3]: https://opentelemetry.io/docs/instrumentation/net/automatic/
[4]: https://opentelemetry.io/docs/instrumentation/net/manual/
[5]: https://github.com/open-telemetry/opentelemetry-dotnet-contrib/tree/main/src/OpenTelemetry.Instrumentation.Runtime
[7]: https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/#periodic-exporting-metricreader
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/deltatorateprocessor

{{% /tab %}}

{{% tab "Node.js" %}}

#### 자동 계측 {#automatic-instrumentation-2}

Node.js 애플리케이션에 [OpenTelemetry 자동 계측][3]을 사용하는 경우, [`@opentelemetry/instrumentation-runtime-node`][5] 패키지를 통해 런타임 메트릭이 기본적으로 활성화됩니다.

#### 수동 계측 {#manual-instrumentation-3}

[OpenTelemetry 수동 계측][4]을 사용하는 경우, [`@opentelemetry/instrumentation-runtime-node`][5] 라이브러리에 대한 문서를 참조하세요.

#### 호스트 메트릭 {#host-metrics}

시스템 CPU 및 메모리 사용량과 같은 호스트 수준 메트릭은 OpenTelemetry 자동 계측에 포함되지 않습니다. 이 메트릭의 수집 방법:

1. [`@opentelemetry/host-metrics`][6] 패키지를 설치하고 구성합니다.
   
   ```shell
   npm install @opentelemetry/host-metrics
   ```

2. 기존 `MeterProvider`로 패키지를 초기화합니다.

   ```javascript
   const { HostMetrics } = require('@opentelemetry/host-metrics');
   const { metrics } = require('@opentelemetry/api');
   const hostMetrics = new HostMetrics({
     meterProvider: metrics.getMeterProvider(),
   });
   hostMetrics.start();
   ```

이 패키지에서 수집하는 메트릭 목록은 [Node.js Contrib 호스트 표](#nodejs-contrib-host)를 참조하세요.

**참고**: [`@opentelemetry/instrumentation-runtime-node`][5]의 최소 지원 버전은 [0.9.0](https://github.com/open-telemetry/opentelemetry-js-contrib/releases/tag/instrumentation-runtime-node-v0.9.0)입니다.

[3]: https://opentelemetry.io/docs/zero-code/js/
[4]: https://opentelemetry.io/docs/languages/js/instrumentation/
[5]: https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/packages/instrumentation-runtime-node
[6]: https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/packages/host-metrics

{{% /tab %}}

{{% tab "Python" %}}

#### 설치 {#installation}

런타임 메트릭은 Python 애플리케이션에 대해 기본적으로 활성화되어 있지 않습니다. [`opentelemetry-instrumentation-system-metrics`][5] 패키지를 설치합니다.

```shell
pip install opentelemetry-instrumentation-system-metrics
```

#### 자동 계측 {#automatic-instrumentation-3}

Python 애플리케이션에 [OpenTelemetry 자동 계측][3]을 사용하는 경우, 설치 후 `opentelemetry-instrument`는 패키지를 검색하고 활성화합니다.

#### 수동 계측 {#manual-instrumentation-4}

[OpenTelemetry 수동 계측][4]을 사용하는 경우, 애플리케이션에서 패키지를 활성화합니다.

```python
from opentelemetry.instrumentation.system_metrics import SystemMetricsInstrumentor

SystemMetricsInstrumentor().instrument()
```

[3]: https://opentelemetry.io/docs/zero-code/python/
[4]: https://opentelemetry.io/docs/languages/python/instrumentation/
[5]: https://github.com/open-telemetry/opentelemetry-python-contrib/tree/main/instrumentation/opentelemetry-instrumentation-system-metrics

{{% /tab %}}

{{< /tabs >}}

## 런타임 메트릭 대시보드 보기 {#view-runtime-metric-dashboards}

설정이 완료되면 런타임 메트릭을 볼 수 있습니다.
- 서비스 세부 정보 페이지(아래 Java 예시 참조)
- 플레임 차트 메트릭 탭
- 기본 런타임 대시보드([Java 예시][7])

{{< img src="opentelemetry/otel_runtime_metrics_service_page.png" alt="JVM 메트릭 탭에서 OpenTelemetry 런타임 메트릭을 보여주는 서비스 페이지" style="width:100%;" >}}

## 수집되는 데이터 {#data-collected}

다음 표에는 Datadog의 기본 인앱 환경을 위해 수집된 OpenTelemetry 런타임 메트릭이 설명 및 Datadog이 올바른 데이터 포인트를 식별하는 데 사용하는 속성 조건(**Filter**)과 함께 나열되어 있습니다.

이 메트릭을 Datadog과 호환되게 만드는 데 필요한 Collector 프로세서 구성은 위의 [Collector 구성](#2-configure-your-application) 지침을 참조하세요.

{{< tabs >}}
{{< tab "Java" >}}

<h3>JVM Instrumentation</h3>
<p>이 메트릭은 최신 버전의 OpenTelemetry Java SDK를 사용할 때 수집됩니다.</p>
{{< mapping-table resource="jvm-instrumentation.csv">}}

<h3>JVM Contrib</h3>
<p>이 메트릭은 OpenTelemetry JMX Metric Scraper를 사용할 때 수집됩니다.</p>
{{< mapping-table resource="jvm-contrib.csv">}}

<h3>지원 중단된 JVM 메트릭</h3>
<p>이 메트릭은 OpenTelemetry Java SDK 1.32.0 이하 버전을 사용할 때 수집됩니다.</p>
{{< mapping-table resource="jvm-deprecated.csv">}}

{{< /tab >}}

{{< tab "Go" >}}

<h3>Go 런타임 메트릭</h3>
<p>이 메트릭은 OpenTelemetry Go <a href="https://pkg.go.dev/go.opentelemetry.io/contrib/instrumentation/runtime">런타임 계측 패키지</a>에 의해 수집됩니다.</p>
{{< mapping-table resource="go-contrib-runtime.csv">}}

{{< /tab >}}

{{< tab ".NET" >}}

<h3>.NET System.Runtime</h3>
<p>이 메트릭은 .NET 런타임의 내장 <code>System.Runtime</code> 미터에서 .NET 9.0 이상 버전부터 내보냅니다. OpenTelemetry SDK가 이를 자동으로 수집하고 내보냅니다.</p>
{{< mapping-table resource="dotnet.csv">}}

<h3>.NET Contrib 런타임</h3>
<p>이 메트릭은 <a href="https://github.com/open-telemetry/opentelemetry-dotnet-contrib/tree/main/src/OpenTelemetry.Instrumentation.Runtime">OpenTelemetry.Instrumentation.Runtime</a> 패키지에 의해 수집됩니다. .NET 9.0 이상 버전에서는 위의 System.Runtime 메트릭과 중복됩니다.</p>
{{< mapping-table resource="dotnet-contrib-runtime.csv">}}

<h3>.NET Contrib 프로세스</h3>
<p>이 메트릭은 <a href="https://github.com/open-telemetry/opentelemetry-dotnet-contrib/tree/main/src/OpenTelemetry.Instrumentation.Process">OpenTelemetry.Instrumentation.Process</a> 패키지에 의해 수집됩니다.</p>
{{< mapping-table resource="dotnet-contrib-process.csv">}}

{{< /tab >}}

{{< tab "Node.js" >}}

<h3>Node.js Contrib Runtime</h3>
<p>이 메트릭은 최신 버전의 OpenTelemetry Node.js SDK를 사용한 자동 계측을 통해 내보내집니다.</p>
{{< mapping-table resource="node-contrib-runtime.csv">}}

<h3>Node.js Contrib Host</h3>
<p>이 메트릭은 <a href="https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/packages/host-metrics">@opentelemetry/host-metrics</a> 패키지에 의해 수집됩니다. 이 패키지는 OpenTelemetry 자동 계측에 포함되어 있지 않으므로 수동으로 설치하고 구성해야 합니다.</p>
{{< mapping-table resource="node-contrib-host.csv">}}

{{< /tab >}}

{{% tab "Python" %}}

<h3>Python 런타임 메트릭</h3>
<p>이 메트릭은 <a href="https://github.com/open-telemetry/opentelemetry-python-contrib/tree/main/instrumentation/opentelemetry-instrumentation-system-metrics">에 의해 수집됩니다.<code>opentelemetry-instrumentation-system-metrics</code></a> 패키지와 함께 사용하여 Datadog 싱크를 구성할 수 있습니다. 다음 표는 OpenTelemetry와 Datadog Python 런타임 메트릭 간의 개념적 대응 관계를 나열합니다. 두 시스템 간에 메트릭 유형이 다르기 때문에 직접적인 메트릭 이름 매핑은 없습니다.</p>

| OTel | Datadog | 설명 | 필터 |
| --- | --- | --- | --- |
| `process.cpu.time` | `runtime.python.cpu.time.sys` | 커널에서 실행된 시간(초). | `type`: `system` |
| `process.cpu.time` | `runtime.python.cpu.time.user` | 커널 외부에서 실행된 시간(초). | `type`: `user` |
| `process.cpu.utilization` | `runtime.python.cpu.percent` | CPU 사용률(백분율). OTel은 원시 값을 CPU 코어 수의 100배로 나눕니다. | |
| `process.context_switches` | `runtime.python.cpu.ctx_switch.voluntary` | 자발적 컨텍스트 스위치 수. | `type`: `voluntary` |
| `process.context_switches` | `runtime.python.cpu.ctx_switch.involuntary` | 비자발적 컨텍스트 스위치 수. | `type`: `involuntary` |
| `process.runtime.{python_implementation}.gc_count` | `runtime.python.gc.count.gen0` | 0세대 객체 수. | `count`: `0` |
| `process.runtime.{python_implementation}.gc_count` | `runtime.python.gc.count.gen1` | 1세대 객체 수. | `count`: `1` |
| `process.runtime.{python_implementation}.gc_count` | `runtime.python.gc.count.gen2` | 2세대 객체 수. | `count`: `2` |
| `process.memory.usage` | `runtime.python.mem.rss` | 상주 집합 메모리. | |
| `process.thread.count` | `runtime.python.thread_count` | 스레드 수. | |

{{% /tab %}}

{{< /tabs >}}

## 문제 해결 {#troubleshooting}

### 메트릭 이름 매핑 {#metric-name-mapping}

OpenTelemetry 런타임 메트릭은 메트릭 이름을 기준으로 Datadog에 매핑됩니다. 매핑이 중단되므로 OpenTelemetry 런타임 메트릭의 호스트 메트릭 이름을 바꾸지 마세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/opentelemetry/mapping/metrics_mapping/
[2]: /ko/opentelemetry/setup/
[3]: https://app.datadoghq.com/integrations
[5]: /ko/tracing/metrics/runtime_metrics/
[7]: https://app.datadoghq.com/dash/integration/256/jvm-metrics
---
title: Runtime Metrics
aliases:
  - /tracing/advanced/runtime_metrics/
  - /tracing/metrics/runtime_metrics/dotnet
  - /tracing/metrics/runtime_metrics/java
  - /tracing/metrics/runtime_metrics/nodejs
  - /tracing/metrics/runtime_metrics/python
  - /tracing/metrics/runtime_metrics/ruby
  - /tracing/runtime_metrics/dotnet
  - /tracing/runtime_metrics/java
  - /tracing/runtime_metrics/nodejs
  - /tracing/runtime_metrics/python
  - /tracing/runtime_metrics/ruby
description: "Gain additional insights into an application's performance with the runtime metrics associated with your traces."
further_reading:
    - link: '/opentelemetry/integrations/runtime_metrics/'
      tag: 'Documentation'
      text: 'OpenTelemetry Runtime Metrics'
    - link: 'tracing/other_telemetry/connect_logs_and_traces'
      tag: 'Documentation'
      text: 'Correlate your logs and traces'
    - link: 'tracing/trace_collection/custom_instrumentation'
      tag: 'Documentation'
      text: 'Manually instrument your application to create traces.'
    - link: 'tracing/glossary/'
      tag: 'Documentation'
      text: 'Explore your services, resources, and traces'
---

## Overview 

Runtime metrics monitor your application's memory usage, garbage collection, and parallelization. Datadog SDKs automatically collect these metrics for supported environments.

These metrics help you identify bottlenecks, troubleshoot performance issues, and optimize resource utilization. By viewing runtime metrics alongside traces and logs, you gain comprehensive visibility into your application's health and performance.

For runtime metrics collected by upstream OpenTelemetry SDKs, see [OpenTelemetry Runtime Metrics][10] for setup instructions.

## Compatibility

Runtime metrics are available for several programming languages and runtimes, with varying levels of support and configuration options. 

{{< tabs >}}
{{% tab "Java" %}}

- **Enabled By Default**: Yes
- **Library Version**: 0.29.0+
- **Runtimes**: Java 8+ on the [JVM runtimes that the Java SDK supports][110] (Oracle JDK, OpenJDK, and GraalVM)

The Java SDK collects runtime metrics through JMX from the JVM's standard `java.lang` and `java.nio` platform MXBeans.

<div class="alert alert-danger">JMX metrics collection is not supported in AWS Lambda environments.</div>

[110]: /tracing/trace_collection/compatibility/java/#supported-java-runtimes

{{% /tab %}}

{{% tab "Python" %}}

  - **Enabled By Default**: No
  - **Library Version**: 0.30.0+
  - **Support Level**: Preview
  - **Runtimes**: All supported Python versions

{{% /tab %}}

{{% tab "Ruby" %}}

  - **Enabled By Default**: No
  - **Library Version**: 0.44.0+
  - **Runtimes**: All supported Ruby versions


<div class="alert alert-info">You must add the <a href="https://rubygems.org/gems/dogstatsd-ruby">dogstatsd-ruby</a> gem to your application.</div>

{{% /tab %}}

{{% tab "Go" %}}

  - **Enabled By Default**: Yes, for the `runtime.go.metrics.*` metrics in v2.2.2+ and v1.74.5+. The original metric set is off by default.
  - **Library Version**: 1.18.0+
  - **Runtimes**: All supported Go versions

{{% /tab %}}

{{% tab "Node.js" %}}

  - **Enabled By Default**: No
  - **Library Version**: 3.0.0+
  - **Runtimes**: All supported Node.js versions

{{% /tab %}}

{{% tab ".NET" %}}

  - **Enabled By Default**: Yes, on .NET 6+ (v3.40.0+).
  - **Library Version**: 1.23.0+
  - **Runtimes**: .NET Framework 4.6.1+ and .NET Core 3.1+ (including .NET 5 and newer).

#### Choose the DogStatsD destination

When the .NET tracer sends runtime metrics over UDP, it selects the destination in this order.

1. A valid `DD_DOGSTATSD_URL` sets the destination directly. For example, `udp://metrics-agent:8125` sends metrics to `metrics-agent`. If you omit the port in a UDP URL, the tracer uses `8125`.
2. Otherwise, if you set `DD_TRACE_AGENT_URL` to an HTTP or HTTPS URL, the tracer uses its **host** for metrics, even if you also set `DD_AGENT_HOST`. The tracer uses `DD_DOGSTATSD_PORT` (default `8125`) for metrics.
3. Otherwise, the tracer uses `DD_AGENT_HOST` and `DD_DOGSTATSD_PORT` for UDP. The default UDP destination is `127.0.0.1:8125`.

For example, to send traces and runtime metrics to separate Agents, set both URLs.

```shell
export DD_TRACE_AGENT_URL=http://trace-agent:8126
export DD_DOGSTATSD_URL=udp://metrics-agent:8125
```

For a Unix domain socket, set `DD_DOGSTATSD_URL` to a socket URL such as `unix:///var/run/datadog/dsd.socket` on a supported runtime. The [DogStatsD .NET client](/extend/dogstatsd/#client-instantiation-parameters) resolves the destination for custom metrics separately.

#### Permissions for Internet Information Services (IIS) (.NET Framework only)

On .NET Framework, metrics are collected using performance counters. Users in non-interactive logon sessions (that includes IIS application pool accounts and some service accounts) must be added to the {{< ui >}}Performance Monitoring Users{{< /ui >}} group to access counter data.

IIS application pools use special accounts that do not appear in the list of users. To add them to the Performance Monitoring Users group, look for `IIS APPPOOL\<name of the pool>`. For instance, the user for the DefaultAppPool would be `IIS APPPOOL\DefaultAppPool`.

This can be done either from the "Computer Management" UI, or from an administrator command prompt:

```shell
net localgroup "Performance Monitor Users" "IIS APPPOOL\DefaultAppPool" /add
```

{{% /tab %}}
{{% tab "PHP" %}}

<div class="alert alert-danger">Runtime metrics for PHP is not supported.</div>

{{% /tab %}}
{{% tab "C++" %}}

<div class="alert alert-danger">Runtime metrics for C++ is not supported.</div>

{{% /tab %}}
{{< /tabs >}}

## Setup instructions

The following instructions export runtime metrics through DogStatsD. For OTLP export, see [Export runtime metrics over OTLP][12].

To set up runtime metrics, you need to configure both the Datadog Agent and your application.

### 1. Configure the Datadog Agent

Enable [DogStatsD for the Agent][2]. By default, the Datadog Agent is configured to ingest metrics with UDP over port `8125`.

{{% collapse-content title="Container-specific configuration" level="h4" expanded=false %}}

When running the Agent in containerized environments, additional configuration is required:

1. Verify that DogStatsD non-local traffic is enabled. This setting is enabled by default. If you have previously disabled it, set `dogstatsd_non_local_traffic: true` in your main [`datadog.yaml` configuration file][8], or set the [environment variable][3] `DD_DOGSTATSD_NON_LOCAL_TRAFFIC=true`.
2. Follow these container-specific setup instructions:

{{< partial name="apm/apm-runtime-metrics-containers.html" >}}

<br>

{{< site-region region="us3,us5,eu,gov,gov2,ap1,ap2,uk1" >}}

3. Set `DD_SITE` in the Datadog Agent to {{< region-param key="dd_site" code="true" >}} to ensure the Agent sends data to the correct Datadog location.

{{< /site-region >}}

{{% /collapse-content %}}

### 2. Configure your application

Configure runtime metrics in your application using environment variables. Some languages also support configuring runtime metrics [directly in code](#code-based-configuration).

#### Environment variables

Use the following environment variables to configure runtime metrics in your application:

`DD_RUNTIME_METRICS_ENABLED`
: **Default**: `true` for Java and .NET 6+ (v3.40.0+), `false` for all other languages and runtimes. <br>
**Description**: Enables the collection of runtime metrics. Metrics are sent to the Datadog agent, as configured for the instrumented application. For Go, this variable controls the original metric set only. See `DD_RUNTIME_METRICS_V2_ENABLED`.

`DD_RUNTIME_METRICS_V2_ENABLED`
: **Default**: `true` in Go v2.2.2+ and v1.74.5+. Go only. <br>
**Description**: Enables the collection of the `runtime.go.metrics.*` metrics. Set it to `false` to turn them off.

`DD_RUNTIME_METRICS_RUNTIME_ID_ENABLED`
: **Default**: `true` for Java, `false` for Node.js, Ruby, and Python. Does not exist for .NET and Go; the `runtime_id` is always reported. <br>
**Description**: Enables enhanced runtime metrics, providing a `runtime_id` tag along with every metric. The `runtime_id` represents the application's process identifier and allows you to directly correlate runtime metrics with individual running applications. 

`DD_AGENT_HOST`
: **Default**: `localhost` <br>
**Description**: Sets the host address for the SDK's metric submission. Can be a hostname or an IP address.

`DD_DOGSTATSD_PORT`
: **Default**: `8125` <br>
**Description**: Sets the port for the SDK's metric submission.

`DD_RUNTIME_METRICS_DIAGNOSTICS_METRICS_API_ENABLED`
: **Default**: `true` starting tracer v3.40.0+ on .NET 8+ and (.NET 6/7 when `DD_RUNTIME_METRICS_ENABLED` is not explicitly set), otherwise `false`. <br>
**Description**: Available starting with .NET 6. It controls whether the .NET tracer uses the new [`System.Diagnostics.Metrics`][9] API to collect the metrics instead of the `EventListener`-based collector.

#### Code-based configuration

In addition to environment variables, some languages support configuring runtime metrics directly in code.

{{< tabs >}}
{{% tab "Java" %}}

You can only enable runtime metrics with [environment variables](#environment-variables).

However, you can extend the metrics collected by adding custom JMX metrics. For more information, see [JMX Integration][100] documentation.

[100]: /integrations/java/
{{% /tab %}}

{{% tab "Python" %}}

You can enable runtime metrics with [environment variables](#environment-variables) or in code:

```python
from ddtrace.runtime import RuntimeMetrics
RuntimeMetrics.enable()
```

<div class="alert alert-danger">This only applies if you are not using <code>ddtrace-run</code></div>
{{% /tab %}}

{{% tab "Ruby" %}}

You can enable runtime metrics with [environment variables](#environment-variables) or in code:

```ruby
# config/initializers/datadog.rb
require 'datadog/statsd'
require 'datadog' # Use 'ddtrace' if you're using v1.x

Datadog.configure do |c|
  c.runtime_metrics.enabled = true

  # Optionally, you can configure the DogStatsD instance used for sending runtime metrics.
  # DogStatsD is automatically configured with default settings if `dogstatsd-ruby` is available.
  # You can configure with host and port of Datadog agent; defaults to 'localhost:8125'.
  c.runtime_metrics.statsd = Datadog::Statsd.new
end
```
{{% /tab %}}

{{% tab "Go" %}}

In v2.2.2+ and v1.74.5+, the Go tracer sends the `runtime.go.metrics.*` metrics by default. To turn them off, set `DD_RUNTIME_METRICS_V2_ENABLED=false`.

To also send the original metric set, or to enable runtime metrics in earlier versions, use [environment variables](#environment-variables) or code:

```go
// Basic configuration
tracer.Start(tracer.WithRuntimeMetrics())

// With custom DogStatsD address
tracer.Start(
  tracer.WithRuntimeMetrics(),
  tracer.WithDogstatsdAddr("custom-host:8125")
)
```

The `WithDogstatsdAddr` option allows you to specify a custom address for the DogStatsD server. Use the [`WithDogstatsdAddr`][101] (or [`WithDogstatsdAddress` v1][100]) option if your address differs from the default `localhost:8125`. (Available for 1.18.0+)

[100]: https://pkg.go.dev/gopkg.in/DataDog/dd-trace-go.v1/ddtrace/tracer#WithDogstatsdAddress
[101]: https://pkg.go.dev/github.com/DataDog/dd-trace-go/v2/ddtrace/tracer#WithDogstatsdAddr
{{% /tab %}}

{{% tab "Node.js" %}}

You can enable runtime metrics with [environment variables](#environment-variables) or in code:

```js
const tracer = require('dd-trace').init({
  // Other tracer options...
  runtimeMetrics: true
})
```
{{% /tab %}}

{{% tab ".NET" %}}

You can only enable runtime metrics with [environment variables](#environment-variables).

{{% /tab %}}
{{< /tabs >}}

## Export runtime metrics over OTLP

Use one of the following DDOT SDKs to export runtime metrics over OTLP:

| SDK | Minimum SDK version | Runtime requirement |
|-----|---------------------|---------------------|
| Java | v1.63.0 | Java 8+ |
| .NET | v3.44.0 | .NET 6+ |
| Node.js | v5.107.0 | A Node.js version supported by the SDK |
| Go | v2.10.0 | A Go version supported by the SDK |

For the environment variables and endpoint settings, see [Export runtime metrics over OTLP][11].

## Dashboards

After setup is complete, you can view runtime metrics in:

- The instrumented service's details page
- The flame chart {{< ui >}}Metrics{{< /ui >}} tab
- Default runtime dashboards

{{< img src="tracing/runtime_metrics/jvm_runtime_trace.png" alt="JVM Runtime Trace" >}}

## Troubleshooting
- To associate runtime metrics within flame charts, ensure the `env` tag (case-sensitive) is set and matching across your environment.
- For runtime metrics to appear on the service page when using Fargate, ensure that `DD_DOGSTATSD_TAGS` is set on your Agent task, and that the configured `env` tag matches the `env` of the instrumented service.

## Data collected

Each supported language collects a set of runtime metrics that provide insights into memory usage, garbage collection, CPU utilization, and other performance indicators.

{{< tabs >}}
{{< tab "Java" >}}
{{< get-metrics-from-git "java" >}}
{{< /tab >}}

{{< tab "Python" >}}
{{< get-metrics-from-git "python" >}}
{{< /tab >}}

{{< tab "Ruby" >}}
{{< get-metrics-from-git "ruby" >}}
{{< /tab >}}

{{< tab "Go" >}}
<div class="alert alert-info">This list covers the original metric set only. It doesn't include the <code>runtime.go.metrics.*</code> metrics that the Go tracer sends by default in v2.2.2+ and v1.74.5+.</div>
{{< get-metrics-from-git "go" >}}
{{< /tab >}}

{{< tab "Node.js" >}}
<div class="alert alert-info">Some heap metrics report the same memory through different Node.js APIs. <code>runtime.node.mem.heap_used</code> comes from <code>process.memoryUsage().heapUsed</code> and reports the total V8 heap in use. <code>runtime.node.heap.used_size.by.space</code> comes from <code>v8.getHeapSpaceStatistics()</code> and reports the same usage split by V8 heap space. Its <code>heap_space</code> tag names the space, such as <code>new_space</code> or <code>old_space</code>. Use <code>runtime.node.mem.heap_used</code> for overall heap usage, and <code>runtime.node.heap.used_size.by.space</code> to find which heap space is growing.</div>
{{< get-metrics-from-git "node" >}}
{{< /tab >}}

{{< tab ".NET" >}}
{{< get-metrics-from-git "dotnet" >}}
{{< /tab >}}
{{< /tabs >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[2]: /extend/dogstatsd/#setup
[3]: /agent/docker/#dogstatsd-custom-metrics
[7]: /extend/dogstatsd/unix_socket/
[8]: /agent/configuration/agent-configuration-files/#main-configuration-file
[9]: https://learn.microsoft.com/dotnet/api/system.diagnostics.metrics
[10]: /opentelemetry/integrations/runtime_metrics/
[11]: /opentelemetry/instrument/configuration/#export-runtime-metrics-over-otlp
[12]: #export-runtime-metrics-over-otlp

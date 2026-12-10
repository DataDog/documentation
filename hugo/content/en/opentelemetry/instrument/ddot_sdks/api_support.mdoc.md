---
title: OpenTelemetry API Support
description: "Use OpenTelemetry APIs with DDOT SDKs and Datadog SDKs to create traces, metrics, and logs while maintaining vendor-neutral instrumentation."
aliases:
  - /opentelemetry/instrument/dd_sdks/api_support/
  - /opentelemetry/instrument/dd_otel_sdks/api_support/
  - /opentelemetry/interoperability/api_support
  - /opentelemetry/interoperability/otel_api_tracing_interoperability/
  - /opentelemetry/instrument/api_support/
  - /opentelemetry/instrument/api_support/dotnet/
  - /opentelemetry/instrument/api_support/dotnet/logs
  - /opentelemetry/instrument/api_support/dotnet/metrics
  - /opentelemetry/instrument/api_support/dotnet/traces
  - /opentelemetry/instrument/api_support/go
  - /opentelemetry/instrument/api_support/go/metrics
  - /opentelemetry/instrument/api_support/go/traces
  - /opentelemetry/instrument/api_support/java
  - /opentelemetry/instrument/api_support/java/logs
  - /opentelemetry/instrument/api_support/java/metrics
  - /opentelemetry/instrument/api_support/java/traces
  - /opentelemetry/instrument/api_support/nodejs/
  - /opentelemetry/instrument/api_support/nodejs/logs
  - /opentelemetry/instrument/api_support/nodejs/metrics
  - /opentelemetry/instrument/api_support/nodejs/traces
  - /opentelemetry/instrument/api_support/php
  - /opentelemetry/instrument/api_support/php/logs
  - /opentelemetry/instrument/api_support/php/metrics
  - /opentelemetry/instrument/api_support/php/traces
  - /opentelemetry/instrument/api_support/python/
  - /opentelemetry/instrument/api_support/python/logs
  - /opentelemetry/instrument/api_support/python/metrics
  - /opentelemetry/instrument/api_support/python/traces
  - /opentelemetry/instrument/api_support/ruby/
  - /opentelemetry/instrument/api_support/ruby/logs
  - /opentelemetry/instrument/api_support/ruby/metrics
  - /opentelemetry/instrument/api_support/ruby/traces
  - /opentelemetry/instrument/api_support/rust
  - /opentelemetry/instrument/api_support/rust/metrics
  - /opentelemetry/instrument/api_support/rust/traces
content_filters:
  - trait_id: prog_lang
    option_group_id: otel_api_support_language_options
    label: "Language"
  - trait_id: platform
    option_group_id: otel_api_support_signal_options
    label: "Signal"
further_reading:
    - link: 'tracing/guide/instrument_custom_method'
      text: 'Instrument a custom method to get deep visibility into your business logic'
      tag: 'Documentation'
    - link: 'tracing/connect_logs_and_traces'
      text: 'Connect your Logs and Traces together'
      tag: 'Documentation'
    - link: 'tracing/visualization/'
      text: 'Explore your services, resources, and traces'
      tag: 'Documentation'
    - link: 'https://www.datadoghq.com/blog/opentelemetry-instrumentation/'
      text: 'Learn More about Datadog and the OpenTelemetry initiative'
      tag: 'Blog'
---

Use the OpenTelemetry Traces, Metrics, and Logs APIs to add custom instrumentation with any Datadog SDK. This is the recommended approach, rather than Datadog-specific APIs, whenever an equivalent OpenTelemetry API exists. With DDOT SDKs (Java, .NET, Node.js, Python, and Go), the resulting telemetry follows OpenTelemetry Semantic Conventions and is exported over OTLP. The Datadog SDKs for Ruby, PHP, and Rust also support the OpenTelemetry APIs, but they aren't DDOT SDKs. Select a signal in the **Signal** filter to see the instructions for each API.

<!-- ============================================== -->
<!-- TRACES CONTENT -->
<!-- ============================================== -->

{% if equals($platform, "traces") %}

## Overview

Use OpenTelemetry tracing APIs with DDOT SDKs and Datadog SDKs to create custom spans, add tags, record events, and more.

{% if equals($prog_lang, "java") %}
{% partial file="opentelemetry/traces/java.mdoc.md" /%}
{% /if %}

{% if equals($prog_lang, "python") %}
{% partial file="opentelemetry/traces/python.mdoc.md" /%}
{% /if %}

{% if equals($prog_lang, "node_js") %}
{% partial file="opentelemetry/traces/nodejs.mdoc.md" /%}
{% /if %}

{% if equals($prog_lang, "go") %}
{% partial file="opentelemetry/traces/go.mdoc.md" /%}
{% /if %}

{% if equals($prog_lang, "ruby") %}
{% partial file="opentelemetry/traces/ruby.mdoc.md" /%}
{% /if %}

{% if equals($prog_lang, "dot_net") %}
{% partial file="opentelemetry/traces/dotnet.mdoc.md" /%}
{% /if %}

{% if equals($prog_lang, "php") %}
{% partial file="opentelemetry/traces/php.mdoc.md" /%}
{% /if %}

{% if equals($prog_lang, "rust") %}
{% partial file="opentelemetry/traces/rust.mdoc.md" /%}
{% /if %}

{% /if %}
<!-- END TRACES CONTENT -->

<!-- ============================================== -->
<!-- METRICS CONTENT -->
<!-- ============================================== -->

{% if equals($platform, "metrics") %}

<!-- Show content only for languages that support metrics -->
{% if includes($prog_lang, ["dot_net", "node_js", "python", "ruby", "go", "php", "rust", "java"]) %}

## Overview

Use the OpenTelemetry Metrics API with DDOT SDKs and Datadog SDKs to send custom application metrics. This is an alternative to [DogStatsD][200].

<!-- Native implementation (.NET, Node.js, Go, Java) -->
{% if includes($prog_lang, ["dot_net", "node_js", "go", "java"]) %}

The SDK provides a native implementation of the OpenTelemetry API. This means you can write code against the standard OTel interfaces without needing the official OpenTelemetry SDK.

{% alert level="info" %}
You should not install the official OpenTelemetry SDK or any OTLP Exporter packages. The DDOT SDK provides this functionality. Installing both can lead to runtime conflicts and duplicate data.
{% /alert %}
{% /if %}

<!-- Native implementation (Rust) -->
{% if equals($prog_lang, "rust") %}

The Datadog SDK provides a native implementation of the OpenTelemetry API. This means you can write code against the standard OTel interfaces without needing the official OpenTelemetry SDK.

{% alert level="info" %}
You should not install the official OpenTelemetry SDK or any OTLP Exporter packages. The Datadog SDK provides this functionality. Installing both can lead to runtime conflicts and duplicate data.
{% /alert %}
{% /if %}

<!-- Exporter-based implementation (Python) -->
{% if equals($prog_lang, "python") %}

This approach works with the existing OpenTelemetry SDK. When you enable this feature, the DDOT SDK detects the OTel SDK and configures its OTLP exporter to send metrics to your OpenTelemetry Collector.
{% /if %}

<!-- Exporter-based implementation (Ruby, PHP) -->
{% if includes($prog_lang, ["ruby", "php"]) %}

This approach works with the existing OpenTelemetry SDK. When you enable this feature, the Datadog SDK detects the OTel SDK and configures its OTLP exporter to send metrics to the Datadog Agent.
{% /if %}

## Prerequisites

{% if equals($prog_lang, "dot_net") %}
- **.NET Runtime**: Requires .NET 6+ (or `System.Diagnostics.DiagnosticSource` v6.0.0+). See [Version and instrument support](#net-version-and-instrument-support) for a list of supported instruments by version.
- **Datadog SDK**: dd-trace-dotnet version 3.30.0 or later.
{% /if %}
{% if equals($prog_lang, "node_js") %}
- **Datadog SDK**: `dd-trace-js` version 5.81.0 or later.
- **OpenTelemetry API**: `@opentelemetry/api` version 1.0.0 to 1.10.0. (The Datadog SDK provides the implementation for this API).
{% /if %}
{% if equals($prog_lang, "python") %}
- **Datadog SDK**: dd-trace-py version 3.18.0 or later.
{% /if %}
{% if equals($prog_lang, "ruby") %}
{% alert level="info" %}
The OpenTelemetry Metrics SDK for Ruby is currently in [alpha implementation](https://github.com/open-telemetry/opentelemetry-ruby/tree/main/metrics_sdk). Report issues with the SDK at [opentelemetry-ruby/issues](https://github.com/open-telemetry/opentelemetry-ruby/issues).
{% /alert %}
- **Datadog SDK**: `datadog` gem version 2.23.0 or later.
{% /if %}
{% if equals($prog_lang, "go") %}
- **Datadog SDK**: dd-trace-go version 2.6.0 or later.
{% /if %}
{% if equals($prog_lang, "php") %}
- **Datadog SDK**: dd-trace-php version 1.16.0 or later.
- **OpenTelemetry PHP SDK**: Version 1.0.0 or later (`open-telemetry/sdk`).
- **OpenTelemetry OTLP Exporter**: The OTLP exporter package (`open-telemetry/exporter-otlp`).
{% /if %}
{% if equals($prog_lang, "rust") %}
- **Datadog SDK**: `datadog-opentelemetry` crate version 0.3.0 or later.
- **Rust**: MSRV 1.84 or later.
{% /if %}
{% if equals($prog_lang, "java") %}
- **Datadog SDK**: `dd-trace-java` version 1.61.0 or later.
{% /if %}
{% if includes($prog_lang, ["dot_net", "node_js", "python", "go", "java"]) %}
- **OTLP export**: OTLP export requires the DDOT SDK versions listed in [Language support][501].
- **An OpenTelemetry Collector**: Datadog recommends the [DDOT Collector][502]. DDOT SDKs also work well with the [upstream OpenTelemetry Collector][503]. The Collector must listen on port 4317 (gRPC) or 4318 (HTTP) to receive OTel metrics.
{% /if %}
{% if includes($prog_lang, ["ruby", "php", "rust"]) %}
- **An OTLP-compatible destination**: You must have a destination (Datadog Agent or OpenTelemetry Collector) listening on ports 4317 (gRPC) or 4318 (HTTP) to receive OTel metrics.
{% /if %}
{% if includes($prog_lang, ["dot_net", "node_js", "go", "java"]) %}
- **Runtime metrics**: DDOT SDKs export runtime metrics over OTLP for supported languages and versions. See [Export runtime metrics over OTLP][504].
{% /if %}
{% if includes($prog_lang, ["python", "ruby"]) %}
- **DogStatsD (Runtime Metrics)**: If you also use Datadog [Runtime Metrics][201], ensure the Datadog Agent is listening for DogStatsD traffic on port 8125 (UDP). OTel configuration does not route Runtime Metrics through OTLP.
{% /if %}

## Setup

Follow these steps to enable OTel Metrics API support in your application.

{% if equals($prog_lang, "dot_net") %}
1. Install the Datadog SDK. Follow the installation steps for your runtime:
   - [.NET Framework][202]
   - [.NET Core][203]
2. Apply the DDOT SDK configuration and send telemetry to your OpenTelemetry Collector by setting the following environment variables:
   ```sh
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true
   export DD_LOGS_OTEL_ENABLED=true
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<collector-host>:4318
   ```
   For details, see [Enable OTLP export and OpenTelemetry semantics][500].
{% /if %}

{% if equals($prog_lang, "node_js") %}
1. Install the Datadog SDK:
   ```sh
   npm install dd-trace
   ```
2. Apply the DDOT SDK configuration and send telemetry to your OpenTelemetry Collector by setting the following environment variables:
   ```sh
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true
   export DD_LOGS_OTEL_ENABLED=true
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<collector-host>:4318
   ```
   For details, see [Enable OTLP export and OpenTelemetry semantics][500].
3. Instrument your application:
   ```javascript
   // On application start
   require('dd-trace').init();
   ```
{% /if %}

{% if equals($prog_lang, "python") %}
1. Install the Datadog SDK:
   ```sh
   pip install ddtrace
   ```
2. Install the OTel SDK and Exporter:
   ```sh
   pip install opentelemetry-sdk opentelemetry-exporter-otlp
   ```
3. Apply the DDOT SDK configuration and send telemetry to your OpenTelemetry Collector by setting the following environment variables:
   ```sh
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true
   export DD_LOGS_OTEL_ENABLED=true
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<collector-host>:4318
   ```
   For details, see [Enable OTLP export and OpenTelemetry semantics][500].
4. Instrument your application:
   ```py
   ddtrace-run python my_app.py
   ```
{% /if %}

{% if equals($prog_lang, "ruby") %}
1. Add the Datadog SDK and OTel gems:
   ```ruby
   # Add to your Gemfile
   gem 'datadog', '~> 2.23.0'
   gem 'opentelemetry-metrics-sdk', '~> 0.8'
   gem 'opentelemetry-exporter-otlp-metrics', '~> 0.4'
   ```
2. Install dependencies:
   ```sh
   bundle install
   ```
3. Enable OTel metrics by setting the following environment variable:
   ```sh
   export DD_METRICS_OTEL_ENABLED=true
   ```
4. Configure your application:
   ```ruby
   require 'opentelemetry/sdk'
   require 'datadog/opentelemetry'

   Datadog.configure do |c|
     # Configure Datadog settings here
   end

   # Call after Datadog.configure to initialize metrics
   OpenTelemetry::SDK.configure
   ```
{% /if %}

{% if equals($prog_lang, "go") %}
1. Install the Datadog SDK:
   ```sh
   go get github.com/DataDog/dd-trace-go/v2
   ```
2. Apply the DDOT SDK configuration and send telemetry to your OpenTelemetry Collector by setting the following environment variables:
   ```sh
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true
   export DD_LOGS_OTEL_ENABLED=true
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<collector-host>:4318
   ```
   For details, see [Enable OTLP export and OpenTelemetry semantics][500].
3. Configure your application:
   ```go
   import (
       "context"
       "time"

       "github.com/DataDog/dd-trace-go/v2/ddtrace/opentelemetry/metric"
       "go.opentelemetry.io/otel"
   )

   // Create MeterProvider with Datadog-specific defaults
   mp, err := metric.NewMeterProvider()
   if err != nil {
       panic(err)
   }

   // Set as global MeterProvider
   otel.SetMeterProvider(mp)

   // Your application code here...

   // Shutdown to flush remaining metrics
   ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
   defer cancel()
   metric.Shutdown(ctx, mp)
   ```
{% /if %}

{% if equals($prog_lang, "php") %}
1. Install the Datadog PHP SDK following the [official installation instructions][400].
2. Install the required OpenTelemetry packages:
   ```sh
   composer require open-telemetry/sdk
   composer require open-telemetry/exporter-otlp
   ```
3. Enable OTel metrics by setting the following environment variable:
   ```sh
   export DD_METRICS_OTEL_ENABLED=true
   ```
   Alternatively, set it in your `php.ini`:
   ```ini
   datadog.metrics_otel_enabled = true
   ```
4. Configure your application. The Datadog SDK automatically configures the OpenTelemetry MeterProvider when your application loads. No additional code configuration is required.

   If your Datadog Agent is running on a non-default location, configure the endpoint:
   ```sh
   # Option 1: Using the Agent URL
   export DD_TRACE_AGENT_URL=http://your-agent-host:8126

   # Option 2: Using the Agent host
   export DD_AGENT_HOST=your-agent-host
   ```
   The SDK automatically resolves the appropriate OTLP endpoint (port 4318 for HTTP, port 4317 for gRPC).
{% /if %}

{% if equals($prog_lang, "rust") %}
1. Add the Datadog SDK to your `Cargo.toml`:
   ```toml
   [dependencies]
   datadog-opentelemetry = { version = "0.3.0" }
   opentelemetry = { version = "0.31", features = ["metrics"] }
   ```
2. Enable OTel metrics by setting the following environment variable:
   ```sh
   export DD_METRICS_OTEL_ENABLED=true
   ```
3. Configure your application:
   ```rust
   // Initialize metrics with default configuration
   let meter_provider = datadog_opentelemetry::metrics().init();

   // Your application code here...

   // Shutdown to flush remaining metrics
   meter_provider.shutdown().unwrap();
   ```
{% /if %}

{% if equals($prog_lang, "java") %}
1. Add the Datadog SDK (`dd-trace-java`) to your project and [enable its instrumentation][207].
2. Make sure you only depend on the OpenTelemetry API (and not the OpenTelemetry SDK).
3. Apply the DDOT SDK configuration and send telemetry to your OpenTelemetry Collector by setting the following environment variables:
   ```sh
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true
   export DD_LOGS_OTEL_ENABLED=true
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<collector-host>:4318
   ```
   For details, see [Enable OTLP export and OpenTelemetry semantics][500].
{% /if %}

## Examples

You can use the standard OpenTelemetry API packages to create custom metrics.

### Create a counter

This example uses the OTel Metrics API to create a counter that increments every time an item is processed:

{% if equals($prog_lang, "dot_net") %}
```csharp
using System.Diagnostics.Metrics;

// Define a meter
Meter meter = new("MyService", "1.0.0");

// Create a counter instrument
Counter<long> requestsCounter = meter.CreateCounter<long>("http.requests_total");

// Perform work
// ...

// Record measurements
requestsCounter.Add(1, new("method", "GET"), new("status_code", "200"));
```
{% /if %}

{% if equals($prog_lang, "node_js") %}
```javascript
const { metrics } = require('@opentelemetry/api');

const meter = metrics.getMeter('my-service', '1.0.0');

// Counter - monotonically increasing values
const requestCounter = meter.createCounter('http.requests', {
  description: 'Total HTTP requests',
  unit: 'requests'
});
requestCounter.add(1, { method: 'GET', status: 200 });
```
{% /if %}

{% if equals($prog_lang, "python") %}
```python
import os
os.environ["DD_METRICS_OTEL_ENABLED"] = "true"
import ddtrace.auto # This must be imported before opentelemetry
from opentelemetry import metrics

# ddtrace automatically configures the MeterProvider
meter = metrics.get_meter(__name__)

# Counter - monotonically increasing values
counter = meter.create_counter("http.requests_total")
counter.add(1, {"method": "GET", "status_code": "200"})
```
{% /if %}

{% if equals($prog_lang, "ruby") %}
```ruby
require 'opentelemetry/api'

# dd-trace-rb automatically configures the MeterProvider
meter = OpenTelemetry.meter_provider.meter('my-service', '1.0.0')

# Counter - monotonically increasing values
counter = meter.create_counter('http.requests_total')
counter.add(1, attributes: { 'method' => 'GET', 'status_code' => '200' })
```
{% /if %}

{% if equals($prog_lang, "go") %}
```go
import (
    "context"

    "github.com/DataDog/dd-trace-go/v2/ddtrace/opentelemetry/metric"
    "go.opentelemetry.io/otel"
    otelmetric "go.opentelemetry.io/otel/metric"
    "go.opentelemetry.io/otel/attribute"
)

// Initialize MeterProvider (typically done once at startup)
mp, _ := metric.NewMeterProvider()
otel.SetMeterProvider(mp)

// Get a meter
meter := otel.Meter("my-service")

// Create a counter
counter, _ := meter.Int64Counter(
    "http.requests_total",
    otelmetric.WithDescription("Total number of HTTP requests"),
)

// Record measurements
counter.Add(context.Background(), 1,
    attribute.String("method", "GET"),
    attribute.String("status_code", "200"),
)
```
{% /if %}

{% if equals($prog_lang, "php") %}
```php
use OpenTelemetry\API\Globals;

// dd-trace-php automatically configures the MeterProvider
$meter = Globals::meterProvider()->getMeter('my-service');
$counter = $meter->createCounter('requests', 'requests', 'Total number of requests');
$counter->add(1, ['method' => 'GET', 'route' => '/api/users']);
```
{% /if %}

{% if equals($prog_lang, "rust") %}
```rust
use opentelemetry::global;
use opentelemetry::metrics::Counter;
use opentelemetry::KeyValue;

// datadog-opentelemetry automatically configures the MeterProvider
let meter = global::meter("my-service");
let counter: Counter<u64> = meter.u64_counter("requests").build();
counter.add(1, &[KeyValue::new("method", "GET")]);
```
{% /if %}

{% if equals($prog_lang, "java") %}
```java
import io.opentelemetry.api.GlobalOpenTelemetry;
import io.opentelemetry.api.common.Attributes;
import io.opentelemetry.api.metrics.LongCounter;
import io.opentelemetry.api.metrics.Meter;

// Define a meter
Meter meter = GlobalOpenTelemetry.get().getMeter("MyService");

// Create a counter instrument
LongCounter counter = meter.counterBuilder("http.requests_total").build();

// Perform work
// ...

// Record measurements
counter.add(1, Attributes.builder().put("method", "GET").put("status_code", "200").build());
```
{% /if %}

### Create a histogram

This example uses the OTel Metrics API to create a histogram to track request durations:

{% if equals($prog_lang, "dot_net") %}
```csharp
using System.Diagnostics.Metrics;

// Define a meter
Meter meter = new("MyService", "1.0.0");

// Create a histogram instrument
Histogram<double> responseTimeHistogram = meter.CreateHistogram<double>("http.response.time");

// Perform work
var watch = System.Diagnostics.Stopwatch.StartNew();
await Task.Delay(1_000);
watch.Stop();

// Record measurements
responseTimeHistogram.Record(watch.ElapsedMilliseconds, new("method", "GET"), new("status_code", "200"));
```
{% /if %}

{% if equals($prog_lang, "node_js") %}
```javascript
const { metrics } = require('@opentelemetry/api');

const meter = metrics.getMeter('my-service', '1.0.0');

// Histogram - distribution of values
const durationHistogram = meter.createHistogram('http.duration', {
  description: 'HTTP request duration',
  unit: 'ms'
});
durationHistogram.record(145, { route: '/api/users' });
```
{% /if %}

{% if equals($prog_lang, "python") %}
```python
import os
os.environ["DD_METRICS_OTEL_ENABLED"] = "true"
import ddtrace.auto # This must be imported before opentelemetry
from opentelemetry import metrics
import time

# ddtrace automatically configures the MeterProvider
meter = metrics.get_meter(__name__)

# Histogram - distribution of values
histogram = meter.create_histogram(
    name="http.request_duration",
    description="HTTP request duration",
    unit="ms"
)

start_time = time.time()
# ... simulate work ...
time.sleep(0.05)
end_time = time.time()

duration = (end_time - start_time) * 1000 # convert to milliseconds
histogram.record(duration, {"method": "POST", "route": "/api/users"})
```
{% /if %}

{% if equals($prog_lang, "ruby") %}
```ruby
require 'opentelemetry/api'
require 'time'

# dd-trace-rb automatically configures the MeterProvider
meter = OpenTelemetry.meter_provider.meter('my-service', '1.0.0')

# Histogram - distribution of values
histogram = meter.create_histogram('http.request_duration',
  description: 'HTTP request duration',
  unit: 'ms'
)

start_time = Time.now
# ... simulate work ...
sleep(0.05)
end_time = Time.now

duration = (end_time - start_time) * 1000 # convert to milliseconds
histogram.record(duration, attributes: { 'method' => 'POST', 'route' => '/api/users' })
```
{% /if %}

{% if equals($prog_lang, "go") %}
```go
import (
    "context"
    "time"

    "go.opentelemetry.io/otel"
    otelmetric "go.opentelemetry.io/otel/metric"
    "go.opentelemetry.io/otel/attribute"
)

// Get a meter (assuming MeterProvider is already configured)
meter := otel.Meter("my-service")

// Create a histogram
histogram, _ := meter.Float64Histogram(
    "http.request_duration",
    otelmetric.WithDescription("HTTP request duration"),
    otelmetric.WithUnit("ms"),
)

// Measure request duration
start := time.Now()
// ... perform work ...
time.Sleep(50 * time.Millisecond)
duration := float64(time.Since(start).Nanoseconds()) / 1e6

histogram.Record(context.Background(), duration,
    attribute.String("method", "POST"),
    attribute.String("route", "/api/users"),
)
```
{% /if %}

{% if equals($prog_lang, "php") %}
```php
use OpenTelemetry\API\Globals;

// dd-trace-php automatically configures the MeterProvider
$meter = Globals::meterProvider()->getMeter('my-service');
$histogram = $meter->createHistogram('http.request_duration', 'ms', 'HTTP request duration');

$start = microtime(true);
// ... perform work ...
usleep(50000);
$duration = (microtime(true) - $start) * 1000;

$histogram->record($duration, ['method' => 'POST', 'route' => '/api/users']);
```
{% /if %}

{% if equals($prog_lang, "rust") %}
```rust
use opentelemetry::global;
use opentelemetry::KeyValue;
use std::time::Instant;

// Get a meter (assuming MeterProvider is already configured)
let meter = global::meter("my-service");
let histogram = meter.f64_histogram("http.request_duration").build();

// Measure request duration
let start = Instant::now();
// ... perform work ...
std::thread::sleep(std::time::Duration::from_millis(50));
let duration = start.elapsed().as_secs_f64() * 1000.0;

histogram.record(duration, &[
    KeyValue::new("method", "POST"),
    KeyValue::new("route", "/api/users"),
]);
```
{% /if %}

{% if equals($prog_lang, "java") %}
```java
import io.opentelemetry.api.GlobalOpenTelemetry;
import io.opentelemetry.api.common.Attributes;
import io.opentelemetry.api.metrics.DoubleHistogram;
import io.opentelemetry.api.metrics.Meter;

// Define a meter
Meter meter = GlobalOpenTelemetry.get().getMeter("MyService");

// Create a histogram instrument
DoubleHistogram histogram = meter.histogramBuilder("http.response.time").build();

// Perform work
// ...

// Record measurements
histogram.record(duration, Attributes.builder().put("method", "GET").put("status_code", "200").build());
```
{% /if %}

{% if includes($prog_lang, ["node_js", "python", "java"]) %}

### Shut down metrics in short-lived processes

Before a short-lived process exits, stop recording metrics, then shut down the meter provider to export any pending metrics. This applies only when metrics are enabled.

{% if equals($prog_lang, "node_js") %}
Requires `dd-trace` 5.127.0 or later on the 5.x release line, or 6.16.0 or later. Wait for the callback before the process exits. The callback receives `null` on success or an error on failure.

```javascript
const { metrics } = require('@opentelemetry/api');

metrics.getMeterProvider().shutdown((error) => {
  if (error) console.error('Failed to shut down metrics', error);
});
```

For TypeScript, cast the provider before calling `shutdown`:

```typescript
import { metrics } from '@opentelemetry/api';
import type { opentelemetry as DatadogOpenTelemetry } from 'dd-trace';

const meterProvider = metrics.getMeterProvider() as ReturnType<typeof metrics.getMeterProvider> &
  DatadogOpenTelemetry.MeterProvider;

meterProvider.shutdown((error) => {
  if (error) console.error('Failed to shut down metrics', error);
});
```

The Datadog provider has no separate force-flush method.
{% /if %}

{% if equals($prog_lang, "python") %}
Call the OpenTelemetry SDK provider's `shutdown` method:

```python
from opentelemetry import metrics

meter_provider = metrics.get_meter_provider()
meter_provider.shutdown(timeout_millis=10_000)
```

To export without shutting down, call `meter_provider.force_flush(timeout_millis=10_000)` instead.
{% /if %}

{% if equals($prog_lang, "java") %}
Requires `dd-trace-java` 1.68.0 or later. The Datadog provider implements `java.io.Closeable`:

```java
import io.opentelemetry.api.GlobalOpenTelemetry;
import java.io.Closeable;
import java.io.IOException;

try {
    ((Closeable) GlobalOpenTelemetry.get().getMeterProvider()).close();
} catch (IOException e) {
    throw new IllegalStateException("Failed to close metrics", e);
}
```

`close()` exports pending metrics and shuts down the exporter. It waits up to 10 seconds, and returns early if the thread is interrupted. It doesn't report whether the export succeeded. There is no separate force-flush method.
{% /if %}

{% /if %}

## Supported configuration

To enable this feature, you must set `DD_METRICS_OTEL_ENABLED=true`.

All OTLP exporter settings (such as endpoints, protocols, and timeouts), resource attributes, and temporality preferences are configured using a shared set of OpenTelemetry environment variables.

{% if equals($prog_lang, "rust") %}
### Transport features

The default feature includes gRPC transport. Additional transport options:

- For gRPC transport: `features = ["metrics-grpc"]` (default)
- For HTTP transport: `features = ["metrics-http"]`

**Note**: HTTP/JSON protocol is not supported. Use `grpc` or `http/protobuf` protocols only.
{% /if %}

For a complete list of all shared OTLP environment variables, see [OpenTelemetry Environment Variables Interoperability][204].

## Migrate from other setups

### Existing OTel setup

If you are already using the OpenTelemetry SDK with a manual OTLP exporter configuration, follow these steps to migrate:

{% if equals($prog_lang, "dot_net") %}
1. Add the Datadog SDK (`dd-trace-dotnet`) to your project and enable its instrumentation.
2. Remove any code that manually configures the `OtlpExporter` for metrics. The DDOT SDK handles this configuration automatically.
3. Remove the `OpenTelemetry` and `OpenTelemetry.Exporter.OpenTelemetryProtocol` packages from your project's dependencies.
4. Apply the DDOT SDK configuration and set `OTEL_EXPORTER_OTLP_ENDPOINT` to your OpenTelemetry Collector. See [Enable OTLP export and OpenTelemetry semantics][500].
{% /if %}

{% if equals($prog_lang, "node_js") %}
1. Add the Datadog SDK (`dd-trace`) to your project and enable its instrumentation.
2. Remove any code that manually configures the `OTLPMetricsExporter`. The DDOT SDK handles this configuration automatically.
3. Remove the `@opentelemetry/sdk-node` and `@opentelemetry/exporter-otlp` packages from your project's dependencies.
4. Apply the DDOT SDK configuration and set `OTEL_EXPORTER_OTLP_ENDPOINT` to your OpenTelemetry Collector. See [Enable OTLP export and OpenTelemetry semantics][500].
{% /if %}

{% if equals($prog_lang, "python") %}
1. Add the Datadog SDK (`dd-trace-py`) to your project and enable its instrumentation (for example, `ddtrace-run`).
2. Remove any code that manually configures the `OTLPMetricsExporter`. The DDOT SDK handles this configuration automatically.
3. Apply the DDOT SDK configuration and set `OTEL_EXPORTER_OTLP_ENDPOINT` to your OpenTelemetry Collector. See [Enable OTLP export and OpenTelemetry semantics][500].
{% /if %}

{% if equals($prog_lang, "ruby") %}
1. Add the Datadog SDK (`datadog`) to your project and enable its instrumentation.
2. Remove any code that manually configures the `OTLPMetricsExporter`. The Datadog SDK handles this configuration automatically.
3. Set the `DD_METRICS_OTEL_ENABLED=true` environment variable.

{% alert level="warning" %}
Runtime and trace metrics continue to be submitted using StatsD. Only custom metrics created through the OpenTelemetry Metrics API are sent using OTLP. The `dd-trace-rb` implementation supports exporting OTLP metrics exclusively to a Datadog Agent or OpenTelemetry Collector. Multiple exporters are not supported.
{% /alert %}
{% /if %}

{% if equals($prog_lang, "go") %}
1. Add the Datadog SDK (`dd-trace-go/v2`) to your project and enable its instrumentation.
2. Remove any code that manually configures the `OTLPMetricsExporter`. The DDOT SDK handles this configuration automatically.
3. Apply the DDOT SDK configuration and set `OTEL_EXPORTER_OTLP_ENDPOINT` to your OpenTelemetry Collector. See [Enable OTLP export and OpenTelemetry semantics][500].

{% alert level="warning" %}
With DDOT SDKs, runtime metrics are exported over OTLP for [supported versions][504], and trace metrics are computed from spans in your OpenTelemetry Collector, for example with the Datadog Connector. The `dd-trace-go` implementation exports OTLP metrics to a single destination. Multiple exporters are not supported.
{% /alert %}
{% /if %}

{% if equals($prog_lang, "php") %}
1. Install the Datadog PHP SDK following the [official installation instructions][400].
2. Remove any code that manually configures the OTLP exporter. The Datadog SDK handles this configuration automatically.
3. Set the `DD_METRICS_OTEL_ENABLED=true` environment variable.
{% /if %}

{% if equals($prog_lang, "rust") %}
1. Add the Datadog SDK (`datadog-opentelemetry`) to your project and enable its instrumentation.
2. Remove any code that manually configures the `OTLPMetricsExporter`. The Datadog SDK handles this configuration automatically.
3. Set the `DD_METRICS_OTEL_ENABLED=true` environment variable.

{% alert level="warning" %}
Runtime and trace metrics continue to be submitted using StatsD. Only custom metrics created through the OpenTelemetry Metrics API are sent using OTLP. The `datadog-opentelemetry` implementation supports exporting OTLP metrics exclusively to a Datadog Agent or OpenTelemetry Collector. Multiple exporters are not supported.
{% /alert %}
{% /if %}

{% if equals($prog_lang, "java") %}
1. Add the Datadog SDK (`dd-trace-java`) to your project and [enable its instrumentation][207].
2. Make sure you only depend on the OpenTelemetry API (and not the OpenTelemetry SDK).
3. Apply the DDOT SDK configuration and set `OTEL_EXPORTER_OTLP_ENDPOINT` to your OpenTelemetry Collector. See [Enable OTLP export and OpenTelemetry semantics][500].

{% alert level="warning" %}
With DDOT SDKs, runtime metrics are exported over OTLP for [supported versions][504], and trace metrics are computed from spans in your OpenTelemetry Collector, for example with the Datadog Connector.
{% /alert %}
{% /if %}

### Existing DogStatsD setup

If you are currently using the Datadog DogStatsD client and want to migrate to the OpenTelemetry Metrics API, you need to update your instrumentation code. The main difference is that OTel metrics are configured using environment variables rather than code, and you create `Instrument` objects first.

## Troubleshooting

- Verify `DD_METRICS_OTEL_ENABLED` is set to `true`.
- Verify that your OTLP destination is configured correctly to receive metrics.
{% if includes($prog_lang, ["dot_net", "node_js", "python", "go", "java"]) %}
- Verify that your OpenTelemetry Collector has an OTLP receiver on port 4317 or 4318 and a metrics pipeline that exports to Datadog.
{% /if %}
{% if includes($prog_lang, ["ruby", "php", "rust"]) %}
- If you are sending data to the Datadog Agent, verify OTLP ingestion is enabled. See [Enabling OTLP Ingestion on the Datadog Agent][205] for details.
{% /if %}
{% if equals($prog_lang, "dot_net") %}
- Verify Datadog automatic instrumentation is active. This feature relies on Datadog's automatic instrumentation to function. Verify you have completed all setup steps to enable the .NET instrumentation hooks, as these are required to intercept the metric data.
- If, after removing the OpenTelemetry SDK packages, your application fails to compile due to missing APIs in the [System.Diagnostics.Metrics namespace][206], you must update your application by either adding a direct NuGet package reference to `System.Diagnostics.DiagnosticSource` or upgrading the version of .NET. See [.NET version and instrument support](#net-version-and-instrument-support) for more information.
{% /if %}
{% if equals($prog_lang, "node_js") %}
- Verify `dd-trace` is initialized first. The Datadog SDK must be initialized at the top of your application, *before* any other modules are imported.
- Verify `@opentelemetry/api` is installed. The Node.js SDK requires this API package.
{% /if %}
{% if equals($prog_lang, "python") %}
- Verify `opentelemetry-sdk` is installed. The Python SDK requires `opentelemetry-sdk` and `opentelemetry-exporter-otlp` to be installed in your Python environment.
- Verify that you are running your application with `ddtrace-run` (or have imported and initialized `ddtrace` manually).
{% /if %}
{% if equals($prog_lang, "ruby") %}
- Verify required gems (`opentelemetry-metrics-sdk` and `opentelemetry-exporter-otlp-metrics`) are installed in your Ruby environment.
- Verify `Datadog.configure` is called before `OpenTelemetry::SDK.configure`. The Datadog SDK must be configured first to properly set up the meter provider.
{% /if %}
{% if equals($prog_lang, "go") %}
- Verify `DD_METRICS_OTEL_ENABLED=true` is set. Metrics are disabled by default in dd-trace-go.
- Verify the Datadog SDK is imported: `import "github.com/DataDog/dd-trace-go/v2/ddtrace/opentelemetry/metric"`
{% /if %}
{% if equals($prog_lang, "php") %}
- Verify OpenTelemetry SDK version. Version 1.0.0 or later is required.
- Verify `open-telemetry/exporter-otlp` package is installed.
- Verify `DD_METRICS_OTEL_ENABLED=true` is set before your application starts.
- Enable debug logging with `DD_TRACE_DEBUG=true` to see detailed logs.
{% /if %}
{% if equals($prog_lang, "rust") %}
- Verify that a transport feature (`metrics-grpc` or `metrics-http`) is enabled in your Cargo.toml file, depending on your protocol choice.
- Check protocol configuration. Only `grpc` and `http/protobuf` protocols are supported. HTTP/JSON is not supported.
- Verify `DD_METRICS_OTEL_ENABLED=true` is set before initializing the meter provider.
{% /if %}
{% if equals($prog_lang, "java") %}
- Verify the `dd-trace-java` javaagent is running. The javaagent registers itself as the global OTel MeterProvider at startup; without it, OTel API calls fall through to no-op providers and no data is sent.
{% /if %}

{% if equals($prog_lang, "dot_net") %}
### .NET version and instrument support

Support for specific OpenTelemetry metric instruments is dependent on your .NET runtime version or the version of the `System.Diagnostics.DiagnosticSource` NuGet package you have installed.

Here is the minimum version required for each instrument type:

- **.NET 6+** (or `System.Diagnostics.DiagnosticSource` v6.0.0) supports:
  - `Counter`
  - `Histogram`
  - `ObservableCounter`
  - `ObservableGauge`

- **.NET 7+** (or `System.Diagnostics.DiagnosticSource` v7.0.0) supports:
  - `UpDownCounter`
  - `ObservableUpDownCounter`

- **.NET 9+** (or `System.Diagnostics.DiagnosticSource` v9.0.0) supports:
  - `Gauge`
{% /if %}

{% /if %}
<!-- End metrics support check -->

{% /if %}
<!-- END METRICS CONTENT -->

<!-- ============================================== -->
<!-- LOGS CONTENT -->
<!-- ============================================== -->

{% if equals($platform, "logs") %}

<!-- Show content only for languages that support logs -->
{% if includes($prog_lang, ["dot_net", "node_js", "python", "go", "rust", "java", "ruby", "php"]) %}

## Overview

Use the OpenTelemetry Logs API with DDOT SDKs and Datadog SDKs to send custom application logs. This is an alternative to Datadog's traditional log injection.

<!-- Native implementation (.NET, Node.js, Go, Java) -->
{% if includes($prog_lang, ["dot_net", "node_js", "go", "java"]) %}

The SDK provides a native implementation of the OpenTelemetry API. This means you can write code against the standard OTel interfaces without needing the official OpenTelemetry SDK.

{% alert level="info" %}
You should not install the official OpenTelemetry SDK or any OTLP Exporter packages. The DDOT SDK provides this functionality. Installing both can lead to runtime conflicts and duplicate data.
{% /alert %}
{% /if %}

<!-- Native implementation (Rust) -->
{% if equals($prog_lang, "rust") %}

The Datadog SDK provides a native implementation of the OpenTelemetry API. This means you can write code against the standard OTel interfaces without needing the official OpenTelemetry SDK.

{% alert level="info" %}
You should not install the official OpenTelemetry SDK or any OTLP Exporter packages. The Datadog SDK provides this functionality. Installing both can lead to runtime conflicts and duplicate data.
{% /alert %}
{% /if %}

<!-- Exporter-based implementation (Python) -->
{% if equals($prog_lang, "python") %}

This approach works with the existing OpenTelemetry SDK. When you enable this feature, the DDOT SDK detects the OTel SDK and configures its OTLP exporter to send logs to your OpenTelemetry Collector.
{% /if %}

<!-- Exporter-based implementation (Ruby, PHP) -->
{% if includes($prog_lang, ["ruby", "php"]) %}

This approach works with the existing OpenTelemetry SDK. When you enable this feature, the Datadog SDK detects the OTel SDK and configures its OTLP exporter to send logs to the Datadog Agent.
{% /if %}

{% if equals($prog_lang, "ruby") %}
{% alert level="warning" %}
The Datadog SDK does not capture Ruby's built-in `Logger`. You must emit logs with the OpenTelemetry Logs API through `OpenTelemetry.logger_provider` and `on_emit`.
{% /alert %}
{% /if %}

## Prerequisites

{% if equals($prog_lang, "dot_net") %}
- **Datadog SDK**: `dd-trace-dotnet` version [3.31.0][301] or later.
{% /if %}
{% if equals($prog_lang, "node_js") %}
- **Datadog SDK**: `dd-trace-js` version 5.73.0 or later.
- **OpenTelemetry Logs API**: The `@opentelemetry/api-logs` package is required, in a version from `v0.200.0` up to `v1.0`.

{% alert level="warning" %}
The `@opentelemetry/api-logs` package is still experimental, and version 1.0 has not yet been released. New versions of this package may introduce breaking changes that affect compatibility.

If you encounter an issue after upgrading `@opentelemetry/api-logs`, [open an issue in the `dd-trace-js` repository](https://github.com/DataDog/dd-trace-js/issues).
{% /alert %}
{% /if %}
{% if equals($prog_lang, "python") %}
- **Datadog SDK**: `dd-trace-py` version 3.18.0 or later.
{% /if %}
{% if equals($prog_lang, "go") %}
- **Datadog SDK**: `dd-trace-go` version 2.5.0 or later.
- **OpenTelemetry Go SDK**: `go.opentelemetry.io/otel/log` version 0.13.0 or later (provided automatically by the Datadog SDK).
{% /if %}
{% if equals($prog_lang, "rust") %}
- **Datadog SDK**: `datadog-opentelemetry` crate version 0.2.1 or later.
- **Rust**: MSRV 1.84.1 or later.
- **OpenTelemetry Rust SDK**: The SDK provides the logs implementation automatically.
{% /if %}
{% if equals($prog_lang, "java") %}
- **Datadog SDK**: `dd-trace-java` version 1.62.0 or later.


- **OpenTelemetry API**: `opentelemetry-api` version 1.27.0 (the version that introduced the stable Logs API) or later.
{% /if %}
{% if equals($prog_lang, "ruby") %}
- **Datadog SDK**: `datadog` gem version 2.34.0 or later.
- **OpenTelemetry Logs SDK**: `opentelemetry-logs-sdk` version 0.1 or later.
- **OpenTelemetry OTLP Logs Exporter**: `opentelemetry-exporter-otlp-logs` version 0.1 or later.

{% alert level="warning" %}
If you run Ruby 3.1 or 3.2, pin `opentelemetry-logs-sdk` to `~> 0.4`. Version 0.5.0 and later require Ruby 3.3 or later.
{% /alert %}
{% /if %}
{% if equals($prog_lang, "php") %}
- **Datadog SDK**: dd-trace-php version 1.20.0 or later.
- **OpenTelemetry PHP SDK**: Version 1.0.0 or later (`open-telemetry/sdk`).
- **OpenTelemetry OTLP Exporter**: The OTLP exporter package (`open-telemetry/exporter-otlp`).
- **Monolog bridge** (optional, for PSR-3 and Monolog interoperability): `open-telemetry/opentelemetry-logger-monolog` version 1.0.0 or later.
{% /if %}
{% if includes($prog_lang, ["dot_net", "node_js", "python", "go", "java"]) %}
- **OTLP export**: OTLP export requires the DDOT SDK versions listed in [Language support][501].
- **An OpenTelemetry Collector**: Datadog recommends the [DDOT Collector][502]. DDOT SDKs also work well with the [upstream OpenTelemetry Collector][503]. The Collector must listen on port 4317 (gRPC) or 4318 (HTTP) to receive OTel logs.
{% /if %}
{% if includes($prog_lang, ["ruby", "php", "rust"]) %}
- **An OTLP-compatible destination**: You must have a destination (Datadog Agent or OpenTelemetry Collector) listening on ports 4317 (gRPC) or 4318 (HTTP) to receive OTel logs.
{% /if %}

## Setup

Follow these steps to enable OTel Logs API support in your application.

{% if equals($prog_lang, "dot_net") %}
1. Install the Datadog SDK. Follow the installation steps for your runtime:
   - [.NET Framework][202]
   - [.NET Core][203]
2. Apply the DDOT SDK configuration and send telemetry to your OpenTelemetry Collector by setting the following environment variables:
    ```sh
    export OTEL_TRACES_EXPORTER=otlp
    export DD_TRACE_OTEL_ENABLED=true
    export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
    export DD_METRICS_OTEL_ENABLED=true
    export DD_LOGS_OTEL_ENABLED=true
    export OTEL_EXPORTER_OTLP_ENDPOINT=http://<collector-host>:4318
    ```
    For details, see [Enable OTLP export and OpenTelemetry semantics][500].
{% /if %}

{% if equals($prog_lang, "node_js") %}
1. Install the Datadog SDK:
    ```sh
    npm install dd-trace
    ```
2. Install the OpenTelemetry Logs API package:
    ```sh
    npm install @opentelemetry/api-logs
    ```
3. Apply the DDOT SDK configuration and send telemetry to your OpenTelemetry Collector by setting the following environment variables:
    ```sh
    export OTEL_TRACES_EXPORTER=otlp
    export DD_TRACE_OTEL_ENABLED=true
    export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
    export DD_METRICS_OTEL_ENABLED=true
    export DD_LOGS_OTEL_ENABLED=true
    export OTEL_EXPORTER_OTLP_ENDPOINT=http://<collector-host>:4318
    ```
    For details, see [Enable OTLP export and OpenTelemetry semantics][500].
4. Initialize the Datadog SDK (`dd-trace`) at the beginning of your application, before any other modules are imported:
    ```javascript
    // This must be the first line of your application
    require('dd-trace').init()

    // Other imports can follow
    const { logs } = require('@opentelemetry/api-logs')
    const express = require('express')
    ```
{% /if %}

{% if equals($prog_lang, "python") %}
1. Install the Datadog SDK:
    ```sh
    pip install ddtrace
    ```
2. Install the OTel SDK and Exporter:
    ```sh
    pip install opentelemetry-sdk opentelemetry-exporter-otlp>=1.15.0
    ```
3. Apply the DDOT SDK configuration and send telemetry to your OpenTelemetry Collector by setting the following environment variables:
    ```sh
    export OTEL_TRACES_EXPORTER=otlp
    export DD_TRACE_OTEL_ENABLED=true
    export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
    export DD_METRICS_OTEL_ENABLED=true
    export DD_LOGS_OTEL_ENABLED=true
    export OTEL_EXPORTER_OTLP_ENDPOINT=http://<collector-host>:4318
    ```
    For details, see [Enable OTLP export and OpenTelemetry semantics][500].
4. Run your application using `ddtrace-run`:
    ```sh
    ddtrace-run python my_app.py
    ```
    When enabled, `ddtrace` automatically detects the OTel packages and configures the `OTLPLogExporter` to send logs to your OpenTelemetry Collector.
{% /if %}

{% if equals($prog_lang, "go") %}
1. Install the Datadog SDK:
    ```sh
    go get github.com/DataDog/dd-trace-go/v2
    ```
2. Apply the DDOT SDK configuration and send telemetry to your OpenTelemetry Collector by setting the following environment variables:
    ```sh
    export OTEL_TRACES_EXPORTER=otlp
    export DD_TRACE_OTEL_ENABLED=true
    export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
    export DD_METRICS_OTEL_ENABLED=true
    export DD_LOGS_OTEL_ENABLED=true
    export OTEL_EXPORTER_OTLP_ENDPOINT=http://<collector-host>:4318
    ```
    For details, see [Enable OTLP export and OpenTelemetry semantics][500].
3. Initialize the logger provider in your application:
    ```go
    import (
        "context"
        "log/slog"
        
        "github.com/DataDog/dd-trace-go/v2/ddtrace/opentelemetry/log"
        "go.opentelemetry.io/otel"
        otellog "go.opentelemetry.io/otel/log"
    )

    // Initialize the global logger provider
    err := log.InitGlobalLoggerProvider(context.Background())
    if err != nil {
        panic(err)
    }

    // Set as global logger provider
    otel.SetLoggerProvider(log.GetGlobalLoggerProvider())

    // Your application code here...

    // Shutdown to flush remaining logs
    defer log.ShutdownGlobalLoggerProvider(context.Background())
    ```
{% /if %}

{% if equals($prog_lang, "rust") %}
1. Add the Datadog SDK to your `Cargo.toml`:
    ```toml
    [dependencies]
    datadog-opentelemetry = { version = "0.3.0", features = ["logs-grpc"] }
    opentelemetry = { version = "0.31", features = ["logs"] }
    opentelemetry_sdk = { version = "0.31", features = ["logs"] }
    ```
    **Note**: Use `features = ["logs-http"]` if you prefer HTTP/protobuf transport instead of gRPC.
2. Enable OTel logs export by setting the following environment variable:
    ```sh
    export DD_LOGS_OTEL_ENABLED=true
    ```
3. Initialize the logger provider in your application:
    ```rust
    use opentelemetry::global;

    // Initialize logs with default configuration
    let logger_provider = datadog_opentelemetry::logs().init();
    
    // Set as global logger provider
    global::set_logger_provider(logger_provider.clone());

    // Your application code here...

    // Shutdown to flush remaining logs
    let _ = logger_provider.shutdown();
    ```
{% /if %}

{% if equals($prog_lang, "java") %}
1. Add the Datadog SDK (`dd-trace-java`) to your project and [enable its instrumentation][207].
2. Make sure you only depend on the OpenTelemetry API (and not the OpenTelemetry SDK).
3. Apply the DDOT SDK configuration and send telemetry to your OpenTelemetry Collector by setting the following environment variables:
   ```sh
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true
   export DD_LOGS_OTEL_ENABLED=true
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<collector-host>:4318
   ```
   For details, see [Enable OTLP export and OpenTelemetry semantics][500].
{% /if %}

{% if equals($prog_lang, "ruby") %}
1. Add the Datadog SDK and OTel gems:
    ```ruby
    # Add to your Gemfile
    gem 'datadog'
    gem 'opentelemetry-logs-sdk', '>= 0.1'
    gem 'opentelemetry-exporter-otlp-logs', '>= 0.1'
    ```
2. Install dependencies:
    ```sh
    bundle install
    ```
3. Enable OTel logs export by setting the following environment variable:
    ```sh
    export DD_LOGS_OTEL_ENABLED=true
    ```
4. Configure your application:
    ```ruby
    require 'opentelemetry/sdk'
    require 'datadog/opentelemetry'

    Datadog.configure do |c|
      # Configure Datadog settings here
    end

    # Call after Datadog.configure to initialize logs
    OpenTelemetry::SDK.configure
    ```
    When enabled, `datadog` automatically detects the OTel packages and configures the OTLP logs exporter to send logs to your OTLP destination.
{% /if %}

{% if equals($prog_lang, "php") %}
1. [Install the Datadog PHP SDK][400].
2. Install the required OpenTelemetry packages:
    ```sh
    composer require open-telemetry/sdk
    composer require open-telemetry/exporter-otlp
    ```
    To bridge a PSR-3 or Monolog logger to OTel logs, also install:
    ```sh
    composer require open-telemetry/opentelemetry-logger-monolog
    ```
3. Enable OTel logs export by setting the following environment variable:
    ```sh
    export DD_LOGS_OTEL_ENABLED=true
    ```
    Alternatively, enable OTel logs export in `php.ini`:
    ```ini
    datadog.logs_otel_enabled = true
    ```
4. Initialize the OpenTelemetry LoggerProvider. The Datadog SDK provides a default value for `OTEL_EXPORTER_OTLP_LOGS_ENDPOINT` derived from the Datadog Agent, but it does not build the `LoggerProvider` itself. Use one of the following approaches:

    **Option A: Opt in to the OpenTelemetry SDK autoloader.** Set the following environment variables before your application starts:
    ```sh
    export OTEL_PHP_AUTOLOAD_ENABLED=true
    export OTEL_LOGS_EXPORTER=otlp
    # If you are not also using OTel API support for traces or metrics, disable those exporters:
    export OTEL_TRACES_EXPORTER=none
    export OTEL_METRICS_EXPORTER=none
    ```
    The OpenTelemetry SDK builds the `LoggerProvider` and registers it as the global instance.

    **Option B: Wire the `LoggerProvider` in code.** Build the provider during your application bootstrap and register it on the global SDK:
    ```php
    use OpenTelemetry\API\Globals;
    use OpenTelemetry\SDK\Common\Attribute\Attributes;
    use OpenTelemetry\SDK\Common\Instrumentation\InstrumentationScopeFactory;
    use OpenTelemetry\SDK\Common\Time\ClockFactory;
    use OpenTelemetry\SDK\Logs\ExporterFactory;
    use OpenTelemetry\SDK\Logs\LoggerProvider;
    use OpenTelemetry\SDK\Logs\Processor\BatchLogRecordProcessor;
    use OpenTelemetry\SDK\Sdk;

    $exporter = (new ExporterFactory())->create();
    $processor = new BatchLogRecordProcessor($exporter, ClockFactory::getDefault());
    $loggerProvider = new LoggerProvider($processor, new InstrumentationScopeFactory(Attributes::factory()));

    Sdk::builder()
        ->setLoggerProvider($loggerProvider)
        ->setAutoShutdown(true)
        ->buildAndRegisterGlobal();
    ```
{% /if %}

## Examples

{% if equals($prog_lang, "dot_net") %}
### Standard logging {% #standard-logging-dotnet %}

```csharp
using Microsoft.Extensions.Logging;

// For a Console application, manually create a logger factory
using var loggerFactory = LoggerFactory.Create(builder =>
{
    builder.SetMinimumLevel(LogLevel.Debug);
});

// Get a logger instance
var logger = loggerFactory.CreateLogger<Program>();

// This log will be exported via OTLP
logger.LogInformation("This is a standard log message.");
```

### Trace and log correlation {% #trace-log-correlation-dotnet %}

This example shows how logs emitted within an active Datadog span are automatically correlated. If you are using the OTel Tracing API or built-in .NET Activity API to create spans, verify OTel Tracing API support is enabled by setting `DD_TRACE_OTEL_ENABLED=true`.

```csharp
using Microsoft.Extensions.Logging;
using System.Diagnostics;
using System.Threading.Tasks;

// For a Console application, manually create a logger factory
using var loggerFactory = LoggerFactory.Create(builder =>
{
    builder.SetMinimumLevel(LogLevel.Debug);
});

// Get a logger instance
var logger = loggerFactory.CreateLogger<Program>();

// Create an activity source
var activitySource = new ActivitySource("MyService", "1.0.0");

// Start an activity (span)
using (var activity = activitySource.StartActivity("do.work"))
{
    // This log is automatically correlated with the 'do.work' span
    logger.LogInformation("This log is correlated to the active span.");
    await Task.Delay(TimeSpan.FromMilliseconds(100));
    logger.LogWarning("So is this one.");
}
```
{% /if %}

{% if equals($prog_lang, "node_js") %}
### Emitting a log {% #emitting-log-nodejs %}

After the Datadog SDK is initialized, you can use the standard OpenTelemetry Logs API to get a logger and emit log records.

```javascript
// Tracer must be initialized first
require('dd-trace').init()

const { logs } = require('@opentelemetry/api-logs')
const logger = logs.getLogger('my-service', '1.0.0')

// Emit a log record
logger.emit({
  severityText: 'INFO',
  severityNumber: 9,
  body: `User clicked the checkout button.`,
  attributes: {
    'cart.id': 'c-12345',
    'user.id': 'u-54321'
  }
})
```

### Trace and log correlation {% #trace-log-correlation-nodejs %}

Trace and log correlation is automatic. When you emit a log using the OTel Logs API within an active Datadog trace, the `trace_id` and `span_id` are automatically added to the log record.

```javascript
// Tracer must be initialized first
require('dd-trace').init()

const { logs } = require('@opentelemetry/api-logs')
const express = require('express')

const app = express()
const logger = logs.getLogger('my-service', '1.0.0')

app.get('/api/users/:id', (req, res) => {
  // This log is automatically correlated with the 'express.request' span
  logger.emit({
    severityText: 'INFO',
    severityNumber: 9,
    body: `Processing user request for ID: ${req.params.id}`,
  })
  res.json({ id: req.params.id, name: 'John Doe' })
})

app.listen(3000)
```
{% /if %}

{% if equals($prog_lang, "python") %}
The Datadog SDK supports the OpenTelemetry Logs API for Python's built-in `logging` module. You do not need to change your existing logging code.

### Standard logging {% #standard-logging-python %}

This example shows a standard log message. With `DD_LOGS_OTEL_ENABLED=true`, this log is automatically captured, formatted as OTLP, and exported.

```python
import logging
import time

# Get a logger
logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)

# Add a handler to see logs in the console (optional)
handler = logging.StreamHandler()
logger.addHandler(handler)

# This log will be exported via OTLP
logger.info("This is a standard log message.")
```

### Trace and log correlation {% #trace-log-correlation-python %}

This example shows how logs emitted within an active Datadog span are automatically correlated.

```python
from ddtrace import tracer
import logging
import time

# Standard logging setup
logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)
handler = logging.StreamHandler()
handler.setFormatter(logging.Formatter('%(message)s'))
logger.addHandler(handler)

@tracer.wrap("do.work")
def do_work():
    # This log is automatically correlated with the 'do.work' span
    logger.info("This log is correlated to the active span.")
    time.sleep(0.1)
    logger.warning("So is this one.")

print("Starting work...")
do_work()
print("Work complete.")
```
{% /if %}

{% if equals($prog_lang, "go") %}
### Standard logging {% #standard-logging-go %}

After the Datadog SDK is initialized, you can use the standard OpenTelemetry Logs API to emit log records.

```go
import (
    "context"

    "github.com/DataDog/dd-trace-go/v2/ddtrace/opentelemetry/log"
    "go.opentelemetry.io/otel"
    otellog "go.opentelemetry.io/otel/log"
)

// Initialize the logger provider (typically done once at startup)
err := log.InitGlobalLoggerProvider(context.Background())
if err != nil {
    panic(err)
}
otel.SetLoggerProvider(log.GetGlobalLoggerProvider())

// Get a logger
logger := otel.GetLoggerProvider().Logger("my-service")

// Create and emit a log record
var logRecord otellog.Record
logRecord.SetBody(otellog.StringValue("User clicked the checkout button"))
logRecord.SetSeverity(otellog.SeverityInfo)
logRecord.SetSeverityText("INFO")
logRecord.AddAttributes(
    otellog.String("cart.id", "c-12345"),
    otellog.String("user.id", "u-54321"),
)

logger.Emit(context.Background(), logRecord)
```

### Trace and log correlation {% #trace-log-correlation-go %}

Trace and log correlation is automatic. When you emit a log using the OTel Logs API within an active Datadog trace, the `trace_id` and `span_id` are automatically added to the log record.

```go
import (
    "context"

    "github.com/DataDog/dd-trace-go/v2/ddtrace/opentelemetry/log"
    "go.opentelemetry.io/otel"
    otellog "go.opentelemetry.io/otel/log"
    "go.opentelemetry.io/otel/trace"
)

// Initialize logger (typically done once at startup)
err := log.InitGlobalLoggerProvider(context.Background())
if err != nil {
    panic(err)
}
otel.SetLoggerProvider(log.GetGlobalLoggerProvider())

// Get tracer and logger
tracer := otel.Tracer("my-service")
logger := otel.GetLoggerProvider().Logger("my-service")

// Start a span
ctx, span := tracer.Start(context.Background(), "process.user.request")
defer span.End()

// Create and emit a log record that will be automatically correlated with the active span
var logRecord otellog.Record
logRecord.SetBody(otellog.StringValue("Processing user request for ID: 12345"))
logRecord.SetSeverity(otellog.SeverityInfo)
logRecord.SetSeverityText("INFO")

logger.Emit(ctx, logRecord)
```
{% /if %}

{% if equals($prog_lang, "rust") %}
### Standard logging {% #standard-logging-rust %}

After the Datadog SDK is initialized, you can use the standard OpenTelemetry Logs API to emit log records.

```rust
use opentelemetry::global;
use opentelemetry::logs::{Logger, LogRecord, Severity};
use opentelemetry::KeyValue;

// Initialize logs (typically done once at startup)
let logger_provider = datadog_opentelemetry::logs().init();
global::set_logger_provider(logger_provider.clone());

// Get a logger
let logger = global::logger_provider().logger("my-service");

// Emit a log record
let mut log_record = LogRecord::default();
log_record.set_body("User clicked the checkout button".into());
log_record.set_severity_number(Severity::Info);
log_record.set_severity_text("INFO");
log_record.add_attribute(KeyValue::new("cart.id", "c-12345"));
log_record.add_attribute(KeyValue::new("user.id", "u-54321"));

logger.emit(log_record);
```

### Trace and log correlation {% #trace-log-correlation-rust %}

Trace and log correlation is automatic. When you emit a log using the OTel Logs API within an active Datadog trace, the `trace_id` and `span_id` are automatically added to the log record.

```rust
use opentelemetry::global;
use opentelemetry::logs::{Logger, LogRecord, Severity};
use opentelemetry::trace::{Tracer, TracerProvider};

// Initialize logs and traces (typically done once at startup)
let logger_provider = datadog_opentelemetry::logs().init();
global::set_logger_provider(logger_provider.clone());

// Get tracer and logger
let tracer = global::tracer("my-service");
let logger = global::logger_provider().logger("my-service");

// Start a span
let span = tracer.start("process.user.request");
let _guard = span.with_current_context();

// This log is automatically correlated with the active span
let mut log_record = LogRecord::default();
log_record.set_body("Processing user request for ID: 12345".into());
log_record.set_severity_number(Severity::Info);
log_record.set_severity_text("INFO");

logger.emit(log_record);
```
{% /if %}

{% if equals($prog_lang, "java") %}
### Emitting a log {% #emitting-log-java %}

After the Datadog SDK is initialized, you can use the standard OpenTelemetry Logs API to get a logger and emit log records.

```java
import io.opentelemetry.api.GlobalOpenTelemetry;
import io.opentelemetry.api.common.AttributeKey;
import io.opentelemetry.api.logs.Logger;
import io.opentelemetry.api.logs.Severity;

Logger logger = GlobalOpenTelemetry.get().getLogsBridge().get("my-service");

logger.logRecordBuilder()
    .setBody("User clicked the checkout button.")
    .setSeverity(Severity.INFO)
    .setSeverityText("INFO")
    .setAttribute(AttributeKey.stringKey("cart.id"), "c-12345")
    .setAttribute(AttributeKey.stringKey("user.id"), "u-54321")
    .emit();
```

### Trace and log correlation {% #trace-log-correlation-java %}

Trace and log correlation is automatic. When you emit a log using the OTel Logs API within an active Datadog trace, the `trace_id` and `span_id` are automatically added to the log record.

```java
import io.opentelemetry.api.GlobalOpenTelemetry;
import io.opentelemetry.api.logs.Logger;
import io.opentelemetry.api.logs.Severity;
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.Tracer;
import io.opentelemetry.context.Scope;

Tracer tracer = GlobalOpenTelemetry.getTracer("my-service");
Logger logger = GlobalOpenTelemetry.get().getLogsBridge().get("my-service");

Span span = tracer.spanBuilder("process.user.request").startSpan();
try (Scope scope = span.makeCurrent()) {
    // This log is automatically correlated with the active span
    logger.logRecordBuilder()
        .setBody("Processing user request for ID: 12345")
        .setSeverity(Severity.INFO)
        .setSeverityText("INFO")
        .emit();
} finally {
    span.end();
}
```
{% /if %}

{% if equals($prog_lang, "ruby") %}
After the Datadog SDK is initialized, use the OpenTelemetry Logs API to get a logger and emit log records.

### Emitting a log {% #emitting-log-ruby %}

```ruby
logger = OpenTelemetry.logger_provider.logger(name: 'my-service', version: '1.0.0')
logger.on_emit(
  severity_text: 'INFO',
  severity_number: 9,
  body: 'User clicked the checkout button.',
  attributes: {
    'cart.id' => 'c-12345',
    'user.id' => 'u-54321'
  }
)
```

### Trace and log correlation {% #trace-log-correlation-ruby %}

Trace and log correlation is automatic. When you emit a log using the OTel Logs API within an active Datadog trace, the `trace_id` and `span_id` are added to the log record.

```ruby
Datadog::Tracing.trace('do.work') do
  logger = OpenTelemetry.logger_provider.logger(name: 'my-service', version: '1.0.0')
  logger.on_emit(
    severity_text: 'INFO',
    severity_number: 9,
    body: 'This log is correlated to the active span.'
  )
  sleep 0.1
  logger.on_emit(
    severity_text: 'WARN',
    severity_number: 13,
    body: 'So is this one.'
  )
end
```
{% /if %}

{% if equals($prog_lang, "php") %}
After the Datadog SDK is initialized, use the OpenTelemetry Logs API to get a logger and emit log records.

### Emit a log {% #emitting-log-php %}

```php
use OpenTelemetry\API\Globals;
use OpenTelemetry\API\Logs\LogRecord;
use OpenTelemetry\API\Logs\Severity;

// dd-trace-php automatically configures the LoggerProvider
$logger = Globals::loggerProvider()->getLogger('my-service', '1.0.0');

$record = (new LogRecord('User clicked the checkout button.'))
    ->setSeverityNumber(Severity::INFO)
    ->setSeverityText('INFO')
    ->setAttributes([
        'cart.id' => 'c-12345',
        'user.id' => 'u-54321',
    ]);

$logger->emit($record);
```

### Bridge Monolog to OTel logs {% #monolog-bridge-php %}

To export logs written with Monolog through the OTel pipeline, attach the OpenTelemetry Monolog handler to your logger. When you attach this handler, the Datadog SDK skips its standard `dd.*` log injection on that logger. Trace correlation is instead carried in the OTLP log record's `trace_id` and `span_id` fields.

```php
use Monolog\Logger;
use OpenTelemetry\API\Globals;
use OpenTelemetry\Contrib\Logs\Monolog\Handler;

$loggerProvider = Globals::loggerProvider();
$handler = new Handler($loggerProvider, Logger::INFO);

$monolog = new Logger('my-service');
$monolog->pushHandler($handler);

$monolog->info('User clicked the checkout button.', [
    'cart.id' => 'c-12345',
    'user.id' => 'u-54321',
]);
```

Other Monolog handlers attached to the same logger continue to receive `dd.*` trace identifiers, so file or syslog output keeps its existing correlation behavior.

### Correlate traces and logs {% #trace-log-correlation-php %}

Trace and log correlation is automatic. When you emit a log using the OTel Logs API within an active Datadog trace, the `trace_id` and `span_id` are added to the log record. To create spans with the OpenTelemetry tracing API, also set `DD_TRACE_OTEL_ENABLED=true`.

```php
use OpenTelemetry\API\Globals;
use OpenTelemetry\API\Logs\LogRecord;
use OpenTelemetry\API\Logs\Severity;
use OpenTelemetry\API\Trace\SpanKind;

$tracer = Globals::tracerProvider()->getTracer('my-service');
$logger = Globals::loggerProvider()->getLogger('my-service');

$span = $tracer->spanBuilder('process.user.request')
    ->setSpanKind(SpanKind::KIND_SERVER)
    ->startSpan();
$scope = $span->activate();

try {
    // This log is automatically correlated with the active span
    $record = (new LogRecord('Processing user request for ID: 12345'))
        ->setSeverityNumber(Severity::INFO)
        ->setSeverityText('INFO');

    $logger->emit($record);
} finally {
    $scope->detach();
    $span->end();
}
```
{% /if %}

## Supported configuration

To enable this feature, you must set `DD_LOGS_OTEL_ENABLED=true`.

All OTLP exporter settings (such as endpoints, protocols, and timeouts), resource attributes, and batch processor settings are configured using a shared set of OpenTelemetry environment variables.

For a complete list of all shared OTLP environment variables, see [OpenTelemetry Environment Variables Interoperability][204].

## Migrate from other setups

### Existing OTel setup

If you are already using the OpenTelemetry SDK with a manual OTLP exporter configuration, follow these steps to migrate:

{% if equals($prog_lang, "dot_net") %}
1. Add the Datadog SDK (`dd-trace-dotnet`) to your project and enable its instrumentation.
2. Remove any code that manually configures the `OtlpExporter` for logs. The DDOT SDK handles this configuration automatically.
3. Remove the `OpenTelemetry` and `OpenTelemetry.Exporter.OpenTelemetryProtocol` packages from your project's dependencies.
4. Apply the DDOT SDK configuration and set `OTEL_EXPORTER_OTLP_ENDPOINT` to your OpenTelemetry Collector. See [Enable OTLP export and OpenTelemetry semantics][500].
{% /if %}

{% if equals($prog_lang, "node_js") %}
1. Remove the OTel SDK and OTLP Exporter packages:
    ```sh
    npm uninstall @opentelemetry/sdk-logs @opentelemetry/exporter-otlp-logs
    ```
2. Remove all manual OTel SDK initialization code (for example, `new LoggerProvider()`, `addLogRecordProcessor()`, `new OTLPLogExporter()`).
3. Install the Datadog SDK: `npm install dd-trace`
4. Keep the `@opentelemetry/api-logs` package.
5. Apply the DDOT SDK configuration, set `OTEL_EXPORTER_OTLP_ENDPOINT` to your OpenTelemetry Collector (see [Enable OTLP export and OpenTelemetry semantics][500]), and initialize `dd-trace` at the top of your application.

Your existing code that uses `logs.getLogger()` continues to work.
{% /if %}

{% if equals($prog_lang, "python") %}
1. Remove your manual setup code (for example, `LoggerProvider`, `BatchLogRecordProcessor`, and `OTLPLogExporter` instantiation).
2. Enable `ddtrace-run` auto-instrumentation for your application.
3. Apply the DDOT SDK configuration and set `OTEL_EXPORTER_OTLP_ENDPOINT` to your OpenTelemetry Collector. See [Enable OTLP export and OpenTelemetry semantics][500].

The DDOT SDK programmatically configures the OTel SDK for you.
{% /if %}

{% if equals($prog_lang, "go") %}
1. Add the Datadog SDK (`dd-trace-go/v2`) to your project and enable its instrumentation.
2. Remove any code that manually configures the `OTLPLogExporter`. The DDOT SDK handles this configuration automatically.
3. Remove manual `LoggerProvider` setup and replace with `log.InitGlobalLoggerProvider()`.
4. Apply the DDOT SDK configuration and set `OTEL_EXPORTER_OTLP_ENDPOINT` to your OpenTelemetry Collector. See [Enable OTLP export and OpenTelemetry semantics][500].
{% /if %}

{% if equals($prog_lang, "rust") %}
1. Add the Datadog SDK (`datadog-opentelemetry`) to your project and enable its instrumentation.
2. Remove any code that manually configures the `OTLPLogExporter`. The Datadog SDK handles this configuration automatically.
3. Replace manual logger provider setup with `datadog_opentelemetry::logs().init()`.
4. Set the `DD_LOGS_OTEL_ENABLED=true` environment variable.
{% /if %}

{% if equals($prog_lang, "java") %}
1. Add the Datadog SDK (`dd-trace-java`) to your project and [enable its instrumentation][207].
2. Make sure you only depend on the OpenTelemetry API (and not the OpenTelemetry SDK).
3. Apply the DDOT SDK configuration and set `OTEL_EXPORTER_OTLP_ENDPOINT` to your OpenTelemetry Collector. See [Enable OTLP export and OpenTelemetry semantics][500].
{% /if %}

{% if equals($prog_lang, "ruby") %}
1. Remove your manual setup code (for example, `LoggerProvider`, `BatchLogRecordProcessor`, and `OTLPLogExporter` instantiation).
2. Add the Datadog SDK (`datadog`) gem and call `Datadog.configure` before `OpenTelemetry::SDK.configure`.
3. Set the `DD_LOGS_OTEL_ENABLED=true` environment variable.

The Datadog SDK programmatically configures the OTel SDK for you.
{% /if %}

{% if equals($prog_lang, "php") %}
1. [Install the Datadog PHP SDK][400].
2. Remove any code that manually configures the OTLP logs endpoint. The Datadog SDK automatically registers the correct endpoint with the OpenTelemetry SDK.
3. Set `DD_LOGS_OTEL_ENABLED=true`.
{% /if %}

### Existing Datadog log injection

If you are using Datadog's traditional log injection (where `DD_LOGS_INJECTION=true` adds trace context to text logs) and the Datadog Agent to tail log files:

1. With DDOT SDKs, apply the DDOT SDK configuration (see [Enable OTLP export and OpenTelemetry semantics][500]). With the Datadog SDKs for Ruby, PHP, and Rust, set the `DD_LOGS_OTEL_ENABLED=true` environment variable.
2. The SDK automatically disables the old log injection style (`DD_LOGS_INJECTION`) to prevent duplicate trace metadata in your logs. Trace correlation is handled by the structured OTLP payload.
3. Send OTLP logs to your OpenTelemetry Collector. With the Datadog SDKs for Ruby, PHP, and Rust, you can also send them to the Datadog Agent, which must be configured to receive OTLP logs (version 7.48.0 or later).
4. Disable any file-based log collection for this service to avoid duplicate logs.

## Troubleshooting

- Verify `DD_LOGS_OTEL_ENABLED` is set to `true`.
- Verify that your OTLP destination is configured correctly to receive logs.
{% if includes($prog_lang, ["dot_net", "node_js", "python", "go", "java"]) %}
- Verify that your OpenTelemetry Collector has an OTLP receiver on port 4317 or 4318 and a logs pipeline that exports to Datadog.
{% /if %}
{% if includes($prog_lang, ["ruby", "php", "rust"]) %}
- If you are sending data to the Datadog Agent, verify OTLP ingestion is enabled. See [Enabling OTLP Ingestion on the Datadog Agent][205] for details.
{% /if %}
{% if equals($prog_lang, "dot_net") %}
- Verify Datadog automatic instrumentation is active. This feature relies on Datadog's automatic instrumentation to function. Verify you have completed all setup steps to enable the .NET instrumentation hooks, as these are required to intercept the log data.
{% /if %}
{% if equals($prog_lang, "node_js") %}
- Verify `dd-trace` is initialized first. The Datadog SDK must be initialized at the top of your application, *before* any other modules are imported.
- Verify `@opentelemetry/api-logs` is installed. The Node.js SDK requires this API package.
{% /if %}
{% if equals($prog_lang, "python") %}
- Verify `opentelemetry-sdk` is installed. The Python SDK requires `opentelemetry-sdk` and `opentelemetry-exporter-otlp` to be installed in your Python environment.
- Verify `ddtrace-run` is active. Verify that you are running your application with `ddtrace-run` (or have imported and initialized `ddtrace` manually).
{% /if %}
{% if equals($prog_lang, "go") %}
- Verify `DD_LOGS_OTEL_ENABLED=true` is set. Logs are disabled by default in dd-trace-go.
- Verify the Datadog SDK is imported and initialized: `import "github.com/DataDog/dd-trace-go/v2/ddtrace/opentelemetry/log"`
- Verify `log.InitGlobalLoggerProvider()` is called before using the logger.
{% /if %}
{% if equals($prog_lang, "rust") %}
- Verify `DD_LOGS_OTEL_ENABLED=true` is set. Logs are disabled by default.
- Verify that a transport feature (`logs-grpc` or `logs-http`) is enabled in your `Cargo.toml` file.
- Verify `datadog_opentelemetry::logs().init()` is called before using the logger.
- Check protocol configuration. Only `grpc` and `http/protobuf` protocols are supported. HTTP/JSON is not supported.
{% /if %}
{% if equals($prog_lang, "java") %}
- Verify the `dd-trace-java` javaagent is running. The javaagent registers itself as the global OTel LoggerProvider at startup; without it, OTel API calls fall through to no-op providers and no data is sent.
{% /if %}
{% if equals($prog_lang, "ruby") %}
- Verify required gems (`opentelemetry-logs-sdk` and `opentelemetry-exporter-otlp-logs`) are installed in your Ruby environment.
- Verify `Datadog.configure` is called before `OpenTelemetry::SDK.configure`.
- Verify you are using `OpenTelemetry.logger_provider`, not Ruby's stdlib `Logger` or `OpenTelemetry.logger`.
{% /if %}

{% if equals($prog_lang, "php") %}
- Verify that `open-telemetry/sdk` (1.0.0 or later) and `open-telemetry/exporter-otlp` are installed. 
- If `OpenTelemetry\API\Globals::loggerProvider()` returns a no-op provider, the `LoggerProvider` was never registered. Set `OTEL_PHP_AUTOLOAD_ENABLED=true` or register it manually: `Sdk::builder()->setLoggerProvider(...)->buildAndRegisterGlobal()`.
- If `OTEL_PHP_AUTOLOAD_ENABLED=true` activates trace or metric exporters you didn't intend, set `OTEL_TRACES_EXPORTER=none` and `OTEL_METRICS_EXPORTER=none`.
- If logs arrive but Monolog entries lack trace correlation, confirm the OpenTelemetry Monolog handler is attached to that logger.
{% /if %}

{% /if %}
<!-- End logs support check -->

{% /if %}
<!-- END LOGS CONTENT -->

<!-- ============================================== -->
<!-- GLOBAL LINK REFERENCES -->
<!-- ============================================== -->

<!-- Java traces -->
[100]: /tracing/setup/java/
[101]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/java/?tab=wget#compatibility
[102]: /tracing/glossary/#trace
[103]: https://opentelemetry.io/docs/specs/otel/trace/api/#add-events
[104]: https://opentelemetry.io/docs/specs/otel/trace/api/#record-exception
[105]: /tracing/trace_collection/trace_context_propagation/
[106]: /tracing/security
[107]: /tracing/guide/ignoring_apm_resources/

<!-- Python traces -->
[110]: /tracing/setup/python/

<!-- Node.js traces -->
[120]: /tracing/trace_collection/dd_libraries/nodejs#integration-instrumentation
[121]: https://opentelemetry.io/docs/instrumentation/js/automatic/

<!-- Go traces -->
[130]: https://opentelemetry.io/docs/instrumentation/go/manual/

<!-- Ruby traces -->
[140]: https://opentelemetry.io/docs/instrumentation/ruby/manual/
[141]: /tracing/trace_collection/dd_libraries/ruby#integration-instrumentation
[142]: https://opentelemetry.io/docs/languages/ruby/libraries/

<!-- .NET traces -->
[150]: https://opentelemetry.io/docs/instrumentation/net/manual/
[151]: /tracing/trace_collection/dd_libraries/dotnet-framework/#installation-and-getting-started
[152]: /tracing/trace_collection/dd_libraries/dotnet-core/#installation-and-getting-started
[153]: /tracing/trace_collection/single-step-apm/
[154]: https://opentelemetry.io/docs/instrumentation/net/libraries/

<!-- PHP traces -->
[160]: https://opentelemetry.io/docs/languages/php/instrumentation/#instrumentation-setup
[161]: https://opentelemetry.io/docs/instrumentation/php/manual/
[162]: /tracing/trace_collection/dd_libraries/php#getting-started

<!-- Rust traces -->
[170]: https://crates.io/crates/datadog-opentelemetry
[171]: /tracing/trace_collection/library_config/rust
[172]: /tracing/trace_collection/trace_context_propagation/?tab=rust

<!-- Metrics and logs shared -->
[200]: /extend/dogstatsd/
[201]: /tracing/metrics/runtime_metrics/
[202]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-framework/#install-the-sdk
[203]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core#install-the-sdk
[204]: /opentelemetry/config/environment_variable_support
[205]: /opentelemetry/setup/otlp_ingest_in_the_agent/?tab=host#enabling-otlp-ingestion-on-the-datadog-agent
[206]: https://learn.microsoft.com/en-us/dotnet/api/system.diagnostics.metrics
[207]: /tracing/trace_collection/dd_libraries/java/
[210]: /logs/log_collection/

<!-- .NET logs -->
[301]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v3.31.0

<!-- PHP metrics -->
[400]: /tracing/trace_collection/dd_libraries/php/#install-the-extension

[500]: /opentelemetry/instrument/ddot_sdks/#enable-otlp-trace-export
[501]: /opentelemetry/instrument/ddot_sdks/#language-support
[502]: /opentelemetry/setup/ddot_collector/
[503]: /opentelemetry/setup/collector_exporter/
[504]: /tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp

---
title: OpenTelemetry Metrics API
description: "Send custom application metrics with the OpenTelemetry Metrics API, with DDOT SDKs."
aliases:
  - /opentelemetry/instrument/api_support/dotnet/metrics
  - /opentelemetry/instrument/api_support/go/metrics
  - /opentelemetry/instrument/api_support/java/metrics
  - /opentelemetry/instrument/api_support/nodejs/metrics
  - /opentelemetry/instrument/api_support/php/metrics
  - /opentelemetry/instrument/api_support/python/metrics
  - /opentelemetry/instrument/api_support/ruby/metrics
  - /opentelemetry/instrument/api_support/rust/metrics
content_filters:
  - trait_id: prog_lang
    option_group_id: otel_api_support_language_options
    label: "Language"
further_reading:
    - link: '/opentelemetry/instrument/code_based_instrumentation/'
      text: 'Code-based instrumentation with the OpenTelemetry API'
      tag: 'Documentation'
    - link: '/opentelemetry/instrument/manually_managed_sdks/'
      text: 'Set up a DDOT SDK'
      tag: 'Documentation'
---

Select your language in the **Language** filter. The Datadog SDKs for Ruby, PHP, and Rust also support this API, but they aren't DDOT SDKs.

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
- **DDOT SDK**: `dd-trace-dotnet` version 3.55.0 or later.
{% /if %}
{% if equals($prog_lang, "node_js") %}
- **DDOT SDK**: `dd-trace-js` version 6.0.0 or later, or 5.110.0 or later on the v5 release line.
- **OpenTelemetry API**: `@opentelemetry/api` version 1.0.0 to 1.10.0. (The Datadog SDK provides the implementation for this API).
{% /if %}
{% if equals($prog_lang, "python") %}
- **DDOT SDK**: `dd-trace-py` version 4.17.0 or later.
{% /if %}
{% if equals($prog_lang, "ruby") %}
{% alert level="info" %}
The OpenTelemetry Metrics SDK for Ruby is currently in [alpha implementation](https://github.com/open-telemetry/opentelemetry-ruby/tree/main/metrics_sdk). Report issues with the SDK at [opentelemetry-ruby/issues](https://github.com/open-telemetry/opentelemetry-ruby/issues).
{% /alert %}
- **Datadog SDK**: `datadog` gem version 2.23.0 or later.
{% /if %}
{% if equals($prog_lang, "go") %}
- **DDOT SDK**: `dd-trace-go` version 2.12.0 or later.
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
- **DDOT SDK**: `dd-trace-java` version 1.68.0 or later.
{% /if %}
{% if includes($prog_lang, ["dot_net", "node_js", "python", "go", "java"]) %}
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
2. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505]. Its configuration includes `DD_METRICS_OTEL_ENABLED=true`, which the OpenTelemetry Metrics API needs.
{% /if %}

{% if equals($prog_lang, "node_js") %}
1. Install the Datadog SDK:
   ```sh
   npm install dd-trace
   ```
2. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505]. Its configuration includes `DD_METRICS_OTEL_ENABLED=true`, which the OpenTelemetry Metrics API needs.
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
3. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505]. Its configuration includes `DD_METRICS_OTEL_ENABLED=true`, which the OpenTelemetry Metrics API needs.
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
2. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505]. Its configuration includes `DD_METRICS_OTEL_ENABLED=true`, which the OpenTelemetry Metrics API needs.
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
3. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505]. Its configuration includes `DD_METRICS_OTEL_ENABLED=true`, which the OpenTelemetry Metrics API needs.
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

To move a service from an upstream OpenTelemetry SDK, see [Migrate an existing setup][506]. For this signal, if you configure the OTLP exporter in code, follow these steps:

{% if equals($prog_lang, "dot_net") %}
1. Add the Datadog SDK (`dd-trace-dotnet`) to your project and enable its instrumentation.
2. Remove any code that manually configures the `OtlpExporter` for metrics. The DDOT SDK handles this configuration automatically.
3. Remove the `OpenTelemetry` and `OpenTelemetry.Exporter.OpenTelemetryProtocol` packages from your project's dependencies.
4. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505].
{% /if %}

{% if equals($prog_lang, "node_js") %}
1. Add the Datadog SDK (`dd-trace`) to your project and enable its instrumentation.
2. Remove any code that manually configures the `OTLPMetricsExporter`. The DDOT SDK handles this configuration automatically.
3. Remove the `@opentelemetry/sdk-node` and `@opentelemetry/exporter-otlp` packages from your project's dependencies.
4. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505].
{% /if %}

{% if equals($prog_lang, "python") %}
1. Add the Datadog SDK (`dd-trace-py`) to your project and enable its instrumentation (for example, `ddtrace-run`).
2. Remove any code that manually configures the `OTLPMetricsExporter`. The DDOT SDK handles this configuration automatically.
3. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505].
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
3. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505].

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
3. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505].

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

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[200]: /extend/dogstatsd/
[201]: /tracing/metrics/runtime_metrics/
[202]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-framework/#install-the-sdk
[203]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core#install-the-sdk
[204]: /opentelemetry/instrument/configuration
[205]: /opentelemetry/setup/otlp_ingest_in_the_agent/?tab=host#enabling-otlp-ingestion-on-the-datadog-agent
[206]: https://learn.microsoft.com/en-us/dotnet/api/system.diagnostics.metrics
[207]: /tracing/trace_collection/dd_libraries/java/
[400]: /tracing/trace_collection/dd_libraries/php/#install-the-extension
[502]: /opentelemetry/setup/ddot_collector/
[503]: /opentelemetry/setup/collector_exporter/
[504]: /tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp
[505]: /opentelemetry/instrument/manually_managed_sdks/
[506]: /opentelemetry/instrument/migrate/

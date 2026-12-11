---
title: OpenTelemetry Logs API
description: "Send custom application logs with the OpenTelemetry Logs API, with DDOT SDKs."
aliases:
  - /opentelemetry/instrument/api_support/dotnet/logs
  - /opentelemetry/instrument/api_support/java/logs
  - /opentelemetry/instrument/api_support/nodejs/logs
  - /opentelemetry/instrument/api_support/php/logs
  - /opentelemetry/instrument/api_support/python/logs
  - /opentelemetry/instrument/api_support/ruby/logs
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
- **DDOT SDK**: `dd-trace-dotnet` version 3.55.0 or later.
{% /if %}
{% if equals($prog_lang, "node_js") %}
- **DDOT SDK**: `dd-trace-js` version 6.0.0 or later, or 5.110.0 or later on the v5 release line.
- **OpenTelemetry Logs API**: The `@opentelemetry/api-logs` package is required, in a version from `v0.200.0` up to `v1.0`.

{% alert level="warning" %}
The `@opentelemetry/api-logs` package is still experimental, and version 1.0 has not yet been released. New versions of this package may introduce breaking changes that affect compatibility.

If you encounter an issue after upgrading `@opentelemetry/api-logs`, [open an issue in the `dd-trace-js` repository](https://github.com/DataDog/dd-trace-js/issues).
{% /alert %}
{% /if %}
{% if equals($prog_lang, "python") %}
- **DDOT SDK**: `dd-trace-py` version 4.17.0 or later.
{% /if %}
{% if equals($prog_lang, "go") %}
- **DDOT SDK**: `dd-trace-go` version 2.12.0 or later.
- **OpenTelemetry Go SDK**: `go.opentelemetry.io/otel/log` version 0.13.0 or later (provided automatically by the Datadog SDK).
{% /if %}
{% if equals($prog_lang, "rust") %}
- **Datadog SDK**: `datadog-opentelemetry` crate version 0.2.1 or later.
- **Rust**: MSRV 1.84.1 or later.
- **OpenTelemetry Rust SDK**: The SDK provides the logs implementation automatically.
{% /if %}
{% if equals($prog_lang, "java") %}
- **DDOT SDK**: `dd-trace-java` version 1.68.0 or later.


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
2. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505], and set `DD_LOGS_OTEL_ENABLED=true`, which the OpenTelemetry Logs API needs. In .NET, it also exports the `ILogger` logs over OTLP: stop collecting them from the standard output, to avoid duplicates.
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
3. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505], and set `DD_LOGS_OTEL_ENABLED=true`, which the OpenTelemetry Logs API needs. In Node.js, it also turns off log injection (`DD_LOGS_INJECTION`), so the logs collected from the standard output lose their trace and span IDs.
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
3. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505], and set `DD_LOGS_OTEL_ENABLED=true`, which the OpenTelemetry Logs API needs. In Python, it also exports the `logging` logs over OTLP: stop collecting them from the standard output, to avoid duplicates.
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
2. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505], and set `DD_LOGS_OTEL_ENABLED=true`, which the OpenTelemetry Logs API needs.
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
3. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505], and set `DD_LOGS_OTEL_ENABLED=true`, which the OpenTelemetry Logs API needs.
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

To move a service from an upstream OpenTelemetry SDK, see [Migrate an existing setup][506]. For this signal, if you configure the OTLP exporter in code, follow these steps:

{% if equals($prog_lang, "dot_net") %}
1. Add the Datadog SDK (`dd-trace-dotnet`) to your project and enable its instrumentation.
2. Remove any code that manually configures the `OtlpExporter` for logs. The DDOT SDK handles this configuration automatically.
3. Remove the `OpenTelemetry` and `OpenTelemetry.Exporter.OpenTelemetryProtocol` packages from your project's dependencies.
4. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505].
{% /if %}

{% if equals($prog_lang, "node_js") %}
1. Remove the OTel SDK and OTLP Exporter packages:
    ```sh
    npm uninstall @opentelemetry/sdk-logs @opentelemetry/exporter-otlp-logs
    ```
2. Remove all manual OTel SDK initialization code (for example, `new LoggerProvider()`, `addLogRecordProcessor()`, `new OTLPLogExporter()`).
3. Install the Datadog SDK: `npm install dd-trace`
4. Keep the `@opentelemetry/api-logs` package.
5. Apply the DDOT SDK configuration, set `OTEL_EXPORTER_OTLP_ENDPOINT` to your OpenTelemetry Collector (see your [language page][505]), and initialize `dd-trace` at the top of your application.

Your existing code that uses `logs.getLogger()` continues to work.
{% /if %}

{% if equals($prog_lang, "python") %}
1. Remove your manual setup code (for example, `LoggerProvider`, `BatchLogRecordProcessor`, and `OTLPLogExporter` instantiation).
2. Enable `ddtrace-run` auto-instrumentation for your application.
3. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505].

The DDOT SDK programmatically configures the OTel SDK for you.
{% /if %}

{% if equals($prog_lang, "go") %}
1. Add the Datadog SDK (`dd-trace-go/v2`) to your project and enable its instrumentation.
2. Remove any code that manually configures the `OTLPLogExporter`. The DDOT SDK handles this configuration automatically.
3. Remove manual `LoggerProvider` setup and replace with `log.InitGlobalLoggerProvider()`.
4. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505].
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
3. Set up the DDOT SDK and its OTLP export to your OpenTelemetry Collector, as described on your [language page][505].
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

1. With DDOT SDKs, apply the DDOT SDK configuration (see your [language page][505]). With the Datadog SDKs for Ruby, PHP, and Rust, set the `DD_LOGS_OTEL_ENABLED=true` environment variable.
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

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[202]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-framework/#install-the-sdk
[203]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core#install-the-sdk
[204]: /opentelemetry/instrument/configuration
[205]: /opentelemetry/setup/otlp_ingest_in_the_agent/?tab=host#enabling-otlp-ingestion-on-the-datadog-agent
[207]: /tracing/trace_collection/dd_libraries/java/
[400]: /tracing/trace_collection/dd_libraries/php/#install-the-extension
[502]: /opentelemetry/setup/ddot_collector/
[503]: /opentelemetry/setup/collector_exporter/
[505]: /opentelemetry/instrument/manually_managed_sdks/
[506]: /opentelemetry/instrument/migrate/

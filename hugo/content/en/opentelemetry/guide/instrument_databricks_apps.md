---
title: Instrument Databricks Apps with OpenTelemetry
description: Instrument a Databricks App with the OpenTelemetry SDK to export traces, logs, and metrics over HTTPS to the Datadog OTLP intake endpoints.
further_reading:
- link: "/opentelemetry/setup/otlp_ingest/"
  tag: "Documentation"
  text: "Datadog OTLP Intake Endpoint"
- link: "/opentelemetry/guide/otlp_delta_temporality/"
  tag: "Documentation"
  text: "Producing Delta Temporality Metrics with OpenTelemetry"
- link: "/opentelemetry/correlate/logs_and_traces/"
  tag: "Documentation"
  text: "Correlate OpenTelemetry Traces and Logs"
- link: "/logs/log_configuration/indexes/"
  tag: "Documentation"
  text: "Log Indexes"
- link: "/getting_started/site/"
  tag: "Documentation"
  text: "Datadog Sites"
---

## Overview

Databricks Apps run in Databricks-managed serverless containers that do not support installing the Datadog Agent, custom Dockerfiles, or sidecar containers. To monitor a Databricks App in Datadog, instrument your application with the OpenTelemetry SDK and export traces, logs, and metrics over HTTPS (`http/protobuf`) directly to the [Datadog OTLP intake endpoints][1]:

- **Traces**: {{< region-param key="otlp_trace_endpoint" code="true" >}}
- **Logs**: {{< region-param key="otlp_logs_endpoint" code="true" >}}
- **Metrics**: {{< region-param key="otlp_metrics_endpoint" code="true" >}}

<div class="alert alert-info">
This guide follows the <strong>Custom</strong> <a href="/opentelemetry/compatibility/#support-levels">support level</a> and uses the upstream OpenTelemetry Python SDK with Datadog's direct OTLP intake endpoints. Leave Databricks built-in app telemetry disabled unless you explicitly configure dual export, because enabling it sets <code>OTEL_EXPORTER_OTLP_ENDPOINT</code> to a local gRPC endpoint.
</div>

## Prerequisites

- A [Datadog API key][2].
- A Databricks workspace with Databricks Apps enabled.
- Your Datadog API key stored in a Databricks secret scope and bound to the app as a [Databricks secret resource][3] with `READ` permission. Give the app resource a key (for example, `dd-api-key`) to reference in `app.yaml`.

<div class="alert alert-warning">
Databricks Apps executes commands in <code>app.yaml</code> without a shell and does not expand <code>${VAR}</code> syntax. Bind your Datadog API key as a secret resource and map it to an environment variable with <code>valueFrom</code> in <code>app.yaml</code>. Then read that environment variable in your application code.
</div>

## Network requirements

Databricks Apps run on Databricks serverless compute rather than classic clusters. Outbound network rules for classic clusters, including cluster-level HTTP or HTTPS proxies, might not apply to Databricks Apps.

If your workspace restricts serverless outbound traffic, update the workspace's [serverless network policy][4] to allow outbound HTTPS traffic on port `443` to `otlp.{{< region-param key="dd_site" >}}`. If your app installs Python packages at build time from `requirements.txt`, allow `pypi.org` and `files.pythonhosted.org` as well.

After updating the serverless network policy, restart or redeploy the app for the change to take effect. To troubleshoot blocked outbound connections, query the Databricks `system.access.outbound_network` table.

**Note**: Workspaces that block all public internet egress cannot export directly to `otlp.{{< region-param key="dd_site" >}}` without routing through an allowed internal OpenTelemetry Collector.

## Setup

The following Python example instruments a FastAPI Databricks App to send traces, correlated Python logs, and metrics to Datadog.

### 1. Add OpenTelemetry dependencies

Add the OpenTelemetry SDK, OTLP HTTP exporter, and instrumentation libraries to `requirements.txt`:

{{< code-block lang="text" filename="requirements.txt" >}}
fastapi>=0.115.0,<1.0.0
uvicorn[standard]>=0.30.0,<1.0.0
opentelemetry-api>=1.28.0,<2.0.0
opentelemetry-sdk>=1.28.0,<2.0.0
opentelemetry-exporter-otlp-proto-http>=1.28.0,<2.0.0
opentelemetry-instrumentation-fastapi
opentelemetry-instrumentation-logging
{{< /code-block >}}

If you also want to report container and process metrics, add `psutil>=6.0.0,<8.0.0`. See [Collect container and process metrics](#collect-container-and-process-metrics).

### 2. Configure `app.yaml`

Configure your app startup command and environment variables in `app.yaml`. Map your bound secret resource key to `DD_API_KEY` with `valueFrom`, and set your [Datadog site][5], service tags, and OpenTelemetry defaults:

```yaml
command:
  - "python"
  - "main.py"

env:
  - name: DD_API_KEY
    valueFrom: "<YOUR_SECRET_RESOURCE_KEY>" # For example: "dd-api-key"
  - name: DD_SITE
    value: "{{< region-param key="dd_site" >}}"
  - name: DD_SERVICE
    value: "<YOUR_SERVICE_NAME>"
  - name: DD_ENV
    value: "<YOUR_ENV>"
  - name: DD_VERSION
    value: "1.0.0"
  - name: OTEL_EXPORTER_OTLP_PROTOCOL
    value: "http/protobuf"
  - name: OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE
    value: "delta"
  - name: OTEL_TRACES_SAMPLER
    value: "always_on"
```

Replace the placeholders:

- `<YOUR_SECRET_RESOURCE_KEY>`: The app resource key assigned to your Databricks secret resource (not the underlying secret scope or secret key). See [Define environment variables in a Databricks app][6].
- `<YOUR_SERVICE_NAME>`: The service name to display in Datadog.
- `<YOUR_ENV>`: The deployment environment name (for example, `prod` or `staging`).

Databricks Apps injects `DATABRICKS_APP_NAME`, `DATABRICKS_WORKSPACE_ID`, and `DATABRICKS_APP_PORT` automatically at runtime. Do not define them in `app.yaml`. See [Databricks Apps environment][7].

### 3. Create the telemetry module

Create a `telemetry.py` module that configures traces, logs, and metrics exporters targeting `https://otlp.<DD_SITE>/v1/{traces,logs,metrics}`:

{{< code-block lang="python" filename="telemetry.py" >}}
import logging
import os

from opentelemetry import metrics, trace
from opentelemetry.exporter.otlp.proto.http.log_exporter import OTLPLogExporter
from opentelemetry.exporter.otlp.proto.http.metric_exporter import OTLPMetricExporter
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.instrumentation.logging.handler import LoggingHandler
from opentelemetry.logs import set_logger_provider
from opentelemetry.sdk.logs import LoggerProvider
from opentelemetry.sdk.logs.export import BatchLogRecordProcessor
from opentelemetry.sdk.metrics import (
    Counter,
    Histogram,
    MeterProvider,
    ObservableCounter,
    ObservableGauge,
    ObservableUpDownCounter,
    UpDownCounter,
)
from opentelemetry.sdk.metrics.export import (
    AggregationTemporality,
    PeriodicExportingMetricReader,
)
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.sdk.trace.sampling import ALWAYS_ON

DELTA_TEMPORALITY = {
    Counter: AggregationTemporality.DELTA,
    UpDownCounter: AggregationTemporality.CUMULATIVE,
    Histogram: AggregationTemporality.DELTA,
    ObservableCounter: AggregationTemporality.DELTA,
    ObservableUpDownCounter: AggregationTemporality.CUMULATIVE,
    ObservableGauge: AggregationTemporality.CUMULATIVE,
}

_tracer_provider = None
_logger_provider = None
_meter_provider = None


def init_telemetry() -> None:
    global _tracer_provider, _logger_provider, _meter_provider

    api_key = os.getenv("DD_API_KEY", "").strip()
    dd_site = os.getenv("DD_SITE", "datadoghq.com")
    otlp_base = f"https://otlp.{dd_site}"

    service = os.getenv("DD_SERVICE", os.getenv("DATABRICKS_APP_NAME", "databricks-app"))
    env = os.getenv("DD_ENV", "prod")
    version = os.getenv("DD_VERSION", "1.0.0")

    resource_attrs = {
        "service.name": service,
        "deployment.environment.name": env,
        "service.version": version,
    }
    if app_name := os.getenv("DATABRICKS_APP_NAME"):
        resource_attrs["databricks_app_name"] = app_name
    if workspace_id := os.getenv("DATABRICKS_WORKSPACE_ID"):
        resource_attrs["databricks_workspace_id"] = workspace_id

    resource = Resource.create(resource_attrs)

    # Use ALWAYS_ON so requests with an unsampled traceparent from the proxy are exported.
    _tracer_provider = TracerProvider(resource=resource, sampler=ALWAYS_ON)
    if api_key:
        span_exporter = OTLPSpanExporter(
            endpoint=f"{otlp_base}/v1/traces",
            headers={"dd-api-key": api_key, "compute_stats": "true"},
            timeout=10,
        )
        _tracer_provider.add_span_processor(BatchSpanProcessor(span_exporter))
    trace.set_tracer_provider(_tracer_provider)

    _logger_provider = LoggerProvider(resource=resource)
    if api_key:
        log_exporter = OTLPLogExporter(
            endpoint=f"{otlp_base}/v1/logs",
            headers={"dd-api-key": api_key},
            timeout=10,
        )
        _logger_provider.add_log_record_processor(BatchLogRecordProcessor(log_exporter))
    set_logger_provider(_logger_provider)

    root_logger = logging.getLogger()
    root_logger.setLevel(logging.INFO)
    root_logger.addHandler(
        LoggingHandler(level=logging.INFO, logger_provider=_logger_provider)
    )

    readers = []
    if api_key:
        metric_exporter = OTLPMetricExporter(
            endpoint=f"{otlp_base}/v1/metrics",
            headers={"dd-api-key": api_key},
            preferred_temporality=DELTA_TEMPORALITY,
            timeout=10,
        )
        readers.append(
            PeriodicExportingMetricReader(metric_exporter, export_interval_millis=15000)
        )
    _meter_provider = MeterProvider(resource=resource, metric_readers=readers)
    metrics.set_meter_provider(_meter_provider)


def shutdown_telemetry() -> None:
    for provider in (_tracer_provider, _logger_provider, _meter_provider):
        if provider:
            provider.shutdown()
{{< /code-block >}}

### 4. Instrument the application and entry point

Initialize telemetry before instrumenting FastAPI, and shut down all three providers in the FastAPI lifespan hook so buffered telemetry flushes before Databricks Apps terminates the container (15 seconds after `SIGTERM`):

{{< code-block lang="python" filename="app.py" >}}
from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI
from opentelemetry import metrics
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor

from telemetry import init_telemetry, shutdown_telemetry

init_telemetry()
logger = logging.getLogger("databricks_app")
meter = metrics.get_meter("databricks_app")
request_counter = meter.create_counter(
    name="databricks.app.requests.count",
    description="HTTP requests handled by the Databricks App",
    unit="1",
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    yield
    shutdown_telemetry()


app = FastAPI(lifespan=lifespan)
FastAPIInstrumentor.instrument_app(
    app,
    excluded_urls="/health",
    exclude_spans=["receive", "send"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/api/data")
def get_data():
    request_counter.add(1, {"route": "/api/data"})
    logger.info("Handled request for /api/data")
    return {"status": "ok"}
{{< /code-block >}}

Start Uvicorn on the port provided by `DATABRICKS_APP_PORT` in `main.py`:

{{< code-block lang="python" filename="main.py" >}}
import os
import uvicorn


if __name__ == "__main__":
    port = int(os.getenv("DATABRICKS_APP_PORT") or os.getenv("PORT") or "8000")
    uvicorn.run("app:app", host="0.0.0.0", port=port, log_level="info")
{{< /code-block >}}

## Important configuration details

### Proxy `traceparent` header and sampling

The Databricks Apps reverse proxy forwards an unsampled W3C `traceparent` header (trace flags `00`) on incoming HTTP requests. With the default OpenTelemetry sampler (`ParentBased(ALWAYS_ON)`), the SDK honors the unsampled parent flag and drops user HTTP spans.

Set `OTEL_TRACES_SAMPLER=always_on` in `app.yaml` and pass `sampler=ALWAYS_ON` to `TracerProvider` so request spans are exported. Include `"compute_stats": "true"` in the traces exporter headers so Datadog computes APM trace metrics.

### Python `LoggingHandler` in `opentelemetry-sdk` 1.46+

`opentelemetry-sdk` version 1.46.0 and later removed `LoggingHandler` from `opentelemetry.sdk._logs`. Install `opentelemetry-instrumentation-logging` and import `LoggingHandler` from `opentelemetry.instrumentation.logging.handler`.

When `LoggingHandler` emits a log record during an active span, OpenTelemetry attaches the trace and span IDs automatically, and Datadog correlates the log entry with its APM trace.

### Delta temporality for OTLP metrics

The [Datadog OTLP metrics intake endpoint][8] requires **delta** aggregation temporality for monotonic sums and histograms (`Counter`, `Histogram`, and `ObservableCounter`). If your SDK exports them with cumulative temporality, the intake endpoint returns `HTTP 200` and drops the points.

Set `OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta` in `app.yaml` and pass `preferred_temporality=DELTA_TEMPORALITY` to `OTLPMetricExporter`. For more details, see [Producing Delta Temporality Metrics with OpenTelemetry][9].

### Resource attributes and Unified Service Tagging

Set `service.name`, `deployment.environment.name`, and `service.version` on the OpenTelemetry `Resource` so traces, logs, and metrics share consistent [Unified Service Tagging][10] tags (`service`, `env`, and `version`). Adding `DATABRICKS_APP_NAME` and `DATABRICKS_WORKSPACE_ID` as resource attributes lets you filter and group telemetry by app and workspace.

### Log indexes

Logs exported to the OTLP logs intake arrive with `service:<YOUR_SERVICE_NAME>` and `source:otlp_log_ingestion`. Verify that an active [Log Index][11] filter matches your app's `service` tag. If no index matches, Datadog ingests the logs but excludes them from Log Explorer search.

## Collect container and process metrics

Databricks Apps does not expose container CPU, memory, or restart metrics through an API or system table. To monitor resource usage from inside the container, add `psutil` to `requirements.txt` and register OpenTelemetry `ObservableGauge` instruments reading Linux cgroup v2 files (`/sys/fs/cgroup/memory.current` and `/sys/fs/cgroup/cpu.stat`) and `psutil`.

**Note**: In Databricks Apps containers, `/sys/fs/cgroup/memory.max` reads `max` rather than the app's configured compute size limit. Handle `"max"` explicitly and fall back to your app's configured compute size memory limit or `psutil.virtual_memory().total`.

Call the following helper after `init_telemetry()`:

{{< code-block lang="python" filename="container_metrics.py" >}}
from pathlib import Path
from typing import Iterable, Optional

import psutil
from opentelemetry import metrics
from opentelemetry.metrics import Observation

_proc = psutil.Process()


def _read_cgroup_int(path: str) -> Optional[int]:
    try:
        raw = Path(path).read_text().strip()
        if not raw or raw == "max":
            return None
        return int(raw)
    except OSError:
        return None


def register_container_metrics(memory_limit_bytes: Optional[int] = None) -> None:
    meter = metrics.get_meter("databricks.app.container")

    def observe_memory_usage(_options) -> Iterable[Observation]:
        usage = _read_cgroup_int("/sys/fs/cgroup/memory.current")
        if usage is None:
            usage = psutil.virtual_memory().used
        return [Observation(usage)]

    def observe_memory_limit(_options) -> Iterable[Observation]:
        limit = _read_cgroup_int("/sys/fs/cgroup/memory.max")
        if limit is None:
            limit = memory_limit_bytes or psutil.virtual_memory().total
        return [Observation(limit)]

    def observe_process_rss(_options) -> Iterable[Observation]:
        return [Observation(_proc.memory_info().rss)]

    meter.create_observable_gauge(
        name="databricks.app.container.memory.usage_bytes",
        callbacks=[observe_memory_usage],
        description="Container memory usage in bytes",
        unit="By",
    )
    meter.create_observable_gauge(
        name="databricks.app.container.memory.limit_bytes",
        callbacks=[observe_memory_limit],
        description="Container memory limit in bytes",
        unit="By",
    )
    meter.create_observable_gauge(
        name="databricks.app.process.memory.rss_bytes",
        callbacks=[observe_process_rss],
        description="Process resident set size in bytes",
        unit="By",
    )
{{< /code-block >}}

To track container CPU utilization as well, compute the rate of change of `usage_usec` from `/sys/fs/cgroup/cpu.stat` (or `psutil.Process().cpu_times()`) between collection intervals.

## Verify telemetry in Datadog

After deploying your Databricks App and sending a few requests to it:

1. **Traces**: Open [Trace Explorer][12] ({{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}) and filter by `service:<YOUR_SERVICE_NAME>`. Confirm that HTTP spans and APM trace metrics appear.
2. **Logs**: Open [Log Explorer][13] ({{< ui >}}Logs{{< /ui >}} > {{< ui >}}Search{{< /ui >}}) and filter by `service:<YOUR_SERVICE_NAME>`. Open a log entry to verify that `trace_id` and `span_id` link to the corresponding APM trace.
3. **Metrics**: Open [Metrics Explorer][14] ({{< ui >}}Metrics{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}) and search for your metric names (for example, `databricks.app.requests.count` or `databricks.app.container.memory.usage_bytes`).

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/setup/otlp_ingest/
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://docs.databricks.com/aws/en/dev-tools/databricks-apps/secrets
[4]: https://docs.databricks.com/aws/en/dev-tools/databricks-apps/networking
[5]: /getting_started/site/
[6]: https://docs.databricks.com/aws/en/dev-tools/databricks-apps/environment-variables
[7]: https://docs.databricks.com/aws/en/dev-tools/databricks-apps/system-env
[8]: /opentelemetry/setup/otlp_ingest/metrics/
[9]: /opentelemetry/guide/otlp_delta_temporality/
[10]: /getting_started/tagging/unified_service_tagging/
[11]: /logs/log_configuration/indexes/
[12]: https://app.datadoghq.com/apm/traces
[13]: https://app.datadoghq.com/logs
[14]: https://app.datadoghq.com/metric/explorer

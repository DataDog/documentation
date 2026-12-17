---
title: Producing Delta Temporality Metrics with OpenTelemetry
further_reading:
- link: "/metrics/open_telemetry/otlp_metric_types"
  tag: "Documentation"
  text: "OTLP Metric Types"
- link: "/opentelemetry/"
  tag: "Documentation"
  text: "OpenTelemetry Support in Datadog"
---

## Overview

The OpenTelemetry protocol (OTLP) sends [several metric types][1], some of which can have either *delta* or *cumulative* [aggregation temporality][2]. Datadog works best with delta aggregation temporality for monotonic sums, histograms, and exponential histograms. 

This guide describes the implications of using cumulative aggregation temporality instead, and how to select which aggregation temporality to export your metrics with, either in the OpenTelemetry SDK or by using the [OpenTelemetry Collector `cumulativetodelta` processor][3].

## Implications of using cumulative aggregation temporality

If you opt to send OTLP monotonic sums, histograms, or exponential histograms with cumulative aggregation temporality, Datadog takes the difference between consecutive points on a timeseries. This means that:

- Your deployment is stateful, so you need to send all points on a timeseries to the same Datadog Agent or Datadog exporter. This affects how you scale your OpenTelemetry Collector deployments.
- Datadog might not send the first point it receives from a given timeseries if it cannot ensure this point is the true start of the timeseries. This may lead to missing points upon restarts.
- The minimum and maximum cannot be recovered for cumulative OTLP Histograms; they may be missing or approximated depending on the histograms export mode. 

## Configuring your OpenTelemetry SDK

If you produce OTLP metrics from an OpenTelemetry SDK, you can configure your OTLP exporter to produce these metric types with delta aggregation temporality. In some languages you can use the recommended configuration by setting the `OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE` environment variable to `Delta` (case-insensitive). For a list of languages with support for this environment variable, read [the specification compliance matrix][4]. If you also send these metrics to a backend that needs cumulative temporality, keep the SDK default. See [Sending metrics to Datadog and to a cumulative backend](#datadog-and-cumulative-backend).

If your SDK does not support this environment variable you can configure delta temporality in code. The following example configures an OTLP HTTP exporter and adds `1` to a counter every two seconds for a total of five minutes.

**Note**: These examples are intended to help you get started. You shouldn't apply patterns like using console or stdout exporters in production scenarios.

{{< programming-lang-wrapper langs="python,go,java,.net" >}}

{{< programming-lang lang="python" >}}
```python
import time

from opentelemetry.exporter.otlp.proto.http.metric_exporter import (
    OTLPMetricExporter, )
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
    ConsoleMetricExporter,
    PeriodicExportingMetricReader,
)

deltaTemporality = {
    Counter: AggregationTemporality.DELTA,
    UpDownCounter: AggregationTemporality.CUMULATIVE,
    Histogram: AggregationTemporality.DELTA,
    ObservableCounter: AggregationTemporality.DELTA,
    ObservableUpDownCounter: AggregationTemporality.CUMULATIVE,
    ObservableGauge: AggregationTemporality.CUMULATIVE,
}

exporter = OTLPMetricExporter(preferred_temporality=deltaTemporality)
reader = PeriodicExportingMetricReader(exporter, export_interval_millis=5_000)
provider = MeterProvider(metric_readers=[reader])

consoleReader = PeriodicExportingMetricReader(
    ConsoleMetricExporter(preferred_temporality=deltaTemporality), export_interval_millis=5_000)
consoleProvider = MeterProvider(metric_readers=[consoleReader])

meter = provider.get_meter("my-meter")
counter = meter.create_counter("example.counter")

consoleMeter = consoleProvider.get_meter("my-meter-console")
consoleCounter = consoleMeter.create_counter("example.counter.console")

for i in range(150):
  counter.add(1)
  consoleCounter.add(1)
  time.sleep(2)
```
{{< /programming-lang >}}


{{< programming-lang lang="go" >}}
```go
package main

import (
	"context"
	"time"

	"go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp"
	"go.opentelemetry.io/otel/exporters/stdout/stdoutmetric"
	"go.opentelemetry.io/otel/sdk/metric"
	"go.opentelemetry.io/otel/sdk/metric/metricdata"
)

func deltaSelector(kind metric.InstrumentKind) metricdata.Temporality {
	switch kind {
	case metric.InstrumentKindCounter,
    metric.InstrumentKindGauge,
		metric.InstrumentKindHistogram,
		metric.InstrumentKindObservableGauge,
		metric.InstrumentKindObservableCounter:
		return metricdata.DeltaTemporality
	case metric.InstrumentKindUpDownCounter,
		metric.InstrumentKindObservableUpDownCounter:
		return metricdata.CumulativeTemporality
	}
	panic("unknown instrument kind")
}

func main() {
	ctx := context.Background()
	exporter, err := otlpmetrichttp.New(ctx,
		otlpmetrichttp.WithTemporalitySelector(deltaSelector),
	)
	consoleExporter, consoleErr := stdoutmetric.New(
		stdoutmetric.WithTemporalitySelector(deltaSelector),
	)
	if err != nil || consoleErr != nil {
		panic(err)
	}

	reader := metric.NewPeriodicReader(exporter,
		metric.WithInterval(5*time.Second),
	)
	provider := metric.NewMeterProvider(metric.WithReader(reader))

	consoleReader := metric.NewPeriodicReader(consoleExporter,
		metric.WithInterval(5*time.Second),
	)
	consoleProvider := metric.NewMeterProvider(metric.WithReader(consoleReader))

	defer func() {
		err := provider.Shutdown(ctx)
		consoleErr := consoleProvider.Shutdown(ctx)
		if err != nil || consoleErr != nil {
			panic(err)
		}
	}()

	meter := provider.Meter("my-meter")
	counter, err := meter.Int64Counter("example.counter")

	consoleMeter := consoleProvider.Meter("my-meter-console")
	consoleCounter, consoleErr := consoleMeter.Int64Counter("example.counter.console")

	if err != nil || consoleErr != nil {
		panic(err)
	}

	for i := 0; i < 150; i++ {
		counter.Add(ctx, 1)
		consoleCounter.Add(ctx, 1)
		time.Sleep(2 * time.Second)
	}
}
```
{{< /programming-lang >}}


{{< programming-lang lang="java" >}}
```java
package io.opentelemetry.example.delta;

import io.opentelemetry.api.metrics.LongCounter;
import io.opentelemetry.api.metrics.Meter;
import io.opentelemetry.api.metrics.MeterProvider;
import io.opentelemetry.exporter.otlp.http.metrics.OtlpHttpMetricExporter;
import io.opentelemetry.sdk.metrics.export.AggregationTemporalitySelector;
import io.opentelemetry.sdk.metrics.export.MetricReader;
import io.opentelemetry.sdk.metrics.SdkMeterProvider;
import io.opentelemetry.sdk.metrics.export.PeriodicMetricReader;

public final class Main {
  public static void main(String[] args) throws InterruptedException {
    OtlpHttpMetricExporter exporter = 
		OtlpHttpMetricExporter.builder()
        .setAggregationTemporalitySelector(
			AggregationTemporalitySelector.deltaPreferred())
        .build();

    MetricReader reader = 
		PeriodicMetricReader.builder(exporter).build();

    MeterProvider provider = SdkMeterProvider.builder()
        .registerMetricReader(reader)
        .build();

    Meter meter = provider.get("my-meter");

    LongCounter counter = 
		meter.counterBuilder("example.counter").build();

    for (int i = 0; i < 150; i++) {
      counter.add(1);
      Thread.sleep(2000);
    }
  }
}
```
{{< /programming-lang >}}

{{< programming-lang lang=".net" >}}
```c#
// Requires: $ dotnet add package OpenTelemetry.Exporter.OpenTelemetryProtocol

using System.Diagnostics;
using System.Diagnostics.Metrics;
using OpenTelemetry;
using OpenTelemetry.Exporter;
using OpenTelemetry.Metrics;
using OpenTelemetry.Resources;
using System.Threading;
using System;
using System.Threading.Tasks;

namespace GettingStarted;

public class Program
{
    public static void Main()
    {
		using var meter = new Meter("my-meter");
		var providerBuilder = Sdk.CreateMeterProviderBuilder().AddMeter(meter.Name);
		providerBuilder
        .AddConsoleExporter((exporterOptions, metricReaderOptions) =>
			{
                metricReaderOptions.PeriodicExportingMetricReaderOptions = new PeriodicExportingMetricReaderOptions
                    {
                        ExportIntervalMilliseconds = Convert.ToInt32("5000"),
                    };
				metricReaderOptions.TemporalityPreference = MetricReaderTemporalityPreference.Delta;
			})
        .AddOtlpExporter((exporterOptions, metricReaderOptions) =>
			{
                metricReaderOptions.PeriodicExportingMetricReaderOptions = new PeriodicExportingMetricReaderOptions
                    {
                        ExportIntervalMilliseconds = Convert.ToInt32("5000"),
                    };
				exporterOptions.Protocol = OtlpExportProtocol.HttpProtobuf;
				metricReaderOptions.TemporalityPreference = MetricReaderTemporalityPreference.Delta;
			});
		using var provider = providerBuilder.Build();

		Counter<int> counter = meter.CreateCounter<int>("example.counter", "1", "Example counter");
		for (int i = 0; i < 150; i++) {
			counter?.Add(1);
			Task.Delay(2000).Wait();
		}
  }
}

```
{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

You can configure OTLP gRPC exporters in a similar fashion.

## Converting to delta temporality on the Collector

When your metrics do not come from an OpenTelemetry language library, it may be infeasible to configure them to use delta aggregation temporality. This may be the case, for example, when producing metrics with other open source libraries such as Prometheus. In this situation, you can use the [cumulative to delta processor][3] to map your metrics to delta aggregation temporality. Your deployment is still stateful, so if your deployment has multiple Collectors, you need to use the processor on a first layer of stateful Collectors to ensure that all points of a metric are sent to the same Collector instance.

To enable the cumulative-to-delta processor so that it applies to all your metrics, define it with an empty configuration on the `processors` section:

```yaml
processors:
    cumulativetodelta:
```

Finally, add it to the `processors` list on your metrics pipelines.

**Note**: Some fields, such as the minimum and maximum, can't be recovered with this approach. Use the OpenTelemetry SDK approach whenever possible.

## Sending metrics to Datadog and to a cumulative backend {#datadog-and-cumulative-backend}

Some backends, such as Prometheus, need cumulative temporality. To send the same metrics to Datadog and to one of these backends, keep the metrics cumulative and convert them to delta only for Datadog:

1. Keep your OpenTelemetry SDKs on cumulative temporality, the default. Don't set `OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE` to `delta`. If an SDK sends only delta metrics, the DDOT Collector can't send them to a cumulative backend, because it doesn't include the `delta_to_cumulative` processor.
2. Define one metrics pipeline for each backend, and list the same receivers in both. Each receiver sends its data to every pipeline that lists it.
3. Add the `cumulativetodelta` processor to the Datadog pipeline only.

Don't send both backends' metrics through one pipeline. A processor applies to every exporter in its pipeline, so `cumulativetodelta` sends delta metrics to the other backend too. By default, Prometheus rejects delta sums, so the metrics don't appear in Prometheus.

The following example sends metrics to Datadog and to the Prometheus OTLP endpoint. To turn on that endpoint, start Prometheus with the `--web.enable-otlp-receiver` flag.

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318
processors:
  cumulativetodelta:
    max_staleness: 10m
exporters:
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: ${env:DD_SITE}
  otlphttp/prometheus:
    metrics_endpoint: http://<PROMETHEUS_HOST>:9090/api/v1/otlp/v1/metrics
service:
  pipelines:
    metrics/datadog:
      receivers: [otlp]
      processors: [cumulativetodelta]
      exporters: [datadog]
    metrics/prometheus:
      receivers: [otlp]
      exporters: [otlphttp/prometheus]
```

Replace `<PROMETHEUS_HOST>` with the host name of your Prometheus server.

This section uses the earlier component names `cumulativetodelta`, `otlphttp`, and `loadbalancing`, which work in every Collector version. From DDOT version 7.83 or OpenTelemetry Collector version 0.157.0, you can use `cumulative_to_delta`, `otlp_http`, and `load_balancing` instead. With the earlier names, the Collector logs a deprecation warning for each component, which you can ignore. Before you rename `cumulativetodelta` in the DDOT Collector, see [With the DDOT Collector or the Agent's Collector](#ddot-converter).

The `cumulativetodelta` processor has these limits:

- **Per-series state**: The processor stores the last point of each series, so every point of a series must reach the same Collector instance. For example, send each application's metrics to the Collector on its own node with a Kubernetes Service that sets `internalTrafficPolicy: Local`. You can also route metrics with the `loadbalancing` exporter and `routing_key: streamID`. Without that setting, the exporter routes metrics by service, not by series.
- **Memory**: The processor forgets a series that receives no points for the `max_staleness` duration, which defaults to 1 hour. To use less memory for short-lived or high-cardinality series, lower it, as the example does with `10m`. Keep it longer than your export interval, or the processor resets series that are still active.
- **First point**: The processor can drop the first point of each series, because it has no earlier point to compute a delta from.

If you use the Datadog Connector, list it as a receiver in the Datadog metrics pipeline only. The connector outputs APM stats in a Datadog format that only the Datadog Exporter can read.

### With the DDOT Collector or the Agent's Collector {#ddot-converter}

By default, the converter adds a `cumulativetodelta/dd-autoconfigured` processor to each metrics pipeline that exports to a `datadog` exporter and has no `cumulativetodelta` processor. If that pipeline also exports to another backend, that backend receives delta metrics, and the Collector logs a warning.

The two-pipeline example avoids this. The converter skips the Datadog pipeline because it already has a `cumulativetodelta` processor, and skips the other pipeline because it doesn't export to Datadog.

In versions 7.86 and earlier, the converter doesn't recognize the name `cumulative_to_delta`. If you use that name, the converter also adds `cumulativetodelta/dd-autoconfigured` to the Datadog pipeline. The second processor receives metrics that are already delta and doesn't change them, so you can ignore it and the deprecation warning the Collector logs for it.

To stop the converter from adding the processor, remove `cumulativetodelta` from the converter's feature list. Do this, for example, to avoid the second processor when you use `cumulative_to_delta`, or to choose yourself which pipelines get the processor. Set the list with the `DD_OTELCOLLECTOR_CONVERTER_FEATURES` environment variable or, for the Agent's Collector, with `otelcollector.converter.features` in `datadog.yaml`. Your value replaces the default list, so include every feature you want to keep. This value is the version 7.86 default without `cumulativetodelta`:

```shell
DD_OTELCOLLECTOR_CONVERTER_FEATURES=infraattributes,prometheus,pprof,zpages,health_check,ddflare,datadog,opamp
```

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /metrics/open_telemetry/otlp_metric_types
[2]: https://opentelemetry.io/docs/reference/specification/metrics/data-model/#sums
[3]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/cumulativetodeltaprocessor
[4]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/spec-compliance-matrix.md#environment-variables

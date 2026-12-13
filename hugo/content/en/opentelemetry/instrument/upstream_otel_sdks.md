---
title: Upstream OpenTelemetry SDKs
description: Deploy upstream OpenTelemetry SDKs with the OpenTelemetry Operator, application builds, or deployment automation, and send telemetry to Datadog.
aliases:
    - /opentelemetry/instrument/otel_sdks/
further_reading:
    - link: 'https://opentelemetry.io/docs/languages/'
      text: 'OpenTelemetry language SDKs'
      tag: 'External Site'
    - link: '/opentelemetry/setup/'
      text: 'Send OpenTelemetry data to Datadog'
      tag: 'Documentation'
    - link: '/opentelemetry/compatibility/'
      text: 'OpenTelemetry feature compatibility'
      tag: 'Documentation'
---

## Overview

The OpenTelemetry community maintains and supports upstream OpenTelemetry SDKs, which export telemetry with OTLP. Use them if your organization's policy allows only upstream OpenTelemetry components, or for languages that DDOT SDKs don't cover.

<div class="alert alert-info">Traces, metrics, and logs from upstream OpenTelemetry SDKs work in Datadog. Datadog-specific capabilities, such as Live Debugger, Dynamic Instrumentation, and SQL query-level Database Monitoring, require <a href="/opentelemetry/instrument/ddot_sdks/">DDOT SDKs</a>. See <a href="/opentelemetry/compatibility/">Feature Compatibility</a> for details.</div>

## Languages

Upstream OpenTelemetry SDKs cover all the OpenTelemetry languages. The setup pages cover Java, .NET, Node.js, Python, and Go. For the other languages, follow the [OpenTelemetry documentation for your language][4].

## Get started

<span id="deployment-methods"></span>
<span id="send-telemetry-to-datadog"></span>
<span id="view-your-telemetry"></span>

Set up upstream OpenTelemetry SDKs from the page for your setup, in its upstream OpenTelemetry tab:

- **On Kubernetes**: [Automatic injection with the OpenTelemetry Operator][3].
- **Everywhere else**: the [manually managed SDK page for your language][16].
- **With an existing upstream OpenTelemetry SDK**: keep it, and adjust your setup for Datadog. See [Migrate existing instrumentation][17].

For the OpenTelemetry Collector options, see [Send OpenTelemetry Data to Datadog][7]. If your organization's policy allows only upstream OpenTelemetry components, use the [upstream OpenTelemetry Collector][15].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[3]: /opentelemetry/instrument/automatic_injection/
[4]: https://opentelemetry.io/docs/languages/
[7]: /opentelemetry/setup/
[15]: /opentelemetry/setup/collector_exporter/
[16]: /opentelemetry/instrument/manually_managed_sdks/
[17]: /opentelemetry/instrument/migrate/

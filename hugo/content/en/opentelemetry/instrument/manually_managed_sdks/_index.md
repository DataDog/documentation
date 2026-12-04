---
title: Manually Managed SDKs
description: Install an OpenTelemetry SDK in your application build or deployment, and configure it with environment variables, with upstream OpenTelemetry SDKs or DDOT SDKs.
further_reading:
    - link: '/opentelemetry/instrument/'
      text: 'Instrument Your Applications'
      tag: 'Documentation'
    - link: '/opentelemetry/instrument/configuration/'
      text: 'OpenTelemetry environment variable support'
      tag: 'Documentation'
---

## Overview

With manually managed OpenTelemetry SDKs, you add the OpenTelemetry SDK to the application build, image, or startup command, and configure it with environment variables. This works on Kubernetes, in other containers, on hosts, and in serverless environments. On Kubernetes, you can instead let the OpenTelemetry Operator inject the OpenTelemetry SDK; see [Instrument Your Applications][1].

Each language page includes upstream OpenTelemetry and DDOT SDK examples. Choose the SDK you want to use, set its service identity and OTLP endpoint, install it, and start the application. SDK installation and Collector choice are independent.

{{< img src="/opentelemetry/architecture/otel-core-architecture.svg" alt="The application build or startup command loads an SDK. It sends telemetry over OTLP to an OpenTelemetry Collector, which exports to Datadog or other backends." style="width:100%;" >}}

## Prerequisites

An OTLP receiver that the application can reach, such as an [upstream OpenTelemetry Collector][3] or the [DDOT Collector][2]. Keep an existing receiver if it meets your telemetry routing requirements.

## Choose your language

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/java/" >}}Java{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/dotnet/" >}}.NET{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/nodejs/" >}}Node.js{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/python/" >}}Python{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/go/" >}}Go{{< /nextlink >}}
{{< /whatsnext >}}

For the other languages, see [Upstream OpenTelemetry SDKs][4].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/
[2]: /opentelemetry/setup/ddot_collector/
[3]: /opentelemetry/setup/collector_exporter/
[4]: /opentelemetry/instrument/upstream_otel_sdks/

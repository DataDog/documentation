---
title: Trace Context Propagation
aliases:
  - /opentelemetry/interoperability/trace_context_propagation/
description: 'OpenTelemetry SDKs propagate the trace context with W3C Trace Context and Baggage, which also connects their traces with the services instrumented with Datadog SDKs.'
further_reading:
    - link: 'tracing/glossary/'
      tag: 'Documentation'
      text: 'Understand APM terminology'
    - link: 'https://www.datadoghq.com/blog/monitor-otel-with-w3c-trace-context/'
      tag: 'Blog'
      text: 'Monitor OpenTelemetry-instrumented apps with support for W3C Trace Context'
    - link: '/opentelemetry/instrument/mixed_instrumentation/'
      tag: 'Documentation'
      text: 'Mixed OpenTelemetry and Datadog-native instrumentation'
    - link: '/tracing/trace_collection/trace_context_propagation/'
      tag: 'Documentation'
      text: 'Trace context propagation with Datadog SDKs'
---

## Overview

OpenTelemetry SDKs, DDOT SDKs and upstream OpenTelemetry SDKs, propagate the context of a distributed trace with the [W3C Trace Context][1] (`tracecontext`) and [W3C Baggage][2] (`baggage`) propagators, which are the OpenTelemetry defaults. The OpenTelemetry Operator sets them too. You don't need to configure propagation.

To change the propagators, set the standard `OTEL_PROPAGATORS` environment variable, for example `OTEL_PROPAGATORS=tracecontext,baggage,b3`. See the [OpenTelemetry propagators specification][3]. DDOT SDKs map `OTEL_PROPAGATORS` to `DD_TRACE_PROPAGATION_STYLE`. See [Configuration][4] for the values that each language supports.

## Services instrumented with Datadog SDKs

The recent versions of all the Datadog SDKs extract and inject `datadog`, `tracecontext`, and `baggage` by default, so their traces connect with the traces of OpenTelemetry SDKs through W3C Trace Context. To connect services that only propagate the `datadog` style, see [Mixed OpenTelemetry and Datadog-native instrumentation][5].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.w3.org/TR/trace-context/
[2]: https://www.w3.org/TR/baggage/
[3]: https://opentelemetry.io/docs/specs/otel/context/api-propagators/
[4]: /opentelemetry/instrument/configuration/#general-sdk-configuration
[5]: /opentelemetry/instrument/mixed_instrumentation/#keep-the-traces-connected

---
title: OpenTelemetry Compatibility Requirements
description: Learn which Runtime Code Analysis (IAST) reports DDOT SDKs send over OTLP in each OpenTelemetry setup.
code_lang: opentelemetry
type: multi-code-lang
code_lang_weight: 95
further_reading:
- link: "/opentelemetry/compatibility/"
  tag: "Documentation"
  text: "Datadog and OpenTelemetry Compatibility"
- link: "/opentelemetry/instrument/ddot_sdks/"
  tag: "Documentation"
  text: "DDOT SDKs"
- link: "/security/code_security/iast/setup/compatibility/"
  tag: "Documentation"
  text: "Runtime Code Analysis (IAST) Compatibility Requirements"
---

## Overview

Datadog Distribution of OpenTelemetry (DDOT) SDKs export [Runtime Code Analysis (IAST)][3] vulnerability findings and stack traces for [Code Security][4] over OpenTelemetry Protocol (OTLP) traces when you enable OTLP trace export (`OTEL_TRACES_EXPORTER=otlp`). See [DDOT SDKs][1] for setup instructions.

OTLP export is a tracer-level transport capability. See each language's [IAST compatibility page][2] for supported frameworks, vulnerability sinks, and runtimes. Go, Ruby, and PHP do not support IAST over OTLP.

## Datadog Agent for the DDOT SDK add-ons {#datadog-agent-add-ons}

- **Software Composition Analysis (SCA)**: Dependency inventory travels over instrumentation telemetry rather than OTLP traces. Without a Datadog Agent, set `DD_API_KEY` on workloads to report dependencies directly.
- **Partial support notes**: In the tables below, partial notes referencing port `8126` apply whenever a Datadog Agent is reachable on that port, regardless of where OTLP traces go.

## Agent's OTLP endpoint and Agent's Collector {#agents-collector}

Export security reports over OTLP through the Datadog Agent OTLP endpoint or the Agent's Collector.

| Security report | Java | .NET | Node.js | Python | Go |
| --- | --- | --- | --- | --- | --- |
| IAST Vulnerability Reports | 1.62.0 | 3.41.0 (partial) | 5.98.0 | Not supported | Not supported |
| Stack Trace Reports | Not supported | Not supported | Not supported | Not supported | Not supported |

**Partial support notes:**

- **.NET** (IAST Vulnerability Reports): Only when no Datadog Agent on port 8126 advertises structured-report support. Before 3.45.0, requires .NET 6 or later.

## DDOT Collector and upstream OpenTelemetry Collector {#otel-collector}

<span id="ddot-collector"></span><span id="upstream-otel-collector"></span>

Export security reports over OTLP through the DDOT Collector or an upstream OpenTelemetry Collector using the Datadog Exporter and Connector.

| Security report | Java | .NET | Node.js | Python | Go |
| --- | --- | --- | --- | --- | --- |
| IAST Vulnerability Reports | 1.62.0 | 3.41.0 (partial) | 5.98.0 | Not supported | Not supported |
| Stack Trace Reports | Not supported | Not supported | Not supported | Not supported | Not supported |

**Partial support notes:**

- **.NET** (IAST Vulnerability Reports): Only when no Datadog Agent on port 8126 advertises structured-report support. Before 3.45.0, requires .NET 6 or later.

## Direct OTLP ingest {#direct-otlp-ingest}

Export security reports directly to Datadog OTLP intake, or through an OpenTelemetry Collector using the OTLP HTTP exporter.

| Security report | Java | .NET | Node.js | Python | Go |
| --- | --- | --- | --- | --- | --- |
| IAST Vulnerability Reports | 1.62.0 | 3.41.0 (partial) | 5.98.0 | 4.8.0 | Not supported |
| Stack Trace Reports | Not supported | Not supported | Not supported | 4.8.0 | Not supported |

**Partial support notes:**

- **.NET** (IAST Vulnerability Reports): Only when no Datadog Agent on port 8126 advertises structured-report support. Before 3.45.0, requires .NET 6 or later.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/ddot_sdks/
[2]: /security/code_security/iast/setup/compatibility/
[3]: /security/code_security/iast/
[4]: /security/code_security/

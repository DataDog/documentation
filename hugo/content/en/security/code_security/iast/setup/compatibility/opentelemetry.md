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

Datadog Distribution of OpenTelemetry (DDOT) SDKs export [Runtime Code Analysis (IAST)][3] findings and stack traces for [Code Security][4] over OpenTelemetry Protocol (OTLP) traces (`OTEL_TRACES_EXPORTER=otlp`). See [DDOT SDKs][1] for setup instructions and each language's [IAST compatibility page][2] for framework support. Go, Ruby, and PHP do not support IAST over OTLP.

## Datadog Agent for add-ons {#datadog-agent-add-ons}

- **Software Composition Analysis (SCA)**: Dependency inventory uses instrumentation telemetry, not OTLP traces. Without a Datadog Agent, set `DD_API_KEY` on workloads.

## Agent's OTLP endpoint and Agent's Collector {#agents-collector}

OTLP traces sent to the Datadog Agent OTLP endpoint or the Agent's Collector.

| Security report | Java | .NET | Node.js | Python | Go |
| --- | --- | --- | --- | --- | --- |
| IAST Vulnerability Reports | 1.62.0 | Not supported | 5.98.0 | Not supported | Not supported |
| Stack Trace Reports | Not supported | Not supported | Not supported | Not supported | Not supported |

## DDOT Collector and upstream OpenTelemetry Collector {#otel-collector}

<span id="ddot-collector"></span><span id="upstream-otel-collector"></span>

OTLP traces sent to the DDOT Collector or an upstream OpenTelemetry Collector using the Datadog Exporter.

| Security report | Java | .NET | Node.js | Python | Go |
| --- | --- | --- | --- | --- | --- |
| IAST Vulnerability Reports | 1.62.0 | 3.41.0 (partial) | 5.98.0 | Not supported | Not supported |
| Stack Trace Reports | Not supported | Not supported | Not supported | Not supported | Not supported |

**Partial support notes:**

- **.NET** (IAST Vulnerability Reports): Without the Datadog Agent for add-ons (.NET 6+ before 3.45.0).

## Direct OTLP ingest {#direct-otlp-ingest}

OTLP traces sent directly to Datadog OTLP intake, or through a Collector using the OTLP HTTP exporter.

| Security report | Java | .NET | Node.js | Python | Go |
| --- | --- | --- | --- | --- | --- |
| IAST Vulnerability Reports | 1.62.0 | 3.41.0 (partial) | 5.98.0 | 4.8.0 | Not supported |
| Stack Trace Reports | Not supported | Not supported | Not supported | 4.8.0 | Not supported |

**Partial support notes:**

- **.NET** (IAST Vulnerability Reports): Without the Datadog Agent for add-ons (.NET 6+ before 3.45.0).

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/ddot_sdks/
[2]: /security/code_security/iast/setup/compatibility/
[3]: /security/code_security/iast/
[4]: /security/code_security/

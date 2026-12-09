---
title: OpenTelemetry Compatibility Requirements
description: Learn which App and API Protection security reports DDOT SDKs send over OTLP in each OpenTelemetry setup, and which features need the Datadog Agent.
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
- link: "/security/application_security/setup/compatibility/"
  tag: "Documentation"
  text: "App and API Protection Compatibility Requirements"
---

## Overview

Datadog Distribution of OpenTelemetry (DDOT) SDKs export [App and API Protection][3] (AAP) and [Runtime Code Analysis (IAST)][4] reports over OpenTelemetry Protocol (OTLP) traces when you enable OTLP trace export (`OTEL_TRACES_EXPORTER=otlp`). See [DDOT SDKs][1] for setup instructions and OpenTelemetry semantic convention requirements.

OTLP export is a tracer-level transport capability. See each language's [compatibility page][2] for supported web frameworks, libraries, and runtimes. The Ruby and PHP Datadog SDKs do not export traces over OTLP.

## Datadog Agent for the DDOT SDK add-ons {#datadog-agent-add-ons}

Running a Datadog Agent alongside your OpenTelemetry Collector (reachable on port `8126`) is independent of which Collector receives your OTLP traces:

- **Remote Configuration**: Features managed from Datadog—including rule updates, IP and user blocking lists, custom rules, exclusions, and runtime activation—use Remote Configuration through the Datadog Agent on port `8126`. Without a Datadog Agent, only bundled or local static rules apply.
- **Software Composition Analysis (SCA)**: Dependency inventory travels over instrumentation telemetry rather than OTLP traces. Without a Datadog Agent, set `DD_API_KEY` on workloads to report dependencies directly.
- **Partial support notes**: In the tables below, partial notes referencing port `8126` apply whenever a Datadog Agent is reachable on that port, regardless of where OTLP traces go.

## Agent's OTLP endpoint and Agent's Collector {#agents-collector}

Export security reports over OTLP through the Datadog Agent OTLP endpoint or the Agent's Collector.

| Security report | Java | .NET | Node.js | Python | Go |
| --- | --- | --- | --- | --- | --- |
| HTTP Threat Reports | 1.62.0 | Not supported | 5.98.0 | Not supported | 2.8.0 (partial) |
| Exploit Prevention (RASP) Reports | 1.62.0 | Not supported | 5.98.0 | Not supported | 2.8.0 (partial) |
| IAST Vulnerability Reports | 1.62.0 | 3.41.0 (partial) | 5.98.0 | Not supported | Not supported |
| Stack Trace Reports | Not supported | Not supported | Not supported | Not supported | Not supported |
| API Security Schema Reports | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |
| User Event Reports | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |

**Partial support notes:**

- **.NET** (API Security Schema Reports, User Event Reports): 3.41.0 (partial): Requires .NET 6 or later.
- **.NET** (IAST Vulnerability Reports): Only when no Datadog Agent on port 8126 advertises structured-report support. Before 3.45.0, requires .NET 6 or later.
- **Go** (HTTP Threat Reports, Exploit Prevention (RASP) Reports): Only when no Datadog Agent on port 8126 advertises structured-report support.

## DDOT Collector and upstream OpenTelemetry Collector {#otel-collector}

<span id="ddot-collector"></span><span id="upstream-otel-collector"></span>

Export security reports over OTLP through the DDOT Collector or an upstream OpenTelemetry Collector using the Datadog Exporter and Connector.

| Security report | Java | .NET | Node.js | Python | Go |
| --- | --- | --- | --- | --- | --- |
| HTTP Threat Reports | 1.62.0 | Not supported | 5.98.0 | Not supported | 2.8.0 (partial) |
| Exploit Prevention (RASP) Reports | 1.62.0 | Not supported | 5.98.0 | Not supported | 2.8.0 (partial) |
| IAST Vulnerability Reports | 1.62.0 | 3.41.0 (partial) | 5.98.0 | Not supported | Not supported |
| Stack Trace Reports | Not supported | Not supported | Not supported | Not supported | Not supported |
| API Security Schema Reports | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |
| User Event Reports | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |

**Partial support notes:**

- **.NET** (API Security Schema Reports, User Event Reports): 3.41.0 (partial): Requires .NET 6 or later.
- **.NET** (IAST Vulnerability Reports): Only when no Datadog Agent on port 8126 advertises structured-report support. Before 3.45.0, requires .NET 6 or later.
- **Go** (HTTP Threat Reports, Exploit Prevention (RASP) Reports): Only when no Datadog Agent on port 8126 advertises structured-report support.

## Direct OTLP ingest {#direct-otlp-ingest}

Export security reports directly to Datadog OTLP intake, or through an OpenTelemetry Collector using the OTLP HTTP exporter.

| Security report | Java | .NET | Node.js | Python | Go |
| --- | --- | --- | --- | --- | --- |
| HTTP Threat Reports | 1.62.0 | Not supported | 5.98.0 | 4.8.0 | 2.8.0 (partial) |
| Exploit Prevention (RASP) Reports | 1.62.0 | Not supported | 5.98.0 | 4.8.0 | 2.8.0 (partial) |
| IAST Vulnerability Reports | 1.62.0 | 3.41.0 (partial) | 5.98.0 | 4.8.0 | Not supported |
| Stack Trace Reports | Not supported | Not supported | Not supported | 4.8.0 | Not supported |
| API Security Schema Reports | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |
| User Event Reports | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |

**Partial support notes:**

- **.NET** (API Security Schema Reports, User Event Reports): 3.41.0 (partial): Requires .NET 6 or later.
- **.NET** (IAST Vulnerability Reports): Only when no Datadog Agent on port 8126 advertises structured-report support. Before 3.45.0, requires .NET 6 or later.
- **Go** (HTTP Threat Reports, Exploit Prevention (RASP) Reports): Only when no Datadog Agent on port 8126 advertises structured-report support.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/ddot_sdks/
[2]: /security/application_security/setup/compatibility/
[3]: /security/application_security/
[4]: /security/code_security/iast/

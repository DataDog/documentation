---
title: OpenTelemetry Compatibility Requirements
description: Learn which App and API Protection security reports DDOT SDKs send over OTLP in each OpenTelemetry setup.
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

Datadog Distribution of OpenTelemetry (DDOT) SDKs export [App and API Protection][3] (AAP) reports over OpenTelemetry Protocol (OTLP) traces (`OTEL_TRACES_EXPORTER=otlp`). See [DDOT SDKs][1] for setup instructions and each language's [compatibility page][2] for framework and library support. Ruby and PHP do not export traces over OTLP.

## Datadog Agent for add-ons {#datadog-agent-add-ons}

- **Remote Configuration**: Rule updates, blocking lists, exclusions, and runtime activation require the Datadog Agent alongside your Collector. Without it, only bundled or local static rules apply.

## Agent's OTLP endpoint and Agent's Collector {#agents-collector}

OTLP traces sent to the Datadog Agent OTLP endpoint or the Agent's Collector.

| Security report | Java | .NET | Node.js | Python | Go |
| --- | --- | --- | --- | --- | --- |
| HTTP Threat Reports | 1.62.0 | Not supported | 5.98.0 | Not supported | Not supported |
| Exploit Prevention (RASP) Reports | 1.62.0 | Not supported | 5.98.0 | Not supported | Not supported |
| Stack Trace Reports | Not supported | Not supported | Not supported | Not supported | Not supported |
| API Security Schema Reports | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |
| User Event Reports | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |

**Partial support notes:**

- **.NET** (API Security Schema Reports, User Event Reports): 3.41.0 (.NET 6 or later).

## DDOT Collector and upstream OpenTelemetry Collector {#otel-collector}

<span id="ddot-collector"></span><span id="upstream-otel-collector"></span>

OTLP traces sent to the DDOT Collector or an upstream OpenTelemetry Collector using the Datadog Exporter.

| Security report | Java | .NET | Node.js | Python | Go |
| --- | --- | --- | --- | --- | --- |
| HTTP Threat Reports | 1.62.0 | 3.60.0 (partial) | 5.98.0 | Not supported | 2.8.0 (partial) |
| Exploit Prevention (RASP) Reports | 1.62.0 | 3.60.0 (partial) | 5.98.0 | Not supported | 2.8.0 (partial) |
| Stack Trace Reports | Not supported | Not supported | Not supported | Not supported | Not supported |
| API Security Schema Reports | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |
| User Event Reports | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |

**Partial support notes:**

- **.NET** (API Security Schema Reports, User Event Reports): 3.41.0 (.NET 6 or later).
- **.NET** (HTTP Threat Reports, Exploit Prevention (RASP) Reports): Without the Datadog Agent for add-ons.
- **Go** (HTTP Threat Reports, Exploit Prevention (RASP) Reports): Without the Datadog Agent for add-ons.

## Direct OTLP ingest {#direct-otlp-ingest}

OTLP traces sent directly to Datadog OTLP intake, or through a Collector using the OTLP HTTP exporter.

| Security report | Java | .NET | Node.js | Python | Go |
| --- | --- | --- | --- | --- | --- |
| HTTP Threat Reports | 1.62.0 | 3.60.0 | 5.98.0 | 4.8.0 | 2.8.0 (partial) |
| Exploit Prevention (RASP) Reports | 1.62.0 | 3.60.0 | 5.98.0 | 4.8.0 | 2.8.0 (partial) |
| Stack Trace Reports | Not supported | 3.60.0 | Not supported | 4.8.0 | Not supported |
| API Security Schema Reports | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |
| User Event Reports | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |

**Partial support notes:**

- **.NET** (API Security Schema Reports, User Event Reports): 3.41.0 (.NET 6 or later).
- **Go** (HTTP Threat Reports, Exploit Prevention (RASP) Reports): Without the Datadog Agent for add-ons.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/ddot_sdks/
[2]: /security/application_security/setup/compatibility/
[3]: /security/application_security/

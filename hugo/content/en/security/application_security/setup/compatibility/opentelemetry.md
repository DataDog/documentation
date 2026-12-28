---
title: OpenTelemetry Compatibility Requirements
description: Learn which App and API Protection capabilities DDOT SDKs support over OTLP in each OpenTelemetry setup.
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

Datadog Distribution of OpenTelemetry (DDOT) SDKs support [App and API Protection][3] (AAP) capabilities over OpenTelemetry Protocol (OTLP) traces (`OTEL_TRACES_EXPORTER=otlp`). See [DDOT SDKs][1] for setup instructions and each language's [compatibility page][2] for framework and library support. Ruby and PHP do not export traces over OTLP.

## Datadog Agent for add-ons {#datadog-agent-add-ons}

- **Remote Configuration and Runtime Activation**: Rule updates, blocking lists, exclusions, and Runtime Activation require running the [Datadog Agent][4] alongside your Collector. Without it, only bundled or local static rules apply.

## Agent's OTLP endpoint and Agent's Collector {#agents-collector}

OTLP traces sent to the Datadog Agent OTLP endpoint or the Agent's Collector.

| App and API Protection capability | Java | .NET | Node.js | Python | Go |
| --- | --- | --- | --- | --- | --- |
| HTTP Monitoring | 1.62.0 | 3.60.0 | 5.98.0 | 4.8.0 | Not supported |
| Exploit Prevention | 1.62.0 | 3.60.0 | 5.98.0 | 4.8.0 | Not supported |
| Exploit Prevention stack traces | 1.70.0 | 3.60.0 | 6.28.0 | 4.8.0 | Not supported |
| API Security | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |
| Account Takeover Protection | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |

**Notes:**

- **Java** (Exploit Prevention stack traces): Requires Datadog Agent 7.87.0 or later.
- **.NET** (API Security, Account Takeover Protection): 3.41.0 (.NET 6 or later).
- **.NET** (HTTP Monitoring, Exploit Prevention, Exploit Prevention stack traces): Requires Datadog Agent 7.87.0 or later.
- **Node.js** (Exploit Prevention stack traces): Requires Datadog Agent 7.87.0 or later; supported also in ^5.139.0.
- **Python** (HTTP Monitoring, Exploit Prevention, Exploit Prevention stack traces): Requires Datadog Agent 7.87.0 or later.

## DDOT Collector and upstream OpenTelemetry Collector {#otel-collector}

<span id="ddot-collector"></span><span id="upstream-otel-collector"></span>

OTLP traces sent to the DDOT Collector or an upstream OpenTelemetry Collector using the Datadog Exporter.

| App and API Protection capability | Java | .NET | Node.js | Python | Go |
| --- | --- | --- | --- | --- | --- |
| HTTP Monitoring | 1.62.0 | 3.60.0 (partial) | 5.98.0 | 4.8.0 (partial) | 2.8.0 (partial) |
| Exploit Prevention | 1.62.0 | 3.60.0 (partial) | 5.98.0 | 4.8.0 (partial) | 2.8.0 (partial) |
| Exploit Prevention stack traces | 1.70.0 (partial) | 3.60.0 (partial) | 6.28.0 (partial) | 4.8.0 (partial) | Not supported |
| API Security | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |
| Account Takeover Protection | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |

**Notes:**

- **Java** (Exploit Prevention stack traces): Requires DDOT Collector 7.87.0 or later (not yet supported in upstream OpenTelemetry Collector).
- **.NET** (API Security, Account Takeover Protection): 3.41.0 (.NET 6 or later).
- **.NET** (HTTP Monitoring, Exploit Prevention): Without the Datadog Agent for add-ons, or with DDOT Collector 7.87.0 or later (not yet supported in upstream OpenTelemetry Collector with the add-on Agent).
- **.NET** (Exploit Prevention stack traces): Requires DDOT Collector 7.87.0 or later (not yet supported in upstream OpenTelemetry Collector).
- **Node.js** (Exploit Prevention stack traces): Requires DDOT Collector 7.87.0 or later (not yet supported in upstream OpenTelemetry Collector); supported also in ^5.139.0.
- **Python** (HTTP Monitoring, Exploit Prevention, Exploit Prevention stack traces): Requires DDOT Collector 7.87.0 or later (not yet supported in upstream OpenTelemetry Collector).
- **Go** (HTTP Monitoring, Exploit Prevention): Without the Datadog Agent for add-ons.

## Direct OTLP ingest {#direct-otlp-ingest}

OTLP traces sent directly to Datadog OTLP intake, or through a Collector using the OTLP HTTP exporter.

| App and API Protection capability | Java | .NET | Node.js | Python | Go |
| --- | --- | --- | --- | --- | --- |
| HTTP Monitoring | 1.62.0 | 3.60.0 | 5.98.0 | 4.8.0 | 2.8.0 (partial) |
| Exploit Prevention | 1.62.0 | 3.60.0 | 5.98.0 | 4.8.0 | 2.8.0 (partial) |
| Exploit Prevention stack traces | 1.70.0 | 3.60.0 | 6.28.0 | 4.8.0 | Not supported |
| API Security | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |
| Account Takeover Protection | 1.62.0 | 3.45.0 | 5.98.0 | 4.8.0 | 2.8.0 |

**Notes:**

- **.NET** (API Security, Account Takeover Protection): 3.41.0 (.NET 6 or later).
- **Node.js** (Exploit Prevention stack traces): Supported also in ^5.139.0.
- **Go** (HTTP Monitoring, Exploit Prevention): Without the Datadog Agent for add-ons.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/ddot_sdks/
[2]: /security/application_security/setup/compatibility/
[3]: /security/application_security/
[4]: /opentelemetry/compatibility/#ddot-sdk-setups

---
title: OpenTelemetry Compatibility Requirements
description: Learn which App and API Protection capabilities work with DDOT SDKs, and from which version.
code_lang: opentelemetry
type: multi-code-lang
code_lang_weight: 95
further_reading:
- link: "/opentelemetry/instrument/ddot_sdks/"
  tag: "Documentation"
  text: "DDOT SDKs"
- link: "/opentelemetry/compatibility/"
  tag: "Documentation"
  text: "Datadog and OpenTelemetry Compatibility"
- link: "/security/application_security/setup/compatibility/"
  tag: "Documentation"
  text: "App and API Protection Compatibility Requirements"
---

## Overview

[App and API Protection][1] (AAP) works with [DDOT SDKs][2], Datadog's version of the OpenTelemetry SDKs, which are in Preview. DDOT SDKs send AAP data in OpenTelemetry Protocol (OTLP) traces, through an OpenTelemetry Collector, through the Datadog Agent, or directly to Datadog.

## Requirements

- **Datadog trace semantics**: Set `DD_TRACE_OTEL_SEMANTICS_ENABLED=false` explicitly. The DDOT SDK setup instructions set this variable to `true`, but AAP doesn't fully support OpenTelemetry trace semantics yet. With `false`, all the traces of the service use Datadog attribute names. They are still exported over OTLP.
- **Datadog Agent or DDOT Collector**: If your traces go through the Datadog Agent, the Agent's Collector, or the DDOT Collector, use version 7.87.0 or later.
- **Remote Configuration**: To activate AAP from Datadog, or to manage rules, blocking, and exclusions remotely, also run the [Datadog Agent for the add-ons][3]. Without it, AAP uses the rules built into the SDK.

## Supported capabilities

The following App and API Protection capabilities are supported with DDOT SDKs, from the specified SDK version:

| App and API Protection capability | Java | .NET | Node.js | Python | Go |
| --- | --- | --- | --- | --- | --- |
| HTTP Monitoring | 1.68.0 | 3.60.0 | 6.0.0 or 5.110.0 | 4.17.0 | 2.12.0 (partial) |
| Exploit Prevention | 1.68.0 | 3.60.0 | 6.0.0 or 5.110.0 | 4.17.0 | 2.12.0 (partial) |
| API Security | 1.68.0 | 3.55.0 | 6.0.0 or 5.110.0 | 4.17.0 | 2.12.0 |
| Account Takeover Protection | 1.68.0 | 3.55.0 | 6.0.0 or 5.110.0 | 4.17.0 | 2.12.0 |

Ruby and PHP don't have a DDOT SDK. For the supported frameworks and libraries, see the [compatibility page of your language][4].

### Limitations

- **Java** (Exploit Prevention): Stack traces require at least 1.70.0. With an upstream OpenTelemetry Collector, they also require the OTLP HTTP exporter.
- **.NET, Python** (HTTP Monitoring, Exploit Prevention): With an upstream OpenTelemetry Collector, export traces to Datadog with the OTLP HTTP exporter. The Datadog Exporter doesn't support these capabilities yet.
- **Node.js** (Exploit Prevention): Stack traces require at least 6.28.0 or 5.139.0. With an upstream OpenTelemetry Collector, they also require the OTLP HTTP exporter.
- **Go** (HTTP Monitoring, Exploit Prevention): Only supported when the application doesn't use a Datadog Agent, including the Datadog Agent for the add-ons.
- **Go** (Exploit Prevention): Stack traces aren't supported.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /security/application_security/
[2]: /opentelemetry/instrument/ddot_sdks/
[3]: /opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons
[4]: /security/application_security/setup/compatibility/

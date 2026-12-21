---
title: Datadog OTLP Logs Intake Endpoint
aliases:
  - /opentelemetry/otlp_logs
  - /opentelemetry/setup/intake_endpoint/otlp_logs
  - /opentelemetry/setup/agentless/logs
further_reading:
  - link: "https://opentelemetry.io/docs/concepts/sdk-configuration/general-sdk-configuration/"
    tag: "External Site"
    text: "General OpenTelemetry SDK Configuration"
  - link: "https://opentelemetry.io/docs/reference/specification/sdk-environment-variables/"
    tag: "External Site"
    text: "OpenTelemetry Environment Variable Spec"
  - link: "https://opentelemetry.io/docs/reference/specification/protocol/exporter/"
    tag: "External Site"
    text: "OpenTelemetry Protocol Exporter"
---

## Overview

This page covers what's specific to the Datadog OTLP logs intake endpoint, {{< region-param key="otlp_logs_endpoint" code="true" >}}: log processing and troubleshooting. To choose between an OpenTelemetry Collector and sending directly, and to configure traces, metrics, and logs at once, see [Direct OTLP Ingest][13].

## Configuration

To send OTLP data to the Datadog OTLP logs intake endpoint, use the OTLP HTTP Protobuf exporter.

#### Configure the OpenTelemetry SDK with environment variables

Datadog recommends configuring traces, metrics, and logs at once, with one endpoint and one header value for the three signals. See [Send traces, metrics, and logs from an OpenTelemetry SDK][6]. These standard OpenTelemetry environment variables work with DDOT SDKs and upstream OpenTelemetry SDKs.

The logs that an OpenTelemetry SDK exports depend on the language and the SDK. For example, the DDOT SDKs for Java, Node.js, and Go export only the logs of the OpenTelemetry Logs API, not the logs of logging libraries such as Logback or pino. See [Language specifics][7].

For advanced use cases, such as sending only logs to Datadog, use the per-signal variables: `OTEL_EXPORTER_OTLP_LOGS_ENDPOINT`, set to {{< region-param key="otlp_logs_endpoint" code="true" >}}, and `OTEL_EXPORTER_OTLP_LOGS_HEADERS`. A per-signal variable replaces the global one for that signal, so repeat `dd-api-key` in `OTEL_EXPORTER_OTLP_LOGS_HEADERS`.

#### SDKs set up in code

If your application sets up the OpenTelemetry SDK in code, leave the endpoint and headers out of the code, so that the OpenTelemetry SDK reads the environment variables. For the setup of each language, including the upstream OpenTelemetry SDK for Go set up in code, see [Manually managed SDKs][8].

## Configure log processing (optional)

Use the `dd-otel-log-config` header to configure how Datadog processes OTLP log records on intake. The header value is a JSON object with the following fields:

`keep_raw_message`
: **Type**: Boolean<br>
**Default**: `false`<br>
**Description**: By default, Datadog parses a JSON log body into log attributes so that you can search individual fields (for example, `@key:value`) instead of running a full-text search on the message. If `keep_raw_message` is set to `true`, Datadog does not parse the body and keeps it as a string in the `message` attribute. Use this option if you do custom parsing of the log message in a logs pipeline or if fields in your JSON body conflict with existing log attributes.

For example, to keep JSON log bodies as raw strings:

```json
{
  "keep_raw_message": true
}
```

Set the header on your OTLP requests alongside `dd-api-key`. For example, with environment variables:

```shell
export OTEL_EXPORTER_OTLP_LOGS_HEADERS="dd-api-key=${DD_API_KEY},dd-otel-log-config={\"keep_raw_message\":true}"
```

In an OpenTelemetry Collector, add the header to the `otlp_http` exporter. See [`dd-otel-log-config` header][11].

## Troubleshooting

### Error: 403 Forbidden

If you receive a `403 Forbidden` error when sending logs to the Datadog OTLP logs intake endpoint, it indicates one potential issue:

- The endpoint URL is incorrect for your organization.  
   **Solution**: Use the correct endpoint URL for your organization. Your site is {{< region-param key=dd_datacenter code="true" >}}, so you need to use the {{< region-param key="otlp_logs_endpoint" code="true" >}} endpoint.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[6]: /opentelemetry/setup/otlp_ingest/#send-traces-metrics-and-logs-from-an-opentelemetry-sdk
[7]: /opentelemetry/instrument/manually_managed_sdks/send_directly/#language-specifics
[8]: /opentelemetry/instrument/manually_managed_sdks/?tab=ddotrecommended#choose-your-language
[11]: /opentelemetry/setup/collector_exporter/#dd-otel-log-config-header
[13]: /opentelemetry/setup/otlp_ingest/

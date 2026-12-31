---
aliases:
- /ko/tracing/error_tracking/executional_context
- /ko/tracing/error_tracking/execution_replay/
- /ko/ide_plugins/vscode/exception_replay/
description: Learn about Exception Replay in Error Tracking.
further_reading:
- link: https://www.datadoghq.com/blog/exception-replay-datadog/
  tag: 블로그
  text: Simplify production debugging with Datadog Exception Replay
- link: /tracing/live_debugger
  tag: 설명서
  text: Learn about Datadog Live Debugger
- link: /error_tracking/monitors
  tag: 설명서
  text: Learn about Error Tracking Monitors
- link: /tracing/error_tracking
  tag: 설명서
  text: Learn about Error Tracking for APM Backend Services
is_beta: true
title: Exception Replay in Error Tracking
---
<div class="alert alert-info">
Exception Replay is generally available for Python, Java, .NET, PHP, and is enabled by default
<a href="#requirements--setup">when supported</a>.
</div>

## Overview {#overview}

Exception Replay captures execution context and local variable values when an exception occurs, helping you diagnose,
reproduce, and resolve issues faster. It records the surrounding state, including the stack trace and variable
snapshots, then surfaces this data directly in Error Tracking alongside the rest of the issue details.

{{< img src="tracing/error_tracking/error_tracking_executional_context-3.png" alt="Error Tracking Explorer Exception Replay" style="width:90%" >}}

Exception Replay is designed for production use. Snapshots are rate-limited, and sensitive data is automatically
[redacted](#sensitive-data-redaction). When enabled, it waits for exceptions in an application and captures snapshots of
the stack trace and local variables before forwarding them to Datadog.

<div class="alert alert-info">
<b>What products are supported?</b>
Exception Replay is available only for <b>APM-based exceptions</b> and does not support errors from Logs or RUM.
</div>

## Requirements & Setup {#requirements-setup}

Exception Replay supports Python, Java, .NET, and PHP, and captures only APM-based exceptions. It
requires the [Datadog Agent][12] and an [APM-instrumented application][1]. You can enable it for an entire
environment, an individual service in-app, or a specific service using environment variables.

The enablement method depends on your tracer version and whether [Remote Configuration][2] is available. See the table
below for details.

| | By Environment<br>(Bulk) | By Service<br>(In-App) | By Service<br>(Env Var) |
|---|---|---|---|
| **How to Enable** | Enabled by default | Settings page | Environment variables |
| **Agent Version** | v7.49.0+ | v7.49.0+ | v7.49.0+ |
| **트레이서 최소 버전** | [Python][8] ≥ 3.15.0<br>[Java][9] ≥ 1.54.0<br>[.NET][10] ≥ 3.57.0<br>[PHP][11] ≥ 1.19.0 | [Python][8] ≥ 3.10.0<br>[Java][9] ≥ 1.48.0<br>[.NET][10] ≥ 3.29.0<br>[PHP][11] ≥ 1.14.0 | [Python][8] ≥ 1.16.0<br>[Java][9] ≥ 1.47.0<br>[.NET][10] ≥ 2.53.0<br>[PHP][11] ≥ 1.12.1 |
| **Remote Configuration Required?** | Yes | Yes | No |

**참고**: .NET의 경우, Exception Replay의 기본 활성화 여부는 SDK 버전에 따라 다릅니다.
- **3.57.0 이상**: Fleet Automation SDK 설정이나 Live Debugger 활성화와 같은 다른 Remote Configuration 설정이 적용된 서비스를 포함하여, Exception Replay가 기본적으로 활성화됩니다. 환경별로 Exception Replay를 활성화하거나 비활성화할 수도 있습니다.
- **3.43.0** ~ **3.56.x**: 다른 Remote Configuration 설정이 적용되지 않은 서비스에 대해서만 Exception Replay가 기본적으로 활성화됩니다.

To enable Exception Replay in-app, navigate to the Exception Replay {{< ui >}}Settings{{< /ui >}} page in Error Tracking, select the
desired environment or service, and toggle it to {{< ui >}}Enabled{{< /ui >}}.

{{< img src="tracing/error_tracking/error_tracking_exception_replay_enablement.mp4" video="true" alt="Enabling Exception Replay through the setting page" style="width:90%" >}}

If in-app enablement isn't available, set the environment variable:

```bash
DD_EXCEPTION_REPLAY_ENABLED=true
```

This can also be used to override in-app configuration and takes precedence when both are set.

### Create a logs index for Exception Replay snapshots {#create-a-logs-index-for-exception-replay-snapshots}

Create a logs index dedicated to Exception Replay snapshots and configure it with the desired retention and no sampling.

- Set the filter to match `source:dd_debugger`.
- Ensure the index takes precedence over other indexes matching this tag (the first match wins).

<div class="alert alert-info">
<b>Why create a logs index?</b>
Exception Replay snapshots are emitted as logs enriched with links back to the originating APM spans.
</div>

### Link your source code {#link-your-source-code}

If you enable the Datadog Source Code Integration, you can see code previews directly inside your Error Tracking stack
traces. When Exception Replay snapshots are captured, you can hover over variable names in the code preview to view
their captured values.

{{< img src="tracing/error_tracking/error_tracking_exception_replay_sci.mp4" video="true" alt="Exception Replay with source code integration" style="width:90%" >}}

## Sensitive data redaction {#sensitive-data-redaction}

Exception Replay applies automatic mode- and identifier-based redaction to ensure sensitive data is protected before
snapshots become available.

### Mode-based redaction {#mode-based-redaction}

Exception Replay has two redaction modes:

- {{< ui >}}Strict Mode{{< /ui >}}: Redacts all values except numbers and Booleans.
- {{< ui >}}Targeted Mode{{< /ui >}}: Redacts known sensitive patterns such as credit card numbers, API keys, IPs, and other PII. It also runs a high-entropy secrets scanner that automatically redacts likely secrets, which appear as `[REDACTED:HIGH_ENTROPY]` in snapshots.

These redaction modes cannot be disabled, only switched, and Targeted Mode is applied automatically in common
pre-production environments like `staging` or `preprod`.

### Identifier-based redaction {#identifier-based-redaction}

Variable values associated with [common sensitive identifiers][3] (for example, `password`, `accessToken`, and similar terms)
are scrubbed before snapshots leave the host. Additional language-specific redaction rules are built into each tracer
(for example, the Python tracer maintains a list of default sensitive identifiers).

You can extend redaction behavior through:

- Custom identifier-based redaction
- Class/type-based redaction rules
- Sensitive Data Scanner rules

See the [Dynamic Instrumentation Sensitive Data Scrubbing instructions][4] and [Sensitive Data Scanner][5] documentation
for configuration details.

<div class="alert alert-info">
<b>Why DI instructions?</b>
Exception Replay is built on <a href="/tracing/dynamic_instrumentation/">Dynamic Instrumentation (DI)</a>, so its
sensitive data scrubbing configuration options also apply here.
</div>

## Troubleshooting {#troubleshooting}

### Missing variable values {#missing-variable-values}

Exception Replay snapshots are rate-limited to **one snapshot per exception type per instance per hour**. In some
runtimes, a snapshot is only captured after the **second occurrence** for a given exception.

### Additional reasons a snapshot may not appear {#additional-reasons-a-snapshot-may-not-appear}

- Exception Replay not enabled
- Snapshot occurred outside selected time window
- Third-party package exclusions (use `DD_THIRD_PARTY_DETECTION_EXCLUDES` to include these)
- Logs with `source:dd_debugger` missing due to [Log Index][6] retention settings or [Exclusion Filters][7] in preceding indexes
- Exception Replay is not available in the FedRAMP region
- Java: On JDK 18 and below, classes compiled with the `-parameters` flag may not be supported. Spring 6+, Spring Boot 3+, and Scala use this flag by default.
- .NET: On FIPS-enabled hosts, tracer versions before 3.55.0 do not support Exception Replay. On Linux, the application can crash. Upgrade to tracer 3.55.0 or later to use Exception Replay. On earlier versions, set `DD_EXCEPTION_REPLAY_ENABLED=false` to avoid the crash.

Use the query `@error.debug_info_captured:true` in Error Tracking Explorer to find errors with Exception Replay
snapshots.

### BatchUploader WARN messages on GovCloud (Java) {#batchuploader-warn-messages-on-govcloud-java}

On GovCloud sites (`app.ddog-gov.com`), Java tracers may log periodic WARN messages from `com.datadog.debugger.uploader.BatchUploader` with HTTP 403 and text similar to `This traffic is not permitted on your account`. This is expected when debugger-related uploads are attempted on a site where Exception Replay, Dynamic Instrumentation, and Code Origin for Spans are not supported. Core APM functionality (traces, metrics, profiling, log injection) is not affected.

To stop these log messages, set the following environment variables on the Java application pod and restart the workload:

```bash
DD_EXCEPTION_REPLAY_ENABLED=false
DD_DYNAMIC_INSTRUMENTATION_ENABLED=false
DD_CODE_ORIGIN_FOR_SPANS_ENABLED=false
```

Alternatively, use JVM system properties:

```bash
-Ddd.exception.replay.enabled=false
-Ddd.dynamic.instrumentation.enabled=false
-Ddd.code.origin.for.spans.enabled=false
```

To confirm the fix, check the tracer startup JSON (`DATADOG TRACER CONFIGURATION`) and verify that `debugger_exception_enabled`, `debugger_enabled`, and `debugger_span_origin_enabled` are all `false`. WARN messages are rate-limited to approximately once every five minutes, so wait at least that long after restarting before confirming the messages have stopped.

## Further Reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/
[2]: /ko/tracing/guide/remote_config
[3]: https://github.com/DataDog/dd-trace-py/blob/main/ddtrace/debugging/_redaction.py
[4]: /ko/dynamic_instrumentation/sensitive-data-scrubbing/
[5]: /ko/security/sensitive_data_scanner/
[6]: https://app.datadoghq.com/logs/pipelines/indexes
[7]: /ko/logs/log_configuration/indexes/#exclusion-filters
[8]: /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/python/
[9]: /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/java/
[10]: /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core
[11]: /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/php
[12]: /ko/agent/
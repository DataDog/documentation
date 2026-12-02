---
title: Syslog Source
description: Learn how to collect logs sent to rsyslog or syslog-ng using the Observability Pipelines Worker.
disable_toc: false
products:
- name: Logs
  icon: logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
---

{{< product-availability >}}

## Overview

Use Observability Pipelines' rsyslog or syslog-ng to receive logs sent to rsyslog or syslog-ng.

You can also [forward third-party log to syslog](#forward-third-party-logs-to-syslog) and then send them to the Observability Pipelines Worker.

If your logs use a format that the Syslog source doesn't support, see [Parsing](#parsing).

## Prerequisites

{{% observability_pipelines/prerequisites/syslog %}}

## Setup

<div class="alert alert-danger">For Secrets Management: Only enter the identifiers for the syslog address and, if applicable, the TLS key pass. Do <b>not</b> enter the actual values.</div>

Set up this source when you [set up a pipeline][1]. You can set up a pipeline in the [UI][7], using the [API][8], or with [Terraform][9]. The instructions in this section are for setting up the source in the UI.

After you select the Syslog source in the pipeline UI:

1. Enter the identifier for your syslog address. If you leave it blank, the [default](#secret-defaults) is used.
1. In the {{< ui >}}Socket Type{{< /ui >}} dropdown menu, select the communication protocol you want to use: {{< ui >}}TCP{{< /ui >}} or {{< ui >}}UDP{{< /ui >}}.

{{% observability_pipelines/secrets_env_var_note %}}

### Optional TLS settings

{{% observability_pipelines/tls_settings %}}

{{% observability_pipelines/tls_settings_mtls %}}

## Parsing

The Observability Pipelines Worker makes a best effort to parse the following syslog formats:

- [RFC 6587][10]
- [RFC 5424][11]
- [RFC 3164][12]
- Other common variations, such as the NGINX syslog style

If the Worker can't parse a log, an error is logged.

### Parse unsupported syslog formats

If your logs use a format that the Syslog source doesn't support, or parsing fails often:

1. Use the [Socket source][13] instead of the Syslog source to receive the logs.
1. Add a [Custom Processor][14] to the pipeline to parse the logs with VRL. For example:
    - Use `parse_regex` to write your own parsing rules.
    - Use `parse_syslog` and handle parsing errors yourself. The following script keeps logs that fail to parse and adds the error to a `parse_error` field, so you can find them instead of losing them:
        ```
        parsed, err = parse_syslog(string!(.message))
        if err == null {
          . = merge(., parsed)
        } else {
          .parse_error = err
        }
        ```

## Secret defaults

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Secrets Management" %}}

- rsyslog or syslog-ng address identifier:
	- References the bind address, such `0.0.0.0:9997`, on which the Observability Pipelines Worker listens to receive logs from the Syslog forwarder.
	- The default identifier is `SOURCE_SYSLOG_ADDRESS`.
- rsyslog or syslog-ng  TLS passphrase identifier (when TLS is enabled):
	- The default identifier is `SOURCE_SYSLOG_KEY_PASS`.

{{% /tab %}}

{{% tab "Environment Variables" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/syslog %}}

{{% /tab %}}
{{< /tabs >}}

## Send logs to the Observability Pipelines Worker over syslog

{{% observability_pipelines/log_source_configuration/syslog %}}

## Forward third-party logs to the Observability Pipelines Worker

Syslog is a widely used logging protocol for sending network logs to a central server. Many network devices support syslog output, so you can forward third-party logs to the Observability Pipelines's syslog source for processing and routing. Examples of these third-party services include:

### Fortinet
- [Configure log forwarding][2]
- [Configuring syslog settings][3]

#### FortiAnalyzer timestamps in RFC 5424 format

When FortiAnalyzer forwards logs in RFC 5424 format, such as `fwd-syslog-format rfc-5424`, some versions add a UTC `Z` suffix to timestamps that are in the device's local time. If the device is in a time zone ahead of UTC, its logs arrive with timestamps in the future. Datadog drops logs with timestamps more than two hours in the future. As a result, these logs don't appear in Log Explorer, and the Worker doesn't report an error.

Fortinet logs include an `eventtime` key in the log message, such as `eventtime=1750917541612994190`. This value is the event's UTC time in epoch nanoseconds. To fix the timestamps, add a [Custom Processor][14] to your pipeline that sets the log's `timestamp` from `eventtime`:

1. In your pipeline, add a Custom Processor.
1. Add a function with the following script:
    ```
    parsed, err = parse_regex(string!(.message), r'eventtime=(?P<ns>\d{19})')
    if err == null {
      .timestamp = from_unix_timestamp!(to_int!(parsed.ns), unit: "nanoseconds")
    }
    ```

The script:
- Extracts the 19-digit `eventtime` value from the message and converts it to a timestamp.
- Uses the `if err == null` check to skip logs that don't contain `eventtime`. FortiAnalyzer often relays logs from other devices, such as Cisco ASA or F5. These logs don't have `eventtime` and must keep their original timestamp, so don't remove this check.

**Note**: The script assumes `eventtime` is in epoch nanoseconds. If your FortiOS version reports `eventtime` in a different unit, change the `\d{19}` pattern and the `unit` value to match.

If you can't modify your pipeline, you can use a [Grok Parser][16] and a [Date Remapper][17] on `eventtime` in [Log Pipelines][15] instead.

#### FortiAnalyzer timestamps that the Worker can't parse

Some FortiAnalyzer 7.6 versions forwarding in RFC 5424 format send a header timestamp with a colon before the milliseconds, such as `2026-11-18T11:36:36:000Z`. This timestamp format was seen with `fwd-syslog-transparent disable`. The Syslog source can't parse this timestamp, so it drops these logs.

To fix this, use the [Socket source][13] instead of the Syslog source, and add a [Custom Processor][14] that corrects the timestamp before parsing the log:

```
fixed = replace(string!(.message), r'^(?P<h><\d+>1 \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}):(?P<ms>\d{3})', "$h.$ms")
parsed, err = parse_syslog(fixed)
if err == null {
  . = merge(., parsed)
} else {
  .parse_error = err
}
```

### Palo Alto Networks
- [Configure log forwarding][4]
- [Forward traffic logs to a syslog server][5]

[1]: /observability_pipelines/configuration/set_up_pipelines/
[2]: https://help.fortinet.com/fa/faz50hlp/56/5-6-1/FMG-FAZ/2400_System_Settings/1600_Log%20Forwarding/0400_Configuring.htm
[3]: https://help.fortinet.com/fadc/4-5-1/olh/Content/FortiADC/handbook/log_remote.htm
[4]: https://docs.paloaltonetworks.com/pan-os/10-1/pan-os-admin/monitoring/configure-log-forwarding
[5]: https://knowledgebase.paloaltonetworks.com/KCSArticleDetail?id=kA10g000000ClRxCAK
[7]: https://app.datadoghq.com/observability-pipelines
[8]: /api/latest/observability-pipelines/
[9]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[10]: https://datatracker.ietf.org/doc/html/rfc6587
[11]: https://datatracker.ietf.org/doc/html/rfc5424
[12]: https://datatracker.ietf.org/doc/html/rfc3164
[13]: /observability_pipelines/sources/socket/
[14]: /observability_pipelines/processors/custom_processor/
[15]: https://app.datadoghq.com/logs/pipelines
[16]: /logs/log_configuration/processors/grok_parser/
[17]: /logs/log_configuration/processors/log_date_remapper/
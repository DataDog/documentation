---
title: Sources
description: Learn about the sources available for the Observability Pipelines Worker.
disable_toc: false
further_reading:
- link: "/observability_pipelines/configuration/set_up_pipelines/"
  tag: "Documentation"
  text: "Set up pipelines"
- link: "/observability_pipelines/processors/"
  tag: "Documentation"
  text: "Processors for your pipelines"
- link: "/observability_pipelines/destinations/"
  tag: "Documentation"
  text: "Observability Pipelines destinations"
---

## Overview

Use Observability Pipelines' sources to receive logs or metrics from different data sources. Sources have different prerequisites and settings. Some sources also need to be configured to send data to the Observability Pipelines Worker.

**Notes**:
- You can add a total of 10 sources for a pipeline.
- If you add multiple sources of the same type to a pipeline, you must use [Secrets Management][4]. For example, if you add two HTTP Client sources for two different HTTP clients, you must use secret identifiers for the HTTP client endpoint URL. You cannot use the default `SOURCE_HTTP_CLIENT_ENDPOINT_URL` to store two different HTTP client URIs.

## Sources

These are the available sources:

{{< tabs >}}
{{% tab "Logs" %}}

- [Akamai DataStream][1]
- [Amazon Data Firehose][2]
- [Amazon S3][3]
- [Azure Event Hubs][4]
- [Cloudflare Logpush][5]
- [CrowdStrike Falcon Data Replicator (FDR)][26]
- [Datadog Agent][6]
- [Filebeat][7]
- [Fluentd and Fluent Bit][8]
- [Google Pub/Sub][9]
- [HTTP Client][10]
- [HTTP Server][11]
- [Kafka][12]
- [Lambda Extension][13]
- [Lambda Forwarder][14]
- [Logstash][15]
- [MySQL][16]
- [Okta][17]
- [OpenTelemetry][18]
- [Socket][19]
- [Splunk HTTP Event Collector (HEC)][20]
- [Splunk Heavy or Universal Forwarders (TCP)][21]
- [SQL Server][27]
- [Sumo Logic Hosted Collector][22]
- [Syslog][23]
- [WebSocket][24]

[1]: /observability_pipelines/sources/akamai_datastream/
[2]: /observability_pipelines/sources/amazon_data_firehose/
[3]: /observability_pipelines/sources/amazon_s3/
[4]: /observability_pipelines/sources/azure_event_hubs/
[5]: /observability_pipelines/sources/cloudflare_logpush/
[6]: /observability_pipelines/sources/datadog_agent/
[7]: /observability_pipelines/sources/filebeat/
[8]: /observability_pipelines/sources/fluent/
[9]: /observability_pipelines/sources/google_pubsub/
[10]: /observability_pipelines/sources/http_client/
[11]: /observability_pipelines/sources/http_server/
[12]: /observability_pipelines/sources/kafka/
[13]: /observability_pipelines/sources/lambda_extension/
[14]: /observability_pipelines/sources/lambda_forwarder/
[15]: /observability_pipelines/sources/logstash/
[16]: /observability_pipelines/sources/mysql/
[17]: /observability_pipelines/sources/okta/
[18]: /observability_pipelines/sources/opentelemetry/
[19]: /observability_pipelines/sources/socket/
[20]: /observability_pipelines/sources/splunk_hec/
[21]: /observability_pipelines/sources/splunk_tcp/
[22]: /observability_pipelines/sources/sumo_logic/
[23]: /observability_pipelines/sources/syslog/
[24]: /observability_pipelines/sources/websocket/
[26]: /observability_pipelines/sources/crowdstrike_fdr/
[27]: /observability_pipelines/sources/sql_server/

{{% /tab %}}
{{% tab "Metrics" %}}

- [Datadog Agent][1]
- [OpenTelemetry][2]
- [Prometheus][25]

[1]: /observability_pipelines/sources/datadog_agent/
[2]: /observability_pipelines/sources/opentelemetry/
[25]: /observability_pipelines/sources/prometheus/

{{% /tab %}}
{{< /tabs >}}

## Standard metadata fields

All sources add the following standard metadata fields to ingested events:

| Field name     | Value type     | Example                      |
| -------------- | -------------- | ---------------------------- |
| `hostname`     | String         | `"ip-34-2-553.us.test"`      |
| `timestamp`    | String         | `"2024-06-17T22:25:55.439Z"` |
| `source_type`  | String         | `"splunk_tcp"`               |

For example, if this is the raw event:

```
{
  "foo": "bar"
}
```

Then the enriched event with the standard metadata fields is:

```
{
  "foo": "bar",
  "hostname": "ip-34-2-553.us.test",
  "timestamp": "2024-06-17T22:25:55.439Z",
  "source_type": "splunk_tcp"
}
```

You can see these standard metadata fields when you use the [`tap` command][2] to see the events sent through the source.

After events are ingested by the source, they get sent to different processors and destinations that might update those fields. For example, if the event is sent to the Datadog Logs destination, the timestamp field gets converted to UNIX format.

**Note**: The `bytes in per second` metric in the UI is for ingested raw events, not enriched events.

## TLS certificates

Enable TLS for Observability Pipelines to ensure that data are encrypted during transit. This prevents attackers from tampering with your data.

Observability Pipelines does not accept self-signed certificates by default because they do not provide secure trust verification and can potentially expose your environment to man-in-the-middle attacks.

To check if your certificate is self-signed, run this command:

```
openssl verify -CAfile certificate.pem certificate.pem
```

If the certificate is self-signed and verifies against itself, the output is:

```
certificate.pem: OK
```

Otherwise, you see the error `unable to get local issuer certificate`.

Instead of using a self-signed certificate, Datadog recommends the following:

1. Use a certificate signed by Certificate Authority (CA).
2. If you cannot use a CA-signed certificate, use a certificate from [Let's Encrypt][3].

If you must use a self-signed certificate because the above approaches are not possible, you can configure your environment to trust the self-signed certificate on the Observability Pipelines Worker host.

<div class="alert alert-warning">Datadog does not recommend self-signed certificates. They are less secure and are not appropriate for production or internet-facing use. If you must use self-signed certificates, limit usage to internal testing only.</a></div>

For the Worker host to trust the self-signed certificate:

- On Linux hosts, install the certificate in the OS trust store.
- In Kubernetes, you can either:
    - Build a custom container image that includes the certificate.
    - Mount the certificate and update the container's trust store manually.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /observability_pipelines/monitoring_and_troubleshooting/troubleshooting/#use-tap-to-see-your-data
[3]: https://letsencrypt.org/
[4]: /observability_pipelines/configuration/secrets_management/


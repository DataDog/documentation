---
title: DDOT Collector
description: The DDOT Collector is an OpenTelemetry Collector that Datadog builds and supports. Deploy it on Kubernetes with OpenTelemetry tooling, with or without the Datadog Agent.
aliases:
- "/opentelemetry/agent/"
further_reading:
- link: "https://learn.datadoghq.com/courses/using-ddot"
  tag: "Learning Center"
  text: "Using the DDOT Collector"
- link: "https://www.datadoghq.com/blog/boomi-observability-opentelemetry-datadog/"
  tag: "Blog"
  text: "Instrument and monitor Boomi integration flows with OpenTelemetry and Datadog"
- link: https://www.datadoghq.com/blog/llm-otel-semantic-convention
  tag: Blog
  text: Datadog LLM Observability natively supports OpenTelemetry GenAI Semantic Conventions
- link: https://www.datadoghq.com/blog/ddot-gateway
  tag: Blog
  text: Centralize and govern your OpenTelemetry pipeline with the DDOT gateway
- link: "https://www.datadoghq.com/blog/datadog-distribution-otel-collector/"
  tag: "Blog"
  text: "Unify OpenTelemetry and Datadog with the DDOT Collector"
- link: "https://www.datadoghq.com/blog/datadog-opentelemetry/"
  tag: "Blog"
  text: "Move to OpenTelemetry at your own pace with Datadog OpenTelemetry (DDOT)"
- link: "https://www.datadoghq.com/architecture/monitoring-kubernetes-with-datadog-distribution/"
  tag: "Architecture Center"
  text: "Monitoring Kubernetes with the DDOT Collector"

---

{{< callout header="false" btn_hidden="true" >}}
The DDOT Collector is in Preview.
{{< /callout >}}

## Overview

The Datadog OpenTelemetry (DDOT) Collector is Datadog's version of the OpenTelemetry Collector. It's open source, and Datadog builds and maintains it. Use it to collect, process, and route telemetry with standard OpenTelemetry configuration.

{{< img src="/opentelemetry/setup/otel-ddot-collector.png" alt="An OpenTelemetry SDK sends OTLP to the DDOT Collector, which exports to Datadog. A recommended Datadog Agent provides Remote Configuration." style="width:100%;" >}}

- **Use OpenTelemetry tooling**: Deploy the DDOT Collector on Kubernetes with the OpenTelemetry Operator, which Datadog recommends but doesn't require, or with Helm charts.
- **Configure your pipelines**: Receive telemetry from [DDOT SDKs][67], upstream OpenTelemetry SDKs, and other sources. Process it, and route it to Datadog and to other destinations.
- **Start with included components**: Use the curated set of [OpenTelemetry](#opentelemetry-collector-components) and [Datadog components](#datadog-components) on this page.
- **Get troubleshooting support**: Datadog Support troubleshoots Datadog-supported components. For coverage of community and custom components, see [Support levels][57].

The DDOT Collector sends telemetry with the Datadog Exporter, which improves export performance and reduces network traffic compared to OTLP export. Pipelines that use the OTLP HTTP exporter also work.

Datadog recommends running the Datadog Agent alongside the Collector for the Datadog-specific capabilities of DDOT SDKs and for Datadog Agent-based features, such as Cloud Network Monitoring. Traces, metrics, and logs still go over OTLP to the Collector. See [Feature Compatibility][77]. For the OpenTelemetry Collector that runs alongside the Datadog Agent, see [Agent's Collector][69]. On platforms other than Kubernetes, use the [upstream OpenTelemetry Collector][68] or the [Datadog Agent][64].

## Get started

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/getting_started/kubernetes/?tab=ddot" >}}
    <h3>Kubernetes quickstart</h3>
    Install the DDOT Collector and instrument an application with Datadog's installer script.
    {{< /nextlink >}}
    {{< nextlink href="/opentelemetry/setup/ddot_collector/kubernetes/" >}}
    <h3>Install the DDOT Collector on Kubernetes</h3>
    Deploy and configure the DDOT Collector yourself, with the OpenTelemetry Operator (recommended) or the OpenTelemetry Collector Helm chart.
    {{< /nextlink >}}
    {{< nextlink href="/opentelemetry/migrate/upstream_to_ddot_collector/" >}}
    <h3>Migrate from the upstream Collector</h3>
    Already run the upstream OpenTelemetry Collector? Switch it to the DDOT Collector by changing its image.
    {{< /nextlink >}}
{{< /whatsnext >}}

## Included components

The DDOT Collector includes the OpenTelemetry Collector components listed in this section. To build the Agent's Collector with other components, see [Add Components to the Agent's Collector][2].

### Support levels

For details on Datadog, community, and custom component support, see [Support levels][57] on the Compatibility page.

### OpenTelemetry Collector components

By default, the DDOT Collector includes these components. This list matches DDOT 7.87. The upstream components are also listed in the [DDOT {{% version key="ddot_version" %}} manifest][11]. The manifest doesn't list the Datadog Exporter and Datadog Connector, which Datadog builds separately.

{{% collapse-content title="Receivers" level="p" %}}

- [apachereceiver][79] (available since version 7.87.0)
- [apachesparkreceiver][80] (available since version 7.87.0)
- [dockerstatsreceiver][58] (available since version 7.81.0)
- [filelogreceiver][16]
- [fluentforwardreceiver][17]
- [haproxyreceiver][81] (available since version 7.87.0)
- [hostmetricsreceiver][18]
- [httpcheckreceiver][73] (available since version 7.85.0)
- [iisreceiver][82] (available since version 7.87.0, Windows only)
- [jaegerreceiver][19]
- [k8sclusterreceiver][70] (available since version 7.83.0)
- [k8seventsreceiver][74] (available since version 7.85.0)
- [k8sobjectsreceiver][59] (available since version 7.80.0)
- [kafkametricsreceiver][83] (available since version 7.87.0)
- [kafkareceiver][75] (available since version 7.85.0)
- [kubeletstatsreceiver][60] (available since version 7.81.0)
- [mysqlreceiver][84] (available since version 7.87.0)
- [nginxreceiver][85] (available since version 7.87.0)
- [otlpreceiver][20]
- [podmanreceiver][61] (available since version 7.81.0)
- [postgresqlreceiver][86] (available since version 7.87.0)
- [prometheusreceiver][21]
- [receivercreator][22]
- [sqlserverreceiver][87] (available since version 7.87.0)
- [zipkinreceiver][23]
- [nopreceiver][24]

{{% /collapse-content %}}

{{% collapse-content title="Processors" level="p" %}}

- [attributesprocessor][25]
- [batchprocessor][26]
- [cumulativetodeltaprocessor][27]
- [deltatorateprocessor][76] (available since version 7.85.0)
- [filterprocessor][28]
- [groupbyattrsprocessor][29]
- [k8sattributesprocessor][30]
- [memorylimiterprocessor][31]
- [probabilisticsamplerprocessor][32]
- [resourcedetectionprocessor][33]
- [resourceprocessor][34]
- [tailsamplingprocessor][36]
- [transformprocessor][37]

The `routingprocessor` was removed in version 7.71.0. Use the [routingconnector][56] instead.

{{% /collapse-content %}}

{{% collapse-content title="Exporters" level="p" %}}

- [datadogexporter][38]
- [debugexporter][39]
- [loadbalancingexporter][55]
- [otlpexporter][40]
- [otlphttpexporter][41]
- [nopexporter][43]

{{% /collapse-content %}}

{{% collapse-content title="Connectors" level="p" %}}

- [countconnector][71] (available since version 7.83.0)
- [datadogconnector][44]
- [routingconnector][56]
- [spanmetricsconnector][45]

{{% /collapse-content %}}

{{% collapse-content title="Extensions" level="p" %}}

- [datadogextension][62]
- [healthcheckextension][46]
- [k8sleaderelector][72] (available since version 7.83.0)
- [observer][47]
- [opampextension][78] (available since version 7.86.0)
- [pprofextension][48]
- [storage/filestorage][63]
- [zpagesextension][49]

{{% /collapse-content %}}

### Datadog components

In addition to standard OpenTelemetry components, Datadog provides and maintains the following custom components:

{{% collapse-content title="Datadog components" level="p" %}}

- [Infrastructure Attribute Processor][50]: An OpenTelemetry processor component that assigns [Kubernetes tags][53] to OTLP telemetry (metrics, traces, and logs) from a pod or a container in a pod. Datadog uses these tags to correlate your telemetry with your Kubernetes infrastructure. For how `service`, `env`, and `version` are set, see [unified service tagging][54].

- [Converter][51]: An OpenTelemetry converter component that enhances user-provided configurations. It offers an API to return both the original and enhanced configurations, automatically checking for known misconfigurations to reduce errors.

{{% /collapse-content %}}

The DDOT Collector and the Agent's Collector both include the [DD Flare Extension][52]. With the Agent's Collector, the extension adds the Collector's diagnostic information to a Datadog Agent flare.

## OpenTelemetry Collector versions

Each DDOT release includes these OpenTelemetry Collector versions:

| DDOT version | Beta version | Stable core version | Stable contrib version |
|--------------|--------------|---------------------|------------------------|
| 7.87.x       | v0.165.x     | v1.71.0             | v1.4.1                 |
| 7.86.x       | v0.163.0     | v1.69.0             | v1.2.0                 |
| 7.85.x       | v0.159.0     | v1.65.0             | -                      |
| 7.84.x       | v0.159.0     | v1.65.0             | -                      |

{{% collapse-content title="Earlier versions" level="p" %}}

| DDOT version | Beta version | Stable version |
|--------------|--------------|----------------|
| 7.83.x       | v0.158.0     | v1.64.0        |
| 7.82.x       | v0.155.0     | v1.61.0        |
| 7.81.x       | v0.154.0     | v1.60.0        |
| 7.80.x       | v0.152.0     | v1.58.0        |
| 7.79.x       | v0.150.0     | v1.56.0        |
| 7.78.x       | v0.147.0     | v1.53.0        |
| 7.77.x       | v0.145.0     | v1.51.0        |
| 7.76.x       | v0.144.0     | v1.50.0        |
| 7.75.x       | v0.142.0     | v1.48.0        |
| 7.74.x       | v0.140.0     | v1.46.0        |
| 7.73.x       | v0.138.0     | v1.44.0        |
| 7.72.x       | v0.136.0     | v1.42.0        |
| 7.71.x       | v0.133.0     | v1.39.0        |
| 7.70.x       | v0.131.0     | v1.37.0        |
| 7.69.x       | v0.129.0     | v1.35.0        |

{{% /collapse-content %}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[2]: /opentelemetry/setup/agent/custom_components
[11]: https://github.com/DataDog/datadog-agent/blob/{{% version key="ddot_version" %}}/comp/otelcol/collector-contrib/impl/manifest.yaml
[16]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/filelogreceiver/README.md
[17]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/fluentforwardreceiver/README.md
[18]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/hostmetricsreceiver/README.md
[19]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/jaegerreceiver/README.md
[20]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/receiver/otlpreceiver/README.md
[21]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/prometheusreceiver/README.md
[22]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/receivercreator/README.md
[23]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/zipkinreceiver/README.md
[24]: https://github.com/open-telemetry/opentelemetry-collector/tree/main/receiver/nopreceiver#readme
[25]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/attributesprocessor/README.md
[26]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/processor/batchprocessor/README.md
[27]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/cumulativetodeltaprocessor/README.md
[28]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/filterprocessor/README.md
[29]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/groupbyattrsprocessor/README.md
[30]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/k8sattributesprocessor/README.md
[31]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/processor/memorylimiterprocessor/README.md
[32]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/probabilisticsamplerprocessor/README.md
[33]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourcedetectionprocessor/README.md
[34]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourceprocessor/README.md
[36]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md
[37]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/transformprocessor/README.md
[38]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/exporter/datadogexporter/README.md
[39]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/exporter/debugexporter/README.md
[40]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/exporter/otlpexporter/README.md
[41]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/exporter/otlphttpexporter/README.md
[43]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/exporter/nopexporter/README.md
[44]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/connector/datadogconnector/README.md
[45]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/connector/spanmetricsconnector/README.md
[46]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/extension/healthcheckextension/README.md
[47]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/extension/observer/README.md
[48]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/extension/pprofextension/README.md
[49]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/extension/zpagesextension/README.md
[50]: https://github.com/DataDog/datadog-agent/tree/main/comp/otelcol/otlp/components/processor/infraattributesprocessor#readme
[51]: https://github.com/DataDog/datadog-agent/tree/main/comp/otelcol/converter#readme
[52]: https://github.com/DataDog/datadog-agent/tree/main/comp/otelcol/ddflareextension#readme
[53]: /containers/kubernetes/tag/?tab=datadogoperator#out-of-the-box-tags
[54]: /getting_started/tagging/unified_service_tagging/?tab=kubernetes
[55]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/exporter/loadbalancingexporter/README.md
[56]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/connector/routingconnector/README.md
[57]: /opentelemetry/compatibility/#support-levels
[58]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/dockerstatsreceiver/README.md
[59]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/k8sobjectsreceiver/README.md
[60]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/kubeletstatsreceiver/README.md
[61]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/podmanreceiver/README.md
[62]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/extension/datadogextension/README.md
[63]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/extension/storage/filestorage/README.md
[64]: /opentelemetry/setup/agent/
[67]: /opentelemetry/instrument/ddot_sdks/
[68]: /opentelemetry/setup/collector_exporter/
[69]: /opentelemetry/setup/agent/#agents-collector
[70]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/k8sclusterreceiver/README.md
[71]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/connector/countconnector/README.md
[72]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/extension/k8sleaderelector/README.md
[73]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/httpcheckreceiver/README.md
[74]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/k8seventsreceiver/README.md
[75]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/kafkareceiver/README.md
[76]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/deltatorateprocessor/README.md
[77]: /opentelemetry/compatibility/#feature-compatibility
[78]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/extension/opampextension/README.md
[79]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/apachereceiver/README.md
[80]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/apachesparkreceiver/README.md
[81]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/haproxyreceiver/README.md
[82]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/iisreceiver/README.md
[83]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/kafkametricsreceiver/README.md
[84]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/mysqlreceiver/README.md
[85]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/nginxreceiver/README.md
[86]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/postgresqlreceiver/README.md
[87]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/sqlserverreceiver/README.md

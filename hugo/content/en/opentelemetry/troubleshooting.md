---
title: Troubleshooting
further_reading:
- link: "https://opentelemetry.io/docs/collector/troubleshooting/"
  tag: "External Site"
  text: "OpenTelemetry Troubleshooting"
---

If you experience unexpected behavior using OpenTelemetry with Datadog, this guide may help you resolve the issue. If you continue to have trouble, contact [Datadog Support][1] for further assistance.

For application instrumentation problems, such as missing telemetry, duplicated spans, or SDK injection failures, see [Troubleshoot Instrumentation](/opentelemetry/instrument/troubleshooting/).

## DDOT SDK configuration

DDOT SDK startup logs report the effective values of important OpenTelemetry configuration settings. Use this information to check whether the SDK applied the configuration you intended when troubleshooting missing telemetry or unexpected behavior. The settings reported depend on the SDK language and version. A configuration log does not confirm successful telemetry delivery.

For instructions to enable and locate these logs, see [Tracer Startup Logs][18].

## Incorrect or unexpected hostnames

When using OpenTelemetry with Datadog, you might encounter various hostname-related issues. The following sections cover common scenarios and their solutions.

### Different Kubernetes hostname and node name

**Symptom**: When deploying in Kubernetes, the hostname reported by Datadog does not match the expected node name.

**Note**: When telemetry has both `k8s.node.name` and `k8s.cluster.name`, and no `cloud.provider` attribute, Datadog names the host `<NODE_NAME>-<CLUSTER_NAME>`. That name is expected, not an error. For the full order of hostname rules, see [Mapping OpenTelemetry Semantic Conventions to Hostnames][19].

**Cause**: This is typically the result of missing `k8s.node.name` (and optionally `k8s.cluster.name`) tags.

**Resolution**:

1. Configure the `k8s.pod.ip` attribute for your application deployment: 

   ```yaml
   env:
     - name: MY_POD_IP
       valueFrom:
         fieldRef:
           apiVersion: v1
           fieldPath: status.podIP
     - name: OTEL_RESOURCE_ATTRIBUTES
       value: k8s.pod.ip=$(MY_POD_IP)
   ```

2. Enable the `k8sattributes` processor in your Collector:

   ```yaml
   k8sattributes:
   [...]
   processors:
     - k8sattributes
   ```

Alternatively, you can override the hostname using the `datadog.host.name` attribute:

   ```yaml
   processors:
     transform:
       trace_statements:
         - context: resource
           statements:
             - set(attributes["datadog.host.name"], "${NODE_NAME}")
   ```

For more information on host-identifying attributes, see [Mapping OpenTelemetry Semantic Conventions to Hostnames][2]. For the recommended hostname configuration for your setup, see [Hostname and Tagging][9].

### Unexpected hostnames with AWS Fargate deployment

**Symptom**: In AWS Fargate environments, an incorrect hostname might be reported for traces.

**Cause**: In Fargate environments, the default resource detection may not properly identify the ECS metadata, leading to incorrect hostname assignment.

**Resolution**:

Configure the `resourcedetection` processor in your Collector configuration and enable the `ecs` detector:

```yaml
processors:
  resourcedetection:
    detectors: [env, ecs]
    timeout: 2s
    override: false
```

### Gateway collector not forwarding host metadata

**Symptom**: In a gateway deployment, telemetry from multiple hosts appears to come from a single host, or host metadata isn't being properly forwarded.

**Cause**: This occurs when the gateway collector configuration doesn't preserve or properly forward the host metadata attributes from the agent collectors.

**Resolution**:

1. Configure agent collectors to collect and forward host metadata:

   ```yaml
   processors:
     resourcedetection:
       detectors: [system, env]
     k8sattributes:
       passthrough: true
   ```

2. Configure the gateway collector to extract and forward necessary metadata:

   ```yaml
   processors:
     k8sattributes:
       extract:
         metadata: [node.name, k8s.node.name]
     transform:
       trace_statements:
         - context: resource
           statements:
             - set(attributes["datadog.host.use_as_metadata"], true)
   
   exporters:
     datadog:
       hostname_source: resource_attribute
   ```

For more information, see [Mapping OpenTelemetry Semantic Conventions to Infrastructure List Host Information][3].

### The same host shows up multiple times under different names

**Symptom**: A single host appears under multiple names in Datadog. For example, you might see one entry from the OpenTelemetry Collector (with the OTel logo) and another from the Datadog Agent.

**Cause**: When a host is monitored through more than one ingestion method (for example, OTLP + Datadog Agent, or DogStatsD + OTLP) without aligning on a single hostname resource attribute, Datadog treats each path as a separate host.

**Resolution**:
1. Identify all active telemetry ingestion paths sending data from the same machine to Datadog.
2. Choose a single hostname source and decide whether you want to rely on the Datadog Agent's hostname or a specific resource attribute (for example, `k8s.node.name`).
3. Configure each path (Agent, Collector, etc.) so that they report a consistent hostname. For example, if you're setting the hostname with OTLP attributes, configure your transform processor:
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: resource
            statements:
              - set(attributes["datadog.host.name"], "shared-hostname")
    ```
4. Validate in Datadog (Infrastructure List, host map, etc.) to confirm the host now appears under a single name.

## Host tag delays after startup

**Symptom**: You may experience a delay in host tags appearing on your telemetry data after starting the Datadog Agent or OpenTelemetry Collector. This delay typically lasts under 10 minutes but can extend up to 40-50 minutes in some cases.

**Cause**: This delay occurs because host metadata must be processed and indexed by Datadog's backend before tags can be associated with telemetry data.

**Resolution**:

Host tags configured in either the Datadog exporter configuration (`host_metadata::tags`) or the Datadog Agent's `tags` section are not immediately applied to telemetry data. The tags eventually appear after the backend resolves the host metadata.

Choose your setup for specific instructions:

{{< tabs >}}
{{% tab "Datadog Agent OTLP Ingestion" %}}

Configure `expected_tags_duration` in `datadog.yaml` to bridge the gap until host tags are resolved:

```yaml
expected_tags_duration: "15m"
```

This configuration adds the expected tags to all telemetry for the specified duration (in this example, 15 minutes).

{{% /tab %}}

{{% tab "OpenTelemetry Collector" %}}

Use the `transform` processor to set your host tags as OTLP attributes. For example, to add environment and team tags:

```yaml
processors:
  transform:
    trace_statements:
      - context: resource
        statements:
          # OpenTelemetry semantic conventions
          - set(attributes["deployment.environment.name"], "prod")
          # Datadog-specific host tags
          - set(attributes["ddtags"], "env:prod,team:backend")
...
```

This approach combines OpenTelemetry semantic conventions with Datadog-specific host tags to ensure proper functionality in both OpenTelemetry and Datadog environments.

{{% /tab %}}
{{< /tabs >}}

## Infrastructure tags are missing from telemetry

**Symptom**: You have enabled the `infraattributes` processor in your DDOT Collector configuration, but Kubernetes-level tags (like `k8s.pod.name`, `k8s.namespace.name`, or pod labels) are not appearing on your traces, metrics, or logs.

**Cause**: The `infraattributes` processor requires specific resource attributes on incoming telemetry to identify the source container.

If the `container.id` resource attribute is not present on the input, the processor attempts to automatically detect it. The following methods are tried, in order from highest to lowest precedence:

| Resource attributes                              | Detection method                  |
|--------------------------------------------------|-----------------------------------|
| `process.pid` (int)                              | Based on container's external PID |
| `datadog.container.cgroup_inode` (int)           | Based on container's cgroup inode |
| `k8s.pod.uid` (str) + `k8s.container.name` (str) | Based on container's pod and name |

If your telemetry does not provide attributes for any of these detection methods, the processor cannot look up the corresponding Kubernetes metadata.

**Resolution**:

Ensure your telemetry includes the required attributes by following these steps in order:

1.  **Use SDK auto-instrumentation (Preferred)**: Upgrade to a recent version of your language's OpenTelemetry auto-instrumentation. This is the preferred first step, as it often provides `container.id` or `process.pid` automatically. If these attributes are not being added automatically, check your SDK's documentation. Some SDKs (such as Go) provide a specific setting (such as [resource.WithContainerID][8]) to enable this.

2.  **Manually set resource attributes**: If auto-instrumentation doesn't add the necessary attributes, set them manually using `OTEL_RESOURCE_ATTRIBUTES`. This allows the processor to use the `k8s.pod.uid` and `k8s.container.name` detection method. For example:
    ```yaml
    env:
      - name: OTEL_SERVICE_NAME
        value: {{ .Chart.Name }}
      - name: OTEL_K8S_NAMESPACE
        valueFrom:
          fieldRef:
            apiVersion: v1
            fieldPath: metadata.namespace
      - name: OTEL_K8S_NODE_NAME
        valueFrom:
          fieldRef:
            apiVersion: v1
            fieldPath: spec.nodeName
      - name: OTEL_K8S_POD_NAME
        valueFrom:
          fieldRef:
            apiVersion: v1
            fieldPath: metadata.name
      - name: OTEL_K8S_POD_ID
        valueFrom:
          fieldRef:
            apiVersion: v1
            fieldPath: metadata.uid
      - name: OTEL_RESOURCE_ATTRIBUTES
        value: >-
          service.name=$(OTEL_SERVICE_NAME),
          k8s.namespace.name=$(OTEL_K8S_NAMESPACE),
          k8s.node.name=$(OTEL_K8S_NODE_NAME),
          k8s.pod.name=$(OTEL_K8S_POD_NAME),
          k8s.pod.uid=$(OTEL_K8S_POD_ID),
          k8s.container.name={{ .Chart.Name }},
          host.name=$(OTEL_K8S_NODE_NAME),
          deployment.environment.name=$(OTEL_K8S_NAMESPACE)
    ```
3.  **Use the Collector's `resourcedetection` processor**: If you cannot set resource attributes at the SDK or application level, you can use the Collector's `resourcedetection` processor. Place it before `infraattributes`.

4.  **Verify attributes**: Use the `debug` exporter in your DDOT Collector pipeline to confirm that the required resource attributes (like `container.id`, `process.pid`, or `k8s.pod.uid`) are present on your telemetry.

For more details on the attributes used by this processor, see the [Infrastructure Attribute Processor documentation][7].

## Unable to map 'team' attribute to Datadog team tag

**Symptom**: The team tag is not appearing in Datadog for logs and traces, despite being set as a resource attribute in OpenTelemetry configurations.

**Cause**: This happens because OpenTelemetry resource attributes need explicit mapping to Datadog's tag format using the `ddtags` attribute.

**Resolution**:

Use the OpenTelemetry Collector's transform processor to map the team resource attribute to the `ddtags` attribute:

```yaml
processors:
  transform/datadog_team_tag:
    metric_statements:
      - context: datapoint
        statements:
          - set(attributes["ddtags"], Concat(["team:", resource.attributes["team"]],""))
    log_statements:
      - context: log
        statements:
          - set(attributes["ddtags"], Concat(["team:", resource.attributes["team"]],""))
    trace_statements:
      - context: span
        statements:
          - set(attributes["ddtags"], Concat(["team:", resource.attributes["team"]],""))
```

<div class="alert alert-info">Replace <code>resource.attributes["team"]</code> with the actual attribute name if different in your setup (for example, <code>resource.attributes["arm.team.name"]</code>).</div>

To verify the configuration:

1. Restart the OpenTelemetry Collector to apply the changes.
2. Generate test logs and traces.
3. Check if the team tag appears in your Datadog logs and traces.
4. Verify that the team tag functions as expected in filtering and dashboards.

## Container tags not appearing on Containers page

**Symptom**: Container tags are not appearing on the Containers page in Datadog, which affects container monitoring and management capabilities.

**Cause**: This occurs when container resource attributes aren't properly mapped to Datadog's expected container metadata format.

**Resolution**:

When you use the Agent's OTLP endpoint, you need to set specific resource attributes to ensure proper container metadata association. For more information, see [Resource Attribute Mapping][4].

To verify the configuration:

1. Check the raw trace data to confirm that container IDs and tags are properly translated into Datadog format (for example, `container.id` should become `container_id`).
2. Verify that container metadata appears on the Containers page.

## Services or trace metrics are missing in APM

**Symptom**: Traces arrive in Datadog, but services don't appear in the Catalog or on service pages, or trace metrics such as request rate, errors, and latency are missing.

**Cause**: Datadog didn't receive trace metrics for the traces, or the traces don't identify their service and environment.

**Resolution**: Check the item that matches your setup:

- **Upstream Collector with the OTLP HTTP exporter**: Add the `span_metrics` connector. It generates the trace metrics that power the Catalog and service pages. It must be an exporter in your traces pipeline and a receiver in a metrics pipeline that exports to Datadog. It must also receive spans before any sampling, so that it counts all spans. See [Span metrics connector][10] and [Trace forward connector][15].
- **Upstream Collector with the Datadog Exporter**: Add the Datadog Connector to calculate trace metrics. It must be an exporter in your traces pipeline and a receiver in your metrics pipeline. See [Datadog Exporter and Connector][11].
- **DDOT Collector or the Agent's Collector**: Keep the Datadog Connector in your configuration. It must be an exporter in your traces pipeline and a receiver in your metrics pipeline. See [Install the DDOT Collector on Kubernetes][16] or [Set Up the Agent's Collector][14].
- **Agent's OTLP endpoint**: The Agent computes trace metrics by default. Check that APM is enabled in the Agent. Also check that your SDK doesn't set the `_dd.stats_computed` resource attribute, which tells the Agent to skip the computation. See [Agent's OTLP endpoint][17].
- **SDKs sending straight to the OTLP intake, with no Collector**: Datadog doesn't compute trace metrics by default for traces sent to the OTLP traces intake endpoint. Add the `compute_stats=true` header to your exporter configuration. The intake computes trace metrics only from the spans it receives, so sampling before the intake lowers them. Don't combine this header with the `span_metrics` connector in a Collector. See [Traces endpoint][12].
- **All setups**: Set the `service.name` and `deployment.environment.name` resource attributes. Without `service.name`, OpenTelemetry SDKs report a default name such as `unknown_service`. See [Unified service tagging][13].

## Missing metrics in Catalog and dashboards

**Symptom**: Metrics are not appearing in the Catalog and dashboards despite being properly collected.

**Cause**: This typically occurs due to incorrect or improperly mapped semantic conventions.

**Resolution**:

To verify the configuration:

1. Check that your metrics contain the required [semantic conventions][4].
2. Verify metric names follow OpenTelemetry naming conventions.
3. Confirm metrics are being properly translated to the Datadog format using the [metrics mapping reference][5].

<div class="alert alert-info">When working with semantic conventions, ensure you're following the latest OpenTelemetry specification for metric naming and attributes.</div>

## Port binding errors and connection failures

**Symptom**: You experience port conflicts or binding issues when deploying the Agent's Collector, or applications cannot connect to the Agent's Collector.

**Cause**: This typically occurs due to port naming conflicts, incorrect port configurations, or when multiple services attempt to use the same ports.

**Resolution**:

The Datadog Operator automatically binds the Agent's Collector to ports `4317` (named `otel-grpc`) and `4318` (named `otel-http`) by default.

To explicitly override the default ports, use the `features.otelCollector.ports` parameter:

```yaml
# Enable Features
features:
  otelCollector:
    enabled: true
    ports:
      - containerPort: 4317
        hostPort: 4317
        name: otel-grpc
      - containerPort: 4318
        hostPort: 4318
        name: otel-http
```

<div class="alert alert-danger">When configuring ports <code>4317</code> and <code>4318</code>, you must use the default names <code>otel-grpc</code> and <code>otel-http</code> respectively to avoid port conflicts.</div>

## Agent status shows the Agent's Collector as unreachable on port 7777

**Symptom**: The {{< ui >}}OTel Agent{{< /ui >}} section of the Agent [status command][20] output shows an error like the following:

```text
  Status: Not running or unreachable on https://localhost:7777.
  Error: Get "https://localhost:7777": dial tcp [::1]:7777: connect: connection refused
```

**Cause**: The Agent configuration enables the Agent's Collector (`otelcollector.enabled: true`), but no Agent's Collector process listens on port `7777`. The Agent reads the Collector's status from the Collector's `ddflare` extension, which listens on `localhost:7777` by default. This error appears when the Agent's Collector isn't installed, hasn't started, or exited because of an error such as an invalid configuration.

**Resolution**:

1. Check that the Agent's Collector is installed and running:
   - **Kubernetes**: Check that the Agent pod has a running `otel-agent` container. With Datadog Operator v1.22.0 or later, and with the Helm chart default `datadog.otelCollector.useStandaloneImage: true`, this container uses the `ddot-collector` image. The `ddot-collector` image requires Agent v7.67.0 or later. If you set `datadog.otelCollector.useStandaloneImage: false` in Helm, also set `agents.image.tagSuffix: full`.
   - **Docker and AWS Fargate**: Use the `-full` Agent image. The standard Agent image doesn't include the Agent's Collector.
   - **Linux**: Check that the `datadog-agent-ddot` service is running, for example with `sudo systemctl status datadog-agent-ddot`. If the service doesn't exist, install the Agent's Collector as described in [Install the Agent's Collector on Linux][21].
2. Check the Agent's Collector logs for startup errors. On Kubernetes, run `kubectl logs <AGENT_POD_NAME> -c otel-agent`.
3. If your Collector configuration sets a custom endpoint for the `ddflare` extension, set `otelcollector.extension_url` in `datadog.yaml` to the same address.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /help/
[2]: /opentelemetry/schema_semantics/hostname/
[3]: /opentelemetry/schema_semantics/host_metadata/
[4]: /opentelemetry/schema_semantics/semantic_mapping/
[5]: /opentelemetry/schema_semantics/metrics_mapping/#metrics-mappings
[6]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/resourcedetectionprocessor#readme
[7]: https://github.com/DataDog/datadog-agent/tree/main/comp/otelcol/otlp/components/processor/infraattributesprocessor#readme
[8]: https://pkg.go.dev/go.opentelemetry.io/otel/sdk/resource#WithContainerID
[9]: /opentelemetry/config/hostname_tagging/#hostname-recommendations
[10]: /opentelemetry/setup/collector_exporter/#span-metrics-connector
[11]: /opentelemetry/setup/collector_exporter/datadog_exporter/
[12]: /opentelemetry/setup/otlp_ingest/traces/
[13]: /opentelemetry/correlate/#prerequisite-unified-service-tagging
[14]: /opentelemetry/setup/agent/collector/
[15]: /opentelemetry/setup/collector_exporter/#trace-forward-connector
[16]: /opentelemetry/setup/ddot_collector/kubernetes/
[17]: /opentelemetry/setup/otlp_ingest_in_the_agent/
[18]: /tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[19]: /opentelemetry/mapping/hostname/
[20]: /agent/configuration/agent-commands/#agent-status-and-information
[21]: /opentelemetry/setup/agent/collector/linux/

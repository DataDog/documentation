---
title: Set Up the Datadog Agent's OTLP Endpoint
aliases:
  - /tracing/setup_overview/open_standards/otlp_ingest_in_the_agent/
  - /tracing/trace_collection/open_standards/otlp_ingest_in_the_agent/
  - /opentelemetry/otlp_ingest_in_the_agent/
  - /opentelemetry/interoperability/otlp_ingest_in_the_agent/
description: "Send OTLP data from your OpenTelemetry-instrumented applications to the Datadog Agent's OTLP endpoint."
further_reading:
- link: "/metrics/open_telemetry/otlp_metric_types"
  tag: "Documentation"
  text: "OTLP Metrics Types"
- link: "/opentelemetry/runtime_metrics/"
  tag: "Documentation"
  text: "OpenTelemetry Runtime Metrics"
- link: "https://www.datadoghq.com/architecture/datadog-agent-otlp-receiver-in-kubernetes/"
  tag: "Architecture Center"
  text: "Datadog Agent OTLP Receiver in Kubernetes"
---


The Datadog Agent's OTLP endpoint is a way to send telemetry data directly from applications instrumented with [OpenTelemetry SDKs][1] to the Datadog Agent. It's part of the core Datadog Agent, so you don't run a separate Collector. Since versions 6.32.0 and 7.32.0, the Datadog Agent can ingest OTLP traces and [OTLP metrics][2] through gRPC or HTTP. Since versions 6.48.0 and 7.48.0, the Datadog Agent can ingest OTLP logs through gRPC or HTTP.

The Datadog Agent's OTLP endpoint allows you to use observability features in the Datadog Agent. Some Datadog products, such as App and API Protection, Continuous Profiler, and Ingestion Rules, don't support data from applications instrumented with upstream OpenTelemetry SDKs. [OpenTelemetry Runtime Metrics are supported for some languages][10].

{{< img src="/opentelemetry/setup/otel-agents-otlp-endpoint.png" alt="Your application, instrumented with an OpenTelemetry SDK, sends OTLP to the Datadog Agent's OTLP endpoint. The Datadog Agent sends it to Datadog." style="width:100%;" >}}

## Initial setup

To get started, you first [instrument your application][3] with OpenTelemetry SDKs. Then, export the telemetry data in OTLP format to the Datadog Agent. Configuring this varies depending on the kind of infrastructure your service is deployed on, as described on the page below. Although the aim is to be compatible with the latest OTLP version, the Datadog Agent's OTLP endpoint is not compatible with all OTLP versions. The versions of OTLP that are compatible with the Datadog Agent are those that are also supported by the OTLP receiver in the OpenTelemetry Collector. To verify the exact versions supported, check the `go.opentelemetry.io/collector` version in the Datadog Agent `go.mod` file.

Read the OpenTelemetry instrumentation documentation to understand how to point your instrumentation to the Datadog Agent. The `receiver` section described below follows the [OpenTelemetry Collector OTLP receiver configuration schema][5].

<div class="alert alert-warning">The supported setup is an ingesting Datadog Agent deployed on every OpenTelemetry-data generating host. You cannot send OpenTelemetry telemetry from collectors or instrumented apps running on one host to a Datadog Agent on a different host. But, provided the Datadog Agent is local to the collector or SDK instrumented app, you can set up multiple pipelines.</div>

For hostname recommendations for OTLP ingestion by the Datadog Agent, see [Hostname and Tagging][11].

## Enable the Datadog Agent's OTLP endpoint {#enabling-otlp-ingestion-on-the-datadog-agent}

{{< tabs >}}
{{% tab "Host" %}}

OTLP ingestion is off by default, and you can turn it on by updating your `datadog.yaml` file configuration or by setting environment variables. The following `datadog.yaml` configurations enable endpoints on the default ports. When enabled, metrics and traces ingestion is on by default. Logs ingestion is disabled by default to prevent unexpected logs billing.

{{% otel-endpoint-note %}}

For gRPC, default port 4317:

```yaml
otlp_config:
  receiver:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
  logs:
    enabled: false
```
For HTTP, default port 4318:

```yaml
otlp_config:
  receiver:
    protocols:
      http:
        endpoint: 0.0.0.0:4318
  logs:
    enabled: false
```

Alternatively, configure the endpoints by providing the port through the environment variables:

- For gRPC (`localhost:4317`): `DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_GRPC_ENDPOINT`
- For HTTP (`localhost:4318`): `DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_HTTP_ENDPOINT`

These must be passed to both Datadog Agent processes, the core Agent and the trace Agent. If running in a containerized environment, use `0.0.0.0` instead of `localhost` to ensure the server is available on non-local interfaces.

Configure either gRPC or HTTP for this feature. Here is [an example application that shows configuration for both][1].

[1]: https://gist.github.com/gbbr/4a54dd02d34ad05e694952e0a02e1c67
{{% /tab %}}
{{% tab "Docker" %}}

1. Follow the [Datadog Docker Agent setup][1].

2. For the Datadog Agent container, set the following endpoint environment variables and expose the corresponding port:
   - For gRPC: Set `DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_GRPC_ENDPOINT` to `0.0.0.0:4317` and expose port `4317`.
   - For HTTP: Set `DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_HTTP_ENDPOINT` to `0.0.0.0:4318` and expose port `4318`.

<div class="alert alert-danger">
<strong>Known Issue</strong>: Starting with Datadog Agent version 7.61.0, OTLP ingestion pipelines may fail to start in Docker environments, displaying the error: <code>Error running the OTLP ingest pipeline: failed to register process metrics: process does not exist</code>.<br><br>
If you are using an affected version, you can use one of these workarounds:<br><br>
1. Set the environment variable <code>HOST_PROC</code> to <code>/proc</code> in your Datadog Agent Docker container.<br>
2. Remove <code>/proc/:/host/proc/:ro</code> from <code>volumes</code> in your Datadog Agent Docker container.<br>
3. Set <code>pid</code> to <code>host</code> in your Datadog Agent Docker container.<br><br>
These configurations can be applied through either the <code>docker</code> command or Docker compose file.</div>

[1]: /agent/docker/
{{% /tab %}}
{{% tab "Datadog Operator" %}}

1.  Follow the [Datadog Agent setup for Kubernetes][1] for the base installation.

2.  Enable the preferred protocol gRPC or HTTP in your Operator's `datadog-agent.yaml` manifest:

    For gRPC:
    ```yaml
    apiVersion: datadoghq.com/v2alpha1
    kind: DatadogAgent
    metadata:
      name: datadog
    spec:
      # (...)
      features:
        otlp:
          receiver:
            protocols:
              grpc:
                enabled: true
    ```
    
    For HTTP:
    ```yaml
    apiVersion: datadoghq.com/v2alpha1
    kind: DatadogAgent
    metadata:
      name: datadog
    spec:
      # (...)
      features:
        otlp:
          receiver:
            protocols:
              http:
                enabled: true
    ```

{{% k8s-operator-redeploy %}}

This enables each protocol in the default port (`4317` for OTLP/gRPC and `4318` for OTLP/HTTP). Metrics and traces are enabled by default.

[1]: /agent/kubernetes/
{{% /tab %}}
{{% tab "Helm" %}}

1.  Follow the [Datadog Agent setup for Kubernetes][1] for the base installation.

2.  Enable the preferred protocol gRPC or HTTP in your Helm's `datadog-values.yaml` file:

    For gRPC:
    ```yaml
    datadog:
      # (...)
      otlp:
        receiver:
          protocols:
            grpc:
              enabled: true
    ```

    For HTTP:
    ```yaml
    datadog:
      # (...)
      otlp:
        receiver:
          protocols:
            http:
              enabled: true
    ```

{{% k8s-helm-redeploy %}}

This enables each protocol in the default port (`4317` for OTLP/gRPC and `4318` for OTLP/HTTP). Metrics and traces are enabled by default.

[1]: /agent/kubernetes/
{{% /tab %}}
{{% tab "Manual (Daemonset)" %}}

1.  Follow the [Manual Kubernetes installation guide][1] for the base installation.

2.  Configure the following environment variables in both the `trace-agent` container and the core `agent` container:

    For gRPC:
    ```yaml
    name: DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_GRPC_ENDPOINT # enables gRPC receiver on port 4317
    value: "0.0.0.0:4317"
    ```

    For HTTP:
    ```yaml
    name: DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_HTTP_ENDPOINT # enables HTTP receiver on port 4318
    value: "0.0.0.0:4318"
    ```

3. Map the container ports 4317 or 4318 to the host port for the core `agent` container:

    For gRPC:
    ```yaml
    ports:
      - containerPort: 4317
        hostPort: 4317
        name: traceportgrpc
        protocol: TCP
    ```

    For HTTP
    ```yaml
    ports:
      - containerPort: 4318
        hostPort: 4318
        name: traceporthttp
        protocol: TCP
    ```

[1]: /containers/guide/kubernetes_daemonset/
{{% /tab %}}
{{% tab "AWS Lambda" %}}

For detailed instructions on using OpenTelemetry with AWS Lambda and Datadog, including:

- Instrumenting your Lambda functions with OpenTelemetry
- Using OpenTelemetry API support within Datadog SDKs
- Sending OpenTelemetry traces to the Datadog Lambda Extension

See the Serverless documentation for [AWS Lambda and OpenTelemetry][100].

[100]: /serverless/aws_lambda/opentelemetry/
{{% /tab %}}
{{< /tabs >}}

### Enabling OTLP logs ingestion

OTLP logs ingestion is disabled by default to avoid unexpected billing. To enable it, you must explicitly enable both log collection and OTLP logs ingestion.

{{< tabs >}}
{{% tab "Host" %}}

1. Enable log collection by following [Datadog Agent log collection setup for hosts][7]:

   ```yaml
   logs_enabled: true
   ```

2. Set `otlp_config.logs.enabled` to true:

   ```yaml
   otlp_config:
     logs:
       enabled: true
   ```

[7]: /agent/logs/
{{% /tab %}}
{{% tab "Docker" %}}

Set the following environment variables in the Datadog Agent container:

- `DD_LOGS_ENABLED=true`
- `DD_OTLP_CONFIG_LOGS_ENABLED=true`

{{% /tab %}}
{{% tab "Datadog Operator" %}}

In your `datadog-agent.yaml` file
```yaml
spec:
  # (...)
  features:
    otlp:
      #(... enable gRPC or HTTP ingestion...)
    logCollection:
      enabled: true
  override:
    nodeAgent:
      containers:
        agent:
          env:
            - name: DD_OTLP_CONFIG_LOGS_ENABLED
              value: "true"
```

{{% k8s-operator-redeploy %}}

{{% /tab %}}
{{% tab "Helm" %}}

In your `datadog-values.yaml` file:

```yaml
datadog:
  # (...)
  otlp:
    #(... enable gRPC or HTTP ingestion...)
    logs:
      enabled: true
  logs:
    enabled: true
```

{{% k8s-helm-redeploy %}}

{{% /tab %}}
{{% tab "Manual (Daemonset)" %}}

Set the following environment variables in the core Datadog Agent container:

```yaml
- name: DD_LOGS_ENABLED
  value: "true"
- name: DD_OTLP_CONFIG_LOGS_ENABLED
  value: "true"
```

For more information, see [log collection with your DaemonSet][8].

[8]: /containers/guide/kubernetes_daemonset/#log-collection
{{% /tab %}}
{{< /tabs >}}

There are many other environment variables and settings supported in the Datadog Agent. For an overview, see [Datadog Agent configuration files][6].

## Sending OpenTelemetry traces, metrics, and logs to Datadog Agent

After enabling OTLP ingestion on the Datadog Agent, configure your OpenTelemetry-instrumented application to export telemetry data to the Datadog Agent's OTLP endpoint. Set the `OTEL_EXPORTER_OTLP_ENDPOINT` environment variable in your **application** environment to direct data to the Datadog Agent. Without this configuration, your application does not send telemetry data to the Datadog Agent, even if the Datadog Agent's OTLP receiver is enabled.

{{< tabs >}}
{{% tab "Host" %}}
Set the `OTEL_EXPORTER_OTLP_ENDPOINT` environment variable in your application's environment:

For gRPC:
```shell
export OTEL_EXPORTER_OTLP_ENDPOINT="http://localhost:4317"
```

For HTTP:
```shell
export OTEL_EXPORTER_OTLP_ENDPOINT="http://localhost:4318"
```
{{% /tab %}}

{{% tab "Docker" %}}
1. For the application container, set `OTEL_EXPORTER_OTLP_ENDPOINT` environment variable to point to the Datadog Agent container. For example:

   ```
   OTEL_EXPORTER_OTLP_ENDPOINT=http://<datadog-agent>:4318
   ```

2. Both containers must be defined in the same bridge network, which is handled automatically if you use Docker Compose. Otherwise, follow the Docker example in [Tracing Docker Applications][1] to set up a bridge network with the correct ports.

[1]: /agent/docker/apm/#docker-network
{{% /tab %}}

{{% tab "Kubernetes" %}}
In the application deployment file, configure the endpoint that the OpenTelemetry client sends traces to with the `OTEL_EXPORTER_OTLP_ENDPOINT` environment variable.

For gRPC:
```yaml
env:
 - name: HOST_IP
   valueFrom:
     fieldRef:
       fieldPath: status.hostIP
 - name: OTEL_EXPORTER_OTLP_ENDPOINT
   value: "http://$(HOST_IP):4317" # sends to gRPC receiver on port 4317
```

For HTTP:
```yaml
env:
 - name: HOST_IP
   valueFrom:
     fieldRef:
       fieldPath: status.hostIP
 - name: OTEL_EXPORTER_OTLP_ENDPOINT
   value: "http://$(HOST_IP):4318" # sends to HTTP receiver on port 4318
```
**Note**: To enrich container tags for custom metrics, set the appropriate resource attributes in the application code where your OTLP metrics are generated. For example, set the `container.id` resource attribute using a container [resource detector][1].

[1]: https://opentelemetry.io/docs/concepts/resources/#resource-detectors
{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-info">When configuring the endpoint for sending traces, ensure you use the correct path required by your OTLP library. Some libraries expect traces to be sent to the <code>/v1/traces</code> path, while others use the root path <code>/</code>.</div>

## Receive OTLP over a Unix domain socket

The Datadog Agent's OTLP endpoint can listen on a Unix domain socket instead of a TCP port. For each protocol, set `transport` to `unix` and set `endpoint` to the socket path:

```yaml
otlp_config:
  receiver:
    protocols:
      grpc:
        transport: unix
        endpoint: /var/run/datadog/otlp-grpc.sock
      http:
        transport: unix
        endpoint: /var/run/datadog/otlp-http.sock
```

For gRPC, you can also set the `DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_GRPC_TRANSPORT` and `DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_GRPC_ENDPOINT` environment variables.

HTTP over a Unix domain socket requires Datadog Agent v7.76.0 or later. Earlier versions reject the `transport` key under `http`, and the OTLP endpoint doesn't start for any protocol.

If the Agent stops without a clean shutdown, the socket file can remain, and the OTLP endpoint fails to start with `bind: address already in use`. Delete the socket file before you restart the Agent.

Your application must be able to reach the socket file. In containers, mount the socket's directory into both the Agent container and the application container.

Connecting to the socket requires write permission on the socket file. The Agent creates the socket with its process's default file permissions, which typically allow only the Agent's user to write to it. Run the application as the same user, or change the socket's permissions.

Configure your OpenTelemetry SDK's OTLP exporter to connect to the socket. Unix domain socket support depends on the SDK and exporter, so check your SDK's exporter documentation.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://opentelemetry.io/docs/instrumentation/
[2]: /metrics/open_telemetry/otlp_metric_types/
[3]: https://opentelemetry.io/docs/concepts/instrumenting/
[4]: https://github.com/DataDog/datadog-agent/blob/main/CHANGELOG.rst
[5]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/receiver/otlpreceiver/config.md
[6]: /agent/configuration/agent-configuration-files/
[10]: /opentelemetry/runtime_metrics/
[11]: /opentelemetry/config/hostname_tagging/#otlp-ingestion-by-the-datadog-agent

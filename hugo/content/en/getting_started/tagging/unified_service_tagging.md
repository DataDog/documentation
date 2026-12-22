---
title: Unified Service Tagging
description: Connect telemetry across traces, metrics, and logs using standardized env, service, and version tags for consistent monitoring.
further_reading:
- link: "/getting_started/tagging/using_tags"
  tag: "Documentation"
  text: "Learn how to use tags in the Datadog app"
- link: "/tracing/version_tracking"
  tag: "Documentation"
  text: "Use Version tags within Datadog APM to monitor deployments"
- link: "https://www.datadoghq.com/blog/autodiscovery-docker-monitoring/"
  tag: "Blog"
  text: "Learn more about Autodiscovery"
- link: "https://www.datadoghq.com/blog/aws-lambda-microvm-monitoring/"
  tag: "Blog"
  text: "Monitor and troubleshoot AWS Lambda MicroVMs with Datadog"
algolia:
  tags: ['unified service tags','unified','unified service','service tags']
---

## Overview

Unified service tagging ties Datadog telemetry together by using three [reserved tags][1]: `env`, `service`, and `version`.

With these three tags, you can:

- Identify deployment impact with trace and container metrics filtered by version
- Navigate seamlessly across traces, metrics, and logs with consistent tags
- View service data based on environment or version in a unified fashion

{{< img src="tagging/unified_service_tagging/overview.mp4" alt="Unified Service Tagging" video=true >}}

**Notes**:

- The `version` tag is expected to change with each new application deployment. Two different versions of your application's code should have distinct `version` tags.
- The official `service` of a log defaults to the container short-image if no Autodiscovery logs configuration is present. To override the official `service` of a log, use the Unified Service Tagging options below or add a full custom [Docker][21] or [Kubernetes][22] Autodiscovery log configuration.
- Host information is excluded for database and cache spans because the host associated with the span is not the database/cache host.

### Requirements

- Unified service tagging requires the setup of a [Datadog Agent][3] that is 6.19.x/7.19.x or higher.

- Unified service tagging requires an SDK version that supports new configurations of the [reserved tags][1]. More information can be found per language in the [setup instructions][4].


| Language         | Minimum SDK Version |
|--------------|------------|
| .NET    |  1.17.0+       |
| C++    |  0.1.0+       |
| Go         |  1.24.0+       |
| Java   |  0.50.0+      |
| Node    |  0.20.3+       |
| PHP  |  0.47.0+      |
| Python  |  0.38.0+      |
| Ruby  |  0.34.0+      |

- Unified service tagging requires knowledge of configuring tags. If you are unsure of how to configure tags, read the [Getting Started with Tagging][1] and [Assigning Tags][5] documentation before proceeding to configuration.

## Configuration

To start configuring unified service tagging, choose your environment:

- [Containerized](#containerized-environment)
- [Non-Containerized](#non-containerized-environment)
- [Serverless](#serverless-environment)
- [OpenTelemetry](#opentelemetry)

### Containerized environment

In containerized environments, `env`, `service`, and `version` are set through the service's environment variables or labels (for example, Kubernetes deployment and pod labels, Docker container labels). The Datadog Agent detects this tagging configuration and applies it to the data it collects from containers.

To setup unified service tagging in a containerized environment:

1. Enable [Autodiscovery][6]. This allows the Datadog Agent to automatically identify services running on a specific container and gathers data from those services to map environment variables to the `env`, `service,` and `version` tags.

2. If you are using [Docker][2], make sure the Agent can access your container's [Docker socket][7]. This allows the Agent detect the environment variables and map them to the standard tags.

3. Configure your environment that corresponds to your container orchestration service based on either full configuration or partial configuration as detailed below.

#### Configuration

{{< tabs >}}
{{% tab "Kubernetes" %}}

##### Full configuration

To get the full range of unified service tagging in Kubernetes, add the following labels to both the parent workload and the pod template.

- `tags.datadoghq.com/env: "<ENV>"`
- `tags.datadoghq.com/service: "<SERVICE>"`
- `tags.datadoghq.com/version: "<VERSION>" `

For APM-enabled applications additionally set the environment variables `DD_ENV`, `DD_SERVICE`, and `DD_VERSION` for the Datadog tracers.

You can set these environment variables manually or with the [Kubernetes's downward API][2]. If you are using the Cluster Agent's [Admission Controller][1] to mutate your pods, those three environment variables are automatically injected to match your labels.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    tags.datadoghq.com/env: "<ENV>"
    tags.datadoghq.com/service: "<SERVICE>"
    tags.datadoghq.com/version: "<VERSION>" 
# (...)
spec: 
  template:
    metadata:
      labels:
        tags.datadoghq.com/env: "<ENV>"
        tags.datadoghq.com/service: "<SERVICE>"
        tags.datadoghq.com/version: "<VERSION>" 
    containers:
    - # (...)
      env:
        - name: DD_ENV
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/env']
        - name: DD_SERVICE
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/service']
        - name: DD_VERSION
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/version']
```

You can also use the OpenTelemetry Resource Attributes environment variables to set the `env`, `service`, and `version` tags:

```yaml
  containers:
  -  ...
     env:
         - name: OTEL_RESOURCE_ATTRIBUTES
           value: "service.name=<SERVICE>,service.version=<VERSION>,deployment.environment.name=<ENV>"
         - name: OTEL_SERVICE_NAME
           value: "<SERVICE>"
```
<div class="alert alert-danger">The <code>OTEL_SERVICE_NAME</code> environment variable takes precedence over the <code>service.name</code> attribute in the <code>OTEL_RESOURCE_ATTRIBUTES</code> environment variable.</div>

These labels cover Kubernetes CPU, memory, network, and disk metrics, as well as general container tagging and log collection. These labels are also used by the Cluster Agent and its reported [Kubernetes State Metrics][3].

##### Partial configuration

###### Global env handling
If your Kubernetes cluster is entirely a single environment, for example, only `env:production` nodes and workloads, you can provide this to your Agent configuration rather than tagging each workload individually.

With the Datadog Operator:
```yaml
#(...)
spec:
  global:
    tags:
      - "env:<ENV>"
```

With the Datadog Helm Chart:
```yaml
datadog:
  #(...)
  tags:
    - "env:<ENV>"
```

This establishes this as a host-level tag inherited on all your data associated with each host. This is also applied to all [Kubernetes State Metrics][3] and is the default `env` on your APM spans. Take care with these tags, as if you have a global `env` tag set and a *different* `env` tag set on your pod, that pod's data contains **both** `env` tags.

###### Pod-level metrics

The `DD_ENV`, `DD_SERVICE`, and `DD_VERSION` environment variables are only required if you are using APM in your applications; otherwise, you can omit them. Add the following standard labels (`tags.datadoghq.com`) to the pod spec, as well as optionally to the parent workload, like the Deployment, StatefulSet, or Job:

```yaml
template:
  metadata:
    labels:
      tags.datadoghq.com/env: "<ENV>"
      tags.datadoghq.com/service: "<SERVICE>"
      tags.datadoghq.com/version: "<VERSION>" 
```

If you have multiple containers per pod, you can specify standard labels by container:

```yaml
tags.datadoghq.com/<CONTAINER_NAME>.env
tags.datadoghq.com/<CONTAINER_NAME>.service
tags.datadoghq.com/<CONTAINER_NAME>.version 
```

###### Datadog SDK and StatsD client

To configure [Datadog SDK][5] and [StatsD client][6] environment variables, use the [Kubernetes's downward API][2] in the format below:

```yaml
containers:
-  ...
    env:
        - name: DD_ENV
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/env']
        - name: DD_SERVICE
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/service']
        - name: DD_VERSION
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/version'] 
```

[1]: /agent/cluster_agent/admission_controller/
[2]: https://kubernetes.io/docs/tasks/inject-data-application/downward-api-volume-expose-pod-information/#capabilities-of-the-downward-api
[3]: /integrations/kubernetes_state_core/?tab=helm#data-collected
[4]: https://github.com/DataDog/integrations-core/blob/master/kubernetes_state/datadog_checks/kubernetes_state/data/conf.yaml.example
[5]: /tracing/send_traces/
[6]: /integrations/statsd/

{{% /tab %}}

{{% tab "Docker" %}}
##### Full configuration

Set the `DD_ENV`, `DD_SERVICE`, and `DD_VERSION` environment variables and corresponding Docker labels for your container to get the full range of unified service tagging.

The values for `service` and `version` can be provided in the Dockerfile:

```yaml
ENV DD_SERVICE <SERVICE>
ENV DD_VERSION <VERSION> 

LABEL com.datadoghq.tags.service="<SERVICE>"
LABEL com.datadoghq.tags.version="<VERSION>" 
```

Since `env` is likely determined at deploy time, you can inject the environment variable and label later:

```shell
docker run -e DD_ENV=<ENV> -l com.datadoghq.tags.env=<ENV> ...
```

You may also prefer to set everything at deploy time:

```shell
docker run -e DD_ENV="<ENV>" \
           -e DD_SERVICE="<SERVICE>" \
           -e DD_VERSION="<VERSION>" \ 
           -l com.datadoghq.tags.env="<ENV>" \
           -l com.datadoghq.tags.service="<SERVICE>" \
           -l com.datadoghq.tags.version="<VERSION>" \ 
           ...
```

##### Partial configuration

If your service has no need for the Datadog environment variables (for example, third party software like Redis, PostgreSQL, NGINX, and applications not traced by APM) you can use the Docker labels:

```yaml
com.datadoghq.tags.env
com.datadoghq.tags.service
com.datadoghq.tags.version 
```

As explained in the full configuration, these labels can be set in a Dockerfile or as arguments for launching the container.

{{% /tab %}}

{{% tab "ECS" %}}

<div class="alert alert-danger">
On ECS Fargate using Fluent Bit or FireLens, unified service tagging is only available for metrics and traces, not log collection.
</div>

##### Full configuration

Set the `DD_ENV`, `DD_SERVICE`, and `DD_VERSION` (optional with automatic version tagging) environment variables and corresponding Docker labels in the runtime environment of each service's container to get the full range of unified service tagging. For instance, you can set all of this configuration in one place through your ECS task definition:

```
"environment": [
  {
    "name": "DD_ENV",
    "value": "<ENV>"
  },
  {
    "name": "DD_SERVICE",
    "value": "<SERVICE>"
  },
  {
    "name": "DD_VERSION",
    "value": "<VERSION>"
  }
   
],
"dockerLabels": {
  "com.datadoghq.tags.env": "<ENV>",
  "com.datadoghq.tags.service": "<SERVICE>",
  "com.datadoghq.tags.version": "<VERSION>"
}
```

The environment variables configure the Datadog SDK, which tags the traces and custom metrics that your application sends. The Docker labels let the Datadog Agent tag the metrics it collects about the container.

On ECS Fargate, the Agent can't read the environment variables of other containers in the task. It tags container metrics from each container's Docker labels instead. Without the `com.datadoghq.tags.*` Docker labels, container metrics such as `ecs.fargate.*` don't have `env`, `service`, or `version` tags.

<div class="alert alert-danger">
On ECS Fargate, you must add these tags to your application container, <strong>not</strong> the Datadog Agent container.
</div>

##### Partial configuration

If your service has no need for the Datadog environment variables (for example, third party software like Redis, PostgreSQL, NGINX, and applications not traced by APM) you can use the Docker labels in your ECS task definition:

```
"dockerLabels": {
  "com.datadoghq.tags.env": "<ENV>",
  "com.datadoghq.tags.service": "<SERVICE>",
  "com.datadoghq.tags.version": "<VERSION>"
}
```

{{% /tab %}}
{{% /tabs %}}

##### Automatic version tagging for APM data in containerized environments

<div class="alert alert-info">This feature is only enabled for <a href="/tracing/">Application Performance Monitoring (APM)</a> data.</div>

You can use the `version` tag in APM to [monitor deployments][18] and to identify faulty code deployments through [Automatic Faulty Deployment Detection][19].

For APM data, Datadog sets the `version` tag for you in the following priority order. If you manually set `version`, Datadog does not override your `version` value.

| Priority         | Version Value |
|--------------|------------|
| 1    |  {your version value}       |
| 2   | {image_tag}_{first_7_digits_of_git_commit_sha}       |
| 3         |  {image_tag} or {first_7_digits_of_git_commit_sha} if only one is available      |

Requirements: 
- Datadog Agent Version 7.52.0 or greater
- If your services run in a containerized environment and `image_tag` is sufficient for tracking new version deployments, no further configuration is needed.
- If your services are not running in a containerized environment, or to include the Git SHA, [embed Git information in your build artifacts][20].

### Non-containerized environment

Depending on how you build and deploy your services' binaries or executables, you may have several options available for setting environment variables. Since you may run one or more services per host, Datadog recommends scoping these environment variables to a single process.

To form a single point of configuration for all telemetry emitted directly from your services' runtime for [traces][8], [logs][9], [RUM resources][10], [Synthetics tests][11], [StatsD metrics][12], or system metrics, either:

1. Export the environment variables in the command for your executable:

   ```
   DD_ENV=<env> DD_SERVICE=<service> DD_VERSION=<version> /bin/my-service
   ```

2. Or use [Chef][13], [Ansible][14], or another orchestration tool to populate a service's systemd or initd configuration file with the `DD` environment variables. When the service process starts, it has access to those variables.

   {{< tabs >}}
   {{% tab "Traces" %}}

   When configuring your traces for unified service tagging:

   1. Configure the [Datadog SDK][1] with `DD_ENV` to keep the definition of `env` closer to the application that is generating the traces. This method allows the `env` tag to be sourced automatically from a tag in the span metadata.

   2. Configure spans with `DD_VERSION` to add version to all spans that fall under the service that belongs to the SDK (generally `DD_SERVICE`). This means that if your service creates spans with the name of an external service, those spans do not receive `version` as a tag.

      As long as version is present in spans, it is added to trace metrics generated from those spans. The version can be added manually in-code or automatically by the Datadog SDK. When configured, these are used by the APM and [DogStatsD clients][2] to tag trace data and StatsD metrics with `env`, `service`, and `version`. If enabled, the Datadog SDK also injects the values of these variables into your logs.

      **Note**: There can only be **one service per span**. Trace metrics generally have a single service as well. However, if you have a different service defined in your hosts' tags, that configured service tag shows up on all trace metrics emitted from that host.

[1]: /tracing/setup/
[2]: /extend/dogstatsd/
   {{% /tab %}}

   {{% tab "Logs" %}}

   If you're using [connected logs and traces][1], enable automatic logs injection if supported for your Datadog SDK. Then, the Datadog SDK automatically injects `env`, `service`, and `version` into your logs, therefore eliminating manual configuration for those fields elsewhere.

[1]: /tracing/other_telemetry/connect_logs_and_traces/
   {{% /tab %}}

   {{% tab "RUM & Session Replay" %}}

   If you're using [connected RUM and traces][1], specify the browser application in the `service` field, define the environment in the `env` field, and list the versions in the `version` field of your initialization file.

   When you [create a RUM application][2], confirm the `env` and `service` names.


[1]: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[2]: /real_user_monitoring/setup/install/?platform=browser
   {{% /tab %}}

   {{% tab "Synthetics" %}}

   If you're using [connected Synthetic browser tests and traces][1], specify a URL to send headers to under the {{< ui >}}APM Integration for Browser Tests{{< /ui >}} section of the [Integration Settings page][2].

   You can use `*` for wildcards, for example: `https://*.datadoghq.com`.

[1]: /synthetics/apm/
[2]: https://app.datadoghq.com/synthetics/settings/integrations
   {{% /tab %}}

   {{% tab "Custom Metrics" %}}

   Tags are added in an append-only fashion for [custom StatsD metrics][1]. For example, if you have two different values for `env`, the metrics are tagged with both environments. There is no order in which one tag overrides another of the same name.

   If your service has access to `DD_ENV`, `DD_SERVICE`, and `DD_VERSION`, then the DogStatsD client automatically adds the corresponding tags to your custom metrics.

   **Note**: The Datadog DogStatsD clients for .NET and PHP do not support this functionality.

[1]: /metrics/
   {{% /tab %}}

   {{% tab "System Metrics" %}}

   You can add `env` and `service` tags to your infrastructure metrics. In non-containerized contexts, tagging for service metrics is configured at the Agent level.

   Because this configuration does not change for each invocation of a service's process, adding `version` is not recommended.

#### Single service per host

Set the following configuration in the Agent's [main configuration file][1]:

```yaml
env: <ENV>
tags:
  - service:<SERVICE>
```

This setup guarantees consistent tagging of `env` and `service` for all data emitted by the Agent.

#### Multiple services per host

Set the following configuration in the Agent's [main configuration file][1]:

```yaml
env: <ENV>
```

To get unique `service` tags on CPU, memory, and disk I/O metrics at the process level, configure a [process check][2] in the Agent's configuration folder (for example, in the `conf.d` folder under `process.d/conf.yaml`):

```yaml
init_config:
instances:
    - name: web-app
      search_string: ["/bin/web-app"]
      exact_match: false
      service: web-app
    - name: nginx
      search_string: ["nginx"]
      exact_match: false
      service: nginx-web-app
```

**Note**: If you already have a `service` tag set globally in your Agent's main configuration file, the process metrics are tagged with two services. Since this can cause confusion with interpreting the metrics, it is recommended to configure the `service` tag only in the configuration of the process check.

[1]: /agent/configuration/agent-configuration-files
[2]: /integrations/process
    {{% /tab %}}
    {{< /tabs >}}

### Serverless environment

For more information about AWS Lambda functions, see [how to connect your Lambda telemetry using tags][15].

### OpenTelemetry

When using OpenTelemetry, map the following [resource attributes][16] to their corresponding Datadog conventions:

| OpenTelemetry convention | Datadog convention |
| --- | --- |
| `deployment.environment` <sup>1</sup>  | `env` |
| `deployment.environment.name` <sup>2</sup> | `env` |
| `service.name` | `service` |
| `service.version` | `version` |

1: `deployment.environment` is deprecated in favor of `deployment.environment.name` in [OpenTelemetry semantic conventions v1.27.0][17].  
2: `deployment.environment.name` is supported in Datadog Agent 7.58.0+, Datadog Exporter v0.110.0+, and Datadog OTLP intake.

<div class="alert alert-danger">Datadog-specific environment variables like <code>DD_SERVICE</code>, <code>DD_ENV</code> or <code>DD_VERSION</code> are not supported out of the box in your OpenTelemetry configuration.</div>

{{< tabs >}}
{{% tab "Environment variables" %}}

To set resource attributes using environment variables, set `OTEL_RESOURCE_ATTRIBUTES` with the appropriate values:

```shell
export OTEL_RESOURCE_ATTRIBUTES="service.name=my-service,deployment.environment.name=production,service.version=1.2.3"
```

{{% /tab %}}

{{% tab "SDK" %}}

To set resource attributes in your application code, create a `Resource` with the desired attributes and associate it with your `TracerProvider`.

Here's an example using Python:

```python
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider

resource = Resource(attributes={
   "service.name": "<SERVICE>",
   "deployment.environment.name": "<ENV>",
   "service.version": "<VERSION>"
})
tracer_provider = TracerProvider(resource=resource)
```

{{% /tab %}}

{{% tab "Collector" %}}

To set resource attributes from the OpenTelemetry Collector, use the [transform processor][100] in your Collector configuration file. The transform processor modifies attributes before the Collector exports telemetry:

```yaml
processors:
  transform:
    trace_statements:
      - context: resource
        statements:
          - set(attributes["service.name"], "my-service")
          - set(attributes["deployment.environment.name"], "production")
          - set(attributes["service.version"], "1.2.3")
...
```

[100]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/transformprocessor

{{% /tab %}}
{{< /tabs >}}

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /getting_started/tagging/
[2]: /agent/docker/integrations/?tab=docker
[3]: /getting_started/agent
[4]: /tracing/setup
[5]: /getting_started/tagging/assigning_tags?tab=noncontainerizedenvironments
[6]: /getting_started/agent/autodiscovery
[7]: /agent/docker/?tab=standard#optional-collection-agents
[8]: /getting_started/tracing/
[9]: /getting_started/logs/
[10]: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[11]: /getting_started/synthetics/
[12]: /integrations/statsd/
[13]: https://www.chef.io/
[14]: https://www.ansible.com/
[15]: /serverless/configuration/#connect-telemetry-using-tags
[16]: https://opentelemetry.io/docs/languages/js/resources/
[17]: https://github.com/open-telemetry/semantic-conventions/releases/tag/v1.27.0
[18]: /tracing/services/deployment_tracking/
[19]: /watchdog/faulty_deployment_detection/
[20]: /integrations/guide/source-code-integration/?tab=go#embed-git-information-in-your-build-artifacts
[21]: /containers/docker/log
[22]: /containers/kubernetes/log

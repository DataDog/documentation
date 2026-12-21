---
title: Use the Datadog Agent for Log Collection Only
aliases:
  - /logs/faq/how-to-set-up-only-logs
further_reading:
- link: "/containers/docker/log/?tab=containerinstallation"
  tag: "Documentation"
  text: "Docker Log Collection"
- link: "/containers/kubernetes/log/"
  tag: "Documentation"
  text: "Kubernetes Log Collection"
---

<div class="alert alert-warning">Infrastructure Monitoring is a prerequisite to using APM. If you are an APM customer, do not turn off metric collection or you might lose critical telemetry and metric collection information.</div>

This configuration uses two settings:
- `infrastructure_mode: none` stops the Agent from running infrastructure checks. This setting requires Agent v7.77.0+.
- `enable_payloads` stops the Agent from sending metrics (including Custom Metrics), events, and service checks to Datadog, so that hosts stop showing up in Datadog. This setting requires Agent v6.4+.

Follow these steps:

{{< tabs >}}
{{% tab "Host " %}}

1. Open the [datadog.yaml configuration file][1].
2. Add the following top-level attributes anywhere in the configuration file. `infrastructure_mode: none` prevents the Agent from running [infrastructure checks][4], and the `enable_payloads` settings prevent the Agent from sending metrics, events, and service checks:

    ```yaml
    infrastructure_mode: none
    enable_payloads:
        series: false
        events: false
        service_checks: false
        sketches: false
    ```

3. [Configure the Agent to collect Logs][2].
4. [Restart the Agent][3].

[1]: /agent/configuration/agent-configuration-files/
[2]: /logs/log_collection/
[3]: /agent/configuration/agent-commands/#restart-the-agent
[4]: /agent/configuration/infrastructure-modes/#none
{{% /tab %}}
{{% tab "Docker" %}}

If you're using the Docker containerized Agent, set the following environment variables:
- `DD_ENABLE_PAYLOADS_EVENTS=false`
- `DD_ENABLE_PAYLOADS_SERIES=false`
- `DD_ENABLE_PAYLOADS_SERVICE_CHECKS=false`
- `DD_ENABLE_PAYLOADS_SKETCHES=false`
- `DD_INFRASTRUCTURE_MODE=none`

Here's an example of how you can include these settings in your Docker run command:

```shell
docker run -d --name datadog-agent \
           --cgroupns host \
           --pid host \
           -e DD_API_KEY=<DATADOG_API_KEY> \
           -e DD_LOGS_ENABLED=true \
           -e DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true \
           -e DD_CONTAINER_EXCLUDE="name:datadog-agent" \
           -e DD_ENABLE_PAYLOADS_EVENTS=false \
           -e DD_ENABLE_PAYLOADS_SERIES=false \
           -e DD_ENABLE_PAYLOADS_SERVICE_CHECKS=false \
           -e DD_ENABLE_PAYLOADS_SKETCHES=false \
           -e DD_INFRASTRUCTURE_MODE=none \
           -e DD_PROCESS_AGENT_ENABLED=false \
           -e DD_PROCESS_CONFIG_CONTAINER_COLLECTION_ENABLED=false \
           -v /var/run/docker.sock:/var/run/docker.sock:ro \
           -v /proc/:/host/proc/:ro \
           -v /opt/datadog-agent/run:/opt/datadog-agent/run:rw \
           -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
           registry.datadoghq.com/agent:latest
```

{{% /tab %}}
{{% tab "Kubernetes" %}}

If you're deploying the Agent in Kubernetes, make the following changes in your Helm chart in addition to your Agent configuration:

```yaml
 ## Send logs only
clusterAgent:
  enabled: false
datadog:
[...]
  processAgent:
    enabled: false
    containerCollection: false
[...]
  env:
    - name: DD_ENABLE_PAYLOADS_EVENTS
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SERIES
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SERVICE_CHECKS
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SKETCHES
      value: "false"
    - name: DD_INFRASTRUCTURE_MODE
      value: "none"
```

{{% /tab %}}
{{< /tabs >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

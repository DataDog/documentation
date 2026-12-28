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

<div class="alert alert-warning">Disabling payloads stops all metric submission from the host, including APM runtime metrics and custom metrics. If this host also sends APM data, follow the guidance for your APM plan:
<ul>
<li><strong>APM purchased with Infrastructure Monitoring</strong>: Do not disable payloads. Infrastructure Monitoring is a prerequisite for APM.</li>
<li><strong>APM purchased without Infrastructure Monitoring</strong>: Instead of disabling payloads, set the Agent's <a href="/agent/configuration/infrastructure-modes/#none">infrastructure mode</a> to <code>none</code> (Agent v7.77.0+). The Agent continues to send APM traces, runtime metrics, and custom metrics.</li>
</ul>
If you are not sure which plan you have, do not disable payloads. Contact your account representative or <a href="mailto:success@datadoghq.com">success@datadoghq.com</a>.</div>

To use the Agent only for log collection, configure both of these settings:

- `infrastructure_mode: none` stops the Agent from collecting infrastructure metrics. Requires Agent v7.77.0+. For more information, see [Agent infrastructure modes][4].
- `enable_payloads` options set to `false` stop the Agent from sending metrics (including custom metrics), events, and service checks. Requires Agent v6.4+.

If you're running an Agent version earlier than v7.77.0, omit the infrastructure mode setting from the following steps.

{{< tabs >}}
{{% tab "Host " %}}

1. Open the [datadog.yaml configuration file][1].
2. Add `infrastructure_mode` and `enable_payloads` as top-level attributes anywhere in the configuration file, with the following settings:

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
{{% /tab %}}
{{% tab "Docker" %}}

If you're using the Docker containerized Agent, set the following environment variables:
- `DD_INFRASTRUCTURE_MODE=none`
- `DD_ENABLE_PAYLOADS_EVENTS=false`
- `DD_ENABLE_PAYLOADS_SERIES=false`
- `DD_ENABLE_PAYLOADS_SERVICE_CHECKS=false`
- `DD_ENABLE_PAYLOADS_SKETCHES=false`

Here's an example of how you can include these settings in your Docker run command:

```shell
docker run -d --name datadog-agent \
           --cgroupns host \
           --pid host \
           -e DD_API_KEY=<DATADOG_API_KEY> \
           -e DD_LOGS_ENABLED=true \
           -e DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true \
           -e DD_CONTAINER_EXCLUDE="name:datadog-agent" \
           -e DD_INFRASTRUCTURE_MODE=none \
           -e DD_ENABLE_PAYLOADS_EVENTS=false \
           -e DD_ENABLE_PAYLOADS_SERIES=false \
           -e DD_ENABLE_PAYLOADS_SERVICE_CHECKS=false \
           -e DD_ENABLE_PAYLOADS_SKETCHES=false \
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
    - name: DD_INFRASTRUCTURE_MODE
      value: "none"
    - name: DD_ENABLE_PAYLOADS_EVENTS
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SERIES
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SERVICE_CHECKS
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SKETCHES
      value: "false"
```

{{% /tab %}}
{{< /tabs >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[4]: /agent/configuration/infrastructure-modes/#none

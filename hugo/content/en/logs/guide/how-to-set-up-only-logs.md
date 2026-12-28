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

## Set the Agent infrastructure mode to none
Setting the infrastructure mode to `none` requires Datadog Agent v7.77.0 or later. To use the Datadog Agent for log collection only, set the [infrastructure mode][4] to `none`.
Setting the infrastructure mode to `none` is the recommended approach for hosts configured only for Log Management, APM, or Error Tracking.

For instructions, see the [Configure Agent infrastructure mode][5] section of the infrastructure modes page.


## Disable payloads
For Datadog Agent versions earlier than v7.77, disable metrics and events payloads to use the Datadog Agent for log collection only.

<div class="alert alert-warning">Disabling payloads stops all metric submission from the host, including APM runtime metrics and custom metrics. If this host also sends APM data, follow the guidance for your APM plan:
<ul>
<li><strong>APM purchased with Infrastructure Monitoring</strong>: Do not disable payloads. Infrastructure Monitoring is a prerequisite for APM.</li>
<li><strong>APM purchased without Infrastructure Monitoring</strong>: Instead of disabling payloads, set the Agent's <a href="/agent/configuration/infrastructure-modes/#none">infrastructure mode</a> to <code>none</code> (Agent v7.77.0+). The Agent continues to send APM traces, runtime metrics, and custom metrics.</li>
</ul>
If you are not sure which plan you have, do not disable payloads. Contact your account representative or <a href="mailto:success@datadoghq.com">success@datadoghq.com</a>.</div>

To disable payloads, you must be running Agent v6.4+. Disabling payloads stops metric data submission (including custom metrics), which stops Infrastructure Monitoring for the host. Follow these steps:

{{< tabs >}}
{{% tab "Host " %}}

1. Open the [datadog.yaml configuration file][1].
2. Add the `enable_payloads` as a top-level attribute anywhere in the configuration file with the following settings:

    ```yaml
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

If you're using the Docker containerized Agent, set the following environment variables to `false`:
- `DD_ENABLE_PAYLOADS_EVENTS`
- `DD_ENABLE_PAYLOADS_SERIES`
- `DD_ENABLE_PAYLOADS_SERVICE_CHECKS`
- `DD_ENABLE_PAYLOADS_SKETCHES`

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
```

{{% /tab %}}
{{< /tabs >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[4]: /agent/configuration/infrastructure-modes/
[5]: /agent/configuration/infrastructure-modes/#configure-agent-infrastructure-mode

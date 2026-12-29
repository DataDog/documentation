---
title: Collect Container and Host Data with the Agent in Cloud Cost Only Mode
description: "Run the Datadog Agent in Cloud Cost Only mode to power container cost allocation and compute recommendations without Infrastructure or Container Monitoring."
further_reading:
- link: "/agent/configuration/infrastructure-modes/"
  tag: "Documentation"
  text: "Configure Agent Infrastructure Modes"
- link: "/cloud_cost_management/allocation/container_cost_allocation/"
  tag: "Documentation"
  text: "Container Cost Allocation"
- link: "/cloud_cost_management/recommendations/"
  tag: "Documentation"
  text: "Cloud Cost Recommendations"
algolia:
  tags: ['cloud cost only', 'cloud_cost_only', 'ccm mode', 'infrastructure mode', 'agent']
---

## Overview

Cloud Cost Only mode (`infrastructure_mode: cloud_cost_only`) is a Datadog Agent mode that sends only the data Cloud Cost Management (CCM) needs for container cost allocation, persistent volume cost allocation, and compute rightsizing recommendations. Hosts and containers in this mode are not billed for Infrastructure Monitoring or Container Monitoring.

Use Cloud Cost Only mode when you want to:

- **Use CCM without Infrastructure Monitoring**: Allocate Kubernetes cluster costs to workloads and get compute recommendations without monitoring the hosts in Datadog.
- **Extend CCM coverage to hosts you don't monitor**: If you run the Agent in Full mode on some hosts, run it in Cloud Cost Only mode on the rest so CCM covers your whole environment.

To also monitor these hosts and containers with Datadog features such as dashboards, monitors, and Live Containers, keep the Agent in the default [Full mode][1]. CCM also uses data from Agents in Full mode.

## Requirements

- **Plan**: A Cloud Cost Management Enterprise plan. Contact your Datadog account team or [Datadog support][2] to confirm your plan before you deploy Agents in this mode.
- **Agent version**: Datadog Agent 7.82.0 or later. For Kubernetes, Datadog recommends 7.86.0 or later, because earlier versions need [an extra setting](#agent-versions-7820-to-785x).
- **Cloud cost data**: [AWS][3], [Azure][4], or [Google Cloud][5] costs configured in CCM. CCM allocates the costs from your cloud bill to the hosts and containers the Agent reports.
- **Collector**: The Datadog Agent. OpenTelemetry collectors don't support Cloud Cost Only mode.

## Capabilities by mode

| Capability | Cloud Cost Only | Full (default) |
|---|---|---|
| [Container cost allocation][6] (Kubernetes) | {{< X >}} | {{< X >}} |
| Persistent volume cost allocation | {{< X >}} | {{< X >}} |
| [Compute rightsizing recommendations](#supported-recommendations) | {{< X >}} | {{< X >}} |
| CCM cost metrics in dashboards, monitors, and Metrics Explorer | {{< X >}} | {{< X >}} |
| Custom metrics and custom checks | {{< X >}} | {{< X >}} |
| Agent metrics in dashboards, monitors, and Metrics Explorer | | {{< X >}} |
| Infrastructure List, Host Map, and Container views | | {{< X >}} |
| Live Containers and Live Processes | | {{< X >}} |

**Note**: Metrics from [custom checks][7] (checks prefixed with `custom_`) and metrics you send through DogStatsD work the same way in both modes. They are available throughout Datadog and are billed as [custom metrics][8].

## Set up Cloud Cost Only mode

Set the mode when you install the Agent so that the host reports in Cloud Cost Only mode from its first connection to Datadog. Datadog bills Infrastructure Monitoring for any time a host reports in Full mode.

### Kubernetes

Set `DD_INFRASTRUCTURE_MODE` to `cloud_cost_only` on every Agent component in the cluster: the node Agent, the Cluster Agent, and, if you use them, Cluster Check Runners. If you set it only on the node Agent, the Cluster Agent keeps reporting in Full mode.

Follow the [Kubernetes installation instructions][9] for your installation method, and add the following configuration.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

In `spec.global.env`, set `DD_INFRASTRUCTURE_MODE`. Global environment variables apply to the node Agent, the Cluster Agent, and Cluster Check Runners.

{{< code-block lang="yaml" filename="datadog-agent.yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    clusterName: <CLUSTER_NAME>
    site: <DATADOG_SITE>
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key
    env:
      - name: DD_INFRASTRUCTURE_MODE
        value: cloud_cost_only
  features:
    orchestratorExplorer:
      enabled: true
{{< /code-block >}}

Apply the configuration:

```shell
kubectl apply -f datadog-agent.yaml
```

{{% /tab %}}
{{% tab "Helm" %}}

In Helm, `datadog.env` applies to node Agents only. Set `DD_INFRASTRUCTURE_MODE` in `datadog.env`, `clusterAgent.env`, and `clusterChecksRunner.env`.

{{< code-block lang="yaml" filename="datadog-values.yaml" >}}
datadog:
  clusterName: <CLUSTER_NAME>
  site: <DATADOG_SITE>
  apiKeyExistingSecret: datadog-secret
  orchestratorExplorer:
    enabled: true
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only

clusterAgent:
  enabled: true
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only

clusterChecksRunner:
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only
{{< /code-block >}}

Install or upgrade the release:

```shell
helm upgrade --install datadog-agent datadog/datadog -f datadog-values.yaml
```

{{% /tab %}}
{{< /tabs >}}

Replace `<CLUSTER_NAME>` with your cluster name and `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}}.

#### Agent versions 7.82.0 to 7.85.x

If your cluster runs Agent 7.82.0 to 7.85.x and you can't upgrade, also add the following setting so that Datadog treats the cluster's Kubernetes resources as Cloud Cost Only:

{{< tabs >}}
{{% tab "Datadog Operator" %}}

```yaml
spec:
  features:
    orchestratorExplorer:
      enabled: true
      extraTags:
        - infra_mode:cloud_cost_only
```

{{% /tab %}}
{{% tab "Helm" %}}

```yaml
clusterAgent:
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only
    - name: DD_ORCHESTRATOR_EXPLORER_EXTRA_TAGS
      value: "infra_mode:cloud_cost_only"
```

{{% /tab %}}
{{< /tabs >}}

After you upgrade to 7.86.0 or later, you can remove this setting.

### Hosts

{{< tabs >}}
{{% tab "Linux" %}}

Replace `<API_KEY>` with your [Datadog API key][101] and `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}}:

```shell
DD_API_KEY="<API_KEY>" \
DD_SITE="<DATADOG_SITE>" \
DD_INFRASTRUCTURE_MODE="cloud_cost_only" \
bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
```

[101]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Windows" %}}

Replace `<API_KEY>` with your [Datadog API key][101] and `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}}:

```powershell
$p = Start-Process -Wait -PassThru msiexec -ArgumentList '/qn /i "https://windows-agent.datadoghq.com/datadog-agent-7-latest.amd64.msi" /log C:\Windows\SystemTemp\install-datadog.log APIKEY="<API_KEY>" SITE="<DATADOG_SITE>" DD_INFRASTRUCTURE_MODE="cloud_cost_only"'
if ($p.ExitCode -ne 0) {
  Write-Host "msiexec failed with exit code $($p.ExitCode) please check the logs at C:\Windows\SystemTemp\install-datadog.log" -ForegroundColor Red
}
```

[101]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Existing Agent" %}}

1. [Upgrade the Agent][101] to version 7.82.0 or later. To check the installed version, run `datadog-agent version` or open [Fleet Automation][102].
1. In the [Agent configuration file][103], add `infrastructure_mode` at the root level:

    {{< code-block lang="yaml" filename="datadog.yaml" >}}
infrastructure_mode: cloud_cost_only
    {{< /code-block >}}

1. [Restart the Agent][104].

[101]: /agent/guide/upgrade_agent_fleet_automation/
[102]: https://app.datadoghq.com/fleet
[103]: /agent/configuration/agent-configuration-files/
[104]: /agent/configuration/agent-commands/#restart-the-agent
{{% /tab %}}
{{< /tabs >}}

### Enable cloud integrations for recommendations

Rightsizing recommendations also use metrics from the [AWS][10], [Azure][11], and [Google Cloud][12] integrations, such as disk throughput and operations. Enable the integration for each cloud account whose resources you want recommendations for. Without the integration, CCM generates fewer recommendations.

Cloud integrations are billed under their standard pricing. Cloud Cost Only mode applies only to data the Agent sends.

## Avoid unexpected infrastructure charges

Cloud Cost Only mode applies only to data from the Agent. The following can still result in Infrastructure Monitoring or Container Monitoring charges:

- **Cloud and virtualization integrations**: If the AWS, Azure, Google Cloud, vSphere, Proxmox, or Nutanix integration discovers a VM, that VM can be billed as an infrastructure host even if its Agent runs in Cloud Cost Only mode. To prevent this, exclude those VMs from the integration's host collection (for example, with the [AWS integration's resource collection filters][13]), and let the Agent collect the data CCM needs.
- **Agent components left in Full mode**: In Kubernetes, any node Agent, Cluster Agent, or Cluster Check Runner without `DD_INFRASTRUCTURE_MODE=cloud_cost_only` reports in Full mode.
- **Usage before the change**: Hosts are billed for the time they reported in Full mode before you set Cloud Cost Only mode.
- **Products that require Infrastructure Monitoring**: Products such as Kubernetes Autoscaling need Agents in Full mode.

To check which hosts still report in Full mode, see [Verify the mode](#verify-the-mode).

## Verify the mode

1. Go to [Fleet Automation][14] and select the {{< ui >}}View Agents{{< /ui >}} tab.
1. In the {{< ui >}}Group by{{< /ui >}} dropdown, select {{< ui >}}Infrastructure Mode{{< /ui >}}.
1. Confirm that your hosts are in the `cloud_cost_only` group. Hosts in the `full` group still report in Full mode.

To check one Agent, run `datadog-agent config | grep infrastructure_mode` on the host, or `kubectl exec` into the Agent or Cluster Agent pod and run `agent config | grep infrastructure_mode`.

After the Agent reports for a few hours, container costs appear on the [Containers][15] page in CCM.

## Supported recommendations

With Agents in Cloud Cost Only mode, CCM generates the following recommendations:

| Cloud | Recommendations |
|---|---|
| AWS | Downsize EC2 Instance, Terminate Unused EC2 Instance, Downsize Auto Scaling Group |
| Azure | Downsize Azure VM Instance, Delete Azure VM Instance |
| Google Cloud | Downsize Compute Instance, Delete Compute Instance |

## Data collected

CCM uses the following data from Agents in Cloud Cost Only mode and from cloud integrations.

**Agent metrics**:

- `kubernetes.cpu.usage.total`
- `kubernetes.memory.usage`
- `kubernetes_state.pod.uptime`
- `kubernetes.kubelet.volume.stats.used_bytes`
- `kubernetes.kubelet.volume.stats.available_bytes`
- `gpu.gr_engine_active`
- `system.cpu.user`
- `system.mem.pct_usable`
- `system.net.bytes_rcvd`
- `system.net.bytes_sent`

**Resources**: Kubernetes pods, nodes, persistent volumes, and persistent volume claims; containers; and hosts.

**Cloud integration metrics** (when the integration is enabled):

- EBS volume read and write bytes and operations (`aws.ebs.volume_*`)
- Azure managed disk read and write bytes and operations (`azure.compute_disks.composite_disk_*`)
- Google Cloud disk read and write bytes and operations (`gcp.gce.instance.disk.*`)

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /agent/configuration/infrastructure-modes/#full
[2]: /help/
[3]: /cloud_cost_management/setup/aws/
[4]: /cloud_cost_management/setup/azure/
[5]: /cloud_cost_management/setup/google_cloud/
[6]: /cloud_cost_management/allocation/container_cost_allocation/
[7]: /extend/custom_checks/
[8]: /metrics/custom_metrics/
[9]: /containers/kubernetes/installation/
[10]: /integrations/amazon_web_services/
[11]: /integrations/azure/
[12]: /integrations/google_cloud_platform/
[13]: /integrations/amazon_web_services/#resource-collection
[14]: https://app.datadoghq.com/fleet
[15]: https://app.datadoghq.com/cost/containers

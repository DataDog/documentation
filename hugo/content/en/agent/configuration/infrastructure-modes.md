---
title: Configure Agent Infrastructure Modes
description: "Change Agent behavior to control how much infrastructure monitoring the Datadog Agent performs on a host."
further_reading:
- link: "/agent/configuration/agent-configuration-files/"
  tag: "Guide"
  text: "Agent Configuration Files"
- link: "/agent/guide/upgrade/"
  tag: "Guide"
  text: "Upgrade your Datadog Agent"
- link: "/cloud_cost_management/setup/agent_cloud_cost_only_mode/"
  tag: "Documentation"
  text: "Collect Container and Host Data with the Agent in Cloud Cost Only Mode"
- link: "https://www.datadoghq.com/blog/infrastructure-monitoring-basic/"
  tag: "Blog"
  text: "Match monitoring depth to workload needs with Infrastructure Basic"
algolia:
  tags: ['infrastructure modes']
---

## Overview

Infrastructure modes determine which infrastructure monitoring capabilities the Datadog Agent enables on a host. Use these modes to match the Agent's behavior to the host's role: full infrastructure monitoring, basic system resource metrics, End User Device monitoring, Cloud Cost Management only, or no infrastructure monitoring.

Selecting an infrastructure mode controls Agent behavior; it does not enroll your organization in a product or change your subscription. For End User Device Monitoring capabilities and access requirements, see [End User Device Monitoring][32].

## Available modes

The Agent supports five infrastructure modes. A checkmark ({{< X >}}) indicates the capability is available in that mode.

| Capability | [Full](#full) (default) | [Basic](#basic) | [End User Device](#end-user-device) | [Cloud Cost Only](#cloud-cost-only) | [None](#none) |
|------------|-------------------------|-----------------|-------------------------------------|-------------------------------------|---------------|
| System resource metrics | {{< X >}} | {{< X >}} | {{< X >}} | Cloud Cost Management only | |
| Infrastructure integrations | {{< X >}} (all) | {{< X >}} ([limited set](#basic)) | {{< X >}} | Cloud Cost Management only | |
| Container Monitoring | {{< X >}} | | | | |
| Live Processes | {{< X >}} | | {{< X >}} | | |
| Custom checks and logs-only integrations | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |
| Custom metrics | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |
| Container and persistent volume cost allocation | {{< X >}} | | | {{< X >}} | |
| Visible in infrastructure dashboards | {{< X >}} | {{< X >}} | | | |

### Full

`full`
: **Default**: Yes<br>
**Minimum Agent version**: 7.73.0<br>
**Recommended for**: Most use cases<br>
: The Agent collects system resource metrics and process data, runs all infrastructure integrations, and supports Container Monitoring and Live Processes. If you have not set an `infrastructure_mode` value, the Agent runs in `full` mode.

### Basic

`basic`
: **Minimum Agent version**: 7.73.0 (Linux, macOS), 7.76.2 (Windows)<br>
**Recommended for**: VMs and physical servers that only need system resource metrics<br>
: The Agent collects system resource metrics (CPU, memory, disk, network) and limited process and service data. Only the following integrations run:
  - [Cisco ACI][25] (7.78+)
  - [Cisco SD-WAN][26] (7.78+)
  - [Directory][3] (7.80+)
  - [Disk][2]
  - [Network][4]
  - [NTP][5]
  - [Processes][6]
  - [SNMP][28] (7.78+)
  - [System Check][1]
  - [Systemd][7]
  - [Versa][27] (7.78+)
  - [Windows Certificate Store][8] (7.80+)
  - [Windows Crash Detection][9]
  - [Windows Event Log][17]
  - [Windows Kernel Memory][10]
  - [Windows Performance Counters][11] (7.80+)
  - [Windows Registry][12] (7.80+)
  - [Windows Services][13] (7.78+)
  - [WMI Check][14] (7.80+)
  - [Custom checks][15] prefixed with `custom_`

To monitor hosts through vSphere, Proxmox, or Nutanix in Basic mode, see [Configure Basic mode for virtualization integrations](#configure-basic-mode-for-virtualization-integrations).

### End User Device

<div class="alert alert-info">End User Device mode is in Preview. For product capabilities and to request access, see <a href="/infrastructure/end_user_device_monitoring/">End User Device Monitoring</a>.</div>

`end_user_device`
: **Minimum Agent version**: 7.76.2<br>
**Recommended for**: Employee desktops, laptops, and workstations<br>
: The Agent includes all [full mode](#full) capabilities except Container Monitoring, plus the following.
  - Device Performance Monitoring
  - Logs Collection
  - Wi-Fi Monitoring
  - Windows Crash Detection
  - Network Path Monitoring

: For full descriptions, see [Key capabilities][18]. For device-specific requirements and installation instructions, see [Set up End User Device Monitoring][33].

### Cloud Cost Only

`cloud_cost_only`
: **Minimum Agent version**: 7.82.0 (7.86.0 or later recommended for Kubernetes)<br>
**Recommended for**: Hosts and Kubernetes clusters where you use [Cloud Cost Management][34] without Infrastructure or Container Monitoring<br>
: The Agent sends the data that Cloud Cost Management needs for container cost allocation, persistent volume cost allocation, and compute rightsizing recommendations. Metrics from the Agent in this mode are available only in Cloud Cost Management and don't appear in Metrics Explorer, dashboards, monitors, or infrastructure views. Hosts and containers in this mode are not billed for Infrastructure or Container Monitoring.
: Custom metrics and [custom checks][15] prefixed with `custom_` work the same way as in Full mode and are billed as custom metrics.
: In Kubernetes, set the mode on the node Agent, the Cluster Agent, and any Cluster Check Runners. For requirements, Kubernetes configuration, and billing considerations, see [Collect Container and Host Data with the Agent in Cloud Cost Only Mode][35].

### None

`none`
: **Minimum Agent version**: 7.77.0<br>
**Recommended for**: Hosts configured only for [Log Management][19], [APM][20], or [Error Tracking][21]<br>
: The Agent does not collect any infrastructure metrics or run infrastructure integrations. You can still use custom metrics, [custom checks][15] prefixed with `custom_`, and logs-only integrations such as [journald][16] or [Windows Event Log][17].
: Hosts in `none` mode appear in [Fleet Automation][22] under the {{< ui >}}View Agents{{< /ui >}} tab because the Agent continues to send metadata to Datadog. However, these hosts do not appear in infrastructure dashboards or queries that rely on infrastructure metrics.

## Configure Agent infrastructure mode

Set the Agent's infrastructure mode on each host you want to monitor.

### New hosts

To configure the infrastructure mode when installing the Agent for the first time, set the `DD_INFRASTRUCTURE_MODE=<MODE>` environment variable before the installation script is invoked:

{{< tabs >}}
{{% tab "Linux" %}}
In the following command, replace `<API_KEY>` with your organization's [Datadog API key](https://app.datadoghq.com/organization-settings/api-keys), `<DD_SITE>` with **{{< region-param key="dd_site" >}}**, and `<MODE>` with `full`, `basic`, `end_user_device`, `cloud_cost_only`, or `none`:

```shell
DD_API_KEY="<API_KEY>" \
DD_SITE="<DD_SITE>" \
DD_INFRASTRUCTURE_MODE="<MODE>" \
bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
```
{{% /tab %}}
{{% tab "Windows" %}}
In the following command, replace `<API_KEY>` with your organization's [Datadog API key](https://app.datadoghq.com/organization-settings/api-keys), `<DD_SITE>` with **{{< region-param key="dd_site" >}}**, and `<MODE>` with `full`, `basic`, `end_user_device`, `cloud_cost_only`, or `none`:
```powershell
$p = Start-Process -Wait -PassThru msiexec -ArgumentList '/qn /i "https://windows-agent.datadoghq.com/datadog-agent-7-latest.amd64.msi" /log C:\Windows\SystemTemp\install-datadog.log APIKEY="<API_KEY>" SITE="<DD_SITE>" DD_INFRASTRUCTURE_MODE="<MODE>"'
if ($p.ExitCode -ne 0) {
  Write-Host "msiexec failed with exit code $($p.ExitCode) please check the logs at C:\Windows\SystemTemp\install-datadog.log" -ForegroundColor Red
}
```
{{% /tab %}}
{{< /tabs >}}

### Existing hosts

To set the infrastructure mode for an existing host:

1. Open the [Agent configuration file][23] and add `infrastructure_mode` at the root level. Replace `<MODE>` with `full`, `basic`, `end_user_device`, `cloud_cost_only`, or `none`.

    {{< code-block lang="yaml" filename="datadog.yaml" disable_copy="true"
      collapsible="true" >}}
infrastructure_mode: <MODE>
    {{< /code-block >}}

2. [Restart the Datadog Agent][24].

## Configure Basic mode for virtualization integrations

Set `infrastructure_mode: basic` in the virtualization integration instance to report the hosts and VMs it discovers as Basic, including VMs that don't run the Datadog Agent. This setting is separate from the mode configured in `datadog.yaml` on the host running the integration. That host's Agent must use Full mode, because an Agent in Basic mode can't run virtualization integrations.

If a monitored VM also runs the Datadog Agent in Full or Basic mode, the Agent's mode takes precedence over the integration's mode. Configure that Agent to use Basic mode. The following table shows the effective mode for a monitored VM:

| Agent on the monitored VM | Effective mode for the VM |
|---|---|
| No Agent, or Agent in None mode | The integration's mode |
| Agent in Basic mode | Basic |
| Agent in Full mode | Full |

The examples below show the fields to add or update in an existing integration configuration. Retain the authentication settings and other required options from the integration's setup instructions. After updating the configuration, [restart the Agent][24] running the integration.

### vSphere

On the host running the vSphere integration, use Agent version 7.74.0 or later. Follow the [vSphere integration setup instructions][29], then set `infrastructure_mode` to `basic` in the relevant instance:

```yaml
instances:
  - host: <VCENTER_HOSTNAME>
    infrastructure_mode: basic
    # Retain the other required settings for this instance.
```

### Proxmox

On the host running the Proxmox integration, use Agent version 7.82.0 or later. Follow the [Proxmox integration setup instructions][30], then set `infrastructure_mode` to `basic` in the relevant instance:

```yaml
instances:
  - proxmox_server: <PROXMOX_API_ENDPOINT>
    infrastructure_mode: basic
    # Retain the other required settings for this instance.
```

### Nutanix

On the host running the Nutanix integration, use Agent version 7.83.0 or later. Follow the [Nutanix integration setup instructions][31], then set `infrastructure_mode` to `basic` in the relevant instance:

```yaml
instances:
  - pc_ip: <PRISM_CENTRAL_HOSTNAME>
    infrastructure_mode: basic
    # Retain the other required settings for this instance.
```

## Verify infrastructure mode

To verify the infrastructure mode set on your hosts:

1. Navigate to [Fleet Automation][22] and select the {{< ui >}}View Agents{{< /ui >}} tab.
1. Select {{< ui >}}Infrastructure Mode{{< /ui >}} from the {{< ui >}}Group by{{< /ui >}} dropdown.
1. Click a mode group to expand it and see the hosts it contains.
1. Optionally, use the search bar to filter to a specific hostname (for example, `hostname:worker1`).

{{< img src="agent/configuration/fa_group_by_infra_mode-1.png" alt="Fleet Automation View Agents page with Infrastructure Mode selected in the Group by dropdown, showing the Full group expanded with 311 hosts and columns for hostname, Agent, OTEL, integrations, services, and remote configuration status." style="width:90%" >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /integrations/system/
[2]: /integrations/disk/
[3]: /integrations/directory/
[4]: /integrations/network/
[5]: /integrations/ntp/
[6]: /integrations/process/
[7]: /integrations/systemd/
[8]: /integrations/windows-certificate/
[9]: /integrations/wincrashdetect/
[10]: /integrations/winkmem/
[11]: /integrations/windows-performance-counters/
[12]: /integrations/windows-registry/
[13]: /integrations/windows-service/
[14]: /integrations/wmi/
[15]: /extend/custom_checks/
[16]: /integrations/journald/
[17]: /integrations/event-viewer/
[18]: /infrastructure/end_user_device_monitoring/#key-capabilities
[19]: /logs/
[20]: /tracing/
[21]: /error_tracking/
[22]: https://app.datadoghq.com/fleet
[23]: /agent/configuration/agent-configuration-files/
[24]: /agent/configuration/agent-commands/#restart-the-agent
[25]: /integrations/cisco-aci/
[26]: /integrations/cisco-sdwan/
[27]: /integrations/versa/
[28]: /integrations/snmp/
[29]: /integrations/vsphere/#setup
[30]: /integrations/proxmox/#setup
[31]: /integrations/nutanix/#setup
[32]: /infrastructure/end_user_device_monitoring/
[33]: /infrastructure/end_user_device_monitoring/setup/
[34]: /cloud_cost_management/
[35]: /cloud_cost_management/setup/agent_cloud_cost_only_mode/

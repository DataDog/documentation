---
title: Network Configuration Management
description: "View and compare device configuration changes in NDM."
further_reading:
  - link: "/network_monitoring/devices/config_management_rollback"
    tag: "Documentation"
    text: "Network Configuration Management Rollbacks"
  - link: "/network_monitoring/devices/troubleshooting"
    tag: "Documentation"
    text: "NDM Troubleshooting"
  - link: "https://www.datadoghq.com/blog/end-to-end-network-operations-with-bits/"
    tag: "Blog"
    text: "Resolve network issues from L7 to L1 with Datadog"
---

## Overview

Network Configuration Management (NCM) extends [Network Device Monitoring (NDM)][1] to include configuration awareness and change tracking. NCM allows you to:

- Monitor how device configurations change over time
- Compare two configuration versions side by side
- Use AI-generated summaries to understand changes and their potential impact during incidents
- [Roll back a device to a previous configuration][8]

{{< img src="/network_device_monitoring/config_mgmt/network_device_config_ndm_view.png" alt="Network Device Management configuration tab, showing the most recent configuration and an AI summary of what changed." style="width:100%;" >}}

## Prerequisites

- [Network Device Monitoring][3] (NDM) must be configured on your devices.

## Setup

1. In the Agent's root configuration directory at `conf.d/network_config_management.d/`, create the `conf.yaml` file and configure it as follows:

   ```yaml
   init_config:
     ## @param namespace - string - optional - default: default
     ## The namespace should match namespaces of devices being monitored
     namespace: default
     ## @param min_collection_interval - integer - optional - default: 900 (15 minutes)
     min_collection_interval: 900
     ## @param ssh - object - optional
     ## Global SSH configuration that applies to all device instances unless 
     ## overridden at the device level. 
     ssh:
       ## @param timeout - duration - optional - default: 30 (seconds)
       ## Maximum time for the SSH client to establish a TCP connection.
       timeout: 30
       ## @param known_hosts_path - string - required (unless insecure_skip_verify is true)
       ## Path to the known_hosts file containing public keys of servers to 
       ## verify the identity of remote hosts. Required for secure connections.
       known_hosts_path: /path/to/known_hosts
       ## @param insecure_skip_verify - boolean - optional - default: false
       ## Skip host key verification. This is INSECURE and should only be used
       ## for development/testing purposes.
       insecure_skip_verify: false 
   instances:
     ## ip_address - string - required
     ## The IP address of the network device to collect configurations from.
   - ip_address: <IP_ADDRESS>
     ## @param auth - object - required
     ## Authentication credentials to connect to the network device.
     auth:
       ## @param username - string - required
       ## Username to authenticate to the network device.
       username: <USERNAME>
       ## @param password - string - required (if private_key_file is not provided)
       ## Password to authenticate to the network device.
       ## Used as a fallback after private key authentication if both are provided.
       password: <PASSWORD>
       ## @param private_key_file - string - optional
       ## Path to the SSH private key file for authentication.
       ## At least one of password or private_key_file must be provided.
       private_key_file: /path/to/private_key
   ```

2. Optionally, if your devices require specific SSH algorithms, use the following configuration:

   ```yaml
   init_config:
     ## To confirm a possible value of algorithms, see the constants described in the golang document.
     ## https://pkg.go.dev/golang.org/x/crypto/ssh#pkg-constants
     ##
     ## @param ciphers - list of strings - optional
     ## List of SSH encryption ciphers to use for the connection.
     ## If not specified, the SSH library will use its default ciphers.
     ssh:
       ciphers: [aes128-gcm@openssh.com, aes128-ctr, aes192-ctr]
       key_exchanges: [diffie-hellman-group14-sha256, ecdh-sha2-nistp256]
       host_key_algorithms: [ssh-ed25519]
   ```
   
3. Restart the Agent to apply the configuration changes.

## Viewing configurations

Network Configuration Management is accessible from the NDM device view in Network Device Monitoring:

1. Navigate to [Network Device Monitoring][3].
2. Select a device from the device list or from any NDM visualization such as [Device Geomap][4] or the [Device Topology][5] map.
3. Open the {{< ui >}}Configuration{{< /ui >}} tab in the NDM device view.

   {{< img src="/network_device_monitoring/config_mgmt/config_tab.png" alt="The NDM device view, highlighting the Configuration tab." style="width:100%;" >}}

   On the Configuration tab, you can filter what the configuration list displays:
   - {{< ui >}}All{{< /ui >}}: Shows both running and startup configurations
   - {{< ui >}}Running{{< /ui >}}: The active, live configuration running on the device
   - {{< ui >}}Startup{{< /ui >}}: The saved configuration that loads when the device boots

### Time picker and retention

The time controls at the top of the page allow you to select which configuration history to view. You can extend this range to view older versions, up to the retention limit (1 year).

The timeline and configuration version list automatically update based on your selected time range.

**Note**: Configuration history begins when NCM is enabled for your account. Historical data prior to enablement is not available.

### View a configuration at a point in time

Selecting a configuration event from the timeline or list opens a single configuration view showing the state of the device at that moment.

The single-configuration view displays:

- The complete configuration for the selected timestamp
- Device metadata including time and device identity

You can scroll through the configuration to investigate the device state during an incident, or adjust the time range to view configurations from different time periods.

### Compare configuration versions

To see what changed between configuration versions:

1. Select two configurations from the history list or timeline using the checkboxes. 
2. Click {{< ui >}}Compare Two Configs{{< /ui >}} to open the comparison view.

   {{< img src="/network_device_monitoring/config_mgmt/compare_two_configs_3.png" alt="Network Device Management configuration tab, highlighting the Compare Two Configs option." style="width:100%;" >}}

The comparison view shows both configurations side by side with inline diffs that highlight changed lines. You can switch between different configuration pairs without closing the comparison view.

   {{< img src="/network_device_monitoring/config_mgmt/config_screen_split_3.png" alt="Network Device Management configuration tab, comparing two versions in split view" style="width:90%;" >}}

### Roll back to a previous configuration

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Configuration rollback is not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}})</div>
{{< /site-region >}}

If a configuration change causes an issue, you can restore a device to a previous configuration directly from Datadog. Rollbacks use a Private Action Runner to restore the selected configuration to the device.

See [Network Configuration Management Rollbacks][8] for setup and usage instructions.

## AI summaries

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI summaries are not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}})</div>
{{< /site-region >}}

Network Configuration Management includes an AI-powered summary panel that translates configuration changes into natural language explanations.

When you compare two configuration versions, the AI summary automatically:

- Describes changes in human-readable terms
- Highlights changes that may be relevant for incident investigation or risk analysis

## Supported device profiles

NCM uses device profiles to collect configurations from network devices over SSH. Profiles are bundled with the Datadog Agent, matched automatically based on your device's operating system, and updated through Agent releases.

| Vendor | OS | Profile | Min. Agent version | Running | Startup |
|---|---|---|---|---|---|
| Arista | EOS | `eos` | 7.77.0 | {{< X >}} | {{< X >}} |
| Aruba | AOS-CX | `aoscx` | 7.76.0 | {{< X >}} | {{< X >}} |
| Aruba | AOS-W | `aosw` | 7.75.0 | {{< X >}} | |
| Cisco | IOS | `cisco-ios` | 7.73.0 | {{< X >}} | {{< X >}} |
| Cisco | NX-OS | `nxos` | 7.76.0 | {{< X >}} | {{< X >}} |
| Dell | DellOS10 | `dellos10` | 7.77.0 | {{< X >}} | {{< X >}} |
| F5 | TMOS | `tmos` | 7.76.0 | {{< X >}} | |
| FortiGate | FortiOS | `fortios` | 7.77.0 | {{< X >}} | |
| Juniper | JunOS | `junos` | 7.74.0 | {{< X >}} | |
| Palo Alto | PAN-OS | `pan-os` | 7.75.0 | {{< X >}} | |

### Configuration retrieval commands

Each profile uses the following commands to collect device configurations over SSH. For the full command definitions, see [default_profiles.go][9].

| Vendor | OS | Running config command | Startup config command |
|---|---|---|---|
| Arista | EOS | `show running-config \| no-more \| exclude ! Time:` | `show startup-config \| no-more \| exclude ! Time:` |
| Aruba | AOS-CX | `show running-config` | `show startup-config` |
| Aruba | AOS-W | `show running-config` | |
| Cisco | IOS | `show running-config` | `show startup-config` |
| Cisco | NX-OS | `show running-config` | `show startup-config` |
| Dell | DellOS10 | `show running-configuration` | `show startup-configuration` |
| F5 | TMOS | `cat /config/partitions/*/bigip*.conf` | |
| FortiGate | FortiOS | `show full-configuration` | |
| Juniper | JunOS | `show configuration \| display omit` | |
| Palo Alto | PAN-OS | `show config running` | |

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /network_monitoring/devices/
[2]: /network_monitoring/devices/setup#configuration
[3]: https://app.datadoghq.com/devices
[4]: /network_monitoring/devices/geomap
[5]: /network_monitoring/devices/topology
[6]: /network_monitoring/devices/supported_devices#vendor-profiles
[7]: https://github.com/DataDog/datadog-agent/tree/main/cmd/agent/dist/conf.d/network_config_management.d/
[8]: /network_monitoring/devices/config_management_rollback
[9]: https://github.com/DataDog/datadog-agent/blob/main/pkg/networkconfigmanagement/profile/default_profiles.go


---
title: Device Topology Map
code_lang: topology
type: multi-code-lang
code_lang_weight: 0
aliases:
- /network_monitoring/devices/network_topology_map 
- /network_monitoring/devices/device_topology_map
further_reading:
- link: "https://www.datadoghq.com/blog/visualize-network-device-topology/"
  tag: "Blog"
  text: "Visualize relationships across your on-premises network with the Device Topology Map"
- link: "/network_monitoring/devices/data"
  tag: "Documentation"
  text: "Data Collected with Network Device Monitoring"
- link: "https://www.datadoghq.com/blog/monitor-snmp-with-datadog/"
  tag: "Blog"
  text: "Monitor SNMP with Datadog"
---

## Overview

The [Network Device Topology Map][2] uses [Cloudcraft][7] diagrams to provide an interactive visual representation of your network's physical connections. The map automatically discovers and displays devices, their interfaces, and the relationships between them. This visualization helps you identify issues in your network devices, understand their upstream and downstream impacts, troubleshoot connectivity problems, and gain insights into how traffic flows through your infrastructure.

{{< img src="/network_device_monitoring/network_topology_map/network_topology_map_new_4.mp4" alt="A user adds team, service, and vendor tags to the network device topology map, then selects a device to open the NDM device view." video="true" >}}

## Setup

The Datadog Agent version 7.52 and later automatically collects topology data. No additional installation is necessary.

### Prerequisites

1. Devices have LLDP (Link Layer Discovery Protocol) and/or CDP (Cisco Discovery Protocol) enabled with SNMP. Use the same protocol on connected devices so that they can discover each other. LLDP is generally preferred as it is a more common option.
2. Datadog Agent version 7.52 or later is installed.

## Navigation options

In the Network Topology Map, the following navigation options are available:

### Group by

Under {{< ui >}}Group By{{< /ui >}}, use tags such as `location` and `vendor` to select how you want to visualize your devices:

{{< img src="/network_device_monitoring/network_topology_map/device-topology-group_by_2.png" alt="A Group by control showing tags for location and vendor." style="width:90%;" >}}

### Filter devices

Select the {{< ui >}}\+ Filter{{< /ui >}} dropdown to refine which devices are displayed on the Device Topology Map.

{{< img src="/network_device_monitoring/network_topology_map/device_topology_filter_3.png" alt="The Device Topology Map with the filter dropdown open." style="width:90%;" >}}

**Note:** The {{< ui >}}Filter Devices{{< /ui >}} setting determines which devices appear on the Device Topology Map for all queries, including those that filter by a device facet in the search bar.

### Resources

Use the {{< ui >}}Resource{{< /ui >}} dropdown to filter the diagram by specific device types, such as Firewalls, Access Points, and Routers.

{{< img src="/network_device_monitoring/network_topology_map/resources_dropdown.png" alt="The Device Topology Map with the Resources drop-down open, and Unmonitored Device un-checked." style="width:30%;" >}}

By default, the {{< ui >}}Unmonitored Device{{< /ui >}} option is unchecked, which hides devices that are not directly monitored by Network Device Monitoring but are discovered through LLDP/CDP from adjacent monitored devices. Check this option to display these unmonitored devices on the diagram.

## Investigating devices

In addition to showing an overview of your network's physical connections, the Device Topology Map lets you investigate individual devices to understand their connections, flows, and overall status. Hover over a device to see its status and key metrics, or click a device to open the NDM device view with details such as its IP address, tags, throughput, CPU, and memory.

While investigating a device, click the {{< ui >}}Open Device Page{{< /ui >}} dropdown in the top right of the device view to navigate to [NetFlow Monitoring][1] or other related pages for deeper investigation.

{{< img src="/network_device_monitoring/network_topology_map/network_topology_map_device_inspect_view_7.png" alt="The Network Device Topology Map with a device selected, displaying information in the NDM device view." style="width:100%;" >}}

### Dependencies

The {{< ui >}}Dependencies{{< /ui >}} section in the NDM device view shows the number of physically connected network devices, endpoints, and VPN tunnels at a glance, along with a visual graph of neighboring devices.

{{< img src="/network_device_monitoring/network_topology_map/topology_dependencies_2.png" alt="The NDM device view showing the Dependencies section with a graph of connected devices." style="width:100%;" >}}

Click {{< ui >}}View dependencies{{< /ui >}} to open the full device page. On the {{< ui >}}Dependencies{{< /ui >}} tab, select {{< ui >}}VPN tunnels{{< /ui >}}, {{< ui >}}Network devices{{< /ui >}}, or {{< ui >}}Endpoints{{< /ui >}} options to switch between dependency views.

<div class="alert alert-info">
VPN dependencies require <a href="/network_monitoring/devices/vpn_monitoring/">VPN Monitoring</a> to be configured. Endpoint dependencies require <a href="/infrastructure/end_user_device_monitoring/">End User Device Monitoring (EUDM)</a> to be configured.
</div>

#### VPN tunnels

The {{< ui >}}VPN tunnels{{< /ui >}} view displays a topology graph alongside a table of connected VPNs showing peer IPs, protocol, interface, and destination subnets.

{{< img src="/network_device_monitoring/network_topology_map/network_topology_map_VPN_tunnels.png" alt="The Dependencies tab on the NDM device page with the VPN tunnels tab selected, showing a topology graph and a table of connected VPNs." style="width:100%;" >}}

#### Network devices

The {{< ui >}}Network devices{{< /ui >}} view displays a topology graph alongside a table of connected devices showing their status, device name, IP address, monitors, local interface, and remote interface.

{{< img src="/network_device_monitoring/network_topology_map/network_topology_map_network_devices.png" alt="The Dependencies tab on the NDM device page with the Network devices tab selected, showing a topology graph with eleven connected devices, color-coded by status, and a table with more details about connected devices." style="width:100%;" >}}

#### Endpoints

The {{< ui >}}Endpoints{{< /ui >}} view displays a topology graph alongside a table of end user devices and statuses. Select an endpoint in the graph to view more details and access it in [EUDM][12].

{{< img src="/network_device_monitoring/network_topology_map/network_topology_map_endpoints.png" alt="The Dependencies tab on the NDM device page with the Endpoints tab selected, showing a topology graph with five connected end user devices with one device's detail view open, plus a table with more details about connected devices." style="width:100%;" >}}

### Network paths

The {{< ui >}}Network paths{{< /ui >}} tab on the NDM device page shows the [network paths][13] that pass through the device. The list shows each path's source and destination, along with its average reachability and average latency. Click a path to view more details. 

The topology graph shows the sources and destinations of each path that passes through the selected device.

Click {{< ui >}}View tests{{< /ui >}} to open the related tests in Network Path.

### Metrics

Click the {{< ui >}}Metrics{{< /ui >}} tab in the NDM device view to see key metrics for the device, including CPU usage, memory usage, and throughput. Summary stats are displayed at the top, and each metric is shown as a graph over time. Click {{< ui >}}View all metrics{{< /ui >}} to explore the full list of collected metrics.

{{< img src="/network_device_monitoring/network_topology_map/metrics_3.png" alt="The NDM device view with the Metrics tab open, showing CPU, memory, and throughput graphs." style="width:100%;" >}}

### Traffic

Click the {{< ui >}}Traffic{{< /ui >}} tab to view total, inbound, and outbound throughput for the device. A traffic graph shows activity over time, and the {{< ui >}}Top Conversations{{< /ui >}} table lists the highest-volume source-to-destination flows with bit rate, packet rate, and total bytes. Click {{< ui >}}View traffic{{< /ui >}} to investigate further on the device summary page, and in [NetFlow Monitoring][1].

{{< img src="/network_device_monitoring/network_topology_map/traffic_2.png" alt="The NDM device view with the Traffic tab open, showing throughput stats, a traffic graph, and a Top Conversations table." style="width:100%;" >}}

### Events

Click the {{< ui >}}Events{{< /ui >}} tab to view Syslog messages and SNMP traps in a single, combined view. Use filters to narrow results by event type. Spikes in event volume are visually highlighted, helping you identify and investigate errors.

{{< img src="/network_device_monitoring/network_topology_map/events.png" alt="The NDM device view with the Events tab open, showing Syslog messages and SNMP traps." style="width:100%;" >}}

### View flow details

To explore a device's traffic sources, destinations, and volume, click the {{< ui >}}Open Device Page{{< /ui >}} dropdown and select {{< ui >}}NetFlow Monitoring{{< /ui >}}. The data is automatically filtered by the device's `@device.ip`. For more information, see [NetFlow Monitoring][1].

{{< img src="/network_device_monitoring/network_topology_map/netflow_tab_4.png" alt="The NDM device view with the Open Device Page dropdown showing the NetFlow Monitoring option." style="width:100%;" >}}

### Device settings

Click the {{< ui >}}Device Settings{{< /ui >}} icon in the NDM device view to open the Device Settings panel. The {{< ui >}}Information{{< /ui >}} tab displays general details (name, namespace, and description), network details (IP address, subnet, and geolocation), and hardware details (model, vendor, OS, and version). The {{< ui >}}Tags{{< /ui >}} tab lets you view and manage tags associated with the device.

{{< img src="/network_device_monitoring/network_topology_map/device_settings.png" alt="The Device Settings panel for an NDM device, showing the Information tab with general, network, and hardware details." style="width:90%;" >}}

### Link details

Click on a link between devices to explore connection details including traffic volume, bandwidth utilization, errors, and discards, with options to view the data in [Device Overview][10] or [NetFlow Monitoring][11].

{{< img src="/network_device_monitoring/network_topology_map/link_details.mp4" alt="A user clicking on a link between devices to view additional link details." video="true" >}}

### Icon legend

SNMP devices are matched to a representative icon based on their device type in each device node, as defined in their [device profiles][4].

<table>
  <colgroup>
    <col style="width:20%">
    <col style="width:20%">
  </colgroup>
  <tr>
    <th>Icon</th>
    <th>Description</th>
  </tr>
  <tr>
    <td style="text-align:center;">{{<img src="/network_device_monitoring/network_topology_map/icons/access-point.png" alt="Access point icon" style="width:10%; border:none;" popup="false">}}</td>
    <td>Access Point</td>
  </tr>
  <tr>
    <td style="text-align:center;">{{<img src="/network_device_monitoring/network_topology_map/icons/firewall.png" alt="Firewall icon" style="width:10%; border:none;" popup="false">}}</td>
    <td>Firewall</td>
  </tr>
  <tr>
    <td style="text-align:center;">{{<img src="/network_device_monitoring/network_topology_map/icons/router.png" alt="Router icon" style="width:10%; border:none;" popup="false">}}</td>
    <td>Router</td>
  </tr>
  <tr>
   <td style="text-align:center;">{{<img src="/network_device_monitoring/network_topology_map/icons/server.png" alt="Server icon" style="width:10%; border:none;" popup="false">}}</td>
    <td>Server</td>
  </tr>
  <tr>
    <td style="text-align:center;">{{<img src="/network_device_monitoring/network_topology_map/icons/switch.png" alt="Switch icon" style="width:10%; border:none;" popup="false">}}</td>
    <td>Switch</td>
  </tr>
  <tr>
    <td style="text-align:center;">{{<img src="/network_device_monitoring/network_topology_map/icons/device.png" alt="Device icon" style="width:10%; border:none;" popup="false">}}</td>
    <td>Device</td>
  </tr>
</table>

## Troubleshooting

If you experience issues using the Network Topology Map, use the following troubleshooting guidelines. If you need further assistance, contact [Datadog support][5].

### Empty map message

{{< img src="/network_device_monitoring/network_topology_map/no_devices_found.png" alt="The no devices found message that is displayed when NDM is either not configured or because of filtering." style="width:80%;" >}}

There are no devices because NDM is not configured.

### No connections found / No connected devices to show

{{< img src="/network_device_monitoring/network_topology_map/no_connections_found.png" alt="The no devices found message that is displayed when NDM is either not configured or because of filtering." style="width:80%;" >}}

- Turn the {{< ui >}}Unmonitored Device{{< /ui >}} selection on to show the unmonitored devices.
- Use categorization tag to help understand your map view with information hierarchy.

### Missing devices/connections

The Device Topology Map data is based on LLDP (Link Layer Discovery Protocol) and CDP (Cisco Discovery Protocol) information collected with SNMP. If your map is missing devices and/or connections, verify the following:

- Datadog Agent version 7.52 or later is installed.
- Devices have LLDP and/or CDP enabled with SNMP.

Verify that your devices are exposing LLDP and CDP data with the following commands:

For LLDP data:

```yaml
sudo -u dd-agent datadog-agent snmp walk <DEVICE_IP> 1.0.8802
```
For CDP data
```yaml:
sudo -u dd-agent datadog-agent snmp walk <DEVICE_IP> 1.3.6.1.4.1.9.9.23
```

### Missing connections or links

If your device is exposing topology data with LLDP or CDP but some of the connections are missing, verify that the {{< ui >}}Unmonitored Device{{< /ui >}} selection is on (checked). Connections to unmonitored devices show only when this option is on.

### Unmonitored devices showing on map

The Device Topology Map shows all devices discovered with LLDP or CDP. These can be new devices that are not already monitored with SNMP or existing devices that were not [resolved](#device-resolution) to the equivalent monitored device.
You can use the {{< ui >}}Unmonitored Device{{< /ui >}} selection to hide these nodes.

### Device duplicated on map

The Device Topology Map shows all devices discovered with LLDP and/or CDP. In some cases, these devices are already monitored with SNMP but can not be [resolved](#device-resolution) to the equivalent monitored device. In this case, the device is shown twice: one node representing the monitored device and one node representing the LLDP/CDP discovered device.
Use the {{< ui >}}Unmonitored Device{{< /ui >}} selection to hide the unmonitored nodes.

### Borderless or black nodes on the map

The borderless or black nodes on the Device Topology Map can represent devices discovered with LLDP or CDP that are not configured to be monitored with NDM, or devices discovered with LLDP or CDP that can not be resolved to the equivalent [monitored device](#device-resolution).

## Device resolution

The Device Topology Map provides an overview of the devices monitored with NDM and their physical connections. The topology links data is based on LLDP (Link Layer Discovery Protocol) or CDP (Cisco Discovery Protocol) information collected with SNMP.
The connections discovered with LLDP or CDP can correspond to devices already monitored with SNMP. The device resolution consists in matching the discovered device to the monitored device.

### Device resolution failures

The device resolution can fail if the device is not monitored with NDM, or the LLDP or CDP data is insufficient to match the discovered device to the monitored device.

## Next steps

NDM provides multiple visualization tools to monitor your infrastructure:

- **[Device Geomap][9]**: View the geographic distribution of devices across locations to identify regional issues and coverage gaps.
- **[Device Overview][10]**: Access detailed metrics and performance data for individual devices.
- **[NetFlow Monitoring][1]**: Analyze traffic flows and bandwidth utilization across your network.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /network_monitoring/netflow/
[2]: https://app.datadoghq.com/devices/maps/topology 
[3]: /network_monitoring/devices/snmp_metrics/?tab=snmpv2#autodiscovery
[4]: /network_monitoring/devices/profiles/
[5]: /help
[6]: /network_monitoring/devices/snmp_metrics/?tab=snmpv2#ping
[7]: /datadog_cloudcraft/
[8]: /network_monitoring/devices/topology
[9]: /network_monitoring/devices/geomap
[10]: https://app.datadoghq.com/devices
[11]: https://app.datadoghq.com/devices/netflow
[12]: /infrastructure/end_user_device_monitoring/
[13]: /network_monitoring/network_path/

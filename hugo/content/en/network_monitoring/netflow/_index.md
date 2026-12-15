---
title: NetFlow Monitoring
aliases:
- /network_monitoring/devices/netflow/
further_reading:
- link: "https://www.datadoghq.com/architecture/hybrid-cloud-network-observability/"
  tag: "Architecture Center"
  text: "Hybrid Multi-cloud Network Observability Reference Architecture"
- link: "/network_monitoring/devices/profiles"
  tag: "Documentation"
  text: "Using Profiles with Network Device Monitoring"
- link: "/network_monitoring/network_path/setup/#dynamic-tests-for-netflow-experimental"
  tag: "Documentation"
  text: "Set up Dynamic Tests for NetFlow"
- link: "https://www.datadoghq.com/blog/monitor-netflow-with-datadog/"
  tag: "Blog"
  text: "Monitor NetFlow traffic data with Datadog"
- link: "https://www.datadoghq.com/blog/diagnose-network-performance-with-snmp-trap-monitoring/"
  tag: "Blog"
  text: "Monitor and diagnose network performance issues with SNMP Traps"
- link: "https://www.datadoghq.com/blog/understanding-netflow-duplication/"
  tag: "Blog"
  text: "Understanding NetFlow duplication: Why it happens, and how to deduplicate"
---

## Overview

The NetFlow view in Network Device Monitoring provides visibility into network traffic flows collected from devices that export flow data (for example, routers, firewalls, or switches). You can analyze traffic volume, identify top talkers, and understand how data moves through your network.

The NetFlow view displays traffic metrics aggregated by device and interface. Use it to identify which devices or interfaces are consuming the most bandwidth, generating the most packets, or contributing to traffic spikes.

{{< img src="network_device_monitoring/netflow/netflow.png" alt="The NetFlow Monitoring page containing a collapsible legend for traffic volume, device health, flows and more." style="width:100%;" >}}

## Side Navigation

Use the left-hand navigation to explore additional NetFlow views:

- {{< ui >}}Traffic Volume{{< /ui >}}: Overall flow metrics by device and interface.
- {{< ui >}}Device Health{{< /ui >}}: Status and utilization of monitored devices.
- {{< ui >}}Flows{{< /ui >}}: Detailed individual flow records.
- {{< ui >}}Conversations{{< /ui >}}: Aggregated source–destination pairs.
- {{< ui >}}Autonomous Systems{{< /ui >}}: Flow data grouped by Autonomous System Numbers (ASNs).
- {{< ui >}}Geo IP{{< /ui >}}: Flow data grouped by geographic origin/destination.
- {{< ui >}}Source Ports / Destination Ports / Protocols / Flags{{< /ui >}}: Traffic breakdown by packet metadata.

## Installation

To use NetFlow Monitoring with Network Device Monitoring, ensure you are using the [Agent][1] version 7.45 or newer.

**Note:** Configuring [metric collection from Network Device Monitoring][2] is not a requirement for sending NetFlow data, although it is strongly recommended as this extra data can be used to enrich your flow records with information such as the device name, model, and vendor, as well as the inbound/outbound interface name.

## Configuration

To configure your devices to send NetFlow, jFlow, sFlow, or IPFIX traffic to the Agent NetFlow server, your devices must be configured to send traffic to the IP address that the Datadog Agent is installed on, specifically the `flow_type` and `port`.

1. Edit your [`datadog.yaml`][3] Agent configuration file to enable NetFlow:

```yaml
network_devices:
  netflow:
    enabled: true
    listeners:
      - flow_type: netflow9   # choices: netflow5, netflow9, ipfix, sflow5
        port: 2055            # devices need to be configured to the same port number
      - flow_type: netflow5
        port: 2056
      - flow_type: ipfix
        port: 4739
      - flow_type: sflow5
        port: 6343
    ## Set to true to enable reverse DNS enrichment of private source and destination IP addresses in NetFlow records
    reverse_dns_enrichment_enabled: false
```

2. After saving your changes, [restart the Agent][4].

   **Note**: Ensure that your [firewall rules][9] allow incoming UDP traffic on the configured ports.

## Aggregation

The Datadog Agent automatically aggregates the data received into NetFlow to limit the number of records sent to the platform while maintaining most of the information. By default, flow recordings that have the same identifiers, such as `source`, `destination address`, `port`, and `protocol`, are aggregated together in five minute intervals. Additionally, the Datadog Agent can detect ephemeral ports and remove them. As a result, you may see Flows with `port:*`.

## Enrichment

Your NetFlow data is processed by the Datadog backend and enriched with the available metadata from your devices and interfaces. Enrichment is based on the NetFlow exporter IP and the interface indexes. To disambiguate possible collisions between reused private IPs, you can configure a different `namespace` for each Agent configuration file (with the setting `network_devices.namespace`).

If the NetFlow exporter IP is one of the device IPs, but not the one configured on the SNMP integration, Datadog attempts to locate the device that the exporter IP belongs to, and enriches your NetFlow data with it as long as the match is unique.

### IP enrichment

Datadog supports the following types of IP enrichment.

#### Custom IP enrichment

You can add custom enrichments to map IPs and CIDRs to custom tags (for example, to categorize services running on specific IP addresses). Custom IP enrichment lets network engineers and their teams interpret and query NetFlow data with human-readable names.

Go to [{{< ui >}}Network Devices{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}NetFlow{{< /ui >}} > {{< ui >}}IP Enrichment{{< /ui >}}][10], then click {{< ui >}}\+ Add Enrichment{{< /ui >}} to upload a CSV file of mappings.

To add a single mapping manually, click the down arrow next to {{< ui >}}\+ Add Enrichment{{< /ui >}} and select {{< ui >}}Single Entry{{< /ui >}}.

To set the application name for flows to or from an IP address, add an `application_name` tag to the mapping (for example, `application_name:client_device`). Custom IP mappings take priority over all other sources of application names. For the full order, see the [Application name assignment](#application-name-assignment) section.

#### Reverse DNS private IP enrichment

Reverse DNS private IP enrichment adds hostnames to your NetFlow records. When you enable it, the Agent performs reverse DNS lookups on source and destination IP addresses in private address ranges and adds the corresponding hostnames to the flow records.

Reverse DNS enrichment is disabled by default. To enable it, set `reverse_dns_enrichment_enabled: true` under `network_devices.netflow` in your [`datadog.yaml`][3] file, then [restart the Agent][4]. For the full configuration example, see the [Configuration](#configuration) section.

To filter flows by hostname:

1. Go to the [NetFlow page][5].
2. Click {{< ui >}}\+ Filter{{< /ui >}}.
3. Select {{< ui >}}Source Reverse DNS Hostname{{< /ui >}} or {{< ui >}}Destination Reverse DNS Hostname{{< /ui >}}.

{{< img src="network_device_monitoring/netflow/dns_ip_enrichmen_2.png" alt="Filter menu enhanced to show the reverse DNS destination and source facets" width="100%" >}}

**Note**: Reverse DNS entries are cached and subject to rate limiting to minimize DNS queries and reduce the load on DNS servers. For more configuration options, including modifying default caching and rate limiting, see the `reverse_dns_enrichment` section of the [example Agent configuration file][7].

#### Cloud provider IP enrichment

Datadog enriches IPs with public cloud provider service and region for IPv4 addresses, so you can filter for flow records from a specific service and region.

{{< img src="network_device_monitoring/netflow/netflow_cloud_provider_enrichment_2.png" alt="Netflow Filter menu displaying cloud provider name, region, and service" width="100%" >}}

### Port enrichment

Datadog supports the following types of port enrichment.

#### Default port enrichment

Datadog enriches ports in NetFlow with IANA (Internet Assigned Numbers Authority) data to resolve well-known port mappings (such as Postgres on 5432 and HTTPS on 443).

#### Custom port enrichment

You can add custom enrichments to map ports and protocols to specific applications (for example, if a custom service runs on a specific port). Custom port enrichment lets network engineers and their teams interpret and query NetFlow data with human-readable names.

Go to [{{< ui >}}Network Devices{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}NetFlow{{< /ui >}} > {{< ui >}}Port Enrichment{{< /ui >}}][13], then click {{< ui >}}\+ Add Enrichment{{< /ui >}} to upload the CSV file containing your custom enrichments.

### Deep packet inspection

**Note**: Deep packet inspection requires Agent version 7.86.0 or later.

With deep packet inspection (DPI), your network device identifies the application for each flow by inspecting its traffic, instead of Datadog inferring the application from the port number. Datadog does not inspect packet payloads. The Agent reads the application that the device classified (using Cisco NBAR2 or Palo Alto Networks App-ID) from NetFlow v9 or IPFIX records.

DPI does not require you to map IP addresses or ports to applications manually. To use DPI, configure both the Datadog Agent and your network device.

#### Configure the Agent

In your [`datadog.yaml`][3] file, set `enable_dpi: true` on each listener that receives flows from a DPI-enabled device. DPI is supported only on `netflow9` and `ipfix` listeners. DPI is not supported on `netflow5` or `sflow5` listeners.

```yaml
network_devices:
  netflow:
    enabled: true
    listeners:
      - flow_type: netflow9
        port: 2055
        enable_dpi: true
      - flow_type: ipfix
        port: 4739
        enable_dpi: true
```

After saving your changes, [restart the Agent][4].

#### Configure Cisco NBAR2

Cisco Next Generation Network-Based Application Recognition (NBAR2) is supported for NetFlow v9 and IPFIX. To export NBAR2 application data from a Cisco device:

1. Enable NBAR2 protocol discovery on each interface that you want to classify:

   ```text
   configure terminal
   interface <INTERFACE>
    ip nbar protocol-discovery
   exit
   ```

2. Add the `match application name` field to your flow record. The device then exports an application ID with each flow:

   ```text
   configure terminal
   flow record <RECORD_NAME>
    match application name
   exit
   ```

3. Add the application table option to your flow exporter. The device periodically sends a table that maps each application ID to an application name and description:

   ```text
   configure terminal
   flow exporter <EXPORTER_NAME>
    option application-table timeout 60
   exit
   ```

   The timeout value is in seconds.

4. (Optional) To add more application detail to your flows, add the application attributes option to your flow exporter:

   ```text
   configure terminal
   flow exporter <EXPORTER_NAME>
    option application-attributes
   exit
   ```

   Datadog then enriches flows with the application category, subcategory, group, traffic class, business relevance, application set, application family, and whether the application uses P2P, tunneling, or encryption.

**Notes**:

- Application IDs are specific to each exporter because they depend on the device's NBAR protocol pack and engine version. The Agent keeps a separate application table for each exporter.
- The Agent keeps each application table entry for one hour after the exporter last sends it. To keep application names on all flows from the exporter, set the `option application-table` timeout to less than 3600 seconds.

#### Configure Palo Alto Networks App-ID

Palo Alto Networks App-ID is supported for NetFlow v9. Palo Alto Networks firewalls send the application name on each flow record, so no application table is required.

To export App-ID data, enable {{< ui >}}PAN-OS Field Types{{< /ui >}} in the firewall's NetFlow server profile. For more information, see the Palo Alto Networks [NetFlow monitoring documentation][12].

### Bidirectional flow parsing for Cisco Firepower firewalls
**Note**: Bidirectional flow parsing requires Agent version 7.82 or later.

Some Cisco FirePower firewalls export flow telemetry in a format where the flows are bidirectional. If these firewalls are emitting bidirectional flows, flows may not be visible in the Netflow page. To allow the Agent to parse these flows correctly, use the `enable_biflow_parsing: true` parameter in the datadog.yaml file. The example below shows the parameter set for both ports 2055 and 2057. 

```yaml
network_devices:
  netflow:
    enabled: true
    listeners:
      - flow_type: netflow9
        port: 2055
        enable_biflow_parsing: true
      - flow_type: netflow9
        port: 2057
        enable_biflow_parsing: true
```

### Application name assignment

Datadog assigns an application name to each endpoint of a flow (the source and destination, or the initiator and responder). Each name comes from the first source in this list that has a match:

1. [Custom IP enrichment](#custom-ip-enrichment) mappings
2. [Custom port enrichment](#custom-port-enrichment) mappings
3. [Deep packet inspection (DPI)](#deep-packet-inspection), for the responder only (the endpoint that receives the connection, usually the server)
4. [Reverse DNS](#reverse-dns-private-ip-enrichment) hostname
5. GeoIP Autonomous System (AS) domain
6. [Default port enrichment](#default-port-enrichment) (IANA port mappings)
7. `unknown`, if no other source matches

DPI applies only to the responder. For the initiator, Datadog uses the next matching source. For more information about initiators and responders, see the [Conversation stitching](#conversation-stitching) section.

Datadog also assigns one `application_name` to the flow as a whole, using the same order. At each step, Datadog checks the responder before the initiator.

## IP details

In the **Conversations** view, you can view the Public IP address of the Destination IP. Hover over the IP to display rich metadata about the IP and a link to {{< ui >}}View Related Network Connections{{< /ui >}} where you can inspect the connectivity in more detail.

{{< img src="network_device_monitoring/netflow/NetFlow_IP_pill.png" alt="Hover over an IP address to display the IP details and View Related Network Connections" width="100%" >}}

## Applications

The {{< ui >}}Applications{{< /ui >}} section of the [NetFlow page][5] shows which applications generate the most traffic on your network. Use it to identify the applications that drive bandwidth usage or cause performance issues or congestion.

{{< img src="network_device_monitoring/netflow/netflow_top_applications.png" alt="The Applications section of the NetFlow page, showing a Top Applications pie chart and a table of applications with bit rate, packet rate, and total bytes" width="100%" >}}

To filter NetFlow data by application, use the {{< ui >}}Initiator Application{{< /ui >}} and {{< ui >}}Responder Application{{< /ui >}} filters in the {{< ui >}}Bidirectional{{< /ui >}} view, or the {{< ui >}}Source Application{{< /ui >}} and {{< ui >}}Destination Application{{< /ui >}} filters in the {{< ui >}}Unidirectional{{< /ui >}} view.

To see the top applications for traffic through a single device, open the device's page and select the {{< ui >}}Traffic{{< /ui >}} tab.

Datadog assigns application names from several enrichment sources, then groups flows by application name to build the {{< ui >}}Applications{{< /ui >}} section. For the list of sources and the order in which Datadog checks them, see the [Application name assignment](#application-name-assignment) section.

To reduce the number of flows labeled `unknown`, set up [deep packet inspection](#deep-packet-inspection) on supported Cisco and Palo Alto Networks devices, or add [custom IP](#custom-ip-enrichment) and [custom port](#custom-port-enrichment) enrichments.

## Flow diagram

You can visualize the flows in NetFlow Monitoring by clicking on the {{< ui >}}Flows{{< /ui >}} menu and hovering over a flow from the list to view additional information about Source IP, Ingress Interface Name, Device name, and Destination IP across related network connections.

{{< img src="network_device_monitoring/netflow/flows.png" alt="Hover over a flow aggregated from a device emitting netflow to access related network connections" width="100%" >}}

## Network Path for NetFlow

Dynamic Tests for NetFlow can automatically run Network Path tests from the Agent that collects NetFlow traffic to destination IPs observed in NetFlow records. Use Dynamic Tests for NetFlow to add hop-by-hop route and latency context to your NetFlow destinations.

Dynamic Tests for NetFlow are experimental and require Agent `v7.81+`. To set up Dynamic Tests for NetFlow, see [Network Path setup][11].

## NetFlow monitor

Click on the {{< ui >}}Create Monitor{{< /ui >}} icon from any of the views to create a [NetFlow monitor][6]. When creating the monitor, consider the following fields with respect to the source IP or destination IP from the perspective of the device. These fields provide insights into network traffic patterns and help with optimizing performance and security.

{{< img src="network_device_monitoring/netflow/create_monitor.png" alt="Flows view in NetFlow monitoring with the create monitor link highlighted." width="100%" >}}

### Interface information

The following fields represent details about the ingress and egress interfaces.

| Field Name | Field Description |
|---|---|
| Egress Interface Alias | Alias of the egress interface. |
| Egress Interface Index | Index of the egress interface. |
| Egress Interface Name | Name of the egress interface. |
| Ingress Interface Alias | Alias of the ingress interface. |
| Ingress Interface Index | Index of the ingress interface. |
| Ingress Interface Name | Name of the ingress interface. |

### Device information

The following fields represent details related to the device generating NetFlow records.

| Field Name | Field Description |
|---|---|
| Device IP | IP address used to map to a device in NDM for enrichment purposes. |
| Exporter IP | IP address from which NetFlow packets originate. |
| Device Model | Model of the device. |
| Device Name | Name of the device. |
| Device Namespace | Namespace of the device. |
| Device Vendor | Vendor of the device. |

### Flow details

The following fields represent characteristics of the network flow.

| Field Name | Field Description |
|---|---|
| Direction | Indicates whether the flow is inbound or outbound. |
| Start Time | Timestamp of the first network packet between the source and destination IP addresses. |
| End Time | Timestamp of the last network packet between the source and destination IP addresses. |
| Ether Type | Type of Ethernet frame encapsulation (IPv4 or IPv6). |
| Flow Type | Type of NetFlow data format (IPFIX, sFlow5, NetFlow5, NetFlow9, or Unknown). |
| IP Protocol | Protocol used for communication (such as ICMP, TCP, or UDP). |
| Next Hop IP | IP address of the next hop in the network path. |
| TCP Flag | Union of all TCP flags observed over the life of the flow. |
| Bytes | Total number of bytes transferred. |
| Packets | Total number of packets transferred. |

In addition to fields, you can also use out-of-the-box facets to start analyzing traffic patterns based on NetFlow destination and source IP addresses.

### NetFlow Destination IP facets

| Facet Name | Facet Description |
|---|---|
| Destination AS Domain | The domain associated with the Autonomous System (AS) to which the destination IP belongs. |
| Destination AS Name | The name of the Autonomous System (AS) to which the destination IP belongs. |
| Destination AS Number | The number assigned to the Autonomous System (AS) to which the destination IP belongs. |
| Destination AS Route | The route information associated with the Autonomous System (AS) to which the destination IP belongs. |
| Destination AS Type | The type of Autonomous System (AS) to which the destination IP belongs (such as transit, customer, peer). |
| Destination Application Name | The name of the application associated with the destination IP. |
| Destination City Name | The name of the city associated with the destination IP. |
| Destination Cloud Provider Name | The name of the cloud provider associated with the destination IP. |
| Destination Cloud Provider Region | The region of the cloud provider associated with the destination IP. |
| Destination Cloud Provider Service | The service provided by the cloud provider associated with the destination IP. |
| Destination Continent Code | The code representing the continent associated with the destination IP. |
| Destination Continent Name | The name of the continent associated with the destination IP. |
| Destination Country ISO Code | The ISO code representing the country associated with the destination IP. |
| Destination Country Name | The name of the country associated with the destination IP. |
| Destination IP | The destination IP address. |
| Destination Latitude | The latitude coordinate associated with the destination IP. |
| Destination Longitude | The longitude coordinate associated with the destination IP. |
| Destination MAC | The Media Access Control (MAC) address associated with the destination IP. |
| Destination Mask | The subnet mask associated with the destination IP. |
| Destination Port | The destination port number. |
| Destination Reverse DNS Hostname | The DNS hostname associated with the destination IP. |
| Destination Subdivision ISO Code | The ISO code representing the subdivision (such as state or province) associated with the destination IP. |
| Destination Subdivision Name | The name of the subdivision (such as state or province) associated with the destination IP. |
| Destination Timezone | The timezone associated with the destination IP. |

### NetFlow Source IP facets

| Facet Name | Facet Description |
|---|---|
| Source AS Domain | The domain associated with the Autonomous System (AS) to which the source IP belongs. |
| Source AS Name | The name of the Autonomous System (AS) to which the source IP belongs. |
| Source AS Number | The number assigned to the Autonomous System (AS) to which the source IP belongs. |
| Source AS Route | The route information associated with the Autonomous System (AS) to which the source IP belongs. |
| Source AS Type | The type of Autonomous System (AS) to which the source IP belongs (such as transit, customer, peer). |
| Source Application Name | The name of the application associated with the source IP. |
| Source City Name | The name of the city associated with the source IP. |
| Source Cloud Provider Name | The name of the cloud provider associated with the source IP. |
| Source Cloud Provider Region | The region of the cloud provider associated with the source IP. |
| Source Cloud Provider Service | The service provided by the cloud provider associated with the source IP. |
| Source Continent Code | The code representing the continent associated with the source IP. |
| Source Continent Name | The name of the continent associated with the source IP. |
| Source Country ISO Code | The ISO code representing the country associated with the source IP. |
| Source Country Name | The name of the country associated with the source IP. |
| Source IP | The source IP address. |
| Source Latitude | The latitude coordinate associated with the source IP. |
| Source Longitude | The longitude coordinate associated with the source IP. |
| Source MAC | The Media Access Control (MAC) address associated with the source IP. |
| Source Mask | The subnet mask associated with the source IP. |
| Source Port | The source port number. |
| Source Reverse DNS Hostname | The DNS hostname associated with the source IP. |
| Source Subdivision ISO Code | The ISO code representing the subdivision (such as state or province) associated with the source IP. |
| Source Subdivision Name | The name of the subdivision (such as state or province) associated with the source IP. |
| Source Timezone | The timezone associated with the source IP. |

## Conversation stitching

By default, NetFlow records separate unidirectional flows for each direction of traffic between two endpoints (A → B and B → A). Conversation stitching combines these into a single bidirectional record, giving you a complete view of the total traffic exchanged between two endpoints (A ↔ B).

With conversation stitching, you can:

- See total traffic exchanged between two endpoints as one conversation instead of separate directional flows
- Identify true initiators and responders so that source and destination widgets reflect accurate roles
- Remove noise where servers incorrectly appear as top sources

To toggle between stitched (bidirectional) and unstitched (unidirectional) views, navigate to any endpoint-based NetFlow view and use the {{< ui >}}Bidirectional{{< /ui >}} toggle under the time picker.

{{< img src="network_device_monitoring/netflow/conversation_stitching.png" alt="Conversation stitching toggle in the NetFlow view" width="100%" >}}

## Sampling rate

NetFlow's sampling rate is taken into account in the computation of bytes and packets by default. The displayed values for bytes and packets are computed with the sampling rate applied.
Additionally, you can query for **Bytes (Adjusted) (@adjusted_bytes)** and **Packets (Adjusted) (@adjusted_packets)** in dashboards and notebooks to visualize them.

To visualize the raw bytes/packets (sampled) sent by your devices, you can query for **Bytes (Sampled) (@bytes)** and **Packets (Sampled) (@packets)** in dashboards and notebooks.

## Retention

NetFlow data is retained for 30 days by default, with options for 15, 30, 60, and 90 day retention.

<div class="alert alert-warning">To retain NetFlow data for longer periods of time, contact your account representative.</div>

## Limit flow volume per flush interval

To control NetFlow volume and associated costs, configure the Agent to cap the number of flow records submitted per flush interval. The flush interval is the period during which flows are aggregated before being forwarded to Datadog.

When this limit is enabled, the Agent retains only the **top flows by byte count** up to the configured maximum, and drops lower-volume flows for that flush interval.

### Configuration

**Note**: Requires Agent version `7.75.1` or later.

Configure the following in your `datadog.yaml`:

```yaml
network_devices:
  netflow:
    enabled: true
    aggregator_max_flows_per_flush_interval: 10000
```

With this configuration, the Agent submits at most 10,000 NetFlow records per flush interval (5 minutes by default). The Agent prioritizes the highest-volume flows and drops the rest.

### Estimating daily volume

Your approximate daily maximum flow count is:

`max_flows_per_flush_interval * (minutes_per_day / flush_interval_minutes)`

For example, with `10,000` flows per flush and a 5-minute flush interval:

`10,000 * (1440 / 5) = 2,880,000 flows/day`

### Expected behavior

- **Top talkers are prioritized:** This is best for workflows focused on high-volume traffic (for example, bandwidth drivers and noisy links).
- **Reduced visibility for low-volume flows:** Lower-traffic source/destination pairs may not appear when the cap is reached.
- **Per-Agent behavior:** The limit is enforced on each Agent independently. If multiple Agents see traffic for the same conversations, they are not globally aggregated before truncation.

### Monitoring truncation

When flow limiting is enabled, the Agent emits metrics you can use to understand how much data is being kept versus dropped:

- `ndm.flow_truncation.flows_total`
- `ndm.flow_truncation.flows_kept`
- `ndm.flow_truncation.flows_dropped`
- `ndm.flow_truncation.keep_ratio`
- `ndm.flow_truncation.threshold_value`
- `ndm.flow_truncation.runtime_ms`

Use these metrics to validate your chosen cap and to detect when truncation is occurring frequently (which may indicate you should adjust the cap or the flush interval).

## Troubleshooting

### NetFlow packet drops
NetFlow packet drops can occur when there are a high number of NetFlow packets per second, typically greater than 50,000. The following steps can help identify and mitigate NetFlow packet drops:

#### Identifying packet drops

Use the `netstat -s` command to see if there are any dropped UDP packets:

```bash
    netstat -s
  ```

#### Mitigation steps
1. Increase the Number of NetFlow Listeners

  Increase the number of NetFlow listeners by using a configuration similar to the following:
  Datadog recommends setting the number of workers to match the number of CPU cores in your system:

```yaml
      netflow:
        enabled: true
        listeners:
          - flow_type: netflow9
            port: 2055
            workers: 4 # 4 CPUs
```

2. Increase UDP Queue Length (Linux only)

  Adjusting your system's UDP queue length can help accommodate the higher volume of NetFlow packets. Increase the UDP receive buffer size to 25MB by executing the following commands:

```bash
    sudo sysctl -w net.core.rmem_max=26214400
    sudo sysctl -w net.core.rmem_default=26214400
```

3. Persisting the configuration (Linux only)

  To make these changes permanent, add the following lines to your `/etc/sysctl.conf` file:

```bash
    net.core.rmem_max=26214400
    net.core.rmem_default=26214400
```

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/account/settings/agent/latest
[2]: /network_monitoring/devices/snmp_metrics/
[3]: /agent/configuration/agent-configuration-files/?tab=agentv6v7#agent-main-configuration-file
[4]: /agent/configuration/agent-commands/?tab=agentv6v7#start-stop-and-restart-the-agent
[5]: https://app.datadoghq.com/devices/netflow
[6]: /monitors/types/netflow/
[7]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_linux.yaml.example
[9]: /network_monitoring/devices/troubleshooting#traps-or-flows-not-being-received-at-all
[10]: https://app.datadoghq.com/devices/settings/enrichment/ip
[11]: /network_monitoring/network_path/setup/#dynamic-tests-for-netflow-experimental
[12]: https://docs.paloaltonetworks.com/ngfw/administration/monitoring/netflow-monitoring/netflow-templates
[13]: https://app.datadoghq.com/devices/settings/enrichment/port

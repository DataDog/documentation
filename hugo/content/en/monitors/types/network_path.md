---
title: Network Path Monitor
description: "Monitor network traffic flow to a destination and alert on round trip time, packet loss, and jitter using Network Path data."
further_reading:
- link: "/monitors/notify/"
  tag: "Documentation"
  text: "Configure your monitor notifications"
- link: "/monitors/downtimes/"
  tag: "Documentation"
  text: "Schedule a downtime to mute a monitor"
- link: "/monitors/status/"
  tag: "Documentation"
  text: "Check your monitor status"
- link: "/network_monitoring/network_path/"
  tag: "Documentation"
  text: "Network Path Overview"
---

## Overview

[Network Path][1] provides a visual representation of network traffic flow from its origin to its destination. After you enable Network Path for your organization, you can create a Network Path monitor to alert you when a Network Path metric crosses a set threshold. For example, you can monitor packet loss percentage between a specific source and destination and be alerted when this percentage breaches a configured threshold.

## Monitor creation

To create a Network Path monitor in Datadog, use the main navigation: [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Network Path{{< /ui >}}][2]

### Define search query

1. Construct a search query using the same logic as Network Path timeseries widgets in your dashboards.
2. Select which data type to monitor on: {{< ui >}}Test Runs{{< /ui >}} or {{< ui >}}Hops{{< /ui >}}.
   * {{< ui >}}Test Runs{{< /ui >}} represent end-to-end traceroute results, including path-level metadata (such as source and destination) and summarized hop information. This dataset is sufficient for most monitoring use cases.
   * {{< ui >}}Hops{{< /ui >}} represent detailed, hop-level data, such as latency between consecutive hops and additional hop-specific attributes. This dataset is intended for deeper, hop-by-hop analysis and should be used less frequently.
3. Choose to monitor over event count, facet, or measure.
   * **Monitor over a Network Path event count:** Use the search bar (optional) and do not select a facet or measure. Datadog evaluates the number of Network Path events over a selected time frame for the selected data type, then compares it to the threshold conditions.
   {{< img src="monitors/monitor_types/network_path/event_count_network_path_query.png" alt="Example configuration for monitoring over a Network Path event count" style="width:100%;" >}}

   * **Monitor over a facet:** If you select a facet, the monitor alerts over the `Unique value count` of the facet.
   {{< img src="monitors/monitor_types/network_path/facet_network_path_query.png" alt="Example configuration for monitoring over a facet" style="width:100%;" >}}
   * **Monitor over measure:** If you select a measure, the monitor alerts over the numerical value of the Network Path facet (similar to a metric monitor). Select an aggregation type (`min`, `avg`, `sum`, `median`, `pc75`, `pc90`, `pc95`, `pc98`, `pc99`, or `max`).
   {{< img src="monitors/monitor_types/network_path/measure_network_path_query.png" alt="Example configuration for monitoring over a measure" style="width:100%;" >}}
4. (Optional) Group Network Path events by multiple dimensions:

   All Network Path events matching the query are aggregated into groups based on the values of up to four facets. When grouping by multiple dimensions, Datadog determines the top values for the first dimension, then the top values for the second dimension within those top values of the first dimension, and so on. The per-facet limit depends on the number of dimensions:
   * **1 facet**: 1000 top values
   * **2 facets**: 30 top values per facet (at most 900 groups)
   * **3 facets**: 10 top values per facet (at most 1000 groups)
   * **4 facets**: 5 top values per facet (at most 625 groups)

   When a Network Path monitor uses multiple queries or formulas, you can customize the number of top or bottom values for each dimension.

   The total limit is 1000 combinations, regardless of the number of facets. If increasing a dimension's limit pushes the total above 1000, Datadog adjusts the other dimensions to keep combinations within 1000. By default, each of the first three dimensions uses 10 top values, and the fourth uses 5 top values.

   For example, a Network Path monitor with four groupings on the search query could have:
   * **First facet**: 10 top values
   * **Second facet**: 10 top values
   * **Third facet**: 5 top values
   * **Fourth facet**: 2 top values
5. (Optional) Add multiple queries and apply formulas and functions:
   * **Multiple queries**: Click {{< ui >}}Add Query{{< /ui >}} to analyze multiple different sets of Network Path data in relation to each other.
   * **Formulas and functions**: After adding your desired queries, click the {{< ui >}}Add Function{{< /ui >}} icon to add a mathematical computation.

### Metric Definitions

The following table lists the different Network Path metrics that you can create monitors on.

| Metric | Metric Name | Definition |
| ---| ---| ---|
| E2E Probe RTT Latency (Average) | `e2e_probe.rtt.avg` | End-to-end round-trip time (RTT) measured for the probe, representing the average time elapsed to receive a response from the destination across all probe packets. |
| E2E Probe Packets Sent | `e2e_probe.packets_sent` | Number of packets sent. |
| E2E Probe Packets Received | `e2e_probe.packets_received` | Number of packets for which a response was received. |
| E2E Probe Packet Loss | `e2e_probe.packet_loss_percentage` | Ratio of packets sent that did not receive a response. |
| E2E Probe Jitter | `e2e_probe.jitter` | Variation in round-trip time (RTT) between consecutive packets. |

## Set alert conditions

Configure monitors to trigger if the query value crosses a threshold, and customize advanced alert options for recovery thresholds and evaluation delays. For more information, see [Configure Monitors][3].

## Notifications

For detailed instructions on the {{< ui >}}Configure notifications and automations{{< /ui >}} section, see the [Notifications][4] page.

## Common monitors

You can create monitors on Network Path with the following common monitors. These provide a good starting point to be alerted if your network traffic is experiencing issues or irregular behavior.

### Round-trip time (RTT)

The RTT monitor alerts you if the average round-trip time of a network path from a source to a destination breaches a threshold. Monitoring this can help proactively address performance problems and bottlenecks within your network before they escalate to a more severe state.

{{< img src="monitors/monitor_types/network_path/common_monitors_round_trip_time_rtt.png" alt="Network Path monitor query configured to show the average of E2E Probe RTT in Test Runs, grouped by Source Display Name and Destination Hostname" style="width:80%;" >}}

### Packet loss

The packet loss monitor alerts you if there is an increase in the number of packets that aren't reaching their destination from a source. Monitoring packet loss helps ensure reliable connectivity and detect issues that may impact availability or application performance.

{{< img src="monitors/monitor_types/network_path/common_monitors_packet_loss.png" alt="Network Path monitor query configured to show the average of E2E Probe Packets Loss in Test Runs, grouped by Source Display Name and Destination Hostname" style="width:80%;" >}}

### Jitter
The jitter monitor alerts you if there is a change in RTT variance for your network paths. Use this monitor to ensure network consistency and help track issues such as network congestion, bandwidth limitations, or faulty equipment.

{{< img src="monitors/monitor_types/network_path/common_monitors_jitter.png" alt="Network Path monitor query configured to show the average of E2E Probe Jitter in Test Runs, grouped by Source Display Name and Destination Hostname" style="width:80%;" >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /network_monitoring/network_path/
[2]: https://app.datadoghq.com/monitors/create/network-path
[3]: /monitors/configuration/
[4]: /monitors/notify/

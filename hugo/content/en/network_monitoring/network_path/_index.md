---
title: Network Path
description: Investigate network traffic paths
is_beta: true
further_reading:
- link: "network_monitoring/network_path/glossary"
  tag: "Documentation"
  text: "Network Path terms and concepts"
- link: "/monitors/types/network_path/"
  tag: "Documentation"
  text: Network Path Monitor
- link: "https://www.datadoghq.com/blog/datadog-network-path-monitoring/"
  tag: "Blog"
  text: "Get end-to-end network visibility with Datadog Network Path"
- link: "https://www.datadoghq.com/blog/network-path/"
  tag: "Blog"
  text: "Identify slowdowns across your entire network with Datadog Network Path"
- link: "https://www.datadoghq.com/blog/investigate-network-device-issues-with-dependency-maps/"
  tag: "Blog"
  text: "Investigate network device issues with dependency maps"
- link: "https://www.datadoghq.com/blog/datadog-l1-to-l7-map/"
  tag: "Blog"
  text: "Map service dependencies and pinpoint degradation with Datadog’s L1 to L7 Map"
---

## Overview

Network Path illustrates the route that network traffic follows from its origin to its destination. This provides network administrators with the capability to precisely identify the source of network problems, whether they're internal or from an Internet Service Provider (ISP), or due to other issues such as misrouting. Each row signifies a path from a source to its destination, as depicted in the `source` and `destination` facet panel.

{{< img src="network_performance_monitoring/network_path/network_path_landing_page.png" alt="Network Path explorer showing a list of paths with source, destination, tags, protocol, port, average reachability, and average RTT columns" >}}

## How it works

Datadog performs a `traceroute` at the host level to illustrate the packet's journey and latency at each hop from a source to its destination. Each host runs its own `traceroute`, and the path shown is a visual representation of this list. Network Path automatically sends either TCP or UDP packets to running applications.

The following diagram depicts the typical flow of a network path from a source (Host) to its destination.

{{< img src="network_performance_monitoring/network_path/network_path_diagram.png" alt="Diagram of how Network path works" >}}

## Setup methods

You can configure Network Path tests in two ways:

- **In the UI** (Preview): Create and update scheduled tests and dynamic test filters from the [Network Path][1] UI. Each Agent you target needs a [one-time setup][12] first. Datadog delivers the tests to your Agents through Remote Configuration.
- **In the Agent configuration files**: Use one or more of the following collection methods:
  - **[Scheduled tests][6]**: Monitor specific network paths by defining source-destination pairs in the Agent configuration file. Use scheduled tests to continuously monitor a known set of endpoints, such as critical APIs or partner services.
  - **[Dynamic tests][7]**: Automatically discover and monitor network paths based on actual network traffic observed by [Cloud Network Monitoring][8]. Use dynamic tests for broad visibility without manually listing every destination.
  - **[Dynamic Tests for NetFlow][10]**: Automatically run Network Path tests from the Agent host to destination IPs observed in [NetFlow Monitoring][11]. Use Dynamic Tests for NetFlow to add hop-by-hop route visibility to NetFlow traffic without manually configuring individual destinations.

You can use both methods on the same Agent.

To create Network Path tests in Synthetic Monitoring instead, see [Network Path Testing in Synthetic Monitoring][9].

## Next steps

Use the following views and tools to set up Network Path and investigate network performance and connectivity issues:

- [Setup][4]: Setup and configure Network Path on your environments.
- [List View][2]: A comprehensive overview of all monitored network paths, allowing you to detect connectivity issues, analyze performance metrics, and filter for paths that need attention.
- [Path View][3]: A visual display of the network path between a source and destination, enabling you to identify where issues arise, whether within your own infrastructure or with external providers.
- [Traceroute variants][5]: Learn how to use the `traceroute` and `tracert` commands to diagnose and resolve network issues.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/network/path
[2]: /network_monitoring/network_path/list_view
[3]: /network_monitoring/network_path/path_view
[4]: /network_monitoring/network_path/setup
[5]: /network_monitoring/network_path/guide/traceroute_variants
[6]: /network_monitoring/network_path/setup/#scheduled-tests
[7]: /network_monitoring/network_path/setup/#dynamic-tests
[8]: /network_monitoring/cloud_network_monitoring/
[9]: /synthetics/network_path_tests/
[10]: /network_monitoring/network_path/setup/#dynamic-tests-for-netflow-experimental
[11]: /network_monitoring/netflow/
[12]: /network_monitoring/network_path/setup/#create-tests-in-the-ui

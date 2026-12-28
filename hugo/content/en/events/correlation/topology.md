---
title: Topology Correlation
further_reading:
- link: "events/correlation/triage_and_notify"
  tag: "Documentation"
  text: "Learn about triaging and notifying on work items"
- link: "events/correlation/patterns"
  tag: "Documentation"
  text: "Learn about pattern-based correlation"
---

## Overview

Topology correlators group alerts based on the dependencies between your services or network devices. When a failure in one component triggers alerts in the components that depend on it, the correlator groups those alerts into a single work item.

To group alerts based only on shared tag values, use [pattern-based correlation][1].

## How topology correlation works

When you create a topology correlator, you select a map of your system and specify a tag, such as `service`. For each alert, the correlator uses the value of that tag to find the affected service or device (node) on the map. The correlator then groups alerts from connected nodes, up to the maximum distance you set.

## Prerequisites

Before you create a topology correlator:

- Set up a map that shows the dependencies between the services or devices you want to correlate alerts for. The correlator ignores alerts from services and devices that have no dependencies on the map.
  - For services, [set up Catalog][2].
  - For network devices, [set up the Network Device Topology Map][3].
- Tag your alerts with the name of the affected node as it appears on the map, such as `service:checkout`. The correlator ignores alerts that don't match a node.

## Create a topology correlator

To create a topology correlator:

1. On the [Correlation Settings][4] page, select a project, then click {{< ui >}}New Correlator{{< /ui >}}.
1. Select {{< ui >}}Create a Topological Correlator from your system topology{{< /ui >}}.

1. Under {{< ui >}}Define Correlator{{< /ui >}}, select one or more alert sources, then configure which alerts to evaluate:

   - {{< ui >}}That meet these conditions{{< /ui >}}: (Optional) Enter a query to include or exclude events, such as `env:prod` or `-env:qa`.
   - {{< ui >}}Grouped by these tags{{< /ui >}}: Select one or more tags that connected nodes have in common, such as `env`. The correlator only groups alerts that share the same values for these tags. If you group by the tag that identifies the node, such as `service`, the correlator does not group alerts from different services together.

1. Under {{< ui >}}Define Topology{{< /ui >}}, select a map, then configure how alerts are related:

   - {{< ui >}}Specify the event tag used to identify the affected node{{< /ui >}}: Enter the tag that matches an alert to a node on the map, such as `service` for {{< ui >}}Software Catalog{{< /ui >}} or `device_id` for {{< ui >}}Network Device Topology{{< /ui >}}.
   - {{< ui >}}Group dependencies with a maximum distance of{{< /ui >}}: Enter the maximum number of dependency connections between nodes in the same work item. A higher value groups alerts across more of your system. A lower value keeps work items focused on closely related nodes.

1. (Optional) Under {{< ui >}}Advanced Settings{{< /ui >}}, configure the following:

   - {{< ui >}}Correlator Logic{{< /ui >}}:
     - {{< ui >}}Deduplicate events for correlated alerts for{{< /ui >}}: Set how long the correlator can add alerts and events to the same work item. This window begins with the first alert, and later alerts do not extend it.
     - {{< ui >}}Only use this Correlator for enrichment{{< /ui >}}: Enable this setting to use the correlator only to enrich [pattern-based correlators][1], without creating its own work items.
   - {{< ui >}}Organization{{< /ui >}}: Select the project that receives the work items, name the correlator, and customize the title, description, and tags of the work items it creates.

1. Click {{< ui >}}Save & Activate{{< /ui >}}.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /events/correlation/patterns/
[2]: /internal_developer_portal/catalog/set_up/
[3]: /network_monitoring/devices/topology/
[4]: https://app.datadoghq.com/event/settings/correlation

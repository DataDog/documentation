---
title: Manage OpenTelemetry Collectors
description: "View and visualize OpenTelemetry Collectors across your fleet, and configure the Agent's Collector, with Fleet Automation."
further_reading:
- link: "/agent/fleet_automation/fleet_view/"
  tag: "Documentation"
  text: "Fleet View"
- link: "/agent/fleet_automation/configure_agents/"
  tag: "Documentation"
  text: "Configure Agents"
- link: "/opentelemetry/integrations/datadog_extension/"
  tag: "Documentation"
  text: "Datadog Extension"
- link: "/opentelemetry/integrations/opamp_extension/"
  tag: "Documentation"
  text: "OpAMP Extension"
- link: "/opentelemetry/setup/agent/"
  tag: "Documentation"
  text: "Send OpenTelemetry Data Through the Datadog Agent"
- link: "https://www.datadoghq.com/blog/manage-opentelemetry-collectors-with-datadog-fleet-automation"
  tag: "Blog"
  text: "Manage all your OpenTelemetry collectors with Datadog Fleet Automation"
---

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">
Remote flare collection from the Agent's Collector is not supported on US1-FED or US2-FED.
</div>
{{< /site-region >}}

[Fleet Automation][1] lists your OpenTelemetry (OTel) Collectors alongside your Datadog Agents. It works with three kinds of Collectors:

- **The Agent's Collector**: The OTel Collector that runs alongside the Datadog Agent.
- **The DDOT Collector**: Datadog's version of the OpenTelemetry Collector. It doesn't require the Datadog Agent, but Datadog recommends running the Agent alongside it.
- **Upstream Collectors**: Collectors from the OpenTelemetry project, such as the contrib distribution or a custom build.

For every kind of Collector, you can view its version, distribution, and configuration, and see how telemetry data flows through its pipelines. For the Agent's Collector, you can [configure](#configure-the-agents-collector), [send flares](#send-a-remote-flare-from-the-agents-collector), and [upgrade](#upgrade-the-agents-collector) it from Fleet Automation. These capabilities use [Remote Configuration][2], so they aren't available for the DDOT Collector or upstream Collectors.

## Prerequisites

- **Agent's Collector**: No setup is needed. The configuration view is enabled by default.
- **DDOT Collector**: The Datadog Extension is enabled automatically. Don't configure it manually.
- **Upstream OpenTelemetry Collector**: Add the [Datadog Extension][4] (recommended) or the [OpAMP extension][15] to your Collector configuration.

## Examine an OpenTelemetry Collector

In [Fleet View][1], filter for OTel Collectors and select a Collector to open its detail panel. For each Collector, you can see:

- The Collector version
- The distribution of the Collector
- The configuration YAML of the Collector
- Pipeline and topology views of the Collector
- [Audit Trail events][6], such as configuration changes, upgrades, and flares (Agent's Collector only)

## Monitor OTel Collector health

{{< callout url="https://www.datadoghq.com/product-preview/otel-collector-health-in-fleet-automation/" header="Join the Preview!" >}}
OTel Collector health is in Preview. If you're interested in this feature, complete the form to request access.
{{< /callout >}}

To show health signals for a Collector, enable the Collector's [internal telemetry][16]. If you use the OpAMP extension, see [Send the Collector's internal telemetry][17].

With OTel Collector health signals, you can:

- Detect silent telemetry drops and anomalies that affect your OTel pipelines and services.
- Diagnose and fix issues with running configurations and pipeline topologies, with guided troubleshooting context.
- Identify and mitigate emerging pipeline risks across your fleet at a glance.

{{< img src="/agent/fleet_automation/fa-otel-collector-health.png" alt="Fleet View with the Agent & Collector Health Issues panel open, showing Agents and OTel Collectors with broken or warning health." style="width:100%;" >}}

To view health signals in Fleet View, see [Monitor Agent and OTel Collector health][7].

## Visualize OTel pipelines

The {{< ui >}}Configuration{{< /ui >}} tab for an OTel Collector includes {{< ui >}}Pipeline{{< /ui >}} and {{< ui >}}Topology{{< /ui >}} views. These views show how telemetry data flows through your OTel pipelines.

To access these views:

1. Navigate to [**Fleet Automation**][1].
1. Filter for OTel Collectors.
1. Select a Collector to open the detail panel.
1. Click the {{< ui >}}Configuration{{< /ui >}} tab.
1. Select {{< ui >}}Pipeline{{< /ui >}} or {{< ui >}}Topology{{< /ui >}} from the {{< ui >}}View as{{< /ui >}} options.

### Pipeline view

The {{< ui >}}Pipeline{{< /ui >}} view displays the telemetry pipeline for a single OTel Collector. Use the pipeline view to:

- Validate telemetry routing between configured receivers, processors, and exporters.
- Identify data flow issues, such as data drops and bottlenecks, by enabling the {{< ui >}}Show traffic{{< /ui >}} toggle. The toggle requires the Collector's [internal telemetry][16].
- Investigate pipeline alerts by examining active monitor alerts surfaced on component nodes.

{{< img src="/agent/fleet_automation/fleet-automation-pipeline-view.png" alt="Pipeline view showing telemetry routing between OTel Collector components." style="width:100%;" >}}

### Topology view

<div class="alert alert-info">To show gateway Collectors in the Topology view, configure the Datadog Extension on each Collector in the pipeline. See <a href="/opentelemetry/integrations/datadog_extension/#5-optional-configure-gateway-topology">Configure gateway topology</a>.</div>

The {{< ui >}}Topology{{< /ui >}} view displays the forwarding chain across OTel Collectors deployed as DaemonSets and gateways. Use the topology view to:

- Validate telemetry routing across Collectors in a DaemonSet-to-gateway architecture.
- Spot data drops and bottlenecks by enabling the {{< ui >}}Show traffic{{< /ui >}} toggle to overlay data flow rates on each edge.
- Investigate pipeline issues by examining active monitor alerts surfaced on Collector nodes.

{{< img src="/agent/fleet_automation/fleet-automation-gateway-topology.png" alt="Topology view showing DaemonSet Collectors forwarding through gateway Collectors to Datadog." style="width:100%;" >}}

## Configure the Agent's Collector

{{< callout url="https://www.datadoghq.com/product-preview/remote-configuration-for-datadogs-distribution-of-opentelemetry-collector-ddot/" header="Join the Preview!" >}}
Configuring the Agent's Collector with Fleet Automation is in Preview. If you're interested in this feature, complete the form to request access.
{{< /callout >}}

Use Fleet Automation to update the OTel configuration of the Agent's Collector on many hosts at once. You can update specific fields or replace the whole YAML configuration.

### Prerequisites for configuring the Agent's Collector

- [Remote Configuration][2] enabled for your organization and the Agent's API key
- Agent version 7.83.1 or later, with the [Agent's Collector][9] enabled
- Linux VMs installed with the install script or Ansible Datadog Role, or Windows VMs

### Configure the Agent's Collector on multiple hosts

1. In Fleet Automation, open the [Configuration][10] tab.
1. On the {{< ui >}}Configure OTel with YAML{{< /ui >}} card, click {{< ui >}}Configure{{< /ui >}}.

   {{< img src="/agent/fleet_automation/fa-configure-otel-yaml.png" alt="Fleet Automation Configuration tab with the Configure OTel with YAML card highlighted among the Agent configuration options." style="width:100%;" >}}

1. Scope the configuration to the target Collectors. Filter by host information or tags to target a specific group.
1. Update the target fields, or replace the entire YAML configuration.

1. Review the deployment plan to confirm the scoped Collectors and deployment settings, such as rollout concurrency.
1. Click {{< ui >}}Deploy Configuration{{< /ui >}} to start the deployment. Track its progress on the [Deployments page][11].

To edit the Collector configuration of a single Agent, see [Edit the configuration of a single Agent or its Collector][12].

### Remote Configuration limits

Fleet Automation can configure every [included component][18] of the Agent's Collector, but it doesn't accept some fields and values remotely. Fleet Automation checks each configuration before it deploys it. A configuration that sets a blocked field, or a value outside the allowed limits, fails the check.

To set a blocked field or value, edit `otel-config.yaml` on the host instead. For the file location, see [Configure the OpenTelemetry Collector][19] for Linux or [Windows][20].

Before you move a Collector configuration to Fleet Automation, check it against the following limits.

#### What you can't configure remotely

| If your configuration needs to | Fleet Automation blocks |
|---|---|
| Change where the Collector sends or receives data | `endpoint`, any field that ends in `_endpoint`, and `site`. This includes OTLP receiver and exporter endpoints. Address and Kubernetes `context` fields on some components are also blocked. |
| Choose which files the Collector reads or writes | Any field that ends in `_path`, `output_paths`, and the `filelog` receiver's `include` and `exclude` |
| Scrape Prometheus targets | The `prometheus` receiver's `config` |
| Open a network listener on the host | The `filelog` receiver's `tcp_input`, `udp_input`, and `syslog_input` operators, and the `prometheus` receiver's `api_server` |
| Turn off TLS or certificate checks | `insecure`, `insecure_skip_verify`, `use_insecure`, `no_verify_ssl`, and `kubelet_tls_verify` |
| Read credentials, environment variables, or request metadata | `include_metadata`, `from_context`, and `EXPR()` expressions in the `filelog` receiver. The `k8sobjects` receiver can't watch `secrets` or `configmaps`. |
| Run commands on the host | `secret_backend_command` and `secret_backend_arguments` |
| Drop telemetry without reporting it | The `filelog` receiver's `filter` and `router` operators, and `mute_process_all_errors` on the `hostmetrics` receiver |

Fleet Automation also blocks `deployment_type` and `installation_method`, which the installer sets.

#### Value limits

These limits apply to most fields:

- Text values can be up to 512 characters.
- Lists can have up to 100 items.
- Numbers must be from 0 to 1,000,000.
- File paths must be relative and can't contain `..`.

These shared settings have stricter rules on every component that uses them:

| Setting | Restriction |
|---|---|
| `tls.min_version`, `tls.max_version` | Accepts TLS 1.2 or TLS 1.3. |
| `proxy_url` | Must start with `https://`. |
| `cors.allowed_origins`, `cors.allowed_headers`, `cors.exposed_headers` | Can't contain `*`. |
| `max_recv_msg_size_mib` (gRPC) | Maximum: 512. |
| `regexp.cachemaxnumentries` (filters) | Maximum: 10,000. |
| `api.fail_on_invalid_key` | Not configurable remotely. |

Some components have lower limits for Kubernetes API rates, cache sizes, and collection intervals. See the component reference.

#### Component reference

The following table lists each component setting that Fleet Automation restricts beyond the component's own rules. Filter by component, or search for a field name.

{{< multifilter-search resource="otel_collector_rc_restrictions" >}}

## Send a remote flare from the Agent's Collector

You can send a flare from the Agent's Collector after you enable Remote Configuration on the Agent. For instructions, see [Send a remote flare][13].

## Upgrade the Agent's Collector

The Agent's Collector is bundled with the Agent, so upgrading the Agent also upgrades its Collector. To upgrade Agents remotely, see [Upgrade Agents][14].

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet
[2]: /agent/guide/setup_remote_config
[4]: /opentelemetry/integrations/datadog_extension/#setup
[6]: /agent/fleet_automation/fleet_view/#view-audit-trail-events
[7]: /agent/fleet_automation/fleet_view/#monitor-agent-and-otel-collector-health
[9]: /opentelemetry/setup/agent/collector/
[10]: https://app.datadoghq.com/fleet/agent-management
[11]: https://app.datadoghq.com/fleet/deployments
[12]: /agent/fleet_automation/configure_agents/#edit-the-configuration-of-a-single-agent-or-its-collector
[13]: /agent/fleet_automation/fleet_view/#send-a-remote-flare
[14]: /agent/fleet_automation/upgrade_agents/
[15]: /opentelemetry/integrations/opamp_extension/
[16]: /opentelemetry/integrations/datadog_extension/#4-enable-the-collectors-internal-telemetry
[17]: /opentelemetry/integrations/opamp_extension/#3-send-the-collectors-internal-telemetry
[18]: /opentelemetry/setup/ddot_collector/#included-components
[19]: /opentelemetry/setup/agent/collector/linux/#configure-the-opentelemetry-collector
[20]: /opentelemetry/setup/agent/collector/windows/#configure-the-opentelemetry-collector

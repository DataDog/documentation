---
title: Configure Agents
description: "Roll out and manage the configuration of Datadog Agents and their Collectors at scale with Fleet Automation."
further_reading:
- link: "/agent/fleet_automation/"
  tag: "Documentation"
  text: "Fleet Automation"
- link: "/agent/fleet_automation/otel_collectors/"
  tag: "Documentation"
  text: "Manage OpenTelemetry Collectors"
- link: "/agent/fleet_automation/modify_tags/"
  tag: "Documentation"
  text: "Modify Tags"
- link: "/api/latest/fleet-automation/"
  tag: "Documentation"
  text: "Fleet Automation API"
---

Use [Fleet Automation][3] to roll out and manage the configuration of Datadog Agents and their Collectors at scale. Apply configuration changes through guided workflows in the UI or with custom YAML files. You can also apply configuration updates [through the Fleet Automation API](#configure-agents-with-the-api). For the Agent settings you can manage with Fleet Automation, see [Supported datadog.yaml Configuration Fields][11].

## Prerequisites

{{< site-region region="gov,gov2" >}}
<div class="alert alert-info">
On US1-FED and US2-FED, Remote Configuration is not enabled by default. Enable it for your organization, for the API key your Agents use, and on each target Agent (<code>remote_configuration.enabled: true</code>). See <a href="/agent/guide/setup_remote_config/#enable-remote-agent-management">Remote Configuration for Fleet Automation</a>.
</div>
{{< /site-region >}}

- [Remote Configuration][9] enabled for your organization and for the API key your Agents use. Both are enabled by default on most sites.
- Agent version 7.73 or later. Configuring the Agent's Collector requires Agent version 7.83.1 or later. Configuring integrations that use secrets requires Agent version 7.76 or later. To upgrade your Agents and their Collectors, see [Upgrade Agents][10].
- Linux VMs installed with the install script or Ansible Datadog Role, or Windows VMs.

## Configure multiple Agents and their Collectors

To configure the Agent's Collector with YAML, see [Configure the Agent's Collector][13].

1. In Fleet Automation, open the [Configuration][1] tab and click {{< ui >}}Configure Agents{{< /ui >}}.
1. Scope the configuration to the target Agents. Filter by host information or tags to target a specific group.

   {{< img src="/agent/fleet_automation/fa_scope_config.png" alt="The Scope this configuration step in Fleet Automation's Configure Agents workflow, showing filters for environment, operating system, and hostname, a list of 33 Agents included in scope, and a Configuration Summary panel on the right." style="width:100%;" >}}

1. Select the products (for example, Logs, APM, or NDM) that the target Agents should run.

   {{< img src="/agent/fleet_automation/fa_create_agent_configuration3.png" alt="The Select products to configure step in Fleet Automation's Configure Agents workflow, showing product tiles grouped under Core Observability (Infrastructure Monitoring, Log Management, APM) and Additional Observability (Live Process Monitoring, Cloud Network Monitoring, Network Device Monitoring)." style="width:100%;" >}}

1. Review the deployment plan to confirm scoped Agents and deployment settings, such as rollout concurrency.
1. Click {{< ui >}}Deploy Configuration{{< /ui >}} to start the deployment and track its progress from the [Deployments page][2].

## Edit the configuration of a single Agent or its Collector

**Note**: Editing the Agent's Collector configuration is in Preview and requires Agent 7.83.1 or later. To request access, see [Configure the Agent's Collector][13].

1. Navigate to [Fleet View][3]. 

1. (Optional) Filter by host information or tags to narrow the list.

1. Select a host to open its side panel, then click the {{< ui >}}Configuration{{< /ui >}} tab. 

1. Click {{< ui >}}Edit{{< /ui >}} to modify the configuration. 

1. Click {{< ui >}}Deploy Changes{{< /ui >}} to apply your updates.

**Note**: Some configuration fields (for example, `api_key`, `site`, and `notable_events`) cannot be modified.

The example below shows the `logs_enabled` field changed from `false` to `true`, which enables log collection on the Agent after deployment.

{{< img src="/agent/fleet_automation/agent_remote_management_single_agent_config2.png" alt="Edit and deploy Agent configuration changes." style="width:90%;" >}}

## Configure Agents with the API

Fleet Automation provides an API to apply configuration updates programmatically. Deploy changes to any group of hosts with filter queries, supplying either full configuration files or targeted patches. Push configuration on demand or integrate it into your existing automation workflows. For full details, see the [Fleet Automation API][4].

**Note**: The API does not support all Agent configuration fields. Settings related to Agent connection or secrets (`site`, `api_key`, and other authentication parameters) cannot be managed through the API. For the fields you can manage, see [Supported datadog.yaml Configuration Fields][11].

## Configuration precedence

Configuration changes deployed through Fleet Automation follow different rules depending on the target:

- **Agent configuration (`datadog.yaml`):** Fleet Automation applies changes using merge patch: only the specified fields are updated, and unmentioned fields are left unchanged. If a conflict occurs at the field level, the Fleet Automation value takes precedence over any local value.
- **Integration and custom log configurations:** Fleet Automation supports two modes:
    - Deploy a new configuration file.
    - Update an existing file using merge patch to modify only specific fields. If you deploy a change targeting an existing filename without using merge patch, the file is fully overwritten.

  In both cases, the most recent change becomes the Agent's active configuration, regardless of the source (Fleet Automation, configuration management tools, or direct host edits).

Use [Fleet Automation Audit Trail][5] to track recent configuration changes to your Agents and set up alerts on those changes.

## Mirrors and proxies

You can use remote Agent management along with a proxy or mirrored repositories.

For instructions on configuring your Agent to use a proxy, see [Agent Proxy Configuration][6]. After you've configured the proxy, restart the Agent to apply the settings.

For instructions on using mirrored or air-gapped repositories, see:
- [Synchronize Datadog's images with a private container registry][7]
- [Installing the Agent on a server with limited internet connectivity][8]

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet/agent-management
[2]: https://app.datadoghq.com/fleet/deployments
[3]: https://app.datadoghq.com/fleet
[4]: /api/latest/fleet-automation/
[5]: /agent/fleet_automation/fleet_view/#view-audit-trail-events
[6]: /agent/configuration/proxy/
[7]: /containers/guide/sync_container_images/
[8]: /agent/guide/installing-the-agent-on-a-server-with-limited-internet-connectivity/
[9]: /agent/guide/setup_remote_config
[10]: /agent/fleet_automation/upgrade_agents/
[11]: /agent/fleet_automation/supported_datadog_yaml_fields/
[13]: /agent/fleet_automation/otel_collectors/#configure-the-agents-collector

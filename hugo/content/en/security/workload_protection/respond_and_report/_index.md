---
title: Respond to Threats
description: Terminate processes and containers or block network traffic with automated and manual Workload Protection response actions.
disable_toc: false
aliases:
  - /security/workload_protection/respond_and_report/active_protection
  - /security/workload_protection/respond_and_report/automated_response
  - /security/workload_protection/respond_and_report/response
  - /security/workload_protection/respond_and_report/remediation
  - /security/workload_protection/guide/active-protection
  - /security/cloud_security_management/guide/active-protection
further_reading:
- link: "/security/workload_protection/detect_and_monitor/detection_and_finding_rules/detection_rules"
  tag: "Documentation"
  text: "Workload Protection detection rules"
- link: "/security/workload_protection/setup"
  tag: "Documentation"
  text: "Setting up Workload Protection"
- link: "/security/workload_protection/setup/advanced_configuration"
  tag: "Documentation"
  text: "Workload Protection Agent configuration"
- link: "https://learn.datadoghq.com/courses/workload-protection-detect-compromises"
  tag: "Learning Center"
  text: "Detect Host and Container Compromises with Workload Protection"
- link: "https://www.datadoghq.com/blog/stop-runtime-threats-with-workload-protection-response-actions/"
  tag: "Blog"
  text: "Stop runtime threats with Workload Protection response actions"
---

Workload Protection acts on threats by terminating processes and containers or blocking network traffic. The Datadog Agent runs these actions automatically when an Agent rule matches, or when you trigger them manually from a signal. Both methods depend on Agent enforcement.

## Response requirements

Response actions run in the Agent, so both automated and manual response depend on Agent settings and on the right RBAC permissions.

{{< site-region region="gov,gov2" >}}
<div class="alert alert-info"><strong>{{< region-param key="dd_site_name" >}} Remote Configuration requirements:</strong> Remote Configuration is not enabled by default on US1-FED and US2-FED. Enable it in <a href="https://app.datadoghq.com/organization-settings/remote-config">Organization Settings &gt; Remote Configuration</a>. Agents reporting to US1-FED or US2-FED, or running in FIPS mode, must explicitly set <code>remote_configuration.enabled: true</code> in <code>datadog.yaml</code> (or set <code>DD_REMOTE_CONFIGURATION_ENABLED=true</code>). Standard requirements also apply: Datadog Agent 7.78.1 or later (for manual response), <code>runtime_security_config.enforcement.enabled</code> (enabled by default), and the <code>security_monitoring_cws_agent_rules_actions</code> permission.</div>
{{< /site-region >}}

### Configure Agent enforcement

Response actions use the `runtime_security_config.enforcement` settings in `/etc/datadog-agent/system-probe.yaml`. Enforcement is enabled by default, and the default settings are sufficient for most configurations. For the full parameter reference, see [Workload Protection Agent configuration][4].

These settings let you exclude binaries from response actions or control which rule sources can trigger them. By default, no binaries are excluded, and the `file` and `remote-config` rule sources are allowed.

### Response permissions

Both automated and manual response require specific [RBAC permissions][5]:

- The `security_monitoring_cws_agent_rules_actions` permission lets users configure automated response and manually respond to threats.
  - A user with the Datadog Admin role must create a role that includes this permission, then assign that role only to users who manage automated response or need to run manual response actions.
- The **Datadog Standard** role lets users create and update custom rules by default, as long as the changes do not modify **protection** settings on the rule. Users with the Standard role cannot enable a disabled rule that includes an automated response action and cannot use manual response actions.

## Automated response

Automated response enables you to proactively block threats identified by Datadog Agent detection rules by terminating or isolating from the network matching processes or containers.

Automated response splits the decision between two teams:

- Security decides which threats warrant an automated action.
- DevOps decides which applications and resources are resilient enough to withstand targeted protection.

The result is threat detection followed by immediate, targeted mitigation of high-confidence threats.

### Automated response availability

If automated response is active for an Agent rule, you can verify it in the rule:

1. In [Agent Configuration][2], open the rule.
2. Confirm that {{< ui >}}Automated response{{< /ui >}} appears in the list of active actions.

To check whether automated response applies to a rule that generated a signal:

1. In [Signals][1], open the signal.
2. View {{< ui >}}Next Steps{{< /ui >}}. If automated response is available for the matching rule, {{< ui >}}Proactively block threats{{< /ui >}} displays {{< ui >}}Automated response enabled{{< /ui >}}.

### Configure automated response on Agent rules

By default, all out-of-the-box (OOTB) Agent rules are active without automated response. You must configure the automated response action manually in order to kill or isolate processes.

#### Protection states

An Agent rule can be in one of the following states:

- **Inactive:** The Agent does not monitor for the rule events and does not send detections to the Datadog backend.
- **Active:** This is the default setting for enabled rules. The Agent monitors for the enabled rule and displays detections in [Signals][1].
- **Active with automated response:** The Agent monitors for the enabled rule, terminates or isolate from the network matching processes, and displays detections in [Signals][1].

<div class="alert alert-info">Automated response is applied to all threats detected after automated response is enabled. Automated response is not retroactive.</div>

To enable automated response on an Agent rule:

1. In [Agent Configuration][2], open a rule. If there is no {{< ui >}}Automated response{{< /ui >}} action in the {{< ui >}}Agent's actions{{< /ui >}} section, then automated response is not available for that rule.
2. Click {{< ui >}}Edit{{< /ui >}}.
3. Under {{< ui >}}Add actions for the agent to follow{{< /ui >}}, select one of the {{< ui >}}Automated response{{< /ui >}}.

   {{< img src="security/workload_protection/respond_and_report/automated_response_activation.png" alt="An Agent rule Protection section displaying the automated response action" style="width:100%;" >}}
4. Under {{< ui >}}Link the rule to policies{{< /ui >}}, verify that the rule is {{< ui >}}Active{{< /ui >}} in at least one policy.
5. Click {{< ui >}}Update Agent Rule{{< /ui >}}.

### Review blocked attack attempts

After automated response is enabled for an Agent rule, blocked threats appear in [Signals][1].

Any automated response is listed in the Response table, along with manually submitted responses.

## Manual response {#response}

Manual response lets you protect your infrastructure from the signal side panel after Workload Protection generates a [signal][6]. Use manual response if you do not want an Agent rule to terminate processes automatically.

{{< img src="security/workload_protection/respond_and_report/response_actions.png" alt="Response section showing isolate container and kill container actions with ISOLATED and KILLED statuses" style="width:100%;" >}}

### Additional requirements for manual response

Confirm that each environment with hosts or containers running the Workload Protection-enabled Agent meets these requirements:

- Datadog **Agent 7.78.1** or later on the hosts that should execute response actions.
- [**Remote Configuration**][3] is enabled so response policies can be delivered to the Agent.
- Enforcement is enabled by default in `system-probe` as described in [Configure Agent enforcement](#configure-agent-enforcement).

### Available actions

The Agent supports the following **enforcement** action types:

#### Kill

Terminate a malicious process or all processes in a compromised **container** (cgroup), depending on scope.

#### Network filter (network isolation)

Block network traffic using an eBPF-based filter (for example, drop egress to specific ports). Any isolation can be reverted.

Network isolation uses eBPF **Traffic Control** classifiers and raw packet programs. The Agent enables the required network probes by default in `event_monitoring_config.network` in `system-probe.yaml`.

### Action statuses

When a response action runs, the Agent records it in the Response table, along with automated responses. Each action has a status. The table below summarizes the main outcomes for each action type.

| Status | Description | Kill | Network isolation |
| --- | --- | --- | --- |
| `performed` | The action completed successfully. | {{< X >}} | {{< X >}} |
| `partially_performed` | Part of the kill succeeded (for example, some processes terminated) but not all targets could be killed. | {{< X >}} | |
| `removed` | An isolation rule was **removed** from the current ruleset while it was present before—used when **reverting** network isolation. | | {{< X >}} |
| `error` | An error occurred during the response. The action failed and the process or container is still running or not isolated. | {{< X >}} | {{< X >}} |
| `not_triggered` | The Agent did not find the targeted resource. The container or process may have exited before the response action ran. | {{< X >}} | {{< X >}} |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security
[2]: https://app.datadoghq.com/security/workload-protection/agent-rules
[3]: /agent/remote_config/?tab=configurationyamlfile
[4]: /security/workload_protection/setup/advanced_configuration
[5]: /account_management/rbac/permissions
[6]: /security/workload_protection/investigate_and_triage/security_signals

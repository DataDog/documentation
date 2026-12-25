---
title: Investigate Security Signals
description: Use the signal side panel to reconstruct the attack story, assess impact, and read the raw signal data.
disable_toc: false
---

When you select a Workload Protection signal in the [Signals Explorer][1], the side panel provides investigation tools to reconstruct the attack story, understand impact, and access the raw signal data.

## What happened

The {{< ui >}}What Happened{{< /ui >}} section gives you a summary of the current signal:

- {{< ui >}}Attack chain{{< /ui >}}: A human-readable description of the detected activity and how it fits into the broader threat story.
- {{< ui >}}Where{{< /ui >}}: The infrastructure context where the signal occurred, including cloud provider, account, region, host, Kubernetes cluster, namespace, pod, container, and image.
- {{< ui >}}Detection rule{{< /ui >}}: The backend detection rule that generated the signal, including its name, severity, and rule expression.
- {{< ui >}}Agent rule{{< /ui >}}: The Agent rule that matched the underlying runtime activity, including the rule name, event name, and deployment policies.

### AI signal summary

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI signal summary is not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

When AI features are available for your organization, the {{< ui >}}What Happened{{< /ui >}} section can display an AI-generated summary of the signal.

## Investigation graph

The {{< ui >}}Investigation{{< /ui >}} tab displays an interactive graph that maps processes, resources, and runtime events involved in the signal. The investigation graph helps you see how an attack unfolded step by step.

{{< img src="security/workload_protection/investigate_and_triage/security_signals/signal_investigation_graph.png" alt="Investigation graph showing an attack chain from attacker to compromised container, with correlated processes and suspicious actions" width="100%">}}

From the graph, you can pivot to other telemetry sources, such as Code Security or Infrastructure Monitoring, to validate code vulnerabilities or get more information about the specific resource.

### Correlated events

Use {{< ui >}}Correlated events{{< /ui >}} on the investigation graph to expand the view beyond the initial signal. It uses [variables][2] to group runtime activity that belongs to the same process lineage or exploitation chain.

Each event detected by Workload Protection is tagged with a correlation key that associates it with other events in the same execution chain. This grouping helps you focus on the broader compromise attempt instead of responding to isolated alerts.

Workload Protection supports built-in Execution Context layers for common runtime scenarios, including:

- **Generic cgroup context**: Fallback context for unrelated events.
- **Generic auid context**: Groups events by user session.
- **Service context**: Isolates runtime activity within service boundaries.
- **Interactive shell context**: Correlates commands from the same shell session.
- **Kubernetes user session context**: Tracks Kubernetes user actions with fine-grained correlation.
- **Malware IOC**: Groups events that match the same malware indicator from [threat intelligence][5], such as a file hash or domain.

### Blast radius

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Blast radius on the investigation graph is not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Use {{< ui >}}Blast radius{{< /ui >}} on the investigation graph to assess the potential impact of the detected threat. The blast radius view highlights the resources, services, and dependencies that could be affected if the compromise spreads beyond the initial detection point.

This helps you prioritize response efforts and understand which adjacent workloads, hosts, or containers require additional monitoring or hardening.

### Events timeline

The {{< ui >}}Events timeline{{< /ui >}} presents a chronological narrative of every event within a correlated threat story. It combines correlated events, triage statuses, responses, and recommended actions into a single view. Use it to retrace an attacker's movements from the initial exploit to subsequent actions without switching between views.

Each event in the timeline includes contextual details and links to correlated metrics, logs, and traces.

## Context

The {{< ui >}}Context{{< /ui >}} tab summarizes the key attributes of the host where the signal was triggered and links to related metrics, processes, and other information to help you assess the affected resource.

## Signal JSON

The {{< ui >}}Signal JSON{{< /ui >}} tab displays the raw content of the signal. Signal JSON is the underlying data structure that powers the Signals Explorer, dashboards, and programmatic queries.

Use Signal JSON when you need to:

- Write complex queries to group, count, or correlate signals in the [Signals Explorer][1] or [dashboards][3].
- Build automations or integrations that consume signal data through the [Datadog API][4].
- Share the full signal payload with colleagues or external tools during an investigation.

<div class="alert alert-info">Signal JSON is most useful for advanced users who want to query signals programmatically. For most investigations, the investigation graph, timeline, and context tabs provide the information you need.</div>

## Severity escalation from correlated signals

Datadog automatically correlates Workload Protection signals with signals from other Datadog Security products, such as App and API Protection and Cloud SIEM. No setup is required. This differs from [correlated events](#correlated-events), which group runtime events from the same execution chain within a single signal. Signals can be correlated by:

- **Causation**: Activity in one signal directly causes activity in another. For example, an HTTP request detected by App and API Protection spawns a new process on the workload.
- **Identity**: The signals involve the same identity. For example, a workload accesses a cloud identity that is later used in activity detected by Cloud SIEM.
- **Shared runtime execution context**: The signals come from the same runtime [execution context](#correlated-events), such as the same `kubectl` session.

When a correlated signal is evidence of the same attack, Datadog escalates the severity of the Workload Protection signal. Correlated signals that aren't evidence of the same attack stay visible for investigation but don't change the Workload Protection signal's severity.

To check whether a signal's severity was adjusted, look for an arrow next to its severity in the [Signals Explorer][1]. Hover over the arrow to see the reason for the adjustment, such as a correlated signal or a [Dynamic Severity][6] rule. In the signal side panel, the severity escalation appears as a separate entry in the [events timeline](#events-timeline).

To adjust signal severity based on the criticality of the affected asset, see [Dynamic Severity][6].

## Bits Security Analyst

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Bits Security Analyst on Workload Protection signals is not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[Bits Security Analyst][7] autonomously investigates Workload Protection security signals, gathers context, and recommends next steps for triage and remediation. To enable Bits Security Analyst and configure which rules and severities it investigates, see [Set up Bits Security Analyst][8].

[1]: https://app.datadoghq.com/security/workload-protection/signals
[2]: /security/workload_protection/detect_and_monitor/agent_rules/variables_and_actions
[3]: /dashboards/
[4]: /api/latest/security-monitoring/
[5]: /security/workload_protection/detect_and_monitor/threat_intelligence
[6]: /security/cloud_siem/detect_and_monitor/dynamic_severity/
[7]: /bits_ai/bits_security_analyst/
[8]: /bits_ai/bits_security_analyst/configure/

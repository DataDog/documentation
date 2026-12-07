---
title: Bits Security Analyst
aliases:
- /bits_ai/bits_ai_security_analyst
description: Learn how Bits Security Analyst autonomously investigates Cloud SIEM signals and helps you respond to them.
further_reading:
- link: "https://www.datadoghq.com/blog/bits-ai-security-analyst/"
  tag: "Blog"
  text: "Automate Cloud SIEM investigations with Bits AI Security Analyst"
- link: "https://www.datadoghq.com/blog/cloud-siem-whats-new-rsa-2026"
  tag: "Blog"
  text: "What's new in Cloud SIEM: AI-powered investigations, enhanced threat intelligence, and scalable security operations"
- link: "https://www.datadoghq.com/blog/cloud-security-investigation-ai/"
  tag: "Blog"
  text: "How to investigate cloud credential compromise with Bits Security Analyst"
- link: "https://www.datadoghq.com/blog/datadog-google-cloud-ai-stack/"
  tag: "Blog"
  text: "Evaluate, optimize, and secure your Google Cloud AI stack with Datadog"
---

{{< site-region region="gov" >}}
<div class="alert alert-danger">This product is not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Overview

Bits Security Analyst is an autonomous AI agent that investigates Cloud SIEM signals end to end. It queries security signals and logs, and uses data-based reasoning to recommend a verdict on each signal. When it reaches a conclusion, it suggests how to respond, from tuning a noisy rule to running a mitigation action. By reducing manual effort and analyst fatigue, Bits Security Analyst makes security operations smoother and more efficient.

{{< img src="bits_ai/bits_security_analyst_signals_explorer_01.png" alt="The Cloud SIEM signals explorer, on the Bits Security Analyst tab" style="width:100%;" >}}

### Key capabilities

- **Autonomous investigations**: When a detection rule is enabled for Bits Security Analyst, Bits investigates every eligible signal it generates and marks the signal as Benign, Suspicious, or Malicious, with the evidence behind the verdict.
- **Organization context**: Knowledge sources teach Bits about your environment, your policies, and how your team handles specific situations.
- **User outreach**: Bits can message the user involved in a signal to confirm whether they performed the activity, and use the answer as evidence.
- **Response**: Bits suggests next steps for each investigation, including rule tuning and mitigation actions you can run from the investigation.
- **Programmatic access**: Retrieve investigations through the API, or from AI agents connected to the Datadog MCP Server.

## Get started

1. Check the [prerequisites](#prerequisites).
2. [Set up Bits Security Analyst][1] and choose which rules it investigates.
3. Add [credentials][2] for log sources that need them, such as CrowdStrike or SentinelOne.
4. Add [knowledge sources][3] so investigations reflect your organization.

### Prerequisites

- Your organization must use a non-legacy version of Cloud SIEM. If you need assistance, contact [Datadog support][4].
- To set up Bits Security Analyst, you need the **Bits Security Analyst Config Write** [permission][5].

## Features

{{< whatsnext desc="Learn how to use Bits Security Analyst:" >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/configure" >}}<u>Set up Bits Security Analyst</u>: Enable Bits, choose rules, connect third-party sources, and configure user outreach.{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/investigate_signals" >}}<u>Investigate with Bits Security Analyst</u>: Review investigations, verdicts, evidence, user outreach, and notifications.{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/knowledge_sources" >}}<u>Knowledge Sources</u>: Give Bits organization context, situational context, and skills.{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/respond" >}}<u>Respond with Bits Security Analyst</u>: Tune noisy rules, run mitigation actions, and use custom mitigation workflows.{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/mcp_api" >}}<u>MCP and API</u>: Access investigations programmatically.{{< /nextlink >}}
{{< /whatsnext >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /bits_ai/bits_security_analyst/configure#enable-bits-security-analyst
[2]: /bits_ai/bits_security_analyst/configure#connect-third-party-sources
[3]: /bits_ai/bits_security_analyst/knowledge_sources
[4]: /help
[5]: /account_management/rbac/permissions#cloud-security-platform

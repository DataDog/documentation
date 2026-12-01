---
title: Bits Investigation
description: "Learn how Bits Investigation autonomously investigates alerts to improve on-call operations."
aliases:
- /bits_ai/bits_ai_sre/
further_reading:
  - link: "/account_management/billing/ai_credits/"
    tag: "Documentation"
    text: "AI Credits"
  - link: "https://www.datadoghq.com/blog/bits-ai-sre/"
    tag: "Blog"
    text: "Introducing Bits Investigation, your AI on-call teammate"
  - link: "https://www.datadoghq.com/blog/bits-ai-sre-deeper-reasoning"
    tag: "Blog"
    text: "Meet the new Bits Investigation: Deeper reasoning, twice as fast"
  - link: "https://www.datadoghq.com/blog/engineering/bits-ai-eval-platform/"
    tag: "Blog"
    text: "How we built a real-world evaluation platform for autonomous SRE agents at scale"
cascade:
    site_support_id: bits_investigation
---

## Overview

Bits Investigation is part of [Bits Autonomous Operations][1] and investigates production issues end to end. It iteratively forms hypotheses, gathers relevant telemetry, and uses data-based reasoning to help on-call engineers pinpoint root causes. By reducing manual effort and cognitive load, Bits Investigation makes on-call operations smoother and more efficient.

## Investigation workflow

{{< img src="bits_ai/autonomous_ops_workflow.svg" alt="Bits triages production alerts, investigates issues that need attention, and recommends next steps. A human can approve an action for Bits to run within guardrails, or defer or decline it." style="width:100%;" >}}

In Autonomous Ops, Bits triages production alerts before investigating issues that need attention. It can combine an alert with an existing run, dismiss it, watch for changes, or request human input. Investigations identify a likely cause and supporting evidence, then recommend next steps for review. For the full workflow and remediation options, see [Autonomous Ops workflow](/bits_ai/bits_autonomous_operations/#workflow).

## Get started

To set up automatic investigations, create a scope in [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Scopes{{< /ui >}}][2]. Scopes define the resources, monitor alerts, or Slack channels that Bits watches. For instructions, see [Create a scope][3].

Review investigations in [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Runs{{< /ui >}}][4]. To manage monitors already enrolled in automatic investigations, use [Legacy Monitor Investigations][5] in Bits AI Settings.

## Features

{{< whatsnext desc="Learn about how you can use Bits Investigation:" >}}
   {{< nextlink href="bits_ai/bits_investigation/investigate_issues" >}}Investigate issues{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_investigation/configure" >}}Integrations and settings{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_investigation/knowledge_sources" >}}Knowledge sources{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_investigation/chat_bits_investigation" >}}Chat with Bits Investigation{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_investigation/improve_accuracy" >}}Improve Bits Investigation Accuracy{{< /nextlink >}}
   {{< nextlink href="bits_ai/bits_investigation/mcp_api_cli" >}}MCP, API, CLI{{< /nextlink >}}
{{< /whatsnext >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /bits_ai/bits_autonomous_operations/
[2]: https://app.datadoghq.com/bits/autonomous-ops/scopes
[3]: /bits_ai/bits_autonomous_operations/#create-a-scope
[4]: https://app.datadoghq.com/bits/autonomous-ops/activity
[5]: https://app.datadoghq.com/bits/settings/legacy-monitor-investigations

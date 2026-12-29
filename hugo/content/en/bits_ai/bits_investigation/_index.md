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
  - link: "https://www.datadoghq.com/blog/bits-ai-autonomous-ops/"
    tag: "Blog"
    text: "Find and fix production issues autonomously with Bits AI"
  - link: "https://www.datadoghq.com/blog/bits-autonomous-operations-infrastructure/"
    tag: "Blog"
    text: "Fix infrastructure issues automatically with Bits Autonomous Operations"
cascade:
    site_support_id: bits_investigation
---

## Overview

Bits Investigation is part of [Bits Autonomous Operations][1] and investigates production issues end to end. It iteratively forms hypotheses, gathers relevant telemetry, and uses data-based reasoning to help on-call engineers pinpoint root causes. By reducing manual effort and cognitive load, Bits Investigation makes on-call operations smoother and more efficient.

## Get started

Bits can investigate issues automatically, or you can start an investigation yourself:

- **Automatic investigations**: Create an Autonomous Ops scope, and Bits triages alerts in the scope and investigates the issues that need attention. See [Automatic investigations][2].

- **Manual investigations**: Start an investigation from a monitor alert, a Synthetic test, Real User Monitoring, Error Tracking, or Bits Chat. See [Start a Bits investigation][3].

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
[2]: /bits_ai/bits_investigation/investigate_issues/#enable-automatic-investigations
[3]: /bits_ai/bits_investigation/investigate_issues/#start-a-bits-investigation

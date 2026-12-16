---
title: Bits AI Settings
description: "Configure what Bits AI knows about your organization, how it integrates with your tools, and how your team uses it."
further_reading:
- link: "/bits_ai/"
  tag: "Documentation"
  text: "Bits AI Overview"
- link: "/account_management/billing/ai_credits/"
  tag: "Documentation"
  text: "AI Credits"
---

## Overview

Use Bits AI Settings to control what Bits knows about your organization, how Bits connects to your tools, and how your team uses Bits.

To open Bits AI Settings, go to [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][16]. To find a specific setting, use the search bar.

To see your own AI Credits usage for the current billing period, check {{< ui >}}My Bits Usage{{< /ui >}} in the settings menu.

## Knowledge settings

Knowledge settings give Bits context about your organization, so that Bits can use your terminology, follow your conventions, and learn from past work.

### Bits.md

Bits.md is a Markdown file that gives Bits structured context about your environment. Use it to add team-specific knowledge such as tagging conventions, architectural patterns, glossary terms, and investigation best practices. You can also tell Bits when to use the external MCP servers that you connect in [Integrations](#integrations). This context helps Bits construct more accurate queries and use the same terms that your team uses.

You can set Bits.md at two levels:

- **User-level preferences**: Personal instructions that tailor how Bits responds to you, such as your language preference.
- **Organization-level preferences**: Instructions that apply across your organization, such as context that's unique to your systems.

Bits.md applies to [Bits Chat][9] and [Bits Investigation][10] only. For each level, choose whether the instructions apply to investigations, Chat, or both. Bits can also help you write or refine your Bits.md.

For more information, see [Bits.md][1].

### Skills

Skills are reusable domain knowledge and instructions for Bits and other AI agents. Skills give agents task-specific context, so you don't need to repeat the same information in each prompt. For example, create a skill that describes your incident response process or your service ownership conventions.

For more information, see [Skills Library][2].

### Memories

Bits Investigation learns from your feedback to improve future investigations. Bits selects relevant memories to apply past corrections, reuse effective queries, and prioritize investigative steps.

For more information, see [Feedback and memories][3].

## Administration settings

Administration settings control how Bits connects to your tools and what Bits can do.

### Integrations

Integrations connect Bits Investigation to your observability data and source code. You can also connect custom and out-of-the-box MCP integrations.

For more information, see [Integrations and Settings][4].

### Guardrails

Guardrails are rules that control what remediation actions Bits can take on your infrastructure after an investigation. Each guardrail applies to specific actions and resources that match its scope. For example, you can create a guardrail that allows Bits to roll back deployments for `service:checkout` after someone on the checkout team approves the action.

For more information, see [Bits Guardrails][5].

### Action history

Action history is an auditable record of every action that Bits has taken. For each action, you can see its execution details, the guardrail that covered it, and the investigation that led to it.

For more information, see [Review action history][15].

### Credit usage

Use the credit usage settings to track and govern AI Credits usage for your organization. AI Credits are shared across Bits Chat, Bits Investigation, Bits Code, Bits Agent Builder, and Bits Database Optimization.

From the [credit usage settings][17], you can:

- **View usage**: See a breakdown of [AI Credits][6] usage for the current billing period by user, team, and autonomous agents, and by Bits product. Usage that doesn't come from a person counts toward {{< ui >}}Autonomous Agents{{< /ui >}}. For example, automatically triggered investigations count toward autonomous agents.
- **Set limits**: Set monthly AI Credit limits for your organization, for roles, for individual users, and for service accounts. Setting limits requires the `billing_edit` permission. For more information, see [AI Credit Limits][12].
- **Enrich billing data**: Use [{{< ui >}}Billing enrichment{{< /ui >}}][18] to add tags to your AI Credits usage data. For example, add a team or cost center tag. For more information, see [Billing enrichment][13].

To get notified before users reach a limit, create a metric monitor on the AI Credits usage metrics. For more information, see [Monitor usage][14].

### Legacy monitor investigations

Use [{{< ui >}}Legacy Monitor Investigations{{< /ui >}}][19] only to manage monitors for which you previously enabled automatic investigations individually. To set up new automatic investigations for one or more monitors, [create an Autonomous Ops scope][20].

Click {{< ui >}}Open Monitor Management{{< /ui >}} to view or turn off existing automatic investigations. These investigations remain active until you disable them. You can't enable automatic investigations for additional monitors from this page.

For these monitors, an automatic investigation starts when a monitor transitions to the alert state. Transitions to the warn or no data state, [renotifications](/monitors/notify/#renotify), and test notifications do not trigger automatic investigations.

### Advanced

Use the Advanced settings to set rate limits for Bits Investigation. For more information, see [Configure rate limits][8].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /bits_ai/bits_investigation/knowledge_sources/#bitsmd
[2]: /bits_ai/skills_library/
[3]: /bits_ai/bits_investigation/knowledge_sources/#feedback-and-memories
[4]: /bits_ai/bits_investigation/configure/
[5]: /bits_ai/bits_remediation/guardrails/
[6]: /account_management/billing/ai_credits/
[8]: /bits_ai/bits_investigation/configure/#configure-rate-limits
[9]: /bits_ai/bits_chat/
[10]: /bits_ai/bits_investigation/
[12]: /account_management/billing/ai_credit_limits/
[13]: /account_management/billing/ai_credits/#billing-enrichment
[14]: /account_management/billing/ai_credits/#monitor-usage
[15]: /bits_ai/bits_remediation/#review-action-history
[16]: https://app.datadoghq.com/bits/settings
[17]: https://app.datadoghq.com/bits/settings/usage
[18]: https://app.datadoghq.com/bits/settings/usage?tab=enrichment
[19]: https://app.datadoghq.com/bits/settings/legacy-monitor-investigations
[20]: /bits_ai/bits_autonomous_operations/#create-a-scope

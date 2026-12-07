---
title: Knowledge Sources
description: Give Bits Security Analyst context about your organization, specific situations, and how your team handles investigations.
further_reading:
- link: "/bits_ai/bits_security_analyst/investigate_signals"
  tag: "Documentation"
  text: "Investigate with Bits Security Analyst"
---

{{< site-region region="gov" >}}
<div class="alert alert-danger">This product is not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Overview

Knowledge sources give Bits Security Analyst context it can't infer from your logs, such as your authorization rules, policies, environment, and the procedures your team follows. Bits applies this context during investigations, so its verdicts reflect how your organization works.

## Add knowledge sources

To manage knowledge sources, go to **Security** > **Settings** > **Bits Security Analyst** > [**Knowledge Sources**][1]. General org context and situational context are on the **Context** tab, and skills are on the **Skills** tab.

### Types of knowledge

| Type | Applies to | Use it for | Example |
| ---- | ---------- | ---------- | ------- |
| [General org context (bits.md)](#general-org-context-bitsmd) | Every investigation | Standing facts and rules about your organization | "Datadog is a SaaS observability and security company with offices in New York and Paris. Engineers access production through the corporate VPN." |
| [Situational context](#situational-context) | Investigations where the fact is relevant | Specific, often temporary, facts | "The red team is running a penetration test against the staging AWS account until March 31." |
| [Skills](#skills) | Investigations where the procedure is relevant, optionally limited by signal tags | How your team investigates a type of signal | Your team's procedure for triaging a reported phishing email. |

### General org context (bits.md)

General org context is organization-level instructions that Bits applies to all investigations. General org context can be up to 10,000 characters. If you're adding investigation steps from your SOPs or playbooks and approaching the limit, add them as [skills](#skills) instead.

1. On the [**Knowledge Sources**][1] page, go to the **Context** tab and find **General Org Context (Bits.md)**.
1. Click **Edit** to make the field editable, then make your changes.
1. Click **Save**.

### Situational context

Situational context is investigation-specific facts that Bits applies in specific situations. Each entry can be up to 1,000 characters. You can search and filter the table of context entries, and choose to view expired entries, to get an overview of existing context.

1. On the [**Knowledge Sources**][1] page, go to the **Context** tab and click **Create Context Entry**. In the window that opens, enter:
   - **Title**: A short title for your entry.
   - **Context description**: The information you want Bits to take into account.
   - **Status**: Choose to enable this piece of context, or to save it without enabling it.
   - **Expiration date** (optional): A date for Bits to stop taking this piece of context into account.
1. Click **Create Entry**. The window closes and your context appears in the table.

### Skills

{{< callout url="#" btn_hidden="true" header="false" >}}
Skills are in Preview.
{{< /callout >}}

A skill tells Bits how your team investigates a type of signal, such as the standard operating procedures (SOPs) and playbooks your analysts already follow. Bits considers relevant skills during an investigation to decide what to check. Each skill can be up to 30,000 characters.

A skill informs the investigation. It isn't a script Bits runs step by step: Bits still reasons over the evidence it finds, and might skip a step that doesn't apply or take a step your skill doesn't mention. To have Bits run actions, see [Respond with Bits Security Analyst][2].

<!-- TK: The UI still says "Guidance". Update the tab, button, and modal names below to the final strings once the rename ships. -->

#### Add a skill

1. On the [**Knowledge Sources**][1] page, go to the **Skills** tab and click **New Skill**.
1. Enter:
   - **Name**: A short name for the skill.
   - **Procedure**: The procedure, written the way you'd explain it to a new analyst. You can paste it from an existing SOP or playbook.
1. (Optional) Under **Signal tags**, add key and value tags to limit when Bits can consider this skill. Select a **Key**, select a **Value**, then click **Add Tag**. For example, `source:cloudtrail` limits the skill to CloudTrail signals.
   - Use `*` as the value to match every value of a key.
   - You can add up to 20 tags.
   - With no tags, Bits can consider the skill for any signal.
1. Click **Add Skill**. The skill is enabled as soon as you save it, so there is no separate step to turn it on.

To add a skill from an existing document, click **Import File** instead. <!-- TK: Supported file types and size, and whether import creates one skill or several. -->

To turn a skill off without deleting it, use its toggle in the **Enabled** column. You can search the table by skill name or tag.

#### Write effective skills

- **Name what to check, and why.** "Check whether the user has an open IT ticket for a new device, because new-device sign-ins with a ticket are expected" is more useful than "check IT tickets."
- **Say what changes the verdict.** Spell out the evidence that makes a signal benign, suspicious, or malicious for your team.
- **Keep one procedure per skill.** Separate skills are easier for Bits to match to the right investigation, and easier for you to maintain.
- **Use tags to target a skill.** A skill tagged with the right source is only considered for those signals, which keeps unrelated procedures out of the investigation.

## See which knowledge Bits used

When Bits applies situational context or skills to an investigation, they appear in an **Organization context** section at the top of the investigation's **Investigative steps**. The section header summarizes what was applied, for example, how many skills Bits applied during planning and how many situational context entries it applied.

Each applied entry is labeled with its type, such as **Situational Context** or **Skill**. Click **See Details** on an entry to view its content, who last edited it and when, and links to:

- **Edit Context Entry**: Update the entry directly from the investigation.
- **View in Knowledge Sources**: Open the entry on the Knowledge Sources page.

<!-- TK: Update the skill label once the "Guidance" rename ships. -->

{{< img src="bits_ai/bits_security_analyst_knowledge_applied.png" alt="The Organization context section of an investigation, listing one situational context entry and four skills applied during the investigation" style="width:100%;" >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/knowledge-sources
[2]: /bits_ai/bits_security_analyst/respond

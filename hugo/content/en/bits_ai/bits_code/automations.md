---
title: Automations
aliases:
- /bits_ai/bits_ai_dev_agent/automations/
disable_toc: false
description: Create Bits Code automations that run sessions on a schedule or in response to Datadog signals.
further_reading:
- link: "/bits_ai/bits_code/"
  tag: "Documentation"
  text: "Bits Code"
---

## Overview
Create an automation that has Bits Code start a [session][1] when a trigger fires - such as a new Code Security finding or a recurring schedule. Bits Code delivers the results as a pull or merge request or a Slack notification. These sessions consume [AI Credits][8], whether you create the automation from a custom prompt or a Datadog-provided template. Follow-up interactions in those sessions also consume AI Credits.

{{< img src="bits_ai/dev_agent/automations/list.png" alt="Under an 'Automate with Bits' title, a table with columns like Name, Author, and Last Run has four rows." style="width:100%;" >}}

With Bits Code automations, you can:

- Generate code fixes on a schedule, without starting each session manually
- Have Bits Code respond to signals from other Datadog products, such as a new APM Recommendation, a flaky test, or a Code Security finding
- Route the resulting code changes directly to a pull or merge request, or notify a team in Slack

## Prerequisites
To set up a Bits Code automation, each of the following must be true:
- You have the [`Bits Code Write` (`bits_dev_write`) permission][6] in Datadog.
- You have completed the Bits Code [setup][2].
- If you plan to have your automations [output Slack notifications](#slack-message-output), you have set up the [Slack integration][4].

## Create an automation
You can [create a custom automation](#create-a-custom-automation), or [use a Datadog-provided automation template](#create-an-automation-from-a-template).

{{< img src="bits_ai/dev_agent/automations/custom_prompt_creation_form.png" alt="Under an 'Automate with Bits' title, a form with fields like 'Custom Prompt' and 'Every week on' is shown." style="width:100%;" >}}

By default, newly created automations have an {{< ui >}}Active{{< /ui >}} status, and appear in the {{< ui >}}My Automations{{< /ui >}} list.

### Create a custom automation
To create a custom Bits Code automation:
1. In Datadog, navigate to {{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Bits Code{{< /ui >}} > [{{< ui >}}Automations{{< /ui >}}][3].
1. Click {{< ui >}}New Automation{{< /ui >}}.
1. In the {{< ui >}}Automation name{{< /ui >}} field, enter a descriptive name for the automation.
1. In the {{< ui >}}Trigger{{< /ui >}} section, configure a [trigger](#triggers).
1. In the {{< ui >}}Output{{< /ui >}} section, configure one or more [outputs](#outputs).
1. Click {{< ui >}}Create Automation{{< /ui >}} or {{< ui >}}Create & run now{{< /ui >}}.

### Create an automation from a template
Find Datadog-provided automation templates in the {{< ui >}}Automation Templates{{< /ui >}} section. These may include:

- {{< ui >}}Create PRs based on APM Recommendations{{< /ui >}}: Generates pull or merge requests based on APM Recommendations for a specific service.
- {{< ui >}}Fix frequent errors for a repo{{< /ui >}}: Uses the [{{< ui >}}Custom Prompt{{< /ui >}}](#custom-prompt-trigger) trigger to instruct Bits Code to scan the last 24 hours of logs, find the most frequent error, and open a pull or merge request with a fix.

Click a template tile to be taken to the new automation form. You must configure an [output](#outputs) before creating the automation.

## Triggers
A trigger defines when an automation runs and what Bits Code acts on. A trigger is built from up to three components: 

- [Product finding](#product-finding-trigger): a signal from within Datadog, such as an Error Tracking issue
- [Custom prompt](#custom-prompt-trigger): a freeform instruction telling Bits Code what to do against a chosen repository
- [Schedule](#schedule-trigger): a recurring time interval, such as daily or on specific days of the week

Click {{< ui >}}Add Trigger{{< /ui >}} to add a component. You can combine a product finding with a schedule, a custom prompt with a schedule, or use a product finding on its own.

To limit how many Bits Code sessions the automation can create in a given period (for example, `5 runs per Week`), click {{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Set max runs{{< /ui >}}. One automation execution may produce more than one session. Use this setting to control the volume of pull or merge requests, or Slack notifications, an automation produces.

### Product finding trigger
A product finding trigger runs the automation in response to new issues in another Datadog product (for example, Error Tracking or Code Security). You can use a product finding trigger by itself, which runs the automation whenever there is a new finding, or with a [schedule](#schedule-trigger) and lookback window you define (in the {{< ui >}}New findings within{{< /ui >}} field).

<div class="alert alert-info">While it's common to use a product finding trigger alone (to immediately remediate new findings), coupling it with a schedule and lookback window lets you monitor for new findings only during certain times. For example, if you deploy weekly on Wednesdays, you may want to configure an APM Recommendations trigger to run every Thursday, looking back 24 hours.</div>

When setting up a product finding trigger, you can configure additional filters, which vary by product. For example:
  - {{< ui >}}Flaky Tests{{< /ui >}} supports filtering by {{< ui >}}Repository{{< /ui >}}, {{< ui >}}Branch{{< /ui >}} (defaults to the repository's default branch), and {{< ui >}}Status{{< /ui >}}.
  - {{< ui >}}Code Security (SAST){{< /ui >}} supports filtering by {{< ui >}}Repository{{< /ui >}}, {{< ui >}}Severity{{< /ui >}}, {{< ui >}}Rule to remediate{{< /ui >}}, and a toggle to {{< ui >}}Filter out findings identified as false positives by Bits AI{{< /ui >}}.

<div class="alert alert-warning">Each finding that triggers an automation must have its own session, and related pull or merge request. Multiple findings cannot be fixed in a single session.</div>

### Custom prompt trigger
A custom prompt tells Bits Code what to do each time the automation runs, in freeform text, against a chosen repository. Use a custom prompt for recurring maintenance tasks that aren't tied to a specific Datadog signal, such as updating dependencies or refreshing documentation.

### Schedule trigger
A schedule trigger controls when an automation runs. It can be used in combination with a [product finding](#product-finding-trigger) or a [custom prompt](#custom-prompt-trigger). When setting a schedule, you can choose from:
  - {{< ui >}}Every…{{< /ui >}}: Choose a preset interval (for example, `Every day at 09:00 am`).
  - {{< ui >}}Custom Schedule{{< /ui >}}: Choose specific days of the week and a time of day (for example, `Mo, We, Fr at 03:00 pm`).

## Outputs
An output defines what Bits Code does after a [session][1] completes. An automation can have one or more outputs, including [opening a pull or merge request](#pull-or-merge-request-output) and [generating a Slack notification](#slack-message-output).

### Pull or merge request output
You can configure your automation to:
- {{< ui >}}Create a PR or MR{{< /ui >}}: Open a pull or merge request with the proposed changes
- {{< ui >}}Draft a PR or MR{{< /ui >}}: Open a draft pull or merge request with the proposed changes

Datadog administrators can configure pull or merge request authorship through the {{< ui >}}Create pull and merge requests as Bits Code{{< /ui >}} setting in [Bits Code settings][7]. When this setting is enabled, the Bits Code integration identity for the source control provider (for example, the `datadog[bot]` GitHub App account) is the author. When it's disabled, the session creator's connected source control account is the author.

### Slack message output
You can configure your automation to send a Slack message summarizing the [session][1] and code changes. If you use a pull or merge request output in addition to a Slack output, Bits Code includes a link to the pull or merge request in the Slack message.

When you add a Slack message output, by default, Bits Code sends the message to the channel configured for the affected service in [Catalog][5]. You can set a fallback Slack channel, which is used when no channel is set in Catalog.

## Confluence access
You can give an automation a Confluence tool so Bits Code can work with Confluence pages during its sessions. Add the Confluence tool to the automation, then open its configuration. The configuration includes a {{< ui >}}Read/Search all Confluence pages{{< /ui >}} option and an {{< ui >}}Edit{{< /ui >}} section that controls write access.

Before Bits Code can write to Confluence, a Datadog administrator must select a Confluence account in the {{< ui >}}Integrations{{< /ui >}} section of [Bits Code settings][7]. This account must also be connected and enabled for Bits AI in the [Confluence integration][9]. Until an account is selected, you can't turn on the write toggles. Automations write to Confluence with this account's permissions, not with your own Confluence identity.

In the {{< ui >}}Edit{{< /ui >}} section, use the {{< ui >}}Space{{< /ui >}} field to select one or more Confluence spaces, or {{< ui >}}Any space{{< /ui >}}. Selecting a space alone doesn't grant write access. Turn on the toggle for each operation you want to allow. Both toggles are off by default, including when you select {{< ui >}}Any space{{< /ui >}}.
- {{< ui >}}Create pages{{< /ui >}}: Publish a new page in a granted space, beneath an existing page in the same space or, if no parent page is specified, at the space root.
- {{< ui >}}Update pages{{< /ui >}}: Replace the title and body of an existing page in a granted space. To do this, Bits Code reads the page's full content, so turning on this toggle lets Bits Code read the full content of pages in the granted spaces.

When updating a page, Bits Code can also move it beneath a different page in the same space. If no new parent is specified, the page keeps its current parent. Bits Code can't move a page to a different space or beneath itself. Because Bits Code doesn't edit a page's explicit restrictions, moving a page can change the permissions it inherits. Bits Code can't delete pages or change page permissions.

Page titles are limited to 255 bytes, and page bodies are limited to 256 KiB. Create and update operations share a rate limit of 30 operations per hour per organization by default. If someone else changes a page after Bits Code reads it, Bits Code's update fails instead of overwriting their changes.

## Manage automations
On [{{< ui >}}Automations{{< /ui >}}][3], view the automations you created on the {{< ui >}}My Automations{{< /ui >}} tab. Switch to {{< ui >}}All{{< /ui >}} to see automations created by anyone in your organization.

You can pause or resume any automation, but you can only edit or delete automations you created.

## Further reading
{{< partial name="whats-next/whats-next.html" >}}

[1]: /bits_ai/bits_code/#sessions
[2]: /bits_ai/bits_code/setup/
[3]: https://app.datadoghq.com/code/automations
[4]: /integrations/slack/
[5]: /internal_developer_portal/catalog/
[6]: /account_management/rbac/permissions/#bits-ai
[7]: https://app.datadoghq.com/code/settings
[8]: /account_management/billing/ai_credits/
[9]: /integrations/confluence/

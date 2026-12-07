---
title: Respond with Bits Security Analyst
description: Act on Bits Security Analyst investigations by tuning noisy rules, running mitigation actions, and using custom mitigation workflows.
further_reading:
- link: "/bits_ai/bits_security_analyst/configure#connect-services-for-mitigation-actions"
  tag: "Documentation"
  text: "Connect services for mitigation actions"
- link: "/security/suppressions"
  tag: "Documentation"
  text: "Suppressions"
---

{{< site-region region="gov" >}}
<div class="alert alert-danger">This product is not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Overview

When Bits Security Analyst reaches a verdict, it suggests how to respond in the **Suggested Next Steps** section of the investigation. Depending on the signal, Bits can suggest:

- [Tuning a noisy rule](#tune-noisy-rules), when a rule repeatedly produces benign signals.
- [Running a mitigation action](#run-mitigation-actions), such as <!-- TK: two real examples from the launch action list -->, when a signal is suspicious or malicious.
- [Running a custom mitigation workflow](#use-custom-mitigation-workflows) your team has defined, when the verdict and signal match its trigger.

Bits doesn't take any of these actions on its own. You review each suggestion and choose whether to apply it.

## Tune noisy rules

When a detection rule repeatedly produces benign investigations, Bits recommends a suppression for that rule. Each recommendation shows the pattern it matched, the reasoning behind it, and how many past signals the suppression would have covered.

{{< img src="bits_ai/bits_security_analyst_example_tuning_suggestions.png" alt="The Suggested Next Steps section of the side panel, which includes two rule tuning recommendations to reduce noise associated with the detection" style="width:100%;" >}}

### Apply a rule tuning recommendation

1. Open an investigation, and go to **Suggested Next Steps**.
1. Review the recommendation, including the matching pattern and the signals it would have covered.
1. Click **+ Create Suppression**. A window opens with the suppression pre-filled from the recommendation.
1. (Optional) Edit the suppression before you save it.
1. Save the suppression. <!-- TK: Save button name in the modal, and whether suppressions can be time-bound. -->

### Set the rule tuning threshold

The rule tuning threshold sets how much of a rule's signal volume a suppression must filter before Bits suggests it. By default, Bits suggests a rule suppression if it filters at least 5% of the rule's signals, and at least 5 signals, in the last 30 days.

1. In Datadog, go to **Security** > **Settings** > **Bits Security Analyst** > [**Analyst Configuration**][3].
1. Under **Rule Tuning Threshold**, select the **Minimum signals filtered**:
   - **Default**: 5% or more
   - **Moderate**: 10% or more
   - **Significant**: 25% or more
   - **Major**: 50% or more
   - **Custom**: Set your own percentage
1. Click **Save**.

A lower threshold surfaces more suggestions, including suppressions with a smaller effect. A higher threshold limits suggestions to suppressions that remove a large share of a rule's signals. To go back to 5%, click **Reset to default**.

<!-- TK: Confirm the 5-signal minimum stays fixed when the percentage changes. -->

## Run mitigation actions

When a signal is suspicious or malicious, Bits can recommend mitigation actions, such as <!-- TK: examples -->, and prepare them with the details from the investigation. You review the action and run it from the investigation.

Before Bits can recommend runnable actions, [connect the services][1] where the actions run.

### Run a mitigation action

1. Open an investigation, and go to **Suggested Next Steps**.
1. Review the recommended action and its pre-filled details, such as the user or IP address it targets.
1. Click <!-- TK: button name -->. <!-- TK: Confirm any confirmation step. -->
1. The investigation records that the action ran, who ran it, and when. <!-- TK: Confirm. -->

Running a mitigation action doesn't change the investigation's verdict. The verdict describes the activity in the signal, not the state of your environment after you respond.

## Use custom mitigation workflows

{{< callout url="#" btn_hidden="true" header="false" >}}
Mitigation workflows are in Preview.
{{< /callout >}}

Mitigation workflows let you bring your own [Workflow Automation][2] workflows into Bits Security Analyst. When an investigation's verdict and signal match a workflow's trigger, Bits offers that workflow as a next step. Nothing runs until an analyst clicks **Run**.

To manage mitigation workflows, go to **Security** > **Settings** > **Bits Security Analyst** > **Mitigation Workflows**. The page lists each workflow with its trigger and steps. You can search the list, turn a workflow on or off with its toggle, or delete it. Your organization starts with an example workflow, **[Example] Contain leaked AWS credentials**, that you can use as a reference.

### Create a mitigation workflow

1. On the **Mitigation Workflows** page, click **New Mitigation Workflow**.
1. In the **Mitigation workflow name** field, enter a name.
1. Under **Trigger**, choose when Bits offers the workflow:
   - **Verdict**: The verdicts the workflow applies to, such as **Suspicious or malicious**. <!-- TK: List the other options in the dropdown. -->
   - **Signals**: Select **All signals**, or select **Matching tags** to offer the workflow only for signals with specific tags, such as `source:cloudtrail`.
1. Under **Workflow**, click **Clone existing workflow**. In the **Choose existing workflow** window, search for or select one of your Security workflows. Suggested workflows appear at the top of the list. Click **Copy This Workflow**.

   Bits copies the workflow onto the Bits Security Analyst trigger. Your original workflow doesn't change.
1. Click **Create Mitigation Workflow**.

The copy gets the original workflow's access, with you added as an editor. To manage who can run it, open the workflow in [Workflow Automation][2].

### Run a mitigation workflow

1. Open an investigation with a matching verdict and signal, and go to **Suggested Next Steps**.
1. Review the suggested workflow, then click **Run**.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /bits_ai/bits_security_analyst/configure#connect-services-for-mitigation-actions
[2]: /actions/workflows
[3]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/analyst-configuration

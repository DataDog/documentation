---
title: Investigate with Bits Security Analyst
description: Review Bits Security Analyst investigations of Cloud SIEM signals, including verdicts, evidence, investigative steps, and user outreach.
further_reading:
- link: "/bits_ai/bits_security_analyst/respond"
  tag: "Documentation"
  text: "Respond with Bits Security Analyst"
- link: "/bits_ai/bits_security_analyst/knowledge_sources"
  tag: "Documentation"
  text: "Knowledge Sources"
---

{{< site-region region="gov" >}}
<div class="alert alert-danger">This product is not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## How Bits investigates

Bits Security Analyst investigations are autonomous. When a detection rule is enabled for Bits Security Analyst, Bits investigates each eligible signal the rule generates. It queries security signals, logs, and any connected third-party sources, reasons over the results, and recommends one of the following verdicts:

- Benign
- Suspicious
- Malicious

Bits applies your [knowledge sources][1] during the investigation, so its reasoning reflects your organization's policies and environment. By default, Bits investigates signals of medium severity and above. To change which rules and severities Bits investigates, see [Set up Bits Security Analyst][2].

## Find investigations

In the [Cloud SIEM Signals Explorer][3], click the **Bits Security Analyst** tab to show only signals that Bits investigated. In the **Severity** column, the Bits AI status displays as **Investigating** until Bits marks the signal as **Benign**, **Suspicious**, or **Malicious**.

{{< img src="bits_ai/bits_security_analyst_signals_explorer_01.png" alt="The Cloud SIEM signals explorer, on the Bits Security Analyst tab" style="width:100%;" >}}

When you use Cloud SIEM notifications to send new signal alerts to your notification platform of choice, Bits automatically updates those notifications with its conclusion and a link to the full investigation. To get notified when an investigation completes, see [Get notifications for completed investigations](#get-notifications-for-completed-investigations).

## Review an investigation

Click a row with a Bits investigation to open the **Bits AI Investigation** side panel. The side panel shows:

- **Conclusion**: The verdict, and the key evidence Bits used to reach it.
  {{< img src="bits_ai/bits_security_analyst_example_conclusion.png" alt="Bits Security Analyst example detection, titled 'AWS IAM AdministratorAccess policy was applied to a user', which is assessed as benign." style="width:100%;" >}}
- **Suggested next steps**: Recommendations to respond to the signal, such as rule tuning or mitigation actions. For details, see [Respond with Bits Security Analyst][5].
  {{< img src="bits_ai/bits_security_analyst_example_tuning_suggestions_01.png" alt="The Rule Tuning Recommendations section of an investigation, which includes two suggested suppressions with what to change and why, each with a Create Suppression button" style="width:100%;" >}}
- **Investigative steps**: Each data query Bits ran, with embedded results, links to the full queries, and the analysis of each step. If Bits applied any situational context or skills, an **Organization context** section at the top lists them. For details, see [View when Bits uses knowledge in an investigation][7].
  {{< img src="bits_ai/bits_security_analyst_example_investigative_steps_01.png" alt="The Investigative Steps section of an investigation, showing the questions Bits answered about a user's GitHub clone activity, with a summary of each finding and the queries behind it" style="width:100%;" >}}

### Take action from the side panel

From the side panel, you can also:

- Create a case with pre-populated Bits investigation results
- Run a workflow with a SOAR blueprint
- Declare an incident
- Add a rule suppression
- Archive the signal, or view the signal in the usual Cloud SIEM interface
- Give Bits feedback on its analysis

## User outreach

When the right next step is to ask the person involved, Bits can contact the user associated with a signal directly in Slack and ask whether they performed the activity. For example, if a user signs in from an unusual location, Bits can ask that user to confirm the sign-in. Bits treats the reply as evidence in the investigation, alongside the logs and telemetry it queried.

User outreach is available in Slack. Bits sends the message to the user in Slack through the Datadog app. <!-- TK: Confirm it arrives as a DM from the Datadog app, and add what the recipient sees. -->

User outreach appears in the investigation as follows:

- The message Bits sent, who it was sent to, and when.
- The user's reply, and how it affected the verdict.
- If Bits didn't send a message, or the user didn't reply, the investigation shows that outreach didn't complete and why. <!-- TK: Confirm skipped and unanswered states are shown in the UI, and the wording. -->

Depending on your [outreach mode][6], Bits sends outreach in one of two ways:

- **Manual**: Bits prepares the outreach, and an analyst reviews and approves it before it sends. <!-- TK: Where the analyst approves it (side panel?) and the button name. -->
- **Automated**: Bits sends outreach automatically for the rules you allow. Analysts can still start outreach manually on any rule.

To choose an outreach mode and set allowed domains, see [Configure user outreach][6].

## Get notifications for completed investigations

You can create security notification rules to get notified when Bits Security Analyst completes an investigation. Follow the instructions in [Create notification rules][4]. When you specify the tags and attributes that must be present for the notification rule to trigger, add the tag `@workflow.bits_investigator.state:*`.

## Give feedback

At the end of an investigation, use the feedback controls in the side panel to tell Bits whether its conclusion and evidence were correct. When Bits gets something wrong, say what the correct verdict was and why. Specific feedback is more useful than a rating alone.

Feedback is reviewed and taken into account for future investigations.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /bits_ai/bits_security_analyst/knowledge_sources
[2]: /bits_ai/bits_security_analyst/configure#enable-bits-security-analyst
[3]: https://app.datadoghq.com/security/siem/signals
[4]: /security/notifications/rules#create-notification-rules
[5]: /bits_ai/bits_security_analyst/respond
[6]: /bits_ai/bits_security_analyst/configure#configure-user-outreach
[7]: /bits_ai/bits_security_analyst/knowledge_sources#view-when-bits-uses-knowledge-in-an-investigation

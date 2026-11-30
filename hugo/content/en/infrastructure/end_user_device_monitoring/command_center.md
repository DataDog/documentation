---
title: Command Center
description: Review fleet-wide issues that Datadog detects across employee devices, and route them to your team as work items.
further_reading:
   - link: "/infrastructure/end_user_device_monitoring/"
     tag: "Documentation"
     text: "End User Device Monitoring"
   - link: "/infrastructure/end_user_device_monitoring/setup/"
     tag: "Documentation"
     text: "Set up End User Device Monitoring"
   - link: "/bits_ai/bits_investigation/"
     tag: "Documentation"
     text: "Bits Investigation"
   - link: "https://www.datadoghq.com/blog/auto-detected-endpoint-issues/"
     tag: "Blog"
     text: "Detect and resolve endpoint issues across your fleet with Datadog"
---

{{< callout url="https://www.datadoghq.com/product-preview/end-user-device-monitoring/" btn_hidden="false" >}}
Command Center is in Preview. To enroll, click <b>Request Access</b>.
{{< /callout >}}

## Overview

When an endpoint issue spreads across devices, the cause could be hardware, a software update, network conditions, or a SaaS provider. Finding the source often means correlating device metrics, application logs, and network data across multiple tools.

Command Center is a feature of End User Device Monitoring for IT teams that manage employee devices and endpoint health. It surfaces active, fleet-wide issues so you know where to focus, instead of learning about a widespread problem from a series of separate support tickets. Command Center detects issues such as:

- **Network and SaaS performance**: Slowdowns caused by a home network, corporate infrastructure, an ISP, a VPN endpoint, or a SaaS provider.
- **Device and application health**: Regressions after a software update, repeated crashes from a faulty release, or performance problems from configuration changes.

Command Center evaluates your entire fleet of devices continuously, and Datadog adds new issue types over time.

Command Center is powered by [Bits Investigation][2]. When a monitor detects an anomaly, Bits Investigation runs the diagnostic steps you would take and correlates signals across device performance, network conditions, and application behavior. Datadog creates an issue only from a conclusive investigation. If a similar open issue exists, Datadog updates it instead of creating a duplicate.

Command Center is built on [Work Management][1] and uses a dedicated **End User Devices** project type. Each issue is a work item, so you can review the root cause, assign an owner, set a priority, and track the issue from detection to resolution. Each work item includes:

- A title and description that summarize the issue, including its scope and the devices it affects
- A Bits Investigation with root cause analysis and an investigation trail that shows the checks performed and how Bits Investigation reached its conclusion
- Recommended next steps, such as opening an incident, triggering a workflow, or notifying your team

## Prerequisites

- [Set up End User Device Monitoring][5] so that the Datadog Agent reports data from your employee devices.
- Your role needs the **End User Devices Read** (`end_user_devices_read`), **Work Items Read** (`cases_read`), and **Work Items Write** (`cases_write`) permissions. For details, see [Permissions][6].

## Get started

1. Request access to the Preview using the **Request Access** button above.
2. After your request is accepted, follow the steps in [Use Command Center](#use-command-center) to set up notifications and review issues.

## Use Command Center

### Open Command Center

In Datadog, go to the [End User Devices summary][7] to open Command Center.

### Set up notifications

Create a notification rule so that your team is alerted whenever Datadog identifies a fleet-wide issue.

1. In Datadog, go to **Work Management** and select the **End User Devices** project.
2. Go to **Settings**.
3. Click **Notifications**, then click **Create notification rule**.
4. Under **When there are any of the following updates**, select **On work item created**.
5. Select the notification platform you want to use.
6. Save the rule.

After you save the rule, your team receives a notification whenever Datadog creates a work item for a new issue.

### Review and manage issues

Each new work item in the End User Devices project represents an issue that Datadog detected. For each work item, you can:

- Review the title, description, and Bits Investigation with root cause analysis.
- Provide feedback on the investigation.
- Assign the work item to an owner.
- Change the priority and status.

## Sync work items with Jira or ServiceNow

Optionally, sync your work items to Jira or ServiceNow. Follow the steps for your tool:

- [Jira][3]
- [ServiceNow][4]

## Troubleshooting

### An issue appears more than once

If Datadog finds a similar open issue, it updates that issue instead of creating a new one. If you see issues that look alike, Datadog might have identified a different root cause for each. Compare the root cause analysis in the Bits Investigation of each work item.

### An issue on your devices is not detected

Command Center detects a set of issue types, and Datadog continues to add more. If a problem affecting your devices does not appear as an issue, Command Center might not detect that type of problem. Use the other End User Device Monitoring data, such as the device metrics, logs, and events, to investigate it.

### You cannot see Command Center or the End User Devices project

Make sure your role has the **End User Devices Read**, **Work Items Read**, and **Work Items Write** permissions. For details, see [Permissions][6]. If you have the right permissions and still cannot see Command Center, confirm that your organization has access to the Preview.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /incident_response/work_management/
[2]: /bits_ai/bits_investigation/
[3]: /incident_response/incident_management/setup_and_configuration/integrations/jira/
[4]: /incident_response/incident_management/setup_and_configuration/integrations/servicenow/
[5]: /infrastructure/end_user_device_monitoring/setup/
[6]: /infrastructure/end_user_device_monitoring/setup/#permissions
[7]: https://app.datadoghq.com/end-user-devices/summary

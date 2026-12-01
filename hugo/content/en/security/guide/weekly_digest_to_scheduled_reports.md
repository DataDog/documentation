---
title: Migrate from the Weekly Security Digest to Scheduled Reports
description: Replace the Weekly Security Digest with scheduled reports on the out-of-the-box Cloud SIEM, Cloud Security, Code Security, and App and API Protection dashboards.
disable_toc: false
further_reading:
- link: "/dashboards/sharing/scheduled_reports/"
  tag: "Documentation"
  text: "Scheduled Reports"
- link: "/dashboards/"
  tag: "Documentation"
  text: "Dashboards"
- link: "/bits_ai/bits_chat/"
  tag: "Documentation"
  text: "Bits Chat"
---

## Overview

The Weekly Security Digest is deprecated. After **January 18, 2027**, you can no longer subscribe to the Weekly Security Digest from {{< ui >}}Security{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > [{{< ui >}}Reports{{< /ui >}}][1].

To keep receiving a recurring summary of your security activity, schedule a report on the out-of-the-box security dashboards instead. [Scheduled reports][2] send a dashboard as a PDF on a recurring basis, and give you more control than the digest:

- **Content**: Choose the dashboard to send, the time frame it covers, and the template variable values used to filter it. You can also send your own dashboard.
- **Frequency**: Choose how often and at what time the report is sent.
- **Recipients**: Send the report to email addresses, Slack channels, or Microsoft Teams channels, and manage recipients for the whole report instead of per user.

## Prerequisites

- You need the **Dashboards Report Write** [permission][3] to create and edit report schedules.
- Scheduled reports must be enabled for your organization. Users with the **Org Management** permission can enable them in {{< ui >}}Organization Settings{{< /ui >}} > [{{< ui >}}Public Sharing{{< /ui >}}][4] > {{< ui >}}Settings{{< /ui >}}.
- To send reports to Slack or Microsoft Teams, install the [Slack][5] or [Microsoft Teams][6] integration.

## Schedule a report from a security dashboard

You can open a dashboard's report scheduling in two ways:

- **From the product homepage**: On the product homepage, open the menu for the dashboard and select {{< ui >}}Schedule a report{{< /ui >}}. The report scheduling modal opens directly.
- **From the dashboard**: Open the dashboard, click {{< ui >}}Configure{{< /ui >}}, select {{< ui >}}Manage Reports{{< /ui >}}, and create a report.

Select your product for step-by-step instructions:

{{< tabs >}}
{{% tab "Cloud SIEM" %}}

1. Go to the [Cloud SIEM Overview page][1].
1. Open the menu for the dashboard you want to send, such as the [Cloud SIEM Overview dashboard][2], and select {{< ui >}}Schedule a report{{< /ui >}}. The report scheduling modal opens.

   Alternatively, open the dashboard, click {{< ui >}}Configure{{< /ui >}}, select {{< ui >}}Manage Reports{{< /ui >}}, and create a report.
1. Configure the report as described in [Set up the report](#set-up-the-report).

[1]: https://app.datadoghq.com/security/siem/home
[2]: https://app.datadoghq.com/dash/integration/30378/cloud-siem-overview

{{% /tab %}}
{{% tab "Cloud Security" %}}

1. Go to the [Cloud Security homepage][1].
1. In the {{< ui >}}Dashboards{{< /ui >}} section, click the {{< ui >}}More Options{{< /ui >}} icon {{< img src="icons/kebab.png" inline="true" style="height:1em" >}} next to the dashboard you want to send, such as the Misconfigurations, Vulnerabilities, or Identity Risks dashboard, and select {{< ui >}}Schedule a report{{< /ui >}}. The report scheduling modal opens.

   Alternatively, open the dashboard, click {{< ui >}}Configure{{< /ui >}}, select {{< ui >}}Manage Reports{{< /ui >}}, and create a report.
1. Configure the report as described in [Set up the report](#set-up-the-report).

[1]: https://app.datadoghq.com/security/csm

{{% /tab %}}
{{% tab "Code Security" %}}

1. Go to the [Code Security homepage][1].
1. Open the menu for the dashboard you want to send and select {{< ui >}}Schedule a report{{< /ui >}}. The report scheduling modal opens.

   Alternatively, open the dashboard, click {{< ui >}}Configure{{< /ui >}}, select {{< ui >}}Manage Reports{{< /ui >}}, and create a report.
1. Configure the report as described in [Set up the report](#set-up-the-report).

[1]: https://app.datadoghq.com/security/code-security

{{% /tab %}}
{{% tab "App and API Protection" %}}

1. Go to the [App and API Protection homepage][1].
1. Open the menu for the dashboard you want to send and select {{< ui >}}Schedule a report{{< /ui >}}. The report scheduling modal opens.

   Alternatively, open the dashboard, click {{< ui >}}Configure{{< /ui >}}, select {{< ui >}}Manage Reports{{< /ui >}}, and create a report.
1. Configure the report as described in [Set up the report](#set-up-the-report).

[1]: https://app.datadoghq.com/security/appsec/landing

{{% /tab %}}
{{< /tabs >}}

### Set up the report

In the report scheduling modal:

1. **Set the schedule**: Choose how often and at what time the report is sent. The schedule preview lists the next dates the report is sent.
1. **Choose the content**: Enter a report title and select the time frame the report covers. This time frame can differ from the dashboard's time frame. To filter the report, click {{< ui >}}Edit Variables{{< /ui >}} and set template variable values. These values don't change the dashboard's defaults.
1. **Add recipients**: Enter email addresses, or select Slack or Microsoft Teams channels. Your own email address is added by default, and you can remove it.
1. Optionally, click {{< ui >}}Send Test Email{{< /ui >}} or {{< ui >}}Send Test Message{{< /ui >}} to preview the report.
1. Save the report.

For more details on each setting, see [Scheduled Reports][2].

### Manage your reports

To review, pause, edit, or delete the reports on a dashboard, open the dashboard, click {{< ui >}}Configure{{< /ui >}}, and select {{< ui >}}Manage Reports{{< /ui >}}. A dashboard can have several reports, each with its own schedule, time frame, and recipients. For more information, see [Managing reports][7].

## Build your own dashboard with Bits AI

To report on data that the out-of-the-box dashboards don't cover, build your own dashboard and schedule a report on it.

1. Open [Bits Chat][8] and describe the dashboard you want. For example:
   - `Build me a dashboard that shows new high and critical Cloud SIEM signals by rule and by source over the last seven days`
   - `Build me a dashboard that shows open critical vulnerabilities by service and by team`
1. Review the dashboard that Bits AI creates, and edit its widgets as needed. Reports don't support some widget types, such as iframe and image widgets. For the full list, see [Unsupported widget types][9].
1. Save the dashboard if prompted.
1. On the dashboard, click {{< ui >}}Configure{{< /ui >}}, select {{< ui >}}Manage Reports{{< /ui >}}, and create a report. Then follow the steps in [Set up the report](#set-up-the-report).

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/reports
[2]: /dashboards/sharing/scheduled_reports/
[3]: /account_management/rbac/permissions/
[4]: /account_management/org_settings/#public-sharing
[5]: /integrations/slack/
[6]: /integrations/microsoft_teams/
[7]: /dashboards/sharing/scheduled_reports/#managing-reports
[8]: /bits_ai/bits_chat/
[9]: /dashboards/sharing/scheduled_reports/#unsupported-widget-types

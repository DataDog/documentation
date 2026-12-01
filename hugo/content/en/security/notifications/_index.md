---
title: Notifications
aliases:
  - /security_platform/notifications/
further_reading:
- link: "/security/notifications/rules/"
  tag: "Documentation"
  text: "Set up and configure notification rules"
- link: "/security/notifications/variables/"
  tag: "Documentation"
  text: "Learn more about notification variables to customize notifications"
- link: "/security/detection_rules/"
  tag: "Documentation"
  text: "Explore security detection rules"
- link: "https://www.datadoghq.com/blog/prioritize-security-findings-crown-jewels/"
  tag: "Blog"
  text: "Prioritize security findings with Datadog Crown Jewels"
products:
- name: Cloud SIEM
  url: /security/cloud_siem/
  icon: siem
- name: Cloud Security
  url: /security/cloud_security_management/
  icon: cloud-security-management
- name: App and API Protection
  url: /security/application_security/
  icon: app-sec
- name: Code Security
  url: /security/code_security/
  icon: security-code-security
- name: Workload Protection
  url: /security/workload_protection/
  icon: security-workload-security
---

{{< product-availability >}}

## Overview

Notifications help you keep your team informed when a finding or security signal is detected. Findings and security signals are generated when at least one case defined in a [detection rule][2] is matched over a given period of time. By promptly alerting your team, notifications ensure that immediate action can be taken to address any potential security issues, enhancing your organization's overall security posture.

## Notification types

Notifications can be set up for individual [detection rules](#detection-rules) and also more broadly with [notification rules](#notification-rules).

### Detection rules

When you [create or modify a detection rule][2], you can define the notifications that are sent. For example, you can add rule cases to determine when a detection rule triggers a security signal. 

You can also customize the notification message using Markdown and [notification variables][1]. This allows you to provide additional details about the signal by referencing its tags and event attributes. You can also add tags to the generated signal, for example, `attack:sql-injection-attempt`.

### Notification rules

Notification rules allow you to set general alerting preferences that span across multiple detection rules, findings, and signals instead of having to set up notification preferences for individual detection rules. For example, you can set up a notification rule to send a notification if any `CRITICAL` or `HIGH` severity signal is triggered. See [Notification Rules][3] for more information on setup and configuration.

## Notification channels

Notifications can be sent to individuals and teams through Slack, Jira, PagerDuty, webhooks, cases, email, and more. You can also use [dynamic routing][6] to automatically deliver finding notifications to the responsible team based on the `team` tag attached to the finding.

### Integrations

{{% notifications-integrations %}}

#### Create a webhook for security automation

You can use webhooks to send alerts to other platforms, such as SOAR. To set up a webhook:

1. Navigate to the [Webhooks][4] integration.
1. Click {{< ui >}}\+ New{{< /ui >}} in the {{< ui >}}Webhooks{{< /ui >}} section.
1. Enter a name for the webhook.
1. Enter the webhook URL.
1. In the {{< ui >}}Payload{{< /ui >}} section, select {{< ui >}}Security Signal{{< /ui >}}.
  {{< img src="security/security_signal_payload.png" alt="The webhooks signal security payload" style="width:100%;" >}}
1. See the [Webhooks integration][5] documentation for more information on adding variables, custom variables, custom headers, and encoding as a form.
1. Click {{< ui >}}Save{{< /ui >}}.

To use the webhook, add `@webhook-<WEBHOOK_NAME>` to the rule's notification section.

### Teams

{{% notifications-teams %}}

### Cases

{{% notifications-cases %}}

You can also add related signals to an existing case, instead of creating a new case for each signal. See [Group Signals into Cases][7].

### Email

{{% notifications-email %}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /security/notifications/variables/
[2]: /security/detection_rules/#creating-and-managing-detection-rules
[3]: /security/notifications/rules/
[4]: https://app.datadoghq.com/integrations/webhooks
[5]: /integrations/webhooks/
[6]: /security/notifications/rules/#dynamic-routing
[7]: /security/cloud_siem/triage_and_investigate/signal_grouping/

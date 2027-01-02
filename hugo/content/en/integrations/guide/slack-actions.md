---
title: Slack Actions
description: "Use Slack actions to manage incidents, on-call, monitors, dashboards, workflows, forms, and accounts directly from a Slack workspace with the Datadog app installed."
further_reading:
- link: "/integrations/slack/?tab=datadogforslack"
  tag: "Documentation"
  text: "Slack Integration"
---
## Overview

Slack actions are available in any Slack workspace with the Datadog App installed. Type `/dd` in the workspace to open an action tray listing all available actions. Alternatively, type the full command directly.

## Incidents
You can declare an incident, declare a test incident, or list incidents from any channel. To manage a specific incident, run its commands in the incident channel. Use `/dd inc` as an alias for `/dd incident`, and `/dd sp` as an alias for `/dd statuspage`. For details on action tray buttons and how to customize them, see [Integrate Slack with Datadog Incident Management][2].

| Command | Description|
| ------------------ | ---------- |
| `/dd inc` or `/dd incident` | Declare an incident.|
| `/dd inc test` | Declare a test incident if test incidents are enabled for the incident type. |
| `/dd inc update` or `/dd inc edit`| Update the incident's title, state, severity, and attributes.|
| `/dd inc responders`| Add responders and assign response roles. |
| `/dd inc investigate` | Trigger Bits Investigation. |
| `/dd inc summary` | Generate an AI summary of the incident that only you can see. This command is unavailable on US1-FED and US2-FED. |
| `/dd inc notify` | Notify @-handles about the incident. |
| `/dd inc list` | List active and stable incidents. |
| `/dd inc private`| Archive the current channel, create a private channel, and add all existing responders. Private incidents must be enabled. |
| `/dd inc public` | Make the incident and its timeline visible to anyone with incident-read permissions. |
| `/dd followup` | Create a new follow-up.|
| `/dd followup list`  | View and manage existing incident follow-ups. |
| `/dd statuspage` or `/dd sp` | Publish a status page notice for the incident. This command is unavailable on US1-FED and US2-FED. |
| `/dd sp update` | Update one of the incident's status page notices. This command is unavailable on US1-FED and US2-FED. |
| `/dd sp list` | View the incident's status page notices. This command is unavailable on US1-FED and US2-FED. |
| `/dd task` | Create an incident task.|
| `/dd task list` | List incident tasks.|
| `/dd shortcuts` | View Incident Actions.|

## On-Call
Use the following commands for On-Call. For more details, see [On-Call Pages][3].

| Command | Description|
| ------------------ | ---------- |
| `/dd page` | Page an on-call team.|
| `/dd shifts`| See your upcoming on-call shifts.|
| `/dd override`| Request someone to cover an on-call shift. |

## Monitors
Use the following commands for Monitors. For more information on adding Slack to monitors, see [Monitor Notifications][4].

| Command | Description|
| ------------------ | ---------- |
| `/dd monitors` | List monitors that are currently alerting.|


## Dashboard
Use the following commands for [Dashboards][5].

| Command | Description|
| ------------------ | ---------- |
| `/dd dashboard` | Share a dashboard widget to this channel.|


## Workflows
Use the following commands for Workflows. For more information on using Slack in Workflows, see [Trigger a workflow][6].

| Command | Description|
| ------------------ | ---------- |
| `/dd workflow` | Run an automation workflow.|


## Forms

{{% site-region region="gov,gov2" %}}
<div class="alert alert-warning">
The <strong>Share a Form</strong> Slack action is not supported in the {{< region-param key="dd_site_name" >}} site.
</div>
{{% /site-region %}}

Use the following commands for Forms. For more information, see [Forms][8].

| Command | Description|
| ------------------ | ---------- |
| `/dd`, then select **Share a Form** | Search for a Datadog form and share it to this channel, where recipients can fill it out in Slack or open it in Datadog. |


## Accounts
Use the following commands for [account management][7].

| Command | Description|
| ------------------ | ---------- |
| `/dd accounts` | Manage your linked Datadog accounts. |


[1]: /integrations/slack/?tab=datadogforslack
[2]: /incident_response/incident_management/setup_and_configuration/integrations/slack/#action-tray-buttons
[3]: /incident_response/on-call/pages/#through-slack
[4]: /monitors/notify/#notification-recipients
[5]: /dashboards/
[6]: /actions/workflows/trigger/#slack-triggers
[7]: /account_management/
[8]: /actions/forms/

---
title: Incident Forms
description: Prompt incident responders to fill out specific fields when they declare an incident or change its status.
---

## Overview

As an incident progresses through its lifecycle, you can guide responders to fill out fields on the incident with declaration forms and status transition forms. These forms help ensure that information about the incident is collected at the right time in the incident response process.

* Declaration forms. The declaration form is shown to responders when they declare a new incident.
* Status transition forms. These forms are shown to responders as they change the incident to a given status.

For example, you can design a declaration form to require that an Incident Commander is selected and the incident summary is filled out.

{{< img src="/incident_response/incident_management/setup_and_configuration/declaration_form.png" alt="Declare Incident modal with required Incident Commander and Summary fields below the title, incident type, and severity" style="width:70%;" >}}

Or you can create a form that requires responders to select a team and postmortem owner before an incident is resolved.

{{< img src="/incident_response/incident_management/setup_and_configuration/status_transition_form.png" alt="Status Change form prompting the user to fill out the required Teams and Postmortem Owner fields when moving an incident to Resolved" style="width:70%;" >}}

These forms would be shown to responders when they create an incident and resolve an incident in Datadog, Slack, Microsoft Teams, or Google Chat.

<div class="alert alert-info">Required fields on forms apply only to status changes made by a human. Automated status changes, such as those triggered through the API or <a href="/incident_response/incident_management/setup_and_configuration/automations">incident automations</a>, are not blocked.</div>

## Prerequisites

To set up Incident Forms, you must have the `Incident Settings Write` permission. For more information, see [Datadog Role Permissions][1].

## Configure a form

1. In Datadog, navigate to **Incidents** > [**Settings**][2].
1. Under **Incident Types**, expand an incident type to edit.
1. Click the **Forms** tab.
1. Select the status you want to configure.
1. Choose which fields appear on the form. You can add [property fields][3] and [responder roles][4]. Any field can be marked as required or optional.
1. Click **Save**.

## Declaration form

The form for an incident type's default status is its declaration form. When responders declare an incident of that type in Datadog, Slack, or Microsoft Teams, the declaration modal displays the fields from the declaration form along with the incident title and severity.

By default, every incident type starts with **Active** as its default status. The **Active** form includes an optional Incident Commander field, so the declaration modal prompts responders for a title, severity, and Incident Commander.

To customize the declaration modal for an incident type:

1. In Datadog, navigate to **Incidents** > [**Settings**][2].
1. Under **Incident Types**, expand the incident type to edit.
1. Click the **Forms** tab.
1. Select the default status for the incident type.
1. Add, remove, or reorder fields:
   - Add [property fields][3] to collect information about the incident when it's declared. Mark a field as required to block declaration until responders enter a value.
   - Add [responder roles][4] to assign responders to roles, such as Incident Commander or a custom role, when the incident is declared.
1. Click **Save**.

If you remove all fields from the declaration form, the declaration modal prompts responders only for the incident title and severity.

If you change the [default status][5] of an incident type, the form for the new default status becomes the declaration form. Review the form for the new default status to confirm that it collects the information you need at declaration.

**Note**: Required fields on the declaration form apply only to incidents declared by a human. Incidents created through the API or automations are not blocked.

[1]: /account_management/rbac/permissions/#case-and-incident-management
[2]: https://app.datadoghq.com/incidents/settings
[3]: /incident_response/incident_management/setup_and_configuration/property_fields
[4]: /incident_response/incident_management/setup_and_configuration/responder_roles
[5]: /incident_response/incident_management/setup_and_configuration/information/#add-a-custom-status

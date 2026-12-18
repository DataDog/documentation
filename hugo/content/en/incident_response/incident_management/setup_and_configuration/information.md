---
title: Information
aliases:
- /service_management/incident_management/incident_settings/information/
- /incident_response/incident_management/incident_settings/information
---

## Overview

From the [Incident Settings Information][1] page, you can customize the statuses and severities of your incidents and enable core incident capabilities, such as private incidents, test incidents, and timestamp overrides.

## Severity levels

 {{< img src="/incident_response/incident_management/setup_and_configuration/settings_info_severity_levels.png" alt="Customizable severity levels in incident settings" style="width:100%;" >}}

Use severity level settings to:

1. Define your most critical severity as `SEV-0` or `SEV-1` (defaults to `SEV-1`)
2. Customize the sub-labels of your severities (**Defaults:** Critical, High, Moderate, Low, Minor)
3. Customize the descriptions of your severities
4. Add or delete severities from the bottom of your list, with a minimum of one and a maximum of ten
5. Enable the "Unknown" severity

**Note**: If you attempt to delete a severity that is referenced in a [notification rule][2], you are prompted to confirm your decision. Choosing to proceed disables the impacted notification rules as they are no longer valid. Deleting a severity or changing the starting severity does not automatically update any [Incident Management Analytics][3] queries.

<!-- vale Datadog.words_case_insensitive = NO -->
## Lifecycle {#status-levels}
<!-- vale Datadog.words_case_insensitive = YES -->

Configure statuses for each incident type so responders can track the steps in their response. Each status belongs to one of three categories.

**Live**
: The response is in progress. For example, add **Investigating** and **Monitoring** so responders can show their progress while the incident is open.

**Resolved**
: The immediate response is complete. Follow-up work can continue after resolution.

**Completed**
: All post-incident work is complete. Use this optional category to track when follow-ups are done.

{{< img src="/incident_response/incident_management/setup_and_configuration/settings_info_lifecycle.png" alt="Investigating and Monitoring listed under the Live category in Incident Settings." style="width:100%;" >}}

### Add a custom status

You need the **Incident Settings Write** permission to configure statuses.

<!-- vale Datadog.words_case_insensitive = NO -->
1. Go to [Incident Settings][7].
2. Under **Incident Types**, select the incident type to configure.
3. On the **Information** tab, go to **Lifecycle** and click **Add Status**.
4. Enter a **Status Name** and a **Description** that tells responders when to use it.
5. Select a **Category** and a **Color**.
6. (Optional) For a **Live** status, turn on **Set As Default** to use the status when declaring new incidents of this type. The transition form for the default status becomes the incident type's [declaration form][10].
7. Click **Save**. The status appears under the selected category.
<!-- vale Datadog.words_case_insensitive = YES -->

{{< img src="/incident_response/incident_management/setup_and_configuration/add-custom-incident-status.png" alt="Add Status form with Monitoring as the status name and Live as its category." style="width:70%;" >}}

To run a workflow when an incident moves to a status, configure an [incident automation][8]. To collect required information from responders when they change the status, configure a [transition form][9].

### Manage existing statuses

Click **Reorder** to change the order of statuses within a category. If you disable a status, responders can no longer select it. Incidents already in that status keep it.

You can delete a built-in or custom status if no incidents use it. To delete the default status, first set a different **Live** status as the default. Keep at least one enabled status in each of the **Live** and **Resolved** categories.

Before disabling or deleting a status, review any [incident automations][8] that reference it. Manually update any [notification rules][2] and [Incident Management Analytics][3] queries that reference the status.

## Helper text

{{< img src="/incident_response/incident_management/setup_and_configuration/settings_info_helper_text.png" alt="Declare Incident Helper Text Settings" style="width:100%;">}}

Helper text appears alongside the [Incident Creation Modal][4] and helps your responders understand how they should define the incident.

You can use markdown in helper text to add indented lists, formatted text, and hyperlinks to other resources.

## Private incidents (incident visibility)

_Default: disabled_

An incident's **visibility** determines what users in your Datadog organization can see it. If an incident's visibility is **organization**, any user with the **Incidents Read** permission can see it. If the incident's visibility is **private**, only the incident's responders or users with the **Private Incidents Global Access** permission can see it.

On the [Datadog Incidents page][5], you can search for private incidents using the **Visibility** facet on the left. You can also add conditions around incident visibility when defining incident [notification rules][2].

### Separate security incidents from operational incidents

To handle security incidents separately from operational incidents, create a dedicated incident type for them. Each incident type has its own settings and incident automations, so you can run a workflow that applies only to security incidents.

Incident types don't have their own access controls. To restrict who can see sensitive incidents, declare them as private incidents.

### Private incidents in Slack

When you declare private incidents, Datadog creates private Slack channels instead of public channels.

If you convert an incident to private, Datadog archives the existing incident channel, creates a new private channel, and adds all existing responders to it.

To convert an incident to private in Slack, use `/datadog incident private`.

## Incident deletion

_Default: disabled_

When incident deletion is enabled for an incident type, any user with the **Incidents Write** permission can delete any incident of the incident type.

After you delete an incident, it no longer influences incident analytics, and no user can access it. Deleted incidents cannot be recovered.

## Override status timestamps

_Default: disabled_

When timestamp overrides are enabled in an incident type, any user with the **Incidents Write** permission can define timestamp overrides in any incident of that incident type.

When enabled, you can define overrides for the `declared`, `detected`, and `resolved` timestamps on an incident. To learn more, see [Incident Analytics][3].

## Test incidents

_Default: disabled_

When test incidents are enabled in an incident type, any user with the **Incidents Write** permission can declare test incidents of the incident type.

Test incidents are visually distinguished by a purple banner. By default, test incidents do not by appear in incident search, execute automations, execute notification rules, or affect analytics. The declarer can opt into these functions during declaration.

For more information, see [Using Test Incidents][6].

[1]: https://app.datadoghq.com/incidents/settings#Information
[2]: /incident_response/incident_management/setup_and_configuration/notification_rules
[3]: /incident_response/incident_management/analytics_and_reporting
[4]: /incident_response/incident_management/#from-the-incidents-page
[5]: https://app.datadoghq.com/incidents
[6]: /incident_response/incident_management/guides/test_incidents
[7]: https://app.datadoghq.com/incidents/settings
[8]: /incident_response/incident_management/setup_and_configuration/automations
[9]: /incident_response/incident_management/setup_and_configuration/transition_forms
[10]: /incident_response/incident_management/setup_and_configuration/transition_forms/#declaration-form

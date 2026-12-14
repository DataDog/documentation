---
title: Set up ServiceNow ITOM and ITSM
further_reading:
- link: "/integrations/servicenow/"
  tag: "Documentation"
  text: "ServiceNow integration"
---

ServiceNow's ITOM/ITSM integration allows you to send alerts, work items, and incidents generated in Datadog to ServiceNow as records in the Incident or Event tables. The integration relies on interim tables and transform maps.

To use the integration, follow the instructions to install it, and then configure it for each product:
1. [Configure the ServiceNow tile](#tile)
1. [Install the ITOM/ITSM integration](#install)
1. Configure the integration
   1. [Configure Datadog templated monitor notifications](#monitor-notifications)
   1. [Configure monitor templates](#monitor-templates)
   1. [Configure Datadog Work Management](#case-management)
   1. [Configure Datadog Incident Management](#incident-management)
   1. [Configure Datadog On-Call](#on-call)
1. [Customize data with transform maps](#transform-maps)

## Configure the ServiceNow tile {#tile}

Before installing the integration, ensure you have the [ServiceNow tile configured][3] with your ServiceNow instance in Datadog.

## Install the ITOM/ITSM integration {#install}

There are two ways to install the integration:
- Datadog recommends installing the latest version of the [ITOM/ITSM Integration for Datadog][1] integration from the ServiceNow store.
- Alternatively, you can download the latest Update Set ([Datadog-Snow_Update_Set_v2.9.3.xml][2]) and upload it to your ServiceNow instance manually.

    **Note**: When you preview the update set before committing it, ServiceNow may report errors such as `Could not find a table field (x_datad_datadog_...)`. These errors are expected, because the update set creates those tables when you commit it. Select all errors in the table, then use the {{< ui >}}Actions on selected rows{{< /ui >}} dropdown to choose {{< ui >}}Accept remote update{{< /ui >}}. Then click {{< ui >}}Commit Update Set{{< /ui >}}.

## Configure the integration

### Configure templated monitor notifications {#monitor-notifications}

<div class="alert alert-info">These features require ITOM/ITSM integration version 2.6.0 or newer.</div>

To configure individual ServiceNow fields with template expressions, see [Configure monitor templates](#monitor-templates).

#### Configure instance priority mapping

By default, Datadog doesn't include ServiceNow impact and urgency levels when sending events to ServiceNow. For each ServiceNow configuration, you can configure mappings between those ServiceNow levels and Datadog's Monitor Priority levels for inclusion in Datadog-generated events.

1. In Datadog, go to the [ServiceNow integration settings][4] page.
1. Go to the **Configure** tab, then the **ITOM/ITSM** tab, then the **Monitors** tab.
1. Under **Instance Priority Mapping for Templates**, open the settings for your ServiceNow instance.
1. Turn on the **Use Instance Priority Mapping** toggle.
1. Under **ServiceNow Urgency** and **ServiceNow Impact**, select the levels you want to correspond with Datadog's Monitor Priority levels. For example:
   - Impact: 4
   - Urgency: 5
1. Click **Update**.

#### Create a custom ServiceNow @-handle for monitor notifications

To create a ServiceNow record from a monitor, you need to configure an @-handle to use within the monitor notification rules or notification recipients.

1. In Datadog, go to the [ServiceNow integration settings][4] page.
1. Go to the **Configure** tab, then the **ITOM/ITSM** tab, then the **Monitors** tab.
1. Beside **Templates**, click **+ New** to create a new template.
1. Define an @-handle **Name**, **Instance**, and **Target Table** for the monitor notification to be delivered to.
1. (Optional) Set **Assignment Group**, **Business Service**, and/or **User** in the template.<br /> **Note**: If you set both an assignment group and user, the user must belong to the selected assignment group for the ServiceNow record creation to successfully complete.
1. (Optional) Expand the **Customize notification payload** section and click **Add field** to add more variables from Datadog.
1. Click **Save**.

To use the new template, add `@servicenow-<TEMPLATE_NAME>` in a monitor description. When the monitor alerts, ServiceNow also creates a corresponding record, and automatically sets it to **Resolved** when the underlying alert recovers.

{{% collapse-content title="Configure legacy monitor notifications" level="h4" expanded=false id="configure-legacy-monitor-notifications" %}}
To configure legacy monitor notifications using `@servicenow-<INSTANCE_NAME>`:

1. In Datadog, go to the [ServiceNow integration settings][4] page.
1. Go to the **Configure** tab, then the **ITOM/ITSM** tab, then the **Monitors** tab.
1. Under **Manage Legacy Monitor Notifications**, select the instance you want to configure notifications for, then select the table that legacy monitor notifications write to.
1. To validate the integration is set up correctly, add `@servicenow-<INSTANCE_NAME>` in a monitor or event notification. You can define both the `Impact` and `Urgency` values so ServiceNow can use them to calculate the incident priority. The raw data populates rows in the interim table and is forwarded to the ServiceNow table specified by the integration.
   {{< img src="integrations/guide/servicenow/servicenow-priority-field-mapping.png" alt="Example legacy monitor with defined Impact and Urgency values" style="width:100%;" >}}
1. Use [transform maps](#transform-maps) in ServiceNow to customize the transformation of the data sent to the interim tables.
1. Customize the notification payload with available Datadog variables or custom strings.

**Note**: `Impact` and `Urgency` in monitor descriptions work only for legacy monitor configurations. For templated monitors, configure instance priority mapping. The `priority` field in ServiceNow incidents is read-only, and can only be updated using [priority lookup rules][8].
{{% /collapse-content %}}

{{% collapse-content title="Templated monitor table fields and transform maps" level="h4" expanded=false id="templated-monitor-table-fields-transform-maps" %}}
`action`
: **Type**: String<br>
The action being taken on the monitor: `create`, `update`, `acknowledge`, or `resolve`

`additional_information`
: **Type**: String<br>
**ITOM Transform**: `additional_info`<br>
Formatted string containing all event details

`aggreg_key`
: **Type**: String<br>
Aggregation key representing a hash of the alerting monitor's ID

`alert_cycle_key`
: **Type**: String<br>
Key representing a hash of a single monitor's alert cycle (tracks Alert → Warn → Resolve)

`alert_id`
: **Type**: String<br>
ID of the alerting monitor

`alert_metric`
: **Type**: String<br>
**ITOM Transform**: `metric_name`<br>
Metric that triggered the alert

`alert_query`
: **Type**: String<br>
Query that triggered the alert

`alert_scope`
: **Type**: String<br>
Scope that triggered the alert

`alert_status`
: **Type**: String<br>
Current state of the alert

`alert_title`
: **Type**: String<br>
Name of the alert

`alert_transition`
: **Type**: String<br>
**ITSM Transform**: (script) -> state<br>
Alert transition state: `Triggered`, `Warn`, or `Recovered`

`assignment_group_sys_id`
: **Type**: Reference<br>
**ITSM Transform**: `assignment_group`<br>
**Reference Table**: Group<br>
ServiceNow sys_id for the templated handle's assignment group

`business_service_sys_id`
: **Type**: Reference<br>
**ITSM Transform**: `business_service`<br>
**Reference Table**: Service<br>
ServiceNow sys_id for the templated handle's business service

`custom_fields`
: **Type**: String<br>
User-configured key-value fields formatted as JSON-convertible string

`datadog_tags`
: **Type**: String<br>
Datadog tags from the alerting monitor

`description`
: **Type**: String<br>
**ITSM Transform**: `description`<br>
**ITOM Transform**: `description`<br>
Summary description of the monitor alert

`event_details`
: **Type**: String<br>
**ITSM Transform**: `work_notes`<br>
Event details with formatted, clickable links to Datadog

`event_id`
: **Type**: String<br>
Datadog ID of the event

`event_link`
: **Type**: String<br>
Link to the event created from the monitor alert

`event_msg`
: **Type**: String<br>
Message from the event

`event_title`
: **Type**: String<br>
**ITSM Transform**: `short_description`<br>
Title of the event

`event_type`
: **Type**: String<br>
**ITOM Transform**: `type`<br>
Type of event

`hostname`
: **Type**: String<br>
**ITSM Transform**: `cmdb_ci`<br>
**ITOM Transform**: `node`<br>
Host of the affected monitor

`impact`
: **Type**: Integer<br>
**ITSM Transform**: `impact`<br>
Impact value based on user-defined mapping of monitor priority

`logs_sample`
: **Type**: String<br>
Sample of relevant logs

`monitor_priority`
: **Type**: Integer<br>
**ITOM Transform**: `severity`<br>
Priority of the alerting monitor as an integer

`org_name`
: **Type**: String<br>
Name of the alerting monitor's organization

`sys_created_by`
: **Type**: String<br>
**ITSM Transform**: `caller_id`<br>
Creator of the record (usually the configured ServiceNow API account)

`ticket_state`
: **Type**: String<br>
**ITSM Transform**: `state`, (script) -> close_code, (script) -> close_notes<br>
**ITOM Transform**: (script) -> resolution_notes<br>
State of the ServiceNow record: `new` or `resolved`

`u_correlation_id`
: **Type**: String<br>
**ITSM Transform**: `correlation_id`<br>
**ITOM Transform**: `message_key`<br>
Combined alert_cycle_key and aggreg_key used to coalesce records to the same target incident

`urgency`
: **Type**: Integer<br>
**ITSM Transform**: `urgency`<br>
Urgency set from the user defined mapping on the integration tile based on monitor defined priority

`user_sys_id`
: **Type**: Reference<br>
**ITSM Transform**: `assigned_to`<br>
**Reference Table**: User <br>
sys_id from the templated handle passed in for user.

{{% /collapse-content %}}

### Configure monitor templates {#monitor-templates}

Monitor templates define the fields Datadog sends to ServiceNow when a monitor alerts and recovers. Add the template's `@servicenow-<TEMPLATE_NAME>` handle to a monitor notification message to send notifications to the Incident or Event table. Incident templates update the same incident on recovery. Event templates send recovery notifications to the Event table using the configured field mappings.

#### Prerequisites

Before creating a template:

- [Configure the ServiceNow tile][3] with your ServiceNow instance.
- Install [Datadog Update Set v2.9.3][2] or later on the ServiceNow instance.
- To list table fields and validate field values in the template editor, grant the integration user, or the OAuth application's user, the `x_datad_datadog.table_schema_api` role. Without this role, enter field names manually. Datadog doesn't validate fields entered this way.

#### Create a monitor template

1. In Datadog, open the [ServiceNow integration settings][4], select your instance, and go to **Monitors**.
1. Beside **Monitor Templates**, click **+**.
1. Enter a **Template name**. This name becomes the `@servicenow-<TEMPLATE_NAME>` handle.
1. Choose a **Target Table**:
   - **Incident (ITSM)**: Writes through the ITSM Template import table (`x_datad_datadog_itsm_template`).
   - **Event (ITOM)**: Writes through the ITOM Template import table (`x_datad_datadog_itom_template`).
1. Review the **Field Mappings**. For each row, select a ServiceNow field and set its **Value** to a static value, a ServiceNow record, or a [template expression](#monitor-template-variables). Type `{{` to see available variables, or expand **Available variables**.
1. (Optional) Click **Add field** to map additional fields, including custom fields such as `u_incident_type`.
1. Click **Save**.

For reference fields, search for users (`sys_user`), groups (`sys_user_group`), and business services (`cmdb_ci_service`) by name. Datadog stores the selected record's `sys_id`. For other reference fields, enter a `sys_id` or a template expression.

#### Default field mappings

A template starts with the following mappings. You can edit or remove any default mapping.

{{% collapse-content title="Incident table defaults" level="h5" expanded=false id="monitor-template-incident-defaults" %}}

| ServiceNow field | Value |
| ---------------- | ----- |
| `short_description` | `{{ event.title }}` |
| `description` | `{{ event.plain_text }}` |
| `work_notes` | `{{ event.text }}` |
| `cmdb_ci` | `{{ event.host.name }}` |
| `state` | **New (1)** on alert; **Resolved (6)** on alert recovery |
| `close_code` | `Resolved by caller` on alert recovery |
| `close_notes` | `Closed by Datadog` on alert recovery |

{{% /collapse-content %}}

{{% collapse-content title="Event table defaults" level="h5" expanded=false id="monitor-template-event-defaults" %}}

| ServiceNow field | Value |
| ---------------- | ----- |
| `description` | `{{ event.plain_text }}` |
| `additional_info` | `{{ event.text }}` |
| `message_key` | `{{ event.id }}` |
| `node` | `{{ event.host.name }}` |
| `metric_name` | `{{ event.metric }}` |
| `type` | `{{ event.alert_type }}` |

Recovery notifications use these same mappings, with values from the recovery event. The default template does not include a `severity` mapping to clear a ServiceNow alert.

{{% /collapse-content %}}

For Incident templates, Datadog also manages the following fields:

- `urgency` and `impact`: Set through [priority mapping](#monitor-template-priority-mapping). Click **Edit** in **Priority mapping** to change these values.
- `assignment_group`: Set from the monitor's Datadog team through the ServiceNow Teams data source. To set a fixed assignment group, click **Override**. Also use **Override** if the data source isn't connected or the monitor has no team.
- `caller_id`: Set to the integration user.

#### Use template variables {#monitor-template-variables}

Use `{{ }}` expressions in field values to include data from the monitor event. Combine variables with static text, for example, `[{{ event.monitor.name }}] {{ event.title }}`.

Access list values by position, for example, `{{ event.tags[0] }}`. For `key:value` items in `event.tags`, `event.group_tag`, and `event.monitor_groups`, you can also use key access, for example, `{{ event.tags["env"] }}`. If a key has multiple values, Datadog uses the last value. The `event.display_logs_sample.rows` list supports position access only.

{{% collapse-content title="Available template variables" level="h5" expanded=false id="available-monitor-template-variables" %}}

**Event**

| Variable | Description |
| -------- | ----------- |
| `event.id` | Unique ID of the event. |
| `event.title` | Event title or subject line. |
| `event.text` | Event message, including formatting and links. |
| `event.plain_text` | Event message without formatting, links, or images. |
| `event.alert_type` | Alert status, such as `error`, `warning`, `success`, or `recovery`. |
| `event.date` | Time of the event, as a UNIX timestamp in milliseconds. |
| `event.source_type_name` | Name of the event source type. |
| `event.tags` | Tags applied to the event. |
| `event.host.name` | Host associated with the event, if any. |
| `event.metric` | Metric the monitor evaluated, if applicable. |
| `event.alert_url` | Relative URL of the alert in Datadog. |
| `event.snap_url` | URL of the alert's graph snapshot, if any. |
| `event.alert_cycle_key` | ID shared by all notifications in an alert cycle, from trigger through recovery. |

**Monitor**

| Variable | Description |
| -------- | ----------- |
| `event.monitor.id` | Monitor ID. |
| `event.monitor.name` | Monitor name with template variables rendered. |
| `event.monitor.query` | Monitor query. |
| `event.monitor.type` | Monitor type, such as `metric alert` or `log alert`. |
| `event.monitor.priority` | Monitor priority, typically 1 through 5. |

**Groups**

| Variable | Description |
| -------- | ----------- |
| `event.group_tag` | Group tags for the alert instance, such as `["env:prod", "region:us"]`. |
| `event.monitor_groups` | Deduplicated and sorted group-by tags for the monitor. Empty for an ungrouped monitor. |
| `event.group_transition_type` | Group transition type: `no_grouping`, `grouping_alert`, or `grouping_nodata`. |

**State and transition**

| Variable | Description |
| -------- | ----------- |
| `event.transition.trans_type` | Transition type: `alert`, `warn`, `no data`, `recovery`, `warning recovery`, `alert recovery`, `renotify`, `noop`, or `unknown`. |
| `event.transition.trans_name` | Transition name, such as `Alert Triggered`. |
| `event.states.source_state` | Previous monitor state: `Alert`, `Ignored`, `No Data`, `OK`, `Skipped`, `Unknown`, or `Warn`. |
| `event.states.dest_state` | Destination monitor state, using the same values as `event.states.source_state`. |

**Evaluation**

| Variable | Description |
| -------- | ----------- |
| `event.evaluation_start_ts` | Start of the evaluation window, as a UNIX timestamp in milliseconds. |
| `event.evaluation_end_ts` | End of the evaluation window, as a UNIX timestamp in milliseconds. |
| `event.result_ts` | UNIX timestamp of the evaluation result. |

**Logs**

| Variable | Description |
| -------- | ----------- |
| `event.logs.link` | URL of the logs for the result. |
| `event.display_logs_sample.rows` | Log sample rows, if any. Each row contains `items` (column values) and `message` (the raw log message). |

**Test notifications**

| Variable | Description |
| -------- | ----------- |
| `event.usertest_payload.user_name` | Name of the user who sent the test notification, if any. |
| `event.usertest_payload.user_email` | Email of the user who sent the test notification, if any. |

{{% /collapse-content %}}

#### Map choices to ServiceNow values

For variables with a fixed set of choices, such as `event.transition.trans_type`, `event.alert_type`, `event.monitor.priority`, and monitor states, map each choice to a ServiceNow value. For example, the default `state` mapping sends `1` for `alert` and `6` for `alert recovery`.

Choices without a mapping use the **Any other value** row. This row sends no value unless you configure one.

#### Map monitor priority to urgency and impact {#monitor-template-priority-mapping}

1. On the instance's **Monitors** page, open **Priority Mapping**.
1. Turn on **Use Instance Priority Mapping**.
1. For each **Monitor Priority**, select an **SN Urgency** and an **SN Impact**. Configure rows **P1 (Critical)** through **P5 (Info)**. Use **Not Defined** for monitors without a priority.

ServiceNow calculates incident priority from urgency and impact. If you turn off priority mapping, Datadog sends no urgency or impact values. Priority mapping applies only to the Incident table.

#### Use and test a monitor template

Add `@servicenow-<TEMPLATE_NAME>` to the monitor notification message. When the monitor alerts, Datadog sends the mapped fields to ServiceNow. For Incident templates, recovery notifications update the same incident, and the default mappings resolve it. For Event templates, recovery notifications use the [Event table mappings](#monitor-template-event-defaults).

To test a saved template:

1. Save any changes in the template editor, then click **Test notification**.
1. Choose a **Monitor** and one or more **Monitor States**: **Alert** and **Alert Recovery**.
1. (Optional) Select a group under **For group**.
1. Click **Run Test**.

For Incident templates, a test recovery links to the preceding test alert and updates the incident created by that alert. Datadog warns you if the selected monitor also notifies other targets.

#### Read custom fields in a transform map

The included transform maps apply custom field mappings to the target Incident or Event table. Enter bare field names, such as `u_incident_type`, in the template.

To customize a transform map, read the import table's `custom_field_1` through `custom_field_15` columns. Each populated column contains a JSON object with `target_field`, `type`, and `value`. For example, use `JSON.parse(source.getValue('custom_field_1'))` to read the first custom field mapping.

#### Limits

- Each Incident or Event template supports up to 15 custom field mappings. Default fields don't count toward this limit.
- Only monitor notifications are supported.
- Record search supports users, groups, and business services. For other reference fields, enter a `sys_id` or a template expression.

### Configure Datadog Work Management {#case-management}

{{% site-region region="gov2" %}}
<div class="alert alert-warning">
Work Management integration is not supported in the {{< region-param key=dd_datacenter code="true" >}} site.
</div>
{{% /site-region %}}

Send work items from Datadog to the Datadog Cases ITSM table in ServiceNow. ServiceNow stores incoming records and uses the installed update set to transform the records in the Incident table. Datadog doesn't support custom payloads for this table.

<div class="alert alert-info">The user configuring the settings in ServiceNow must have both the <code>x_datad_datadog.user</code> and <code>admin</code> roles.</a></div>

1. In Datadog, go to the [ServiceNow integration settings][4] page.
1. Go to the **Configure** tab, then the **ITOM/ITSM** tab, then the **Work Management** tab.
1. Under **Sync ServiceNow with Work Management**, open the settings for your ServiceNow instance.
1. Beside **Case Table**, choose to send work items to **Datadog Cases ITSM**. **Note**: ITOM is not supported for Work Management.
1. Navigate to the [**Work Management > Settings**][5] page and expand your project. Then set up the ServiceNow integration for that project.

For step-by-step setup instructions, see [Work Management notifications and integrations][6].

### Configure Datadog Incident Management {#incident-management}

The Datadog ServiceNow integration allows you to create incidents in ServiceNow from Datadog incidents and [sync data bidirectionally](#sync-bidirectionally) between the two platforms. This integration with Datadog Incident Management provides improved visibility, automatic bidirectional sync of the incident's state, severity, and any status updates, and support for your existing ServiceNow workflows.

After installing the integration, in Datadog, go to the [Integration Settings][9] page. Click the **ServiceNow** tile to configure ServiceNow incident creation.

For step-by-step setup instructions, see [Integrate ServiceNow with Datadog Incident Management][12].

### Configure Datadog On-Call {#on-call}

Use this integration to create a ServiceNow incident when a Datadog On-Call Page triggers, and to create a Datadog On-Call Page from a ServiceNow record.

<div class="alert alert-info">The integration with Datadog On-Call requires ITOM/ITSM integration version 2.9.3 or newer.</div>

1. In Datadog, go to **Incident Response** > **On-Call** > **Settings** and select **Integrations**.
1. Click **ServiceNow**, then click **Add Connection** and configure the connection to your ServiceNow instance.
1. Open a team's [routing rules][13] and add a rule that creates a ServiceNow incident when an On-Call Page triggers.
1. (Optional) To create a Datadog On-Call Page from ServiceNow, see [Create a Datadog On-Call Page from ServiceNow](#create-on-call-page).

For step-by-step setup instructions, see [Integrate ServiceNow with Datadog On-Call][14].

## Sync data bidirectionally between ServiceNow and Datadog {#sync-bidirectionally}

In ServiceNow, you can sync state, impact, and urgency bidirectionally with both Work Management and Incident Management.

**Note**: Data only syncs from ServiceNow back to Datadog if the change is made by a user with the ITIL role who is **not** the user configured in the ServiceNow integration tile in Datadog.

1. In Datadog, follow the instructions to [create a service account application key][7].<br />**Note**: Datadog recommends creating this key instead of using a personal one, which risks breaking the ServiceNow sync if the user's account is deactivated or if their permissions change.
1. In ServiceNow, click the globe icon in the top-right corner, then make sure the **Application Scope** is set to **ITOM/ITSM Integration for Datadog**.
1. In the top-left navigation menu, click **All**.
1. Type **ITOM/ITSM Integration for Datadog** in the filter.
1. Click the **Configuration** link from the filtered results, then enter the required settings:
   1. Select your **Datadog Data Center**.
   1. Paste in your **Datadog API Key**.
   1. Paste in your **Service Account Application Key** you created.
   1. Check the **Enabled** box.
1. Click **Save**.
1. (Optional) If you have ITOM/ITSM integration version 2.7.0 or newer, you can use information from correlated alerts to populate values in ServiceNow.<br /> Instructions on how to do so can be found below under **Transform correlated alert data**.

## Customize data with transform maps {#transform-maps}

The ServiceNow integration writes from Datadog to interim tables, which transform to records in ServiceNow. For any customizations (for example, [custom field mappings](#custom-field-mappings)), you can extend the transform maps to specify what fields you want to map to from Datadog to ServiceNow.

## Additional configuration options

{{% collapse-content title="Create custom field mappings in ServiceNow" level="h3" expanded=false id="custom-field-mappings" %}}
To create a custom field mapping in ServiceNow:

1. Click one of the tables (for example, **Datadog Monitors ITSM Tables**), and scroll to the bottom of the record to see the link for the associated transform map.
1. Click on the name of the transform map to view the record:
   {{< img src="integrations/guide/servicenow/servicenow-click-transform-map.png" alt="ServiceNow Table Transform Map showing the Datadog Incident Transform that maps the Datadog Incident Table to the Incident table." style="width:100%;" >}}
   At the top are two important fields on the Transform record: <code>Source table</code> and <code>Target table</code>:
   {{< img src="integrations/guide/servicenow/servicenow-source-target-fields.png" alt="Datadog Incident Transform map in ServiceNow showing the source table Datadog Incident Table mapped to the target table Incident [incident]" style="width:100%;" >}}
1. Click **New**:
   {{< img src="integrations/guide/servicenow/servicenow-click-new.png" alt="Field Maps tab in ServiceNow showing source and target field mappings for the Datadog Incident Transform. A pink arrow points to the New button used to add a new field map." style="width:100%;" >}}
1. Select the source and target fields for one to one mappings:
   {{< img src="integrations/guide/servicenow/servicenow-select-source-target.png" alt="ServiceNow Field Map configuration showing the source field PRIORITY mapped to the target field Severity in the Datadog Incident Transform map" style="width:100%;" >}}
   Or check the <strong>Use source script</strong> box and define transformations:
   {{< img src="integrations/guide/servicenow/servicenow-script-example.png" alt="ServiceNow Field Map script in the Datadog Incident Transform showing a source script that maps source.priority values to numerical severity levels for the Priority field in the Incident table." style="width:100%;" >}}

To map custom fields in the integration tile, you can use the following script for either the Datadog Monitors ITOM and Datadog Monitors ITSM Transform maps. In this example, the field `my_field` is defined as a custom field in the integration tile:

```
answer = (function transformEntry(source)
{
    var additional_info = JSON.parse(source.additional_info);
    return additional_info.my_field;
})(source);
```

**Notes**:
- The source is the import set table you selected (in this example, Datadog Monitors ITSM Tables) and the target is your actual incident table (or event table) where events are stored.
- The field mappings are at the bottom of the record. Some basic mappings are included. This is where you select the fields to include, define the format, and select the target fields in your ServiceNow instance.
{{% /collapse-content %}}

{{% collapse-content title="Transform correlated alert data" level="h3" expanded=false id="transform-correlated-alert-data" %}}
To use information from correlated alerts to populate values in ServiceNow, add a new onBefore transform script under the Datadog Cases ITSM/ITOM table transform map.

To populate data into the ServiceNow incident, you have to modify your script to parse data that has been sent from Datadog and stored in the EM Correlated Alert column, and specify which fields in the incident you want to send the parsed data to. Below is a sample script that you can customize for your needs:

```
(function runTransformScript(source, map, log, target /*undefined onStart*/ ) {
    // We do not need to process non-correlated-alert events
    if (!source.em_correlated_alert_id) {
        return;
    }

    // Create a GlideRecord for the table
    var gr = new GlideRecord('x_datad_datadog_case_incident_table');
    gr.addQuery('case_id', source.case_id);
    gr.addNotNullQuery('em_correlated_alert_id');
    gr.orderByDesc('sys_created_on');
    gr.query();

    // Ensure we process each alert_id only once
    var seenAlert = {};

    // Add relevant correlated alert fields here
    var alertNames = [];


    // Loop through list of correlated_alerts associated with the same case_id
    while (gr.next()) {
        var emAlertId = gr.getValue('em_correlated_alert_id');

        if (!seenAlert.hasOwnProperty(emAlertId)) {
            seenAlert[emAlertId] = true;
            var changeType = gr.getValue('em_change_type');
            if (changeType == "added") {
                var correlatedAlert = gr.getValue("em_correlated_alert");
                var jsonAlert = JSON.parse(correlatedAlert);

                // Get relevant fields from the JSON event
                var alertName = jsonAlert['alert_message'];
                alertNames.push(alertName);
            }
        }
    }

    // Set the corresponding value on the incident table
    // target.impact = 1;

})(source, map, log, target);
```

{{% /collapse-content %}}

{{% collapse-content title="Create a Datadog On-Call Page from ServiceNow" level="h3" expanded=false id="create-on-call-page" %}}
To create a Datadog On-Call Page from a ServiceNow record, add a business rule in ServiceNow that calls the `PublishOnCallPage` script include.

Before you start, complete [Sync data bidirectionally](#sync-bidirectionally). The script include uses the credentials from the **Configuration** record you create in that section.

**Note**: If the Datadog application key in that **Configuration** record is a scoped application key, it must include the `on_call_page` and `built_in_features` authorization scopes.

`PublishOnCallPage` takes three arguments, in order:

| Argument | Required | Description |
| -------- | -------- | ----------- |
| Target type | Yes | The type of target to page: `team_handle`, `team_id`, or `user_id`. |
| Target identifier | Yes | The identifier of the target, matching the target type: the team's handle, the team's ID, or the user's ID. |
| Urgency | No | The urgency of the page: `high` or `low`. Defaults to `high`. |

In the following example, the business rule pages the Datadog user with the ID `<USER_ID>` at high urgency:

```javascript
(function executeRule(current, previous /* null when async */) {
    new PublishOnCallPage(
        "user_id",
        "<USER_ID>",
        "high"
    ).execute(current);
})(current, previous);
```
{{% /collapse-content %}}

## Troubleshooting

{{% collapse-content title="Error message in your Datadog integration" level="h3" expanded=false id="troubleshooting-error-messages" %}}
If you get an error message in your Datadog integration tile, or an `Error while trying to post to your ServiceNow instance` notification:
- Verify only the subdomain was used when entering your instance name.
- Verify the user you created has the required permissions.
- Verify the username and password are correct.
{{% /collapse-content %}}

{{% collapse-content title="No ticket created" level="h3" expanded=false id="troubleshooting-no-ticket" %}}
If the integration is configured and an alert triggered, but no ticket is created:
- Confirm that the interim table is populated. If so, the issue is with mappings and transformations. You can debug your mappings and scripts further by navigating to **Transform Errors** in ServiceNow.
- Confirm that you're working with the interim table you specified in the tile.

The ServiceNow user needs `rest_service` and `x_datad_datadog.user` roles so that it can access the import tables. If you're using the legacy way of sending notifications directly to either the Incident table or Event table, you need the permissions `itil` and `evt_mgmt_integration`.
{{% /collapse-content %}}

{{% collapse-content title="No updates from ServiceNow to Datadog" level="h3" expanded=false id="troubleshooting-no-updates" %}}
If you're seeing updates from Datadog Work Management to ServiceNow, but not seeing updates from ServiceNow to Datadog, this is expected behavior for ServiceNow ITOM. Bidirectional syncing with Work Management is only supported for ServiceNow ITSM.
{{% /collapse-content %}}

{{% collapse-content title="Monitors duplicating incidents" level="h3" expanded=false id="troubleshooting-monitors-duplicating-incidents" %}}
If a monitor is reopening the same incident instead of creating a new one for each warning, ensure it is not set as a simple alert. Convert the monitor to a [multi-alert][11] by grouping it using a tag in the metric. This way, each alert will trigger a separate incident.
{{% /collapse-content %}}

Need additional help? Contact [Datadog support][10].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://store.servicenow.com/store/app/e0e963a21b246a50a85b16db234bcb67
[2]: /resources/xml/Datadog-Snow_Update_Set_v2.9.3.xml
[3]: /integrations/servicenow/#configure-the-servicenow-tile-in-datadog
[4]: https://app.datadoghq.com/integrations?integrationId=servicenow
[5]: https://app.datadoghq.com/work/settings
[6]: /incident_response/work_management/notifications_integrations/#servicenow
[7]: /account_management/org_settings/service_accounts/#create-or-revoke-application-keys
[8]: https://docs.servicenow.com/en-US/bundle/sandiego-it-service-management/page/product/incident-management/task/def-prio-lookup-rules.html
[9]: https://app.datadoghq.com/incidents/settings?section=integrations
[10]: /help/
[11]: /monitors/configuration/?tab=thresholdalert#multi-alert
[12]: /incident_response/incident_management/integrations/servicenow
[13]: /incident_response/on-call/routing_rules/
[14]: /incident_response/on-call/integrations/servicenow/

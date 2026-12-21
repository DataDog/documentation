---
title: Cross-Organization Visibility
description: Share data and perform queries between different organizations in the same account.
algolia:
  tags: ["cross org", "cross-org", "cross organization"]
---

## Overview

Some companies rely on multiple Datadog [organizations][1] to separate data for compliance or other reasons.

Cross-organization visibility allows customers to share data between different organizations in the same account, and show insights from multiple organizations in one place.

This document explains:
- What cross-organization visibility [enables](#capabilities)
- How to [share](#create-a-connection) data across your organizations
- How to create a [Dashboard and Notebook widget](#create-a-widget-with-cross-organization-data) or [API query](#in-the-api) with data from your other organizations

## Capabilities

### Organization connection

A _source_ organization exposes data to a _destination_ organization through an _organization connection_. A source organization can have multiple destinations, and a destination organization can have multiple sources.

The following limitations apply to organization connections:
- The source and destination organizations must be in the same [account][1]
- The source and destination organizations must be in the same [site][11].
- Pro organizations can share with a maximum of 5 other organizations. Enterprise organizations have no limit. Organizations on other plans, such as Free, Trial, and Startup plans, cannot share with other organizations.

**Note**: After the connection is established, the destination organization can query the source organization's data in the same ways it can query its own data. This means that the source organization's data—including sensitive data—may be queried and displayed as permitted by the _destination organization's_ access-control and other settings. This may include, for example, the destination organization's ability to create [public Dashboards][10] using the source organization's data even if the source organization's own settings do not permit the creation of public Dashboards.

After you set up an organization connection, the exposed data is still stored in the source organization and does not move to the destination. Instead, the destination organization queries the data from the source. Connections do not duplicate the data, and do not incur extra charges. The destination organization can query source data from any time range supported by the source data, including prior to the date of the creation of the connection. If you remove the connection, the destination can no longer access any data from the source and any queries or Dashboards created from the source organization's data may no longer function.

### Scope

Cross-organization visibility supports the following telemetry in [Dashboard and Notebook widgets][2]:
* Metrics (all types supported, including [custom metrics][3], [trace metrics][4], and [metrics generated from logs][5])
* Logs
* CI Visibility pipelines
* Test Optimization tests
* Audit Trail

## Configure connections

### List connections

To browse connections, navigate to the [cross-organization visibility page][6] in Organization Settings. The table lists all of your cross-organization connections.

### Create a connection

Creating a cross-organization connection allows you to query data from the source organization in the destination organization.

<div class="alert alert-info">Datadog recommends using a <a href="/account_management/org_settings/service_accounts/">service account</a> to create and manage cross-organization connections. Connections are tied to their creator's account: if the creator's account is deactivated, the connection is deleted, which can interrupt data flow. Service accounts are not tied to individual users and avoid this operational risk. Service account application keys can also be used with the <a href="/account_management/org_settings/cross_org_visibility_api/">Cross-Org Connections API</a> to create and manage connections programmatically.</div>

1. Make sure you are signed in to the _source_ organization that contains the data you want to expose.
1. On the [cross-organization visibility page][6], click {{< ui >}}New Connection{{< /ui >}}. The {{< ui >}}New Connection{{< /ui >}} dialog box appears.
1. In the drop-down menu, select the _destination_ organization where you want to see the data.
1. Click {{< ui >}}Connect{{< /ui >}}.

### Update a connection

Updating an existing cross-organization connection allows you to change the data types that are shared from the source organization in the destination organization.

1. Make sure you are signed in to the _source_ organization of the existing connection.
1. Hover over the connection you wish to update. A pencil ({{< ui >}}Edit{{< /ui >}}) icon appears on the right.
1. Click the pencil ({{< ui >}}Edit{{< /ui >}}) icon on the connection you wish to update. The {{< ui >}}Edit Connection{{< /ui >}} dialog box appears.
1. Select the checkboxes for the data types you wish to include.
1. Click {{< ui >}}Save{{< /ui >}}.

### Delete a connection

Deleting a connection stops the destination organization from querying the source organization's data.

1. Navigate to the [cross-organization visibility page][6] in Organization Settings.
1. Hover over the connection you wish to delete. A trash can ({{< ui >}}Delete{{< /ui >}}) icon appears on the right.
1. Click the trash can ({{< ui >}}Delete{{< /ui >}}) icon on the connection you wish to delete. The {{< ui >}}Are you sure?{{< /ui >}} prompt appears.
1. Click {{< ui >}}Delete{{< /ui >}}.

### Manage connections with the API

To configure connections using the API, see the [cross-organizations connections API][7].

### Manage connections with Terraform

You can use the [`datadog_org_connection`][16] resource to configure cross-organization connections with Terraform. The `datadog_org_connection` resource is available in version 3.75.0 and later of the Datadog Terraform provider.

To create a cross-organization connection with Terraform:

1. Configure the Datadog Terraform provider with an API key and application key from the _source_ organization.
1. Add the `datadog_org_connection` resource with the following arguments:
   - `sink_org_id`: The UUID of the destination organization. Get the UUID from the [Organizations endpoint][9].
   - `connection_types`: The data types to share with the destination organization. For example, `metrics` and `logs`. For the full list of supported values, see [Create Org Connection][17] in the API reference.

   For example:

   {{< code-block lang="hcl" >}}
resource "datadog_org_connection" "example" {
  sink_org_id      = "<DESTINATION_ORG_UUID>"
  connection_types = ["metrics", "logs"]
}
{{< /code-block >}}

## Create a widget with cross-organization data

Cross-organization [Dashboard and Notebook widgets][2] are available for Datadog organizations that exist as a _destination_ organization for at least one [connection](#configure-connections).

Each query in a widget can display data from a single organization. You can combine queries into a cross-organization formula query.

### In the UI

Dashboard and Notebook widgets allow you to create cross-organization queries when the following conditions are met:

- You have cross-organization visibility enabled in your organization
- At least one connection exists where the current organization is the destination

If the previous conditions are true, an organization drop-down selector appears between the drop-down menus for data type and metric name. Use the organization drop-down selector to choose a source organization for your query.

The following screenshot shows an example of a cross-organization formula query. The widget graphs the number of ingested events per service. To get the total number of events, the cross-organization formula query sums the data from organization A (in the query **a**) and organization B (in the query **b**).

{{< img src="account_management/org_settings/cross_org_visibility/cross_org_query-1.png" alt="Screenshot showing configuration of a Dashboard widget with a cross-organization query" >}}

### In the API

<div class="alert alert-info">
You can manage a dashboard containing widgets with cross-org queries through the <a href="https://registry.terraform.io/providers/DataDog/datadog/latest/docs">Datadog Terraform Provider</a> by exporting the dashboard to JSON.
</div>

You can include cross-organization data in Dashboard and Notebook widget JSON with the `cross_org_uuids` field. The same field is available in the Metrics API formula query endpoints:
- [Query timeseries data across multiple products][8]
- [Query scalar data across multiple products][15]

When you define a widget in the Dashboard API or send a Metrics API formula query request, use the `cross_org_uuids` parameter in each query object. The parameter identifies the source organization in a cross-organization query.

The `cross_org_uuids` parameter is optional. If you omit `cross_org_uuids`, the query runs on the same organization in which you defined the widget.

### Example JSON widget definition

{{< highlight json "hl_lines=21 27" >}}
{
    "viz": "timeseries",
    "requests": [
        {
            "style": {
                "palette": "dog_classic",
                "type": "solid",
                "width": "normal"
            },
            "type": "line",
            "formulas": [
                {
                    "formula": "query2 + query1"
                }
            ],
            "queries": [
                {
                    "name": "query2",
                    "data_source": "metrics",
                    "query": "sum:datadog.estimated_usage.events.ingested_events{env:prod} by {service}.as_count()",
                    "cross_org_uuids": ["6434abde-xxxx-yyyy-zzzz-da7ad0900001"]
                },
                {
                    "name": "query1",
                    "data_source": "metrics",
                    "query": "sum:datadog.estimated_usage.events.ingested_events{env:prod} by {service}.as_count()",
                    "cross_org_uuids": ["74edde28-xxxx-yyyy-zzzz-da7ad0900001"]
                }
            ],
            "response_format": "timeseries"
        }
    ]
}
{{< /highlight >}}

Note the `cross_org_uuids` parameter in the JSON widget definition payload.
- This parameter is optional. If omitted, the query runs on the organization on which the widget is defined.
- Use the UUID of the organization on which the query runs. To find it, call the [List your managed organizations][9] endpoint and use the organization's `id` value from the `included` array. Don't use the `public_id` value.
- Though this parameter accepts an array, the array must contain only one element. Adding multiple elements to the `cross_org_uuids` array results in a 400 error.

## Permissions
By default, only users attached to roles with the _Org Connection Read_ permission can see the list of cross-organization connections. Users attached to roles with the _Org Connection Write_ permission can create and delete cross-organization connections.

### Granular access controls
Use [granular access controls][12] to limit the teams, roles, or users that can edit or query a cross-organization connection. These access controls govern:
- From the source organization: who can edit the connection.
- From the destination organization: who can view the shared data, and who can edit the connection.

Connections from the source org inherit the data access permissions of the connection's creator. If the creator is restricted from seeing any data by [Data Access Control][13] or [Log Restriction Queries][14], this data is not accessible from the destination org. If the creator's account is deactivated, the connection is deleted. This interrupts data flow but does not create a security risk: deleting a connection does not lift access restrictions.

**Note:** Connections created from HIPAA-enabled organizations may allow the sharing of protected health information (PHI) to destination organizations. Customers are responsible for any sensitive data transferred, including PHI.

1. Navigate to the [cross-organization visibility page][6] in Organization Settings.
1. Hover over the cross-organization connection on which you would like to set granular permissions. {{< ui >}}Permissions{{< /ui >}} and {{< ui >}}Delete{{< /ui >}} icons appear on the right.
1. Click on the padlock ({{< ui >}}Permissions{{< /ui >}}) icon.
1. Select {{< ui >}}Restrict Access{{< /ui >}}.
1. The dialog box updates to show that members of your organization have {{< ui >}}Viewer{{< /ui >}} access by default.
1. Use the dropdown to select one or more teams, roles, or users that may edit the cross-organization connection.
1. Click {{< ui >}}Add{{< /ui >}}.
1. The dialog box updates to show that the role you selected has the {{< ui >}}Editor{{< /ui >}} permission.
1. Click {{< ui >}}Save{{< /ui >}}.

**Note**: To maintain your edit access to the cross-organization connection, the system requires you to include at least one role or team that you are a member of before saving.

To restore general access to a cross-organization connection with restricted access, follow the steps below:

1. In the cross-organization visibility page, hover over the cross-organization connection you would like to restore general access to. {{< ui >}}Permissions{{< /ui >}} and {{< ui >}}Delete{{< /ui >}} icons appear on the right.
1. Click on the padlock ({{< ui >}}Permissions{{< /ui >}}) icon.
1. Click {{< ui >}}Restore Full Access{{< /ui >}}.
1. Click {{< ui >}}Save{{< /ui >}}.

[1]: /account_management/multi_organization/
[2]: /dashboards/widgets
[3]: /metrics/custom_metrics/#overview
[4]: /tracing/metrics/metrics_namespace/
[5]: /logs/log_configuration/logs_to_metrics/
[6]: https://app.datadoghq.com/organization-settings/cross-org-visibility
[7]: /account_management/org_settings/cross_org_visibility_api
[8]: /api/latest/metrics/#query-timeseries-data-across-multiple-products
[9]: /api/latest/organizations/#list-your-managed-organizations
[10]: /dashboards/sharing/shared_dashboards/#public-shared-dashboards
[11]: /getting_started/site
[12]: /account_management/rbac/granular_access
[13]: /account_management/rbac/data_access/
[14]: /logs/guide/logs-rbac-permissions/?tab=ui#create-a-restriction-query
[15]: /api/latest/metrics/#query-scalar-data-across-multiple-products
[16]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/org_connection
[17]: /api/latest/org-connections/#create-org-connection

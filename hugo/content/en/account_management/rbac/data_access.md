---
title: Data Access Control
description: Define a Restricted Dataset for access control
is_public: true
further_reading:
    - link: '/data_security/'
      tag: 'Documentation'
      text: 'Reducing Data Related Risks'
---

## Overview

Your data in Datadog may contain sensitive data, and should be handled carefully. If you are ingesting sensitive data into Datadog, Data Access Control enables administrators and access managers within a Datadog organization to regulate access to this data. Use Data Access Control to identify sensitive data with a query and restrict access to only specific [Teams][1], [Roles][2], or supported [Bits AI agents](#agents).

When you define a _Restricted Dataset_, any data within the boundary of that dataset is restricted. Data outside of any Restricted Dataset remains unrestricted and accessible to users with appropriate permissions. Data Access Control provides an intuitive interface that allows access managers to grant only permitted users access to sensitive data enclosed within the datasets.

## Prerequisites

### Configure access controls

Data Access Control builds on your organization's existing Datadog access control configuration. Set up [Access Controls][3] first before configuring Data Access Control.

### Tag incoming data

Data Access Control relies on tags and attributes in your data that can be used to define an access boundary. If you do not have tags defined, consider [Getting Started with Tags][4] before configuring Data Access Control.

## Configure data access

Data Access Control allows you to create a Restricted Dataset, specifying data that only designated teams, roles, or agents can access.

To view all of your Restricted Datasets, navigate to [Organization Settings][6]. In the left pane, under the {{< ui >}}Access{{< /ui >}} heading, select [Access Control][7]. This action opens the {{< ui >}}Data Access Control{{< /ui >}} tab, which has three sections:

- {{< ui >}}Restricted Datasets{{< /ui >}}: The Restricted Datasets in your organization, with the teams or roles that can access each one and the data it covers.
- {{< ui >}}Unrestricted User Groups{{< /ui >}}: The teams and roles with [unrestricted access](#unrestricted-user-groups) to a telemetry type.
- {{< ui >}}Data Hidden by Default{{< /ui >}}: The telemetry types where [data outside a Restricted Dataset](#strict-mode) is hidden by default.

### Create a Restricted Dataset

You can create up to 100 Restricted Datasets on the Enterprise plan and up to 10 on other plans. Enterprise customers that set a telemetry type to [Restricted](#strict-mode) can create up to 1,000 Restricted Datasets.

To create a Restricted Dataset:

1. Log in as a user with the Datadog Admin role, or with a role that has the [`user_access_manage` permission][5].
1. Navigate to [Organization Settings][6].
1. In the left pane, under {{< ui >}}Access{{< /ui >}}, select [Access Control][7].
1. In the {{< ui >}}Restricted Datasets{{< /ui >}} section, click {{< ui >}}New Policy{{< /ui >}}.

    {{< img src="/account_management/rbac/restricted_dataset-4.png" alt="The New Policy page with the Restricted Datasets tab selected and an Unrestricted User Groups tab beside it, showing the Choose Data Scope, Designate Users with Access, and Name Policy fields.">}}

1. Under {{< ui >}}Choose Data Scope{{< /ui >}}, define the data to restrict:
    1. Next to {{< ui >}}In Product{{< /ui >}}, select a product. See [Supported telemetry types](#supported-telemetry).
    1. Next to {{< ui >}}Tagged{{< /ui >}}, select a tag key and one or more values. A Restricted Dataset can include up to 10 key:value pairs. If you need more, create an additional Restricted Dataset.
    1. (Optional) To add another product to the same dataset, click {{< ui >}}New Product{{< /ui >}}.
1. Under {{< ui >}}Designate Users with Access{{< /ui >}}, select the teams, roles, or agents that can access the data. Agents are listed under Agents and Automated Processes. Users who are not members of these groups can't access the data. You can add up to 50 teams, roles, or agents to a Restricted Dataset.
1. Under {{< ui >}}Name Policy{{< /ui >}}, enter a descriptive name that helps users understand what data the dataset contains.
1. Save the policy.

### Supported telemetry types {#supported-telemetry}

- Agent Observability traces, Experiments, Datasets, Annotation Queues, Evaluator Configs, and managed prompts
- APM traces
- Cloud costs
- Custom metrics
    - **Note:** Standard metrics are not supported.
- Error Tracking issues
- Event Management
- Logs
- RUM sessions
- Security signals (Cloud SIEM and Workload Protection signals )
- Software Delivery repository info (in CI Visibility pipelines)
- Workload Protection Agent Events

The following are available as a Preview upon request:
- Database Monitoring
- Hosts
- Processes
- Containers
- Security findings (Cloud Security, Code Security, Workload Protection, and App and API Protection findings)
- Serverless

## Advanced configuration

### Data not in a Restricted Dataset {#strict-mode}

Each telemetry type has a setting that controls who can view data outside a Restricted Dataset. Telemetry types set to {{< ui >}}Restricted{{< /ui >}} appear in the {{< ui >}}Data Hidden by Default{{< /ui >}} section of the [Access Control][7] page. If no telemetry types are set to {{< ui >}}Restricted{{< /ui >}}, the section shows {{< ui >}}All Products Unrestricted{{< /ui >}}.

{{< ui >}}Unrestricted{{< /ui >}} (default)
: Data that is not in a Restricted Dataset, and untagged data, are visible to all users with appropriate permissions.

{{< ui >}}Restricted{{< /ui >}}
: Data outside a Restricted Dataset is visible only to users with explicit access. Users can view data for that telemetry type only if they have access to a Restricted Dataset or have [unrestricted access](#unrestricted-user-groups).

The {{< ui >}}Restricted{{< /ui >}} setting helps protect sensitive data when:
- Inconsistent telemetry tagging could leave sensitive records visible under the {{< ui >}}Unrestricted{{< /ui >}} setting.
- New tag values are added frequently, and you cannot guarantee that an existing Restricted Dataset matches every new value.
- Compliance posture requires a default-deny stance for a telemetry type.

A telemetry type must have at least one Restricted Dataset before you can set it to {{< ui >}}Restricted{{< /ui >}}. This prevents unintentional loss of access. If you delete all Restricted Datasets for a telemetry type set to {{< ui >}}Restricted{{< /ui >}}, only teams, roles, and agents with [unrestricted access](#unrestricted-user-groups) retain access. To restore access for other users, grant them access through a new Restricted Dataset or set the telemetry type back to {{< ui >}}Unrestricted{{< /ui >}}.

Restricted Datasets cannot be shared between the {{< ui >}}Unrestricted{{< /ui >}} and {{< ui >}}Restricted{{< /ui >}} settings. Each dataset belongs to one setting.

**Before you set a telemetry type to {{< ui >}}Restricted{{< /ui >}}**, identify any data for that telemetry type that is _not_ in a Restricted Dataset. After you save the change, that data is hidden from users without [unrestricted access](#unrestricted-user-groups). Review the {{< ui >}}Restricted Datasets{{< /ui >}} section on the [Access Control][7] page to confirm coverage.

To change the setting for a telemetry type, you must have the [`user_access_manage` permission][5].

1. Navigate to [Access Control][7].
1. In the {{< ui >}}Data Hidden by Default{{< /ui >}} section, click {{< ui >}}Add New{{< /ui >}}.

### Unrestricted access {#unrestricted-user-groups}

Some users, such as high-privilege admins or central observability teams with access to data across the entire organization, need full visibility into a telemetry type regardless of any Restricted Datasets. Rather than adding these users to every Restricted Dataset individually, you can grant their team or role _unrestricted access_ for a specific telemetry type. You can also grant unrestricted access to a supported Bits AI agent.

A team, role, or agent with unrestricted access for a telemetry type sees all data for that telemetry type, regardless of Restricted Dataset boundaries or the setting for data not in a Restricted Dataset. Unrestricted access is granted to teams, roles, or agents (not individual users) and is configured per telemetry type. For example, a role can have unrestricted access to Logs without affecting access to RUM. To give an agent unrestricted access to more than one telemetry type, add it to each telemetry type separately.

To grant unrestricted access:

1. Navigate to [Access Control][7].
1. Click {{< ui >}}New Policy{{< /ui >}}, then select the {{< ui >}}Unrestricted User Groups{{< /ui >}} tab.
1. Under {{< ui >}}Designate User Groups{{< /ui >}}, add the teams, roles, or agents.
1. Under {{< ui >}}Choose Content Scope{{< /ui >}}, select {{< ui >}}Data{{< /ui >}}, {{< ui >}}Assets{{< /ui >}}, or {{< ui >}}Infrastructure{{< /ui >}}. Next to {{< ui >}}Users can always view{{< /ui >}}, select one or more telemetry types.
1. Save the policy. 

The {{< ui >}}Unrestricted User Groups{{< /ui >}} section lists these teams, roles, and agents, along with the telemetry types they can view.

**Note:** Unrestricted access lets an agent read all data of that telemetry type, including data in Restricted Datasets created later. When an agent needs only some restricted data, add it to the specific Restricted Datasets instead. Reserve unrestricted access for agents whose work requires every record of a telemetry type, and review the {{< ui >}}Unrestricted User Groups{{< /ui >}} section regularly.

Unrestricted access pairs especially well with the {{< ui >}}Restricted{{< /ui >}} setting because it lets designated admins keep working without being added to every dataset.

**Note:** Other access control methods (such as [Logs Restriction Queries][11] and [Permissions][3]) still apply to teams, roles, and agents with unrestricted access.

## Usage constraints

After you turn on Data Access Control, Datadog disables or limits other features to control access to sensitive data. See the list of affected features below to see how they are restricted.

### Real User Monitoring (RUM)

#### Session Replay: Extended Retention
By default, Session Replay data is retained for 30 days. To extend retention to 15 months, you can enable Extended Retention on individual session replays. When you create a restricted dataset for RUM, Datadog disables the option for Extended Retention.

#### Session Replay: Playlists

Playlists are collections of Session Replays you can aggregate in a folder-like structure. When you create a restricted dataset for RUM, Datadog disables Session Replay Playlists.

### Logs
Data Access Control is separate from the existing [Logs RBAC permissions][11] feature, also known as log restriction queries. Datadog recommends using a single solution to restrict logs data. If you limit user access using both Data Access Control and log restriction queries, both sets of restrictions apply.

### Monitors
Users can create monitors that query and alert on active telemetry. While the user can only directly query data they're allowed to access, the monitor operates as a system user with full access to data.

If you are concerned about unauthorized data access through monitors, Datadog recommends that you track the monitors your users create. Then, restrict access to the creation of monitors that read sensitive data.

### Software Delivery repository info (CI Visibility pipelines)

* **Supported telemetry**: Only CI Visibility pipelines are supported. Test Optimizations tests are not supported.
* **CI Logs**: CI Logs are stored in the Log Management product. To restrict access to CI Logs, create a Logs dataset.
* **Supported dataset tags**: Only the following tags are supported:
  * `@git.repository_url`
  * `@git.repository.id`
  * `@git.repository.id_v2`
  * `@gitlab.groups`

### Agent Observability

* **Supported telemetry**:
  * Traces, using any tag.
  * Experiments, Datasets, and Annotation Queues, restricted by project. An `ml_app` filter set to a project ID hides that project and its experiments, datasets, dataset records, spans, evaluation metrics, and annotation queues from list views, search, and direct links. An annotation queue that does not belong to a project cannot be restricted. See [Data Access Control in Agent Observability][14].
  * Evaluator Configs, restricted by application. An `ml_app` filter set to an application name prevents users outside the granted teams or roles from viewing, editing, or creating evaluator configs that target that application. Filters on other tag keys do not restrict evaluator configs. See [Data Access Control in Agent Observability][14].
  * Managed prompts, restricted by application. An `ml_app` filter set to an application name prevents users outside the granted teams or roles from accessing or modifying managed prompts associated with that application. Prompts created directly in Prompt Management have no application association and cannot be restricted. See [Data Access Control in Agent Observability][14].
* **Not supported**: An Agent Observability Restricted Dataset does not restrict `ml_obs.*` metrics, such as span cost, token, and evaluation metrics. Because these are standard metrics rather than custom metrics, a Restricted Dataset on custom metrics cannot restrict them either. They are separate from the evaluation metrics of experiment runs, which a project restriction hides. Users who can query metrics can query `ml_obs.*` metrics for a restricted `ml_app` through the metrics API, dashboards, and monitors. See [Data Access Control in Agent Observability][14].
* **OpenTelemetry**: When using [OpenTelemetry instrumentation][13], some data sent to Agent Observability may also be written to APM traces, as well as metrics and monitors. If you are protecting sensitive data with a Restricted Dataset on Agent Observability, consider also configuring Restricted Datasets on APM, metrics, or monitors with matching data boundaries.


## Select tags for access

Each Restricted Dataset can control access to multiple types of data, such as metrics. You are free to use the same or different tags across multiple types of telemetry. Within each telemetry type, you must use a _single_ tag or attribute to define your access strategy.

If you have too many combinations of tags or attributes to fit within these constraints, consider [revisiting your tagging][4] to define a new tag that better reflects your access strategy.

### Supported example

#### Restricted Dataset 1
- Telemetry Type: RUM
   - Filters: `@application.id:ABCD`

#### Restricted Dataset 2
* Telemetry type: RUM
    * Filters: `@application.id:EFGH`
* Telemetry type: Custom Metrics
    * Filters: `env:prod`

### Not supported example

#### Restricted Dataset 1:
* Telemetry type: RUM
    * Filters: `@application.id:ABCD`

#### Restricted Dataset 2:
* Telemetry type: RUM
    * Filters: `env:prod`

Restricted Dataset 1 uses `@application.id` as the tag for RUM data, so a new Restricted Dataset can't change to a different tag. Instead, consider reconfiguring Restricted Dataset 2 to use `@application.id`, or changing all of your Restricted Datasets with RUM data to use another tag.

### Not supported example

#### Restricted Dataset 1:
* Telemetry type: RUM
    * Filters: `@application.id:ABCD`

#### Restricted Dataset 2:
* Telemetry type: RUM
    * Filters: `@application.id:IJKL` `env:prod`

This example correctly uses the `@application.id` tag for RUM, as was done for Restricted Dataset 1. However, the limit is one tag per telemetry type. Instead, consider creating a Restricted Dataset with _either_ `application.id` or `env`, or identify a different tag that better combines these attributes.

## Best practices

### Access strategy

Before configuring Data Access Control, it's important to evaluate your access strategy. Consider reviewing [Reducing Data Related Risks][8] as you consider your access strategy. Removing or reducing unnecessary or sensitive data before it reaches Datadog reduces the need for additional access setup.

#### Protecting known sensitive data

If you have already identified which data needs to be protected, you can build your Data Access Control configuration around only this specific data. This ensures that non-sensitive data is generally available to your users, allowing them to collaborate and understand ongoing issues or incidents.

For example, if you have a single application that is instrumented with Real User Monitoring (RUM) and captures sensitive inputs from users, consider creating a Restricted Dataset only for that application:
* {{< ui >}}Name dataset:{{< /ui >}} Restricted RUM data
* {{< ui >}}Select data to be included in this Dataset:{{< /ui >}}
    * Telemetry type: RUM
        * Filters: `@application.id:<rum-app-id>`
* {{< ui >}}Grant access:{{< /ui >}}
    * Teams or roles of users who can see this RUM data

This configuration example would protect the RUM data from this application, and keep other data from this application available to existing users in your organization.

#### Protecting all data from a service

If you are instead looking to protect data from a specific service, you can build your Data Access Control configuration around the `service:` tag.

For example, if you have a service `NewService` that is instrumented with Real User Monitoring (RUM) and capturing sensitive inputs from users, consider creating a Restricted Dataset only for that application:

* {{< ui >}}Name Dataset:{{< /ui >}} Restricted NewService data
* {{< ui >}}Select data to be included in this Dataset:{{< /ui >}}
    * Telemetry type: RUM
        * Filters: `@service:NewService`
    * Telemetry type: Custom Metrics
        * Filters: `@service:NewService`
    * Telemetry type: APM
        * Filters: `@service:NewService`
    * Telemetry type: Logs
        * Filters: `@service:NewService`
* {{< ui >}}Grant access:{{< /ui >}}
    * Team who owns the service

This configuration example protects all supported data from `NewService`.

### Teams and roles

Data Access Control supports granting access to users through Datadog roles or teams, and to [agents](#agents). When granting access, consider your existing access control configuration and access strategy. If you are pursuing a service-based approach and are already [customizing the Catalog][9], take advantage of the service ownership model by using Teams as part of your Data Access Control configuration.

**Note:** Teams used for Data Access Control must be configured such that adding or removing users can only be done by team members or an administrator, not `Anyone in the organization`.

### Agents

Autonomous Bits AI agents, such as Bits AI Security Analyst, have their own identity in Datadog. They cannot see data in a Restricted Dataset unless you grant them access. To let an agent work with restricted data, grant access the same way you do for a team or role: add the agent to the Restricted Datasets it needs. For example, add Bits AI Security Analyst to a Restricted Dataset for security logs so its investigations can query those logs.

AI Guard also has its own identity in Datadog. To let AI Guard [investigate AI Guard signals][15], add it to the Restricted Datasets that contain the APM traces of your AI applications. If AI Guard isn't listed under {{< ui >}}Agents and Automated Processes{{< /ui >}}, search for it in the access selector.

Only agents that support access configuration appear in the access selector, under {{< ui >}}Agents and Automated Processes{{< /ui >}}. Grant an agent [unrestricted access](#unrestricted-user-groups) only when it needs every record of a telemetry type.

**Note:** Any user who can use or interact with an agent may be able to see data in a Restricted Dataset if the agent surfaces that data. Before you grant an agent access to a Restricted Dataset, review who can use that agent.

## Access enforcement

Users in a Datadog organization with Data Access Control enabled can only see query results for data to which they have access, such as in a Dashboard, in an Explorer, or through the API. A Restricted Dataset removes access to the data defined in the Restricted Dataset for users who are not permitted, across all Datadog experiences and entry points.

### Data explorers

When exploring Datadog with restrictions enabled, users without permissions can still browse the list of asset names (applications or metrics), but they cannot see query results, top tags, or facet details restricted by datasets. For instance, querying a metric with restricted data returns a blank graph, making it appear as if the query does not match any data.

### Dashboards and Notebooks

Similar to exploring data in a data explorer like the RUM Explorer or Metrics Explorer, viewing data in dashboards in an organization that has Restricted Datasets enabled only shows the data the user can access. Since dashboards are shared objects that can be accessed by others, it is possible for two users who have different access to view the same dashboard or notebook at the same time and see different data.

**Note**: Viewers of [Shared Dashboards][12] see all telemetry data displayed in the Dashboard in accordance to the creator's permissions. Review your dashboard content before sharing to ensure no sensitive or confidential data is exposed.

### APIs

When querying data through Datadog APIs with restrictions enabled, users without permissions do **not** see query results that have been restricted by Restricted Datasets.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /account_management/teams/
[2]: /account_management/rbac/?tab=datadogapplication#role-based-access-control
[3]: /account_management/rbac/
[4]: /getting_started/tagging/
[5]: /account_management/rbac/permissions/#access-management
[6]: https://app.datadoghq.com/organization-settings/
[7]: https://app.datadoghq.com/organization-settings/access-controls
[8]: /data_security/
[9]: /internal_developer_portal/catalog/set_up/
[11]: /logs/guide/logs-rbac/?tab=ui#restrict-access-to-logs
[12]: /dashboards/sharing/shared_dashboards/
[13]: /llm_observability/instrument/otel_instrumentation/
[14]: /llm_observability/data_governance/access_control/
[15]: /security/ai_guard/signals/#dynamic-signals

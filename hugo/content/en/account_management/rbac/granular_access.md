---
title: Granular Access Control
description: Control access to individual Datadog resources like dashboards, monitors, and notebooks by teams, roles, or users for fine-grained permission management.
---
## Manage access to individual resources

Some resources allow you to restrict access to individual resources by roles, [Teams][1], users, or agents.

Use the different principals to control access patterns in your organization and encourage knowledge sharing and collaboration:
- Use Teams to map access to functional groups in your organizations. For example, restrict editing of a dashboard to the application team that owns it.
- Use roles to map access to personas. For example, restrict editing of payment methods to billing administrators.
- Allocate access to individual users only when necessary.
- Grant access to an agent when it needs to read or edit a restricted resource. For example, give a Bits AI agent edit access to a restricted monitor.


| Supported resources with granular access control | Team-based access | Role-based access | User / service account-based access |
|--------------------------------------------------|-------------------|-------------------|-------------------------------------|
| [AI Gateway access policies][33]                 | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [AI Gateway data capture overrides][33]          | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [AI Gateway providers][33]                       | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [AI Gateway routing rules][33]                   | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Apps][13]                                       | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [AWS Accounts][11]                               | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Azure App Registrations][11]                    | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Work Management projects][10]                   | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Connections][14]                                | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Connection Groups][15]                          | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Cross Org Connections][20]                      | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Dashboards][2]                                  | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Datastores][16]                                 | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Dynamic Severity][26]                           | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Experiments][27]                                | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Feature Flags][25]                              | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Feature Flag Environments][31]                  | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Fleet Automation][30]                           | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Google Service Accounts][11]                    | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Integration Accounts][11]                       | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Integration Services][11]                       | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Integration Webhooks][11]                       | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Logs Pipelines][24]                             | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Monitors][3]                                    | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Notebooks][4]                                   | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [OCI Integration Configurations][29]             | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Observability Pipelines][23]                    | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [On-Call][22]                                    | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Private Action Runner][18]                      | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Powerpacks][5]                                  | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Reference tables][12]                           | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [RUM apps][19]                                   | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Security rules][6]                              | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Security suppressions][7]                       | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Service Level Objectives][8]                    | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Sheets][21]                                     | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Status Pages][28]                               | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Synthetic downtimes][32]                        | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Synthetic global variables][34]                 | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Synthetic private locations][35]                | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Synthetic tests][9]                             | {{< X >}}         | {{< X >}}         | {{< X >}}                           |
| [Workflows][17]                                  | {{< X >}}         | {{< X >}}         | {{< X >}}                           |


**Note:** Supported Bits AI agents can be granted access to these resources in the same way as users and service accounts. In the access modal, agents are listed under {{< ui >}}Agents and Automated Processes{{< /ui >}}.

### Elevate access to individual resources

A user with the `user_access_manage` permission can elevate their access to any individual resource that supports restrictions based on team, role, and user or service account. Resources with only role-based access restrictions are not supported. To get access, click the {{< ui >}}Elevate Access{{< /ui >}} button in the granular access control modal.

[1]: /account_management/teams/
[2]: /dashboards/configure/#permissions
[3]: /monitors/configuration/#permissions
[4]: /notebooks/#limit-edit-access
[5]: /dashboards/widgets/powerpack/#powerpack-permissions
[6]: /security/detection_rules/#restrict-edit-permissions
[7]: /security/suppressions/#restrict-edit-permissions
[8]: /service_level_objectives/#permissions
[9]: /synthetics/browser_tests/#permissions
[10]: /incident_response/work_management/settings#granular-access-control
[11]: /getting_started/integrations/#granular-access-control
[12]: /reference_tables/#permissions
[13]: /actions/app_builder/access_and_auth/#restrict-access-to-a-specific-app
[14]: /actions/connections/?tab=workflowautomation#connection-credentials
[15]: /actions/connections/?tab=workflowautomation#connection-groups
[16]: /actions/datastore/
[17]: /actions/workflows/access_and_auth/#restrict-access-on-a-specific-workflow
[18]: /actions/private_actions
[19]: /real_user_monitoring
[20]: /account_management/org_settings/cross_org_visibility/#permissions
[21]: /sheets/#permissions
[22]: /incident_response/on-call/#granular-access-control
[23]: /observability_pipelines/configuration/access_control/
[24]: /logs/log_configuration/pipelines/#pipeline-permissions
[25]: /getting_started/feature_flags/
[26]: /security/cloud_siem/detect_and_monitor/dynamic_severity/#restrict-edit-permissions
[27]: /experiments/
[28]: /incident_response/status_pages/#granular-access-control
[29]: /integrations/oracle_cloud_infrastructure/#limit-edit-access
[30]: /agent/fleet_automation/access_control/#scoped-permissions-for-fleet-automation
[31]: /feature_flags/concepts/permissions/#environment-permissions
[32]: /synthetics/platform/downtime/#restrict-access
[33]: /ai_gateway/access_control/#restrict-who-can-view-and-edit-gateway-resources
[34]: /synthetics/platform/settings/#restrict-access
[35]: /synthetics/platform/private_locations/#restrict-access

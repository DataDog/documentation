---
title: Cloud Security Identity Risks
aliases:
  - /security/identity_risks/
further_reading:
- link: "/security/cloud_security_management/"
  tag: "Documentation"
  text: "Learn more about Cloud Security"
- link: "/security/cloud_security_management/setup"
  tag: "Documentation"
  text: "Setting Up Cloud Security"
- link: "https://www.datadoghq.com/blog/datadog-ciem/"
  tag: "Blog"
  text: "Find and remediate identity risks with Datadog CIEM"
- link: "/integrations/jira/"
  tag: "Documentation"
  text: "Learn more about the Jira integration"
- link: "/actions/workflows/"
  tag: "Documentation"
  text: "Learn more about Workflow Automation"
- link: "https://www.datadoghq.com/blog/datadog-ciem-aws-iam-access-analyzer/"
  tag: "Blog"
  text: "Identify and remediate permission gaps in AWS with Datadog CIEM and AWS IAM Access Analyzer"
- link: "https://www.datadoghq.com/blog/detect-cross-account-risks-aws/"
  tag: "Blog"
  text: "Detect cross-account access risks in AWS with Datadog"
---

Cloud Security Identity Risks is a Cloud Infrastructure Entitlement Management (CIEM) product that helps you mitigate entitlement risks across your clouds. It continually scans your cloud infrastructure and finds issues such as lingering administrative privileges, privilege escalations, permission gaps, large blast radii, and cross-account access. It also enables you to proactively resolve identity risks on an ongoing basis to help protect your cloud infrastructure against IAM-based attacks. To speed up remediation, it suggests [downsized policies](#remediate-identity-risks), [Workflow Automation][3]-based remediations, and deep links to cloud consoles.

<div class="alert alert-info">Cloud Security Identity Risks is available for AWS, Azure, and GCP.</div>

Identity Risks uses [cloud integrations][5] to collect cloud identity and permission data. It does not use Agentless Scanning or the Unified Datadog Agent. See [Cloud Security Coverage and Data Collection Methods][6] to compare data collection methods.

## Review identity risks

Cloud Security Identity Risk detections include users, roles, groups, policies, EC2 instances, and Lambda functions. Review your organization's active identity risks on the [Identity Risks Findings page][1].
- Use the query search bar or the facet panel to filter for specific types of identity risks. 
- Beside {{< ui >}}Group by{{< /ui >}}, group identity risks by {{< ui >}}Identity Risks{{< /ui >}}, {{< ui >}}Resources{{< /ui >}} or {{< ui >}}Teams{{< /ui >}} (or {{< ui >}}None{{< /ui >}} to view identity risks individually), so you can prioritize your remediation efforts accordingly.
- Hover over {{< ui >}}Views{{< /ui >}}, then select an existing view to apply, or click {{< ui >}}Save as new view{{< /ui >}} to use your explorer settings again in the future.
- Select an identity risk to view up to five affected resources, or click {{< ui >}}View All{{< /ui >}} to view all of them. Select a resource to view additional details in a side panel.

{{< img src="security/identity_risks/identity_risks_explorer_6.png" alt="Cloud Security Identity Risks Findings page" width="100%">}}

## Remediate identity risks

For detailed insights and remediation help, click the {{< ui >}}Remediation{{< /ui >}} tab. In the following example, the {{< ui >}}Remediation{{< /ui >}} tab shows the usage of provisioned permissions.

{{< img src="security/identity_risks/side_panel_remediation_tab_1.png" alt="The Remediation tab on the identity risks side panel shows the usage of provisioned permissions" width="100%">}}

- To remediate the identity risk, you can:
  - Click {{< ui >}}Fix in \<cloud provider\>{{< /ui >}} to update the resource directly in your cloud provider console.
  - Use [Workflow Automation][3] to create automated workflows for identity risks (with or without human involvement).
  - For supported Terraform resources:
    - Locate the file and line the identity risk is in and identify the code owners.
    - Generate a pull request in GitHub with code changes that fix the underlying misconfiguration.
- To create a Jira issue and assign it to a team, click {{< ui >}}Add Jira issue{{< /ui >}}. See [Ticketing Integrations][2] for more information.
- To view a suggested downsized policy based on the actual usage, click {{< ui >}}View Suggested Policy{{< /ui >}}. Then, you can click {{< ui >}}Edit Policy in \<cloud provider\>{{< /ui >}} to apply the suggested changes:

  {{< img src="security/identity_risks/downsized_policy_3.png" alt="Review suggestions for downsizing a policy on the Suggested downsized policy dialog" width="100%">}}

## Gain visibility into at-risk resource access

In Misconfigurations, Identity Risks, and the Security Inbox, you can click the {{< ui >}}Access Insights{{< /ui >}} tab to see:
- Which entities the resource can access across your accounts
- Which principals can directly or indirectly access the resource

This example shows all the identities this AWS IAM user can access:

{{< img src="security/csm/access_insights_3.png" alt="The Access Insights panel, showing a list of AWS IAM users with large permissions gaps" width="100%">}}

In the {{< ui >}}What can this resource access?{{< /ui >}} section, you can:
- See the account associated with each entity, and details about the access type
- Search for entities, or filter them by entity type or account
- View a list of excluded policies
- Use the {{< ui >}}All{{< /ui >}}, {{< ui >}}Direct Access{{< /ui >}}, and {{< ui >}}Indirect Access{{< /ui >}} tabs to filter which entities display in the table
- Click the {{< ui >}}Actions{{< /ui >}} dropdown beside an entity to see it in Resource Catalog, or update its configuration in AWS IAM console

In the {{< ui >}}Who can access this resource?{{< /ui >}} section, you can:
- See the risks associated with each principal in the {{< ui >}}Risks{{< /ui >}} column, as well as the type of {{< ui >}}Path{{< /ui >}} the principal can take (direct or indirect) to access the resource
- Filter principals by name, type, public accessibility, or administrative access
- Use the {{< ui >}}All{{< /ui >}}, {{< ui >}}Direct Access{{< /ui >}}, and {{< ui >}}Indirect Access{{< /ui >}} tabs to filter which principals display in the table
- Click the {{< ui >}}Actions{{< /ui >}} dropdown beside a principal to see it in Resource Catalog, or update its configuration in AWS IAM console


## AWS IAM Access Analyzer integration

Datadog CIEM integrates with [AWS IAM Access Analyzer][4], using Access Analyzer's unused-access findings to recommend downsized policies and enrich permissions-gap detections.

You can also use this integration to extend the time frame beyond Datadog's usual permissions-gap detections, which cover 90 days. You can configure Access Analyzer to analyze more (for example, 180 or 360 days), and view those longer-window findings in Identity Risks.

<div class="alert alert-info">
If you are enabling AWS IAM Access Analyzer for the first time:
  <ul>
    <li>There is an additional AWS cost associated with using it.</li>
    <li>It can take up to two hours before AWS IAM Access Analyzer's insights become available in Datadog.</li>
  </ul>
</div>

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/identities
[2]: /security/ticketing_integrations/?tab=jira
[3]: /security/cloud_security_management/review_remediate/workflows/
[4]: /integrations/iam-access-analyzer/
[5]: /security/cloud_security_management/setup/cloud_integrations/
[6]: /security/cloud_security_management/setup/coverage_data_collection_methods/

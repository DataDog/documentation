---
title: Cloud Security
aliases:
  - /security_platform/cloud_security_management/
further_reading:
  - link: "/security/cloud_security_management/misconfigurations/"
    tag: "Documentation"
    text: "Start tracking misconfigurations with Cloud Security Misconfigurations"
  - link: "/security/research_feed"
    tag: "Documentation"
    text: "Security Research Feed"
  - link: "https://www.datadoghq.com/blog/cyber-attack-simulation-with-stratus-red-team/"
    tag: "Blog"
    text: "Elevate AWS threat detection with Stratus Red Team"
  - link: "https://www.datadoghq.com/blog/kubernetes-security-best-practices/"
    tag: "Blog"
    text: "Best practices for securing Kubernetes applications"
  - link: "https://www.datadoghq.com/blog/workload-security-evaluator/"
    tag: "Blog"
    text: "Run Atomic Red Team detection tests in container environments with Datadog's Workload Security Evaluator"
  - link: "https://www.datadoghq.com/blog/security-labs-ruleset-launch/"
    tag: "Blog"
    text: "Fix common cloud security risks with the Datadog Security Labs Ruleset"
  - link: "https://www.datadoghq.com/blog/securing-cloud-native-applications/"
    tag: "Blog"
    text: "Best practices for application security in cloud-native environments"
  - link: "https://www.datadoghq.com/blog/building-security-coverage-for-cloud-environments/"
    tag: "Blog"
    text: "Build sufficient security coverage for your cloud environment"
  - link: "https://www.datadoghq.com/blog/cloud-security-study-learnings-2024/"
    tag: "Blog"
    text: "Key learnings from the 2024 State of Cloud Security study"
  - link: "https://www.datadoghq.com/blog/security-inbox-prioritization/"
    tag: "Blog"
    text: "How Datadog Security Inbox prioritizes security risks"
  - link: "https://www.datadoghq.com/blog/datadog-detection-as-code/"
    tag: "Blog"
    text: "How we use Datadog for detection as code"
  - link: "https://www.datadoghq.com/blog/shared-responsibility-model/"
    tag: "Blog"
    text: "Simplifying the shared responsibility model: How to meet your cloud security obligations"
  - link: "https://www.datadoghq.com/blog/detect-bedrock-misconfigurations-cloud-security"
    tag: "Blog"
    text: "Detect Amazon Bedrock misconfigurations with Datadog Cloud Security"
  - link: https://www.datadoghq.com/blog/security-graph-attack-paths
    tag: Blog
    text: Trace exposure routes between resources with Datadog Cloud Security
  - link: "https://www.datadoghq.com/blog/datadog-cloud-security-compliance"
    tag: "Blog"
    text: "Scale compliance across global frameworks with Datadog Cloud Security"
  - link: "https://www.datadoghq.com/blog/ec2-ami-risks"
    tag: "Blog"
    text: "AWS AMI security: How misconfigured and public AMIs expand your cloud attack surface"
  - link: "https://www.datadoghq.com/blog/cloud-security-oci"
    tag: "Blog"
    text: "Protect your OCI resources with Datadog Cloud Security"
  - link: "https://www.datadoghq.com/blog/how-we-replaced-our-host-vulnerability-scanner-with-the-datadog-agent/"
    tag: "Blog"
    text: "How we replaced our host vulnerability scanner with the Datadog Agent"
algolia:
  tags: ['csm', 'cloud security management', 'inbox']
cascade:
    algolia:
        subcategory: Cloud Security
---

{{< learning-center-callout header="Join an enablement webinar session" hide_image="true" btn_title="Sign Up" btn_url="https://www.datadoghq.com/technical-enablement/sessions/?tags.topics-0=Security">}}
  Learn how Datadog Cloud SIEM and Cloud Security elevate your organization's threat detection and investigation for dynamic, cloud-scale environments. 
{{< /learning-center-callout >}}

Datadog Cloud Security helps you assess cloud configuration, identity risk, and vulnerabilities across your cloud infrastructure.

Security and DevOps teams can act on the shared context of observability and security data to quickly prioritize and remediate issues.

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Agentless Scanning is not available in the selected site ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Cloud Security includes the following capabilities:

- [{{< ui >}}Misconfigurations{{< /ui >}}][2]: Tracks the security hygiene and compliance posture of your production environment, automates audit evidence collection, and enables you to remediate misconfigurations that leave your organization vulnerable to attacks.
- [{{< ui >}}Identity Risks{{< /ui >}}][8]: Provides in-depth visibility into your organization's AWS IAM, Azure, and GCP risks, and enables you to detect and resolve identity risks on an ongoing basis.
- [{{< ui >}}Vulnerabilities{{< /ui >}}][9]: Continuously detect, prioritize, and remediate exploitable vulnerabilities in your container images, host images, and hosts running in your infrastructure.

For real-time threat detection in running workloads, use [Workload Protection][1].

## How Datadog collects Cloud Security data

Datadog uses three methods to collect Cloud Security data. You can combine them to cover different assets and security outcomes:

- **[Unified Datadog Agent][24]**: Host Agent, Cluster Agent, and serverless Agent deployments collect host and runtime context.
- **Agentless**: [Cloud integrations][25] assess cloud configuration and identities. [Agentless Scanning][26] finds vulnerabilities in supported AWS, Azure, and GCP assets without an Agent on every resource.
- **Registry, repository, and CI/CD integrations**: Scan container images in [supported registries][30] or [CI/CD pipelines][27], and use [source code integrations][28] to connect findings to source code.

See [Cloud Security Coverage and Data Collection Methods][29] to compare coverage by capability and data collection method.

Cloud Security also includes access to Datadog Security features, including:
- [Detection Rules][18]
- [Notifications][6]
- [Automation Pipelines][19]
- [Security Inbox][14]
- [Remediation Inbox][31]
- [Audit Trail][20]
- [Security Research Feed][16]

{{< img src="security/csm/csm_overview_5.png" alt="Cloud Security Summary in Datadog" width="100%">}}

{{< partial name="security-platform/CSW-billing-note.html" >}}

## Track your organization's health

### Manage homepage dashboards

You can customize the dashboards that you can access directly from the Cloud Security homepage, including setting a dashboard to your default homepage view. Use dashboards to prioritize remediation efforts, schedule reports, put security data next to observability and cost data, and embed apps and workflows you can start directly from your reporting view. 

On the [Cloud Security homepage][4], in the {{< ui >}}Dashboards{{< /ui >}} section, you can jump directly to dashboards for Identity Risks, Misconfigurations, or Vulnerabilities. You can also add existing dashboards or create one to keep on your Cloud Security homepage sidebar for convenient access.

Additionally, you can click the {{< ui >}}More Options{{< /ui >}} icon {{< img src="icons/kebab.png" inline="true" style="height:1em" >}} to manage your pinned dashboards, including setting one as your Cloud Security homepage default view. Click {{< ui >}}Cloud Security{{< /ui >}} in the Datadog nav bar or {{< ui >}}Summary{{< /ui >}} in the Cloud Security nav bar to go directly to your pinned dashboard.

For more information, see [Dashboards][23].

### Track your security posture score

Available for [Cloud Security Misconfigurations][2], the [security posture score][5] helps you track your organization's overall health. The score represents the percentage of your environment that satisfies all of your active out-of-the-box cloud and infrastructure compliance rules.

Improve your organization's score by remediating misconfigurations, either by resolving the underlying issue or by muting the misconfiguration.

{{< img src="security/csm/health_scores.png" alt="The posture score on the Cloud Security overview page tracks your organization's overall health" width="100%">}}

## Explore and remediate issues

For an overview of your security findings, sorted by importance, across Cloud Security, Code Security, App and API Protection, and Workload Protection, use the [Security Inbox][14].

Use the [Remediation Inbox][31] to find the actions that can remediate the most critical vulnerabilities at once. Each remediation is a single fix, such as one container image or package upgrade, that can address one or more findings.

To get more detail, use [Findings][7] to review and remediate your organization's security findings concerning misconfigurations, vulnerabilities, and identity risks. View detailed information about a finding, including guidelines and remediation steps. [Send real-time notifications][6] when a threat is detected in your environment, and use tags to identify the owner of an impacted resource.

{{< img src="security/csm/findings_page_2.png" alt="Cloud Security Findings page" width="100%">}}

## Investigate resources

- Use the [Security Graph][17] to investigate supported attack-path findings. Open a finding's **Context Graph** to visualize the resources and relationships involved in the detected risk.
  {{< img src="security/csm/security_graph.png" alt="Security Graph displaying an example EC2 instance" width="100%">}}
- Use the [Resource Catalog][12] to view specific misconfigurations and threats that have been reported on the hosts and resources in your environments. For more information, see the [Resource Catalog][13] documentation.
  {{< site-region region="gov,gov2" >}}
  <div class="alert alert-danger">Resource Catalog is not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
  {{< /site-region >}}
  {{< img src="infrastructure/resource_catalog/resource_catalog_infra_3.png" alt="Resource Catalog map view displaying host and cloud resources grouped by category and misconfigurations." style="width:100%;" >}}
- Use the [Cloudcraft Security Map][21] to visualize your resources and any misconfigurations, vulnerabilities, identity risks, or sensitive data associated with them. For more information on these overlays, see the [Cloudcraft overlay][22] documentation.

## Subscribe to weekly digest reports

Receive a weekly summary of Cloud Security activity over the past week, including important new security issues discovered in the last seven days. Subscriptions to the weekly digest report are managed on a per user basis. To [subscribe to the weekly digest report][11], you must have the `security_monitoring_signals_read` permission.

## Learn about emerging threats and vulnerabilities

Use the [Security Research Feed][15] to stay current with the latest security developments, with content managed by Datadog's Security Research and Detection Engineering teams. For more information, see the [Security Research Feed][16] documentation.

## Next steps

To get started with Cloud Security, navigate to the [{{< ui >}}Cloud Security Setup{{< /ui >}}][3] page in Datadog, which has detailed steps on how to set up and configure Cloud Security. For more information, see [Setting Up Cloud Security][10].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /security/workload_protection/
[2]: /security/cloud_security_management/misconfigurations/
[3]: https://app.datadoghq.com/security/configuration/csm/setup
[4]: https://app.datadoghq.com/security/csm
[5]: /glossary/#posture-score
[6]: /security/notifications/
[7]: https://app.datadoghq.com/security/compliance
[8]: /security/cloud_security_management/identity_risks/
[9]: /security/cloud_security_management/vulnerabilities/
[10]: /security/cloud_security_management/setup/
[11]: https://app.datadoghq.com/security/configuration/reports
[12]: https://app.datadoghq.com/infrastructure/catalog
[13]: /infrastructure/resource_catalog
[14]: /security/security_inbox
[15]: https://app.datadoghq.com/security/feed
[16]: /security/research_feed
[17]: /security/cloud_security_management/security_graph
[18]: /security/detection_rules/
[19]: /security/automation_pipelines/
[20]: /security/audit_trail/
[21]: https://app.datadoghq.com/security/map
[22]: /datadog_cloudcraft/overlays/#security
[23]: /dashboards/
[24]: /security/cloud_security_management/setup/agent/
[25]: /security/cloud_security_management/setup/cloud_integrations/
[26]: /security/cloud_security_management/setup/agentless_scanning/
[27]: /security/cloud_security_management/setup/ci_cd/
[28]: /security/cloud_security_management/code_locations/
[29]: /security/cloud_security_management/setup/coverage_data_collection_methods/
[30]: /security/cloud_security_management/setup/agentless_scanning/compatibility/#container-image-registries
[31]: /security/remediation_inbox/

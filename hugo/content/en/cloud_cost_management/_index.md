---
title: Cloud Cost Management
aliases:
  - /infrastructure/cloud_cost_management
  - /integrations/cloudability
further_reading:
  - link: "/monitors/types/cloud_cost/"
    tag: "Documentation"
    text: "Create a Cloud Cost monitor"
  - link: "/cloud_cost_management/tags/"
    tag: "Documentation"
    text: "Learn about Tags in Cloud Cost Management"
  - link: "/cloud_cost_management/cloud_cost_skill/"
    tag: "Documentation"
    text: "Use Cloud Cost skill in Bits Chat"
  - link: "https://www.datadoghq.com/blog/control-your-cloud-spend-with-datadog-cloud-cost-management/"
    tag: "Blog"
    text: "Gain visibility and control of your cloud spend with Datadog Cloud Cost Management"
  - link: "https://www.datadoghq.com/blog/manage-ai-cost-and-performance-with-datadog/"
    tag: "Blog"
    text: "Driving AI ROI: How Datadog connects cost, performance, and infrastructure so you can scale responsibly"
  - link: "https://www.datadoghq.com/blog/cloud-cost-management-container-support/"
    tag: "Blog"
    text: "Understand your Kubernetes and ECS spend with Datadog Cloud Cost Management"
  - link: "https://www.datadoghq.com/blog/google-cloud-cost-management/"
    tag: "Blog"
    text: "Empower engineers to take ownership of Google Cloud costs with Datadog"
  - link: "https://www.datadoghq.com/blog/total-cost-of-service-ownership-ccm/"
    tag: "Blog"
    text: "Quickly and comprehensively analyze the cloud and SaaS costs behind your services"
  - link: "https://www.datadoghq.com/blog/cloud-costs-study-learnings/"
    tag: "Blog"
    text: "Key learnings from the State of Cloud Costs study"
  - link: "https://www.datadoghq.com/blog/unit-economics-ccm/"
    tag: "Blog"
    text: "Monitor unit economics with Datadog Cloud Cost Management"
  - link: "https://www.datadoghq.com/blog/finops-at-datadog/"
    tag: "Blog"
    text: "How we've created a successful FinOps practice at Datadog"
  - link: "https://www.datadoghq.com/blog/cloud-cost-management-saved-millions/"
    tag: "Blog"
    text: "How we saved $1.5 million per year with Cloud Cost Management"
  - link: "https://www.datadoghq.com/blog/cloud-cost-management-oci/"
    tag: "Blog"
    text: "Manage and optimize your OCI costs with Datadog Cloud Cost Management"
  - link: "https://www.datadoghq.com/blog/cambia-health-cost-optimization"
    tag: "Blog"
    text: "How Cambia Health Solutions saved $30,000 monthly with Cloud Cost Management and the Datadog Resource Catalog"
  - link: "https://www.datadoghq.com/blog/flexible-sheets-cloud-cost-management/"
    tag: "Blog"
    text: "Analyze cloud costs with flexible spreadsheets in Datadog Sheets"
  - link: "https://www.datadoghq.com/blog/control-ai-costs-evaluate-ai-roi/"
    tag: "Blog"
    text: "Control AI costs and evaluate AI ROI with Datadog Cloud Cost Management"
  - link: "https://www.datadoghq.com/blog/how-watermark-pod-autoscaler-cut-kubernetes-costs-by-45/"
    tag: "Blog"
    text: "How Watermark Pod Autoscaler cut Kubernetes costs by 45%"
cascade:
    algolia:
      subcategory: 'Cloud Cost Management'
      rank: 70
      tags: ['cloud cost', 'cloud integrations', 'cloud cost management', 'cloud cost aws', 'cloud cost azure', 'cloud cost google cloud', 'cloud cost gcp', 'cloud cost nebius', 'cloud cost alibaba', 'data collected aws', 'data collected azure', 'data collected google cloud', 'data collected nebius', 'data collected alibaba']
---

{{< learning-center-callout header="Join an enablement webinar session" hide_image="true" btn_title="Sign Up" btn_url="https://www.datadoghq.com/technical-enablement/sessions/?tags.topics-0=Cloud+Cost+Management">}}
  Explore your cloud provider costs and correlate them with real-time telemetry data. Gain actionable insights and alerts on where your cloud costs are coming from, how they are changing, and where to find potential optimizations.
{{< /learning-center-callout >}}

## Overview

Cloud Cost Management provides insights for engineering and finance teams to understand how infrastructure changes impact costs, allocate spend across your organization, and identify inefficiencies.

{{< img src="cloud_cost/summary.png" alt="Gain insights into all of your cloud provider's cost and usage on the Cloud Costs Summary page in Datadog" style="width:100%;" >}}

Datadog ingests your cloud cost data and transforms it into metrics you can use in a search query on the [**Explorer** page][1]. If costs rise, you can correlate the increase with usage metrics to determine the root cause.

## Setup

{{< whatsnext desc="To start managing your cloud costs with Cloud Cost Management, see the following documentation.">}}
  {{< nextlink href="/cloud_cost_management/setup/aws">}}<u>AWS</u>: Configure Cloud Cost Management for your AWS bill.{{< /nextlink >}}
  {{< nextlink href="/cloud_cost_management/setup/azure">}}<u>Azure</u>: Configure Cloud Cost Management for your Azure bill. {{< /nextlink >}}
  {{< nextlink href="/cloud_cost_management/setup/google_cloud">}}<u>Google Cloud</u>: Configure Cloud Cost Management for your Google Cloud bill. {{< /nextlink >}}
  {{< nextlink href="/cloud_cost_management/setup/oracle">}}<u>Oracle</u>: Configure Cloud Cost Management for your Oracle bill. {{< /nextlink >}}
  {{< nextlink href="/cloud_cost_management/setup/nebius">}}<u>Nebius Cloud</u>: Configure Cloud Cost Management for your Nebius Cloud bill. {{< /nextlink >}}
  {{< nextlink href="/cloud_cost_management/setup/alibaba">}}<u>Alibaba Cloud</u>: Configure Cloud Cost Management for your Alibaba Cloud bill. {{< /nextlink >}}
  {{< nextlink href="/cloud_cost_management/setup/saas_costs">}}<u>SaaS and AI Costs</u>: Send cost data from a supported SaaS cost provider to Datadog. {{< /nextlink >}}
  {{< nextlink href="/cloud_cost_management/setup/custom">}}<u>Custom Costs</u>: Upload any cost data source to Datadog. {{< /nextlink >}}
  {{< nextlink href="/cloud_cost_management/datadog_costs">}}<u>Datadog Costs</u>: Visualize daily Datadog spending and utilization metrics. {{< /nextlink >}}
 {{< /whatsnext >}}

## Use cloud cost data

Visualize infrastructure spend alongside related utilization metrics with a retention period of 15 months to spot potential inefficiencies and savings opportunities.

When creating a dashboard, select {{< ui >}}Cloud Cost{{< /ui >}} as the data source for your search query.

{{< img src="cloud_cost/cloud_cost_data_source-1.png" alt="Cloud Cost available as a data source in dashboard widget creation" style="width:80%;" >}}

Optionally, you can programmatically export a timeseries graph of your cloud cost data by using the [Metrics API][2].

## Use daily Datadog cost data

Visualize daily Datadog spending alongside related utilization metrics with a retention period of 15 months to spot potential inefficiencies and savings opportunities. Learn more about [Datadog Costs][8].

When creating a dashboard, select {{< ui >}}Cloud Cost{{< /ui >}} as the data source, then choose {{< ui >}}Datadog{{< /ui >}} from the available cost types.

{{< img src="cloud_cost/datadog_costs/dashboard-updated.png" alt="Datadog costs as an option for the Cloud Cost data source in a dashboard" style="width:80%;" >}}

Optionally, you can programmatically export a timeseries graph of your Datadog cost data by using the [Metrics API][2].

## Tagging and cost allocation

Learn how tags are sourced, enriched, and managed in Cloud Cost Management by reading the [Tags documentation][5].

You can create tag rules to correct missing or incorrect tags, and add inferred tags that align with your organization's business logic.

## Create a cost monitor

Proactively manage and optimize your cloud spending by creating a [Cloud Cost Monitor][3]. Choose from {{< ui >}}Cost Changes{{< /ui >}}, {{< ui >}}Cost Anomalies{{< /ui >}}, {{< ui >}}Cost Threshold{{< /ui >}}, {{< ui >}}Cost Forecast{{< /ui >}}, or {{< ui >}}Budget{{< /ui >}} monitor types. See [Cloud Cost Monitors][3] for details on each type.

{{< img src="cloud_cost/monitor-2.png" alt="Create a Cloud Cost monitor that alerts on cost changes" style="width:100%;" >}}

## Allocate costs

Use [Container Cost Allocation metrics][4] to discover costs associated with clusters and workloads across Kubernetes, Amazon ECS, Azure, and Google Cloud. You can gain visibility into pod-level costs, identify idle resource costs, and analyze costs by resource type.

## Permissions

Cloud Cost Management uses the following permissions to control access to cost data and most CCM configurations:
- `cloud_cost_management_read`
- `cloud_cost_management_write`

For a detailed breakdown of requirements by page, see [Permissions][9].

## Review data history

{{< img src="cloud_cost/ccm-data-history.png" alt="View your Cloud Cost data history in Cloud Cost settings." style="width:100%;" >}}

Monitor the freshness and processing status of your cloud cost data on the {{< ui >}}Cloud Cost{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Data History{{< /ui >}} page.

- {{< ui >}}Last Bill Received{{< /ui >}}: When Datadog last received billing data from your cloud or SaaS provider. This timestamp does not indicate the latest usage or cost date in that data.
- {{< ui >}}Last Processed{{< /ui >}}: When Datadog last processed billing data from your cloud provider, including:
  - Tag pipeline rules (retroactively processes up to 3 months of historical data by default)
  - Cost allocation rules (retroactively processes up to 1 month of historical data by default)

Use this page to troubleshoot data delays or confirm that recent tag pipelines and cost allocation changes have taken effect.

Cloud cost data can only be as recent as the data supplied by your provider. If costs are missing for an expected date, compare your provider's bill or export with CCM. Contact your provider if the source does not contain costs for the expected date. Contact [Datadog Support][11] if the source contains those costs but CCM does not.

## Use AI for cost analysis

Use the [Cloud Cost Skill in Bits Chat][10] to investigate cost changes, identify likely owners, compare spend against budgets, correlate cost with observability metrics, and create handoff notebooks for engineering teams.

You can also ask Bits Chat to run a [savings analysis][12] on a team, service, or other scope. A savings analysis finds savings opportunities beyond [Cloud Cost Recommendations][13].

{{< img src="cloud_cost/cc_skill_cost_summary.png" alt="Bits Chat's investigation summary showing an initial analysis." style="width:60%;" >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/explorer
[2]: /api/latest/metrics/#query-timeseries-data-across-multiple-products
[3]: /monitors/types/cloud_cost/
[4]: /cloud_cost_management/container_cost_allocation
[5]: /cloud_cost_management/tags/
[6]: /account_management/rbac/data_access/
[7]: https://www.datadoghq.com/product-preview/data-access-control/
[8]: /cloud_cost_management/datadog_costs
[9]: /cloud_cost_management/setup/permissions
[10]: /cloud_cost_management/cloud_cost_skill/
[11]: /help/
[12]: /cloud_cost_management/cloud_cost_skill/#savings-analysis
[13]: /cloud_cost_management/recommendations/

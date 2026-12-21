---
title: SaaS and AI Costs
disable_toc: false
aliases:
- /cloud_cost_management/saas_costs
further_reading:
- link: "/cloud_cost_management/"
  tag: "Documentation"
  text: "Cloud Cost Management"
- link: "/cloud_cost_management/setup/aws"
  tag: "Documentation"
  text: "Gain insights into your AWS bill"
- link: "/cloud_cost_management/setup/azure"
  tag: "Documentation"
  text: "Gain insights into your Azure bill"
- link: "/cloud_cost_management/setup/google_cloud"
  tag: "Documentation"
  text: "Gain insights into your Google Cloud bill"
- link: "/cloud_cost_management/setup/oracle"
  tag: "Documentation"
  text: "Gain insights into your Oracle bill"
- link: "/cloud_cost_management/setup/custom"
  tag: "Documentation"
  text: "Gain insights into your custom costs"
- link: "https://www.datadoghq.com/blog/total-cost-of-service-ownership-ccm/"
  tag: "Blog"
  text: "Quickly and comprehensively analyze the cloud and SaaS costs behind your services"
- link: "https://www.datadoghq.com/blog/cursor-cloud-cost-management/"
  tag: "Blog"
  text: "Manage Cursor costs with Datadog Cloud Cost Management"
---

## Overview

SaaS and AI Costs allow you to send cost data **directly from your providers** by configuring the accounts associated with your cloud cost data in Datadog.

{{< card-grid >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=snowflake#configure-your-saas-accounts" src="integrations_logos/snowflake_small.svg" alt="snowflake" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=databricks#configure-your-saas-accounts" src="integrations_logos/databricks_small.svg" alt="databricks" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=openai#configure-your-saas-accounts" src="integrations_logos/openai_small.svg" alt="openai" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=anthropic#configure-your-saas-accounts" src="integrations_logos/anthropic_small.svg" alt="anthropic" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=chatgptenterprise#configure-your-saas-accounts" src="integrations_logos/chatgpt-enterprise-lockup.svg" alt="ChatGPT Enterprise" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=grokbuild#configure-your-saas-accounts" src="integrations_logos/cursor_small.svg" alt="Grok Build" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=temporalcloud#configure-your-saas-accounts" src="integrations_logos/temporal_small.svg" alt="temporal cloud" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=github#configure-your-saas-accounts" src="integrations_logos/github_small.svg" alt="github" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=confluentcloud#configure-your-saas-accounts" src="integrations_logos/confluent-cloud_small.svg" alt="confluent cloud" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=mongodb#configure-your-saas-accounts" src="integrations_logos/mongodb_small.svg" alt="mongodb" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=elasticcloud#configure-your-saas-accounts" src="integrations_logos/elastic-cloud_small.svg" alt="elastic cloud" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=fastly#configure-your-saas-accounts" src="integrations_logos/fastly_small.svg" alt="fastly" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=twilio#configure-your-saas-accounts" src="integrations_logos/twilio_small.svg" alt="twilio" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=cloudflare#configure-your-saas-accounts" src="integrations_logos/cloudflare_small.svg" alt="cloudflare" >}}
  {{< image-card href="/cloud_cost_management/setup/saas_costs/?tab=deepinfra#configure-your-saas-accounts" src="integrations_logos/deepinfra_small.svg" alt="deepinfra" >}}
{{< /card-grid >}}

If your provider is not supported, use [Custom Costs][1] to upload any cost data source to Datadog and understand the total cost of your services. Only SaaS costs in USD are supported at this time.

## Setup

Navigate to [**Cloud Cost** > **Settings**, select **Accounts**][8] and then click {{< ui >}}Configure{{< /ui >}} on a provider to collect cost data.

{{< img src="cloud_cost/saas_costs/all_accounts.png" alt="Add your accounts with AWS, Azure, Google Cloud to collect cost data. You can also add your accounts for Fastly, Snowflake, Confluent Cloud, MongoDB, Databricks, OpenAI, Twilio, GitHub, Grok Build, and Temporal Cloud" style="width:100%" >}}

{{< tabs >}}

{{% tab "Snowflake" %}}

1. Find your [Snowflake account URL][102].
   {{< img src="integrations/snowflake/snowflake_account_url.png" alt="The account menu with the copy account URL option selected in the Snowflake UI" style="width:100%;" >}}
2. Navigate to the [Snowflake integration tile][101] in Datadog and click {{< ui >}}Add Snowflake Account{{< /ui >}}.
3. Enter your Snowflake account URL in the {{< ui >}}Account URL{{< /ui >}} field. For example: `https://xyz12345.us-east-1.snowflakecomputing.com`.
4. Under the {{< ui >}}Connect your Snowflake account{{< /ui >}} section, click the toggle to enable Snowflake in Cloud Cost Management.
5. Enter your Snowflake user name in the {{< ui >}}User Name{{< /ui >}} field.
6. Follow step 4 of the [Snowflake integration][103] page to create a Datadog-specific role and user to monitor Snowflake.
7. Follow step 5 of the [Snowflake integration][103] page to configure the key-value pair authentication.
8. Click {{< ui >}}Save{{< /ui >}}.

Snowflake cost data from the past 6 months is available in Cloud Cost Management within 24 hours. To access the available data collected by each SaaS Cost Integration, see the [Data Collected section](#data-collected).

**Snowflake query tags**

[Snowflake's query tags][105] are powerful metadata strings that can be associated with queries. The [Snowflake Cost Management integration][101] ingests [JSON parsable][106] query tags present in a comma-separated allowlist found in the Snowflake integration tile.

For example, if an organization wishes to group its Snowflake compute costs by the `team` and `application` dimensions, it may choose to tag its Snowflake queries for a specific team's application in the following manner:
```
ALTER SESSION SET QUERY_TAG = '{"team": "devops", "application": "CI_job_executor"}';
```
{{< img src="cloud_cost/saas_costs/snowflake_query_tags_example.png" alt="Group costs by team and application query tags." style="width:100%" >}}

As a result, the costs of all queries executed with the `team` and `application` query tags are attributable to those concepts.

To use query tags within cost management, ensure the following:

- The `query_tag` string must be JSON parsable. Specifically, this means that the string is processable by the native `PARSE_JSON` function.

- An allowlist of keys must be provided in the Snowflake integration tile. These keys map to the first layer of the JSON-formatted `query_tag` field. This allowlist appears in the form of a comma-separated list of strings for example: `tag_1,tag_2,tag_3`. Ensure that strings contain only alphanumeric characters, underscores, hyphens, and periods. You can enter this information into the Snowflake tile, under {{< ui >}}Resources Collected{{< /ui >}} > {{< ui >}}Cloud Cost Management{{< /ui >}} > {{< ui >}}Collected Query Tags{{< /ui >}}.

**Note**: Select your query tags with data magnitude in mind. Appropriate query tags are ones that have low to medium group cardinality (for example: team, user, service). Selecting a query tag with high group cardinality (such as unique UUID associated with job executions) can result in bottlenecking issues for both data ingestion and frontend rendering.

**Snowflake CCM object tags**

Object tags are user-defined strings that you can attach to Snowflake objects for enhanced auditability and cost analysis. For example, to track costs by team, tag your warehouses with the respective teams that use them.

All object tag configuration is done within [Snowflake][104].

Notes:
- **Tag Inheritance**: Snowflake objects adhere to a hierarchical structure, and the CCM integration considers inherited tags when submitting cost data.

{{< img src="cloud_cost/saas_costs/snowflake_setup.png" alt="Integrate with Snowflake to collect cost data." style="width:100%" >}}

[101]: https://app.datadoghq.com/integrations/snowflake-web
[102]: https://docs.snowflake.com/en/user-guide/organizations-connect
[103]: /integrations/snowflake-web/#cloud-cost-management
[104]: https://docs.snowflake.com/en/user-guide/object-tagging
[105]: https://docs.snowflake.com/en/sql-reference/parameters#query-tag
[106]: https://docs.snowflake.com/en/sql-reference/functions/parse_json

{{% /tab %}}

{{% tab "Databricks" %}}

1. Navigate to the [Databricks integration tile][101] in Datadog and click {{< ui >}}Configure{{< /ui >}}.
2. Enter the workspace name, url, client ID, and client secret corresponding to your Databricks service principal.
3. Under the {{< ui >}}Select products to set up integration{{< /ui >}} section, click the toggle for each account to enable Databricks `Cloud Cost Management`.
4. Enter a `System Tables SQL Warehouse ID` corresponding to your Databricks instance's warehouse to query for system table billing data.
5. Click {{< ui >}}Save Databricks Workspace{{< /ui >}}.

Your service principal requires read access to the [system tables](https://docs.databricks.com/aws/en/admin/system-tables/) within Unity Catalog. In Databricks, open the {{< ui >}}SQL Editor{{< /ui >}} and run the following commands, using the service principal's client ID (not its display name):
```sql
GRANT USE CATALOG ON CATALOG system TO `<CLIENT-ID>`;
GRANT USE SCHEMA ON CATALOG system TO `<CLIENT-ID>`;
GRANT SELECT ON CATALOG system TO `<CLIENT-ID>`;
```

Your Databricks cost data for the past 15 months can be accessed in Cloud Cost Management after 24 hours. To access the available data collected by each SaaS Cost Integration, see the [Data Collected section](#data-collected).

{{< img src="cloud_cost/saas_costs/databricks_setup_1.png" alt="Integrate with Databricks to collect cost data." style="width:100%" >}}

[101]: https://app.datadoghq.com/integrations/databricks

{{% /tab %}}


{{% tab "OpenAI" %}}

<div class="alert alert-danger">An <strong>admin-scoped API key is required</strong> to collect OpenAI cost data for Cloud Cost Management. Project-scoped API keys cannot collect cost data.</div>

1. Create an [admin API key][103] in your OpenAI account settings:
   - Log in to your [OpenAI Account][104].
   - Navigate to the [Admin Keys page][105] or go to {{< ui >}}API keys{{< /ui >}} under {{< ui >}}Organization settings{{< /ui >}} and select the {{< ui >}}Admin keys{{< /ui >}} tab.
   - Click {{< ui >}}Create a new secret key{{< /ui >}} and copy the created admin API key.
2. Navigate to the [OpenAI integration tile][102] in Datadog and click {{< ui >}}Add Account{{< /ui >}}.
3. Enter your OpenAI account name, input your admin API key, and optionally, specify tags.
4. Under the {{< ui >}}Resources{{< /ui >}} section, click the toggle for each account to enable `OpenAI Billing Usage Data Collection`.
5. Click {{< ui >}}Save{{< /ui >}}.

Your OpenAI cost data for the past 15 months can be accessed in Cloud Cost Management after 24 hours. To access the available data collected by each SaaS Cost Integration, see the [Data Collected section](#data-collected).

{{< img src="cloud_cost/saas_costs/openai_setup.png" alt="Integrate with OpenAI to collect cost data." style="width:100%" >}}

[102]: https://app.datadoghq.com/integrations/openai
[103]: https://platform.openai.com/docs/api-reference/admin-api-keys
[104]: https://platform.openai.com/
[105]: https://platform.openai.com/settings/organization/admin-keys

{{% /tab %}}

{{% tab "Anthropic" %}}

### 1. Generate an Admin API key

Begin by getting an [Admin API key](https://docs.anthropic.com/en/api/administration-api) from Anthropic. This key allows access to usage and cost reports across your organization.

1. Navigate to your organization's settings or reach out to your Anthropic account admin to create a new Admin API key.
2. Copy the API key to a secure location.

### 2. Configure the Datadog integration

1. In Datadog, go to [**Integrations > Anthropic Usage and Costs**](https://app.datadoghq.com/integrations?integrationId=anthropic-usage-and-costs).
2. On the {{< ui >}}Configure{{< /ui >}} tab, under {{< ui >}}Account details{{< /ui >}}, paste in the {{< ui >}}Admin API Key{{< /ui >}} from Anthropic.
3. Click {{< ui >}}Save{{< /ui >}}.

After you save your configuration, Datadog begins polling Anthropic usage and cost endpoints using this key, and populates metrics in your environment.

**Note**: To track costs for both Anthropic Enterprise and platform accounts, repeat the setup steps to add a separate account entry for each API key type. Use the [Admin API key](https://docs.anthropic.com/en/api/administration-api) for standard platform usage, and the Enterprise Analytics API key for Anthropic Enterprise usage.

{{% /tab %}}

{{% tab "ChatGPT Enterprise" %}}

<div class="alert alert-info">Datadog does not charge for ChatGPT Enterprise cost monitoring. Credit-priced usage is shown as estimated USD costs, which can differ from final OpenAI bills.</div>

### 1. Create a Costs-only admin API key

Use a ChatGPT Enterprise workspace with access to OpenAI's Costs API. A workspace owner or admin must create the key.

1. Open the ChatGPT Admin Console and select the ChatGPT Enterprise workspace.
2. Navigate to {{< ui >}}Credentials{{< /ui >}} > {{< ui >}}Admin keys{{< /ui >}} > {{< ui >}}Create new admin key{{< /ui >}}.
3. If you are a workspace owner, select {{< ui >}}Custom permissions{{< /ui >}}. Set {{< ui >}}Costs{{< /ui >}} to {{< ui >}}Read{{< /ui >}} and leave the other permission categories set to {{< ui >}}None{{< /ui >}}.
4. Create the key and copy its secret to a secure location.

Create this key in the ChatGPT Admin Console, not the OpenAI API Platform admin-key console. For details, see the [ChatGPT Enterprise integration setup][101].

### 2. Configure the Datadog integration

1. In Datadog, open the [ChatGPT Enterprise integration tile][102].
2. Select {{< ui >}}Install{{< /ui >}}, open {{< ui >}}Configure{{< /ui >}}, and select {{< ui >}}Add Account{{< /ui >}}.
3. Enter an {{< ui >}}Account name{{< /ui >}}, the {{< ui >}}ChatGPT Enterprise Admin API Key{{< /ui >}}, and the {{< ui >}}OpenAI Organization ID{{< /ui >}}.
4. Enable Cloud Cost Management data collection for the account and save the configuration.

The organization ID must be the `org-...` ID used by the Costs API for the workspace's Enterprise usage. Do not enter a ChatGPT workspace UUID or a Datadog organization ID. If you do not know the organization ID, contact your workspace owner or OpenAI support.

When you enable Cloud Cost Management, Datadog collects up to 30 days of available historical costs. Subsequent collection runs hourly. Recent usage can appear later because of OpenAI reporting delays and Datadog processing.

After cost data is collected, open [Cloud Cost Management Providers][103] to check the account. Then select {{< ui >}}ChatGPT Enterprise{{< /ui >}} on the [AI cost summary page][104]. OpenAI API Platform costs use the separate OpenAI integration.

### Cost reporting

ChatGPT Enterprise reports usage across ChatGPT Chat, ChatGPT Work, and Codex. For credit-priced usage, Cloud Cost Management includes OpenAI's estimated USD amount in cost totals, rather than the number of credits consumed. For usage billed directly in USD, it includes the reported USD amount. These usage costs may differ from final invoice amounts.

Model and user breakdowns depend on the fields OpenAI provides. For the available dimensions, see [Data collected][105].

[101]: /integrations/chatgpt-enterprise/#setup
[102]: https://app.datadoghq.com/integrations/chatgpt-enterprise
[103]: https://app.datadoghq.com/cost/settings/providers
[104]: /cloud_cost_management/ai_costs/
[105]: #data-collected

{{% /tab %}}

{{% tab "Grok Build" %}}

<div class="alert alert-warning">An Enterprise plan and team admin role are required to generate a Grok Build Admin API key. Standard team plan accounts return access denied errors.</div>

### 1. Generate an Admin API key

Begin by getting an Admin API key from Grok Build. This key allows access to usage and cost reports across your team.

1. In the Grok Build dashboard, navigate to **Settings > Advanced > Admin API Keys**.
2. Create a new Admin API key and copy it to a secure location.

### 2. Configure the Datadog integration

1. In Datadog, go to [**Integrations > Grok Build**][101].
2. On the {{< ui >}}Configure{{< /ui >}} tab, under {{< ui >}}Account details{{< /ui >}}, paste in the {{< ui >}}Admin API Key{{< /ui >}} from Grok Build.
3. Under the {{< ui >}}Resources{{< /ui >}} section, click the toggle for each account to enable `Collect cost data to view in Cloud Cost Management`.
4. Click {{< ui >}}Save{{< /ui >}}.

After you save your configuration, Datadog begins polling Grok Build usage and cost endpoints using this key, and populates metrics in your environment. Your Grok Build cost data for the past 15 months can be accessed in Cloud Cost Management after 24 hours. To access the available data collected by each SaaS Cost Integration, see the [Data Collected section](#data-collected).

[101]: https://app.datadoghq.com/integrations/cursor

{{% /tab %}}

{{% tab "Temporal Cloud" %}}

<div class="alert alert-warning">A service account with the <strong>Finance Admin</strong> or <strong>Account Owner</strong> role is required to generate a Temporal Cloud Billing API key. The Metrics Read-Only and Account Admin roles cannot access the Billing API.</div>

### 1. Generate a Billing API key

1. In Temporal Cloud, navigate to **Settings > Service Accounts > Create Service Account**.
2. Assign the service account the **Finance Admin** or **Account Owner** role.
3. Generate an API key for the service account and copy it to a secure location. Temporal Cloud only shows the key once.

### 2. Configure the Datadog integration

1. In Datadog, go to [**Integrations > Temporal Cloud Cost Management**][110].
2. Click {{< ui >}}Install Integration{{< /ui >}}, then click {{< ui >}}Configure{{< /ui >}}.
3. Click {{< ui >}}Add Account{{< /ui >}} and paste in the Billing API key from Temporal Cloud.
4. Click {{< ui >}}Save{{< /ui >}}.

After you save your configuration, Datadog begins polling the Temporal Cloud Billing API using this key, and populates metrics in your environment. Your Temporal Cloud cost data can be accessed in Cloud Cost Management within 25-30 hours. To access the available data collected by each SaaS Cost Integration, see the [Data Collected section](#data-collected).

[110]: https://app.datadoghq.com/integrations/temporal-cloud-costs

{{% /tab %}}

{{% tab "GitHub" %}}

1. Create a personal authorization token (classic), with the `manage_billing:enterprise` and `read:org` scopes on the [Personal Access Tokens][109] page in GitHub.
2. Navigate to the Datadog [GitHub Costs tile][108].
3. Click {{< ui >}}Add New{{< /ui >}}.
4. Enter an account name, your personal access token, and your enterprise name (in `enterprise-name` format), as well as any appropriate tags.
5. Click the checkmark button to save this account.

Your GitHub cost data for the past 15 months can be accessed in Cloud Cost Management within 24 hours. To access the available data collected by each SaaS Cost Integration, see the [Data Collected section](#data-collected).

{{< img src="cloud_cost/saas_costs/github_setup.png" alt="Integrate with GitHub to collect cost data." style="width:100%" >}}

[108]: https://app.datadoghq.com/integrations/github-costs
[109]: https://github.com/settings/tokens

{{% /tab %}}

{{% tab "Confluent Cloud" %}}

1. Create or acquire an API key with the [billing admin][102] role in Confluent Cloud.
2. Navigate to the [Confluent Cloud integration tile][101] in Datadog and click {{< ui >}}Add Account{{< /ui >}}.
3. Enter your Confluent Cloud account name, API key, API secret, and optionally, specify tags.
4. Under the {{< ui >}}Resources{{< /ui >}} section, click the toggle for {{< ui >}}Collect cost data to view in Cloud Cost Management{{< /ui >}}.
5. Click {{< ui >}}Save{{< /ui >}}.

Your Confluent Cloud cost data becomes available in Cloud Cost Management 24 hours after setup. This data automatically includes 12 months of history, the maximum provided by the Confluent billing API. Over the next three months, the data gradually expands to cover 15 months of history. To access the available data collected by each SaaS Cost Integration, see the [Data Collected section](#data-collected).

If you wish to collect cluster-level tags or business metadata tags for your costs, you can add a Schema Registry API key and secret. Please look into [Schema Management on Confluent Cloud][103] for more information.

{{< img src="cloud_cost/saas_costs/confluent_setup_1.png" alt="Integrate with Confluent to collect cost data." style="width:100%" >}}

[101]: https://app.datadoghq.com/integrations/confluent-cloud
[102]: https://docs.confluent.io/cloud/current/security/access-control/rbac/predefined-rbac-roles.html#billingadmin-role
[103]: https://docs.confluent.io/cloud/current/get-started/schema-registry.html#quick-start-for-schema-management-on-ccloud

{{% /tab %}}
{{% tab "MongoDB" %}}

1. [Create an API token][101] in MongoDB with `Organizational Billing Viewer` permissions, and add `Organizational Read Only` permissions for cluster resource tags.
2. Navigate to the [MongoDB Cost Management integration tile][102] in Datadog and click {{< ui >}}Add New{{< /ui >}}.
3. Enter your MongoDB account name, public key, private key, organizational ID, and optionally, specify tags.
4. Click {{< ui >}}Save{{< /ui >}}.

Your MongoDB cost data for the past 15 months can be accessed in Cloud Cost Management after 24 hours. To access the available data collected by each SaaS Cost Integration, see the [Data Collected section](#data-collected).

{{< img src="cloud_cost/saas_costs/mongodb_setup.png" alt="Integrate with MongoDB to collect cost data." style="width:100%" >}}

[101]: https://www.mongodb.com/docs/cloud-manager/reference/user-roles/#organization-roles
[102]: https://app.datadoghq.com/integrations/mongodb-cost-management

{{% /tab %}}

{{% tab "Elastic Cloud" %}}

1. Go to the [API Key][102] section in your Elastic Cloud organization's settings.
2. Click {{< ui >}}Create New Key{{< /ui >}}.
3. Choose a {{< ui >}}Name{{< /ui >}} and {{< ui >}}Expiration Date{{< /ui >}} for your API key.
4. Select the {{< ui >}}Billing Admin{{< /ui >}} role.
5. Click {{< ui >}}Create Key{{< /ui >}} to generate the key.
6. Go to the [Elastic Cloud integration tile][101] in Datadog
7. Click {{< ui >}}Add Account{{< /ui >}}.
8. Enter your {{< ui >}}Elastic Cloud Organization ID{{< /ui >}} and {{< ui >}}Billing API Key{{< /ui >}} in the account table.

Your Elastic Cloud cost data for the past 15 months can be accessed in Cloud Cost Management after 24 hours. To access the available data collected by each SaaS Cost Integration, see the [Data Collected section](#data-collected).

{{< img src="cloud_cost/saas_costs/elasticcloud_setup.png" alt="Integrate with Elastic Cloud to collect cost data." style="width:100%" >}}

[101]: https://app.datadoghq.com/integrations/elastic-cloud-ccm
[102]: https://cloud.elastic.co/account/keys

{{% /tab %}}

{{% tab "Fastly" %}}

1. Create an API token with at least the `"global:read"` scope and `"Billing"` role on the [Personal API tokens][101] page in Fastly.
2. Navigate to the [Fastly cost management integration tile][102] in Datadog and click {{< ui >}}Add New{{< /ui >}}.
3. Enter your Fastly account name and API token.
4. Click {{< ui >}}Save{{< /ui >}}.

Your Fastly cost data for the past 15 months can be accessed in Cloud Cost Management after 24 hours. To access the available data collected by each SaaS Cost Integration, see the [Data Collected section](#data-collected).

{{< img src="cloud_cost/saas_costs/fastly_setup_1.png" alt="Integrate with Fastly to collect cost data." style="width:100%" >}}

[101]: https://manage.fastly.com/account/personal/tokens
[102]: https://app.datadoghq.com/integrations/fastly-cost-management

{{% /tab %}}
{{% tab "Twilio" %}}

1. Navigate to the [Twilio integration tile][101] in Datadog and click {{< ui >}}Add Account{{< /ui >}}.
2. Under the {{< ui >}}Resources{{< /ui >}} section, click the toggle for each account to enable `Twilio in Cloud Cost Management`.
3. Enter an {{< ui >}}Account SID{{< /ui >}} for your Twilio account.
4. Click {{< ui >}}Save{{< /ui >}}.

Your Twilio cost data for the past 15 months can be accessed in Cloud Cost Management after 24 hours. To access the available data collected by each SaaS Cost Integration, see the [Data Collected section](#data-collected).

{{< img src="cloud_cost/saas_costs/twilio_setup.png" alt="Integrate with Twilio to collect cost data." style="width:100%" >}}

[101]: https://app.datadoghq.com/integrations/twilio

{{% /tab %}}

{{% tab "Cloudflare" %}}

<div class="alert alert-warning">Cloudflare cost collection requires the <strong>Account &gt; Billing &gt; Read</strong> permission on your Cloudflare API token (or a Global API Key whose user has a role that can read billing). Only accounts billed in USD are supported.</div>

1. In Cloudflare, ensure your API token has the **Account > Billing > Read** permission on the Account resource.
2. In Datadog, navigate to the [**Integrations > Cloudflare**][111] tile and click {{< ui >}}Configure{{< /ui >}}.
3. Add or edit a Cloudflare account, then enable Cloud Cost Management collection in the account's resource settings.
4. Click {{< ui >}}Save{{< /ui >}}.

After you save your configuration, Datadog collects Cloudflare billable usage and populates cost data in Cloud Cost Management within 24 hours. To view the available tags collected by each SaaS Cost Integration, see the [Data Collected section](#data-collected).

[111]: https://app.datadoghq.com/integrations/cloudflare

{{% /tab %}}

{{% tab "DeepInfra" %}}

<div class="alert alert-warning">The DeepInfra API key must include the <code>billing:read</code> scope to collect cost data. New API keys do not receive <code>billing:read</code> by default, so select it explicitly when creating the key.</div>

### 1. Create a DeepInfra API key

1. In the DeepInfra dashboard, open the [API keys][113] page.
2. Create an API key with the `billing:read` and `account:read` scopes, and copy the key.

### 2. Configure the Datadog integration

1. In Datadog, navigate to the [**Integrations > DeepInfra**][112] tile.
2. Click {{< ui >}}Install{{< /ui >}}, open {{< ui >}}Configure{{< /ui >}}, and click {{< ui >}}Add Account{{< /ui >}}.
3. Enter an **Account name** and paste your **DeepInfra API key**.
4. Enable **Collect cost data to view in Cloud Cost Management**, then click {{< ui >}}Save{{< /ui >}}.

DeepInfra reports costs monthly, so Cloud Cost Management shows month-to-date totals. When you first enable cost collection, Datadog runs a one-time 15-month backfill. To view the available tags collected by each SaaS Cost Integration, see the [Data Collected section](#data-collected).

[112]: https://app.datadoghq.com/integrations/deepinfra
[113]: https://deepinfra.com/dash/api_keys

{{% /tab %}}
{{< /tabs >}}

## Data Collected

You can view cost data on the [**Cloud Cost Explorer** page][3], the [Cloud Cost Tag Explorer][4], and in [dashboards][5], [notebooks][6], or [monitors][7]. You can also combine these cost metrics with other [cloud cost metrics][2] or observability metrics.

The following table contains a non-exhaustive list of out-of-the-box tags associated with each SaaS Cost integration.

{{< tabs >}}
{{% tab "Snowflake" %}}

<table>
  <thead>
    <tr>
      <th style="width: 200px;">Tag Name</th>
      <th>Tag Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>account_locator</code></td>
      <td>Locator for the account where the usage was consumed.</td>
    </tr>
    <tr>
      <td><code>account_name</code></td>
      <td>Name of the account where the usage was consumed.</td>
    </tr>
    <tr>
      <td><code>balance_source</code></td>
      <td>Source of the funds used to pay for the daily usage. The source can be one of the following:<br>- <b>capacity</b>: Usage paid with credits remaining on an organization's capacity commitment.<br>- <b>rollover</b>: Usage paid with rollover credits. When an organization renews a capacity commitment, unused credits are added to the balance of the new contract as rollover credits.<br>- <b>free usage</b>: Usage covered by the free credits provided to the organization.<br>- <b>overage</b>: Usage that was paid at on-demand pricing, which occurs when an organization has exhausted its capacity, rollover, and free credits.<br>- <b>rebate</b>: Usage covered by the credits awarded to the organization when it shared data with another organization.</td>
    </tr>
    <tr>
      <td><code>billing_type</code></td>
      <td>Indicates what is being charged or credited. Possible billing types include:<br>- <b>consumption</b>: Usage associated with compute credits, storage costs, and data transfer costs.<br>- <b>rebate</b>: Usage covered by the credits awarded to the organization when it shared data with another organization.<br>- <b>priority support</b>: Charges for priority support services. This charge is associated with a stipulation in a contract, not with an account.<br>- <b>vps_deployment_fee</b>: Charges for a Virtual Private Snowflake deployment.<br>- <b>support_credit</b>: Snowflake Support credited the account to reverse charges attributed to an issue in Snowflake.</td>
    </tr>
    <tr>
      <td><code>charge_description</code></td>
      <td>A description of the cost type associated with distinct line items. Descriptions differ for each cost type, represented by the <code>servicename</code> tag.</td>
    </tr>
    <tr>
      <td><code>contract_number</code></td>
      <td>Snowflake contract number for the organization.</td>
    </tr>
    <tr>
      <td><code>database_name</code></td>
      <td>Name of the database in which the query was executed (if applicable). Only found for <b>query attribution</b> costs.</td>
    </tr>
    <tr>
      <td><code>organization_name</code></td>
      <td>Name of the organization.</td>
    </tr>
    <tr>
      <td><code>query_hash</code></td>
      <td>Unique hash representing a parameterized version of the query for attribution purposes. Only found for <b>query attribution</b> costs.</td>
    </tr>
    <tr>
      <td><code>query_hash_version</code></td>
      <td>Version of the Snowflake query hash algorithm used to generate <code>query_hash</code>. Only found for <b>query attribution</b> costs.</td>
    </tr>
    <tr>
      <td><code>rating_type</code></td>
      <td>Indicates how the usage in the record is rated, or priced. Possible values include:<br>- <b>compute</b><br>- <b>data_transfer</b><br>- <b>storage</b><br>- <b>Other</b></td>
    </tr>
    <tr>
      <td><code>region</code></td>
      <td>Name of the region where the account is located.</td>
    </tr>
    <tr>
      <td><code>service_level</code></td>
      <td>Service level (edition) of the Snowflake account (Standard, Enterprise, or Business Critical).</td>
    </tr>
    <tr>
      <td><code>servicename</code></td>
      <td>Type of usage. Possible service types include:<br>- <b>automatic_clustering</b>: Refer to Automatic Clustering.<br>- <b>data_transfer</b>: Refer to Understanding data transfer cost.<br>- <b>logging</b>: Refer to Logging and Tracing Overview.<br>- <b>materialized_view</b>: Refer to Working with Materialized Views.<br>- <b>replication</b>: Refer to Introduction to replication and failover across multiple accounts.<br>- <b>query_acceleration</b>: Refer to Using the Query Acceleration Service.<br>- <b>search_optimization</b>: Refer to Search Optimization Service.<br>- <b>serverless_task</b>: Refer to Introduction to tasks.<br>- <b>snowpipe</b>: Refer to Snowpipe.<br>- <b>snowpipe_streaming</b>: Refer to Snowpipe Streaming.<br>- <b>storage</b>: Refer to Understanding storage cost.<br>- <b>warehouse_metering_query_attribution</b>: Refer to Virtual warehouse credit usage of queries with an execution time of 100ms or greater. Does not indicate usage of serverless or cloud services compute.<br>- <b>warehouse_metering_query_attribution</b>: Refer to Virtual warehouse credit usage of queries with execution time of 100ms or less, as well as idle warehouse time. Does not indicate usage of serverless or cloud services compute.</td>
    </tr>
    <tr>
      <td><code>user_name</code></td>
      <td>Name of the user or service account associated with the query.</td>
    </tr>
    <tr>
      <td><code>warehouse_id</code></td>
      <td>Identifier for the warehouse generating the cost.</td>
    </tr>
    <tr>
      <td><code>warehouse_name</code></td>
      <td>Name of the warehouse associated with this usage.</td>
    </tr>
    <tr>
      <td><code>warehouse_size</code></td>
      <td>Size of the warehouse (for example, Large, Medium).</td>
    </tr>
  </tbody>
</table>

{{% /tab %}}
{{% tab "Databricks" %}}

**Note**: The Databricks cost integration calculates costs using list prices and usage data. It does not reflect any negotiated or discounted rates.

<table>
  <thead>
    <tr>
      <th style="width: 220px;">Tag Name</th>
      <th>Tag Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>account_id</code></td>
      <td>ID of the account this report was generated for.</td>
    </tr>
    <tr>
      <td><code>billing_origin_product</code></td>
      <td>Product or feature originating the billing event (for example, JOBS, CLUSTERS).</td>
    </tr>
    <tr>
      <td><code>central_clean_room_id</code></td>
      <td>ID of the central clean room associated with the workload (if applicable).</td>
    </tr>
    <tr>
      <td><code>charge_description</code></td>
      <td>A combination of the cloud type and name of the associated SKU (for example, AWS - PREMIUM_ALL_PURPOSE_COMPUTE).</td>
    </tr>
    <tr>
      <td><code>cloud</code></td>
      <td>Cloud this usage is relevant for. Possible values are AWS, AZURE, and GCP.</td>
    </tr>
    <tr>
      <td><code>cluster_id</code></td>
      <td>ID of the cluster associated with this usage.</td>
    </tr>
    <tr>
      <td><code>custom_tags</code></td>
      <td>Custom tags applied to the usage, usually as key-value pairs for additional metadata or categorization.</td>
    </tr>
    <tr>
      <td><code>destination_region</code></td>
      <td>Region where the workload is directed (if applicable).</td>
    </tr>
    <tr>
      <td><code>dlt_maintenance_id</code></td>
      <td>Maintenance ID for Delta Live Tables (if applicable).</td>
    </tr>
    <tr>
      <td><code>dlt_pipeline_id</code></td>
      <td>ID of the Delta Live Tables pipeline (if applicable).</td>
    </tr>
    <tr>
      <td><code>dlt_tier</code></td>
      <td>Tier of Delta Live Tables service (if applicable).</td>
    </tr>
    <tr>
      <td><code>dlt_update_id</code></td>
      <td>Delta Live Table update ID associated with this usage (if applicable).</td>
    </tr>
    <tr>
      <td><code>endpoint_id</code></td>
      <td>ID of the endpoint for SQL-based or serving-related usage (if applicable).</td>
    </tr>
    <tr>
      <td><code>endpoint_name</code></td>
      <td>Name of the SQL or serving endpoint (if applicable).</td>
    </tr>
    <tr>
      <td><code>instance_pool_id</code></td>
      <td>ID of the instance pool used (if applicable).</td>
    </tr>
    <tr>
      <td><code>is_photon</code></td>
      <td>Indicates whether Photon processing was used (<code>true</code> or <code>false</code>).</td>
    </tr>
    <tr>
      <td><code>is_serverless</code></td>
      <td>Indicates if the usage pertains to a serverless compute resource (<code>true</code> or <code>false</code>).</td>
    </tr>
    <tr>
      <td><code>job_id</code></td>
      <td>Unique identifier for the job in Databricks.</td>
    </tr>
    <tr>
      <td><code>job_name</code></td>
      <td>Name of the job in Databricks (if applicable).</td>
    </tr>
    <tr>
      <td><code>job_run_id</code></td>
      <td>Identifier for the specific job run (if applicable).</td>
    </tr>
    <tr>
      <td><code>jobs_tier</code></td>
      <td>Tier of the job, such as <code>CLASSIC</code> or <code>PREMIUM</code>.</td>
    </tr>
    <tr>
      <td><code>networking</code></td>
      <td>Type of networking used for this job, if specified.</td>
    </tr>
    <tr>
      <td><code>node_type</code></td>
      <td>Type of node used in this billing record (for example, m5d.large).</td>
    </tr>
    <tr>
      <td><code>notebook_id</code></td>
      <td>ID of the notebook used in this billing record (if applicable).</td>
    </tr>
    <tr>
      <td><code>notebook_path</code></td>
      <td>Path to the notebook in Databricks (if applicable).</td>
    </tr>
    <tr>
      <td><code>record_id</code></td>
      <td>Unique ID for this record.</td>
    </tr>
    <tr>
      <td><code>run_name</code></td>
      <td>Name of the current job or workflow run (if applicable).</td>
    </tr>
    <tr>
      <td><code>serving_type</code></td>
      <td>Type of serving model used, if applicable (for example, Model Serving).</td>
    </tr>
    <tr>
      <td><code>source_region</code></td>
      <td>Originating region for this billing record (if applicable).</td>
    </tr>
    <tr>
      <td><code>sql_tier</code></td>
      <td>SQL tier associated with the usage (if applicable).</td>
    </tr>
    <tr>
      <td><code>usage_metadata</code></td>
      <td>Metadata related to the usage, which might include details like usage type, service category, or other relevant information.</td>
    </tr>
    <tr>
      <td><code>usage_type</code></td>
      <td>Type of usage being billed (for example, COMPUTE_TIME).</td>
    </tr>
    <tr>
      <td><code>warehouse_id</code></td>
      <td>ID of the SQL warehouse (if applicable).</td>
    </tr>
    <tr>
      <td><code>workspace_id</code></td>
      <td>ID of the Workspace this usage was associated with.</td>
    </tr>
  </tbody>
</table>

{{% /tab %}}

{{% tab "OpenAI" %}}

| Tag Name | Tag Description |
|---|---|
| `charge_description` | The name of the model whose costs are associated with the charge. |
| `organization_id` | The unique identifier of the organization. |
| `organization_name` | The name of the organization. |
| `project_id` | The unique identifier of the project. |
| `project_name` | The name of the project. |

{{% /tab %}}

{{% tab "Anthropic" %}}

| Tag Name | Tag Description |
|---|---|
| `workspace_id` | The unique identifier of the Anthropic workspace. |
| `workspace_name` | A tag-normalized version of the workspace name. |
| `display_workspace_name` | The unaltered name of the workspace. |
| `org_id` | The unique identifier of the Anthropic organization. |
| `org_name` | A tag-normalized version of the Anthropic organization's name. |
| `display_org_name` | The unaltered name of the organization. |
| `org_type` | The type of Anthropic account (for example, `enterprise` or `platform`). |
| `model_id` | The canonical Anthropic model identifier (for example, `claude-3-opus-20240229`). |
| `model` | An alias for `model_id`, provided for compatibility and consistency with usage and metrics. |
| `model_name` | The friendly name of the model (for example, `Claude 3 Opus`). |
| `service_tier` | The Anthropic service plan or tier associated with the usage (for example, `standard`, `pro`, `enterprise`). |
| `token_type` | The category of tokens consumed.|
| `context_window` | The context window size for the tokens (for example, `tier_0-200k`). |

{{% /tab %}}

{{% tab "ChatGPT Enterprise" %}}

| Tag Name | Tag Description |
|---|---|
| `model` | The model identifier reported by OpenAI. |
| `product` | The product that generated the usage, such as `ChatGPT`, `codex`, or `Work`. |
| `user_email` | The email address of the user who generated the usage, when provided by OpenAI. |
| `billing_mode` | The billing denomination: `credits` for credit-priced usage or `usd` for direct USD usage. |
| `service_tier` | The service tier reported for the usage. |

Available tags depend on the source record. Credit-priced usage contributes an estimated USD cost rather than a credit quantity to Cloud Cost Management cost totals.

{{% /tab %}}

{{% tab "Grok Build" %}}

| Tag Name | Tag Description |
|---|---|
| `billing_group` | The billing group within the Grok Build organization to which the usage is attributed. |
| `charge_type` | The category of the Grok Build charge (for example, `fast_premium`, `slow_premium`). |
| `hour` | The hour during which the usage was recorded, in UTC. |
| `is_headless` | Indicates whether the usage was generated by a headless session, such as a background agent running outside the Grok Build editor (`true` or `false`). |
| `max_mode` | Indicates whether the request used Grok Build Max, which routes queries to frontier models at higher cost (`true` or `false`). |
| `user` | The email address of the Grok Build user who incurred the cost. |

{{% /tab %}}

{{% tab "Temporal Cloud" %}}

**Note**: Custom Namespace Tags configured in Temporal Cloud are surfaced as dynamic `temporal_tag_<key>` tags (for example, a Namespace tagged `tmprl_project` appears as `temporal_tag_tmprl_project`).

| Tag Name | Tag Description |
|---|---|
| `namespace` | The Temporal Cloud Namespace to which the usage is attributed (for example, `replay-2025`). |
| `billing_account` | The Temporal Cloud billing account associated with the charge. |
| `billing_account_id` | The unique identifier of the Temporal Cloud billing account. |
| `resource_type` | The type of resource generating the usage (for example, `Namespace`). |
| `service_subcategory` | The category of usage driving the charge (for example, `Actions`, `Active Storage`, `Retained Storage`). |
| `sku_id` | The unique identifier of the Temporal Cloud SKU associated with the charge (for example, `business-actions`, `business-active-storage`). |
| `sku_meter` | The Temporal Cloud SKU meter used to calculate the charge (for example, `Actions`, `Active Storage`, `Retained Storage`). |
| `charge_category` | The category of the Temporal Cloud charge (for example, `usage`). |
| `pricing_unit` | The unit used to price the charge (for example, `GB/h`, `1 Million Actions`). |
| `usage_unit` | The unit of usage measured for the charge (for example, `GB/h`, `1 Million Actions`). |
| `unit_price` | The price per unit of usage. |
| `invoice_id` | The unique identifier of the Temporal Cloud invoice associated with the charge. |

{{% /tab %}}

{{% tab "GitHub" %}}

**Note**: The GitHub cost integration estimates costs based on list prices and usage data, and includes discount values when available. It does not account for any negotiated rates.

| Tag Name | Tag Description |
|---|---|
| `enterprise_name` | Alphanumeric string identifying the GitHub enterprise account. |
| `charge_description` | The description of the charge. |
| `product` | The product of usage, for example "actions" or "storage". |
| `organization_name` | The GitHub organization. |
| `repository_name` | The GitHub repository. |
| `model_name` | The model that generated a GitHub Copilot cost. |
| `user_email` | The email address of the user who generated a GitHub Copilot cost. Available only for GitHub enterprise accounts. |
| `copilot_user` | The GitHub username of the user who generated a GitHub Copilot cost. Available only for GitHub enterprise accounts. |
| `billing_currency` | The billing currency, for example "USD". |
| `discount` | If the cost item is a discount. |

{{% /tab %}}

{{% tab "Confluent Cloud" %}}

<table>
  <thead>
    <tr>
      <th style="width: 200px;">Tag Name</th>
      <th>Tag Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>charge_description</code></td>
      <td>The subtype of the cost (for example, KAFKA_NETWORK_WRITE).</td>
    </tr>
    <tr>
      <td><code>environment_id</code></td>
      <td>The unique identifier for the environment.</td>
    </tr>
    <tr>
      <td><code>network_access_type</code></td>
      <td>Network access type for the cluster. Possible values are <code>INTERNET</code>, <code>TRANSIT_GATEWAY</code>, <code>PRIVATE_LINK</code>, and <code>PEERED_VPC</code>.</td>
    </tr>
    <tr>
      <td><code>product</code></td>
      <td>Product name. Possible values include <code>KAFKA</code>, <code>CONNECT</code>, <code>KSQL</code>, <code>AUDIT_LOG</code>, <code>STREAM_GOVERNANCE</code>, <code>CLUSTER_LINK</code>, <code>CUSTOM_CONNECT</code>, <code>FLINK</code>, <code>SUPPORT_CLOUD_BASIC</code>, <code>SUPPORT_CLOUD_DEVELOPER</code>, <code>SUPPORT_CLOUD_BUSINESS</code>, and <code>SUPPORT_CLOUD_PREMIER</code>.</td>
    </tr>
    <tr>
      <td><code>resource_id</code></td>
      <td>The unique identifier of the Confluent resource.</td>
    </tr>
    <tr>
      <td><code>resource_name</code></td>
      <td>The name of the Confluent resource.</td>
    </tr>
  </tbody>
</table>

{{% /tab %}}

{{% tab "Elastic Cloud" %}}

| Tag Name | Tag Description |
|---|---|
| `charge_description` | The SKU of a charge. |
| `kind` | The type of resource. |
| `name` | The unique identifier of the Elastic Cloud resource. |
| `price_per_hour` | The cost of the Elastic Cloud resource per hour. |

{{% /tab %}}
{{% tab "MongoDB" %}}

| Tag Name | Tag Description |
|---|---|
| `charge_description` | The description of a charge. |
| `cluster_name` | The name of the cluster that incurred the charge. |
| `group_id` | ID of the project with which the line item is associated. |
| `invoice_id` | The unique identifier of the invoice. |
| `mongo_org_id` | MongoDB organization ID. |
| `replica_set_name` | Name of the replica set with which the line item is associated. |
| `resource_tags` | Arbitrary tags on clusters set by users, usually as key-value pairs. |
| `status` | State of the payment. |

{{% /tab %}}

{{% tab "Fastly" %}}

<table>
  <thead>
    <tr>
      <th style="width: 200px;">Tag Name</th>
      <th>Tag Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>charge_description</code></td>
      <td>The description of the charge.</td>
    </tr>
    <tr>
      <td><code>credit_coupon_code</code></td>
      <td>Code of any coupon or credit applied to this cost entry (if available).</td>
    </tr>
    <tr>
      <td><code>plan_name</code></td>
      <td>Name of the plan under which this service falls, often matching "product_line".</td>
    </tr>
    <tr>
      <td><code>product_name</code></td>
      <td>Name of the specific product being billed (for example, "North America Bandwidth").</td>
    </tr>
    <tr>
      <td><code>product_group</code></td>
      <td>Group or category of the product, such as "Full Site Delivery".</td>
    </tr>
    <tr>
      <td><code>product_line</code></td>
      <td>Line of products to which this item belongs, for example, "Network Services".</td>
    </tr>
    <tr>
      <td><code>region</code></td>
      <td>Region where the service usage occurred (for example, "North America").</td>
    </tr>
    <tr>
      <td><code>service_name</code></td>
      <td>Name of the service associated with this cost entry, often matching the <code>product_name</code>.</td>
    </tr>
    <tr>
      <td><code>usage_type</code></td>
      <td>Type of usage being billed (for example, "Bandwidth").</td>
    </tr>
    <tr>
      <td><code>usage_type_cd</code></td>
      <td>Code or label representing the type of usage, such as "North America Bandwidth".</td>
    </tr>
  </tbody>
</table>

{{% /tab %}}
{{% tab "Twilio" %}}

<table>
  <thead>
    <tr>
      <th style="width: 200px;">Tag Name</th>
      <th>Tag Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>account_sid</code></td>
      <td>Alphanumeric string identifying the Twilio account.</td>
    </tr>
    <tr>
      <td><code>category</code></td>
      <td>The category of usage. For more information, see <a href="https://www.twilio.com/docs/usage/api/usage-record#usage-categories" target="_blank">Usage Categories</a>.</td>
    </tr>
    <tr>
      <td><code>charge_description</code></td>
      <td>The description of the charge.</td>
    </tr>
    <tr>
      <td><code>count_unit</code></td>
      <td>The units in which count is measured, such as calls for calls or messages for SMS.</td>
    </tr>
    <tr>
      <td><code>usage_unit</code></td>
      <td>The units in which usage is measured, such as minutes for calls or messages for SMS.</td>
    </tr>
  </tbody>
</table>

[101]: https://www.twilio.com/docs/usage/api/usage-record#usage-categories

{{% /tab %}}

{{% tab "Cloudflare" %}}

| Tag Name | Tag Description |
|---|---|
| `cloudflare_account_id` | The unique identifier of the Cloudflare account associated with the charge. |
| `cloudflare_account_name` | The name of the Cloudflare account associated with the charge. |
| `service_family` | The Cloudflare service family (for example, `Workers`). |
| `servicename` | The Cloudflare service or usage metric name. |
| `subscription_id` | The Cloudflare subscription ID associated with the charge (when present). |
| `zone_id` | The Cloudflare zone ID for zone-scoped charges (when present). |
| `zone_name` | The Cloudflare zone name for zone-scoped charges (for example, `example.com`, when present). |
| `charge_description` | The description of the charge, including zone or account scope. |

{{% /tab %}}

{{% tab "DeepInfra" %}}

| Tag Name | Tag Description |
|---|---|
| `deepinfra_account_uid` | The unique identifier of the DeepInfra account associated with the charge. |
| `model` | The model name associated with the charge (for example, `meta-llama/Meta-Llama-3-70B-Instruct`). |
| `pricing_type` | The pricing dimension for the line item (for example, `input_tokens`, `output_tokens`, `uptime`). |
| `task` | The model task category (when present). |
| `model_provider` | The upstream model provider (when present). |
| `plan_id` | The DeepInfra plan identifier (when present). |
| `contract` | The contract identifier (when present). |
| `discount` | The discount name applied to the line item (when present). |
| `private` | Whether the deployment is private (`true` or `false`, when present). |
| `charge_description` | The description of the charge (`<model> (<pricing_type>)`). |

{{% /tab %}}
{{< /tabs >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /cloud_cost_management/setup/custom
[2]: /cloud_cost_management
[3]: https://app.datadoghq.com/cost/explorer
[4]: https://app.datadoghq.com/cost/tags?cloud=custom
[5]: /dashboards
[6]: /notebooks
[7]: /monitors/types/cloud_cost
[8]: https://app.datadoghq.com/cost/settings/accounts

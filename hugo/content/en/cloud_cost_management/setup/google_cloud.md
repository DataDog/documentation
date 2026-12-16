---
title: Google Cloud
disable_toc: false
aliases:
- /cloud_cost_management/google_cloud/
further_reading:
- link: "/cloud_cost_management/"
  tag: "Documentation"
  text: "Cloud Cost Management"
- link: "/cloud_cost_management/setup/aws"
  tag: "Documentation"
  text: "Gain insights into your AWS bill"
- link: "/cloud_cost_management/azure"
  tag: "Documentation"
  text: "Gain insights into your Azure bill"
- link: "/cloud_cost_management/oracle"
  tag: "Documentation"
  text: "Gain insights into your Oracle bill"
---


## Overview

To use Google Cloud Cost Management in Datadog, follow these steps:
1. Configure the [Google Cloud Platform Integration][12]
2. Set up the [detailed usage cost export][13] with the necessary permissions (Google Service APIs, export project access, and BigQuery Dataset access)
3. Create or select a [Google Cloud Storage bucket][15] with the necessary permissions (Bucket access)

## Setup

You can setup using the [API][18], [Terraform][19], or directly in Datadog by following the instructions below.

### Configure the Google Cloud Platform integration
Navigate to [Setup & Configuration][3], add a Google Cloud Platform account and follow the steps to configure the Google Cloud Platform integration.

<div class="alert alert-danger">
The Datadog Google Cloud Platform integration allows Cloud Costs to automatically monitor all projects this service account has access to.
To limit infrastructure monitoring hosts for these projects, apply tags to the hosts. Then define whether the tags should be included or excluded from monitoring in the {{< ui >}}Limit Metric Collection Filters{{< /ui >}} section of the integration page.
</div>

{{< img src="cloud_cost/gcp_integration_limit_metric_collection.png" alt="Limit metric collection filters section configured in the Google Cloud Platform integration page" >}}

### Enable detailed usage cost export
<div class="alert alert-info">
The <a href="https://cloud.google.com/billing/docs/how-to/export-data-bigquery-tables/detailed-usage">detailed usage cost data</a> provides all the information included in the standard usage cost data, along with additional fields that provide granular, resource-level cost data.
</div>

 1. Navigate to [Billing Export][1] under Google Cloud console *Billing*.
 2. Enable the [Detailed Usage cost][2] export (select or create a project and a BigQuery dataset).
 3. Document the {{< ui >}}Billing Account ID{{< /ui >}} for the billing account where the export was configured, as well as the export {{< ui >}}Project ID{{< /ui >}} and {{< ui >}}Dataset Name{{< /ui >}}.

{{< img src="cloud_cost/billing_export.png" alt="Google Cloud project and dataset info highlighted" >}}

_Newly created BigQuery billing export datasets only contain the most recent two months of data. It can take a day or two for this data to backfill in BigQuery._

#### Enable Google Service APIs
The following permissions allow Datadog to access and transfer the billing export into the storage bucket using a scheduled BigQuery query.

- Enable the [BigQuery API][5].
  1. In the Google Cloud console, go to the project selector page and select your Google Cloud project.
  2. Enable billing on your project for all transfers.

- Enable the [BigQuery Data Transfer Service][5].
  1. Open the BigQuery Data Transfer API page in the API library.
  2. From the dropdown menu, select the project that contains the service account.
  3. Click the {{< ui >}}ENABLE{{< /ui >}} button.

  **Note:** BigQuery Data Transfer API needs to be enabled on the Google Project that contains the service account.

### (Optional) Enable committed use discounts metadata export

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">The committed use discounts metadata export is not available on the {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

Enable the [committed use discounts (CUD) metadata export][20] to see start and end dates, committed amounts, and other properties of your [spend-based committed use discounts][21] in the [Commitments Inventory][22]. The export includes CUDs purchased in projects linked to the billing account, including expired commitments.

To enable CUD metadata export:

1. In the Google Cloud console, go to **Billing > [Billing Export][1]**.
2. Enable the [Committed Use Discounts Export][2]. Select a project and enter a new linked dataset name. Google Cloud creates the linked dataset.
3. Select the {{< ui >}}Location Type{{< /ui >}} and the region or multi-region that matches your detailed usage cost export dataset. You cannot change the location after creating the dataset.
4. Click {{< ui >}}Save{{< /ui >}}.
5. Record the export {{< ui >}}Project ID{{< /ui >}} and {{< ui >}}Linked Dataset Name{{< /ui >}}. Enter these as the {{< ui >}}CUD Metadata Project ID{{< /ui >}} and {{< ui >}}CUD Metadata Dataset ID{{< /ui >}} when you [configure Cloud Cost](#configure-cloud-cost). Both the Terraform and Manual setup forms accept these fields.

{{< img src="cloud_cost/commitments/cud_metadata_export.png" alt="Google Cloud CUD export configuration with project, linked dataset, location type, and multi-region fields highlighted." >}}

Select the tab that matches your setup method to grant Datadog the necessary permissions.

{{< tabs >}}

{{% tab "Terraform" %}}

{{< img src="cloud_cost/setup/gcp_terraform_setup.png" alt="Cloud Cost Management setup form in Terraform mode" style="width:100%" >}}

### Define configuration details

Enter the following details for your configuration:

* **GCP Storage Bucket**: Select **Yes** to create a storage bucket, or select **No** to use an existing bucket.

    **Note**: If using an existing bucket, verify that the bucket is co-located with the BigQuery export dataset.

* **Bucket name**: The name of your new or existing GCP storage bucket.
* **Region**: The GCP region of your bucket. For example, `northamerica-northeast1`.
* **Billing account ID**: The ID of the billing account that your usage cost export reports costs for.
* **Export project name and ID**: The name and ID of your export project.
* **Export dataset name and ID**: The name and ID of your export dataset.
* **CUD Metadata Project ID** and **CUD Metadata Dataset ID** (optional): The project ID and linked dataset name of your [CUD metadata export](#optional-enable-committed-use-discounts-metadata-export). Fill in both fields, or leave both empty to skip the CUD metadata export.

### Create cost export and enable Google Service APIs

Complete the [Enable detailed usage cost export](#enable-detailed-usage-cost-export) and [Enable Google Service APIs](#enable-google-service-apis) steps above, then return to CCM.

If you entered CUD metadata fields, also complete the [CUD metadata export](#optional-enable-committed-use-discounts-metadata-export) steps.

### Copy generated Terraform HCL and apply changes

In the CCM Terraform setup UI, follow the instructions in the **Apply Terraform Configuration** step. Resolve any issues that appear while running `terraform plan` or `terraform apply` before returning to CCM to confirm account creation.

### Manage the CUD metadata export with Terraform

The CUD metadata export requires v4.33.0 or later of the Datadog Terraform provider. When you fill in the CUD metadata fields, the generated HCL grants the service account two roles: `roles/bigquery.dataViewer` on the CUD metadata dataset and `roles/bigquery.readSessionUser` on the CUD metadata project. It also adds `cud_metadata_config` to the [`datadog_gcp_uc_config`][23] resource. `table_id` is always `cud_subscriptions_export`, the table name Google Cloud uses for the export.

To add the export to an account you already manage with Terraform, add the resources in the following example to your configuration and run `terraform apply`. Terraform updates the account in place.

{{< code-block lang="hcl" >}}
resource "google_bigquery_dataset_iam_member" "cud_reader" {
  project    = "<CUD_METADATA_PROJECT_ID>"
  dataset_id = "<CUD_METADATA_DATASET_ID>"
  role       = "roles/bigquery.dataViewer"
  member     = "serviceAccount:<SERVICE_ACCOUNT_EMAIL>"
}

resource "google_project_iam_member" "cud_read_session" {
  project = "<CUD_METADATA_PROJECT_ID>"
  role    = "roles/bigquery.readSessionUser"
  member  = "serviceAccount:<SERVICE_ACCOUNT_EMAIL>"
}

resource "datadog_gcp_uc_config" "gcp_uc_config" {
  # ... billing export and bucket attributes ...

  cud_metadata_config = {
    project_id = "<CUD_METADATA_PROJECT_ID>"
    dataset_id = "<CUD_METADATA_DATASET_ID>"
    table_id   = "cud_subscriptions_export"
  }

  depends_on = [
    # ... billing export and bucket role bindings ...
    google_bigquery_dataset_iam_member.cud_reader,
    google_project_iam_member.cud_read_session,
  ]
}
{{< /code-block >}}

When you manage the CUD metadata export with Terraform, note the following:

- If `terraform apply` fails with a CUD metadata permission or dataset error right after it creates the role bindings, run `terraform apply` again.
- To turn off the CUD metadata export, remove `cud_metadata_config` from the resource and run `terraform apply`.
- If you [import][24] an existing account with a hand-written `datadog_gcp_uc_config` block, declare `cud_metadata_config` with the account's current values. Otherwise, the next `terraform apply` turns off the export. Configuration generated with `terraform plan -generate-config-out` already includes it.
- If Terraform replaces the `datadog_gcp_uc_config` resource and the resource doesn't declare `cud_metadata_config`, the replacement removes any CUD metadata export configured in Datadog.
- When the resource declares `cud_metadata_config`, the next `terraform apply` reverts changes made to the CUD metadata export in Datadog.

[23]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/gcp_uc_config
[24]: https://developer.hashicorp.com/terraform/language/import/generating-configuration

{{% /tab %}}

{{% tab "Manual" %}}

{{< img src="cloud_cost/setup/gcp_manual_setup_cud_metadata.png" alt="Cloud Cost Management setup form in manual mode" style="width:100%" >}}

#### Configure export project access
[Add the service account as a principal on the export dataset project resource][7]:
1. Navigate to the IAM page in the Google Cloud console and select the export dataset project.
2. Select the service account as a principal.
3. Grant one or more roles that together contain the following permissions:
    * `bigquery.jobs.create`
    * `bigquery.transfers.get`
    * `bigquery.transfers.update`

  **Note:** This can be a custom role, or you can use the existing Google Cloud role `roles/bigquery.admin`.

#### Configure export BigQuery dataset access
[Add the service account as a principal on the export BigQuery dataset resource][8]:
1. In the Explorer pane on the BigQuery page, expand your project and select the export BigQuery dataset.
2. Click {{< ui >}}Sharing{{< /ui >}} > {{< ui >}}Permissions{{< /ui >}} and then {{< ui >}}add principal{{< /ui >}}.
3. In the new principals field, enter the service account.
4. Grant one or more roles that together contain the following permissions:
    * `bigquery.datasets.get`
    * `bigquery.tables.create`
    * `bigquery.tables.delete`
    * `bigquery.tables.export`
    * `bigquery.tables.get`
    * `bigquery.tables.getData`
    * `bigquery.tables.list`
    * `bigquery.tables.update`
    * `bigquery.tables.updateData`

  **Note:** This can be a custom role, or you can use the existing Google Cloud role `roles/bigquery.dataEditor`.

#### (Optional) Configure CUD metadata project access
[Add the service account as a principal on the CUD metadata project resource][7]:
1. Navigate to the IAM page in the Google Cloud console and select the CUD metadata project.
2. Select the service account as a principal.
3. Grant one or more roles that together contain the following permissions:
    * `bigquery.datasets.get`
    * `bigquery.readsessions.create`
    * `bigquery.readsessions.getData`
    * `bigquery.readsessions.update`
    * `bigquery.tables.get`
    * `bigquery.tables.getData`
    * `bigquery.tables.list`

  **Note:** This can be a custom role, or you can use the existing Google Cloud roles `roles/bigquery.dataViewer` and `roles/bigquery.readSessionUser`.

#### Configure bucket access
[Add the service account as a principal on the GCS bucket resource][6]:
1. Navigate to the Cloud Storage Buckets page in the Google Cloud console, and select your bucket.
2. Select the permissions tab and click the {{< ui >}}grant access{{< /ui >}} button.
3. In the new principals field, enter the service account.
4. Grant one or more roles that together contain the following permissions:
   * `storage.buckets.get`
   * `storage.objects.create`
   * `storage.objects.delete`
   * `storage.objects.get`
   * `storage.objects.list`

  **Note:** This can be a custom role, or you can use the existing Google Cloud roles `roles/storage.legacyObjectReader` and `roles/storage.legacyBucketWriter`.

[6]: https://cloud.google.com/storage/docs/access-control/using-iam-permissions#bucket-add
[7]: https://cloud.google.com/iam/docs/granting-changing-revoking-access#grant-single-role
[8]: https://cloud.google.com/bigquery/docs/control-access-to-resources-iam#grant_access_to_a_dataset

{{% /tab %}}

{{< /tabs >}}

### Create or select a Google Cloud Storage bucket
Cloud Cost Management uses a GCP storage bucket to receive data extracted from your Detailed Usage Cost BigQuery dataset (prefixed with `datadog_cloud_cost_detailed_usage_export`). You can create a new bucket or use an existing one.

**Note:** The bucket [must be co-located][9] with the BigQuery export dataset.

### (Optional) Configure cross-project service authorization:
If your integrated Service Account exists in a different Google Cloud Platform project than your billing export dataset, you need to [grant cross-project service account authorization][10]:

1. Trigger the service agent creation by following the [official documentation][11] using the following values:
   * ENDPOINT: `bigquerydatatransfer.googleapis.com`
   * RESOURCE_TYPE: `project`
   * RESOURCE_ID: export dataset project<br><br>

     This creates a new service agent that looks like `service-<billing project number>@gcp-sa-bigquerydatatransfer.iam.gserviceaccount.com`.


2. Add the BigQuery Data Transfer Service Account role created by the trigger as a principal on your service account
3. Assign it the `roles/iam.serviceAccountTokenCreator` role.

### Configure Cloud Cost
Continue to follow the steps indicated in [Setup & Configuration][3].

**Note**: Data can take 48 to 72 hours after setup to stabilize in Datadog.

### Getting historical data

Newly created BigQuery billing export datasets only contain the most recent 2 months of data. It can take a day or two for this data to backfill in BigQuery. Datadog automatically ingests up to 15 months of available historical cost data once it appears in the BigQuery table.

Google Cloud does not provide a process for backfilling additional historical data beyond the 2 months automatically included when the BigQuery export is first created.

## Cost types
You can visualize your ingested data using the following cost types:

| Cost Type                                       | Description |
|-------------------------------------------------| ----------------------------------|
| `gcp.cost.amortized`                            | Total cost of resources allocated at the time of usage over an interval. Costs include promotion credits as well as committed usage discount credits. |
| `gcp.cost.amortized.shared.resources.allocated` | All of your Google Cloud Platform amortized costs, with additional breakdowns and insights for container workloads. Requires [container cost allocation][14].|
| `gcp.cost.ondemand`                             | Total public, on-demand cost of resources before public and private discounts are applied over an interval. |

### Out-of-the-box tags

Datadog automatically enriches your Google Cloud cost data with tags from multiple sources. For a comprehensive overview of how tags are applied to cost data, see [Tags][17].

The following out-of-the-box tags are derived from your [detailed usage cost report][16] and make it easier to discover and understand cost data:

| Tag Name                         | Tag Description       |
| ---------------------------- | ----------------- |
| `google_product`             | The Google service being billed.|
| `google_cost_type`           | The type of charge covered by this item (for example, regular, tax, adjustment, or rounding error).|
| `google_usage_type`          | The usage details of the item (for example, Standard Storage US).|
| `google_location`            | The location associated with the item at the level of a multi-region, country, region, or zone.|
| `google_region`              | The region associated with the item.|
| `google_zone`                | The availability zone associated with the item.|
| `google_pricing_usage_unit`  | The pricing unit used for calculating the usage cost (for example, gibibyte, tebibyte, or year).|
| `google_is_unused_reservation`| Whether the usage was reserved but not used.|
| `service_description` | The Google Cloud service (such as Compute Engine or BigQuery). |
| `project_id` | The ID of the Google Cloud project that generated the Cloud Billing data. |
| `project_name` | The name of the Google Cloud project that generated the Cloud Billing data. |
| `cost_type` | The type of cost this line item represents: `regular`, `tax`, `adjustment`, or `rounding error`. |
| `sku_description` | A description of the resource type used, describing the usage details of the resource. |
| `resource_name` | A name customers add to resources. This may not be on all resources. |
| `global_resource_name` | A globally unique resource identifier generated by Google Cloud. |

#### Cost and observability correlation

Viewing costs in context of observability data is important to understand how infrastructure changes impact costs, identify why costs change, and optimize infrastructure for both costs and performance. Datadog updates resource identifying tags on cost data for top Google products to simplify correlating observability and cost metrics.

For example, to view cost and utilization for each Cloud SQL database, you can make a table with `gcp.cost.amortized`, `gcp.cloudsql.database.cpu.utilization`, and `gcp.cloudsql.database.memory.utilization` (or any other Cloud SQL metric) and group by `database_id`. Or, to see Cloud Function usage and costs side by side, you can graph `gcp.cloudfunctions.function.execution_count` and `gcp.cost.amortized` grouped by `function_name`.

The following out-of-the-box tags are available:
| Google Product     | Tag(s)                        |
| -------------------| ----------------------------- |
| Compute Engine     | `instance_id`, `instance-type`|
| Cloud Functions    | `function_name`               |
| Cloud Run          | `job_name`, `service_name`    |
| Cloud SQL          | `database_id`                 |
| Cloud Spanner      | `instance_id`                 |
| App Engine         | `module_id`                   |
| BigQuery           | `project_id`, `dataset_id`    |
| Kubernetes Engine  | `cluster_name`                |

### Container allocation
**Container allocation** metrics contain all of the same costs as the Google Cloud Platform metrics, but with additional breakdowns and insights for container workloads. See [Container Cost Allocation][14] for more details.

## Further reading
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://console.cloud.google.com/billing/export/
[2]: https://cloud.google.com/billing/docs/how-to/export-data-bigquery-setup
[3]: https://app.datadoghq.com/cost/setup
[4]: https://app.datadoghq.com/integrations/google-cloud-platform
[5]: https://cloud.google.com/bigquery/docs/enable-transfer-service
[9]: https://cloud.google.com/bigquery/docs/exporting-data#data-locations
[10]: https://cloud.google.com/bigquery/docs/enable-transfer-service#cross-project_service_account_authorization
[11]: https://cloud.google.com/iam/docs/create-service-agents#create
[12]: /integrations/google_cloud_platform/
[13]: /cloud_cost_management/setup/google_cloud/#enable-detailed-usage-cost-export
[14]: /cloud_cost_management/container_cost_allocation/
[15]: /cloud_cost_management/setup/google_cloud/#create-or-select-a-google-cloud-storage-bucket
[16]: https://cloud.google.com/billing/docs/how-to/export-data-bigquery-tables/detailed-usage
[17]: /cloud_cost_management/tags
[18]: /api/latest/cloud-cost-management/#create-google-cloud-usage-cost-config
[19]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/gcp_uc_config
[20]: https://cloud.google.com/billing/docs/how-to/export-data-bigquery-tables/cud-export
[21]: https://cloud.google.com/docs/cuds-spend-based
[22]: /cloud_cost_management/planning/commitment_programs/#commitments-inventory

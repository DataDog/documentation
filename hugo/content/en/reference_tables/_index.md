---
title: Reference Tables
description: "Combine custom metadata with Datadog data by uploading CSV files or connecting cloud storage to enrich logs, security data, and analytics."
aliases:
  - /logs/guide/enrichment-tables/
  - /logs/guide/reference-tables/
  - /integrations/guide/reference-tables
further_reading:
- link: "/reference_tables/guide/create-update-delete-reference-table-with-api/"
  tag: "Guide"
  text: "Creating, updating, and deleting a Reference Table with the API"
- link: "/logs/log_configuration/processors"
  tag: "Documentation"
  text: "Use the lookup processor to enrich logs from a Reference Table"
- link: "/logs/explorer/advanced_search#filter-logs-based-on-reference-tables"
  tag: "Documentation"
  text: "Filter logs based on Reference Tables"
- link: "/sheets/#lookup"
  tag: "Documentation"
  text: "Sheets lookup"
- link: "/events/pipelines_and_processors/lookup_processor/"
  tag: "Documentation"
  text: "Lookup processor for Events"
- link: "/cloud_cost_management/tag_pipelines/#map-multiple-tags"
  tag: "Documentation"
  text: "Use Reference Tables to add multiple tags to cost data"
- link: "/metrics/reference_table_joins_with_metrics/"
  tag: "Documentation"
  text: "Learn about Reference Table joins with metrics"
- link: "https://www.datadoghq.com/blog/observability-pipelines-reference-tables-log-enrichment/"
  tag: "Blog"
  text: "Add dynamically updating context to logs with Reference Tables and Observability Pipelines"
- link: 'https://www.datadoghq.com/blog/add-context-with-reference-tables/'
  tag: 'Blog'
  text: 'Add more context to your logs with Reference Tables'
- link: 'https://www.datadoghq.com/blog/reference-tables/'
  tag: 'Blog'
  text: 'Enrich your existing Datadog telemetry with custom metadata using Reference Tables'
- link: 'https://www.datadoghq.com/blog/add-context-with-reference-tables-in-cloud-siem/'
  tag: 'Blog'
  text: 'Add more context to Cloud SIEM detections and investigations with Datadog Reference Tables'
- link: "https://www.datadoghq.com/blog/observability-pipelines-servicenow-cmdb-enrichment"
  tag: "Blog"
  text: "Enrich logs with ServiceNow CMDB context before routing to any SIEM or logging tool"
- link: "https://www.datadoghq.com/blog/observability-pipelines-mssp"
  tag: "Blog"
  text: "Simplify log collection and aggregation for MSSPs with Datadog Observability Pipelines"
---

## Overview

Reference Tables allow you to combine custom metadata with information already in Datadog. You can define new entities like customer details, service names and information, or IP addresses by uploading a CSV, Parquet, or NDJSON file containing a table of information. The entities are represented by a primary key in a Reference Table and the associated metadata.

{{< img src="reference_tables/reference_table.png" alt="A reference table with data populated in the columns for org id, org name, parent org, account owner, and csm" style="width:100%;">}}

For example, you can:

- **Enrich logs and security data for faster investigations:** Correlate logs, traces, and security events with up-to-date business context—such as customer names, account owners, threat intelligence, or error code descriptions—to accelerate troubleshooting and analysis.
- **Segment users and resources for targeted analytics and cost management:** Group users, customers, or cloud resources into meaningful segments (like user tiers, teams, or business units) for deeper product analytics and precise cost attribution using tools like Tag Pipelines.
- **Enhance data for advanced querying and reporting:** Join external data from Reference Tables in Sheets, DDSQL Editor, or Notebooks to perform complex queries, aggregations, and build custom reports without technical expertise.

## Create a Reference Table

Datadog supports the following data sources, including integrations and manual file upload:

{{< tabs >}}
{{% tab "Manual upload" %}}

Click {{< ui >}}New Reference Table +{{< /ui >}}, then upload a file, name the appropriate columns, and define the primary key for lookups. For the supported formats, see [File formats](#file-formats).

{{< img src="reference_tables/schema_setup.png" alt="The Define the Schema section showing a table with org_id marked as the primary key and columns with data for org id, org name, parent org, account owner, and csm " style="width:100%;">}}

**Note**: The manual upload method supports files up to 200MB.

After creating a table, [edit its rows in the UI](#edit-rows-in-the-ui) without uploading another CSV file.

{{% /tab %}}
{{% tab "Cloud storage" %}}

Cloud storage syncs support the formats listed in [File formats](#file-formats).

{{% collapse-content title="Amazon S3" level="h3" id="amazon-s3" %}}

Reference Tables can automatically pull a file from an Amazon S3 bucket to keep your data up to date. The integration looks for changes to the file in S3, and when the file is updated it replaces the Reference Table with the new data. This also enables API updating with the S3 API after the initial Reference Table is configured. **Note**: Reference Tables are not replaced if the content of the file is unchanged.

To update Reference Tables from S3, Datadog uses the IAM role in your AWS account that you configured for the [AWS integration][1]. If you have not yet created that role, [follow these steps][2] to do so. To allow that role to update your Reference Tables, add the following permission statement to its IAM policies. Be sure to edit the bucket names to match your environment.

**Note**: If using server-side encryption, you can upload Reference Tables encrypted with Amazon S3-managed keys (SSE-S3) or AWS Key Management Service keys (SSE-KMS).

```json
{
	"Statement": [
		{
			"Sid": "EnrichmentTablesS3",
			"Effect": "Allow",
			"Action": [
				"s3:GetObject",
				// Grant KMS decrypt permissions if uploading KMS-encrypted object
				// "kms:Decrypt",
				"s3:ListBucket"
			],
			"Resource": [
				"arn:aws:s3:::<MY_BUCKET_NAME_1/*>",
				"arn:aws:s3:::<MY_BUCKET_NAME_2>"
			]
		}
	],
	"Version": "2012-10-17"
}
```
#### Define the table

Click {{< ui >}}New Reference Table +{{< /ui >}}, then add a name, select {{< ui >}}Amazon S3{{< /ui >}}, fill out all fields, click import, and define the primary key for lookups.

{{< img src="reference_tables/s3_table.png" alt="The upload your data section with the Amazon S3 tile selected and data filled in for AWS Account, Bucket, and Path" style="width:100%;">}}

**Note**: The upload from an S3 bucket method supports files up to 200MB.

[1]: https://app.datadoghq.com/account/settings#integrations/amazon-web-services
[2]: https://docs.datadoghq.com/integrations/amazon_web_services/?tab=automaticcloudformation#installation

{{% /collapse-content %}}
{{% collapse-content title="Azure storage" level="h3" id="azure-storage" %}}

1. If you haven't already, set up the [Azure integration][1] within the subscription that holds the storage account from which you want to import your Reference Table. This involves [creating an app registration that Datadog can][2] integrate with.
2. In the Azure Portal, select the storage account that stores your Reference Table files.
3. Within your storage account, navigate to {{< ui >}}Access Control (IAM){{< /ui >}} and select {{< ui >}}Add{{< /ui >}} > {{< ui >}}Add Role Assignment{{< /ui >}}.
4. Input and select the {{< ui >}}Storage Blob Data Reader{{< /ui >}} role. The [{{< ui >}}Storage Blob Data Reader{{< /ui >}} role][3] allows Datadog to read and list storage containers and blobs.
5. In the {{< ui >}}Members{{< /ui >}} tab, click {{< ui >}}\+ Select members{{< /ui >}}. Select the app registration you created in Step 1.

   {{< img src="reference_tables/add_members.png" alt="The Members section in the Azure Portal where a member is selected and data filled in for the Name, Object ID, and Type" style="width:85%;">}}

After reviewing and assigning the role, you can import into Reference Tables from Azure. It may take a few minutes for your Azure configuration to update in Datadog.

{{< img src="reference_tables/azure_table.png" alt="An Azure Storage tile in the Upload or import data section of a new reference table workflow" style="width:80%;">}}

For more information, see the [Azure integration documentation][4].

**Note**: The upload from cloud object storage supports files up to 200MB.

[1]: https://app.datadoghq.com/integrations/azure
[2]: /integrations/azure/?tab=azurecliv20#integrating-through-the-azure-portal
[3]: https://learn.microsoft.com/en-us/azure/role-based-access-control/built-in-roles#storage-blob-data-reader
[4]: /integrations/azure/

{{% /collapse-content %}}
{{% collapse-content title="Google Cloud storage" level="h3" id="google-cloud-storage" %}}

### Google Cloud storage

{{% site-region region="gov,gov2" %}}
<div class="alert alert-danger">Reference Tables are not available for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}})</div>
{{% /site-region %}}

1. If you have not set up a Google Cloud integration with Datadog or you are using legacy Google project ID files (legacy projects are indicated in your GCP integration tile), follow the instructions for setting up the [Google Cloud Platform integration][1]. This involves creating a [Google Cloud service account][2].

1. From the Google Cloud console, navigate to the {{< ui >}}Cloud Storage{{< /ui >}} page.

1. Find the bucket you'd like to grant access to and click on it.

1. Click on the {{< ui >}}Permissions{{< /ui >}} tab. Under "View By Principals", click the {{< ui >}}Grant Access{{< /ui >}} button.

1. In the window that appears, under the "New principals" field, enter the service account email that you created and added to the GCP tile in Step 1. Under "Assign roles", select the {{< ui >}}Storage Object Viewer{{< /ui >}} role. Click {{< ui >}}Save{{< /ui >}}.

{{< img src="reference_tables/grant_access.png" alt="Google Cloud console showing the configuration to grant access" style="width:100%;" >}}

After reviewing and assigning the role, you can import into Reference Tables from Google Cloud. It may take a few minutes for your configuration to update in Datadog.

{{< img src="reference_tables/gcp_table.png" alt="Select GCP Storage in Upload or import data when creating a new reference table" style="width:100%;" >}}

**Note**: The upload from cloud object storage supports files up to 200MB.

[1]: /integrations/google_cloud_platform/#setup
[2]: /integrations/google_cloud_platform/#1-create-your-google-cloud-service-account

{{% /collapse-content %}}
{{% collapse-content title="Terraform" level="h3" id="terraform" %}}

Use the [`datadog_reference_table`][9] resource to manage reference tables as infrastructure as code. Configure the resource with your table schema, primary keys, and cloud storage access details.

**Note**: Terraform supports the same file size limits as cloud storage uploads. See [Reference Table limits](#reference-table-limits) for details.

[9]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/reference_table

{{% /collapse-content %}}

{{% /tab %}}
{{% tab "API" %}}

Create reference tables programmatically using the [Datadog API][8].

Use the [Create Reference Table endpoint][10] to create reference tables from cloud storage or local files.
- For cloud storage sources (S3, Azure, GCS), provide `access_details` in `file_metadata` pointing to a file in cloud storage.
- For local files, call `POST /api/latest/reference-tables/uploads` to get an upload ID and upload your data. Then, call the Create Reference Table endpoint with the `upload_id` in `file_metadata`.
- To use a format other than CSV, set `content_type` in `file_metadata`. For local files, set the same `content_type` in the upload request. See [File formats](#file-formats).

**Note**: The API supports the same file size limits as cloud storage uploads. See [Reference Table limits](#reference-table-limits) for details.

See [Creating, updating, and deleting a Reference Table with the API][11] for a complete walkthrough of managing a Reference Table backed by a local CSV file with the API.

[8]: /api/latest/reference-tables/
[10]: /api/latest/reference-tables/#create-reference-table
[11]: /reference_tables/guide/create-update-delete-reference-table-with-api/

{{% /tab %}}
{{% tab "Integrations" %}}

{{% collapse-content title="Databricks" level="h3" id="databricks" %}}

First, [configure the Databricks integration][14] with an account and [grant it read access to the source data][22].

1. On the [Reference Tables page][16], click {{< ui >}}New Reference Table{{< /ui >}} and select {{< ui >}}Databricks{{< /ui >}}.
2. Complete the configuration:
   - {{< ui >}}Table name{{< /ui >}}: A unique name for the Reference Table in Datadog.
   - {{< ui >}}Databricks Account{{< /ui >}}: Select the workspace you connected in the Databricks integration. If it isn't listed, click {{< ui >}}Add Databricks account{{< /ui >}}.
   - {{< ui >}}Databricks Table Name{{< /ui >}}: The source table or view to ingest.
   - {{< ui >}}Primary Key{{< /ui >}}: A column that uniquely identifies each row.
3. Click {{< ui >}}Save{{< /ui >}}. You return to the Reference Tables page.

To limit data transfer and query costs, use a [view][23] that selects only the rows and columns you need. For expensive queries, consider a materialized view or precomputed table.

After creation, you can edit {{< ui >}}Databricks Account{{< /ui >}} and {{< ui >}}Databricks Table Name{{< /ui >}}. Open the table and click {{< ui >}}Update Config{{< /ui >}}. The Reference Table name and primary key cannot be changed.

#### Troubleshooting {#databricks-troubleshooting}

Allow several minutes for the initial sync to complete.

- Check [Databricks ingestion events][20] for sync status and errors.
- Search for the table by name on the [Reference Tables page][16] and open its preview to verify the data.
- If ingestion fails, check the account's read permissions and the source table or view configuration.

[14]: /integrations/databricks/#connect-to-a-new-databricks-workspace
[16]: https://app.datadoghq.com/reference-tables
[20]: https://app.datadoghq.com/event/explorer?query=source%3Adatabricks%20service%3Aintegration-reference-table
[22]: /integrations/databricks/#reference-table-configuration
[23]: https://docs.databricks.com/aws/en/views/

{{% /collapse-content %}}

{{% collapse-content title="Salesforce" level="h3" id="salesforce" %}}

First, [configure the Salesforce integration][17] with an account and [grant it read access to the source objects and fields][22].

1. On the [Reference Tables page][16], click {{< ui >}}New Reference Table{{< /ui >}} and select {{< ui >}}Salesforce{{< /ui >}}.
2. Complete the configuration:
   - {{< ui >}}Table name{{< /ui >}}: A unique name for the Reference Table in Datadog.
   - {{< ui >}}Salesforce Org{{< /ui >}}: Select the org you connected in the Salesforce integration. If it isn't listed, click {{< ui >}}Add Salesforce account{{< /ui >}}.
   - {{< ui >}}Primary Key{{< /ui >}}: A field returned by the query that uniquely identifies each row, such as `Id`.
   - {{< ui >}}Salesforce Query{{< /ui >}}: The SOQL query to execute, for example, `SELECT Id, AccountId, OwnerId, Name FROM Contact`. Select fields directly on the object, such as `Name` or `CustomField__c`. Relationship fields such as `Account.Name` are not supported. To check the query before saving, run it in the [Salesforce Developer Console][19].
3. Click {{< ui >}}Save{{< /ui >}}. You return to the Reference Tables page.

After creation, you can edit {{< ui >}}Salesforce Query{{< /ui >}} by opening the table and clicking {{< ui >}}Update Config{{< /ui >}}. The table name, Salesforce org, and primary key cannot be changed.

#### Troubleshooting {#salesforce-troubleshooting}

Allow several minutes for the initial sync to complete.

- Check [Salesforce ingestion events][20] for sync status and errors.
- Search for the table by name on the [Reference Tables page][16] and open its preview to verify the data.
- If ingestion fails, check the account's access to the queried objects and fields, and the SOQL query.

[16]: https://app.datadoghq.com/reference-tables
[17]: /integrations/salesforce/#step-4-connect-your-org
[19]: https://help.salesforce.com/s/articleView?id=platform.code_dev_console_tab_query_editor.htm&type=5
[20]: https://app.datadoghq.com/event/explorer?query=source%3Asalesforce%20service%3Aintegration-reference-table
[22]: /integrations/salesforce/#optional-enable-ingestion-of-reference-tables

{{% /collapse-content %}}

{{% collapse-content title="ServiceNow" level="h3" id="servicenow" %}}

First, [configure the ServiceNow integration][18] with an account, then [configure Query Builder access and schedule a query][22].

1. On the [Reference Tables page][16], click {{< ui >}}New Reference Table{{< /ui >}} and select {{< ui >}}ServiceNow{{< /ui >}}.
2. Complete the configuration:
   - {{< ui >}}Table name{{< /ui >}}: A unique name for the Reference Table in Datadog.
   - {{< ui >}}Instance{{< /ui >}}: Select the instance you connected in the ServiceNow integration. If it isn't listed, click {{< ui >}}Add ServiceNow account{{< /ui >}}.
   - {{< ui >}}Query{{< /ui >}}: The saved Query Builder query to ingest.
   - {{< ui >}}Primary Key{{< /ui >}}: A column from the query's root CI that uniquely identifies each row.
   - {{< ui >}}Additional Fields{{< /ui >}} (optional): Dot-walked field paths to include beyond the Query Builder fields, such as `vendor.manufacturer.name`.
3. Click {{< ui >}}Save{{< /ui >}}. You return to the Reference Tables page.

Additional fields must use paths supported by the ServiceNow Table API. The column name combines the root table name with the last two parts of the path. For example, `vendor.manufacturer.name` with root table `cmdb_ci_server` creates `cmdb_ci_server_manufacturer_name`.

After creation, you can edit {{< ui >}}Query{{< /ui >}} and {{< ui >}}Additional Fields{{< /ui >}}. Open the table and click {{< ui >}}Update Config{{< /ui >}}. The table name, ServiceNow instance, and primary key cannot be changed.

#### Troubleshooting {#servicenow-troubleshooting}

Allow several minutes for the initial sync to complete after the scheduled Query Builder query runs.

- Check [ServiceNow ingestion events][20] for sync status and errors.
- Search for the table by name on the [Reference Tables page][16] and open its preview to verify the data.
- If ingestion fails, check the account's Query Builder access and the scheduled query configuration.

[16]: https://app.datadoghq.com/reference-tables
[18]: /integrations/servicenow/#configure-the-servicenow-tile-in-datadog
[20]: https://app.datadoghq.com/event/explorer?query=source%3Aservicenow%20service%3Aintegration-reference-table
[22]: /integrations/guide/servicenow-cmdb-enrichment-setup/#reference-tables

{{% /collapse-content %}}

{{% collapse-content title="Snowflake" level="h3" id="snowflake" %}}

First, [configure the Snowflake integration][15] with an account and [grant it read access to the source data][22].

1. On the [Reference Tables page][16], click {{< ui >}}New Reference Table{{< /ui >}} and select {{< ui >}}Snowflake{{< /ui >}}.
2. Complete the configuration:
   - {{< ui >}}Table name{{< /ui >}}: A unique name for the Reference Table in Datadog.
   - {{< ui >}}Snowflake Account{{< /ui >}}: Select the account you connected in the Snowflake integration. If it isn't listed, click {{< ui >}}Add Snowflake account{{< /ui >}}.
   - {{< ui >}}Query{{< /ui >}}: SQL selecting the data to ingest, for example, `SELECT customer_id, tier FROM database.schema.customers`.
   - {{< ui >}}Primary Key{{< /ui >}}: A column returned by the query that uniquely identifies each row.
3. Click {{< ui >}}Save{{< /ui >}}. You're redirected to the table's details page. Allow several minutes for the initial sync to complete.

To limit data transfer and query costs, restrict your query to the rows and columns you need.

After creation, you can edit {{< ui >}}Snowflake Account{{< /ui >}} and {{< ui >}}Query{{< /ui >}} by opening the table and clicking {{< ui >}}Update Config{{< /ui >}}. The table name and primary key cannot be changed.

[15]: /integrations/snowflake-web/#connect-your-snowflake-account
[16]: https://app.datadoghq.com/reference-tables
[22]: /integrations/snowflake-web/#reference-tables

{{% /collapse-content %}}

{{% collapse-content title="BigQuery" level="h3" id="bigquery" %}}

First, [configure the Google Cloud integration][21] with a service account and [grant it BigQuery access][22]. If BigQuery is not listed as a source, contact [support][5] to check availability.

1. On the [Reference Tables page][16], click {{< ui >}}New Reference Table{{< /ui >}} and select {{< ui >}}BigQuery{{< /ui >}}.
2. Complete the configuration:
   - {{< ui >}}Table name{{< /ui >}}: A unique name for the Reference Table in Datadog.
   - {{< ui >}}Service Account Email{{< /ui >}}: Select the service account you registered in the Google Cloud integration. If it isn't listed, click {{< ui >}}Add GCP Account with BigQuery Access{{< /ui >}}.
   - {{< ui >}}Project ID{{< /ui >}}: The project to run the query in. The available projects depend on the selected service account.
   - {{< ui >}}Location{{< /ui >}}: The BigQuery dataset location, such as `US`, `EU`, or `us-east1`.
   - {{< ui >}}SQL Query{{< /ui >}}: The BigQuery SQL to execute. Use backticks around fully qualified table names, for example, ``SELECT customer_id, tier FROM `project_id.dataset_id.customers` ``.
   - {{< ui >}}Primary Key{{< /ui >}}: A column returned by the query that uniquely identifies each row.
3. Click {{< ui >}}Save{{< /ui >}}. You're redirected to the table's details page. Allow several minutes for the initial sync to complete.

Queries executed by Datadog incur BigQuery charges. Select only the rows and columns you need.

After creation, you can edit {{< ui >}}Location{{< /ui >}} and {{< ui >}}SQL Query{{< /ui >}} by opening the table and clicking {{< ui >}}Update Config{{< /ui >}}. The table name, service account, project, and primary key cannot be changed.

#### Troubleshooting {#bigquery-troubleshooting}

If no projects are available, add the project to the service account's Google Cloud integration configuration.

[5]: /help/
[16]: https://app.datadoghq.com/reference-tables
[21]: /integrations/google-cloud-platform/#setup
[22]: /integrations/google-cloud-bigquery/#reference-tables

{{% /collapse-content %}}

{{% /tab %}}
{{< /tabs >}}

This Reference Table can be used to add additional attributes to logs with the [Lookup Processor][1].

## File formats

Manual uploads, cloud storage syncs, and the API support the following file formats:

| Format | File extension | API `content_type` |
| ------ | -------------- | ------------------ |
| CSV | `.csv` | `text/csv` |
| Parquet (Preview) | `.parquet` | `application/vnd.apache.parquet` |
| NDJSON (Preview) | `.ndjson` | `application/x-ndjson` |

The format is set when you create the table. In the UI, Datadog detects the format from the file's extension when you upload or import the file. In the API, set the `content_type` field. If no format is set, the table uses CSV. The format is not read from the cloud storage object's metadata.

For a cloud storage sync, the format is fixed when you create the sync. If a later file has a different format, the sync fails.

### Parquet

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Parquet support for Reference Tables is in Preview. To request access, contact <a href="/help/">Datadog Support</a>.
{{< /callout >}}

Create a Parquet table from a Parquet file. You cannot replace the data in an existing CSV or NDJSON table with a Parquet file.

### NDJSON

{{< callout url="#" btn_hidden="true" header="Preview" >}}
NDJSON support for Reference Tables is in Preview. To request access, contact <a href="/help/">Datadog Support</a>.
{{< /callout >}}

Each line of an NDJSON file is a JSON object whose keys are the table's column names. Blank lines are skipped.

### Gzip compression

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Gzip compression support for Reference Tables is in Preview. To request access, contact <a href="/help/">Datadog Support</a>.
{{< /callout >}}

CSV and NDJSON files can be gzip-compressed. Datadog detects compression from the file contents, so create the table with the format of the uncompressed data: CSV for a `.csv.gz` file and NDJSON for a `.ndjson.gz` file. Gzip compression is not supported for Parquet files.

## Validation rules

Reference Table names and column headers are validated using the following naming conventions and automatically updated or normalized, if necessary.

| Rule     | Normalization |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Names and headers cannot be duplicated.											| Duplicated names are enumerated. For example, if `fileid` is used twice as a name, the first instance becomes `fileid1` and the second instance becomes `fileid2`. If a name or header is enumerated and it exceeds the 56 characters, it is rejected and needs to be renamed. |
| Names and headers cannot contain uppercase letters. 								| Names with uppercase letters are converted to lowercase. This conversion may result in duplicate names, which are then enumerated. For example, `Fileid` and `FileID` both become `fileid` and are enumerated to `fileid1` and `fileid2` respectively. |
| Names and headers cannot contain spaces. 											| Spaces other than leading and trailing spaces are replaced with underscore `_` characters. Leading and trailing spaces are removed. For example, `customer names` is replaced with `customer_names`. |
| Names and headers must start with a lowercase letter. 							| Uppercase characters are converted to lowercase. Non-letter leading characters are removed. For example, `23Two_three` becomes `two_three`.	|
| Names and headers support only lowercase letters, numbers, and the `_` character. | Unsupported characters are replaced with the underscore `_` character, unless it breaks one of the rules above. In that case, the unsupported characters are normalized by the respective rule.				|
| Names and headers must be 56 characters or less. 									| No normalization is done. Names and headers that have more than 56 characters are rejected and need to be renamed. |

## Modify a Reference Table

### Edit rows in the UI

Edit individual rows in the UI instead of uploading another CSV file. UI editing is available only for Reference Tables with a **Local File** source. It is not available for cloud storage or integration-backed tables. Editing requires the `reference_tables_write` permission and edit access to the table. See the [Permissions][13] section.

1. Open the Reference Table's detail page.
2. In **Table Preview**, click {{< ui >}}Edit Table{{< /ui >}}.
3. Make changes to the rows:
   - Click a cell to edit its value.
   - Click {{< ui >}}Add Row{{< /ui >}} to add a row.
   - Hover over a row and click the trash icon ({{< ui >}}Remove row{{< /ui >}}) to remove it.
4. Resolve highlighted validation errors, including missing or duplicate primary keys and values that do not match column types.
5. Click {{< ui >}}Save Version{{< /ui >}} to apply the changes.

Your changes would remain in a draft until you click {{< ui >}}Save Version{{< /ui >}}. The draft includes edits you make on different pages of the table and on rows you find with the search field. Rows you have not edited or removed remain unchanged. Click {{< ui >}}Cancel{{< /ui >}} and confirm to discard unsaved changes.

For tables with fewer than 10,000 rows, use the numbered pages to browse and edit all rows. For tables with 10,000 or more rows, the preview displays the first 100 rows.

For either table size, use the search field to look up and edit a row by its primary key. The field is labeled {{< ui >}}Search by{{< /ui >}} followed by the primary-key column name, for example, {{< ui >}}Search by id{{< /ui >}}.

### Replace data with a file

To modify an existing Reference Table with new data, select a table and click {{< ui >}}Update Config{{< /ui >}} on the top right corner.
The selected file is upserted into the table, meaning that:

* All existing rows with the same primary key are updated
* All new rows are added
* All old rows that are not in the new file are deleted

Once the table is saved, the upserted rows are processed asynchronously and updated in the preview. It may take up to 10 minutes for the update to complete.

## Export a Reference Table

To export a Reference Table, select a table and click {{< ui >}}Query in DDSQL Editor{{< /ui >}}. From there, you can use the [DDSQL Editor][7] to export to CSV, Dashboard, and more.

{{< img src="reference_tables/query_ddsql.png" alt="Table preview with a blue button labeled Query in DDSQL Editor positioned above the results" style="width:100%;" >}}

## Delete a Reference Table

To delete a Reference Table, select a table, click the gear icon in the top right corner, and then click {{< ui >}}Delete Table{{< /ui >}}.
The table and all associated rows is deleted.

If there is a Lookup Processor using a Reference Table for Log enrichment, then the enrichment stops. It may take up to 10 minutes for the enrichment to stop.

## Monitor Reference Table Activity

You can monitor reference table activity with [Audit Trail][2] or [Change Events][3]. To view the audit trail and change events for a specific reference table, select the table and click the Settings icon next to {{< ui >}}Update Config{{< /ui >}}. You need org management permissions to view the audit trail.

### Audit Trail

Use the audit trail for reference tables to track user-triggered actions. Audit trail events are sent when a user initially uploads or imports a file, or when a user creates, modifies, or deletes a reference table.

The `reference_table_file` Asset Type displays import/upload events and the `reference_table` Asset Type displays reference table events. The audit trail provides observability into the content of a reference table.

### Change Events

Use change events for reference tables to track automated or user-triggered actions. They are sent when a cloud file is imported from a user or automatic refresh. (Uploading a local file does not generate a change event.) While events can track user-triggered actions, they are mainly used to track triggered imports when a reference table automatically pulls a new file.

Events contain information about the success status, path, and table name of the import. If an error occurs, information about the error type is provided.

### Alerting

To be alerted on errors encountered during imports, use [Event Monitors][4] for reference table change events. Reference table change events are sent from the `reference_tables` source.

You can create monitors from the {{< ui >}}Monitors{{< /ui >}} tab, or click on the Settings icon next to {{< ui >}}New Reference Table +{{< /ui >}} to generate a pre-filled monitor.

## Reference Table limits
- A reference table can have up to 200 columns
- A single row cannot be larger than 500KiB
- The size of a reference table file uploaded through the UI can be up to 200 MB
- The size of a reference table file uploaded through a cloud bucket file can be up to 200 MB
- The size of a reference table file uploaded through an integration can be up to 200 MB
- You can have up to 100 reference tables per organization

Reach out to [support][5] if you have a use case that exceeds these limits.

## Automatic update frequency

Reference Tables can be updated automatically, depending on the data source:

- **Cloud file storage** (Amazon S3, Azure Storage, Google Cloud Storage): Every 5 minutes
- **Integrations**: Every hour
- **Manual uploads**: Automatic updates are not supported

## Permissions

### Role based access
To view Reference Tables, users require the `reference_tables_read` permission. To create or modify Reference Tables, users require the `reference_tables_write` permission.

For more information on permissions, see the [RBAC documentation][6].

### Granular access controls
Restrict access to individual tables by specifying a list of teams, roles, or users that are allowed to view or edit them.

{{< img src="reference_tables/granular_permissions.png" alt="The Permissions cog option that supports setting granular access permissions on a table" style="width:100%;">}}

1. Click on a table to open its detail page.
2. Click the cog icon in the upper-right corner.
3. Select {{< ui >}}Permissions{{< /ui >}} from the menu.
4. Click {{< ui >}}Restrict Access{{< /ui >}}.
5. Use the dropdown to select one or more teams, roles, or users.
6. Click {{< ui >}}Add{{< /ui >}}.
7. Select either {{< ui >}}Editor{{< /ui >}} or {{< ui >}}Viewer{{< /ui >}}.
8. Click {{< ui >}}Save{{< /ui >}} to apply changes.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /logs/log_configuration/processors/lookup_processor/
[2]: /account_management/audit_trail/
[3]: /events/
[4]: /monitors/types/event/
[5]: /help/
[6]: /account_management/rbac/permissions/#reference-tables
[7]: /ddsql_editor/#save-and-share-queries
[13]: /reference_tables/#permissions

---
title: AWS Glue
description: "Connect AWS Glue to Datadog Data Observability to monitor Iceberg table metadata, freshness, and quality."
further_reading:
  - link: '/data_observability/'
    tag: 'Documentation'
    text: 'Data Observability Overview'
  - link: '/integrations/amazon-web-services/'
    tag: 'Documentation'
    text: 'AWS Integration'
  - link: '/monitors/types/data_observability/'
    tag: 'Documentation'
    text: 'Data Observability Monitors'
  - link: "https://www.datadoghq.com/blog/aws-glue-data-observability/"
    tag: "Blog"
    text: "Catch stale AWS Glue data before it impacts your business"
---

## Overview

If you're [using the Iceberg framework in AWS Glue][5], you can see metadata from your Iceberg tables in Datadog through the [AWS Glue integration][6]. Use this data to monitor table schemas, data freshness, row counts, and table sizes.

<div class="alert alert-info">To see which Glue jobs read and write your Iceberg tables, <a href="/data_observability/jobs_monitoring/glue/#optional-enable-dataset-lineage">enable dataset lineage for Jobs Monitoring for AWS Glue</a>.</div>

## Prerequisites

Before you begin, make sure you have:

- An AWS account with Glue Iceberg tables you want to monitor.
- An [AWS account connected in Datadog][1].
  - Log forwarding is not required for Data Observability.
- IAM permissions to modify the Datadog role's policies.
- (Optional) AWS Lake Formation access if you use it to manage table permissions.

## Configure the AWS account

1. Navigate to [{{< ui >}}Datadog Data Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][2].
2. Click {{< ui >}}Configure{{< /ui >}} next to AWS Glue.

   {{< img src="data_observability/aws_glue/settings-configure-button.png" alt="AWS Glue configuration option in the Data Observability Settings page" style="width:100%;" >}}

3. Select an existing AWS account that is already connected to Datadog, or add a new one. For help adding a new account, see the [AWS integration documentation][1]. Then, click {{< ui >}}Next{{< /ui >}}.

   {{< img src="data_observability/aws_glue/account-selection.png" alt="AWS account selection dropdown in the configuration flow" style="width:100%;" >}}

## Add required IAM permissions

The Data Observability crawler requires additional permissions to monitor Glue Iceberg tables. Attach the following policy to the Datadog IAM role configured for your AWS integration:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "glue:GetCatalog",
        "glue:GetDatabase",
        "glue:GetDatabases",
        "glue:GetJobRun",
        "glue:GetJobRuns",
        "glue:GetJob",
        "glue:GetJobs",
        "glue:GetTable",
        "glue:GetTables",
        "glue:GetTags",
        "glue:ListJobs",
        "s3:ListBucket",
        "kms:Decrypt",
        "lakeformation:GetDataAccess"
      ],
      "Resource": ["*"]
    },
    {
      "Sid": "AllowIcebergMetadataOnly",
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:GetObjectVersion"
      ],
      "Resource": [
        "arn:aws:s3:::*/metadata/*"
      ]
    }
  ]
}
```

The IAM policy that Datadog shows during setup is broader than the preceding policy. The setup policy also includes permissions for Athena queries and other features, and grants `s3:GetObject` on all S3 objects. The preceding policy grants `s3:GetObject` only on Iceberg metadata files. For least-privilege access, attach the preceding policy instead of the setup policy. Add the [Athena IAM permissions](#add-athena-iam-permissions) only if you configure Datadog to query tables with Amazon Athena.

### (Optional) Restrict access to specific databases and tables

The preceding policy grants access to all Glue resources. To monitor only specific databases or tables, move the Glue Data Catalog actions into their own statement. In that statement, replace `Resource: ["*"]` with explicit ARNs of the databases or tables to monitor, as shown in the [Example policies](#example-policies) section.

If you turn on {{< ui >}}Job Monitoring{{< /ui >}}, keep `glue:GetJobs` and `glue:GetJobRuns` on `Resource: ["*"]` instead of scoping them to specific job ARNs. Datadog lists every Glue job in each selected region and reads the runs of each one. If `glue:GetJobs` is denied, or `glue:GetJobRuns` is denied for any job, Datadog reports the whole Glue job sync as failed with an access denied error.

AWS Glue IAM permissions are hierarchical. To access a table, the policy must include the catalog, the database, and the table. Omitting any level results in an access denied error.

| Resource | ARN format | Example |
|----------|------------|---------|
| Catalog | `arn:aws:glue:<REGION>:<ACCOUNT_ID>:catalog` | `arn:aws:glue:us-east-1:123456789012:catalog` |
| Database | `arn:aws:glue:<REGION>:<ACCOUNT_ID>:database/<DB_NAME>` | `arn:aws:glue:us-east-1:123456789012:database/analytics` |
| Table | `arn:aws:glue:<REGION>:<ACCOUNT_ID>:table/<DB_NAME>/<TABLE_NAME>` | `arn:aws:glue:us-east-1:123456789012:table/analytics/events` |

#### Example policies

{{< tabs >}}
{{% tab "Specific databases" %}}

To monitor all tables in specific databases, include the catalog, each database, and a wildcard for tables in those databases:

```json
{
  "Effect": "Allow",
  "Action": [
    "glue:GetCatalog",
    "glue:GetDatabase",
    "glue:GetDatabases",
    "glue:GetTable",
    "glue:GetTables"
  ],
  "Resource": [
    "arn:aws:glue:us-east-1:123456789012:catalog",
    "arn:aws:glue:us-east-1:123456789012:database/production_db",
    "arn:aws:glue:us-east-1:123456789012:database/analytics_db",
    "arn:aws:glue:us-east-1:123456789012:table/production_db/*",
    "arn:aws:glue:us-east-1:123456789012:table/analytics_db/*"
  ]
}
```

{{% /tab %}}
{{% tab "Specific tables" %}}

To monitor only specific tables, list each table explicitly. You can also use wildcards to match table name patterns:

```json
{
  "Effect": "Allow",
  "Action": [
    "glue:GetCatalog",
    "glue:GetDatabase",
    "glue:GetDatabases",
    "glue:GetTable",
    "glue:GetTables"
  ],
  "Resource": [
    "arn:aws:glue:us-east-1:123456789012:catalog",
    "arn:aws:glue:us-east-1:123456789012:database/production_db",
    "arn:aws:glue:us-east-1:123456789012:table/production_db/orders",
    "arn:aws:glue:us-east-1:123456789012:table/production_db/customers",
    "arn:aws:glue:us-east-1:123456789012:table/production_db/events_*"
  ]
}
```

The wildcard `events_*` matches tables like `events_clicks`, `events_purchases`, and any other table starting with `events_`.

{{% /tab %}}
{{< /tabs >}}

For more information, see the [AWS Glue identity-based policy examples][4].

## (Optional) Configure Lake Formation access

If you use AWS Lake Formation to manage access to your Glue Catalog tables, grant the Datadog role access to the databases and tables you want to monitor.

{{< tabs >}}
{{% tab "AWS CLI" %}}

Use the following commands, replacing the placeholder values with your actual account ID, role name, database name, and S3 bucket:

```bash
PRINCIPAL=arn:aws:iam::<YOUR_AWS_ACCOUNT_ID>:role/<YOUR_DATADOG_ROLE_NAME>

aws lakeformation grant-permissions \
  --principal DataLakePrincipalIdentifier=$PRINCIPAL \
  --resource '{"Database":{"Name":"<YOUR_DATABASE_NAME>"}}' \
  --permissions DESCRIBE SELECT

aws lakeformation grant-permissions \
  --principal DataLakePrincipalIdentifier=$PRINCIPAL \
  --resource '{"TableWildcard":{"DatabaseName":"<YOUR_DATABASE_NAME>"}}' \
  --permissions DESCRIBE SELECT

aws lakeformation grant-permissions \
  --principal DataLakePrincipalIdentifier=$PRINCIPAL \
  --resource '{"DataLocation":{"ResourceArn":"arn:aws:s3:::<YOUR_S3_BUCKET_NAME>"}}' \
  --permissions DATA_LOCATION_ACCESS
```

{{% /tab %}}
{{% tab "AWS Console" %}}

1. In the AWS Console, navigate to {{< ui >}}Lake Formation{{< /ui >}} > {{< ui >}}Data lake permissions{{< /ui >}}.
2. Click {{< ui >}}Grant{{< /ui >}}.
3. Under {{< ui >}}Principals{{< /ui >}}, select {{< ui >}}IAM users and roles{{< /ui >}} and choose your Datadog role.
4. Under {{< ui >}}LF-Tags or catalog resources{{< /ui >}}, select the database and tables you want to monitor.
5. Under {{< ui >}}Permissions{{< /ui >}}, select {{< ui >}}DESCRIBE{{< /ui >}} and {{< ui >}}SELECT{{< /ui >}}.
6. Click {{< ui >}}Grant{{< /ui >}}.

{{< img src="data_observability/aws_glue/lakeformation-permissions.png" alt="Lake Formation permissions grant dialog in AWS Console" style="width:90%;" >}}

{{% /tab %}}
{{< /tabs >}}

## Configure the crawler

1. Select the AWS regions where your Glue Iceberg tables are located.
2. Enable the {{< ui >}}Quality Monitoring{{< /ui >}} toggle.
3. (Optional) Enable the {{< ui >}}Job Monitoring{{< /ui >}} toggle if you also want to monitor Glue job health and performance.
4. (Optional) In {{< ui >}}Excluded namespaces{{< /ui >}}, enter the Glue databases that Datadog should not crawl.
5. Choose a {{< ui >}}Sync frequency{{< /ui >}}.

   {{< img src="data_observability/aws_glue/crawler-configuration.png" alt="Crawler configuration showing region selection and sync frequency options" style="width:100%;" >}}

6. (Optional) To calculate metrics that require querying table data, [enable Athena queries](#enable-athena-queries).
7. Click {{< ui >}}Add Account{{< /ui >}}.

## Query tables with Amazon Athena

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Querying AWS Glue tables with Amazon Athena is in Preview. Contact your Datadog representative to enable it for your organization.
{{< /callout >}}

By default, Datadog calculates Iceberg table metrics, such as freshness and row count, from Iceberg metadata files without reading table data. To monitor metrics that metadata can't answer, configure Datadog to run queries through an [Amazon Athena workgroup][8] in your AWS account.

With Athena queries enabled, you can:

- Group metrics by one or more columns.
- Apply custom filters to metrics.
- Monitor Glue tables that don't use the Iceberg table format.

For each monitor, Datadog uses Iceberg metadata when it can calculate the complete requested metric from metadata, and uses Athena only for the remaining work. If Athena queries are not configured, Datadog skips monitors that require a query and continues to calculate metadata-based metrics.

**Note**: Datadog runs Athena queries in your AWS account. Athena bills these queries to your account based on the workgroup's pricing model.

### Add Athena IAM permissions

Athena reads table data files, not only Iceberg metadata. Add the following statements to the Datadog IAM role, alongside the [required IAM permissions](#add-required-iam-permissions):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AthenaQueryExecution",
      "Effect": "Allow",
      "Action": [
        "athena:GetQueryExecution",
        "athena:GetQueryResults",
        "athena:GetWorkGroup",
        "athena:StartQueryExecution",
        "athena:StopQueryExecution",
        "glue:GetPartition",
        "glue:GetPartitions"
      ],
      "Resource": ["*"]
    },
    {
      "Sid": "AthenaTableDataAndResults",
      "Effect": "Allow",
      "Action": [
        "s3:GetBucketLocation",
        "s3:GetObject",
        "s3:ListBucket",
        "s3:PutObject",
        "kms:GenerateDataKey"
      ],
      "Resource": ["*"]
    }
  ]
}
```

To restrict access, scope the Athena actions to your workgroup ARN (`arn:aws:athena:<REGION>:<ACCOUNT_ID>:workgroup/<WORKGROUP_NAME>`), `s3:GetObject` to the buckets that store your table data, and `s3:PutObject` to the Athena query result location.

If you use Lake Formation, the `SELECT` permission described in [Configure Lake Formation access](#optional-configure-lake-formation-access) is required for Athena to read table data.

### Enable Athena queries

1. In the AWS Glue configuration, under {{< ui >}}Quality Monitoring{{< /ui >}}, enable the {{< ui >}}Enable Athena queries{{< /ui >}} toggle.
2. Enter the {{< ui >}}Athena workgroup{{< /ui >}} that Datadog uses to run queries.
3. (Optional) Enter an {{< ui >}}Athena result location{{< /ui >}}, such as `s3://example-bucket/athena-results/`. Use an S3 path when the workgroup does not manage query results.
4. Click {{< ui >}}Add Account{{< /ui >}}, or {{< ui >}}Save{{< /ui >}} if you are editing an account that is already configured.

This setting controls only the queries that Datadog runs to calculate metrics. To monitor the queries that your own users and pipelines run in Athena, see [Amazon Athena Query History][9].

## Next steps

After you complete the setup, Datadog begins syncing your Glue Iceberg table metadata in the background. Initial syncs can take up to an hour depending on the number of tables in your catalog.

After the sync completes, your tables appear in the [Data Catalog][3]. You can also create a [Data Observability monitor][7] to start alerting on freshness and row count.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /integrations/amazon-web-services/
[2]: https://app.datadoghq.com/data-obs/settings/integrations
[3]: https://app.datadoghq.com/data-obs/catalog?integration=awsglue%2Fdatabase_account
[4]: https://docs.aws.amazon.com/glue/latest/dg/security_iam_id-based-policy-examples.html
[5]: https://docs.aws.amazon.com/glue/latest/dg/aws-glue-programming-etl-format-iceberg.html
[6]: /integrations/amazon-glue/
[7]: /monitors/types/data_observability/
[8]: https://docs.aws.amazon.com/athena/latest/ug/workgroups-manage-queries-control-costs.html
[9]: /data_observability/quality_monitoring/data_lakes/amazon_athena/

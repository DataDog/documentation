---
title: Connect your Data Warehouse for Warehouse-Native Experiment Analysis
description: Connect a data warehouse to Datadog to enable warehouse-native experiment analysis.
aliases:
  - /experiments/guide/connecting_bigquery/
  - /experiments/guide/connecting_databricks/
  - /experiments/guide/connecting_redshift/
  - /experiments/guide/connecting_snowflake/
further_reading:
- link: "/experiments/defining_metrics"
  tag: "Documentation"
  text: "Defining metrics in Datadog Experiments"
- link: "https://www.datadoghq.com/blog/experimental-data-datadog/"
  tag: "Blog"
  text: "How to bridge speed and quality in experiments through unified data"
content_filters:
  - trait_id: database
    option_group_id: experiments_warehouse_options
    label: "Data warehouse"
---

## Overview

Warehouse-native experiment analysis lets you run statistical computations directly in your data warehouse.

<!-- BigQuery -->
{% if equals($database, "bigquery") %}

To set this up for BigQuery, connect a BigQuery service account to Datadog and configure your experiment settings. This guide covers:

- [Preparing Google Cloud resources](#step-1-prepare-the-google-cloud-resources)
- [Granting permissions to the Datadog service account](#step-2-grant-permissions-to-the-datadog-service-account)
- [Configuring experiment settings in Datadog](#step-3-configure-experiment-settings)

## Prerequisites

Datadog Experiments connects to BigQuery through a Google Cloud service account added to [Datadog's Google Cloud integration][10]. Connecting a Google Cloud account is a standard part of Experiments setup. If the warehouse connection form displays **No GCP accounts found**, add a service account to the Google Cloud integration in the same Datadog organization.

If you already have a service account connected to Datadog, skip to [Step 1](#step-1-prepare-the-google-cloud-resources). Otherwise, create a service account, then [connect it to Datadog](#connect-the-service-account-to-datadog).

{% collapse-content title="Create a Google Cloud service account" level="h3" %}

1. Open your [Google Cloud console][4].
1. Navigate to {% ui %}IAM & Admin{% /ui %} > {% ui %}Service Accounts{% /ui %}.
1. Click {% ui %}Create service account{% /ui %}.
1. Enter the following:
    1. {% ui %}Service account name{% /ui %}.
    1. {% ui %}Service account ID{% /ui %}.
    1. {% ui %}Service account description{% /ui %}.
1. Click {% ui %}Create and continue{% /ui %}.
   1. Leave {% ui %}Permissions{% /ui %} and {% ui %}Principals with access{% /ui %} blank. You grant permissions in later steps.
1. Click {% ui %}Done{% /ui %}.

After you create the service account, [connect it to Datadog](#connect-the-service-account-to-datadog).

{% /collapse-content %}

### Connect the service account to Datadog

{% alert level="warning" %}
Adding a Google Cloud account enables metric collection by default. Metric collection is part of Infrastructure Monitoring. Datadog bills for the Google Compute Engine (GCE) instances it discovers, even if they don't run the Datadog Agent. To use the account only for Experiments, disable metric collection before you save the account. See [Google Cloud integration billing][30].
{% /alert %}

1. Open [Integrations][3] and select the Google Cloud integration.
1. Select {% ui %}Add GCP Account{% /ui %}, then {% ui %}Manual{% /ui %}.
1. Copy the {% ui %}Datadog Principal{% /ui %} value.
1. In the Google Cloud console, open the service account you created. On its {% ui %}Permissions{% /ui %} tab, click {% ui %}Grant access{% /ui %}.
1. Add the Datadog principal and grant it the {% ui %}Service Account Token Creator{% /ui %} role on this service account. Save the permission.
1. Return to Datadog and enter the service account email under {% ui %}Add Service Account Email{% /ui %}.
1. Under {% ui %}Metric Collection{% /ui %}, expand {% ui %}Metric Filtering Options{% /ui %} and click {% ui %}Disable All{% /ui %}. To collect only some metrics, see [Limit metric collection filters][29].
1. Under {% ui %}Resource Collection{% /ui %}, turn off {% ui %}Enable Project Resource Collection{% /ui %}, which is on by default. Leave {% ui %}Enable Org/Folder Resource Collection{% /ui %} off.
1. Click {% ui %}Verify and Save Account{% /ui %}.
1. Continue to [Step 1](#step-1-prepare-the-google-cloud-resources).

**Note**: If you reuse an account that already collects monitoring data for other teams, leave its collection settings unchanged.

## Allow Datadog IP addresses

If your Google Cloud project uses [VPC Service Controls][22] to restrict access to BigQuery, add Datadog's outbound IP addresses to the access policy for your service perimeter. For standard BigQuery connections through a service account, this step is not required.

### Find Datadog's outbound IP addresses

Datadog's outbound IP addresses vary by Datadog site. To get the current list:

1. Open the [IP Ranges page][21] in the Datadog API documentation.
1. Select your Datadog site from the site selector in the top right corner. The page displays the API endpoint URL for your site, shown next to `GET` (for example, `https://ip-ranges.us5.datadoghq.com/`).
1. Open that URL in a browser or HTTP client.
1. In the JSON response, find the `webhooks.prefixes_ipv4` property. These IPv4 addresses are what Datadog uses to connect to your data warehouse.

## Step 1: Prepare the Google Cloud resources

Datadog Experiments uses a BigQuery dataset for caching experiment results and a Cloud Storage bucket for staging experiment records.

### Create a BigQuery dataset

1. Open your [Google Cloud console][4].
1. In the {% ui %}Search{% /ui %} bar, search for **BigQuery**.
1. In the {% ui %}Explorer{% /ui %} panel, expand your project (for example, `datadog-sandbox`).
1. Select {% ui %}Datasets{% /ui %}, then click {% ui %}Create dataset{% /ui %}.
   {% img src="/product_analytics/experiment/exp_bq_gc_create_dataset.png" alt="The BigQuery Datasets page in the Google Cloud console showing the datadog-sandbox project expanded in the left Explorer menu with Datasets selected, a list of datasets with columns for Dataset ID, Type, Location, Create time, and Label, and the Create dataset button highlighted in the top right." style="width:100%;" /%}
1. Enter a {% ui %}Dataset ID{% /ui %} (for example, `datadog_experiments_output`).
1. (Optional) Select a {% ui %}Data location{% /ui %} from the dropdown, add {% ui %}Tags{% /ui %}, and set {% ui %}Advanced options{% /ui %}.
1. Click {% ui %}Create dataset{% /ui %}.

### Create a Cloud Storage bucket

Create a Cloud Storage bucket that Datadog Experiments can use to stage experiment exposure records. See Google's [Create a bucket][5] documentation.

## Step 2: Grant permissions to the Datadog service account

The Datadog Experiments service account requires specific permissions to run warehouse-native experiment analysis.

### Assign IAM roles at the project level

To assign IAM roles so Datadog Experiments can read and write data, and run jobs in your data warehouse:

1. Open your [Google Cloud console][4] and navigate to {% ui %}IAM & Admin{% /ui %} > {% ui %}IAM{% /ui %}.
1. Select the {% ui %}Allow{% /ui %} tab and click {% ui %}Grant access{% /ui %}.
1. In the {% ui %}New principals{% /ui %} field, enter the service account email.
1. Using the {% ui %}Select a role{% /ui %} dropdown, add the following roles:
   1. [BigQuery Job User][6]: Allows the service account to run BigQuery jobs. Grant this role in the project where jobs run: the {% ui %}Job Project{% /ui %} if you set one in [Step 3](#step-3-configure-experiment-settings), otherwise the project that contains your output dataset.
   1. [BigQuery Data Owner][7]: Grants the service account full access to the Datadog Experiments output dataset.
   1. [Storage Object User][8]: Allows the service account to read and write objects in the storage bucket that Datadog Experiments uses.
   1. [BigQuery Data Viewer][9]: Allows the service account to read tables used in warehouse-native metrics.
1. Click {% ui %}Save{% /ui %}.

{% img src="/product_analytics/experiment/exp_bq_gc_iam_role.png" alt="The Google Cloud IAM page showing the Grant access panel for a project, with the Grant access button highlighted on the left, a New principals field highlighted in the Add principals section, and a Select a role dropdown highlighted in the Assign roles section." style="width:100%;" /%}

### Grant read access to specific source tables

Repeat the following steps for each dataset you plan to use for experiment metrics:

1. In the [Google Cloud console][4] {% ui %}Search{% /ui %} bar, search for **BigQuery**.
1. In the {% ui %}Explorer{% /ui %} panel, expand your project (for example, `datadog-sandbox`).
1. Click {% ui %}Datasets{% /ui %}, then select the dataset containing your source tables.
1. Click the {% ui %}Share{% /ui %} dropdown and select {% ui %}Manage permissions{% /ui %}.
   {% img src="/product_analytics/experiment/exp_bq_gc_permissions.png" alt="The BigQuery dataset page with the Share dropdown expanded and Manage permissions highlighted, showing additional options including Copy link, Authorize Views, Authorize Routines, Authorize Datasets, Manage Subscriptions, and Publish as Listing." style="width:100%;" /%}
1. Click {% ui %}Add principal{% /ui %}.
1. In the {% ui %}New principals{% /ui %} field, enter the service account email.
1. Using the {% ui %}Select a role{% /ui %} dropdown, select the {% ui %}BigQuery Data Viewer{% /ui %} role.
1. Click {% ui %}Save{% /ui %}.

{% /if %}
<!-- end BigQuery -->

<!-- Databricks -->
{% if equals($database, "databricks") %}

To set this up for Databricks, connect a Databricks service account to Datadog and configure your experiment settings. This guide covers:

- [Granting permissions to the service principal](#step-1-grant-permissions-to-the-service-principal)
- [Connecting Databricks to Datadog](#step-2-connect-databricks-to-datadog)
- [Configuring experiment settings in Datadog](#step-3-configure-experiment-settings)

## Prerequisites

Datadog Experiments connects to Databricks through the [Datadog Databricks integration][11]. If you already have a Databricks integration configured for the workspace you plan to use, skip to [Step 1](#step-1-grant-permissions-to-the-service-principal). Otherwise, expand the section below to create a service principal.

{% collapse-content title="Create a Databricks service principal" level="h3" %}

**In your Databricks Workspace**:

1. Click your profile in the top right corner and select {% ui %}Settings{% /ui %}.
1. In the {% ui %}Settings{% /ui %} menu, click {% ui %}Identity and access{% /ui %}.
1. On the {% ui %}Service principals{% /ui %} row, click {% ui %}Manage{% /ui %}, then:
   1. Click {% ui %}Add service principal{% /ui %}, then {% ui %}Add new{% /ui %}.
   1. Enter a service principal name and click {% ui %}Add{% /ui %}.
1. Click the name of the new service principal to open its details page.
1. Select the {% ui %}Permissions{% /ui %} tab, then:
   1. Click {% ui %}Grant access{% /ui %}.
   1. Under {% ui %}User, Group or Service Principal{% /ui %}, enter the service principal name.
   1. Using the {% ui %}Permission{% /ui %} dropdown, select {% ui %}Manage{% /ui %}.
   1. Click {% ui %}Save{% /ui %}.
1. Select the {% ui %}Secrets{% /ui %} tab, then:
   1. Click {% ui %}Generate secret{% /ui %}.
   1. Set the {% ui %}Lifetime (days){% /ui %} value to the maximum allowed (for example, 730).
   1. Click {% ui %}Generate{% /ui %}.
   1. Note your {% ui %}Secret{% /ui %} and {% ui %}Client ID{% /ui %}.
   1. Click {% ui %}Done{% /ui %}.

After you create the service principal, continue to [Step 1](#step-1-grant-permissions-to-the-service-principal) to grant the required permissions.

{% /collapse-content %}

{% alert %}
If you plan to use other warehouse observability functionality in Datadog, see [Datadog's Databricks integration documentation][13] to determine which resources to enable.
{% /alert %}

## Allow Datadog IP addresses

If your Databricks workspace has [IP access lists][24] enabled, add Datadog's outbound IP addresses to the workspace allowlist so Datadog can connect.

### Find Datadog's outbound IP addresses

Datadog's outbound IP addresses vary by Datadog site. To get the current list:

1. Open the [IP Ranges page][21] in the Datadog API documentation.
1. Select your Datadog site from the site selector in the top right corner. The page displays the API endpoint URL for your site, shown next to `GET` (for example, `https://ip-ranges.us5.datadoghq.com/`).
1. Open that URL in a browser or HTTP client.
1. In the JSON response, find the `webhooks.prefixes_ipv4` property. These IPv4 addresses are what Datadog uses to connect to your data warehouse.

After retrieving the IPs, add them to your workspace's IP access list. See [Databricks documentation on IP access lists][24] for instructions.

## Step 1: Grant permissions to the service principal

{% alert %}
You must be an account admin to grant these permissions.
{% /alert %}

In your Databricks Workspace, open the {% ui %}SQL Editor{% /ui %} to run the following commands and grant the service principal permissions for warehouse-native experiment analysis.

{% img src="/product_analytics/experiment/guide/databricks_experiments_sql_editor.png" alt="The Databricks Workspace with SQL Editor highlighted in the left navigation under the SQL section, Queries listed below it, a New Query tab open with the New SQL editor: ON toggle at the top, an empty query editor, and a Run all (1000) button with a dropdown arrow." style="width:90%;" /%}

### Grant read access to source tables

Grant the service principal read access to the tables containing your experiment metrics. Run both `GRANT USE` commands, then run the `GRANT SELECT` option that matches your access needs. Replace `<catalog>`, `<schema>`, `<table>`, and `<principal>` with the appropriate values.

```sql
GRANT USE CATALOG ON CATALOG <catalog> TO `<principal>`;
GRANT USE SCHEMA ON SCHEMA <catalog>.<schema> TO `<principal>`;

-- Option 1: Give read access to a single table
GRANT SELECT ON TABLE <catalog>.<schema>.<table> TO `<principal>`;

-- Option 2: Give read access to all tables in the schema
GRANT SELECT ON ALL TABLES IN SCHEMA <catalog>.<schema> TO `<principal>`;
```

### Create an output schema

Run the following commands to create a schema where Datadog Experiments can write intermediate results and temporary tables. Replace `datadog_experiments_output` with your output schema name, and `<catalog>` and `<principal>` with the appropriate values.

```sql
CREATE SCHEMA IF NOT EXISTS <catalog>.datadog_experiments_output;
GRANT USE SCHEMA ON SCHEMA <catalog>.datadog_experiments_output TO `<principal>`;
GRANT CREATE TABLE ON SCHEMA <catalog>.datadog_experiments_output TO `<principal>`;
```

### Configure a volume for temporary data staging

Datadog Experiments uses a [volume][12] to temporarily save exposure data before copying it into a Databricks table. Run the following commands to create and grant access to this volume. Replace `datadog_experiments_output` with your output schema name, and `<catalog>` and `<principal>` with the appropriate values.

```sql
CREATE VOLUME IF NOT EXISTS <catalog>.datadog_experiments_output.datadog_experiments_volume;
GRANT READ VOLUME ON VOLUME <catalog>.datadog_experiments_output.datadog_experiments_volume TO `<principal>`;
GRANT WRITE VOLUME ON VOLUME <catalog>.datadog_experiments_output.datadog_experiments_volume TO `<principal>`;
```

### Grant SQL warehouse access

Grant the service principal access to the SQL warehouse that Datadog Experiments uses to run queries.

1. Navigate to {% ui %}SQL Warehouses{% /ui %} in your Databricks Workspace.
1. Select the warehouse for Datadog Experiments.
1. At the top right corner, click {% ui %}Permissions{% /ui %}.
1. Grant the service principal the {% ui %}Can use{% /ui %} permission.
1. Close the {% ui %}Manage permissions{% /ui %} modal.

## Step 2: Connect Databricks to Datadog

{% alert level="warning" %}
Monitoring products in the Databricks integration can incur charges separate from Experiments. For an Experiments-only connection, disable the monitoring products and metric collection listed below before saving. See [Databricks integration][13] for the optional monitoring features.
{% /alert %}

To connect your Databricks Workspace to Datadog for warehouse-native experiment analysis:

1. Navigate to [Datadog's integrations page][3] and search for **Databricks**.
1. Click the {% ui %}Databricks{% /ui %} tile to open its modal.
1. Select the {% ui %}Configure{% /ui %} tab and click {% ui %}Add Databricks Workspace{% /ui %}. If this is your first Databricks account, the setup form appears automatically.
1. Under the {% ui %}Connect a new Databricks Workspace{% /ui %} section, enter:
   - {% ui %}Workspace Name{% /ui %}.
   - {% ui %}Workspace URL{% /ui %}.
   - {% ui %}Client ID{% /ui %}.
   - {% ui %}Client Secret{% /ui %}.
   - {% ui %}System Tables SQL Warehouse ID{% /ui %}.
1. Turn off {% ui %}Jobs Monitoring{% /ui %} and all other products.
1. Turn off the {% ui %}Metrics - Model Serving{% /ui %} resource.
1. Click {% ui %}Save Databricks Workspace{% /ui %}.

**Note**: If you reuse a workspace connection that already collects monitoring data for other teams, leave its collection settings unchanged.

{% /if %}
<!-- end Databricks -->

<!-- Redshift -->
{% if equals($database, "redshift") %}

To set this up for Amazon Redshift, connect a provisioned cluster or Redshift Serverless workgroup to Datadog using the AWS integration and configure your experiment settings. This guide covers:

- [Preparing Redshift database access](#step-1-prepare-redshift-database-access)
- [Creating AWS resources and granting IAM permissions](#step-2-create-aws-resources-and-grant-iam-permissions)
- [Configuring experiment settings in Datadog](#step-3-configure-experiment-settings)

## Prerequisites

Datadog Experiments connects to Redshift through [Datadog's Amazon Web Services (AWS) integration][14]. If you already have the AWS integration configured for the account containing your provisioned cluster or Serverless workgroup, skip to [Step 1](#step-1-prepare-redshift-database-access).

{% collapse-content title="Set up the AWS integration" level="h3" %}

{% alert level="warning" %}
Adding an AWS account enables metric collection by default. Datadog bills for EC2 instances discovered by the AWS integration, even if they don't run the Datadog Agent. Disabling log forwarding or security monitoring does not disable metric collection. See [AWS integration billing][31].
{% /alert %}

**API setup: disable collection at creation**

To keep metric collection disabled from account creation, use the [AWS integration API][32] with `metrics_config.enabled` set to `false`. For an Experiments-only account, also set `resources_config.extended_collection` and `resources_config.cloud_security_posture_management_collection` to `false`.

**CloudFormation setup: disable collection afterward**

CloudFormation enables metric collection during setup. Disable it afterward using the steps below. Collection can begin before the change takes effect.

{% alert %}
Adding an AWS account requires the **AWS Configurations Manage** permission. If your organization uses custom roles, verify that your role includes this permission.
{% /alert %}

1. Navigate to [Datadog's integrations page][3] and search for **Amazon Web Services**.
1. Click the {% ui %}Amazon Web Services{% /ui %} tile to open its modal.
1. Click {% ui %}Add AWS Account(s){% /ui %} under the {% ui %}Configuration{% /ui %} tab.
   1. If you do not yet have the AWS integration installed, {% ui %}Add AWS Account(s){% /ui %} appears on the AWS landing page after you open the integration tile.
1. Follow the {% ui %}CloudFormation{% /ui %} setup flow to create an IAM role that allows Datadog to make API calls to your AWS account:
   1. Select your {% ui %}AWS Region{% /ui %}.
   1. Choose your {% ui %}Datadog API Key{% /ui %}.
   1. Create a {% ui %}Datadog Application Key{% /ui %}.
   1. Turn off {% ui %}Deploy log forwarder{% /ui %}. If the {% ui %}Log Resources{% /ui %} table is displayed, click {% ui %}Disable All{% /ui %}.
   1. Select {% ui %}No{% /ui %} for {% ui %}Detect security issues{% /ui %}.
   1. Click {% ui %}Open in AWS Console{% /ui %} to launch your CloudFormation template. See the [Getting Started with AWS documentation][16] for instructions on navigating the AWS console.

After deployment completes, open the AWS integration and select the account you added:

1. On the {% ui %}Metric Collection{% /ui %} tab, click {% ui %}disable metric collection{% /ui %}. Confirm by clicking {% ui %}Disable Metric Collection{% /ui %}.
1. On the {% ui %}Resource Collection{% /ui %} tab, turn off {% ui %}Enable Resource Collection{% /ui %}.
1. Save the account settings.

{% /collapse-content %}

**Note**: If you reuse an AWS account that already collects monitoring data for other teams, leave its collection settings unchanged.

## Allow Datadog IP addresses

Add Datadog's outbound IP addresses as inbound rules to the VPC security group associated with your provisioned cluster or Serverless workgroup. This allows Datadog to connect to Redshift and run experiment queries.

### Find Datadog's outbound IP addresses

Datadog's outbound IP addresses vary by Datadog site. To get the current list:

1. Open the [IP Ranges page][21] in the Datadog API documentation.
1. Select your Datadog site from the site selector in the top right corner. The page displays the API endpoint URL for your site, shown next to `GET` (for example, `https://ip-ranges.us5.datadoghq.com/`).
1. Open that URL in a browser or HTTP client.
1. In the JSON response, find the `webhooks.prefixes_ipv4` property. These IPv4 addresses are what Datadog uses to connect to your data warehouse.

### Update the Redshift security group

For a provisioned cluster, add each IP address as an inbound rule in the [VPC security group][25] associated with the cluster. For Redshift Serverless, add the rules to the VPC security group associated with the workgroup. Allow TCP traffic on port `5439` or the port configured for your connection.

## Step 1: Prepare Redshift database access

Configure database access and create a dedicated schema for Datadog to store experiment results and intermediate tables.

{% alert %}
You must have `superuser` or `admin` privileges in the Redshift database to configure database access.
{% /alert %}

### Identify the Datadog database user

For a provisioned cluster, run the following command to create a service user with a strong password that Datadog can use to execute queries. Replace `datadog_experiments_user` with your user value and `Your_Strong_Password` with your password. Use this service user as `<DATADOG_DATABASE_USER>` in the following commands.

```sql
CREATE USER datadog_experiments_user PASSWORD 'Your_Strong_Password';
```

For Redshift Serverless, database users map automatically from IAM identities. For example, an IAM role named `DatadogIntegrationRole` maps to the database user `IAMR:DatadogIntegrationRole`. Use `"IAMR:<YOUR_IAM_ROLE_NAME>"` as `<DATADOG_DATABASE_USER>` in the following commands.

### Create a Redshift output schema

Run the following commands to create a schema where Datadog can store experiment results and intermediate tables. Replace `datadog_experiments_output` with your schema name.

```sql
CREATE SCHEMA IF NOT EXISTS datadog_experiments_output;
GRANT ALL ON SCHEMA datadog_experiments_output TO <DATADOG_DATABASE_USER>;
```

### Grant the database user read access to your metric data

Grant the database user read access to the tables or schemas that contain your source data. These are the tables you plan to use for experiment metrics, and are typically in a different schema than the output schema created above. Run the `GRANT USAGE` command, then run the `GRANT SELECT` option that matches your access needs. Replace `<schema>` and `<table>` with the appropriate values.

```sql
GRANT USAGE ON SCHEMA <schema> TO <DATADOG_DATABASE_USER>;

-- Option 1: Give read access to a single table
GRANT SELECT ON TABLE <schema>.<table> TO <DATADOG_DATABASE_USER>;

-- Option 2: Give read access to all tables in the schema
GRANT SELECT ON ALL TABLES IN SCHEMA <schema> TO <DATADOG_DATABASE_USER>;
```

## Step 2: Create AWS resources and grant IAM permissions

### Create an S3 bucket

Create an S3 bucket for importing exposure events into your warehouse. The bucket name must start with `datadog-experimentation-` (for example, `datadog-experimentation-[aws_account_id]`). You can use the bucket's default settings.

### Grant additional IAM permissions

In addition to the permissions listed in the [AWS integration documentation][15], Datadog Experiments requires additional IAM permissions to run warehouse-native experiment analysis.

Use the following table to gather the values for your environment. Attach the credentials policy for your connection mode and the shared query and S3 policy to the IAM role that your Datadog AWS integration uses.

| Field | Connection mode | Example |
|-------|-----------------|---------|
| `[Redshift cluster ARN]` | Provisioned cluster | `arn:aws:redshift:us-east-1:[account-id]:namespace:[namespace-id]` |
| `[Redshift user ARN]` | Provisioned cluster | `arn:aws:redshift:us-east-1:[account-id]:dbuser:[cluster-name]/[user]` |
| `[Redshift database ARN]` | Provisioned cluster | `arn:aws:redshift:us-east-1:[account-id]:dbname:[cluster-name]` |
| `[Redshift Serverless workgroup ARN]` | Redshift Serverless | `arn:aws:redshift-serverless:us-east-1:[account-id]:workgroup/[workgroup-id]` |
| `[S3 bucket ARN]` | Both modes | `arn:aws:s3:::[bucket-name]` |

{% tabs %}
{% tab label="Provisioned cluster" %}

Grant `redshift:GetClusterCredentials` on the provisioned cluster, database user, and database resources:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "RedshiftGetClusterCredentials",
      "Effect": "Allow",
      "Action": [
        "redshift:GetClusterCredentials"
      ],
      "Resource": [
        "[Redshift cluster ARN]",
        "[Redshift user ARN]",
        "[Redshift database ARN]"
      ]
    }
  ]
}
```

{% /tab %}
{% tab label="Redshift Serverless" %}

Grant `redshift-serverless:GetCredentials` on the Serverless workgroup:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "RedshiftServerlessGetCredentials",
      "Effect": "Allow",
      "Action": [
        "redshift-serverless:GetCredentials"
      ],
      "Resource": "[Redshift Serverless workgroup ARN]"
    }
  ]
}
```

{% /tab %}
{% /tabs %}

For either connection mode, grant the following permissions to query Redshift and access the S3 bucket:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "QueryRedshift",
      "Effect": "Allow",
      "Action": [
        "redshift-data:ExecuteStatement",
        "redshift-data:GetStatementResult",
        "redshift-data:DescribeStatement",
        "redshift-data:ListStatements",
        "redshift-data:CancelStatement"
      ],
      "Resource": "*"
    },
    {
      "Sid": "ListExperimentationBucket",
      "Effect": "Allow",
      "Action": [
        "s3:ListBucket"
      ],
      "Resource": "[S3 bucket ARN]"
    },
    {
      "Sid": "ReadWriteExperimentationBucket",
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject"
      ],
      "Resource": "[S3 bucket ARN]/*"
    }
  ]
}
```

### (Optional) Create an IAM role for Redshift to read exposure data

This step is required only if you use Datadog Feature Flagging. It enables Datadog to synchronize your feature flag exposures into Redshift so that metrics in your warehouse can be used in experiments. Datadog Experiments stages exposure data in the S3 bucket you created, then runs a Redshift `COPY` command to load that data into your warehouse. The `COPY` command uses a dedicated IAM role that your provisioned cluster or Serverless namespace assumes to read from the bucket. This role is separate from the role your Datadog AWS integration uses.

If you use your own feature flagging solution, exposure data already lives in your systems and Datadog does not synchronize exposures into Redshift. In that case, skip this step and leave the **Copy IAM role ARN** field blank in [Step 3](#step-3-configure-experiment-settings).

If you do need to synchronize exposures, create this role and associate it with your provisioned cluster or Serverless namespace.

#### Create an IAM policy

Create an IAM policy that grants read access to the S3 bucket you created. Replace `[bucket-name]` with your bucket name (for example, `datadog-experimentation-[aws_account_id]`).

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ListStagingBucket",
      "Effect": "Allow",
      "Action": [
        "s3:ListBucket",
        "s3:GetBucketLocation"
      ],
      "Resource": "arn:aws:s3:::[bucket-name]"
    },
    {
      "Sid": "ReadStagedExposures",
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::[bucket-name]/*"
    }
  ]
}
```

#### Create a role that Redshift can assume

Create an IAM role and use the following trust policy so the Redshift service can assume the role:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "redshift.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

#### Attach the policy to the role

Attach the policy you created to the role. For instructions, see [Adding and removing IAM identity permissions][26] in the AWS documentation.

#### Associate the role with Redshift

Associate the role with your provisioned cluster or Serverless namespace so the `COPY` command can assume it:

- For a provisioned cluster, open your cluster in the [Amazon Redshift console][27], select {% ui %}Actions{% /ui %} > {% ui %}Manage IAM roles{% /ui %}, add the role, and save.
- For Redshift Serverless, open your namespace, go to {% ui %}Security and encryption{% /ui %} > {% ui %}Manage IAM roles{% /ui %}, add the role, and save.

For more details, see [Associating IAM roles with clusters][28] in the AWS documentation.

After the role is associated, note its ARN (for example, `arn:aws:iam::[aws_account_id]:role/[role-name]`). You enter this ARN when configuring experiment settings in [Step 3](#step-3-configure-experiment-settings).

{% /if %}
<!-- end Redshift -->

<!-- Snowflake -->
{% if equals($database, "snowflake") %}

To set this up for Snowflake, connect a Snowflake service account to Datadog and configure your experiment settings. This guide covers:

- [Preparing a Snowflake service account](#step-1-prepare-the-snowflake-service-account)
- [Connecting it to Datadog](#step-2-connect-snowflake-to-datadog)
- [Configuring experiment settings](#step-3-configure-experiment-settings)

## Allow Datadog IP addresses

If your Snowflake account uses [network policies][23] to restrict connections by IP address, add Datadog's outbound IP addresses to a network policy and apply it to the Datadog Experiments service user.

### Find Datadog's outbound IP addresses

Datadog's outbound IP addresses vary by Datadog site. To get the current list:

1. Open the [IP Ranges page][21] in the Datadog API documentation.
1. Select your Datadog site from the site selector in the top right corner. The page displays the API endpoint URL for your site, shown next to `GET` (for example, `https://ip-ranges.us5.datadoghq.com/`).
1. Open that URL in a browser or HTTP client.
1. In the JSON response, find the `webhooks.prefixes_ipv4` property. These IPv4 addresses are what Datadog uses to connect to your data warehouse.

After retrieving the IPs, see [Snowflake documentation on network policies][23] to create a policy that allows those addresses and apply it to the service user you create in [Step 1](#step-1-prepare-the-snowflake-service-account).

## Step 1: Prepare the Snowflake service account

The examples in this guide use `datadog_experiments_user` and `datadog_experiments_role` as the service account's user and role. Replace these with your own values.

### Create a dedicated service user and role in Snowflake

1. Use the [Snowflake documentation][18] to create a public-private key pair for enhanced authentication. Datadog supports both unencrypted private keys and passphrase-protected PKCS#8 private keys.
1. Run the following commands in Snowflake to create the user and role in the service account. Replace `<public_key>` with the public key you generated in the previous step.

```sql
USE ROLE ACCOUNTADMIN;
CREATE ROLE IF NOT EXISTS datadog_experiments_role;
CREATE USER IF NOT EXISTS datadog_experiments_user
    RSA_PUBLIC_KEY = '<public_key>';
GRANT ROLE datadog_experiments_role TO USER datadog_experiments_user;
ALTER USER datadog_experiments_user SET DEFAULT_ROLE = datadog_experiments_role;
```

### Grant privileges to the role

1. Identify the tables in Snowflake from which you intend to create metrics.
1. Run the following commands to grant read privileges to the new role, replacing `<database>`, `<schema>`, and `<table>` with their appropriate values. Run both `GRANT USAGE` commands, then run the `GRANT SELECT` option or options that match your access needs.

```sql
GRANT USAGE ON DATABASE <database> TO ROLE datadog_experiments_role;
GRANT USAGE ON SCHEMA <database>.<schema> TO ROLE datadog_experiments_role;

-- Option 1: Give read access to a single table
GRANT SELECT ON TABLE <database>.<schema>.<table> TO ROLE datadog_experiments_role;

-- Option 2: Give read access to all existing tables in the schema
GRANT SELECT ON ALL TABLES IN SCHEMA <database>.<schema> TO ROLE datadog_experiments_role;

-- Option 3: Give read access to all future tables in the schema
GRANT SELECT ON FUTURE TABLES IN SCHEMA <database>.<schema> TO ROLE datadog_experiments_role;
```

### Grant the role access to the output schema

Datadog writes experiment exposure logs and intermediate metric results to tables in a dedicated output schema. Run the following commands to create the schema and grant the role full access. Replace `<database>` with the appropriate value.

```sql
CREATE SCHEMA IF NOT EXISTS <database>.datadog_experiments_output;
GRANT ALL ON SCHEMA <database>.datadog_experiments_output TO ROLE datadog_experiments_role;
GRANT ALL PRIVILEGES ON FUTURE TABLES IN SCHEMA <database>.datadog_experiments_output TO ROLE datadog_experiments_role;
```

### Create a dedicated warehouse for Datadog Experiments (optional)

{% alert %}
The [role you created](#create-a-dedicated-service-user-and-role-in-snowflake) must have access to at least one warehouse to compute results. You must enter the warehouse name when configuring experiment settings in [Step 3](#step-3-configure-experiment-settings).
{% /alert %}

Creating a dedicated warehouse for Datadog Experiments is optional. Run the following commands to create one. Replace `<wh_size>` with the appropriate value.

```sql
CREATE WAREHOUSE IF NOT EXISTS datadog_experiments_wh
    WAREHOUSE_SIZE = <wh_size>
    AUTO_SUSPEND = 300
    INITIALLY_SUSPENDED = true;
GRANT ALL PRIVILEGES ON WAREHOUSE datadog_experiments_wh TO ROLE datadog_experiments_role;
```

## Step 2: Connect Snowflake to Datadog

{% alert level="warning" %}
The Snowflake integration also offers optional monitoring resources. When enabled, these resources run queries independently of Experiments and can incur Snowflake compute costs, even if the queries fail. Frequent queries can prevent a warehouse from suspending or cause it to resume repeatedly.

For an Experiments-only connection, turn off all resource collection and keep the integration account and its credentials. The {% ui %}Recommended Warehouse Settings{% /ui %} grants in the integration tile are not required; the privileges in [Step 1](#grant-privileges-to-the-role) are sufficient for Experiments.
{% /alert %}

To connect your Snowflake account to Datadog for warehouse-native experiment analysis:

1. Navigate to [Datadog's integrations page][3] and search for **Snowflake**.
1. Click the {% ui %}Snowflake{% /ui %} tile to open its modal.
1. Select the {% ui %}Configure{% /ui %} tab and click {% ui %}Add Snowflake Account{% /ui %}.
1. Add your {% ui %}Account URL{% /ui %}. To find your account URL, see the [Snowflake guide][19].
1. For an Experiments-only connection, turn off all resources under {% ui %}Resource Collection{% /ui %}.
1. Enter the Snowflake {% ui %}User Name{% /ui %} you created in [Step 1](#step-1-prepare-the-snowflake-service-account) (for example, `datadog_experiments_user`).
1. Scroll to the {% ui %}Configure a key pair authentication{% /ui %} section and upload your {% ui %}private key{% /ui %}. If your private key is passphrase-protected, enter the passphrase in the {% ui %}Private Key Password{% /ui %} field.
1. Click {% ui %}Save{% /ui %}.

If you use the integration for other Datadog products, review its collection settings with the teams that use them before making changes. See the [Snowflake integration documentation][20] for the resources and permissions required by those products.

{% img src="/product_analytics/experiment/guide/snowflake_main_integration.png" alt="The Snowflake integration tile in Datadog showing the Configure tab with the Add a new Snowflake account form, including an Account URL field and resource toggles for Metrics and Logs." style="width:90%;" /%}

{% /if %}
<!-- end Snowflake -->

## Step 3: Configure experiment settings

<!-- BigQuery Step 3 -->
{% if equals($database, "bigquery") %}

{% alert %}
Datadog supports one warehouse connection per organization. Connecting BigQuery replaces any existing warehouse connection (for example, Snowflake).
{% /alert %}

After you set up your Google Cloud resources and IAM roles, configure the experiment settings in Datadog:

1. Open [Datadog Product Analytics][2].
1. In the left navigation, hover over {% ui %}Settings{% /ui %} and click {% ui %}Experiments{% /ui %}.
1. Select the {% ui %}Warehouse Connections{% /ui %} tab.
1. Click {% ui %}Connect a data warehouse{% /ui %}. If you already have a warehouse connected, click {% ui %}Edit{% /ui %} instead.
1. Select the {% ui %}BigQuery{% /ui %} tile.
1. Under {% ui %}Select BigQuery Account{% /ui %}, enter:
   - {% ui %}GCP service account{% /ui %}: The [service account](#prerequisites) you are using for Datadog Experiments.
   - {% ui %}Project{% /ui %}: The Google Cloud project that contains the dataset you created in [Step 1](#create-a-bigquery-dataset).
   - {% ui %}Job Project{% /ui %} (optional): A separate Google Cloud project where Datadog runs scheduled and manual jobs that sync experiment exposure data into BigQuery. The `g_exposures` table stays in your output dataset. Exposure sync still requires a {% ui %}GCS Bucket{% /ui %}. If you leave this blank, these jobs run in the {% ui %}Project{% /ui %}.
1. Under {% ui %}Dataset and GCS Bucket{% /ui %}, enter:
   - {% ui %}Dataset{% /ui %}: The dataset you created in [Step 1](#create-a-bigquery-dataset) (for example, `datadog_experiments_output`).
   - {% ui %}GCS Bucket{% /ui %}: The Cloud Storage bucket you created in [Step 1](#create-a-cloud-storage-bucket).
   - {% ui %}Location{% /ui %} (optional): The location of the dataset you created in [Step 1](#create-a-bigquery-dataset) (for example, `europe-west2`). Datadog submits experiment queries in this location. If you leave this blank, BigQuery infers the location.
1. Click {% ui %}Save{% /ui %}.

{% img src="/product_analytics/experiment/guide/bigquery_experiment_setup_dd.png" alt="The Edit Data Warehouse modal with BigQuery selected, showing two sections: Select BigQuery Account with fields for GCP service account and Project, and Dataset and GCS Bucket with fields for Dataset and GCS Bucket." style="width:90%;" /%}

**Note**: If Datadog disabled exposure sync for your existing connection because it used a separate {% ui %}Job Project{% /ui %}, click {% ui %}Edit{% /ui %} and save the connection again with a {% ui %}GCS Bucket{% /ui %} configured. This makes the connection eligible for exposure sync again.

After you save your warehouse connection, [create experiment metrics][1] using your BigQuery data.

{% /if %}
<!-- end BigQuery Step 3 -->

<!-- Databricks Step 3 -->
{% if equals($database, "databricks") %}

{% alert %}
Datadog supports one warehouse connection per organization. Connecting Databricks replaces any existing warehouse connection (for example, Snowflake).
{% /alert %}

After you set up your Databricks integration and workspace, configure the experiment settings in Datadog:

1. Open [Datadog Product Analytics][2].
1. In the left navigation, hover over {% ui %}Settings{% /ui %} and click {% ui %}Experiments{% /ui %}.
1. Select the {% ui %}Warehouse Connections{% /ui %} tab.
1. Click {% ui %}Connect a data warehouse{% /ui %}. If you already have a warehouse connected, click {% ui %}Edit{% /ui %} instead.
1. Select the {% ui %}Databricks{% /ui %} tile.
1. Using the {% ui %}Account{% /ui %} dropdown, select the Databricks Workspace you configured in [Step 2](#step-2-connect-databricks-to-datadog).
1. Enter the {% ui %}Catalog{% /ui %}, {% ui %}Schema{% /ui %}, and {% ui %}Volume name{% /ui %} you configured in [Step 1](#step-1-grant-permissions-to-the-service-principal). If your catalog and schema do not appear in the dropdown, enter them manually to add them to the list.
1. Click {% ui %}Save{% /ui %}.

{% img src="/product_analytics/experiment/guide/databricks_experiment_setup_1.png" alt="The Edit Data Warehouse modal with Databricks selected, showing input fields for Account, Catalog, Schema, and Volume Name." style="width:90%;" /%}

After you save your warehouse connection, [create experiment metrics][1] using your Databricks data.

{% /if %}
<!-- end Databricks Step 3 -->

<!-- Redshift Step 3 -->
{% if equals($database, "redshift") %}

{% alert %}
Datadog supports one warehouse connection per organization. Connecting Redshift replaces any existing warehouse connection (for example, Snowflake).

Configuring experiment settings requires the **Product Analytics Settings Write** permission. If your organization uses custom roles, verify that your role includes this permission.
{% /alert %}

After you set up your AWS integration and Redshift database access, configure the experiment settings in Datadog:

1. Open [Datadog Product Analytics][2].
1. In the left navigation, hover over {% ui %}Settings{% /ui %} and click {% ui %}Experiments{% /ui %}.
1. Select the {% ui %}Warehouse Connections{% /ui %} tab.
1. Click {% ui %}Connect a data warehouse{% /ui %}. If you already have a warehouse connected, click {% ui %}Edit{% /ui %} instead.
1. Select the {% ui %}Redshift{% /ui %} tile.
1. Select your {% ui %}AWS account{% /ui %} from the dropdown.
1. Under {% ui %}Cluster Connection{% /ui %}, enter the following fields and exactly one connection target:
   - {% ui %}AWS region{% /ui %}: The region of your provisioned cluster or Serverless workgroup (for example, `us-east-1`).
   - {% ui %}Cluster identifier{% /ui %} (provisioned cluster only): The name of your Redshift cluster.
   - {% ui %}Workgroup name{% /ui %} (Redshift Serverless only): The name of your Serverless workgroup.
   - {% ui %}Cluster endpoint{% /ui %} (provisioned cluster only): The full endpoint URL for your cluster.
   - {% ui %}Port{% /ui %}: The port configured for your connection (default: `5439`).
1. Under {% ui %}Database and Storage{% /ui %}, enter:
   - {% ui %}Database{% /ui %}: The name of the database containing your source tables.
   - {% ui %}Database user{% /ui %} (provisioned cluster only): The service user you created in [Step 1](#identify-the-datadog-database-user) (for example, `datadog_experiments_user`).
   - {% ui %}Schema{% /ui %}: The schema you created in [Step 1](#create-a-redshift-output-schema) for Datadog Experiments to write to (for example, `datadog_experiments_output`).
   - {% ui %}Temp S3 bucket{% /ui %}: The S3 bucket you created in [Step 2](#create-an-s3-bucket) (for example, `datadog-experimentation-[aws_account_id]`).
   - {% ui %}Copy IAM role ARN{% /ui %} (optional): The ARN of the IAM role you created in [Step 2](#optional-create-an-iam-role-for-redshift-to-read-exposure-data) for Redshift to read exposure data from S3 (for example, `arn:aws:iam::[aws_account_id]:role/[role-name]`). Provide this only if you use Datadog Feature Flagging and want Datadog to synchronize exposures into Redshift. If you use your own feature flagging solution, leave this blank.
1. Click {% ui %}Save{% /ui %}.

{% img src="/product_analytics/experiment/guide/redshift_pa_setup.png" alt="The Redshift connection setup page in Datadog showing the fields for a provisioned cluster: AWS account, AWS region, cluster identifier, cluster endpoint, port, database, database user, schema, and temporary S3 bucket." style="width:90%;" /%}

After you save your warehouse connection, [create experiment metrics][1] using your Redshift data.

{% /if %}
<!-- end Redshift Step 3 -->

<!-- Snowflake Step 3 -->
{% if equals($database, "snowflake") %}

{% alert %}
Datadog supports one warehouse connection per organization. Connecting Snowflake replaces any existing warehouse connection (for example, Redshift).
{% /alert %}

After you set up your Snowflake integration, configure the experiment settings in [Datadog Product Analytics][2]:

1. In the left navigation, hover over {% ui %}Settings{% /ui %}, then click {% ui %}Experiments{% /ui %}.
1. Select the {% ui %}Warehouse Connections{% /ui %} tab.
1. Click {% ui %}Connect a data warehouse{% /ui %}. If you already have a warehouse connected, click {% ui %}Edit{% /ui %} instead.
1. Select the {% ui %}Snowflake{% /ui %} tile.
1. Enter the {% ui %}Account{% /ui %}, {% ui %}Role{% /ui %}, {% ui %}Warehouse{% /ui %}, {% ui %}Database{% /ui %}, and {% ui %}Schema{% /ui %} you configured in [Step 1](#step-1-prepare-the-snowflake-service-account). If your database and schema do not appear in the dropdown, enter them manually to add them to the list.
1. Click {% ui %}Save{% /ui %}.

{% img src="/product_analytics/experiment/guide/snowflake_experiment_setup.png" alt="The Edit Data Warehouse modal with Snowflake selected, showing two sections: Select Snowflake Account with fields for Account, Role, and Warehouse, and Select Database and Schema with fields for Database and Schema." style="width:90%;" /%}

After you save your warehouse connection, [create experiment metrics][1] using your Snowflake data.

{% /if %}
<!-- end Snowflake Step 3 -->

[1]: /experiments/defining_metrics
[2]: https://app.datadoghq.com/product-analytics
[3]: https://app.datadoghq.com/integrations/
[4]: https://console.cloud.google.com/
[5]: https://docs.cloud.google.com/storage/docs/creating-buckets#console
[6]: https://docs.cloud.google.com/iam/docs/roles-permissions/bigquery#bigquery.jobUser
[7]: https://docs.cloud.google.com/iam/docs/roles-permissions/bigquery#bigquery.dataOwner
[8]: https://docs.cloud.google.com/iam/docs/roles-permissions/storage#storage.objectUser
[9]: https://docs.cloud.google.com/iam/docs/roles-permissions/bigquery#bigquery.dataViewer
[10]: https://docs.datadoghq.com/integrations/google-cloud-platform/#metric-collection
[11]: https://docs.datadoghq.com/integrations/databricks/?tab=useaserviceprincipalforoauth
[12]: https://docs.databricks.com/aws/en/sql/language-manual/sql-ref-volumes
[13]: https://docs.datadoghq.com/integrations/databricks/
[14]: https://docs.datadoghq.com/integrations/amazon-web-services/
[15]: https://docs.datadoghq.com/getting_started/integrations/aws/#prerequisites
[16]: https://docs.datadoghq.com/getting_started/integrations/aws/
[17]: https://docs.datadoghq.com/integrations/amazon-web-services/#resource-collection
[18]: https://docs.snowflake.com/en/user-guide/key-pair-auth
[19]: https://docs.snowflake.com/en/user-guide/organizations-connect
[20]: https://docs.datadoghq.com/integrations/snowflake-web/
[21]: https://docs.datadoghq.com/api/latest/ip-ranges/
[22]: https://cloud.google.com/vpc-service-controls/docs/overview
[23]: https://docs.snowflake.com/en/user-guide/network-policies
[24]: https://docs.databricks.com/en/security/network/front-end/ip-access-list-workspace.html
[25]: https://docs.aws.amazon.com/redshift/latest/mgmt/working-with-security-groups.html
[26]: https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_manage-attach-detach.html
[27]: https://console.aws.amazon.com/redshiftv2/
[28]: https://docs.aws.amazon.com/redshift/latest/mgmt/copy-unload-iam-role.html
[29]: /getting_started/integrations/google_cloud/#limit-metric-collection-filters
[30]: /account_management/billing/google_cloud/
[31]: /account_management/billing/aws/
[32]: /api/latest/aws-integration/create-an-aws-integration/

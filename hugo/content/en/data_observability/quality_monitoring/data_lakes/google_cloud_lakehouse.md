---
title: Google Cloud Lakehouse
description: "Connect Google Cloud Lakehouse Iceberg REST catalogs to Datadog Data Observability to monitor table schemas, freshness, row counts, and quality."
further_reading:
  - link: '/data_observability/'
    tag: 'Documentation'
    text: 'Data Observability Overview'
  - link: '/integrations/google_cloud_platform/'
    tag: 'Documentation'
    text: 'Google Cloud integration'
  - link: '/data_observability/quality_monitoring/data_warehouses/bigquery/'
    tag: 'Documentation'
    text: 'BigQuery Data Observability'
  - link: '/monitors/types/data_observability/'
    tag: 'Documentation'
    text: 'Data Observability Monitors'
---

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Data Observability for Google Cloud Lakehouse is in Preview. Contact your Datadog representative to enable it for your organization.
{{< /callout >}}

## Overview

The Google Cloud Lakehouse integration connects Datadog Data Observability to your **Google Cloud Lakehouse runtime catalog** (formerly *BigLake metastore* Iceberg REST catalog). Datadog discovers catalogs, namespaces, tables, and schemas, tracks freshness and row counts, and supports BigQuery SQL quality checks and lineage.

Datadog supports both runtime catalog types:

- **Multi-bucket catalogs** (`CATALOG_TYPE_BIGLAKE`, `bl://`)
- **Single-bucket Cloud Storage catalogs** (`CATALOG_TYPE_GCS_BUCKET`, `gs://`)

Datadog authenticates with a service account already connected to your [Datadog Google Cloud integration][1]. You do not need to enable the BigQuery integration, BigQuery dataset monitoring, Google Cloud metric collection, or log forwarding.

**Note**: *Apache Iceberg managed tables in BigQuery* live inside standard BigQuery datasets and use the [BigQuery integration][2]. Legacy *BigLake metastore (classic)* (`blms://`), Apache Iceberg V1 tables, and Iceberg views are not supported.

## Prerequisites

Before you begin, make sure you have:

- A Google Cloud service account connected in the [Datadog Google Cloud integration][1]. BigQuery integration, dataset monitoring, metric collection, and log forwarding are not required.
- One or more Google Cloud Lakehouse runtime catalogs with Apache Iceberg V2 tables.
- Permissions in Google Cloud to enable APIs and grant project-level and Cloud Storage bucket-level IAM roles.

## Grant Datadog access in Google Cloud

Datadog uses two project scopes when accessing your Lakehouse catalogs:

- **Catalog project (`<PROJECT_ID>`)**: Each Google Cloud project that hosts Lakehouse catalogs you monitor.
- **Billing and quota project**: Defaults to each catalog project (`<PROJECT_ID>`). With {{< ui >}}Enable BigQuery queries{{< /ui >}} on, you can set a separate {{< ui >}}Query origin project{{< /ui >}} (`<QUERY_ORIGIN_PROJECT>`). Datadog uses that project for quota attribution (`x-goog-user-project`) and BigQuery billing.

### Step 1: Enable required APIs

Enable the required Google Cloud APIs on each monitored project.

{{< tabs >}}
{{% tab "Same catalog and billing project (default)" %}}

Enable the APIs on each catalog project. If you do not plan to turn on {{< ui >}}Enable BigQuery queries{{< /ui >}}, omit `bigquery.googleapis.com`:

```bash
gcloud services enable \
    biglake.googleapis.com \
    storage.googleapis.com \
    bigquery.googleapis.com \
    --project=<PROJECT_ID>
```

Replace `<PROJECT_ID>` with the ID of the Google Cloud project that hosts your Lakehouse catalogs.

{{% /tab %}}
{{% tab "Separate query origin project" %}}

Enable the BigLake and Cloud Storage APIs on each catalog project. Enable the BigLake and BigQuery APIs on your {{< ui >}}Query origin project{{< /ui >}}:

```bash
gcloud services enable \
    biglake.googleapis.com \
    storage.googleapis.com \
    --project=<PROJECT_ID>

gcloud services enable \
    biglake.googleapis.com \
    bigquery.googleapis.com \
    --project=<QUERY_ORIGIN_PROJECT>
```

Replace the following:

- `<PROJECT_ID>`: ID of the Google Cloud project that hosts your Lakehouse catalogs.
- `<QUERY_ORIGIN_PROJECT>`: ID of the Google Cloud project used for API quota attribution and BigQuery metric queries.

{{% /tab %}}
{{< /tabs >}}

### Step 2: Grant project-level IAM roles

Grant the required IAM roles to the Datadog Google Cloud integration service account:

| Role | Scope | Required for |
|---|---|---|
| `roles/biglake.viewer` | Catalog project (`<PROJECT_ID>`) | Discovering catalogs, namespaces, and tables, loading table metadata with vended credentials, and reading tables from BigQuery. |
| `roles/serviceusage.serviceUsageConsumer` | Billing and quota project (`<PROJECT_ID>`, or `<QUERY_ORIGIN_PROJECT>` if set) | Quota attribution (`x-goog-user-project`) on BigLake REST API requests. |
| `roles/bigquery.jobUser` | Billing and quota project (`<PROJECT_ID>`, or `<QUERY_ORIGIN_PROJECT>` if set) | Running BigQuery metric queries when {{< ui >}}Enable BigQuery queries{{< /ui >}} is turned on. |

**Note**: Do not use `roles/biglake.metadataViewer` instead of `roles/biglake.viewer`. `roles/biglake.metadataViewer` is in Beta and lacks `biglake.tables.getData`, which is required for vended-credential loads and BigQuery reads.

{{< tabs >}}
{{% tab "Same catalog and billing project (default)" %}}

Grant the roles on each catalog project. Omit the `roles/bigquery.jobUser` command if you do not plan to turn on {{< ui >}}Enable BigQuery queries{{< /ui >}}:

```bash
gcloud projects add-iam-policy-binding <PROJECT_ID> \
    --member="serviceAccount:<DATADOG_SA_EMAIL>" \
    --role="roles/biglake.viewer"

gcloud projects add-iam-policy-binding <PROJECT_ID> \
    --member="serviceAccount:<DATADOG_SA_EMAIL>" \
    --role="roles/serviceusage.serviceUsageConsumer"

gcloud projects add-iam-policy-binding <PROJECT_ID> \
    --member="serviceAccount:<DATADOG_SA_EMAIL>" \
    --role="roles/bigquery.jobUser"
```

Replace the following:

- `<PROJECT_ID>`: ID of the Google Cloud project that hosts your Lakehouse catalogs.
- `<DATADOG_SA_EMAIL>`: Email address of the service account connected to your Datadog Google Cloud integration.

{{% /tab %}}
{{% tab "Separate query origin project" %}}

Grant `roles/biglake.viewer` on each catalog project. Grant `roles/serviceusage.serviceUsageConsumer` and `roles/bigquery.jobUser` on the query origin project:

```bash
gcloud projects add-iam-policy-binding <PROJECT_ID> \
    --member="serviceAccount:<DATADOG_SA_EMAIL>" \
    --role="roles/biglake.viewer"

gcloud projects add-iam-policy-binding <QUERY_ORIGIN_PROJECT> \
    --member="serviceAccount:<DATADOG_SA_EMAIL>" \
    --role="roles/serviceusage.serviceUsageConsumer"

gcloud projects add-iam-policy-binding <QUERY_ORIGIN_PROJECT> \
    --member="serviceAccount:<DATADOG_SA_EMAIL>" \
    --role="roles/bigquery.jobUser"
```

Replace the following:

- `<PROJECT_ID>`: ID of the Google Cloud project that hosts your Lakehouse catalogs.
- `<QUERY_ORIGIN_PROJECT>`: ID of the Google Cloud project used for API quota attribution and BigQuery metric queries.
- `<DATADOG_SA_EMAIL>`: Email address of the service account connected to your Datadog Google Cloud integration.

{{% /tab %}}
{{< /tabs >}}

### Step 3: Configure GCS bucket IAM

Cloud Storage bucket permissions depend on each catalog's credential mode:

| Credential mode | Principal | Required bucket role | Notes |
|---|---|---|---|
| `CREDENTIAL_MODE_VENDED_CREDENTIALS` | Catalog's auto-provisioned BigLake service account (`blirc-<PROJECT_NUMBER>-<SUFFIX>@gcp-sa-biglakerestcatalog.iam.gserviceaccount.com`) | `roles/storage.objectUser` | Datadog's service account does not need direct bucket IAM. |
| `CREDENTIAL_MODE_END_USER` (default) | Datadog's Google Cloud integration service account (`<DATADOG_SA_EMAIL>`) | `roles/storage.objectViewer` | Required for BigQuery SQL queries and Cloud Storage reads on catalog buckets. |

For catalogs that use `CREDENTIAL_MODE_END_USER`, grant `roles/storage.objectViewer` on each underlying Cloud Storage bucket:

```bash
gcloud storage buckets add-iam-policy-binding gs://<BUCKET_NAME> \
    --member="serviceAccount:<DATADOG_SA_EMAIL>" \
    --role="roles/storage.objectViewer"
```

Replace the following:

- `<BUCKET_NAME>`: Name of the Cloud Storage bucket backing your Lakehouse catalog.
- `<DATADOG_SA_EMAIL>`: Email address of the service account connected to your Datadog Google Cloud integration.

## Choose an endpoint routing mode

Datadog can connect to the BigLake Iceberg REST catalog through either the global endpoint or regional endpoints:

| Endpoint mode | URL | Scope |
|---|---|---|
| {{< ui >}}Global (default){{< /ui >}} | `https://biglake.googleapis.com/iceberg/v1/restcatalog` | Discovers catalogs across all locations, including `US` and `EU` multi-region catalogs. |
| {{< ui >}}Regional{{< /ui >}} | `https://biglake.<REGION>.rep.googleapis.com/iceberg/v1/restcatalog` | Discovers catalogs only in the single regions you select (for example, `us-east1`). Cannot discover `US` or `EU` multi-region catalogs. |

## Configure the integration in Datadog

1. In Datadog, go to {{< ui >}}Data Observability{{< /ui >}} > [{{< ui >}}Settings{{< /ui >}}][4].
2. In the {{< ui >}}Google Cloud Lakehouse{{< /ui >}} section, click {{< ui >}}Configure{{< /ui >}}.

   If no Google Cloud service accounts appear, connect one on the [Google Cloud integration tile][3] first.

3. Select the Google Cloud service account that has access to your Lakehouse catalogs, and click {{< ui >}}Configure{{< /ui >}}.
4. Optional: Under {{< ui >}}Projects{{< /ui >}}, select specific Google Cloud projects to monitor. Leave this field empty to monitor all projects linked to the service account.
5. Under {{< ui >}}Endpoint routing{{< /ui >}}, select {{< ui >}}Global (default){{< /ui >}} or {{< ui >}}Regional{{< /ui >}}.
   - If you select {{< ui >}}Regional{{< /ui >}}, choose one or more single regions in {{< ui >}}GCP Regions{{< /ui >}}. Regional endpoints cannot discover `US` or `EU` multi-region catalogs.
6. Turn on {{< ui >}}Quality Monitoring{{< /ui >}}.
7. Optional: In {{< ui >}}Excluded namespaces{{< /ui >}}, enter namespaces to skip. Use `<namespace>` to exclude a namespace across all catalogs, or `<catalog>.<namespace>` to exclude a namespace in one catalog.
8. Under {{< ui >}}Sync frequency{{< /ui >}}, select {{< ui >}}Hourly{{< /ui >}} or {{< ui >}}Daily{{< /ui >}}.
9. Optional: Turn on {{< ui >}}Enable BigQuery queries{{< /ui >}} to run column metrics, filtered metrics, grouped metrics, and custom SQL monitors.
   - Optional: Select a {{< ui >}}Query origin project{{< /ui >}} to specify which project pays for BigQuery metric queries and receives API quota attribution. Leave this field empty to use each catalog's project.
10. In {{< ui >}}Verify Lakehouse Access{{< /ui >}}, select a project (and a region when using regional routing) and click {{< ui >}}Test connection{{< /ui >}}.
    Datadog tests {{< ui >}}BigLake catalog discovery{{< /ui >}} and, when {{< ui >}}Enable BigQuery queries{{< /ui >}} is turned on, {{< ui >}}BigQuery query execution{{< /ui >}}.
11. Click {{< ui >}}Save{{< /ui >}}.

## Hybrid metric execution

Datadog uses two execution paths depending on the monitor type:

- **Iceberg REST metadata (zero compute)**: Datadog reads table schemas, freshness, and row counts directly from BigLake Iceberg REST catalog metadata. These checks do not run BigQuery jobs or incur BigQuery compute charges.
- **BigQuery 4-part SQL**: When {{< ui >}}Enable BigQuery queries{{< /ui >}} is turned on, Datadog runs BigQuery SQL for column metrics, `WHERE` filters, `GROUP BY` clauses, and custom SQL. Queries reference tables with four-part backtick-quoted identifiers: `` `<project>`.`<catalog>`.`<namespace>`.`<table>` ``. Datadog omits the explicit job location so BigQuery infers it automatically.

**Note**: BigQuery bills SQL metric queries to the catalog project, or to your configured {{< ui >}}Query origin project{{< /ui >}}.

## Catalog hierarchy and lineage

Datadog models Google Cloud Lakehouse assets using a four-level hierarchy: `project > catalog > namespace > table`. Namespaces are single-level, matching BigLake's catalog rules.

Datadog aligns lineage from both OpenLineage engines and BigQuery query history to the same Lakehouse tables:

- **Apache Spark, Dataproc, and Apache Flink (OpenLineage)**: Use `openlineage-spark` version `1.56.0` or later to emit Lakehouse catalog metadata. For single-bucket (`gs://`) catalogs in Spark, set `spark.sql.catalog.<CATALOG_ALIAS>.header.x-goog-user-project` to your Google Cloud project ID. `openlineage-spark` emits that value as `catalogProperties.gcp_project_id` in the OpenLineage catalog facet. Custom OpenLineage emitters must populate `catalogProperties.gcp_project_id` directly. For setup instructions, see [Spark on Google Dataproc][5] and [Custom Jobs using OpenLineage][6].
- **BigQuery query history**: Datadog parses four-part Lakehouse table references in BigQuery SQL and links them to the matching Lakehouse tables. BigQuery SQL lineage requires BigQuery query history collection, which uses `roles/bigquery.resourceViewer` on the Datadog service account. See the [BigQuery integration][2] for setup.

## Next steps

After you save the configuration, Datadog syncs your Lakehouse catalogs in the background. Allow up to an hour for the initial sync to complete.

After the sync finishes, view your tables in the [Data Observability Catalog][7]. Create a [Data Observability monitor][8] to alert on freshness, row counts, column metrics, or custom SQL.

## Troubleshooting

If catalog discovery, metric queries, or lineage fail, check the following:

| Problem | Cause and fix |
|---|---|
| {{< ui >}}BigLake catalog discovery{{< /ui >}} fails with a permission error | The service account lacks `roles/biglake.viewer` on the catalog project, or has the Beta `roles/biglake.metadataViewer` role instead. Grant `roles/biglake.viewer` on `<PROJECT_ID>`. |
| Requests fail with a quota project or API not enabled error | Grant `roles/serviceusage.serviceUsageConsumer` on `<PROJECT_ID>` (or on `<QUERY_ORIGIN_PROJECT>` if set). Make sure `biglake.googleapis.com` is enabled on `<PROJECT_ID>` (and on `<QUERY_ORIGIN_PROJECT>` if set). |
| {{< ui >}}BigQuery query execution{{< /ui >}} fails with a permission or API error | Enable `bigquery.googleapis.com` and grant `roles/bigquery.jobUser` on the billing project (`<PROJECT_ID>`, or `<QUERY_ORIGIN_PROJECT>` if set). |
| BigQuery SQL metric queries fail with a Cloud Storage access error | For `CREDENTIAL_MODE_END_USER` catalogs, grant `roles/storage.objectViewer` on the catalog buckets to `<DATADOG_SA_EMAIL>`. For `CREDENTIAL_MODE_VENDED_CREDENTIALS` catalogs, verify the catalog's BigLake service account (`blirc-<PROJECT_NUMBER>-<SUFFIX>@gcp-sa-biglakerestcatalog.iam.gserviceaccount.com`) has `roles/storage.objectUser` on the buckets. |
| `US` or `EU` multi-region catalogs are not discovered | {{< ui >}}Endpoint routing{{< /ui >}} is set to {{< ui >}}Regional{{< /ui >}}. Switch to {{< ui >}}Global (default){{< /ui >}} to discover multi-region catalogs. |
| Spark or Dataproc OpenLineage events do not link to Lakehouse tables | Upgrade to `openlineage-spark` version `1.56.0` or later. For single-bucket `gs://` catalogs, set `spark.sql.catalog.<CATALOG_ALIAS>.header.x-goog-user-project` in Spark (or `catalogProperties.gcp_project_id` in custom OpenLineage emitters). |

## Limitations

- *Apache Iceberg managed tables in BigQuery* are not crawled by this integration. Monitor them with the [BigQuery integration][2].
- Legacy *BigLake metastore (classic)* (`blms://`) catalogs are not supported.
- Apache Iceberg V1 tables and Iceberg views are not supported.
- Multi-level namespaces are not supported because BigLake enforces single-level namespaces.
- Regional endpoints (`https://biglake.<REGION>.rep.googleapis.com/iceberg/v1/restcatalog`) only discover single-region catalogs and cannot discover `US` or `EU` multi-region catalogs.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /integrations/google_cloud_platform/
[2]: /data_observability/quality_monitoring/data_warehouses/bigquery/
[3]: https://app.datadoghq.com/integrations/google-cloud-platform
[4]: https://app.datadoghq.com/data-obs/settings/integrations
[5]: /data_observability/jobs_monitoring/dataproc/
[6]: /data_observability/jobs_monitoring/openlineage/
[7]: https://app.datadoghq.com/data-obs/catalog?integration=gcplakehouse%2Fdatabase_account
[8]: /monitors/types/data_observability/

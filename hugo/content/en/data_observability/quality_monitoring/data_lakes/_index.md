---
title: Data Lake Integrations
description: "Connect your data lake to Datadog to monitor Iceberg and Delta table metadata, freshness, and quality."
further_reading:
  - link: '/data_observability/'
    tag: 'Documentation'
    text: 'Data Observability Overview'
  - link: '/monitors/types/data_observability/'
    tag: 'Documentation'
    text: 'Data Observability Monitor'
  - link: 'https://www.datadoghq.com/architecture/monitoring-insurance-data-lakes-on-aws-using-datadog/'
    tag: 'Architecture Center'
    text: 'Monitoring Insurance Data Lakes on AWS using Datadog'
---
## Overview

Datadog Data Observability connects to your data lake catalogs to monitor the health of your Iceberg and Delta tables. When connected, Datadog syncs table metadata such as schemas, freshness, row counts, and table sizes.

Use these integrations to:
- **Sync your table metadata** to keep Datadog in sync with your data lake structure
- **Monitor data freshness** to detect stale or delayed data
- **Track table metrics** such as row counts and table sizes over time

{{< whatsnext desc="Connect to these data lake catalogs:" >}}
   {{< nextlink href="data_observability/quality_monitoring/data_lakes/aws_glue" >}}AWS Glue{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_lakes/amazon_athena" >}}Amazon Athena Query History{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_lakes/fabric_lakehouse" >}}Microsoft Fabric Lakehouse{{< /nextlink >}}
{{< /whatsnext >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

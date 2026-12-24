---
title: Omni
description: Omni integration for Data Observability lineage. See the integration documentation for setup.
further_reading:
  - link: '/data_observability/'
    tag: 'Documentation'
    text: 'Learn about Data Observability'
---

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Data Observability for Omni is in Preview. Contact your Datadog representative to enable it for your organization.
{{< /callout >}}

Datadog's Omni integration helps data teams make changes to their data platform without breaking dashboards, and identify unused dashboards to remove.

Lineage is derived from your data warehouse, so you also need at least one [supported data warehouse destination][2] connected to Datadog.

Query and dashboard lineage requires an Omni Organization API key. With a personal access token, the integration collects lineage from warehouse tables and columns to Omni views and fields, but doesn't connect queries and dashboards to them.

See the [Omni integration][1] documentation for setup and configuration.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /integrations/omni/
[2]: /data_observability/quality_monitoring/data_warehouses/

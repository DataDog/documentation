---
title: Data Products, Domains, and Glossary
description: Group data assets into data products, define business terms in a glossary, and organize both into domains.
further_reading:
- link: "/data_observability/data_catalog/"
  tag: "Documentation"
  text: "Data Catalog"
- link: "/data_observability/lineage/"
  tag: "Documentation"
  text: "Lineage"
- link: "/data_observability/quality_monitoring/"
  tag: "Documentation"
  text: "Quality Monitoring"
---

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Data products, domains, and glossary terms are in Preview.
{{< /callout >}}

## Overview

The Data Observability [Catalog][1] can organize your assets in business terms:

- A **data product** groups the tables, jobs, models, and dashboards behind something people rely on, such as a revenue report. It gives that group one health status, owners, and monitors.
- A **glossary term** gives a business term, such as "Net revenue", one agreed definition and links it to the assets that implement it.
- A **domain** groups data products and glossary terms by the part of the business that owns them, such as Commerce or Finance.

To find them, go to {{< ui >}}Data Observability{{< /ui >}} > {{< ui >}}Catalog{{< /ui >}} and select {{< ui >}}Domains{{< /ui >}}, {{< ui >}}Data products{{< /ui >}}, or {{< ui >}}Glossary{{< /ui >}}.

## Permissions

Creating, editing, and deleting domains, data products, and glossary terms requires the **Data Observability Catalog Write** permission. Creating a data product's monitors also requires the **Monitors Write** permission.

## Data products

To create a data product:

1. Go to {{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Data products{{< /ui >}} and click {{< ui >}}Create data product{{< /ui >}}.
2. Enter a name. Optionally, add a Markdown description, a domain, and owners (users or teams).
3. Under {{< ui >}}Add assets{{< /ui >}}, select the assets that make up the data product.
4. Click {{< ui >}}Create with N assets{{< /ui >}}, or {{< ui >}}Create without assets{{< /ui >}} to add them later.

Adding an asset to a data product doesn't move or change it, and an asset can be in more than one data product. An asset's catalog page lists the data products it's in, and those data products' domains.

### Public assets

A data product's **public** assets are the ones people outside the data product should use, such as the final tables analysts query. Its other assets, such as staging tables and the jobs that build them, are how the data product gets made. Marking assets public tells consumers which ones to depend on.

Public assets are listed on the data product's {{< ui >}}Summary{{< /ui >}} and labeled {{< ui >}}Public{{< /ui >}} in its lineage.

To mark an asset public, turn on {{< ui >}}Public{{< /ui >}} for it on the data product's {{< ui >}}Assets{{< /ui >}} tab. You can also set it when you create the data product or click {{< ui >}}Edit assets{{< /ui >}}. Turning off {{< ui >}}Public{{< /ui >}}, or removing the asset from the data product, unmarks it.

{{< img src="data_observability/data_products/public-assets.png" alt="A data product's Assets tab, with the Public toggle turned on for two Snowflake tables" style="width:100%;" >}}

### The data product page

The data product's {{< ui >}}Summary{{< /ui >}} tab shows:

- The monitors that cover the data product, its owners, and its details and description.
- Its public assets.
- Its health, with a lineage summary of what feeds the data product, its assets, and what reads from them. Each group shows its worst monitor status. Click {{< ui >}}View lineage{{< /ui >}} for the full graph.

{{< img src="data_observability/data_products/data-product-summary.png" alt="A data product's Summary tab, showing its monitors, owners, details, public assets, and a lineage summary with its health status" style="width:100%;" >}}

The health status is one of:

{{< ui >}}ALERT{{< /ui >}}
: A monitor on one of the data product's assets is in Alert or Warn.

{{< ui >}}AT RISK{{< /ui >}}
: Only something upstream of the data product has a monitor in Alert or Warn.

{{< ui >}}OK{{< /ui >}}
: No monitors in Alert or Warn on the data product's assets or anything upstream of them. A data product with no monitors also shows {{< ui >}}OK{{< /ui >}}, so check the monitors count on the {{< ui >}}Summary{{< /ui >}} tab to see what's covered.

Other tabs list the data product's {{< ui >}}Assets{{< /ui >}} and show its {{< ui >}}Lineage{{< /ui >}} and {{< ui >}}Monitors{{< /ui >}}. For data products that contain tables, {{< ui >}}Queries{{< /ui >}} and {{< ui >}}Schema Changes{{< /ui >}} tabs cover those tables.

### Monitor a data product

The {{< ui >}}Monitors{{< /ui >}} tab recommends monitors that cover the whole data product:

{{< ui >}}Freshness{{< /ui >}}
: Alerts when a table in the data product stops updating on schedule.

{{< ui >}}Row count{{< /ui >}}
: Alerts when a table in the data product gains or loses rows unexpectedly.

Job failures
: Alerts when a job in the data product fails. Each monitor covers one job type, such as {{< ui >}}dbt model failures{{< /ui >}}.

{{< img src="data_observability/data_products/data-product-monitors.png" alt="A data product's Monitors tab, recommending Freshness, Row count, and dbt model failure monitors, next to a Custom monitor card" style="width:100%;" >}}

Click {{< ui >}}Add monitor{{< /ui >}} and confirm the recipients and team, which start from the data product's owners. These monitors follow the data product's membership, so they cover assets you add later. If the data product contains a schema, they also cover the tables in it.

To build any other monitor, click {{< ui >}}Create monitor{{< /ui >}} on the {{< ui >}}Custom monitor{{< /ui >}} card. The monitor starts out scoped to the data product's tables.

Deleting a data product doesn't delete its assets. The monitors created for it are deleted along with it.

## Glossary

To create a glossary term:

1. Go to {{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Glossary{{< /ui >}} and click {{< ui >}}Create term{{< /ui >}}.
2. Enter a name. Optionally, add a Markdown definition, a domain, and owners.
3. Click {{< ui >}}Create Glossary Term{{< /ui >}}.
4. On the term's page, click {{< ui >}}Add Related Assets{{< /ui >}} and select the assets the term describes.

You can also link a term from an asset. In the asset's {{< ui >}}Glossary terms{{< /ui >}} section, click {{< ui >}}Add term{{< /ui >}}. The term and its definition then appear on that asset's page.

{{< img src="data_observability/data_products/glossary-term-on-asset.png" alt="A table's catalog page, showing its data products and domain in Details, and the Net revenue glossary term with its definition" style="width:100%;" >}}

## Domains

To create a domain, go to {{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Domains{{< /ui >}} and click {{< ui >}}Create domain{{< /ui >}}. Then use {{< ui >}}Edit data products{{< /ui >}} and {{< ui >}}Edit glossary terms{{< /ui >}} on its page to add members. You can also choose a domain when you create or edit a data product or glossary term.

A data product or glossary term belongs to at most one domain. Assigning it to a new domain removes it from the old one. The domain's page lists its data products, with each one's monitor status and owners, and its glossary terms with their definitions.

{{< img src="data_observability/data_products/domain-summary.png" alt="A domain's Summary tab, listing its data products with their monitor status and its glossary terms with their definitions" style="width:100%;" >}}

Deleting a domain doesn't delete its data products or glossary terms. It removes them from the domain.

## Limits

- Names: up to 256 characters, unique in your organization for each type.
- Descriptions and definitions: up to 10,000 characters.
- Assets per data product or glossary term: 1,000.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /data_observability/data_catalog/

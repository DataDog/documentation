---
title: Setting up Postgres
description: Setting up Database Monitoring on a Postgres database
disable_sidebar: true
---

{{< callout url="https://app.datadoghq.com/forms/share/6e2190e2620a128d61c63c4b85a0ed71bebe258f8d81e4b4cfac4967bd2eb078" btn_hidden="false" header="Interested in PG Proxy?" >}}Sign up for updates on the open source release of PG Proxy, a consolidated solution for PostgreSQL connection pooling, load balancing, and traffic management at scale.
{{< /callout >}}

### Postgres versions supported

| Version      | Self-hosted | Amazon RDS | Amazon Aurora | Google Cloud SQL | Google AlloyDB | Azure     | Supabase  | Databricks Lakebase |
| ------------ | ----------- | ---------- | ------------- | ---------------- | -------------- | --------- | --------- | ------------------- |
| Postgres 9.6 | {{< X >}}   | {{< X >}}  | {{< X >}}     |                  |                | {{< X >}} |           |                     |
| Postgres 10  | {{< X >}}   | {{< X >}}  | {{< X >}}     | {{< X >}}        |                | {{< X >}} |           |                     |
| Postgres 11  | {{< X >}}   | {{< X >}}  | {{< X >}}     | {{< X >}}        |                | {{< X >}} |           |                     |
| Postgres 12  | {{< X >}}   | {{< X >}}  | {{< X >}}     | {{< X >}}        |                | {{< X >}} |           |                     |
| Postgres 13  | {{< X >}}   | {{< X >}}  | {{< X >}}     | {{< X >}}        |                | {{< X >}} |           |                     |
| Postgres 14  | {{< X >}}   | {{< X >}}  | {{< X >}}     | {{< X >}}        | {{< X >}}      | {{< X >}} | {{< X >}} |                     |
| Postgres 15  | {{< X >}}   | {{< X >}}  | {{< X >}}     | {{< X >}}        | {{< X >}}      | {{< X >}} | {{< X >}} |                     |
| Postgres 16  | {{< X >}}   | {{< X >}}  | {{< X >}}     | {{< X >}}        | {{< X >}}      | {{< X >}} | {{< X >}} |                     |
| Postgres 17  | {{< X >}}   | {{< X >}}  | {{< X >}}     | {{< X >}}        | {{< X >}}      |           | {{< X >}} |                     |
| Postgres 18  | {{< X >}}   | {{< X >}}  | {{< X >}}     | {{< X >}}        | {{< X >}}      | {{< X >}} |           | {{< X >}}           |

For Heroku, check [Heroku Postgres version support][1] for the database versions available on the platform. See [Set up Database Monitoring for Heroku Postgres][2] for plan requirements.

### Setup instructions by hosting type

To learn how to set up Database Monitoring on a Postgres database, select your hosting type:

{{< card-grid card_width="200px" >}}
  {{< image-card href="/database_monitoring/setup_postgres/selfhosted" src="integrations_logos/postgres.png" alt="Selfhosted" title="Self-hosted" >}}
  {{< image-card href="/database_monitoring/setup_postgres/rds" src="integrations_logos/amazon_rds.png" alt="RDS" >}}
  {{< image-card href="/database_monitoring/setup_postgres/aurora" src="integrations_logos/aurora.png" alt="Aurora" >}}
  {{< image-card href="/database_monitoring/setup_postgres/gcsql" src="integrations_logos/google_cloudsql.png" alt="Google Cloud SQL" >}}
  {{< image-card href="/database_monitoring/setup_postgres/alloydb" src="integrations_logos/google_cloud_alloydb.png" alt="Google Cloud SQL" image_width="100">}}
  {{< image-card href="/database_monitoring/setup_postgres/azure" src="integrations_logos/azure_db_for_postgresql.png" alt="PostgreSQL" >}}
  {{< image-card href="/database_monitoring/setup_postgres/heroku" src="integrations_logos/heroku.png" alt="Heroku Postgres" title="Heroku Postgres" >}}
  {{< image-card href="/database_monitoring/setup_postgres/supabase/cloud" src="integrations_logos/supabase.png" alt="Supabase Cloud" title="Supabase Cloud" >}}
  {{< image-card href="/database_monitoring/setup_postgres/supabase/agent" src="integrations_logos/supabase.png" alt="Supabase Self-Hosted" title="Supabase Self-Hosted" >}}
  {{< image-card href="/database_monitoring/setup_postgres/lakebase" src="integrations_logos/databricks.png" alt="Databricks Lakebase" title="Databricks Lakebase" >}}
{{< /card-grid >}}

[1]: https://devcenter.heroku.com/articles/heroku-postgres-version-support
[2]: /database_monitoring/setup_postgres/heroku/

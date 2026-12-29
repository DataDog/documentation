---
description: Configuración de Database Monitoring en una base de datos Oracle
disable_sidebar: true
title: Configuración de Oracle
---
## Versiones de Oracle compatibles {#supported-oracle-versions}

|            | Autohospedado | RDS       | RAC       | Exadata   | Autonomous Database | Automatic Storage Management |
|------------|-------------|-----------|-----------|-----------|---------------------|------------------------------|
| Oracle 11g | {{< X >}}   | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}}           | {{< X >}}                    |
| Oracle 12c | {{< X >}}   | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}}           | {{< X >}}                    |
| Oracle 18c | {{< X >}}   | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}}           | {{< X >}}                    |
| Oracle 19c | {{< X >}}   | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}}           | {{< X >}}                    |
| Oracle 21c | {{< X >}}   | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}}           | {{< X >}}                    |
| Oracle 23ai | {{< X >}}  |           | {{< X >}} | {{< X >}} |                     | {{< X >}}                    |
| Oracle 26ai | {{< X >}}  | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}}           | {{< X >}}                    |

## Arquitecturas compatibles {#supported-architectures}
- Multi-tenant (CDB/PDB)
- Non-CDB

## Configuración {#setup}
Para obtener instrucciones de configuración, seleccione su tipo de alojamiento:
{{< card-grid card_width="160px" >}}
  {{< image-card href="/database_monitoring/setup_oracle/selfhosted" src="integrations_logos/oracle.png" alt="Autohospedado" title="Autohospedado" >}}
  {{< image-card href="/database_monitoring/setup_oracle/rds" src="integrations_logos/amazon_rds.png" alt="RDS" title="RDS" >}}
  {{< image-card href="/database_monitoring/setup_oracle/rac" src="integrations_logos/oracle.png" alt="RAC" title="RAC" >}}
  {{< image-card href="/database_monitoring/setup_oracle/exadata" src="integrations_logos/oracle.png" alt="Exadata" title="Exadata" >}}
  {{< image-card href="/database_monitoring/setup_oracle/autonomous_database" src="integrations_logos/oracle.png" alt="Autohospedado" title="Base de datos autónoma" >}}
{{< /card-grid >}}

[1]: https://app.datadoghq.com/integrations
[2]: https://app.datadoghq.com/integrations/oracle
[3]: https://app.datadoghq.com/account/settings/agent/latest
[5]: https://app.datadoghq.com/dash/integration/30990/dbm-oracle-database-overview
[10]: /es/database_monitoring/architecture/
[15]: /es/agent/versions/upgrade_between_agent_minor_versions/?tab=linux
[20]: /es/agent/versions/upgrade_to_agent_v7/?tab=linux
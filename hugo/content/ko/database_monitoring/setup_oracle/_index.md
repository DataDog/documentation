---
description: Oracle 데이터베이스의 Database Monitoring 설정
disable_sidebar: true
title: Oracle 설정
---
## 지원되는 Oracle 버전 {#supported-oracle-versions}

|            | 자체 호스팅 | RDS       | RAC       | Exadata   | Autonomous Database | Automatic Storage Management |
|------------|-------------|-----------|-----------|-----------|---------------------|------------------------------|
| Oracle 11g | {{< X >}}   | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}}           | {{< X >}}                    |
| Oracle 12c | {{< X >}}   | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}}           | {{< X >}}                    |
| Oracle 18c | {{< X >}}   | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}}           | {{< X >}}                    |
| Oracle 19c | {{< X >}}   | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}}           | {{< X >}}                    |
| Oracle 21c | {{< X >}}   | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}}           | {{< X >}}                    |
| Oracle 23ai | {{< X >}}  |           | {{< X >}} | {{< X >}} |                     | {{< X >}}                    |
| Oracle 26ai | {{< X >}}  | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}}           | {{< X >}}                    |

## 지원되는 아키텍처 {#supported-architectures}
- 멀티테넌트(CDB/PDB)
- Non-CDB

## 설정 {#setup}
설정 지침을 보려면 호스팅 유형을 선택하세요.
{{< card-grid card_width="160px" >}}
  {{< image-card href="/database_monitoring/setup_oracle/selfhosted" src="integrations_logos/oracle.png" alt="자체 호스팅" title="자체 호스팅" >}}
  {{< image-card href="/database_monitoring/setup_oracle/rds" src="integrations_logos/amazon_rds.png" alt="RDS" title="RDS" >}}
  {{< image-card href="/database_monitoring/setup_oracle/rac" src="integrations_logos/oracle.png" alt="RAC" title="RAC" >}}
  {{< image-card href="/database_monitoring/setup_oracle/exadata" src="integrations_logos/oracle.png" alt="Exadata" title="Exadata" >}}
  {{< image-card href="/database_monitoring/setup_oracle/autonomous_database" src="integrations_logos/oracle.png" alt="자체 호스팅" title="Autonomous Database" >}}
{{< /card-grid >}}

[1]: https://app.datadoghq.com/integrations
[2]: https://app.datadoghq.com/integrations/oracle
[3]: https://app.datadoghq.com/account/settings/agent/latest
[5]: https://app.datadoghq.com/dash/integration/30990/dbm-oracle-database-overview
[10]: /ko/database_monitoring/architecture/
[15]: /ko/agent/versions/upgrade_between_agent_minor_versions/?tab=linux
[20]: /ko/agent/versions/upgrade_to_agent_v7/?tab=linux
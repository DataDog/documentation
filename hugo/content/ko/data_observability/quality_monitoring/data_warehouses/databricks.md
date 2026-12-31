---
aliases:
- /ko/data_observability/datasets/?tab=databricks
description: Databricks를 Datadog Data Observability에 연결하여 데이터 품질을 모니터링하고, 사용량을 추적하며,
  문제를 감지하세요.
further_reading:
- link: /data_observability/
  tag: 설명서
  text: Data Observability 개요
- link: /monitors/types/data_observability/
  tag: 설명서
  text: Data Observability 모니터
title: Databricks
---
## 개요 {#overview}

Databricks 통합은 Datadog을 Databricks 워크스페이스에 연결하여 메타데이터와 테이블 수준 메트릭을 동기화합니다. 이를 사용하여 데이터 신선도를 모니터링하고, 이상을 감지하며, 데이터 스택 전반의 계보를 추적하세요.

**참고**: 아래 지침은 Quality Monitoring용입니다. Jobs Monitoring의 경우 [Databricks용 Data Observability: Jobs Monitoring 활성화][1]를 참조하세요.

## 전제 조건 {#prerequisites}

Databricks 워크스페이스가 IP별로 네트워크 액세스를 제한하는 경우, Datadog 웹훅 IP를 허용 목록에 추가하세요. IP 목록은 IP 범위 목록의 `webhooks` 섹션( {{< region-param key="ip_ranges_url" link="true" text="IP ranges list" >}}확인할 수 있습니다.

## Databricks에서 계정 설정 {#set-up-your-account-in-databricks}

### 1단계 - Databricks 통합 타일 연결 {#step-1-connect-the-databricks-integration-tile}

1. Datadog의 통합 타일을 사용하여 [Databricks 통합 설명서][2]의 설치 지침을 완료하세요. 서비스 주체의 애플리케이션 ID를 기록하고 나중에 참조할 수 있도록 안전한 곳에 기록해 두세요.

   Databricks에서 Quality Monitoring을 위한 서비스 주체를 설정합니다.

   - **Workspace entitlements**: **Workspace access** 및 **Databricks SQL access** 권한을 부여합니다. Quality Monitoring에는 Workspace Admin 권한이 필요하지 않습니다. Workspace Admin 권한을 부여하면 워크스페이스의 모든 카탈로그가 서비스 주체에 노출됩니다.
   - **OAuth secret scope**: 서비스 주체의 OAuth 비밀을 생성할 때 `all-apis` 범위를 선택합니다. SQL 문 실행을 포함한 Databricks API 액세스에는 `all-apis` 범위가 필요합니다. 이 범위는 그 자체로 워크스페이스 권한을 부여하지 않으므로, 서비스 주체의 액세스는 사용자가 부여한 권한으로 제한됩니다.
   - **SQL warehouse**: Pro 또는 Serverless SQL 웨어하우스에 `CAN USE` 권한을 부여합니다.

   Datadog 통합 타일에 다음을 입력합니다.

   - **Warehouse ID**: `CAN USE` 권한을 부여한 SQL 웨어하우스의 ID입니다.
   - **Workspace Name**: 워크스페이스에 대한 임의의 표시 이름입니다. 이 이름은 Databricks 워크스페이스 이름과 일치할 필요는 없습니다.

   **참고**: 각 Databricks 워크스페이스는 Data Observability를 위해 하나의 서비스 주체만 지원하므로, 동일한 워크스페이스 내의 서로 다른 모니터 유형에 별도의 서비스 주체를 할당할 수 없습니다.

2. 통합을 구성할 때 {{< ui >}}Data Observability{{< /ui >}} 토글을 킵니다.
3. {{< ui >}}Save Databricks Workspace{{< /ui >}}를 클릭합니다.

### 2단계 - 액세스 권한 부여 {#step-2-grant-access}

Databricks에서 {{< ui >}}SQL Editor{{< /ui >}}를 열어 다음 명령을 실행합니다. `<application_id>`가 나타나는 모든 위치에는 서비스 주체의 표시 이름이 아닌 애플리케이션(클라이언트) ID를 사용하세요.

먼저 시스템 표에 대한 읽기 전용 액세스 권한을 부여합니다. 이 명령을 실행하려면 메타스토어 관리자이거나 `CATALOG system`에 대한 `MANAGE` 권한이 있어야 합니다.

{{< tabs >}}
{{% tab "전체 시스템 카탈로그 액세스" %}}

```sql
GRANT USE CATALOG ON CATALOG system TO `<application_id>`;
GRANT USE SCHEMA ON CATALOG system TO `<application_id>`;
GRANT SELECT ON CATALOG system TO `<application_id>`;
```

{{% /tab %}}
{{% tab "특정 시스템 표" %}}

전체 `system` 카탈로그에 `SELECT` 권한을 부여하지 않으려면 Quality Monitoring이 읽는 스키마와 표에만 액세스 권한을 부여합니다.

```sql
GRANT USE CATALOG ON CATALOG system TO `<application_id>`;
GRANT USE SCHEMA ON SCHEMA system.information_schema TO `<application_id>`;
GRANT SELECT ON SCHEMA system.information_schema TO `<application_id>`;
GRANT USE SCHEMA ON SCHEMA system.access TO `<application_id>`;
GRANT SELECT ON TABLE system.access.column_lineage TO `<application_id>`;
GRANT USE SCHEMA ON SCHEMA system.query TO `<application_id>`;
GRANT SELECT ON TABLE system.query.history TO `<application_id>`;
```

Serverless 작업 모니터링 또는 Cloud Cost Management를 사용하려면 `system.billing.usage`에 대한 액세스 권한도 부여합니다.

```sql
GRANT USE SCHEMA ON SCHEMA system.billing TO `<application_id>`;
GRANT SELECT ON TABLE system.billing.usage TO `<application_id>`;
```

{{% /tab %}}
{{< /tabs >}}

Datadog은 다음 시스템 표를 읽습니다.

- `system.information_schema`: 카탈로그, 스키마, 표, 열 및 태그를 검색합니다.
- `system.access.column_lineage`: Unity Catalog 계보를 빌드합니다.
- `system.query.history` ([쿼리 기록 시스템 표][4]): 쿼리 가시성 및 쿼리 기반 계보를 제공합니다. 마스킹되지 않은 쿼리 텍스트를 읽으려면 서비스 주체에게 [3단계](#step-3---grant-access-to-query-text)에서 설명한 그룹 멤버십도 필요합니다.

그런 다음 모니터링하려는 데이터 범위에 대해 읽기 전용 액세스 권한을 부여합니다. Datadog은 서비스 주체가 Unity Catalog에서 액세스할 수 있는 카탈로그와 표만 동기화합니다. 이 명령을 실행하려면 카탈로그 소유자나 메타스토어 관리자이거나 각 대상 카탈로그에 대한 `MANAGE` 권한이 있어야 합니다.

{{< tabs >}}
{{% tab "전체 카탈로그 액세스" %}}

더 간단한 설정을 위해 전체 카탈로그 액세스 옵션을 사용하세요. 권한을 업데이트할 필요 없이 향후 생성될 테이블까지 자동으로 포함됩니다.


```sql
GRANT USE CATALOG ON CATALOG <catalog_name> TO `<application_id>`;
GRANT USE SCHEMA ON CATALOG <catalog_name> TO `<application_id>`;
GRANT SELECT ON CATALOG <catalog_name> TO `<application_id>`;
```

{{% /tab %}}
{{% tab "특정 테이블" %}}

최소 권한 액세스가 필요하거나 데이터의 하위 집합만 모니터링해야 하는 경우 특정 테이블 옵션을 사용하세요. 새 테이블을 추가할 때는 권한을 업데이트해야 합니다.

```sql
GRANT USE CATALOG ON CATALOG <catalog_name> TO `<application_id>`;
GRANT USE SCHEMA ON SCHEMA <catalog_name>.<schema_name> TO `<application_id>`;
GRANT SELECT ON TABLE <catalog_name>.<schema_name>.<table_name> TO `<application_id>`;
```

{{% /tab %}}
{{< /tabs >}}

이러한 권한은 다음과 같은 이유로 필요합니다.

- `GRANT USE CATALOG`: 카탈로그를 탐색하고 스키마를 검색하는 데 필요합니다.
- `GRANT USE SCHEMA` : 테이블을 열거하고 스키마 수준의 상태를 모니터링하는 데 필요합니다.
- `GRANT SELECT` Custom SQL 또는 분포 검사와 같은 데이터 품질 모니터링에 필요합니다.

### 3단계 - 쿼리 텍스트에 대한 액세스 권한 부여 {#step-3-grant-access-to-query-text}

Databricks는 계정 관리자도 아니고 `databricks_pii_access` 계정 수준 그룹의 구성원도 아닌 보안 주체의 SQL 쿼리 텍스트를 마스킹합니다. 마스킹된 주체의 경우, 쿼리 텍스트는 `system.query.history`, [Query History API][5], [List Queries API][6] 및 SQL 문 텍스트를 캡처하는 감사 로그 이벤트의 `statement_text` 열에서 `<Redacted>`로 반환됩니다.

쿼리 텍스트를 읽는 다음 기능을 사용하려면 서비스 주체를 `databricks_pii_access`에 추가합니다.

- **데이터 계보**: Databricks 쿼리 기록에서 쿼리 텍스트를 구문 분석하여 보완됩니다.
- **Databricks 서버리스 작업 모니터링**: 클러스터에서 Datadog Agent가 실행되지 않는 [서버리스 컴퓨팅][7]에서 실행되는 작업을 모니터링합니다.
- **SQL 웨어하우스 및 쿼리 모니터링**: SQL 웨어하우스에서 실행되는 쿼리에 대한 가시성 및 Datadog에서 생성된 최적화 권장 사항을 제공합니다.

메타데이터 동기화, Unity Catalog 계보(`system.access.column_lineage`) 및 신선도, 행 수, 열 통계와 같은 표 수준 메트릭은 쿼리 텍스트가 아닌 표 데이터와 메타데이터를 읽으므로 이 멤버십 없이도 작동합니다.

[2단계](#step-2---grant-access)의 `system` 권한 외에도 그룹 멤버십이 필요합니다. 그룹에는 속해 있지만 `system.query.history`에 대한 `SELECT` 권한이 없는 보안 주체는 여전히 쿼리 기록을 읽을 수 없습니다.

그룹을 생성하고 서비스 주체를 추가하려면 다음을 수행하세요.

1. `databricks_pii_access` 그룹은 Databricks 계정에 기본적으로 존재하지 않으며, 워크스페이스 관리자가 자동으로 해당 그룹의 구성원이 되지는 않습니다. 대소문자를 구분하는 정확한 이름 `databricks_pii_access`로 그룹을 만듭니다.
   - SCIM 또는 외부 ID 공급자로 그룹을 관리하지 않는 경우 {{< ui >}}Account Console{{< /ui >}} > {{< ui >}}User Management{{< /ui >}} > {{< ui >}}Groups{{< /ui >}} > {{< ui >}}Add Group{{< /ui >}}로 이동합니다.
   - SCIM 또는 외부 ID 공급자를 사용하여 그룹을 관리하는 경우 해당 위치에서 그룹을 만듭니다.
1. [1단계](#step-1---connect-the-databricks-integration-tile)의 서비스 주체를 그룹에 추가합니다.

자세한 내용은 [계정 수준 그룹 관리][8]에 대한 Databricks 설명서를 참조하세요.

## 데이터 액세스 제어{#control-data-access}

Quality Monitoring은 행 수준 데이터가 아닌 집계된 메트릭 값을 Datadog으로 보냅니다. Custom SQL 모니터는 예외이며 신중하게 구성해야 합니다. 자세한 내용은 [Datadog으로 전송된 데이터][9]를 참조하세요.

### 서비스 주체가 읽을 수 있는 범위 제한 {#limit-what-the-service-principal-can-read}

- **권한 범위 지정**: Datadog이 동기화하도록 하려는 카탈로그에만 액세스 권한을 부여하거나 [2단계](#step-2---grant-access)의 {{< ui >}}Specific tables{{< /ui >}} 옵션을 사용하세요. Datadog은 Unity Catalog에서 서비스 주체에게 표시되는 개체만 검색하고 동기화합니다.
- **Workspace Admin 권한 부여 방지**: 워크스페이스의 모든 카탈로그가 노출되므로 서비스 주체에 Workspace Admin 권한을 부여하지 마세요.
- **민감한 열 마스킹**: Datadog 서비스 주체에 대해 민감한 열에 Unity Catalog [열 마스크 또는 행 필터][10]를 적용하세요. 신선도 및 행 수 검사는 열 값을 읽지 않으므로 마스킹은 이에 영향을 주지 않습니다. 마스킹된 열의 열 수준 메트릭은 원본 값이 아닌 마스킹된 값을 반영합니다.
- **필요한 모니터만 구성**: Datadog은 구성한 모니터에 대해서만 열 수준 쿼리와 Custom SQL 쿼리를 실행합니다.

### Datadog이 실행한 쿼리 감사 {#audit-queries-run-by-datadog}

Databricks는 서비스 주체가 실행하는 모든 쿼리를 [쿼리 기록 시스템 표][4](`system.query.history`)에 기록합니다. 쿼리를 검토하려면 `executed_by` 값을 서비스 주체의 애플리케이션 ID로 설정하여 필터링하세요.

```sql
SELECT start_time, statement_text
FROM system.query.history
WHERE executed_by = '<application_id>'
ORDER BY start_time DESC
```

`statement_text`에서 쿼리 텍스트를 보려면 계정 관리자이거나 `databricks_pii_access` 그룹의 구성원이어야 합니다. 그렇지 않으면 해당 열에서 `<Redacted>` 값이 반환됩니다. 자세한 내용은 [3단계](#step-3---grant-access-to-query-text)를 참조하세요.

## 다음 단계 {#next-steps}

통합을 구성하면 Datadog이 백그라운드에서 메타데이터와 열 수준 계보를 동기화하기 시작합니다. 초기 동기화는 Databricks 배포 규모에 따라 몇 시간이 걸릴 수 있습니다.

초기 동기화가 완료되면 [Data Observability 모니터][3]를 생성하여 신선도, 행 수, 열 수준 메트릭, Custom SQL 메트릭에 대한 알림을 시작합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/data_observability/jobs_monitoring/databricks/
[2]: /ko/integrations/databricks/
[3]: /ko/monitors/types/data_observability/
[4]: https://docs.databricks.com/aws/en/admin/system-tables/query-history
[5]: https://docs.databricks.com/api/workspace/queryhistory/list
[6]: https://docs.databricks.com/api/workspace/queries/list
[7]: https://docs.databricks.com/aws/en/compute/serverless/
[8]: https://docs.databricks.com/aws/en/admin/users-groups/groups
[9]: /ko/data_observability/quality_monitoring/#data-sent-to-datadog
[10]: https://docs.databricks.com/aws/en/data-governance/unity-catalog/filters-and-masks
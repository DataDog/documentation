---
description: 자체 데이터 플랫폼의 표를 연결하여 Federated Logs로 검색하세요.
further_reading:
- link: /logs/explorer/federated_logs/
  tag: 설명서
  text: Federated Logs로 외부 소스 검색
- link: /observability_pipelines/destinations/databricks/
  tag: 설명서
  text: Observability Pipelines를 사용하여 Databricks로 로그 전송
- link: /integrations/clickhouse-open-source/
  tag: 설명서
  text: ClickHouse 오픈 소스 통합
title: 외부 소스
---
{{< callout url="https://www.datadoghq.com/product-preview/federated-search/" btn_hidden="false" header="Join the Preview!" >}}
Federated Logs는 미리 보기 상태입니다. 지금 바로 이 양식을 사용하여 요청을 제출하세요.
{{< /callout >}}

## Overview {#overview}

외부 소스는 Databricks나 ClickHouse와 같은 자체 데이터 플랫폼에 있는 로그가 포함된 표입니다. 연결 후에는 로그를 Datadog으로 수집하지 않고 [Federated Logs][1]를 사용하여 Log Explorer에서 검색할 수 있습니다.

## 전제 조건 {#prerequisites}

- Federated Logs 미리 보기에 대한 액세스 권한. 액세스를 요청하려면 [미리 보기 양식][2]을 작성하세요.
- 소스 연결, 편집 및 삭제를 허용하는 Logs Federated Query Write (`logs_federated_query_write`) 권한. 자세한 내용은 [역할 기반 Access Control][3]을 참조하세요.

## 소스 설정 {#set-up-your-source}

{{< tabs >}}
{{% tab "Databricks" %}}

### Databricks 전제 조건 {#databricks-prerequisites}

- Datadog에 구성된 [Databricks 통합][1] 계정. 통합에서 사용하는 서비스 주체의 애플리케이션(클라이언트) ID를 기록해 두세요.
- 로그가 포함되어 있고 Unity Catalog에 등록된 Databricks 표. [Observability Pipelines Databricks 대상][2]과 같은 도구를 사용하여 표에 로그를 로드할 수 있습니다.

### 서비스 주체에 대한 액세스 권한 부여 {#grant-access-to-the-service-principal}

Datadog은 Databricks 통합의 서비스 주체를 사용하여 Databricks SQL Statement Execution API로 쿼리를 실행합니다. `<application_id>`에는 서비스 주체의 표시 이름이 아닌 애플리케이션(클라이언트) ID를 사용하세요.

1. Databricks 작업 영역 설정에서 서비스 주체를 열고 {{< ui >}}Configurations{{< /ui >}} 탭으로 이동한 다음 {{< ui >}}Databricks SQL access{{< /ui >}}을 선택합니다. 새 서비스 주체는 `users` 그룹으로부터 이 권한을 상속받지 않습니다. 자세한 내용은 Databricks 설명서의 [권한 관리][3]를 참조하세요.
2. Databricks 통합에 구성된 SQL 웨어하우스에 대해 서비스 주체에 `CAN USE` 권한을 부여합니다. Datadog은 이 웨어하우스에서 쿼리를 실행합니다. `CAN MANAGE`은 필요하지 않습니다.
3. 표에 대한 읽기 액세스 권한을 부여합니다. Databricks에서 {{< ui >}}SQL Editor{{< /ui >}}를 열어 다음 명령을 실행합니다.

   ```sql
   GRANT USE CATALOG ON CATALOG <catalog_name> TO `<application_id>`;
   GRANT USE SCHEMA ON SCHEMA <catalog_name>.<schema_name> TO `<application_id>`;
   GRANT SELECT ON TABLE <catalog_name>.<schema_name>.<table_name> TO `<application_id>`;
   ```

{{< ui >}}External Sources{{< /ui >}} 페이지에는 서비스 주체가 액세스할 수 있는 카탈로그, 스키마 및 표만 나열됩니다. 쿼리는 SQL 웨어하우스의 컴퓨팅 자원을 사용합니다.

### 지원되는 열 유형 {#supported-column-types}

| Datadog 필드 | 지원되는 열 유형 |
|---|---|
| 타임스탬프 | `timestamp` 또는 ISO 8601 형식의 `string` |
| 고유 식별자(`_id`) | `string` |
| 상태 | `string` |
| 메시지, 호스트, 서비스, 소스 | `string` |
| 태그 | `array<string>`, 각 요소는 `key:value` 형식 |

에포크 값과 같은 숫자 타임스탬프는 지원되지 않습니다.

### 소스 필드 {#source-fields}

[소스를 연결](#connect-a-source)할 때 {{< ui >}}Databricks{{< /ui >}}을 소스 유형으로 선택하고 통합 계정을 선택합니다. 그런 다음 로그가 포함된 카탈로그, 스키마 및 표를 선택합니다.

[1]: /ko/integrations/databricks/
[2]: /ko/observability_pipelines/destinations/databricks/
[3]: https://docs.databricks.com/aws/en/security/auth/entitlements
{{% /tab %}}
{{% tab "ClickHouse" %}}

### ClickHouse 필수 구성 요소 {#clickhouse-prerequisites}

- {{< ui >}}Allow Federated Logs to query this cluster{{< /ui >}}이 활성화되고 Datadog에 구성된 [ClickHouse 오픈 소스 통합][1] 계정. 이 통합은 자체 관리형 ClickHouse 클러스터 및 ClickHouse Cloud 서비스와 함께 작동합니다.
- 로그가 포함된 ClickHouse 표.

### Datadog이 클러스터에 도달하도록 허용 {#allow-datadog-to-reach-your-cluster}

Datadog은 통합 계정에 구성된 URL에서 ClickHouse 클러스터의 HTTPS 인터페이스에 연결합니다.

- URL은 HTTPS를 사용해야 하며, 호스트는 공인 IP 주소로 확인되어야 합니다. Datadog은 사설 또는 내부 주소에 연결하지 않습니다.
- 클러스터가 방화벽이나 ClickHouse Cloud IP 액세스 목록 등을 통해 알려진 IP 주소에서만 연결을 허용하는 경우, Datadog 사이트의 [Datadog IP 범위][2] 내 `webhooks`에 나열된 IP 범위를 허용하세요. Datadog은 이 범위에서 Federated Logs 쿼리를 보냅니다.

### ClickHouse 사용자 생성 {#create-a-clickhouse-user}

Datadog은 통합 계정에 구성된 사용자로 쿼리를 실행합니다. Datadog은 이 사용자가 액세스할 수 있는 모든 행을 읽을 수 있으므로, 검색하려는 표에 대해서만 읽기 액세스 권한을 부여하세요.

또한 사용자는 Datadog이 모든 쿼리와 함께 보내는 다음 두 가지 설정을 허용해야 합니다.

- `max_execution_time`(Datadog이 65초로 설정함). 사용자에게 이 설정의 최댓값이 있는 경우, 최소 65여야 합니다.
- `cancel_http_readonly_queries_on_client_close`(Datadog이 대기를 중단할 때 ClickHouse에서 쿼리를 중지함).

예를 들어, 다음 명령은 두 설정을 모두 허용하는 읽기 전용 사용자를 생성하고 하나의 표에 대한 읽기 액세스 권한을 부여합니다.

```sql
CREATE USER datadog_federated_logs IDENTIFIED WITH sha256_password BY '<password>'
  SETTINGS readonly = 1,
    max_execution_time = 60 MAX 120 CHANGEABLE_IN_READONLY,
    cancel_http_readonly_queries_on_client_close CHANGEABLE_IN_READONLY;
GRANT SELECT ON <database_name>.<table_name> TO datadog_federated_logs;
```

`readonly = 1`을 사용하면 설정이 `CHANGEABLE_IN_READONLY`로 표시되지 않는 한 사용자는 설정을 변경할 수 없습니다. ClickHouse가 이 사용자에 대해 두 설정 중 하나라도 거부하면 쿼리는 ClickHouse 오류 코드 164(`READONLY`) 또는 452(`SETTING_CONSTRAINT_VIOLATION`)와 함께 실패합니다.

{{< ui >}}External Sources{{< /ui >}} 페이지에는 사용자가 액세스할 수 있는 데이터베이스와 표만 나열됩니다. 쿼리는 ClickHouse 클러스터의 리소스를 소비합니다.

### 지원되는 열 유형 {#supported-column-types-1}

| Datadog 필드 | 지원되는 열 유형 |
|---|---|
| 타임스탬프 | `DateTime`, `DateTime64` |
| 고유 식별자(`_id`) | `String`, `FixedString(N)`, `Enum8`, `Enum16` |
| 상태 | `String`, `FixedString(N)`, `Enum8`, `Enum16` |
| 메시지, 호스트, 서비스, 소스 | `String`, `FixedString(N)`, `Enum8`, `Enum16` |
| 태그 | `Array(String)`, 각 요소는 `key:value` 형식 |

`Nullable(...)` 및 `LowCardinality(...)` 버전의 이러한 유형도 지원됩니다. 문자열이나 숫자로 저장된 타임스탬프와 `Map`, `JSON` 및 `Tuple` 열은 지원되지 않습니다.

### 소스 필드 {#source-fields-1}

[소스를 연결](#connect-a-source)할 때 소스 유형으로 {{< ui >}}ClickHouse{{< /ui >}}을 선택하고 통합 계정을 선택하세요. 그런 다음 로그가 포함된 데이터베이스와 표를 선택하세요.

[1]: /ko/integrations/clickhouse-open-source/
[2]: /ko/api/latest/ip-ranges/
{{% /tab %}}
{{< /tabs >}}

## 스키마 매핑 {#schema-mapping}

소스를 연결할 때 각 Datadog 필드를 표의 열에 매핑합니다. Datadog은 표의 각 행을 하나의 로그로 읽습니다.

| Datadog 필드 | 필수 |
|---|---|
| 타임스탬프 | 예 |
| 고유 식별자(`_id`) | 예 |
| 상태 | 예 |
| 메시지, 호스트, 서비스, 소스 | 아니요 |
| 태그 | 아니요 |

호환되는 유형의 열만 각 필드에 나열됩니다. 지원되는 열 유형은 [소스 설정](#set-up-your-source) 섹션에서 해당 소스 탭을 참조하세요.

## 소스 연결 {#connect-a-source}

1. [{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > {{< ui >}}External Sources{{< /ui >}}][4]로 이동하여 {{< ui >}}Connect Source{{< /ui >}}를 클릭합니다.
2. {{< ui >}}Source{{< /ui >}} 탭에서 소스 유형과 로그가 포함된 표를 선택합니다. 필드는 소스에 따라 다릅니다. {{< ui >}}Next{{< /ui >}}를 클릭합니다.
3. {{< ui >}}Schema Mapping{{< /ui >}} 탭에서 각 Datadog 필드를 읽어올 열을 선택합니다. [스키마 매핑](#schema-mapping) 섹션을 참조하세요.
4.  {{< ui >}}Save{{< /ui >}}를 클릭합니다.

각각 고유한 스키마 매핑을 가진 여러 표를 연결할 수 있습니다. 소스를 저장한 후에는 스키마 매핑만 편집할 수 있습니다. 통합 계정이나 표를 변경하려면 소스를 삭제하고 다시 연결합니다.

외부 소스를 검색하려면 [Federated Logs][1]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/logs/explorer/federated_logs/
[2]: https://www.datadoghq.com/product-preview/federated-search/
[3]: /ko/account_management/rbac/
[4]: https://app.datadoghq.com/logs/external-sources
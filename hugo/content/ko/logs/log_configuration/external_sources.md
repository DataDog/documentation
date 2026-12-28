---
description: 자체 데이터 플랫폼의 표를 연결하여 Federated Logs로 검색하세요.
further_reading:
- link: /logs/explorer/federated_logs/
  tag: 설명서
  text: Federated Logs로 외부 소스 검색
- link: /observability_pipelines/destinations/databricks/
  tag: 설명서
  text: Observability Pipelines를 사용하여 Databricks로 로그 전송
title: 외부 소스
---
{{< callout url="https://www.datadoghq.com/product-preview/federated-search/" btn_hidden="false" header="미리 보기에 참여하세요!" >}}
Federated Logs는 미리 보기 상태입니다. 지금 바로 이 양식을 사용하여 요청을 제출하세요.
{{< /callout >}}

## Overview {#overview}

외부 소스는 Databricks와 같은 자체 데이터 플랫폼에 있는, 로그가 포함된 표입니다. 연결 후에는 로그를 Datadog으로 수집하지 않고도 [Federated Logs][1]를 사용하여 Log Explorer에서 검색할 수 있습니다.

## 전제 조건 {#prerequisites}

- Federated Logs 미리 보기에 대한 액세스 권한. 액세스를 요청하려면 [미리 보기 양식][2]을 작성하세요.
- 소스를 연결, 편집 및 삭제할 수 있는 Logs Federated Query Write (`logs_federated_query_write`) 권한. 자세한 내용은 [역할 기반 Access Control][3]을 참조하세요.

## 소스 설정 {#set-up-your-source}

{{< tabs >}}
{{% tab "Databricks" %}}

### Databricks 전제 조건 {#databricks-prerequisites}

- Datadog에 구성된 [Databricks 통합][1] 계정. 통합에서 사용하는 서비스 주체의 애플리케이션(클라이언트) ID를 기록해 두세요.
- 로그가 포함된, Unity Catalog에 등록된 Databricks 표. [Observability Pipelines Databricks 대상][2]과 같은 도구를 사용하여 표에 로그를 로드할 수 있습니다.

### 서비스 주체에 대한 액세스 권한 부여 {#grant-access-to-the-service-principal}

Datadog은 Databricks 통합의 서비스 주체를 사용하여 Databricks SQL 문 실행 API로 쿼리를 실행합니다. `<application_id>`에는 서비스 주체의 표시 이름이 아닌 애플리케이션(클라이언트) ID를 사용하세요.

1. Databricks 작업 영역 설정에서 서비스 주체를 열고 {{< ui >}}Configurations{{< /ui >}} 탭으로 이동한 다음 {{< ui >}}Databricks SQL access{{< /ui >}} 항목을 선택하세요. 새 서비스 주체는 `users` 그룹으로부터 이 권한을 상속받지 않습니다. 자세한 내용은 Databricks 설명서의 [권한 관리][3]를 참조하세요.
2. Databricks 통합에 구성된 SQL 웨어하우스에서 서비스 주체에 `CAN USE` 권한을 부여하세요. Datadog은 이 웨어하우스에서 쿼리를 실행합니다. `CAN MANAGE`는 필요하지 않습니다.
3. 표에 대한 읽기 액세스 권한을 부여하세요. Databricks에서 {{< ui >}}SQL Editor{{< /ui >}}를 열어 다음 명령을 실행합니다.

   ```sql
   GRANT USE CATALOG ON CATALOG <catalog_name> TO `<application_id>`;
   GRANT USE SCHEMA ON SCHEMA <catalog_name>.<schema_name> TO `<application_id>`;
   GRANT SELECT ON TABLE <catalog_name>.<schema_name>.<table_name> TO `<application_id>`;
   ```

{{< ui >}}External Sources{{< /ui >}} 페이지에는 서비스 주체가 액세스할 수 있는 카탈로그, 스키마 및 표만 나열됩니다. 쿼리는 SQL 웨어하우스의 컴퓨팅 리소스를 사용합니다.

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

[소스를 연결](#connect-a-source)할 때 소스 유형으로 {{< ui >}}Databricks{{< /ui >}}을 선택하고 통합 계정을 선택하세요. 그런 다음 로그가 포함된 카탈로그, 스키마 및 표를 선택하세요.

[1]: /ko/integrations/databricks/
[2]: /ko/observability_pipelines/destinations/databricks/
[3]: https://docs.databricks.com/aws/en/security/auth/entitlements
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

각 필드에는 호환되는 유형의 열만 표시됩니다. 지원되는 열 유형은 [소스 설정](#set-up-your-source) 섹션에서 해당 소스 탭을 참조하세요.

## 소스 연결 {#connect-a-source}

1. [{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > {{< ui >}}External Sources{{< /ui >}}][4]로 이동하여 {{< ui >}}Connect Source{{< /ui >}}을 클릭합니다.
2. {{< ui >}}Source{{< /ui >}} 탭에서 소스 유형과 로그가 포함된 표를 선택합니다. 필드는 소스에 따라 다릅니다. {{< ui >}}Next{{< /ui >}}를 클릭합니다.
3. {{< ui >}}Schema Mapping{{< /ui >}} 탭에서 각 Datadog 필드를 읽어올 열을 선택합니다. [스키마 매핑](#schema-mapping) 섹션을 참조하세요.
4.  {{< ui >}}Save{{< /ui >}}를 클릭합니다.

각각 고유한 스키마 매핑을 가진 여러 표를 연결할 수 있습니다. 소스를 저장한 후에는 스키마 매핑만 편집할 수 있습니다. 통합 계정이나 표를 변경하려면 소스를 삭제하고 다시 연결하세요.

외부 소스를 검색하려면 [Federated Logs][1]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/logs/explorer/federated_logs/
[2]: https://www.datadoghq.com/product-preview/federated-search/
[3]: /ko/account_management/rbac/
[4]: https://app.datadoghq.com/logs/external-sources
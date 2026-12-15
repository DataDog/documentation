---
description: ClickHouse Cloud을 Datadog Data Observability에 연결하여 표를 카탈로그화하고, 행 수와 최신
  상태를 추적하며, 데이터 품질 모니터를 실행하세요.
further_reading:
- link: /data_observability/
  tag: 설명서
  text: Data Observability 개요
- link: /monitors/types/data_observability/
  tag: 설명서
  text: Data Observability 모니터
title: ClickHouse 클라우드
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
ClickHouse Cloud용 Data Observability는 현재 미리 보기 상태입니다. 조직에서 이 기능을 활성화하려면 Datadog 담당자에게 문의하세요.
{{< /callout >}}

## Overview {#overview}

ClickHouse Cloud for Data Observability 통합은 [ClickHouse Cloud][1] 서비스를 Datadog Data Observability에 연결합니다. 읽기 전용 사용자를 위한 서비스 엔드포인트와 자격 증명을 제공해야 합니다. Datadog은 서비스의 시스템 표에서 메타데이터를 읽습니다. 이 메타데이터를 사용하여 데이터베이스, 표 및 열의 카탈로그를 구축하고 각 표의 행 수, 크기 및 최신 상태를 추적합니다. 그런 다음 ClickHouse 표에 데이터 품질 모니터를 생성할 수 있습니다.

이 페이지는 ClickHouse Cloud 서비스만 다룹니다.

**참고**: 이 통합은 ClickHouse에서 구축했으며 ClickHouse Cloud 서비스 메트릭을 Datadog으로 전송하는 [ClickHouse Cloud][2] 통합과 다릅니다. ClickHouse Cloud for Data Observability 통합은 카탈로그, 데이터 품질 메트릭 및 데이터 품질 모니터를 지원합니다. 두 통합을 동시에 사용할 수 있습니다.

## 전제 조건 {#prerequisites}

시작하기 전에 다음 사항을 확인하세요.

- HTTPS 엔드포인트가 있는 ClickHouse Cloud 서비스. 예시: `https://<service>.<region>.<cloud_provider>.clickhouse.cloud:8443`
- 역할 및 사용자를 생성하기 위한 ClickHouse Cloud 서비스에 대한 관리자 액세스 권한.
- Datadog 담당자가 조직에 활성화한 미리 보기 접근 권한

## Datadog IP 주소 허용 {#allow-datadog-ip-addresses}

ClickHouse Cloud의 서비스 IP 액세스 목록에 Datadog의 IP 주소를 추가하세요. [IP 범위][3] 페이지의 `webhooks` 섹션에 있는 주소를 사용하세요. 이 주소가 없으면 Datadog이 서비스에 연결할 수 없습니다.

<div class="alert alert-warning">IP 범위는 Datadog 사이트마다 다릅니다. 다음 페이지에서 {{< region-param key="ip_ranges_url" link="true" text="IP Ranges" >}} 오른쪽 상단의 사이트 선택기를 사용하여 올바른 사이트별 엔드포인트 URL에서 IP를 가져오고 있는지 확인하세요.</div>

## ClickHouse Cloud에서 Datadog 사용자 생성 {#create-a-datadog-user-in-clickhouse-cloud}

관리자로서 다음 SQL을 실행합니다. 이 SQL은 스키마 및 최신성 메타데이터를 보유한 시스템 표에 대한 읽기 액세스 권한을 가진 역할을 생성하고, 모니터링하려는 데이터에 대한 액세스 권한을 해당 역할에 부여하며, 해당 역할을 가진 사용자를 생성합니다.

```sql
CREATE ROLE OR REPLACE DD_MONITOR;

GRANT SELECT ON system.databases TO DD_MONITOR;
GRANT SELECT ON system.tables TO DD_MONITOR;
GRANT SELECT ON system.columns TO DD_MONITOR;
GRANT SELECT ON system.parts TO DD_MONITOR;
GRANT SELECT ON information_schema.key_column_usage TO DD_MONITOR;


-- Option A: grant access to every table in a database
GRANT SELECT ON <database_name>.* TO DD_MONITOR;

-- Option B: limit access to a single table
GRANT SELECT ON <database_name>.<table_name> TO DD_MONITOR;

CREATE USER OR REPLACE datadog
IDENTIFIED BY '<password>';

GRANT DD_MONITOR TO datadog;

SET DEFAULT ROLE DD_MONITOR TO datadog;
```

모니터링하려는 데이터와 일치하는 권한 부여를 선택합니다.

- `GRANT SELECT ON <database_name>.*`은 데이터베이스의 모든 표에 대한 액세스 권한을 부여합니다.
- `GRANT SELECT ON <database_name>.<table_name>` 단일 표에 대한 액세스를 제한합니다.

`<database_name>`, `<table_name>`, `<password>`을 각각 원하는 값으로 바꿉니다. 강력한 비밀번호를 선택하고 안전하게 보관합니다. 다음 단계에서 Datadog에 입력하게 됩니다.

Datadog은 ClickHouse 시스템 표에서 메타데이터만 읽습니다. Datadog은 사용자가 생성한 데이터 품질 모니터를 실행할 때만 표의 데이터를 쿼리합니다.

## 서비스를 Datadog에 연결 {#connect-your-service-to-datadog}

1. Datadog에서 [ClickHouse Cloud for Data Observability 통합 타일][4]을 엽니다.
2. 다음 내용을 입력합니다.

    | 파라미터 | 설명 |
    |---|---|
    | 계정 이름 | 나중에 이 ClickHouse Cloud 서비스를 식별하는 데 도움이 되는 이름입니다. |
    | ClickHouse Cloud HTTPS URL | ClickHouse Cloud 서비스의 HTTPS URL입니다(예: `https://<service>.<region>.<cloud_provider>.clickhouse.cloud:8443`). |
    | 사용자 이름 | Datadog이 인증에 사용할 ClickHouse 사용자입니다(예: `datadog`). |
    | 비밀번호 | 해당 ClickHouse 사용자의 비밀번호입니다. |
    | 태그 | (선택 사항) 이 서비스에서 수집된 데이터 세트에 적용되는 사용자 지정 태그입니다. |

3. {{< ui >}}Save{{< /ui >}}를 클릭합니다.
4. {{< ui >}}Test connection{{< /ui >}}를 클릭합니다. 테스트가 실패하면 [문제 해결](#troubleshooting) 섹션을 참조하십시오.
5. 타일에 계정이 연결된 것으로 표시되는지 확인하십시오.

## Datadog 수집 항목 {#what-datadog-collects}

### Catalog {#catalog}

Datadog은 열 유형을 포함하여 데이터베이스, 표 및 열을 카탈로그화합니다. ClickHouse에는 스키마 수준이 없으므로 표가 데이터베이스 바로 아래에 나타납니다.

### 표 메트릭 {#table-metrics}

Datadog은 매시간 ClickHouse 시스템 표에서 각 표에 대한 다음 메트릭을 읽습니다.

- **행 수**: 표의 행 수입니다.
- **크기**: 바이트 단위의 표 크기입니다.
- **최신성**: 표의 데이터 파트가 마지막으로 변경된 시간입니다. 백그라운드 병합 및 변형도 이 값을 업데이트하므로 새 행이 삽입되지 않을 때도 변경될 수 있습니다.

일부 표는 더 적은 메트릭을 보고합니다.

- **뷰**는 사용 가능한 경우 최신성만 보고합니다.
- **저장된 행 수가 없는 엔진**(예: `Distributed`, `Log` 엔진 제품군, `TO`으로 정의된 구체화된 뷰)은 메타데이터에서 행 수를 가져오지 않습니다. 이러한 표의 행 수를 추적하려면 쿼리로 행을 계산하는 모니터를 만드세요.
- **외부 및 스트리밍 엔진**(예: `Kafka`, `S3Queue`, `S3`, `URL`, `MySQL`, `PostgreSQL`, `Remote`)은 카탈로그에 나타나지만 사용자 지정 SQL 모니터만 실행할 수 있습니다.

서비스가 유휴 상태인 경우 메타데이터 읽기가 서비스를 깨우며, 이 과정에서 시간이 다소 소요될 수 있고 ClickHouse Cloud 서비스의 컴퓨팅 자원을 사용합니다.

## 데이터 품질 모니터 생성 {#create-data-quality-monitors}

ClickHouse 표는 사용자 지정 SQL 모니터를 포함한 [Data Observability 모니터][5]를 지원합니다.

- **사용자 지정 SQL**: ClickHouse SQL 방언으로 쿼리를 작성하세요. 쿼리는 숫자 결과에 `dd_value`이라는 별칭을 지정해야 합니다. 쿼리가 반환하는 다른 열은 그룹이 됩니다.
- **일정**: 모니터는 매시간 실행됩니다.
- **비용**: 모니터 쿼리는 ClickHouse Cloud 서비스에서 실행되며 해당 컴퓨팅 자원을 사용합니다. 유휴 서비스에 대한 쿼리는 서비스를 깨웁니다.
- **비용 관리**: 생성할 모니터를 선택하여 비용을 관리합니다. 모니터를 삭제하면 해당 쿼리가 중지됩니다.

## 문제 해결 {#troubleshooting}

{{< ui >}}Test connection{{< /ui >}}이 실패하면 오류를 바탕으로 해결 방법을 찾으세요.

| 오류 | 원인 및 해결 방법 |
|---|---|
| 잘못된 호스트 | URL이 서비스의 HTTPS 엔드포인트가 아닙니다. `https://<service>.<region>.<cloud_provider>.clickhouse.cloud:8443`를 사용하세요. |
| 잘못된 자격 증명 | 사용자 이름이나 비밀번호가 잘못되었습니다. 자격 증명을 확인하고 다시 시도하세요. |
| 잘못된 권한 또는 권한 부족 | 사용자에게 `DD_MONITOR` 권한이 없습니다. [ClickHouse Cloud에서 Datadog 사용자 생성](#create-a-datadog-user-in-clickhouse-cloud)의 SQL을 다시 실행하세요. |
| 결과 없음 | 사용자에게 표시되는 표가 없습니다. 모니터링하려는 데이터베이스나 표에 `SELECT` 권한을 부여하세요. |
| 연결 실패 | Datadog이 서비스에 연결할 수 없습니다. [Datadog IP 주소 허용](#allow-datadog-ip-addresses)에 설명된 대로 `webhooks` IP 범위를 서비스의 IP 액세스 목록에 추가하고 URL을 확인하세요. |
| 연결 시간 초과 | 서비스가 유휴 상태였다가 깨어나는 중입니다. 1분 후에 다시 시도하세요. |
| 서버 오류 | ClickHouse에서 오류를 반환했습니다. 다시 시도해 보시고, 문제가 지속되면 [Datadog 지원팀][6]에 문의하세요. |

연결에 성공하면 첫 번째 시간별 메타데이터 읽기 후 [Data Observability 카탈로그][7]에 ClickHouse 표가 나타납니다.

조직에서 통합 타일을 사용할 수 없는 경우, Datadog 담당자가 해당 조직에 Preview 액세스를 활성화했는지 확인하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://clickhouse.com/cloud
[2]: /ko/integrations/clickhouse-cloud/
[3]: /ko/api/latest/ip-ranges/
[4]: https://app.datadoghq.com/integrations/clickhouse-cloud-data-observability
[5]: /ko/monitors/types/data_observability/
[6]: /ko/help/
[7]: https://app.datadoghq.com/data-obs/catalog?platform=clickhouse
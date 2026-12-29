---
description: 데이터베이스에 연결하거나 시스템 카탈로그를 직접 쿼리하지 않고도 누가 PostgreSQL 데이터에 액세스할 수 있는지, 그리고
  어떻게 액세스 권한을 얻었는지 확인하세요.
further_reading:
- link: /database_monitoring/
  tag: 설명서
  text: Database Monitoring
- link: /database_monitoring/schema_explorer/
  tag: 설명서
  text: 스키마 탐색기
- link: /account_management/rbac/permissions/
  tag: 설명서
  text: 역할 기반 액세스 제어
title: Database Monitoring 역할 관측성
---
{{< callout url="https://app.datadoghq.com/forms/share/e5e882f61f3c52f41b235035f4a9af213cc0605812945c987859a9490d10c1b6" btn_hidden="false" header="미리 보기" >}}
Database Monitoring 역할 관측성은 미리 보기 상태입니다. API는 정식 출시 전에 변경될 수 있습니다.
{{< /callout >}}

## Overview {#overview}

역할 관측성은 데이터베이스에 연결하거나 시스템 카탈로그를 직접 쿼리하지 않고도 누가 PostgreSQL 데이터에 액세스할 수 있는지, 그리고 어떻게 액세스 권한을 얻었는지 보여줍니다. `conf.d/postgres.d/conf.yaml`에서 `collect_roles.enabled` 옵션을 사용해 역할 관측성을 활성화하면(기본적으로 비활성화됨), Datadog은 10분마다 모니터링 중인 각 인스턴스에서 역할 및 권한 정보를 수집하고 이를 바탕으로 실효 접근 권한을 보여줍니다. 역할 관측성은 각 권한 부여의 배경이 되는 관계, 상속 및 멤버십을 보여줍니다.

이 페이지에서는 다음 작업을 수행하는 방법을 설명합니다.

- 모니터링 중인 PostgreSQL 데이터베이스에 대해 역할 및 권한 데이터가 수집되고 있는지 확인하세요.
- Datadog API 또는 MCP 서버를 통해 역할, 권한 및 멤버십 관계를 쿼리하세요.
- 특정 데이터베이스, 스키마 또는 표에 액세스할 수 있는 사용자를 조사하세요.

## 요구 사항 {#requirements}

- [Database Monitoring][3]에서 모니터링하는 PostgreSQL 데이터베이스.
- Datadog Agent 버전 7.86 이상.
- Agent에서 역할 수집이 활성화되었습니다. `conf.d/postgres.d/conf.yaml`에서 `collect_roles.enabled: true` 설정 후 Agent를 다시 시작하세요. `collect_roles.enabled`의 기본값은 `false`입니다. 특정 인스턴스에서 데이터가 유입되는지 확인하려면 `GET /access/status` 호출을 실행하세요. 자세한 내용은 [API 사용](#using-the-api)을 참조하세요.

## 역할 및 액세스 데이터 쿼리 {#query-role-and-access-data}

역할 관측성 데이터는 Datadog API 및 [Datadog MCP 서버][2]를 통해 사용할 수 있습니다.

역할 관측성은 Database Monitoring이 인스턴스에 대해 수집한 최신 역할 및 권한 스냅샷을 기반으로 모든 답변을 계산합니다. 역할 관측성은 수집된 메타데이터만 읽으며, 데이터베이스에 연결하거나 해당 역할로 쿼리를 실행하거나 부여된 권한을 변경하지 않습니다.

### MCP 서버 사용{#using-the-mcp-server}

[Datadog MCP 서버][2]를 사용하여 누가 데이터에 액세스할 수 있는지, 그리고 그 이유를 코딩 에이전트에게 질문하세요. 에이전트에 추가하려면 [Datadog MCP 서버 설정][4]을 참조하세요. 이 도구들은 `dbm` 툴셋에 포함됩니다.

<table style="width: 100%;">
  <thead>
    <tr>
      <th style="width: 50%;">도구</th>
      <th style="width: 50%;">설명</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>list_datadog_database_role_access_instances</code></td>
      <td>역할 및 권한 데이터를 전송 중인 인스턴스를 각 인스턴스의 수집 상태 및 포함된 데이터베이스와 함께 나열합니다. 에이전트는 인스턴스 이름을 제공하지 않을 때 이를 사용하여 인스턴스 이름을 찾습니다.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_role_access_status</code></td>
      <td>인스턴스 및 데이터베이스에 대해 역할 및 권한 데이터가 수집되어 준비되었는지 확인합니다.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>list_datadog_database_roles</code></td>
      <td>인스턴스의 역할을 나열하며, 다음과 같은 속성을 포함합니다. <code>LOGIN</code> 및 <code>SUPERUSER</code>. 에이전트는 이를 사용하여 역할 이름을 다른 도구에서 사용하는 역할 OID로 변환합니다.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_role</code></td>
      <td>한 역할의 속성, 직접 멤버십 및 역할 설정을 가져옵니다.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_object_access</code></td>
      <td>'누가 이 객체에 액세스할 수 있나요?'에 답변합니다. 표, 뷰, 시퀀스, 함수, 스키마 또는 데이터베이스에 대해, 선택적으로 특정 열까지 지정할 수 있습니다.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_role_access</code></td>
      <td>'이 역할은 무엇에 액세스할 수 있나요?'에 답변합니다. 하나의 논리적 데이터베이스 전체에서 스키마, 객체 유형, 이름 및 권한 필터를 선택적으로 적용할 수 있습니다.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>explain_datadog_database_access</code></td>
      <td>'이 역할은 왜 이 객체에 액세스할 수 있나요?'에 답변합니다. 액세스에 기여하는 권한 부여와 각 권한 뒤에 있는 멤버십 경로를 반환합니다. 감사를 위해 전체 증명 그래프를 대신 반환할 수 있습니다.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>list_datadog_database_default_privileges</code></td>
      <td>향후 생성되는 객체에 부여할 권한을 결정하는 기본 권한 규칙(<code>ALTER DEFAULT PRIVILEGES</code>)을 나열합니다.</td>
    </tr>
  </tbody>
</table>

자연어로 질문할 수 있습니다. 예를 들면 다음과 같습니다.

- '`reporting_svc` 역할에 `analytics.daily_revenue`의 `permission denied` 권한이 부여되는 이유는 무엇입니까?'
- '`orders-db-primary`에서 `analytics.daily_revenue` 읽기가 가능한 사람은 누구이며, 어떤 역할을 통해 가능한가요?'
- '`bi_readers` 그룹이 실제로 읽기 전용입니까?'
- '`analytics` 스키마에 새로 생성된 표에 어떤 역할이 액세스 권한을 갖게 됩니까?'

{{< img src="database_monitoring/database_monitoring_role_observability/role_observability_mcp_example.png" alt="AI 에이전트가 'bigfoot 역할이 이 인스턴스에서 무엇에 액세스할 수 있습니까? 그리고 어떻게 액세스할 수 있습니까?' Datadog MCP 서버를 사용하여 답변합니다. 이 기능은 역할의 속성과 멤버십을 요약하고, 각 객체, 권한, 그리고 역할 체인을 통해 상속된 order_payment에 대한 쓰기 액세스를 포함하여 액세스가 부여되는 방식을 보여주는 표에 권한을 나열합니다." >}}

### API 사용 {#using-the-api}

Role Observability API를 사용하여 정기적인 액세스 검토를 위한 예약 내보내기와 같이 스크립트 및 자동화를 통해 액세스 관련 질문에 답하세요. 모든 엔드포인트는 `/api/unstable/databases/postgres/` 하위의 `GET` 요청이며, `/access/instances`를 제외한 모든 요청에는 `filter[database_instance]`이 필요합니다. 이는 Database Monitoring에 표시되는 인스턴스 이름입니다(`database_instance` 태그와 동일한 값). 사용 가능한 값을 조회하려면 `GET /access/instances`을 호출하세요.

예를 들어, 표에 액세스할 수 있는 모든 역할을 나열하려면 다음과 같이 하세요.

```shell
curl -G "{{< region-param key="dd_api" >}}/api/unstable/databases/postgres/objects/access" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  --data-urlencode "filter[database_instance]=orders-db-primary" \
  --data-urlencode "filter[database]=shop" \
  --data-urlencode "filter[schema]=billing" \
  --data-urlencode "filter[object]=invoices" \
  --data-urlencode "filter[object_type]=table"
```

애플리케이션 키는 [**Database Monitoring Read**][1] 권한이 있는 사용자 또는 서비스 계정에 속해야 합니다.

| 엔드포인트 | 답변 | 추가 요구 사항 |
| -------- | ------- | ------------- |
| `GET /access/instances` | 어떤 인스턴스가 역할 데이터를 전송하고 있습니까? | 없음. 선택적으로 `filter[search]`을 사용하여 이름으로 결과를 좁힐 수 있습니다. |
| `GET /access/status` | 역할 데이터가 수집되어 준비되었습니까? | |
| `GET /roles` | 어떤 역할이 존재합니까? | |
| `GET /roles/{role_oid}` | 이 역할의 속성과 멤버십은 무엇입니까? | |
| `GET /objects/access` | 누가 이 객체에 액세스할 수 있습니까? | `filter[database]`, `filter[schema]`, `filter[object]`, `filter[object_type]` |
| `GET /roles/{role_oid}/access` | 이 역할은 무엇에 액세스할 수 있습니까? | `filter[database]` |
| `GET /access/explain` | 왜 이 역할이 이 객체에 액세스할 수 있습니까? | `/objects/access`와 동일, `filter[role_oid]` | 추가
| `GET /default-privileges` | 새 객체에는 무엇이 부여됩니까? | `filter[database]` |

대부분의 엔드포인트는 `filter[privilege]` 및 `filter[column]`와 같은 선택적 필터도 허용하며, `page[size]` 및 `page[cursor]`를 사용하여 페이지를 나눕니다.

각 결과는 두 가지 모드로 액세스를 보고합니다:
- `without_set_role`, 역할이 직접 또는 멤버십을 통해 보유한 액세스
- `via_set_role`, `SET ROLE` 후에만 얻을 수 있는 액세스

각 모드는 다음 중 하나입니다:
- `usable`
- `blocked` (권한 부여는 존재하지만 데이터베이스 `CONNECT` 또는 스키마 `USAGE` 확인이 실패함)
- `unknown` (수집된 데이터로 어느 쪽인지 증명할 수 없음)
- `not_applicable` (권한이 이 객체 유형에 적용되지 않음, 예: 함수에 대한 `INSERT`)

응답에는 역할에서 권한 부여까지의 대표 경로도 포함됩니다.

`meta.resolution_status` 값이 `partial`인 경우 일부 액세스를 확인할 수 없으며, `meta.warnings`에서 그 이유를 설명합니다. 이 경우, 빈 결과가 누구도 액세스 권한을 가지고 있지 않다는 것을 증명하지는 않습니다. `404`에 `role_data_not_collected` 표시가 나타나면 아직 데이터가 수집되지 않은 것이므로 `/access/status`을 확인하세요.

## 제한 사항 {#limitations}

역할 관측성은 누가 PostgreSQL 데이터에 액세스할 수 있는지에 대한 질문에 답합니다. 다른 엔진, 행 필터링 정책 또는 데이터 민감도는 다루지 않습니다.

- **PostgreSQL 전용.** 다른 데이터베이스 엔진은 다루지 않습니다.
- **범위는 모니터링되는 데이터베이스별로 지정됩니다.** 각 뷰의 범위는 Database Monitoring에서 모니터링하는 단일 데이터베이스로 한정됩니다. 인스턴스 간의 역할이나 권한을 비교하는 단일 API 호출은 없습니다. 두 인스턴스를 비교하려면 MCP 서버를 사용하고 코딩 Agent에게 데이터를 가져와 차이점을 비교하도록 요청하세요.
- **데이터는 10분마다 새로 고쳐집니다.** 새로 고침 주기 사이에 변경된 역할 및 권한은 다음 주기가 될 때까지 표시되지 않습니다.
- **행 수준 보안은 표시되지 않습니다.** `CREATE POLICY`로 정의된 정책은 포함되지 않습니다. Role Observability는 부여된 권한을 통한 액세스만 반영합니다.
- **데이터 민감도 분류가 없습니다.** Role Observability는 데이터베이스 개체에 대한 액세스를 보여줍니다. 해당 개체에 포함된 데이터의 민감도는 설명하지 않습니다. 데이터 분류 도구와 함께 사용하여 민감한 열이나 테이블을 읽을 수 있는 사용자를 식별하세요.
- **API는 변경될 수 있습니다.** 이 기능은 오픈 프리뷰 상태이므로 정식 출시 전에 엔드포인트 형태, 매개변수 이름 및 응답 형식이 변경될 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/rbac/permissions/#database-monitoring
[2]: /ko/mcp_server/
[3]: /ko/database_monitoring/
[4]: /ko/mcp_server/setup/
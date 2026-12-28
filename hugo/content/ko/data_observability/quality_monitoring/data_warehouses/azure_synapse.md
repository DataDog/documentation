---
description: Azure Synapse 전용 SQL 풀을 Datadog Data Observability에 연결하여 테이블을 카탈로그화하고
  행 수와 크기를 추적하세요.
further_reading:
- link: /data_observability/
  tag: 설명서
  text: Data Observability 개요
- link: /monitors/types/data_observability/
  tag: 설명서
  text: Data Observability 모니터
- link: /integrations/azure/
  tag: 설명서
  text: Azure 통합
title: Azure Synapse
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
Azure Synapse용 Data Observability는 미리 보기 상태입니다. 조직에서 이 기능을 활성화하려면 Datadog 담당자에게 문의하세요.
{{< /callout >}}

## Overview {#overview}

Azure Synapse 통합은 Datadog Data Observability를 Azure Synapse Analytics 전용 SQL 풀에 연결합니다. Datadog은 풀, 스키마, 테이블 및 열의 카탈로그를 구축하고 각 테이블의 행 수와 크기를 추적합니다.

Datadog은 두 가지 유형의 전용 SQL 풀을 모두 지원합니다.

- **작업 영역 풀**: `<WORKSPACE_NAME>.sql.azuresynapse.net`에 있는 Synapse 작업 영역 내의 전용 SQL 풀.
- **독립 실행형 풀**: `<SERVER_NAME>.database.windows.net`에 있는 Azure SQL 논리 서버의 독립 실행형 전용 SQL 풀(이전의 Azure SQL Data Warehouse). Datadog은 서버의 Azure SQL 데이터베이스가 아닌 전용 SQL 풀만 수집합니다.

Datadog은 Datadog Azure 통합에 구성된 앱 등록(서비스 주체)을 사용하여 Synapse에 인증합니다. Datadog은 Azure Resource Manager API를 사용하여 Synapse 작업 영역, SQL 서버 및 전용 SQL 풀을 검색합니다. 그런 다음 각 풀에 Microsoft Entra 사용자로 연결하여 풀의 시스템 뷰에서 메타데이터를 읽습니다.

## 전제 조건 {#prerequisites}

시작하기 전에 다음 사항을 확인하세요.

- 앱 등록으로 구성된 [Datadog Azure 통합][1]. 로그 전달 및 메트릭 수집은 Data Observability에 필요하지 않습니다.
- 하나 이상의 Azure Synapse **전용 SQL 풀**. Serverless SQL 풀은 지원되지 않습니다.
- 모니터링하려는 구독, Synapse 작업 영역 또는 SQL 서버에 Azure 역할을 할당할 수 있는 권한.
- 각 풀에서 사용자를 생성할 수 있는 Microsoft Entra 계정: 작업 영역 또는 SQL 서버의 Microsoft Entra 관리자, 또는 풀 내 `ALTER ANY USER` 권한이 있는 사용자. SQL 인증 로그인은 `CREATE USER ... FROM EXTERNAL PROVIDER`을 실행할 수 없으므로 Microsoft Entra 인증으로 로그인하세요.

  독립 실행형 SQL 서버에는 기본적으로 Microsoft Entra 관리자가 없습니다. 설정하려면 Azure 포털에서 서버의 {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Microsoft Entra ID{{< /ui >}}으로 이동하세요.

## Azure에서 Datadog 액세스 권한 부여 {#grant-datadog-access-in-azure}

### 1단계: Reader 역할 할당 {#step-1-assign-the-reader-role}

모니터링하려는 구독, Synapse 작업 영역 또는 SQL 서버에서 앱 등록에 **Reader** 역할을 할당하세요. 독립 실행형 풀의 경우, 해당 풀을 호스팅하는 SQL 서버나 해당 리소스 그룹에서 앱 등록에 역할을 할당하세요. Datadog은 이 역할을 사용하여 작업 영역, 서버 및 전용 SQL 풀을 검색합니다.

Datadog Azure 통합을 위해 앱 등록에 이미 해당 구독에 대한 **Reader** 또는 **Monitoring Reader** 역할이 있는 경우, 이 단계를 건너뛸 수 있습니다.

### 2단계: 각 풀에 데이터베이스 사용자 생성 {#step-2-create-a-database-user-in-each-pool}

사용자를 생성할 수 있는 Microsoft Entra 계정으로 모니터링하려는 각 전용 SQL 풀에 연결하고([필수 구성 요소](#prerequisites) 섹션 참조), 다음 T-SQL을 실행하세요. 작업 영역 풀과 독립 실행형 풀은 동일한 문을 사용합니다. `<APP_REGISTRATION_NAME>`를 Datadog Azure 통합이 사용하는 앱 등록 이름으로 바꾸세요.

```sql
-- Run in each dedicated SQL pool you want to monitor
CREATE USER [<APP_REGISTRATION_NAME>] FROM EXTERNAL PROVIDER;
-- Repeat for each schema to monitor
GRANT SELECT ON SCHEMA :: dbo TO [<APP_REGISTRATION_NAME>];
-- Row counts and sizes
GRANT VIEW DATABASE STATE TO [<APP_REGISTRATION_NAME>];
```

**참고**:

- Datadog은 `SELECT` 권한을 부여한 스키마만 볼 수 있습니다. 테이블이 `dbo`에 없는 경우, `dbo`을 해당 테이블이 포함된 스키마로 바꾸고 각 스키마에 대해 `GRANT SELECT` 문을 반복하세요.
- `VIEW DATABASE STATE` 없이는 Datadog이 테이블을 카탈로그화할 수는 있지만 행 수와 크기를 수집할 수는 없습니다.
- 앱 등록 이름에 `]`이 포함된 경우, 괄호 안에 `]]`로 작성하세요.
- 데이터베이스 사용자는 앱 등록에 연결된 상태로 유지되므로 나중에 앱 등록 이름을 변경해도 액세스 권한이 손실되지 않습니다.

Datadog은 읽기 쿼리만 실행합니다.

### 3단계: 방화벽에서 Datadog 허용 {#step-3-allow-datadog-in-the-firewall}

각 Synapse 작업 영역과 독립 실행형 풀을 호스팅하는 각 SQL 서버의 방화벽 규칙에 Datadog의 IP 주소를 추가하세요. [List IP Ranges][2] 요청의 `webhooks` 필드에 주소를 추가하세요. 이 주소가 없으면 Datadog이 풀에 연결할 수 없습니다.

- 각 작업 영역과 SQL 서버에서 공용 네트워크 액세스가 활성화되어 있는지 확인하세요.
- Datadog은 Azure에서 연결하지 않으므로 {{< ui >}}Allow Azure services and resources to access this workspace{{< /ui >}} 설정(또는 SQL 서버의 {{< ui >}}Allow Azure services and resources to access this server{{< /ui >}})은 Datadog에 적용되지 않습니다.
- 방화벽 규칙 변경 사항이 적용되는 데 최대 5분이 걸릴 수 있습니다.

<div class="alert alert-warning">IP 범위는 Datadog 사이트마다 다릅니다. 다음 {{< region-param key="ip_ranges_url" link="true" text="IP Ranges" >}} 페이지에서 올바른 사이트별 엔드포인트 URL로부터 IP를 가져오고 있는지 확인하세요.</div>

프라이빗 엔드포인트만 허용하는 작업 영역 및 서버는 지원되지 않습니다.

## Datadog에서 통합 구성 {#configure-the-integration-in-datadog}

1. Datadog에서 {{< ui >}}Data Observability{{< /ui >}} > [{{< ui >}}Settings{{< /ui >}}][3]으로 이동합니다.
2. {{< ui >}}Azure Synapse{{< /ui >}} 섹션에서 {{< ui >}}Configure{{< /ui >}}를 클릭합니다.

   섹션에 {{< ui >}}Install Azure integration{{< /ui >}}이 표시되면 먼저 앱 등록을 통해 [Datadog Azure 통합][1]을 구성하세요.

3. 액세스 권한을 부여한 앱 등록을 선택하고 {{< ui >}}Configure{{< /ui >}}를 클릭합니다.
4. {{< ui >}}Monitor Azure Synapse{{< /ui >}}를 켭니다.
5. 필요시 {{< ui >}}Pool filters{{< /ui >}}를 추가합니다. 앱 등록이 액세스할 수 있는 모든 전용 SQL 풀을 모니터링하려면 필드를 비워 두거나, 각 작업 영역, 서버 또는 풀에 대해 필터를 하나씩 추가하세요.
   - `<WORKSPACE_NAME>`: 이 작업 영역의 모든 전용 SQL 풀과 일치합니다.
   - `<SERVER_NAME>`: 이 SQL 서버의 모든 독립 실행형 전용 SQL 풀과 일치합니다. `.database.windows.net` 없이 서버 이름을 사용하세요.
   - `<WORKSPACE_NAME>/<POOL_NAME>` 또는 `<SERVER_NAME>/<POOL_NAME>`: 하나의 전용 SQL 풀과 일치합니다.

   필터는 대소문자를 구분하지 않습니다. 작업 영역과 SQL 서버의 이름이 같으면 해당 이름에 대한 필터가 둘 다와 일치합니다.
6. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

설정을 확인하려면 [Data Observability 카탈로그][4]의 Azure Synapse 계정 카드에서 {{< ui >}}Test{{< /ui >}}를 클릭합니다. 풀 필터 목록에 여러 작업 영역이나 풀이 있는 경우 {{< ui >}}Pools to test{{< /ui >}}에서 하나를 선택하거나 {{< ui >}}All allowed pools{{< /ui >}}을 선택합니다. 테스트는 온라인 상태인 각 풀을 확인합니다. 일시 중지된 풀은 건너뛰고 결과의 참고 사항에 나열합니다.

## 문제 해결 {#troubleshooting}

테이블이 누락되었거나 연결 테스트가 실패하면 다음을 확인합니다.

| 문제 | 원인 및 해결 방법 |
|---|---|
| 풀에 새 데이터가 표시되지 않거나 테스트가 풀을 건너뜀 | 풀이 일시 중지되었습니다. Datadog은 일시 중지된 풀을 건너뛰며 절대 다시 시작하지 않습니다. 사용자가 풀을 재개하면 Datadog이 해당 풀의 메타데이터를 다시 수집합니다. |
| 연결 실패 | Datadog이 작업 영역이나 SQL 서버에 연결할 수 없습니다. `webhooks` IP 범위를 방화벽에 추가하고 [방화벽에서 Datadog 허용](#step-3-allow-datadog-in-the-firewall) 섹션에 설명된 대로 공용 네트워크 액세스를 켭니다. 프라이빗 엔드포인트만 허용하는 작업 영역 및 서버는 지원되지 않습니다. |
| `CREATE USER` 주체를 찾을 수 없거나 고유하지 않아 실패함 | SQL 인증이 아닌 Microsoft Entra 인증으로 로그인하세요. 이름이 앱 등록의 표시 이름과 정확히 일치하는지, 그리고 다른 Microsoft Entra 개체에 동일한 이름이 없는지 확인하세요. 다른 개체에 동일한 이름이 있는 경우 앱 등록에 고유한 표시 이름을 지정하고 문을 다시 실행합니다. |
| 로그인 실패 또는 앱 등록에 풀 내 사용자가 없음 | 풀에 앱 등록을 위한 데이터베이스 사용자가 없습니다. [각 풀에 데이터베이스 사용자 만들기](#step-2-create-a-database-user-in-each-pool) 섹션에 설명된 대로 해당 풀에서 `CREATE USER ... FROM EXTERNAL PROVIDER` 명령을 실행합니다. |
| 스키마에서 테이블이 누락됨 | 사용자에게 해당 스키마에 대한 `SELECT` 권한이 없습니다. 모니터링하려는 각 스키마에 `SELECT` 권한을 부여합니다. |
| 행 수 및 크기가 누락됨 | 사용자에게 `VIEW DATABASE STATE` 권한이 없습니다. 풀에서 `GRANT VIEW DATABASE STATE` 명령을 실행합니다. |
| Serverless 엔드포인트 미지원 | 호스트가 `-ondemand.sql.azuresynapse.net`로 끝나며, 이는 Serverless SQL 풀입니다. 전용 SQL 풀만 지원됩니다. |
| 잘못된 자격 증명 | Datadog Azure 통합의 클라이언트 ID, 테넌트 ID 또는 클라이언트 암호가 잘못되었거나 암호가 만료되었습니다. [Datadog Azure 통합][1]에서 앱 등록을 업데이트하세요. |
| 풀 검색 실패 | 앱 등록에 구독, 작업 영역 또는 SQL 서버에 대한 Reader 또는 Monitoring Reader 역할이 없거나, 풀이 풀 필터와 일치하지 않습니다. |

## 제한 사항 {#limitations}

- 전용 SQL 풀만 지원됩니다. Serverless SQL 풀, Spark 풀, Data Explorer 풀 및 Azure SQL 데이터베이스는 지원되지 않습니다.
- 프라이빗 엔드포인트만 허용하는 작업 영역과 서버(`privatelink.database.windows.net` 호스트 포함)는 지원되지 않습니다.
- Datadog은 일시 중지된 풀을 다시 시작하지 않으므로, 풀을 다시 시작할 때까지 일시 중지된 풀은 수집되지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/integrations/azure/
[2]: /ko/api/latest/ip-ranges/list-ip-ranges/
[3]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: https://app.datadoghq.com/data-obs/catalog?platform=azuresynapse
---
description: 로그 파이프라인에서 Microsoft SQL Server 소스를 사용하는 방법을 알아보세요.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: SQL Server 소스
---
{{< product-availability >}}

## Overview {#overview}

{{< callout url="#" btn_hidden="true" header="Join the Preview!" >}}
Microsoft SQL Server 소스는 미리 보기 상태입니다. 액세스 권한을 요청하려면 계정 관리자에게 문의하세요.
{{< /callout >}}

{{% observability_pipelines/database_source/overview source="SQL Server" %}}

### 이 소스를 사용하는 경우 {#when-to-use-this-source}

{{% observability_pipelines/database_source/when_to_use source="SQL Server" %}}

## Worker가 쿼리를 실행하는 방법 {#how-the-worker-runs-queries}

{{% observability_pipelines/database_source/query_types %}}

### 증분 쿼리 {#incremental-queries}

증분 쿼리의 경우, 결과가 일관되도록 SQL 쿼리에 다음 사항이 포함되어야 합니다.

- SQL Server 소스가 예약된 각 실행 중에 `placeholder`를 [체크포인트 값](#checkpoint-values)으로 대체하고 최신 결과를 검색할 수 있도록 하는 `WHERE <incremental_column> <operation> <placeholder>` 절.
  - `incremental_column`: 증분 값이 있는 열. 이 값은 SQL Server 소스 구성에 설정된 열 값과 동일해야 합니다.
  - `operation`: 사용 사례에 따라 `>`, `<`, `>=` 또는 `<=`을 입력합니다.
  - `placeholder`: `@P1`을 입력합니다.
- SQL Server 소스가 최신 값을 검색할 수 있도록 데이터베이스가 예상된 순서로 행을 반환하게 하는 `ORDER BY <incremental_column>` 절.

예를 들어, 다음 쿼리는 모든 옵션을 사용합니다.

```sql
SELECT TOP 500 * FROM orders WHERE order_id > @P1 ORDER BY order_id;
```

마지막 체크포인트 값이 `7`인 경우, 이 쿼리는 `order_id` 열의 값이 `7`보다 큰 모든 행을 검색합니다.

**Notes**:

- 쿼리는 `@P1`을 정확히 한 번 사용해야 합니다.
- `WHERE order_id > @P1`과 같이 `@P1`를 증분 열과 직접 비교합니다. `@P1`을 `COALESCE(@P1, 0)`와 같은 식 내에 래핑하면 SQL Server가 매개 변수의 데이터 형식을 확인할 수 없으므로 쿼리가 실패합니다.
- `@region`와 같은 다른 명명된 매개 변수는 지원되지 않습니다.

#### 증분 열{#incremental-columns}

Worker는 증분 열을 사용하여 각 쿼리의 진행 상황을 추적합니다. 증분 쿼리에 대해 다음 열 유형이 지원됩니다.

- `tinyint`, `smallint`, `int`, `bigint`
- `decimal`, `numeric`, `float`, `real`
- `char`, `varchar`, `nchar`, `nvarchar`
- `date`, `smalldatetime`, `datetime`, `datetime2`, `datetimeoffset`
- `rowversion`(`timestamp`는 이 유형에 대한 SQL Server의 이전 이름입니다)
    - 시작 [체크포인트 값](#checkpoint-values)은 `0`와 같은 음수가 아닌 정수여야 하며, `0x00000000000007D1`과 같은 16진수 값이 아니어야 합니다.
    - `rowversion` 값은 로그에 정수로 표시됩니다. 행이 업데이트되면 새로운 `rowversion`을 얻게 되므로 Worker는 해당 행을 다시 보냅니다.

Datadog은 증분 열에 `bigint IDENTITY` 또는 `rowversion` 열과 같은 고유한 증분 식별자를 사용할 것을 권장합니다. 타임스탬프와 같이 고유하지 않은 식별자를 사용하는 경우 다음과 같은 문제가 발생할 수 있습니다.

- 쿼리에 `>` 또는 `<`과 같은 엄격한 연산자를 사용하는 경우 데이터 손실이 발생할 수 있습니다.
- `>=`와 같은 포괄적 연산자를 사용하는 경우 데이터 중복이 발생할 수 있습니다.

**참고**: Worker는 체크포인트를 부동 소수점 숫자로 저장합니다. 2<sup>53</sup>보다 큰 정수 값과 유효 숫자가 15자리를 초과하는 십진수 값은 정밀도를 잃을 수 있습니다. 정밀도가 손실되면 Worker가 행을 다시 보내거나 건너뛸 수 있습니다.

#### 체크포인트 값 {#checkpoint-values}

각 증분 쿼리에는 Worker가 보낸 마지막 증분 열 값을 기록하는 자체 체크포인트가 있습니다. 쿼리가 실행되는 동안 Worker는 최대 1,000개의 행으로 구성된 각 세트를 보낸 후 체크포인트를 업데이트합니다. 실행이 실패하거나 중간에 시간이 초과되면 다음 실행은 Worker가 보낸 마지막 행 이후부터 재개됩니다.

Worker는 5초마다 그리고 중지될 때 데이터 디렉터리에 체크포인트 값을 저장합니다. 데이터 디렉터리는 `DD_OP_DATA_DIR`로 설정하며 기본값은 `/var/lib/observability-pipelines-worker`입니다. Worker가 재시작되거나 파이프라인이 업데이트된 후, 각 쿼리는 시작 체크포인트 값 대신 저장된 체크포인트 값부터 재개됩니다. 예기치 않은 종료나 충돌 후, Worker는 저장된 체크포인트부터 재개됩니다.

**Notes**:

- 쿼리 이름을 바꾸거나 증분 열 또는 시작 체크포인트 값을 변경하면 쿼리가 시작 체크포인트 값부터 다시 시작됩니다. 쿼리를 제거하면 저장된 체크포인트 값이 삭제됩니다.
- Worker가 데이터 디렉터리에 쓸 수 없는 경우 체크포인트 값을 메모리에만 유지하고 다음 경고를 기록합니다. `Cannot store checkpoints in the data directory, keeping them in memory.`
- Kubernetes에서 데이터 디렉터리가 영구 볼륨에 있는 경우에만 포드가 다시 예약된 후에도 체크포인트 값이 유지됩니다. 영구 볼륨을 활성화하려면 Observability Pipelines Helm 차트에서 `persistence.enabled: true`를 설정합니다. 자세한 내용은 Worker 설치 페이지의 [영속성 및 포드 예약][8] 섹션을 참조하세요.

### 다중 쿼리 {#multiple-queries}

{{% observability_pipelines/database_source/multiple_queries source="SQL Server" %}}

## Prerequisites {#prerequisites}

SQL Server 소스를 구성하기 전에 Observability Pipelines가 자격 증명, 연결 및 쿼리를 사용하기에 앞서 유효성을 검사할 수 있도록 다음 필수 구성 요소를 완료합니다. 이 단계를 완료하려면 SQL Server Management Studio(SSMS) 또는 타사 도구와 같이 Observability Pipelines 외부 도구를 사용합니다. 권장 도구는 [쿼리 유효성 검사를 위한 외부 도구](#external-tools-for-validating-queries) 섹션을 참조하세요.

1. [데이터베이스 역할 및 사용자 생성](#create-a-database-role-and-user)
1. [연결 문자열 유효성 검사](#validate-the-connection-string)
1. [SQL 쿼리 작성, 유효성 검사 및 테스트](#write-validate-and-test-sql-queries)
1. [SQL 쿼리를 로컬 파일에 저장](#store-the-sql-queries-in-local-files)

### 데이터베이스 역할 및 사용자 생성 {#create-a-database-role-and-user}

1. 로그 수집을 위한 [역할][4]이 아직 없다면 생성합니다. 역할은 다음 조건을 충족해야 합니다.
    - 데이터를 수정하거나 쓸 수 있는 권한 없이 읽기 전용 액세스 권한을 가질 것.
    - 로그 수집에 사용되는 대상 쿼리를 실행할 수 있는 권한을 가질 것.
    - 로그 수집에 필요한 데이터베이스, 스키마 및 테이블로만 범위가 지정될 것.

    예를 들어, 다음 문은 `dbo` 스키마에 대한 읽기 권한이 있는 역할을 생성합니다.

    ```sql
    CREATE ROLE opw_reader;
    GRANT SELECT ON SCHEMA::dbo TO opw_reader;
    ```
1. Worker를 위한 데이터베이스 사용자를 생성합니다.
    - **SQL Server 인증**: 로그인과 해당 역할의 멤버인 데이터베이스 사용자를 생성합니다. 온프레미스 SQL Server의 경우, 서버는 SQL Server 및 Windows 인증 모드를 사용해야 합니다.
    - **Microsoft Entra ID**: 서버에 Microsoft Entra 관리자가 있어야 합니다. Microsoft Entra ID 자격 증명을 위한 데이터베이스 사용자를 생성합니다.

        ```sql
        CREATE USER [<identity>] FROM EXTERNAL PROVIDER;
        ```
1. 사용자를 역할에 추가합니다.

    ```sql
    ALTER ROLE opw_reader ADD MEMBER <user>;
    ```

### 연결 문자열 유효성 검사 {#validate-the-connection-string}

연결 문자열은 다음 조건을 충족해야 합니다.

- [데이터베이스 역할 및 사용자 생성](#create-a-database-role-and-user) 단계에서 만든 사용자를 사용하여 인증할 수 있어야 합니다.
- Observability Pipelines Worker가 실행되는 환경에서 데이터베이스에 성공적으로 연결할 수 있어야 합니다.
    - Worker 호스트는 서버의 TCP 포트에 연결할 수 있어야 하며, 기본값은 `1433`입니다. Azure SQL Database의 경우, 서버 방화벽 규칙을 추가하거나 프라이빗 엔드포인트를 사용합니다.
- `Server=myServerAddress;Database=myDataBase;User Id=myUsername;Password=myPassword;Encrypt=True;TrustServerCertificate=False;`과 같은 [ADO.NET 연결 문자열][3]이어야 합니다.
- 올바른 서버, 포트, 데이터베이스 이름 및 인증 메커니즘을 사용합니다.
- 런타임 오류를 방지하기 위해 Observability Pipelines에서 구성하기 전에 테스트해야 합니다.

**참고**: 암호화가 기본적으로 활성화되어 있으므로 Worker 호스트는 서버의 TLS 인증서를 신뢰해야 합니다. 호스트가 인증서를 신뢰하지 않는 경우, 연결 문자열의 `Server Certificate` 설정을 서버 인증서 경로로 지정합니다. 테스트 목적으로만 `TrustServerCertificate=True` 설정을 대신 사용할 수 있습니다. 자세한 내용은 [지원되는 ADO.NET 연결 문자열 필드](#supported-adonet-connection-string-fields)를 참조하세요.

### SQL 쿼리 작성, 검증 및 테스트 {#write-validate-and-test-sql-queries}

SQL 쿼리를 작성하고 테스트하세요. Observability Pipelines에서 쿼리를 구성하기 전에 [외부 도구](#external-tools-for-validating-queries)를 사용하여 쿼리를 검증하세요. Worker가 실행할 [SQL 쿼리를 로컬 파일에 저장하세요](#store-the-sql-queries-in-local-files).

**Notes**:

- Worker는 `SELECT` 및 `SELECT DISTINCT` 문과 공통 표 표현식(`WITH ... SELECT`)을 포함한 읽기 전용 쿼리만 실행합니다. `INSERT`, `UPDATE`, `DELETE` 및 DDL 문과 같이 데이터를 수정하는 쿼리는 거부됩니다.
- 증분 실행을 위해 매개변수화된 쿼리가 지원됩니다. 자세한 내용은 [증분 쿼리](#incremental-queries)를 참조하세요.
- 각 쿼리가 읽기 전용 역할을 사용하여 성공적으로 실행되고 예상되는 스키마를 반환하는지 확인하세요.
- 증분 쿼리의 경우, Datadog은 증분 열을 인덱싱할 것을 권장합니다. 인덱스가 없으면 SQL Server는 실행할 때마다 표 전체를 스캔하므로, 표가 커질수록 시간이 더 오래 걸리고 데이터베이스에 부하가 추가됩니다.

#### 쿼리 검증을 위한 외부 도구 {#external-tools-for-validating-queries}

Datadog은 쿼리 검증 및 테스트를 위해 다음 도구를 권장합니다:

- 타사 도구:
  - DBeaver
  - DataGrip
  - TablePlus
  - DbVisualizer
- SQL Server 기본 제공 도구: SQL Server Management Studio (SSMS)

### SQL 쿼리의 로컬 파일 저장 {#store-the-sql-queries-in-local-files}

Worker가 실행하는 각 SQL 쿼리를 별도의 로컬 파일에 저장하세요.

**Notes**:

- 각 SQL 쿼리 파일에는 문이 하나만 포함되어야 하며, 맨 끝에 세미콜론(`;`)을 최대 하나만 사용할 수 있습니다.
- 파일의 소유자는 `observability-pipelines-worker` 그룹과 `observability-pipelines-worker` 사용자여야 하며, 그렇지 않으면 최소한 해당 그룹 또는 사용자에게 파일 읽기 권한이 있어야 합니다.
- 파일은 구성 데이터 디렉터리에 있어야 하며, 기본값은 `/var/lib/observability-pipelines-worker/config/`입니다. 자세한 내용은 [고급 Worker 구성][2]을 참조하세요.

## Setup {#setup}

<div class="alert alert-danger">비밀 관리의 경우: ADO.NET 연결 문자열에 대한 식별자와, 해당하는 경우 Azure 인증 클라이언트 비밀 및 인증서 비밀번호만 입력하세요. Do <b>not</b> enter the actual values.</div>

먼저 [필수 단계](#prerequisites)를 완료하세요. 그런 다음 [파이프라인 설정][1] 시 SQL Server 소스와 해당 환경 변수를 설정합니다. 이 섹션의 지침은 UI에서 소스를 설정하기 위한 것입니다.

pipeline UI에서 SQL Server 소스를 선택한 후:

1. ADO.NET 연결 문자열의 식별자를 입력하세요. 필드를 비워 두면 [기본값](#secret-defaults)이 사용됩니다.
    - 자세한 내용은 [지원되는 ADO.NET 연결 문자열 필드](#supported-adonet-connection-string-fields)를 참조하세요.
    - 파이프라인에 여러 데이터베이스 소스가 있는 경우, 각 소스는 고유한 식별자를 사용해야 합니다. 자세한 내용은 [파이프라인에서 여러 데이터베이스 소스 사용](#using-multiple-database-sources-in-a-pipeline)을 참조하세요.
1. {{< ui >}}Authentication{{< /ui >}} 드롭다운 메뉴에서 {{< ui >}}SQL Server authentication{{< /ui >}} 또는 {{< ui >}}Microsoft Entra ID{{< /ui >}}을 선택합니다. 다음 중 하나를 선택한 경우:
    - {{< ui >}}SQL Server authentication{{< /ui >}}: 연결 문자열에 사용자 이름과 비밀번호가 포함되어야 합니다.
    - {{< ui >}}Microsoft Entra ID{{< /ui >}}: Worker가 사용할 Azure 인증 방법을 선택하고 해당 자격 증명을 입력합니다. 각 방법에서 요구하는 필드에 대해서는 [Microsoft Entra ID 인증](#microsoft-entra-id-authentication)을 참조하세요.
        - **참고**: 연결 문자열에 `User ID` 또는 `Password`이 포함되어서는 안 됩니다. 그렇지 않으면 소스가 `MSSQL auth strategy entra_id authenticates with the Azure credential: remove User ID and Password from the connection string` 오류와 함께 실패합니다.
1. 각 SQL 쿼리의 매개변수를 설정합니다.
    1. 쿼리 이름을 입력합니다. 쿼리 이름은 각 SQL Server 소스 내에서 고유해야 합니다. 최대 64자까지 가능하며 문자, 숫자, 밑줄(`_`), 하이픈(`-`)만 포함할 수 있습니다.
    1. 유효성이 검사된 SQL 쿼리가 포함된 로컬 파일의 경로를 입력합니다.
        - **참고**: 파일 경로는 구성 데이터 디렉터리를 기준으로 합니다. 예를 들어, SQL 파일 경로가 `/var/lib/observability-pipelines-worker/config/db_queries/query.sql`인 경우 `db_queries/query.sql` 경로를 입력합니다.
    1. 쿼리 유형({{< ui >}}Batch{{< /ui >}} 또는 {{< ui >}}Incremental{{< /ui >}})을 선택합니다. 자세한 내용은 [Worker가 쿼리를 실행하는 방법](#how-the-worker-runs-queries)을 참조하세요.
        - {{< ui >}}Incremental{{< /ui >}}의 경우:
            1. [증분 열](#incremental-columns)을 정의합니다.
            1. 시작 [체크포인트 값](#checkpoint-values)을 설정합니다. 예를 들어, 타임스탬프 열의 경우 `2000-01-01T00:00:00`입니다.
    1. cron 구문을 사용하여 쿼리 일정을 정의합니다. 다음은 다양한 쿼리 일정에 대한 cron 구문 예시입니다.
        | 쿼리 일정             | Cron 표현식 |
        |----------------------------|-----------------|
        | 매시간 17분에 | `17 */1 * * *`  |
        | 매시간 45분에 | `45 * * * *`    |
        | 매분               | `*/1 * * * *`   |
        | 매일 08:00에             | `0 8 * * *`     |
    1. {{< ui >}}Add query{{< /ui >}}을 클릭하여 다른 쿼리를 추가합니다. 자세한 내용은 [여러 쿼리](#multiple-queries) 섹션을 참조하세요.
1. (선택 사항) {{< ui >}}Max connections{{< /ui >}} 필드에 Worker가 데이터베이스에 열 수 있는 동시 연결의 최대 개수를 입력합니다. 비워 두면 소스는 쿼리당 하나씩 최대 50개의 연결을 사용합니다. 자세한 내용은 [여러 쿼리](#multiple-queries) 섹션을 참조하세요.

{{< img src="observability_pipelines/sources/sql_server_source_config.png" alt="연결 문자열, 인증, 증분 쿼리 및 최대 연결 필드가 포함된 SQL Server 소스 설정" style="width:50%;" >}}

{{% observability_pipelines/secrets_env_var_note %}}

### 지원되는 ADO.NET 연결 문자열 필드 {#supported-adonet-connection-string-fields}

Worker는 ADO.NET 연결 문자열에 대해 다음 필드를 지원합니다.

| 필드                      | 동의어                                       | 참고                                                                                         |
|----------------------------|------------------------------------------------|-----------------------------------------------------------------------------------------------|
| `Data Source`              | `Server`, `Address`, `Addr`, `Network Address` | 필수입니다. `host`, `host,port` 또는 `tcp:host,port` 중 하나를 사용하세요. 포트 기본값은 `1433`입니다. |
| `Initial Catalog`          | `Database`                                     |                                                                                               |
| `User ID`                  | `UID`, `User`                                  |  SQL Server 인증에 필수입니다. Microsoft Entra ID의 경우 설정하면 안 됩니다. |
| `Password`                 | `PWD`                                          |  SQL Server 인증에 필수입니다. Microsoft Entra ID의 경우 설정하면 안 됩니다.               |
| `Encrypt`                  |                                                | `mandatory` (기본값; `true` 또는 `yes`도 가능), `optional` (`false` 또는 `no`도 가능) 또는 `strict` (TDS 8.0). |
| `Trust Server Certificate` | `TrustServerCertificate`                       |  기본값은 `false`입니다. `Encrypt` 값이 `strict`인 경우 무시됩니다.                                      |
| `Host Name In Certificate` | `HostNameInCertificate`                        |                                                                                               |
| `Server Certificate`       | `ServerCertificate`                            |  서버 인증서 파일 경로입니다.                                                        |
| `Application Name`         | `App`                                          |  기본값은 `Datadog Observability Pipelines Worker`입니다.                                         |
| `Application Intent`       | `ApplicationIntent`                            | `ReadWrite` (기본값) 또는 `ReadOnly`.                                                          |
| `Multi Subnet Failover`    | `MultiSubnetFailover`                          |  기본값은 `false`입니다.                                                                          |
| `Workstation ID`           | `WSID`                                         |                                                                                               |
| `Packet Size`              |                                                |  바이트 단위입니다.                                                                                     |

일반적으로 Azure 포털의 연결 문자열을 그대로 사용할 수 있습니다.

Worker는 경고를 기록하고 다음 연결 문자열 필드를 무시합니다:
-  `Persist Security Info` 또는 `MultipleActiveResultSets`과 같이 인식하지 못하는 필드입니다.
- Worker가 소스 설정에서 값을 가져오는 필드 여기에는 `Connect Timeout`, `Connection Timeout`, `Timeout`, `Command Timeout`, `Pooling`, `Min Pool Size`, `Max Pool Size`, `Authentication`, `Integrated Security` 및 `Trusted_Connection`가 포함됩니다.
  - 소스 설정에서 {{< ui >}}Max connections{{< /ui >}}로 연결 풀 크기를 설정하고 {{< ui >}}Authentication{{< /ui >}} 드롭다운에서 인증 방법을 선택하세요. 자세한 내용은 [설정](#setup)을 참조하세요.

연결 문자열에 `Encrypt`, `Trust Server Certificate`, `Application Intent`, `Multi Subnet Failover` 또는 `Packet Size`에 대한 잘못된 값이 포함되어 있으면 Worker가 오류를 반환합니다.

### Microsoft Entra ID 인증 {#microsoft-entra-id-authentication}

Microsoft Entra ID 인증을 위한 자격 증명 필드는 선택한 Azure 인증 방법에 따라 다릅니다.

{{% collapse-content title="Azure CLI" level="h4" expanded=false id="azure-cli" %}}

Azure CLI 인증 방법은 Worker가 실행되는 호스트에서 [Azure CLI][9]에 로그인된 계정의 자격 증명을 사용합니다. 추가 필드는 필요하지 않습니다.

{{% /collapse-content %}}

{{% collapse-content title="클라이언트 인증서" level="h4" expanded=false id="client-certificate" %}}

클라이언트 인증서 인증 방법은 [Microsoft Entra 애플리케이션(서비스 주체)][10] 클라이언트 ID와 인증서를 사용합니다. 다음 필드를 구성하세요.

- **클라이언트 ID**: Microsoft Entra 애플리케이션의 클라이언트 ID를 입력하세요.
- **테넌트 ID**: Microsoft Entra 테넌트 ID를 입력하세요.
- **인증서 경로**: RSA 개인 키가 포함된 PKCS12 인증서 파일(`.pfx`)의 경로를 입력하세요(예: `path/to/certificate.pfx`).
- (선택 사항) **인증서 암호**: 인증서가 암호로 보호된 경우, 인증서 암호를 참조하는 식별자를 입력하세요. 실제 값은 입력하지 **마세요**. 필드를 비워 두면 [기본값](#secret-defaults)이 사용됩니다.

{{% /collapse-content %}}

{{% collapse-content title="클라이언트 암호" level="h4" expanded=false id="client-secret" %}}

클라이언트 암호 인증 방법은 [Microsoft Entra 애플리케이션(서비스 주체)][10] 클라이언트 ID 및 클라이언트 암호를 사용합니다. 다음 필드를 구성하세요.

- **클라이언트 ID**: Microsoft Entra 애플리케이션의 클라이언트 ID를 입력하세요.
- **테넌트 ID**: Microsoft Entra 테넌트 ID를 입력하세요.
- **클라이언트 암호**: Microsoft Entra 애플리케이션의 클라이언트 암호를 참조하는 식별자를 입력하세요. 실제 값은 입력하지 **마세요**. 필드를 비워 두면 [기본값](#secret-defaults)이 사용됩니다.

{{% /collapse-content %}}

{{% collapse-content title="관리형 ID" level="h4" expanded=false id="managed-identity" %}}

관리형 ID 인증 방법은 Worker가 실행되는 리소스에 할당된 [Azure 관리형 ID][11]를 사용합니다. 다음 필드를 구성하세요.

- (선택 사항) **사용자 할당 관리형 ID ID**: 사용할 사용자 할당 관리형 ID의 ID를 입력하세요. 필드를 비워 두면 시스템 할당 관리형 ID가 사용됩니다.
- **사용자 할당 관리형 ID에 대해 입력한 ID의 유형**으로 **클라이언트 ID**, **개체 ID** 또는 **리소스 ID** 중 하나를 선택하세요. 기본값은 **클라이언트 ID**입니다.

{{% /collapse-content %}}

{{% collapse-content title="관리형 ID(클라이언트 어설션)" level="h4" expanded=false id="managed-identity-client-assertion" %}}

관리형 ID(클라이언트 어설션) 인증 방법은 관리형 ID를 사용하여 클라이언트 어설션을 가져옵니다. 클라이언트 어설션은 대상 애플리케이션에 대한 액세스 토큰으로 교환됩니다. 다음 필드를 구성하세요.

- **클라이언트 어설션 클라이언트 ID**: 대상 애플리케이션의 클라이언트 ID를 입력하세요.
- **클라이언트 어설션 테넌트 ID**: 대상 애플리케이션의 테넌트 ID를 입력하세요.
- (선택 사항) **사용자 할당 관리형 ID ID**: 사용할 사용자 할당 관리형 ID의 ID를 입력하세요. 필드를 비워 두면 시스템 할당 관리형 ID가 사용됩니다.
- (선택 사항) **사용자 할당 관리형 ID ID 유형**: 사용자 할당 관리형 ID에 대해 입력한 ID 유형으로 **클라이언트 ID**, **개체 ID** 또는 **리소스 ID** 중 하나를 선택하세요. 기본값은 **클라이언트 ID**입니다.

{{% /collapse-content %}}

{{% collapse-content title="워크로드 ID" level="h4" expanded=false id="workload-identity" %}}

워크로드 ID 인증 방법은 인증을 위해 Kubernetes 서비스 계정 토큰과 같은 [Microsoft Entra 워크로드 ID][12] 페더레이션 토큰을 사용합니다. 다음 필드를 구성하세요.

- (선택 사항) **클라이언트 ID**: Microsoft Entra 애플리케이션 또는 관리형 ID의 클라이언트 ID를 입력하세요. 필드를 비워 두면 `AZURE_CLIENT_ID` 환경 변수가 사용됩니다.
- (선택 사항) **테넌트 ID**: Microsoft Entra 테넌트 ID를 입력하세요. 필드를 비워 두면 `AZURE_TENANT_ID` 환경 변수가 사용됩니다.
- (선택 사항) **토큰 파일 경로**: `/var/run/secrets/azure/tokens/azure-identity-token`와 같이 Kubernetes 서비스 계정 토큰이 포함된 파일의 경로를 입력하세요. 필드를 비워 두면 `AZURE_FEDERATED_TOKEN_FILE` 환경 변수가 사용됩니다.

{{% /collapse-content %}}

## 파이프라인에서 여러 데이터베이스 소스 사용 {#using-multiple-database-sources-in-a-pipeline}

파이프라인에 여러 SQL Server 소스나 다른 데이터베이스 소스를 추가할 수 있습니다. 각 데이터베이스 소스는 연결 문자열에 대해 고유한 식별자를 사용해야 합니다. 두 데이터베이스 소스가 동일한 식별자를 사용하거나 둘 다 기본 `SOURCE_DATABASE_CONNECTION_STRING` 식별자를 사용하는 경우, 동일한 연결 문자열을 사용하게 됩니다.

각 데이터베이스 소스에 대해 연결 문자열 필드에 서로 다른 식별자를 입력하세요. 그런 다음 각 연결 문자열을 고유한 식별자 아래에 저장하세요.

- **비밀 관리**: `SQLSERVER_ORDERS_CONNECTION_STRING` 및 `SQLSERVER_BILLING_CONNECTION_STRING`과 같이 입력한 식별자를 사용하여 각 연결 문자열을 비밀 관리자에 저장하세요.
- **환경 변수**: 각 연결 문자열에 대한 환경 변수를 설정하세요. 환경 변수는 입력한 식별자 앞에 `DD_OP_`을 붙인 것입니다. 예를 들어 식별자로 `SQLSERVER_ORDERS_CONNECTION_STRING` 및 `SQLSERVER_BILLING_CONNECTION_STRING`를 입력한 경우 다음 환경 변수를 설정하세요.

  ```
  DD_OP_SQLSERVER_ORDERS_CONNECTION_STRING=Server=orders-db.example.com;Database=orders;User Id=myUsername;Password=myPassword;Encrypt=True;TrustServerCertificate=False;
  DD_OP_SQLSERVER_BILLING_CONNECTION_STRING=Server=billing-db.example.com;Database=billing;User Id=myUsername;Password=myPassword;Encrypt=True;TrustServerCertificate=False;
  ```

SQL Server 소스가 서로 다른 Microsoft Entra ID 자격 증명을 사용하는 경우 각 소스의 클라이언트 암호 또는 인증서 암호에도 고유한 식별자를 사용하세요. 그렇지 않으면 소스는 동일한 클라이언트 암호 또는 인증서 암호를 사용합니다.

## Secret defaults {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Secrets Management" %}}

- ADO.NET 연결 문자열 식별자:
	- 데이터베이스에 연결하는 데 필요한 호스트, 포트, 데이터베이스 이름, 자격 증명 등의 매개 변수가 포함된 ADO.NET 연결 문자열을 참조합니다.
	- 기본 식별자는 `SOURCE_DATABASE_CONNECTION_STRING`입니다.
- [클라이언트 인증서](#client-certificate) 인증 방법에 대한 Azure 클라이언트 인증서 암호 식별자:
	- 인증서가 암호로 보호된 경우 PKCS12 인증서 파일의 암호를 참조합니다.
	- 기본 식별자는 `SOURCE_DATABASE_CERTIFICATE_PASSWORD`입니다.
- [클라이언트 암호](#client-secret) 인증 방법에 대한 Azure 클라이언트 암호 식별자:
	- Microsoft Entra 애플리케이션의 클라이언트 암호를 참조합니다.
	- 기본 식별자는 `SOURCE_DATABASE_CLIENT_SECRET`입니다.

{{% /tab %}}

{{% tab "Environment Variables" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sql_server %}}

{{% /tab %}}
{{< /tabs >}}

## 제한 사항 및 요구 사항 {#limits-and-requirements}

### Worker 및 파이프라인 {#worker-and-pipelines}

#### 단일 노드 실행 요구 사항 {#single-node-execution-requirements}

{{% observability_pipelines/database_source/single_node_execution source="SQL Server" %}}

### 자격 증명 및 IAM 외부 관리 {#manage-credentials-and-iam-externally}

{{% observability_pipelines/database_source/manage_credentials_externally %}}

## Health metrics {#health-metrics}

모든 소스에서 내보내는 [구성 요소 메트릭][5] 및 [소스 버퍼 메트릭][6]은 [Pipelines Usage Metrics][7] 설명서를 참조하세요. 데이터베이스 소스 메트릭별로 필터링하거나 그룹화하려면 `component_type:database` 태그를 사용하세요.

### 체크포인트 메트릭 {#checkpoint-metrics}

SQL Server 소스는 각 증분 쿼리에 대해 이러한 메트릭을 내보내고 `query_name`로 태그를 지정합니다.

{{% observability_pipelines/database_source/checkpoint_metrics %}}

#### 체크포인트 진행률 모니터링 {#monitor-checkpoint-progress}

{{% observability_pipelines/database_source/monitor_checkpoint_progress %}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /ko/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/
[3]: https://learn.microsoft.com/en-us/dotnet/framework/data/adonet/connection-string-syntax
[4]: https://learn.microsoft.com/en-us/sql/t-sql/statements/create-role-transact-sql
[5]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[6]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#source-buffer-metrics
[7]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[8]: /ko/observability_pipelines/configuration/install_the_worker/?platform=kubernetes#persistence-and-pod-scheduling
[9]: https://learn.microsoft.com/en-us/cli/azure/authenticate-azure-cli
[10]: https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals
[11]: https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview
[12]: https://learn.microsoft.com/en-us/entra/workload-id/workload-identities-overview
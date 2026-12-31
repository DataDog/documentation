---
description: Extended Events 세션에서 런타임 매개변수 값과 함께 느린 SQL Server 문 실행의 실제 실행 계획을 수집합니다.
further_reading:
- link: /database_monitoring/
  tag: 설명서
  text: Database Monitoring
- link: /database_monitoring/setup_sql_server/
  tag: 설명서
  text: SQL Server 설정
- link: /database_monitoring/guide/sql_extended_events/
  tag: 설명서
  text: SQL Server에서 쿼리 완료 및 쿼리 오류 수집 구성
- link: /database_monitoring/guide/parameterized_queries/
  tag: 설명서
  text: Database Monitoring을 사용한 SQL 쿼리 매개변수 값 캡처
- link: /database_monitoring/setup_sql_server/troubleshooting/
  tag: 설명서
  text: SQL Server용 Database Monitoring 문제 해결
title: SQL Server에서 실제 실행 계획 수집
---
이 기능은 Extended Events(XE)를 사용하여 느린 SQL Server 쿼리의 실제 실행 계획을 수집합니다. 기본적으로 Database Monitoring은 SQL Server가 쿼리를 어떻게 실행할지 계획한 내용을 보여주는 추정 실행 계획을 수집합니다. 실제 실행 계획은 특정 실행 중에 발생한 일을 보여주며, 여기에는 다음이 포함됩니다:

- 계획이 컴파일된 값 옆의 런타임 매개변수 값
- 각 연산자의 실제 행 수 및 실행 횟수
- 문의 메모리 부여, 병렬 처리 수준, 경과 시간 및 CPU 시간

이 데이터는 다음에 유용합니다.

- 특정 실행이 느린 이유 파악
- 성능이 저조한 계획을 초래하는 매개변수 값 찾기
- 메모리 부여 및 병렬 처리 조사

## 작동 방식 {#how-it-works}

`datadog_query_plans`라는 이름의 [Extended Events][2] 세션을 만듭니다. SQL Server는 세션에서 설정한 시간보다 오래 실행되는 각 문의 실제 실행 계획을 기록합니다. Agent는 10초마다 세션을 읽고 Datadog으로 계획을 보냅니다.

Agent는 세션을 생성, 변경, 시작 또는 중지하지 않습니다. 계획의 양을 제한하기 위해 쿼리와 실행 계획 형태의 조합마다 시간당 최대 4개의 계획을 수집하고 가장 느린 실행의 계획을 유지합니다.

## 이벤트 {#choose-an-event} 선택

세션은 다음 두 이벤트 중 하나를 사용합니다:

| | Lightweight(기본값) | Detailed |
|---|---|---|
| 이벤트 | `query_post_execution_plan_profile` | `query_post_execution_showplan` |
| SQL Server 프로파일링 | [Lightweight 프로파일링][3] | 표준 프로파일링 |
| 매개변수 값, 실제 행, 메모리 부여, 병렬 처리 및 문 실행 시간 | 예 | 예 |
| 각 연산자의 CPU 시간, 경과 시간 및 읽기 횟수 | 아니요 | 예 |
| 대기 통계 및 스필 경고 | 아니요 | 예 |
| 오버헤드 | 낮음 | 높음([오버헤드](#overhead) 참조) |

Datadog은 경량 이벤트를 권장합니다. 특정 문제를 조사하기 위해 더 자세한 정보가 필요한 경우(예: 짧은 시간 동안) 상세 이벤트를 사용하세요.

## 시작하기 전에 {#before-you-begin}

이 가이드의 단계를 따르기 전에 [SQL Server][4] 인스턴스에 대한 Database Monitoring을 구성해야 합니다.

지원되는 데이터베이스
: SQL Server 2019 이상, SQL Server 2017 CU14 이상, Azure SQL Database 및 Azure SQL Managed Instance

지원되는 배포
: 자체 호스팅, Amazon RDS, Google Cloud SQL, Azure SQL Database 및 Azure SQL Managed Instance

지원되는 Agent 버전
: 7.87.0+

권한
: Agent는 Database Monitoring 설정에 있는 권한 외에 다른 권한이 필요하지 않습니다. 세션을 만들려면 `ALTER ANY EVENT SESSION` 권한(Azure SQL Database의 경우 `ALTER ANY DATABASE EVENT SESSION`)이 있는 로그인을 사용하세요.

## 오버헤드 {#overhead}

세션이 실행되는 동안 SQL Server는 서버의 모든 문을 프로파일링하여 실제 실행 계획을 생성합니다. 세션의 기간 필터는 캡처되는 실행 계획의 수를 제한하지만 프로파일링 비용은 제한하지 않습니다.

SQL Server 2019, 2022 및 2025에서 Datadog이 테스트한 결과, 세션은 각 문에 다음과 같은 CPU 시간을 추가했습니다. 프로덕션 환경에서 세션을 실행하기 전에 자체 워크로드에서 오버헤드를 측정하세요.

| 이벤트 | 짧은 문 | 30 ms 이상의 문 |
|---|---|---|
| 경량 | 약 0.25 ms 또는 초당 10,000개의 문을 처리할 때 CPU 코어 2 to 2.5개 | 0 to 1% |
| 상세 | 약 0.35 ms | 2 to 4% |

<div class="alert alert-warning">다른 도구의 세션이 오버헤드를 증가시킬 수 있습니다. 서버의 세션이 다음을 사용하는 경우 <code>query_post_execution_showplan</code>, SQL Server는 경량 이벤트에도 표준 프로파일링을 사용합니다.</div>

짧은 문이 많은 바쁜 OLTP 서버의 경우, Datadog은 [정해진 시간대에 세션을 실행할 것](#run-the-session-in-time-windows)을 권장합니다.

## 설정 {#setup}

### 세션 생성 {#create-the-session}

관리자 권한으로 배포용 스크립트를 실행하세요. 세션 이름은 `datadog_query_plans`이어야 하며, 스크립트에 있는 작업이 포함되어야 합니다. `WHERE` 절에서:

- `duration > 1000000`는 1초 이상 실행되는 문을 캡처합니다. (`duration`은 마이크로초 단위입니다.)
- `sqlserver.username <> N'datadog'` Agent 자체 쿼리는 제외합니다. `datadog`를 Agent의 로그인으로 바꾸세요.

상세 이벤트를 사용하려면 스크립트에서 `query_post_execution_plan_profile`을 `query_post_execution_showplan`로 바꾸세요.

**참고**: `datadog_query_completions` 세션에서도 을 사용하는 경우, `TRACK_CAUSALITY = ON`은 각 계획을 동일한 요청의 [쿼리 완료 이벤트][5]에 연결합니다.

{{< tabs >}}
{{% tab "자체 호스팅" %}}

세션은 계획을 SQL Server 로그 디렉터리의 파일에 씁니다.

```sql
CREATE EVENT SESSION datadog_query_plans ON SERVER
ADD EVENT sqlserver.query_post_execution_plan_profile (
    ACTION (sqlserver.database_name, sqlserver.session_id, sqlserver.request_id, sqlserver.username,
            sqlserver.client_app_name, sqlserver.client_hostname, sqlserver.query_hash,
            sqlserver.query_plan_hash, sqlserver.plan_handle, sqlserver.tsql_frame)
    WHERE duration > 1000000 AND sqlserver.username <> N'datadog'
)
ADD TARGET package0.event_file (SET filename = N'datadog_query_plans', max_file_size = 64, max_rollover_files = 4)
WITH (MAX_MEMORY = 8192 KB, EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
      MAX_DISPATCH_LATENCY = 30 SECONDS, TRACK_CAUSALITY = ON, STARTUP_STATE = ON);
GO
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
```

{{% /tab %}}
{{% tab "Amazon RDS" %}}

Extended Events는 Amazon RDS for SQL Server의 Enterprise 및 Standard 에디션에서 사용할 수 있습니다. RDS는 `D:\rdsdbdata\log` 디렉터리의 파일 대상만 허용하며, 세션 메모리를 기본값이 4 MB인 `xe_session_max_memory` 매개변수로 제한합니다. 자세한 내용은 [Using extended events with Amazon RDS for Microsoft SQL Server][1]를 참조하세요.

```sql
CREATE EVENT SESSION datadog_query_plans ON SERVER
ADD EVENT sqlserver.query_post_execution_plan_profile (
    ACTION (sqlserver.database_name, sqlserver.session_id, sqlserver.request_id, sqlserver.username,
            sqlserver.client_app_name, sqlserver.client_hostname, sqlserver.query_hash,
            sqlserver.query_plan_hash, sqlserver.plan_handle, sqlserver.tsql_frame)
    WHERE duration > 1000000 AND sqlserver.username <> N'datadog'
)
ADD TARGET package0.event_file (
    SET filename = N'D:\rdsdbdata\log\datadog_query_plans.xel', max_file_size = 64, max_rollover_files = 4)
WITH (MAX_MEMORY = 4096 KB, EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
      MAX_DISPATCH_LATENCY = 30 SECONDS, TRACK_CAUSALITY = ON, STARTUP_STATE = ON);
GO
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
```

**참고**: 다중 AZ 배포에서 RDS는 세션을 대기 복제본으로 복사하지 않습니다. 장애 조치 후 새 기본 인스턴스에서 세션을 시작하고, 해당 인스턴스에 세션이 없으면 먼저 만드세요.

[1]: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/SQLServer.ExtendedEvents.html
{{% /tab %}}
{{% tab "Google Cloud SQL" %}}

Cloud SQL for SQL Server는 `/var/opt/mssql/xevents/` 디렉터리의 파일 대상만 허용하며, 세션의 메모리, 파일 크기 및 디스패치 대기 시간을 제한합니다. 자세한 내용은 [Analyze database performance with Extended Events][1]를 참조하세요.

```sql
CREATE EVENT SESSION datadog_query_plans ON SERVER
ADD EVENT sqlserver.query_post_execution_plan_profile (
    ACTION (sqlserver.database_name, sqlserver.session_id, sqlserver.request_id, sqlserver.username,
            sqlserver.client_app_name, sqlserver.client_hostname, sqlserver.query_hash,
            sqlserver.query_plan_hash, sqlserver.plan_handle, sqlserver.tsql_frame)
    WHERE duration > 1000000 AND sqlserver.username <> N'datadog'
)
ADD TARGET package0.event_file (
    SET filename = N'/var/opt/mssql/xevents/datadog_query_plans.xel', max_file_size = 64, max_rollover_files = 4)
WITH (MAX_MEMORY = 8192 KB, EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
      MAX_DISPATCH_LATENCY = 30 SECONDS, TRACK_CAUSALITY = ON, STARTUP_STATE = ON);
GO
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
```

**참고**: Cloud SQL은 세션을 기존 읽기 복제본으로 복사하지 않습니다. 읽기 복제본에서 계획을 수집하려면 복제본에 세션을 만드세요.

[1]: https://cloud.google.com/sql/docs/sqlserver/extended-events
{{% /tab %}}
{{% tab "Azure SQL 데이터베이스" %}}

Azure SQL Database에서 세션은 데이터베이스로 범위가 지정됩니다. Agent가 연결되는 각 데이터베이스에 세션을 만드세요.

세션은 계획을 Azure Blob Storage에 쓰거나 메모리에 보관할 수 있습니다. Blob Storage는 더 많은 계획을 보관할 수 있으므로 권장되는 옵션입니다.

#### Azure Blob Storage에 계획 저장 {#write-the-plans-to-azure-blob-storage}

1. [Create an event session with event_file target in Azure Storage][1]에 설명된 대로 이 세션을 위한 스토리지 계정과 컨테이너를 만드세요. Agent가 이름이 `datadog_query_plans`로 시작하는 모든 Blob을 읽으므로 전용 컨테이너를 사용하세요.

2. 데이터베이스에서 컨테이너에 대한 자격 증명을 만드세요. 자격 증명 이름은 후행 슬래시가 없는 컨테이너 URL이어야 합니다. SAS 토큰 또는 서버의 관리 ID를 사용할 수 있습니다:
   - SAS 토큰에는 `Read`, `Write`, `Delete` 및 `List` 권한이 필요하며, IP 주소 제한이 없어야 하고 세션 종료 이후의 만료 날짜가 있어야 합니다.
   - 관리 ID에는 컨테이너에 대한 **Storage Blob Data Contributor** 역할이 필요합니다.

   ```sql
   CREATE DATABASE SCOPED CREDENTIAL [https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>]
   WITH IDENTITY = 'SHARED ACCESS SIGNATURE', SECRET = '<SAS_TOKEN>';
   -- With the managed identity, use: WITH IDENTITY = 'MANAGED IDENTITY';
   ```

3. 세션 생성 및 시작:

   ```sql
   CREATE EVENT SESSION datadog_query_plans ON DATABASE
   ADD EVENT sqlserver.query_post_execution_plan_profile (
       ACTION (sqlserver.database_name, sqlserver.session_id, sqlserver.request_id, sqlserver.username,
               sqlserver.client_app_name, sqlserver.client_hostname, sqlserver.query_hash,
               sqlserver.query_plan_hash, sqlserver.plan_handle, sqlserver.tsql_frame)
       WHERE duration > 1000000 AND sqlserver.username <> N'datadog'
   )
   ADD TARGET package0.event_file (
       SET filename = N'https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>/datadog_query_plans.xel',
           max_file_size = 64)
   WITH (MAX_MEMORY = 8192 KB, EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
         MAX_DISPATCH_LATENCY = 30 SECONDS, TRACK_CAUSALITY = ON, STARTUP_STATE = ON);
   GO
   ALTER EVENT SESSION datadog_query_plans ON DATABASE STATE = START;
   ```

**참고**: SQL Server는 이전 blob을 삭제하지 않습니다. 이를 제거하려면 [Azure Storage 관리 정책][2]을 사용하세요.

#### 계획을 메모리에 유지 {#keep-the-plans-in-memory}

`event_file` 대상 대신 `ring_buffer` 대상을 사용하여 이전 스크립트를 실행합니다.

```sql
ADD TARGET package0.ring_buffer (SET MAX_MEMORY = 4096)
```

링 버퍼는 약 120개의 작은 계획을 보관합니다. 버퍼가 가득 차면 각 새 계획이 가장 오래된 계획을 대체하며, 대체된 계획은 복구할 수 없습니다. Agent가 계획을 읽기 전에 계획이 손실되지 않도록 `WHERE` 절의 기간을 늘려 세션이 더 적은 계획을 캡처하게 하거나, Agent 구성에서 `collection_interval` 값을 낮춰 Agent가 세션을 더 자주 읽게 합니다.

[1]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/targets-for-extended-events-in-sql-server#create-an-event-session-with-event_file-target-in-azure-storage
[2]: https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview
{{% /tab %}}
{{% tab "Azure SQL 관리 인스턴스" %}}

세션은 계획을 Azure Blob Storage에 쓰거나 메모리에 보관할 수 있습니다. Blob Storage는 더 많은 계획을 보관할 수 있으므로 권장되는 옵션입니다.

#### 계획을 Azure Blob Storage에 쓰기 {#write-the-plans-to-azure-blob-storage-1}

1. [Azure Storage에서 event_file 대상이 있는 이벤트 세션 만들기][1]에 설명된 대로 이 세션을 위한 스토리지 계정과 컨테이너를 만듭니다. Agent가 이름이 `datadog_query_plans`로 시작하는 모든 Blob을 읽으므로 전용 컨테이너를 사용합니다.

2. `master` 데이터베이스에서 컨테이너에 대한 자격 증명을 만듭니다. 자격 증명 이름은 후행 슬래시가 없는 컨테이너 URL이어야 합니다. SAS 토큰 또는 관리형 인스턴스의 관리 ID를 사용할 수 있습니다.
   - SAS 토큰에는 `Read`, `Write`, `Delete`, `List` 권한이 필요하며, IP 주소 제한이 없어야 하고, 세션 종료 이후의 만료 날짜가 지정되어야 합니다.
   - 관리 ID에는 컨테이너에 대한 **Storage Blob Data Contributor** 역할이 필요합니다.

   ```sql
   USE master;
   IF NOT EXISTS (SELECT 1 FROM sys.symmetric_keys WHERE name = '##MS_DatabaseMasterKey##')
       CREATE MASTER KEY ENCRYPTION BY PASSWORD = '<PASSWORD>';
   CREATE CREDENTIAL [https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>]
   WITH IDENTITY = 'SHARED ACCESS SIGNATURE', SECRET = '<SAS_TOKEN>';
   -- With the managed identity, use: WITH IDENTITY = 'MANAGED IDENTITY';
   ```

3. 세션 만들기 및 시작:

   ```sql
   CREATE EVENT SESSION datadog_query_plans ON SERVER
   ADD EVENT sqlserver.query_post_execution_plan_profile (
       ACTION (sqlserver.database_name, sqlserver.session_id, sqlserver.request_id, sqlserver.username,
               sqlserver.client_app_name, sqlserver.client_hostname, sqlserver.query_hash,
               sqlserver.query_plan_hash, sqlserver.plan_handle, sqlserver.tsql_frame)
       WHERE duration > 1000000 AND sqlserver.username <> N'datadog'
   )
   ADD TARGET package0.event_file (
       SET filename = N'https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>/datadog_query_plans.xel',
           max_file_size = 64)
   WITH (MAX_MEMORY = 8192 KB, EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
         MAX_DISPATCH_LATENCY = 30 SECONDS, TRACK_CAUSALITY = ON, STARTUP_STATE = ON);
   GO
   ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
   ```

**참고**: SQL Server는 이전 blob을 삭제하지 않습니다. 이를 제거하려면 [Azure Storage 관리 정책][2]을 사용합니다.

#### 계획을 메모리에 유지 {#keep-the-plans-in-memory-1}

`event_file` 대상 대신 `ring_buffer` 대상을 사용하여 이전 스크립트를 실행합니다.

```sql
ADD TARGET package0.ring_buffer (SET MAX_MEMORY = 4096)
```

링 버퍼는 약 120개의 작은 계획을 보관합니다. 버퍼가 가득 차면 각 새 계획이 가장 오래된 계획을 대체하며, 대체된 계획은 복구할 수 없습니다. Agent가 계획을 읽기 전에 계획이 손실되지 않도록 `WHERE` 절의 기간을 늘려 세션이 더 적은 계획을 캡처하게 하거나, Agent 구성에서 `collection_interval` 값을 낮춰 Agent가 세션을 더 자주 읽게 합니다.

[1]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/targets-for-extended-events-in-sql-server#create-an-event-session-with-event_file-target-in-azure-storage
[2]: https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview
{{% /tab %}}
{{< /tabs >}}

### Agent 구성 {#configure-the-agent}

Datadog Agent 구성에서 `sqlserver.d/conf.yaml`의 `collect_xe` 아래에 있는 `query_plans`을 활성화한 다음 [Agent 다시 시작][7]을 수행합니다. 사용 가능한 모든 구성 옵션은 [샘플 conf.yaml.example][6]을 참조하세요.

```yaml
instances:
  - dbm: true
    host: '<HOSTNAME>,<PORT>'
    # ...
    collect_xe:
      query_plans:
        enabled: true
```

`collect_xe.query_plans` 아래에서 다음 옵션을 설정할 수도 있습니다.

| 옵션 | 설명 | 기본값 |
|---|---|---|
| `collection_interval` | Agent가 세션을 읽는 빈도(초 단위)입니다. | `10` |
| `max_events` | 각 수집 시 Agent가 읽는 최대 이벤트 수입니다. | `1000` |
| `samples_per_hour_per_query` | 각 쿼리 및 계획 형태에 대해 시간당 수집되는 최대 계획 수입니다. | `4` |
| `max_plan_size_bytes` | 이 크기보다 큰 계획은 건너뜁니다. | `1000000` |

**참고**: 첫 번째 수집 시, Agent는 세션의 가장 최신 계획부터 시작합니다. Agent가 시작되기 전에 캡처된 계획은 전송되지 않습니다.

### 시간 창에서 세션 실행 {#run-the-session-in-time-windows}

오버헤드를 제한하려면 문제를 조사하는 동안이나 사용량이 적은 시간대와 같이 특정 시간에만 세션을 실행할 수 있습니다. `STARTUP_STATE = OFF`을 사용하여 세션을 만든 다음, 다음 명령으로 세션을 시작하고 중지합니다. SQL Server Agent 작업을 사용하여 이러한 명령의 실행을 예약할 수 있습니다.

```sql
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = STOP;
```

Azure SQL Database에서는 `ON SERVER` 대신 `ON DATABASE`을 사용합니다. `ring_buffer` 대상이 있는 세션을 중지하면 해당 세션이 보유한 계획이 삭제됩니다. 세션이 중지된 동안 Agent는 세션이 누락되었다고 보고합니다.

**참고**: SQL Server 2017에서 세션을 시작하고 중지하면 경량 프로파일링이 켜지고 꺼집니다. 자주 수행하는 경우, Microsoft는 전체 서버에 대해 이를 유지하기 위해 [추적 플래그 7412][8]를 사용할 것을 권장합니다.

세션을 제거하려면 `DROP EVENT SESSION datadog_query_plans ON SERVER;`을 실행합니다.

## 데이터 프라이버시 {#data-privacy}

Agent는 각 계획의 값을 전송하기 전에 매개변수 값과 문 텍스트를 포함하여 난독화합니다. [`collect_raw_query_statement`][9]을 활성화하면 Agent가 각 계획의 원본 복사본도 전송합니다. **Database Monitoring Parameterized Queries Read** [권한][10]이 있는 사용자만 원본 계획을 볼 수 있습니다.

세션의 파일과 Blob에는 원본 값이 포함된 계획이 들어 있으므로 이에 대한 액세스를 제한합니다.

## API를 사용하여 실제 계획 쿼리 {#query-real-plans-with-the-api}

실제 계획은 `@db.plan.type:real` 속성이 있는 계획 이벤트입니다. 예를 들어 쿼리의 실제 계획을 검색하려면 `dbm_type:plan @db.plan.type:real @db.query_signature:<QUERY_SIGNATURE>`을 검색합니다. 자세한 내용은 [Database Monitoring API로 애플리케이션 빌드][11]를 참조하세요.

가장 유용한 속성은 다음과 같습니다.

| 속성 | 설명 |
|-----------|-------------|
| `@db.plan.source` | 계획을 캡처한 XE 이벤트: `xe_query_post_execution_plan_profile` 또는 `xe_query_post_execution_showplan`. |
| `@db.plan.definition` | 실행의 난독화된 계획 XML입니다. |
| `@db.plan.signature` | 쿼리 계획 해시입니다. 동일한 계획 형태의 예상 계획은 동일한 서명을 가집니다. |
| `@db.query_signature` | 쿼리 서명으로, [쿼리 메트릭][1]과 동일합니다. |
| `@db.statement` | 난독화된 문입니다. |
| `@db.plan.collection_errors` | `statement_text_unavailable` Agent가 계획을 읽기 전에 문이 계획 캐시에서 제거된 경우입니다. |
| `@sqlserver.query_start`, `@sqlserver.duration_ms` | 실행의 시작 시간 및 경과 시간(밀리초 단위)입니다. |
| `@sqlserver.cpu_time` | 실행의 CPU 시간(마이크로초 단위)입니다. |
| `@sqlserver.dop` | 실제 병렬 처리 수준입니다. |
| `@sqlserver.granted_memory_kb`, `@sqlserver.used_memory_kb` | 문에 할당된 메모리와 문이 사용한 메모리입니다. |
| `@sqlserver.database_name`, `@sqlserver.username`, `@sqlserver.client_app_name` | 실행의 데이터베이스, 사용자 및 애플리케이션입니다. |

## 문제 해결 {#troubleshooting}

Agent는 각 수집 시 세션을 확인합니다. Agent의 [`diagnose` 명령][12]을 실행할 수도 있으며, 이는 `query-plans-xe-session` 진단으로 세션을 확인합니다.

| 문제 | Agent 보고 내용 | 해결 방법 |
|---|---|---|
| 세션이 존재하지 않거나 중지되었습니다. | 이 페이지에 대한 링크와 `query_plans_xe_session_missing` 상태 이벤트가 포함된 Agent 로그의 경고입니다. | [세션을 만들](#create-the-session)거나 시작합니다. Azure SQL Database에서는 Agent가 연결하는 데이터베이스에 세션을 만듭니다. [시간 창](#run-the-session-in-time-windows) 세션이 중지된 동안 이 경고가 발생하는 것은 예상된 동작입니다. |
| 세션에 `event_file` 또는 `ring_buffer` 대상이 없습니다. | `query_plans_xe_target_unsupported` 상태 이벤트입니다. | 세션을 삭제하고 배포용 스크립트를 사용하여 다시 만듭니다. |
| 세션이 지원되는 이벤트를 사용하지 않습니다. | `diagnose` 명령에서 발생한 경고입니다. | 세션을 삭제하고 두 이벤트 중 하나를 사용하여 다시 만듭니다. |
이벤트나 작업이 존재하지 않아 | `CREATE EVENT SESSION`이 실패합니다. | | SQL Server 버전을 확인합니다. 경량 이벤트에는 SQL Server 2019 이상 또는 SQL Server 2017 CU14 이상이 필요합니다. |

### 일부 실행의 계획 누락 {#plans-are-missing-for-some-executions}

세션은 `WHERE` 절과 일치하는 실행만 캡처합니다. `ring_buffer` 대상을 사용하면 Agent가 두 번 읽는 사이에 계획이 손실될 수도 있습니다. 또한 Agent는 다음을 건너뜁니다.

- 쿼리와 계획 형태에 대한 `samples_per_hour_per_query` 제한을 초과하는 계획
- 크기가 `max_plan_size_bytes`보다 크거나 단일 수집에서 계획의 총 크기가 약 64 MB를 초과하는 계획
- 런타임 통계가 없는 계획
- SQL Server가 문을 컴파일하는 동안 실행하는 통계 업데이트의 계획

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/database_monitoring/query_metrics/
[2]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/extended-events
[3]: https://learn.microsoft.com/en-us/sql/relational-databases/performance/query-profiling-infrastructure
[4]: /ko/database_monitoring/setup_sql_server/
[5]: /ko/database_monitoring/guide/sql_extended_events/
[6]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[7]: /ko/agent/configuration/agent-commands/#restart-the-agent
[8]: https://learn.microsoft.com/en-us/sql/t-sql/database-console-commands/dbcc-traceon-trace-flags-transact-sql
[9]: /ko/database_monitoring/guide/parameterized_queries/
[10]: /ko/account_management/rbac/permissions/#database-monitoring
[11]: /ko/database_monitoring/guide/build_apps_with_dbm_api/
[12]: /ko/agent/configuration/agent-commands/#other-commands
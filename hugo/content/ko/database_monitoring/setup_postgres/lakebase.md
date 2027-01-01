---
description: Databricks Lakebase에서 Postgres용 Database Monitoring을 설치하고 구성합니다.
further_reading:
- link: /integrations/postgres/
  tag: 설명서
  text: 기본 Postgres 통합
- link: /database_monitoring/setup_postgres/selfhosted/
  tag: 설명서
  text: 자체 호스팅 Postgres에서 Database Monitoring 설정
- link: https://docs.databricks.com/aws/en/oltp/projects/compatibility
  tag: 외부 사이트
  text: Databricks Lakebase Postgres 호환성
title: Databricks Lakebase용 Database Monitoring 설정
---
Database Monitoring은 쿼리 메트릭, 쿼리 샘플, 계획 설명, 데이터베이스 상태, 대체 작동 및 이벤트를 노출하여 Postgres 데이터베이스에 대한 심층적인 가시성을 제공합니다.

Agent는 읽기 전용 사용자로 로그인하여 데이터베이스에서 직접 텔레메트리를 수집합니다. [Databricks Lakebase][1] 데이터베이스에서 Database Monitoring을 활성화하려면 다음 설정을 수행하세요.

1. [Lakebase 제한 사항 검토](#limitations-on-lakebase)
1. [Agent에 데이터베이스 액세스 권한 부여](#grant-the-agent-access)
1. [Agent 설치 및 구성](#install-the-agent)

## 시작하기 전에 {#before-you-begin}

지원되는 PostgreSQL 버전
: 18

지원되는 Agent 버전
: 7.85.0+

성능 영향
: Database Monitoring을 위한 기본 Agent 구성은 보수적이지만, 수집 간격 및 쿼리 샘플링 비율과 같은 구성을 조정하여 환경에 맞게 최적화할 수 있습니다. 대부분의 워크로드에서 Agent는 데이터베이스 쿼리 실행 시간의 1% 미만, CPU 사용량의 1% 미만을 차지합니다. <br/><br/>
Database Monitoring은 기본 Agent 위에서 실행되는 통합 기능입니다([벤치마크 참조][2]).

프록시, 로드 밸런서 및 연결 풀러
: Datadog Agent는 모니터링 대상 호스트에 직접 연결되어야 합니다. Agent의 연결 대상을 연결 풀러 엔드포인트가 아닌 Lakebase 컴퓨팅 엔드포인트로 설정합니다. Agent가 실행 중에 다른 호스트로 연결을 전환하는 경우, 서로 다른 두 호스트의 통계 차이를 계산하게 되어 부정확한 메트릭이 생성됩니다.

데이터 보안 고려 사항
: Agent가 데이터베이스에서 수집하는 데이터와 이를 안전하게 보호하는 방법에 대해서는 [민감한 정보][3]를 참조하세요.

## Lakebase 제한 사항 {#limitations-on-lakebase}

Lakebase는 `superuser` 연결, 인스턴스 수준 매개변수 변경, 호스트 액세스 또는 Postgres 로그에 대한 액세스를 허용하지 않습니다. 자세한 내용은 Databricks [Lakebase 호환성][4] 문서를 참조하세요. 결과적으로 Database Monitoring이 사용하는 다음 Postgres 설정 및 기능은 변경하거나 활성화할 수 없으며, 관련 데이터가 제한되거나 사용할 수 없습니다.

| 설정 또는 기능 | Lakebase에서의 값 | Datadog에서의 영향 |
| --- | --- | --- |
| `track_activity_query_size` | `1024` | 1,024바이트보다 긴 쿼리 텍스트는 쿼리 샘플 및 활성 세션에서 잘리며, Agent는 잘린 쿼리에 대한 실행 계획을 수집할 수 없습니다. |
| `track_io_timing` | `off` | I/O 타이밍 메트릭(`postgresql.blk_read_time`, `postgresql.blk_write_time`, `postgresql.io.*_time` 등)은 항상 `0`입니다. 쿼리 메트릭에는 쿼리별 블록 읽기 및 쓰기 시간이 포함되지 않습니다. |
| `track_functions` | `none` | 함수 메트릭(`postgresql.function.*`)은 수집되지 않습니다. |
| `pg_stat_statements.track` | `top` | 함수 및 저장 프로시저 내에서 실행되는 문은 쿼리 메트릭에서 별도로 추적되지 않습니다. |
| `pg_stat_statements.max` | `5000` | 가장 적게 사용된 쿼리가 제거되기 전에 추적되는 고유 정규화 쿼리 수가 더 적습니다. |
| `pg_stat_statements.track_utility` | `on` | `SHOW`와 같은 유틸리티 명령은 쿼리 메트릭에 나타납니다. [쿼리 통계에서 Agent의 비밀번호 지우기](#clear-the-agents-password-from-query-statistics)를 참조하세요. |
| `pg_buffercache` 확장 | 설치할 수 없음 | 버퍼 캐시 메트릭(`postgresql.buffercache.*`)은 수집되지 않습니다. |
| `data_checksums` | `off` | `postgresql.checksums.checksum_failures` 항목은 수집되지 않습니다. `postgresql.checksums.enabled` 항목이 보고됩니다. |
| `pg_stat_replication` 주 서버에서 | 행 없음 | 주 서버 측 복제 메트릭(`postgresql.replication.*`)은 수집되지 않습니다. `postgresql.replication_delay`, `postgresql.replication_delay_bytes`, `postgresql.wal_receiver.*` 등의 복제본 측 메트릭은 수집됩니다. |
| Postgres 로그 | 액세스할 수 없음 | [로그 수집][5] 및 [`auto_explain` 계획 수집][6]은 사용할 수 없습니다. |

`shared_preload_libraries`에는 Lakebase에서 이미 `pg_stat_statements` 항목이 포함되어 있으므로 서버 매개변수를 변경하거나 서버를 다시 시작할 필요가 없습니다.

**참고**: Lakebase는 컴퓨팅이 0으로 축소되거나 다시 시작될 때 쿼리 통계를 보존하지 않습니다.

## Agent에 액세스 권한 부여 {#grant-the-agent-access}

Datadog Agent가 통계와 쿼리를 수집하려면 데이터베이스에 읽기 전용 액세스가 필요합니다.

**주** (읽기-쓰기) 컴퓨팅에서 다음 SQL 명령을 실행합니다. Databricks ID를 사용하여 Lakebase 프로젝트 소유자로 `databricks_postgres` 데이터베이스에 연결합니다. 프로젝트 소유자는 Postgres `superuser`가 아니지만, 이 명령에 필요한 권한을 가지고 있습니다.

Postgres 자체 암호를 사용하여 `datadog` 사용자를 만듭니다.

```SQL
CREATE USER datadog WITH password '<PASSWORD>';
ALTER ROLE datadog INHERIT;
```

**참고**: Agent는 약 1시간 후에 만료되는 Databricks OAuth 토큰으로 인증할 수 없습니다. `datadog` 사용자는 Postgres 자체 암호를 사용해야 합니다. Lakebase는 사전 해시된 SCRAM-SHA-256 검증자가 아닌 일반 텍스트로 된 암호만 허용합니다.

모니터링하려는 **모든 데이터베이스**에 다음 스키마를 만듭니다.

```SQL
CREATE SCHEMA datadog;
GRANT USAGE ON SCHEMA datadog TO datadog;
GRANT USAGE ON SCHEMA public TO datadog;
GRANT pg_monitor TO datadog;
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

Lakebase가 `postgres` 데이터베이스를 관리하므로 해당 데이터베이스에 개체를 만들 수 없습니다. `postgres` 데이터베이스를 건너뛰고 [Agent 구성](#install-the-agent)에서 제외합니다.

<div class="alert alert-info">데이터 수집 또는 추가 테이블 쿼리가 필요한 Custom Metrics의 경우, 해당 테이블에 대한 <code>SELECT</code> 권한을 <code>datadog</code> 있습니다. 예시: <code>grant SELECT on &lt;TABLE_NAME&gt; to datadog;</code>자세한 내용은 <a href="https://docs.datadoghq.com/integrations/faq/postgres-custom-metric-collection-explained/">PostgreSQL Custom Metrics 수집</a>을 참조하세요. </div>

### 쿼리 통계에서 Agent의 암호 지우기 {#clear-the-agents-password-from-query-statistics}

Lakebase에서 `pg_stat_statements.track_utility` 항목은 항상 `on` 값이므로, `pg_stat_statements` 항목은 일반 텍스트 암호를 포함한 `CREATE USER` 문의 텍스트를 저장합니다. `pg_monitor`을 부여받은 역할을 포함하여 `pg_read_all_stats`을 가진 모든 역할은 이를 읽을 수 있습니다.

`datadog` 사용자를 생성한 후와 이후 암호를 변경할 때마다 프로젝트 소유자로 다음 명령을 실행하여 해당 항목을 제거합니다.

```SQL
SELECT pg_stat_statements_reset(0, 0, queryid)
FROM pg_stat_statements
WHERE query ~* '^\s*(CREATE|ALTER)\s+(ROLE|USER)\s+"?datadog"?\s.*PASSWORD';
```

이렇게 하면 해당 문에 대한 통계만 제거됩니다.

<div class="alert alert-warning">활성화하면 <code>collect_raw_query_statement</code>, Agent가 암호 변경 문이 실행되는 동안 해당 문을 샘플링하면 암호 변경 문의 원본 텍스트를 캡처할 수 있습니다. 지우기 <code>pg_stat_statements</code> 는 이를 방지하지 않습니다.</div>

### Explain Plan 함수 생성 {#create-the-explain-plan-function}

Agent가 Explain Plan을 수집할 수 있도록 다음 함수를 **모든 데이터베이스에** 생성합니다.

```SQL
CREATE OR REPLACE FUNCTION datadog.explain_statement(
   l_query TEXT,
   OUT explain JSON
)
RETURNS SETOF JSON AS
$$
DECLARE
curs REFCURSOR;
plan JSON;

BEGIN
   SET TRANSACTION READ ONLY;

   OPEN curs FOR EXECUTE pg_catalog.concat('EXPLAIN (FORMAT JSON) ', l_query);
   FETCH curs INTO plan;
   CLOSE curs;
   RETURN QUERY SELECT plan;
END;
$$
LANGUAGE 'plpgsql'
RETURNS NULL ON NULL INPUT
SECURITY DEFINER;
```

### 열 통계 함수 생성{#create-the-column-statistics-function}

Agent가 `pg_stats`에서 표의 열 수준 통계를 수집할 수 있도록 다음 함수를 **모든 데이터베이스에** 생성합니다.

```SQL
CREATE OR REPLACE FUNCTION datadog.column_statistics()
RETURNS TABLE (
    schemaname name, tablename name, attname name,
    n_distinct real, avg_width integer, null_frac real,
    inherited boolean, correlation real, most_common_freqs real[]
) AS
$$ SELECT schemaname, tablename, attname, n_distinct, avg_width, null_frac,
          inherited, correlation, most_common_freqs
          FROM pg_catalog.pg_stats
          WHERE schemaname NOT IN ('pg_catalog', 'information_schema'); $$
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, pg_temp;
```

튜닝 옵션은 [고급 구성][7]을 참조하세요.

### 비밀번호 안전하게 저장 {#securely-store-your-password}
{{% dbm-secret %}}

### 데이터베이스 권한 확인 {#verify-database-permissions}

권한이 올바르게 설정되었는지 확인하려면 다음 명령을 실행하여 Agent 사용자가 데이터베이스에 연결하고 코어 테이블을 읽을 수 있는지 확인하세요.

```shell
psql "host=<LAKEBASE_HOST> dbname=databricks_postgres user=datadog sslmode=require" -A \
  -c "select * from pg_stat_database limit 1;" \
  && echo -e "\e[0;32mPostgres connection - OK\e[0m" \
  || echo -e "\e[0;31mCannot connect to Postgres\e[0m"
psql "host=<LAKEBASE_HOST> dbname=databricks_postgres user=datadog sslmode=require" -A \
  -c "select * from pg_stat_activity limit 1;" \
  && echo -e "\e[0;32mPostgres pg_stat_activity read OK\e[0m" \
  || echo -e "\e[0;31mCannot read from pg_stat_activity\e[0m"
psql "host=<LAKEBASE_HOST> dbname=databricks_postgres user=datadog sslmode=require" -A \
  -c "select * from pg_stat_statements limit 1;" \
  && echo -e "\e[0;32mPostgres pg_stat_statements read OK\e[0m" \
  || echo -e "\e[0;31mCannot read from pg_stat_statements\e[0m"
```

암호를 입력하라는 메시지가 표시되면 `datadog` 사용자를 생성할 때 입력한 암호를 사용합니다.

## Agent 설치 {#install-the-agent}

Datadog Agent를 설치하면 Postgres용 Database Monitoring에 필요한 Postgres 검사도 함께 설치됩니다. Lakebase 컴퓨팅 엔드포인트에 연결할 수 있는 호스트에 Agent를 설치합니다. 아직 Agent를 설치하지 않았다면 [Agent 설치 지침][8]을 참조하세요.

Agent의 `conf.d/postgres.d/conf.yaml` 파일을 편집하여 Lakebase 컴퓨팅을 가리키도록 합니다. 구성 옵션의 전체 목록은 [샘플 postgres.d/conf.yaml][9]을 참조하세요.

```yaml
init_config:
instances:
  - dbm: true
    host: '<LAKEBASE_HOST>'
    port: 5432
    username: datadog
    password: 'ENC[datadog_user_database_password]'
    dbname: databricks_postgres
    ## Lakebase requires TLS.
    ssl: require
    ## Exclude the Databricks-managed `postgres` database.
    collect_default_database: false
    ignore_databases:
      - template%
      - postgres
    database_autodiscovery:
      enabled: true
      exclude:
        - '^postgres$'
    collect_column_statistics:
      enabled: true
```

Lakebase 프로젝트의 연결 세부 정보에서 확인할 수 있는 Lakebase 컴퓨팅 엔드포인트의 호스트 이름으로 `<LAKEBASE_HOST>` 값을 바꿉니다.

구성에는 다음 Lakebase 관련 설정이 필요합니다:

`ssl: require`
: Lakebase는 TLS 연결이 필요합니다.

`collect_default_database`, `ignore_databases` 및 `database_autodiscovery.exclude`
: Lakebase는 `postgres` 데이터베이스를 관리합니다. `datadog` 스키마나 그 안에 함수를 생성할 수 없으므로 해당 데이터베이스에서 실행 계획 생성이 실패합니다. 제외하려면 세 가지 옵션을 모두 설정합니다. `collect_default_database`의 값은 `false`이어야 합니다. `true`인 경우 Agent가 `ignore_databases`에서 `postgres` 항목을 제거하기 때문입니다.

**참고**: 비밀번호에 특수 문자가 포함된 경우, 작은 따옴표로 묶어 입력하세요.

변경 사항을 적용하려면 [Agent를 재시작][10]하세요.

### 읽기 복제본 모니터링{#monitor-read-replicas}

Lakebase 읽기 복제본을 모니터링하려면 주 컴퓨팅과 동일한 설정을 사용하여 복제본의 컴퓨팅 엔드포인트를 `host` 값으로 지정하고 `conf.yaml`에 별도의 인스턴스를 추가합니다. 복제본에서 설정 SQL 명령을 실행할 필요는 없습니다.

### Agent 설정 확인 {#verify-agent-setup}

[Agent의 상태 하위 명령을 실행][11]하고 Checks 섹션에서 `postgres`를 찾습니다. [Databases][12] 페이지에서 시작할 수도 있습니다.

## 문제 해결 {#troubleshooting}

설명한 대로 통합 및 Agent를 설치하고 구성했음에도 예상대로 작동하지 않는 경우 [문제 해결][13]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.databricks.com/aws/en/oltp/
[2]: /ko/database_monitoring/agent_integration_overhead/?tab=postgres
[3]: /ko/database_monitoring/data_collected/#sensitive-information
[4]: https://docs.databricks.com/aws/en/oltp/projects/compatibility
[5]: /ko/database_monitoring/setup_postgres/selfhosted/#collecting-logs-optional
[6]: /ko/database_monitoring/setup_postgres/selfhosted/#collecting-plans-with-auto_explain-optional
[7]: /ko/database_monitoring/setup_postgres/advanced_configuration/#configuring-column-statistics-collection
[8]: https://app.datadoghq.com/account/settings/agent/latest
[9]: https://github.com/DataDog/integrations-core/blob/master/postgres/datadog_checks/postgres/data/conf.yaml.example
[10]: /ko/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[11]: /ko/agent/configuration/agent-commands/#agent-status-and-information
[12]: https://app.datadoghq.com/databases
[13]: /ko/database_monitoring/troubleshooting/?tab=postgres
---
aliases:
- /ko/database_monitoring/setup_postgres/rds/quick_install
description: Amazon RDS에서 Postgres용 Database Monitoring을 설치하고 설정합니다.
further_reading:
- link: /integrations/postgres/
  tag: 설명서
  text: 기본 Postgres 통합
- link: /database_monitoring/guide/rds_autodiscovery
  tag: 설명서
  text: RDS용 Autodiscovery
- link: /database_monitoring/guide/parameterized_queries/
  tag: 설명서
  text: SQL 쿼리 파라미터 값 캡처
- link: https://www.datadoghq.com/architecture/dbm-quick-install-aws-rds-postgres/
  tag: 아키텍처 센터
  text: AWS RDS용 Datadog DBM 빠른 설치
title: Amazon RDS 관리형 Postgres에서 Database Monitoring 설정
---
Database Monitoring은 쿼리 메트릭, 쿼리 샘플, 계획 설명, 데이터베이스 상태, 대체 작동 및 이벤트를 노출하여 Postgres 데이터베이스에 대한 심층적인 가시성을 제공합니다.

<div class="alert alert-info">

경량 RDS 인스턴스에 Database Monitoring을 구성 중이거나 제품을 처음 사용하는 경우 Quick Install로 시작하세요. 다음과 같은 경우에 가장 적합합니다.

- 소수의 RDS for PostgreSQL 인스턴스를 모니터링하는 경우(예: 약 20개 이하)
- Datadog이 사용자를 대신하여 Agent를 배포하고 유지 관리하기를 원하는 경우
- 사용자 지정 설정 없이 즉시 작동하는 모니터링을 원하는 경우

그렇지 않으면 [표준 설치](#standard-installation)로 건너뛰세요.

</div>

## Quick Install {#quick-install}

Quick Install을 사용하면 몇 가지 옵션을 지정하고 Datadog이 CloudFormation 템플릿을 생성합니다. 이 템플릿은 모니터링을 위해 인스턴스를 구성하고 Amazon ECS를 사용하여 권장 Database Monitoring 구성으로 Agent를 배포합니다.

### 전제 조건 {#prerequisites}

- 인스턴스의 VPC에서 들어오는 연결과 인터넷으로 나가는 연결을 허용하는 방식으로 인스턴스에 보안 그룹을 구성해야 합니다.
- RDS 인스턴스의 관리자 액세스 권한을 가진 사용자 이름과 암호는 AWS Secrets Manager 내 AWS Secret에 저장해야 합니다. 이 보안 암호의 Amazon Resource Name(ARN)을 기록해 둡니다. Datadog은 설정 및 운영 중에 자격 증명에 액세스하기 위해 이를 사용합니다.

<div class="alert alert-info">Datadog은 관리자 자격 증명을 저장하지 않습니다. 이 자격 증명은 Agent 연결을 위해 일시적으로 사용되며, 프로세스 완료 후에는 데이터를 보관하지 않습니다.</div>

### Agent 설치 {#install-the-agent}

1. [Database Monitoring Setup][19] 페이지로 이동합니다.
1. {{< ui >}}Unmonitored Hosts{{< /ui >}} 탭에서 Agent를 설치하려는 RDS 인스턴스의 {{< ui >}}Add Agent{{< /ui >}}를 클릭합니다.
1. 계정 및 리전에 ECS 클러스터를 설치하지 않은 경우 {{< ui >}}Create Cluster{{< /ui >}}를 클릭합니다.
1. {{< ui >}}Security Group{{< /ui >}} 드롭다운 목록에서 보안 그룹을 선택합니다.
1. {{< ui >}}Select API Key{{< /ui >}}를 클릭하고 목록에서 API 키를 선택한 다음 {{< ui >}}Use API Key{{< /ui >}}를 클릭합니다.
1. {{< ui >}}Launch CloudFormation Stack in AWS Console{{< /ui >}}를 클릭합니다. 새 페이지가 열리고 AWS CloudFormation 화면이 표시됩니다. 제공된 CloudFormation 템플릿을 사용하여 스택을 생성합니다. 이 템플릿은 RDS 인스턴스 모니터링을 위한 Agent 배포에 필요한 구성을 포함하고 있습니다.

## 표준 설치 {#standard-installation}

Agent를 직접 설치하고 관리하려면 다음 단계를 완료합니다. Agent는 읽기 전용 사용자로 로그인하여 데이터베이스에서 직접 텔레메트리를 수집합니다.

1. [AWS 통합 구성](#configure-the-aws-integration)
1. [데이터베이스 파라미터 구성](#configure-postgres-settings)
1. [Agent에 데이터베이스 액세스 권한 부여](#grant-the-agent-access)
1. [Agent 설치 및 구성](#install-and-configure-the-agent)
1. [RDS 통합 설치](#install-the-rds-integration)

### 시작하기 전에 {#before-you-begin}

지원되는 PostgreSQL 버전
: 9.6, 10, 11, 12, 13, 14, 15, 16, 17, 18

지원되는 Agent 버전
: 7.36.1 이상

성능 영향
: Database Monitoring을 위한 기본 Agent 구성은 보수적이지만, 수집 간격 및 쿼리 샘플링 비율과 같은 구성을 조정하여 환경에 맞게 최적화할 수 있습니다. 대부분의 워크로드에서 Agent는 데이터베이스 쿼리 실행 시간의 1% 미만, CPU 사용량의 1% 미만을 차지합니다. <br/><br/>
Database Monitoring은 기본 Agent 위에서 실행되는 통합 기능입니다([벤치마크 참조][1]).

프록시, 로드 밸런서 및 연결 풀러
: Datadog Agent는 모니터링 대상 호스트에 직접 연결되어야 합니다. 자체 호스팅 데이터베이스의 경우 `127.0.0.1` 또는 소켓을 사용하세요. Agent는 프록시, 로드 밸런서, `pgbouncer`와 같은 연결 풀러를 통해 데이터베이스에 연결해서는 안 됩니다. Agent가 실행 중에 다른 호스트로 연결을 전환하는 경우(예: 장애 조치, 로드 밸런싱 등), 서로 다른 두 호스트의 통계 차이를 계산하게 되어 부정확한 메트릭이 생성됩니다.

데이터 보안 고려사항
: Agent가 데이터베이스에서 수집하는 데이터와 이를 안전하게 보호하는 방법에 대해서는 [민감한 정보][2]를 참조하세요.

### AWS 통합 구성 {#configure-the-aws-integration}

[Amazon Web Services 통합 타일][3]의 {{< ui >}}Resource Collection{{< /ui >}} 섹션에서 {{< ui >}}Resource Collection{{< /ui >}}을 활성화합니다.

### Postgres 설정 구성 {#configure-postgres-settings}

다음 [파라미터][4]를 [DB 파라미터 그룹][5]에서 구성한 후 설정이 적용되도록 **서버를 재시작**하세요. 이러한 파라미터에 대한 자세한 내용은 [Postgres 설명서][6]를 참조하세요.

**필수 파라미터**

| 매개변수 | 값 | 설명 |
| --- | --- | --- |
| `shared_preload_libraries` | `pg_stat_statements` | `postgresql.queries.*` 메트릭에 필요합니다. [pg_stat_statements][6] 확장을 사용하여 쿼리 메트릭 수집을 활성화합니다. |
| `track_activity_query_size` | `4096` | 더 긴 쿼리 수집에 필요합니다. `pg_stat_activity` 내 SQL 텍스트 크기를 증가시킵니다. 기본값을 유지하면 `1024`자를 초과하는 쿼리는 수집되지 않습니다. |

**선택적 파라미터**

| 매개변수 | 값 | 설명 |
| --- | --- | --- |
| `pg_stat_statements.track` | `ALL` | 저장 프로시저 및 함수 내에서 명령문 추적을 활성화합니다. |
| `pg_stat_statements.max` | `10000` | `pg_stat_statements`에서 추적되는 정규화된 쿼리 수를 증가시킵니다. 다양한 클라이언트에서 많은 종류의 쿼리가 실행되는 고트래픽 데이터베이스에 권장됩니다. |
| `pg_stat_statements.track_utility` | `off` | PREPARE 및 EXPLAIN과 같은 유틸리티 명령을 비활성화합니다. 이 값을 `off`로 설정하면 SELECT, UPDATE, DELETE와 같은 쿼리만 추적됩니다. |
| `track_io_timing` | `on` | 쿼리에 대한 블록 읽기 및 쓰기 시간 수집을 활성화합니다. |

#### 활성화 `auto_explain` (선택 사항) {#enable-auto-explain-optional}

기본적으로 Agent는 실행 중인 쿼리의 일부 샘플에 대해서만 [`EXPLAIN`][15] 계획을 수집합니다. 이 계획들은 일반적인 수준의 정보만 제공하며, 특히 애플리케이션 코드에서 준비된 문을 사용할 때 더욱 그렇습니다.

모든 쿼리에서 가져온 전체 `EXPLAIN ANALYZE` 계획을 수집하려면 주요 제공업체에서 제공되는 PostgreSQL에 번들로 포함된 자사 확장 기능인 [`auto_explain`][16]을 사용해야 합니다. _`auto_explain` 수집_을 사용하려면 먼저 로그 수집을 활성화해야 합니다.

<div class="alert alert-danger">
<strong>중요:</strong> <code>auto_explain</code> 은 민감한 애플리케이션 데이터를 포함할 수 있는 로그 라인을 생성하며, 이는 난독화되지 않은 SQL의 원시 값과 유사합니다. <a href="/account_management/rbac/permissions/#database-monitoring"><code>dbm_parameterized_queries_read</code></a> 권한을 사용하여 결과 계획에 대한 접근을 제어하세요. 로그 라인은 Datadog 조직의 모든 사용자에게 표시되므로, 로그 라인 자체의 가시성을 제한하려면 <a href="/logs/guide/logs-rbac">로그용 RBAC</a>도 구성하세요. Datadog은 민감한 정보를 효과적으로 보호하기 위해 두 권한을 모두 사용하는 것을 권장합니다.
</div>

1. `auto_explain` 설정을 구성합니다. 로그 형식은 _반드시_ `json`여야 하지만, 다른 설정은 애플리케이션에 따라 달라질 수 있습니다. 아래 예시는 버퍼 정보는 포함하지만 (오버헤드가 있을 수 있는) 타이밍은 생략하는 조건으로 1초 이상 걸리는 모든 쿼리에 대한 `EXPLAIN ANALYZE` 계획을 기록합니다.

| 매개변수 | 값 | 설명 |
| --- | --- | --- |
| `shared_preload_libraries`      | `pg_stat_statements,auto_explain` | 자동 `EXPLAIN ANALYZE` | 활성화
| `auto_explain.log_format`       | `json` | 기계 판독 가능한 계획 생성 |
| `auto_explain.log_min_duration` | `1000` | 쿼리가 1초를 초과할 때마다 계획 기록 |
| `auto_explain.log_analyze`      | `on` | `EXPLAIN` | 형태의 `ANALYZE` 사용
| `auto_explain.log_buffers`      | `on` | 계획에 버퍼 사용 정보 포함 |
| `auto_explain.log_timing`       | `off` | 타이밍 정보 제외(높은 오버헤드 방지) |
| `auto_explain.log_triggers`     | `on` |  트리거 문에 대한 계획 포함 |
| `auto_explain.log_verbose`      | `on` |  상세 계획 유형 사용 |
| `auto_explain.log_nested_statements` | `on` |  중첩된 문 포함 |
| `auto_explain.sample_rate`      | `1` | 지정된 시간을 초과하는 모든 쿼리 설명 |

2. `log_line_prefix`를 변경하여 더 풍부한 이벤트 상관관계를 활성화합니다. 자세한 내용은 [RDS DB 파라미터 그룹][17] 설명서를 참조하세요. `auto_explain` 수집을 위해서는 이 값이 `%m:%r:%u@%d:[%p]:%l:%e:%s:%v:%x:%c:%q%a`로 설정되어 있어야 합니다.

3. RDS 인스턴스가 CloudWatch 및 Datadog로 로그를 전달하도록 [Amazon RDS Log Collection][18] 지침을 따릅니다.


### Agent에 액세스 권한 부여 {#grant-the-agent-access}

Datadog Agent가 통계와 쿼리를 수집하려면 데이터베이스에 읽기 전용 액세스가 필요합니다.

Postgres가 복제 구성인 경우 클러스터의 **기본** 데이터베이스 서버(쓰기 노드)에서 다음 SQL 명령을 실행하세요. Agent는 어느 데이터베이스에 연결하든 서버 내 모든 데이터베이스의 텔레메트리를 수집할 수 있습니다. 특정 데이터베이스에만 존재하는 데이터를 대상으로 [사용자 지정 쿼리 실행][7]이 필요한 경우가 아니라면 기본 `postgres` 데이터베이스를 사용하세요.

슈퍼유저(또는 충분한 권한이 있는 다른 사용자)로 선택한 데이터베이스에 연결합니다. 예를 들어 [psql][8]을 사용하여 `postgres` 데이터베이스에 연결하려면 다음을 실행합니다.

 ```bash
 psql -h mydb.example.com -d postgres -U postgres
 ```

`datadog` 사용자를 생성합니다.

```SQL
CREATE USER datadog WITH password '<PASSWORD>';
```

**참고:** IAM 인증도 지원됩니다. RDS 인스턴스에서 이를 구성하는 방법은 [가이드][9]를 참조하세요.

{{< tabs >}}
{{% tab "Postgres ≥ 15" %}}

`datadog` 사용자에게 관련 테이블에 대한 권한을 부여합니다.

```SQL
ALTER ROLE datadog INHERIT;
```

다음 스키마를 **모든 데이터베이스에** 생성합니다.

```SQL
CREATE SCHEMA datadog;
GRANT USAGE ON SCHEMA datadog TO datadog;
GRANT USAGE ON SCHEMA public TO datadog;
GRANT pg_monitor TO datadog;
CREATE EXTENSION IF NOT EXISTS pg_stat_statements schema public;
```
{{% /tab %}}

{{% tab "Postgres ≥ 10" %}}

다음 스키마를 **모든 데이터베이스에** 생성합니다.

```SQL
CREATE SCHEMA datadog;
GRANT USAGE ON SCHEMA datadog TO datadog;
GRANT USAGE ON SCHEMA public TO datadog;
GRANT pg_monitor TO datadog;
CREATE EXTENSION IF NOT EXISTS pg_stat_statements schema public;
```

{{% /tab %}}
{{% tab "Postgres 9.6" %}}

다음 스키마를 **모든 데이터베이스에** 생성합니다.

```SQL
CREATE SCHEMA datadog;
GRANT USAGE ON SCHEMA datadog TO datadog;
GRANT USAGE ON SCHEMA public TO datadog;
GRANT SELECT ON pg_stat_database TO datadog;
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

Agent가 `pg_stat_activity` 및 `pg_stat_statements`의 전체 내용을 읽을 수 있도록 다음 함수를 **모든 데이터베이스에** 생성합니다.

```SQL
CREATE OR REPLACE FUNCTION datadog.pg_stat_activity() RETURNS SETOF pg_stat_activity AS
  $$ SELECT * FROM pg_catalog.pg_stat_activity; $$
LANGUAGE sql
SECURITY DEFINER;
CREATE OR REPLACE FUNCTION datadog.pg_stat_statements() RETURNS SETOF pg_stat_statements AS
    $$ SELECT * FROM pg_stat_statements; $$
LANGUAGE sql
SECURITY DEFINER;
```

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-info">데이터 수집 또는 추가 테이블 쿼리가 필요한 Custom Metrics의 경우, 해당 테이블에 대한 <code>SELECT</code> 권한을 <code>datadog</code> 있습니다. Example: <code>grant SELECT on &lt;TABLE_NAME&gt; to datadog;</code>자세한 내용은 <a href="https://docs.datadoghq.com/integrations/faq/postgres-custom-metric-collection-explained/">PostgreSQL Custom Metrics 수집</a>을 참조하세요. </div>

#### Explain Plan 함수 생성 {#create-the-explain-plan-function}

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

#### 열 통계 함수 생성 {#create-the-column-statistics-function}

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

함수가 존재하면 Postgres 인스턴스 구성에서 수집을 활성화합니다.

```yaml
instances:
  - dbm: true
    ...
    collect_column_statistics:
      enabled: true
```

튜닝 옵션은 [고급 구성][15]을 참조하세요.

#### 비밀번호를 안전하게 저장 {#securely-store-your-password}
{{% dbm-secret %}}

#### 데이터베이스 권한 확인 {#verify-database-permissions}

권한이 올바르게 설정되었는지 확인하려면 다음 명령을 실행하여 Agent 사용자가 데이터베이스에 연결하고 코어 테이블을 읽을 수 있는지 확인하세요.
{{< tabs >}}
{{% tab "Postgres ≥ 10" %}}

```shell
psql -h localhost -U datadog postgres -A \
  -c "select * from pg_stat_database limit 1;" \
  && echo -e "\e[0;32mPostgres connection - OK\e[0m" \
  || echo -e "\e[0;31mCannot connect to Postgres\e[0m"
psql -h localhost -U datadog postgres -A \
  -c "select * from pg_stat_activity limit 1;" \
  && echo -e "\e[0;32mPostgres pg_stat_activity read OK\e[0m" \
  || echo -e "\e[0;31mCannot read from pg_stat_activity\e[0m"
psql -h localhost -U datadog postgres -A \
  -c "select * from pg_stat_statements limit 1;" \
  && echo -e "\e[0;32mPostgres pg_stat_statements read OK\e[0m" \
  || echo -e "\e[0;31mCannot read from pg_stat_statements\e[0m"
```
{{% /tab %}}
{{% tab "Postgres 9.6" %}}

```shell
psql -h localhost -U datadog postgres -A \
  -c "select * from pg_stat_database limit 1;" \
  && echo -e "\e[0;32mPostgres connection - OK\e[0m" \
  || echo -e "\e[0;31mCannot connect to Postgres\e[0m"
psql -h localhost -U datadog postgres -A \
  -c "select * from datadog.pg_stat_activity() limit 1;" \
  && echo -e "\e[0;32mPostgres pg_stat_activity read OK\e[0m" \
  || echo -e "\e[0;31mCannot read from pg_stat_activity\e[0m"
psql -h localhost -U datadog postgres -A \
  -c "select * from datadog.pg_stat_statements() limit 1;" \
  && echo -e "\e[0;32mPostgres pg_stat_statements read OK\e[0m" \
  || echo -e "\e[0;31mCannot read from pg_stat_statements\e[0m"
```

{{% /tab %}}
{{< /tabs >}}

비밀번호를 입력하라는 메시지가 표시되면 `datadog` 사용자를 생성할 때 입력한 비밀번호를 사용합니다.

### Agent 설치 및 구성 {#install-and-configure-the-agent}

RDS 호스트를 모니터링하려면 인프라에 Datadog Agent를 설치하고 각 인스턴스 엔드포인트에 원격으로 연결되도록 구성하세요. Agent는 데이터베이스에서 실행될 필요가 없으며, 데이터베이스에 연결만 할 수 있으면 됩니다. 여기에서 언급되지 않은 추가 Agent 설치 방법은 [Agent 설치 지침][10]을 참조하세요.

{{< tabs >}}
{{% tab "Host" %}}
호스트에서 실행하는 Database Monitoring 메트릭 수집을 설정하려면(예: Agent 가 RDS 데이터베이스에서 수집할 수 있도록 소규모 EC2 인스턴스를 프로비저닝할 때) 다음을 따릅니다.

1. `postgres.d/conf.yaml` 파일을 편집하여 `host` / `port`를 가리키도록 설정하고 모니터링할 마스터를 지정합니다. 사용 가능한 모든 구성 옵션은 [샘플 postgres.d/conf.yaml][1]을 참조하세요.

   ```yaml
   init_config:
   instances:
     - dbm: true
       host: '<AWS_INSTANCE_ENDPOINT>'
       port: 5432
       username: datadog
       password: 'ENC[datadog_user_database_password]'
       aws:
         instance_endpoint: '<AWS_INSTANCE_ENDPOINT>'
         region: '<REGION>'
       tags:
         - "dbinstanceidentifier:<DB_INSTANCE_NAME>"

       ## Required for Postgres 9.6: Uncomment these lines to use the functions created in the setup
       # pg_stat_statements_view: datadog.pg_stat_statements()
       # pg_stat_activity_view: datadog.pg_stat_activity()

       ## Optional: Connect to a different database if needed for `custom_queries`
       # dbname: '<DB_NAME>'
   ```

   Agent 버전 `≤ 7.49`의 경우 `host`와 `port`가 지정된 인스턴스 구성에 다음 설정을 추가합니다.

   ```yaml
   ssl: allow
   ```

   IAM 인증을 사용할 경우 `region` 및 `instance_endpoint` 파라미터를 지정하고 `managed_authentication.enabled`를 `true`로 설정하세요.

   **참고**: IAM 인증을 사용하려는 경우에만 `managed_authentication`을 활성화합니다. IAM 인증은 `password` 필드보다 우선합니다.

   ```yaml
   init_config:
   instances:
     - dbm: true
       host: '<AWS_INSTANCE_ENDPOINT>'
       port: 5432
       username: datadog
       aws:
         instance_endpoint: '<AWS_INSTANCE_ENDPOINT>'
         region: '<REGION>'
         managed_authentication:
           enabled: true
       tags:
         - "dbinstanceidentifier:<DB_INSTANCE_NAME>"

       ## Required for Postgres 9.6: Uncomment these lines to use the functions created in the setup
       # pg_stat_statements_view: datadog.pg_stat_statements()
       # pg_stat_activity_view: datadog.pg_stat_activity()

       ## Optional: Connect to a different database if needed for `custom_queries`
       # dbname: '<DB_NAME>'
   ```

   RDS 인스턴스에서 IAM 인증을 구성하는 방법에 대한 정보는 [관리형 인증으로 연결하기][3]를 참조하세요.

2. [Agent를 다시 시작][2]합니다.

[1]: https://github.com/DataDog/integrations-core/blob/master/postgres/datadog_checks/postgres/data/conf.yaml.example
[2]: /ko/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[3]: /ko/database_monitoring/guide/managed_authentication
{{% /tab %}}

{{% tab "Docker" %}}
ECS 또는 Fargate와 같이 Docker 컨테이너에서 실행되는 Agent에 통합을 구성하려면 여러 가지 방법을 사용할 수 있으며, 자세한 내용은 [Docker 구성 설명서][1]에 설명되어 있습니다.

아래 예제에서는 [Docker 레이블][2]과 [Autodiscovery 템플릿][3]를 사용하여 Postgres 통합을 구성하는 방법을 보여줍니다.

**참고**: 레이블에 대한 Autodiscovery가 작동하려면 Agent에 Docker 소켓에 대한 읽기 권한이 있어야 합니다.

#### 명령줄 {#command-line}

Agent를 시작하려면 [명령줄][4]에서 다음 명령을 실행합니다. 자리표시자 값은 실제 계정 및 환경 값으로 바꾸세요.

```bash
export DD_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
export DD_AGENT_VERSION=<AGENT_VERSION>

docker run -e "DD_API_KEY=${DD_API_KEY}" \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -l com.datadoghq.ad.checks='{"postgres": {
    "init_config": {},
    "instances": [{
      "dbm": true,
      "host": "<AWS_INSTANCE_ENDPOINT>",
      "port": 5432,
      "username": "datadog",
      "password": "<UNIQUEPASSWORD>",
       "aws": {
         "instance_endpoint": "<AWS_INSTANCE_ENDPOINT>",
         "region": "<REGION>"
       },
      "tags": ["dbinstanceidentifier:<DB_INSTANCE_NAME>"]
    }]
  }}' \
  registry.datadoghq.com/agent:${DD_AGENT_VERSION}
```

Postgres 9.6의 경우 호스트와 포트가 지정된 인스턴스 구성에 다음 설정을 추가하세요.

```yaml
"pg_stat_statements_view": "datadog.pg_stat_statements()",
"pg_stat_activity_view": "datadog.pg_stat_activity()"
```

#### Dockerfile {#dockerfile}

`Dockerfile`에 레이블을 지정하여 인프라 구성을 수정하지 않고도 사용자 지정 Agent를 빌드 및 배포할 수도 있습니다.

```Dockerfile
FROM registry.datadoghq.com/agent:<AGENT_VERSION>

LABEL "com.datadoghq.ad.check_names"='["postgres"]'
LABEL "com.datadoghq.ad.init_configs"='[{}]'
LABEL "com.datadoghq.ad.instances"='[{"dbm": true, "host": "<AWS_INSTANCE_ENDPOINT>", "port": 5432,"username": "datadog","password": "ENC[datadog_user_database_password]","aws": {"instance_endpoint": "<AWS_INSTANCE_ENDPOINT>", "region": "<REGION>"}, "tags": ["dbinstanceidentifier:<DB_INSTANCE_NAME>"]}]'
```

Postgres 9.6의 경우 호스트와 포트가 지정된 인스턴스 구성에 다음 설정을 추가하세요.

```yaml
"pg_stat_statements_view": "datadog.pg_stat_statements()",
"pg_stat_activity_view": "datadog.pg_stat_activity()"
```

`datadog` 사용자의 비밀번호가 일반 텍스트로 노출되지 않도록 하려면 Agent의 [시크릿 관리 패키지][5]를 사용하고 `ENC[]` 구문을 사용하여 비밀번호를 선언하세요. 또는 [Autodiscovery 템플릿 변수 설명서][6]을 참조하여 환경 변수로 비밀번호를 제공할 수 있습니다.

[1]: /ko/containers/docker/integrations/?tab=labels#configuration
[2]: https://docs.docker.com/engine/manage-resources/labels/
[3]: /ko/getting_started/containers/autodiscovery/
[4]: /ko/containers/docker/integrations/?tab=labels#using-docker-run-nerdctl-run-or-podman-run
[5]: /ko/agent/configuration/secrets-management
[6]: /ko/agent/faq/template_variables/
{{% /tab %}}

{{% tab "Kubernetes" %}}
Kubernetes 클러스터를 실행 중인 경우 Database Monitoring을 활성화하려면 [Datadog Cluster Agent][1]를 사용하세요.

**참고**: 진행하기 전에 Datadog Cluster Agent에 [클러스터 검사][2]가 활성화되어 있는지 확인합니다.

아래에는 다양한 Datadog Cluster Agent 배포 방식을 사용하여 Postgres 통합을 구성하는 단계별 지침이 나와 있습니다.

#### Operator {#operator}

[Kubernetes and Integrations의 Operator 지침][3]을 참고하여 다음 단계에 따라 Postgres 통합을 설정하세요.

1. 다음 구성을 사용하여 `datadog-agent.yaml` 파일을 생성 또는 업데이트합니다.

    ```yaml
    apiVersion: datadoghq.com/v2alpha1
    kind: DatadogAgent
    metadata:
      name: datadog
    spec:
      global:
        clusterName: <CLUSTER_NAME>
        site: <DD_SITE>
        credentials:
          apiSecret:
            secretName: datadog-agent-secret
            keyName: api-key

      features:
        clusterChecks:
          enabled: true

      override:
        nodeAgent:
          image:
            name: agent
            tag: <AGENT_VERSION>

        clusterAgent:
          extraConfd:
            configDataMap:
              postgres.yaml: |-
                cluster_check: true
                init_config:
                instances:
                - host: <AWS_INSTANCE_ENDPOINT>
                  port: 5432
                  username: datadog
                  password: 'ENC[datadog_user_database_password]'
                  dbm: true
                  aws:
                    instance_endpoint: <AWS_INSTANCE_ENDPOINT>
                    region: <REGION>
                  tags:
                  - "dbinstanceidentifier:<DB_INSTANCE_NAME>"

    ```

    **Note**: For Postgres 9.6, add the following lines to the instance config where host and port are specified:

    ```yaml
    pg_stat_statements_view: datadog.pg_stat_statements()
    pg_stat_activity_view: datadog.pg_stat_activity()
    ```

2. 다음 명령을 사용하여 변경 사항을 Datadog Operator에 적용합니다.

    ```shell
    kubectl apply -f datadog-agent.yaml
    ```

#### Helm {#helm}

[Kubernetes and Integrations의 Helm 지침][4]을 참고하여 다음 단계에 따라 Postgres 통합을 설정하세요.

1. Cluster Agent 설치 지침에 사용된 `datadog-values.yaml` 파일을 다음 구성으로 업데이트합니다.

    ```yaml
    datadog:
      clusterChecks:
        enabled: true

    clusterChecksRunner:
      enabled: true

    clusterAgent:
      enabled: true
      confd:
        postgres.yaml: |-
          cluster_check: true
          init_config:
          instances:
          - dbm: true
            host: <AWS_INSTANCE_ENDPOINT>
            port: 5432
            username: datadog
            password: 'ENC[datadog_user_database_password]'
            aws:
              instance_endpoint: <AWS_INSTANCE_ENDPOINT>
              region: <REGION>
            tags:
            - "dbinstanceidentifier:<DB_INSTANCE_NAME>"

    ```

    **Note**: For Postgres 9.6, add the following lines to the instance config where host and port are specified:

    ```yaml
    pg_stat_statements_view: datadog.pg_stat_statements()
    pg_stat_activity_view: datadog.pg_stat_activity()
    ```

2. 다음 명령을 사용하여 위 구성 파일과 함께 Agent를 배포합니다.

    ```shell
    helm install datadog-agent -f datadog-values.yaml datadog/datadog
    ```

<div class="alert alert-info">
Windows에서는 <code>--set targetSystem=windows</code> 를 <code>helm install</code> command.
</div>

#### 마운트된 파일로 구성 {#configure-with-mounted-files}

마운팅된 구성 파일로 클러스터 검사를 구성하려면 Cluster Agent 컨테이너의 다음 경로에 구성 파일을 마운트합니다. `/conf.d/postgres.yaml`

```yaml
cluster_check: true  # Make sure to include this flag
init_config:
instances:
  - dbm: true
    host: '<AWS_INSTANCE_ENDPOINT>'
    port: 5432
    username: datadog
    password: 'ENC[datadog_user_database_password]'
    aws:
      instance_endpoint: <AWS_INSTANCE_ENDPOINT>
      region: <REGION>
    tags:
    - "dbinstanceidentifier:<DB_INSTANCE_NAME>"

    ## Required: For Postgres 9.6, uncomment these lines to use the functions created in the setup
    # pg_stat_statements_view: datadog.pg_stat_statements()
    # pg_stat_activity_view: datadog.pg_stat_activity()
```

#### Kubernetes 서비스 주석으로 구성 {#configure-with-kubernetes-service-annotations}

파일을 마운팅하는 대신 인스턴스 구성을 Kubernetes 서비스로 선언할 수 있습니다. Kubernetes에서 실행되는 Agent에 이 검사를 구성하려면 다음 구문을 사용하여 서비스를 생성합니다.

##### Autodiscovery 주석 v2 {#autodiscovery-annotations-v2}

```yaml
apiVersion: v1
kind: Service
metadata:
  name: postgres
  labels:
    tags.datadoghq.com/env: '<ENV>'
    tags.datadoghq.com/service: '<SERVICE>'
  annotations:
    ad.datadoghq.com/service.checks: |
      {
        "postgres": {
          "init_config": <INIT_CONFIG>,
          "instances": [
            {
              "dbm": true,
              "host": "<AWS_INSTANCE_ENDPOINT>",
              "port": 5432,
              "username": "datadog",
              "password": "ENC[datadog_user_database_password]",
              "aws": {
                "instance_endpoint": "<AWS_INSTANCE_ENDPOINT>",
                "region": "<REGION>"
              },
              "tags": [
                "dbinstanceidentifier:<DB_INSTANCE_NAME>"
              ]
            }
          ]
        }
      }
spec:
  ports:
  - port: 5432
    protocol: TCP
    targetPort: 5432
    name: postgres
```

자세한 내용은 [Autodiscovery Annotations][5]를 참조하세요.

Postgres 9.6을 사용하는 경우 인스턴스 구성에 다음 내용을 추가합니다.

```json
"pg_stat_statements_view": "datadog.pg_stat_statements()",
"pg_stat_activity_view": "datadog.pg_stat_activity()"
```

Cluster Agent가 자동으로 설정을 등록하고 Postgres 검사 실행을 시작합니다.

`datadog` 사용자의 비밀번호가 일반 텍스트로 노출되지 않도록 하려면 Agent의 [시크릿 관리 패키지][6]를 사용하고 `ENC[]` 구문을 사용하여 비밀번호를 선언하세요.

[1]: /ko/containers/cluster_agent/setup/
[2]: /ko/containers/cluster_agent/clusterchecks/
[3]: /ko/containers/kubernetes/integrations/?tab=datadogoperator
[4]: /ko/containers/kubernetes/integrations/?tab=helm
[5]: /ko/containers/kubernetes/integrations/?tab=annotations#configuration
[6]: /ko/agent/configuration/secrets-management
{{% /tab %}}
{{< /tabs >}}

#### Agent 설정 확인 {#verify-agent-setup}

[Agent의 상태 하위 명령을 실행][11]하고 Checks 섹션에서 `postgres`를 찾습니다. 또는 [데이터베이스][12] 페이지를 방문하여 시작할 수 있습니다.

## Agent 구성 예시 {#example-agent-configurations}
{{% dbm-postgres-agent-config-examples %}}

## RDS 통합 설치 {#install-the-rds-integration}

DBM의 데이터베이스 텔레메트리와 함께 CPU와 같은 AWS의 인프라스트럭처 메트릭을 보려면 [RDS 통합][13](선택 사항)을 설치하세요.

## 문제 해결 {#troubleshooting}

설명한 대로 통합 및 Agent를 설치하고 구성했음에도 예상대로 작동하지 않는 경우 [문제 해결][14]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ko/database_monitoring/agent_integration_overhead/?tab=postgres
[2]: /ko/database_monitoring/data_collected/#sensitive-information
[3]: https://app.datadoghq.com/integrations/amazon-web-services
[4]: https://www.postgresql.org/docs/current/config-setting.html
[5]: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithParamGroups.html
[6]: https://www.postgresql.org/docs/current/pgstatstatements.html
[7]: /ko/integrations/faq/postgres-custom-metric-collection-explained/
[8]: https://www.postgresql.org/docs/current/app-psql.html
[9]: /ko/database_monitoring/guide/managed_authentication
[10]: https://app.datadoghq.com/account/settings/agent/latest
[11]: /ko/agent/configuration/agent-commands/#agent-status-and-information
[12]: https://app.datadoghq.com/databases
[13]: /ko/integrations/amazon_rds
[14]: /ko/database_monitoring/troubleshooting/?tab=postgres
[15]: /ko/database_monitoring/setup_postgres/advanced_configuration/#configuring-column-statistics-collection
[15]: https://www.postgresql.org/docs/current/sql-explain.html
[16]: https://www.postgresql.org/docs/current/auto-explain.html
[17]: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_LogAccess.Concepts.PostgreSQL.overview.parameter-groups.html
[18]: /ko/integrations/amazon-rds/?tab=standard#log-collection
[19]: https://app.datadoghq.com/databases/setup
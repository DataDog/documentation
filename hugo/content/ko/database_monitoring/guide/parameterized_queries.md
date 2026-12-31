---
aliases:
- /ko/database_monitoring/parameterized_queries
further_reading:
- link: /database_monitoring/
  tag: 설명서
  text: Database Monitoring
- link: /database_monitoring/setup_sql_server/
  tag: 설명서
  text: SQL Server 설정
- link: /database_monitoring/setup_mysql/
  tag: 설명서
  text: MySQL 설정
- link: /database_monitoring/troubleshooting/
  tag: 설명서
  text: Database Monitoring 문제 해결
title: Database Monitoring을 통한 SQL 쿼리 매개변수 값 캡처
---
Database Monitoring 통합은 데이터베이스 전반에서 집계된 쿼리 메트릭, 실행 중인 쿼리의 실행 정보, 쿼리 실행 계획을 수집합니다. 기본적으로 쿼리 SQL 텍스트와 실행 계획은 쿼리 매개변수에 노출될 수 있는 민감한 데이터를 보호하기 위해 Datadog으로 전송되기 전에 Agent에서 난독화 및 정규화됩니다.

그러나 실제 매개변수 값이 포함된 쿼리문을 노출하면 향상된 관찰 기능과 디버깅 기능을 제공합니다. Database Monitoring은 PostgreSQL, SQL Server 및 MySQL 통합에서 매개변수 값이 포함된 쿼리 캡처를 지원합니다.

쿼리 매개변수에 액세스하면 다음이 가능합니다.

- **성능 분석**: 실행 계획을 특정 매개변수 값에 매핑하여 특정 실행 계획이 선택되는 이유를 파악합니다.
- **근본 원인 식별**: 어떤 매개변수 값이나 쿼리 패턴이 성능 저하를 유발하는지 식별합니다.
- **핫스팟 감지**: 문제가 있는 매개변수를 발견합니다(예: 느린 쿼리의 90%가 `org_id:12345`로 인해 발생).
- **쿼리 최적화**: 실제 매개변수가 포함된 실행 계획을 조사하여 실행 통계를 얻고 최적화 기회를 식별합니다.
- **인덱스 튜닝**: 실제 매개변수 값을 기반으로 인덱스를 미세 조정하거나, 쿼리를 다시 작성하거나, 쿼리 힌트를 조정합니다.

## 시작하기 전에 {#before-you-begin}

<div class="alert alert-danger">매개변수 값이 포함된 쿼리문 및 실행 계획에는 민감한 정보(예: 쿼리 매개변수의 비밀번호)나 개인 식별 정보가 포함될 수 있습니다. 이 옵션을 활성화하면 Datadog이 쿼리 샘플 또는 실행 계획에 나타나는 원시 쿼리문 및 실행 계획을 수집할 수 있습니다. 이 옵션은 기본적으로 비활성화되어 있습니다.</div>

이 가이드를 계속 진행하기 전에 데이터베이스 인스턴스에 대한 Database Monitoring을 구성해야 합니다.

지원되는 데이터베이스
: PostgreSQL, SQL Server, MySQL

지원되는 배포
: 모든 배포 유형.

## 권한 {#permissions}

Database Monitoring UI에서 쿼리 매개변수 값을 보려면 사용자에게 **Database Monitoring Parameterized Queries Read** 권한이 필요합니다. 이 권한은 [Roles page][2]의 **Database Monitoring** 섹션 아래에 있습니다. 이 권한은 Datadog Admin Role, Datadog Standard Role 및 Datadog Read Only Role에서 기본적으로 활성화됩니다. 조직에서 사용자 지정 역할을 사용하는 경우 적절한 역할에 이 권한을 추가하세요. 권한 관리에 대한 자세한 정보는 [RBAC 문서][3]를 참조하세요.

## 설정 {#setup}
매개변수 값이 포함된 SQL 쿼리 텍스트와 실행 계획을 캡처하려면 데이터베이스 유형에 따라 적절한 통합 `conf.yaml` 파일을 업데이트하세요.
- For PostgreSQL: edit `postgres.d/conf.yaml`
- SQL Server의 경우: `sqlserver.d/conf.yaml`을 편집하세요.
- For MySQL: edit `mysql.d/conf.yaml`

```yaml
  collect_raw_query_statement:
    enabled: true
```

<div class="alert alert-info">
SQL Server의 경우, 준비된 문에서 매개변수 값을 캡처하려면 확장 이벤트를 통해 쿼리 완료 캡처를 활성화해야 합니다. 데이터베이스 설정을 완료하려면 <a href="/database_monitoring/guide/sql_extended_events/">SQL Server 인스턴스 및 통합을 구성하여 쿼리 완료 캡처</a>를 참조하세요. </div>

```yaml
  collect_xe:
    query_completions:
      enabled: true
    query_errors:
      enabled: true
```

준비된 문 지원은 SQL Server에서 사용할 수 있으며, 제한 사항이 있지만 MySQL에서도 사용할 수 있습니다. 자세한 내용은 [준비된 문 매개변수 값이 제한되는 이유](#why-prepared-statement-parameter-values-are-limited)를 참조하세요.

## DBMS 유형별 쿼리 매개변수 값 캡처 {#query-parameter-value-capture-by-dbms-type}

### PostgreSQL {#postgresql}

| 쿼리 실행 방법 | 지원 | 설명 | 예 | 지원되는 Agent 버전 |
|------------|---------|-------------|---------|---------------|
| 직접 실행 | {{< X >}} | 쿼리 텍스트에 리터럴 값을 포함하여 직접 실행되는 임시 SQL 문입니다. | `SELECT * FROM users WHERE id = 123` | 7.64.0+ |
| 함수 | {{< X >}} | SELECT로 호출되는 스칼라 또는 테이블 반환 함수입니다. | `SELECT get_user_name(123);` | 7.64.0+ |
| 저장 프로시저 | {{< X >}} | CALL로 호출되는 프로시저입니다. | `CALL procname(123)` | 7.64.0+ |
| 준비된 문 |  | 현재 지원되지 않습니다. [준비된 문 매개변수 값이 제한되는 이유](#why-prepared-statement-parameter-values-are-limited)를 참조하세요. 준비된 문을 통해 실행되는 매개변수화된 쿼리입니다. 명시적으로 또는 드라이버를 통해 생성될 수 있습니다. | `PREPARE stmt AS SELECT * FROM users WHERE id = $1; EXECUTE stmt(123);` | |

### SQL Server {#sql-server}

| 쿼리 실행 방법 | 지원 | 설명 | 예 | Agent 버전 |
|------------|---------|-------------|---------|---------------|
| 직접 실행 | {{< X >}} | 쿼리 텍스트에 리터럴 값을 포함하여 직접 실행되는 임시 SQL 문입니다. | `SELECT * FROM users WHERE id = 123` | 7.64.0+
| 함수 | {{< X >}} | SELECT로 호출되는 스칼라 또는 테이블 반환 함수입니다. | `SELECT dbo.GetUserName(123);` | 7.64.0+ |
| 저장 프로시저 | {{< X >}} |  EXEC로 호출되는 프로시저입니다. | `EXEC GetUser @id = 123;` | 7.64.0+ |
| 준비된 문 | {{< X >}} | 지원을 위해서는 [쿼리 완료][1] 구성이 필요합니다. 준비된 문을 통해 실행되는 매개변수화된 쿼리입니다. 명시적으로 또는 드라이버를 통해 생성될 수 있습니다. | `sp_prepare @handle, N'SELECT * FROM users WHERE id = @id'; sp_execute @handle, @id = 123;` | 7.67.0+ |

### MySQL {#mysql}

| 쿼리 실행 방법 | 지원 | 설명 | 예시 | 지원되는 Agent 버전 |
|------------|---------|-------------|---------|---------------|
| 직접 실행 | {{< X >}} | 쿼리 텍스트에 리터럴 값이 포함된 임시 SQL 문입니다. 대부분의 드라이버는 기본 설정이 적용된 Connector/J(JDBC), PyMySQL, mysql2를 포함하여 클라이언트 측에서 값을 채웁니다. 쿼리 샘플과 실행 계획은 이러한 값을 보여줍니다. | `SELECT * FROM users WHERE id = 123` | 7.87.0+ |
| 함수 | {{< X >}} | SELECT로 호출되는 저장 함수입니다. | `SELECT get_user_name(123);` | 7.87.0+ |
| 저장 프로시저 | {{< X >}} | CALL로 호출되는 프로시저입니다. | `CALL procname(123)` | 7.87.0+ |
| 준비된 문(바이너리 프로토콜) | {{< X >}} | 바이너리 프로토콜을 통한 서버 측 준비된 문(`useServerPrepStmts=true` 또는 `go-sql-driver/mysql`를 사용하는 Connector/J 등). MySQL 8.0 이상에서는 쿼리 활동의 쿼리 샘플에서만 값이 나타납니다. 실행 계획은 수집되지 않습니다. | `SELECT * FROM users WHERE id = ?` 바인딩된 값 `123`로 실행됨 | 7.87.0+ |
| 준비된 문(SQL) |  | 지원되지 않습니다. SQL `PREPARE` 및 `EXECUTE ... USING @var`으로 실행되는 준비된 문은 매개변수 값을 기록하지 않습니다. | `PREPARE stmt FROM 'SELECT * FROM users WHERE id = ?'; EXECUTE stmt USING @id;` | |

Agent는 읽어 들인 쿼리 텍스트에서 매개변수 값을 캡처하며, 다음과 같은 제한 사항이 있습니다.

- **리터럴 값 필요**: 리터럴 값이 없는 쿼리 텍스트(`?` 플레이스홀더 또는 사용자 변수만 포함)는 원시 텍스트로 수집되지 않습니다.
- **잘림**: 쿼리 텍스트는 [`performance_schema_max_sql_text_length`][4](기본값 `1024`바이트)로 제한되며, 자세한 내용은 [쿼리 샘플 잘림][5]을 참조하세요. 쿼리 활동의 서버 측 준비된 문 텍스트는 해당 설정과 관계없이 `1024`바이트로 제한됩니다. 잘린 텍스트도 수집되지만, 제한을 초과하는 값은 손실됩니다.
- **Azure Database for MySQL Flexible Server**: 쿼리 활동이 수집되지 않으므로 쿼리 활동의 매개변수 값을 사용할 수 없습니다. [쿼리 활동 누락][6]을 참조하세요.

### 준비된 문 매개변수 값이 제한되는 이유 {#why-prepared-statement-parameter-values-are-limited}

Datadog은 활동 샘플링을 사용하여 현재 실행 중인 SQL 쿼리를 캡처합니다. 그러나 준비된 문의 경우, 데이터베이스 관리 시스템은 실행 시점에 매개변수 값을 플레이스홀더로 바꿉니다. 결과적으로 활동 샘플링은 실제 값을 관찰할 수 없습니다.

SQL Server에서 매개변수 값이 포함된 준비된 문을 캡처하려면 [SQL Server 인스턴스 및 통합을 구성하여 쿼리 완료를 캡처][1]해야 하며, 이를 통해 Datadog Agent는 준비된 문 실행에 대한 풍부한 가시성을 확보할 수 있습니다.

MySQL 8.0 이상에서는 바이너리 프로토콜 준비된 문이 실행 중인 쿼리 텍스트에 바인딩된 값을 포함하므로 활동 샘플링이 이를 캡처할 수 있습니다. 제한 사항은 [MySQL](#mysql)을 참조하세요.

현재 PostgreSQL 준비된 문 매개변수 값 캡처는 지원되지 않습니다.

[1]: /ko/database_monitoring/guide/sql_extended_events/
[2]: /ko/account_management/rbac/permissions/
[3]: /ko/account_management/rbac/
[4]: https://dev.mysql.com/doc/refman/8.0/en/performance-schema-system-variables.html#sysvar_performance_schema_max_sql_text_length
[5]: /ko/database_monitoring/setup_mysql/troubleshooting/#query-samples-are-truncated
[6]: /ko/database_monitoring/setup_mysql/troubleshooting/#query-activity-is-missing
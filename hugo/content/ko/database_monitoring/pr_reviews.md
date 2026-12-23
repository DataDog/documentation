---
description: Database Monitoring의 쿼리 메트릭을 사용하여 GitHub 풀 요청에서 위험한 데이터베이스 쿼리 및 스키마 변경
  사항을 포착하세요.
further_reading:
- link: /database_monitoring/
  tag: 설명서
  text: Database Monitoring
- link: /database_monitoring/database_monitoring_workbench/
  tag: 설명서
  text: Database Monitoring Workbench
- link: /database_monitoring/query_metrics/
  tag: 설명서
  text: 쿼리 메트릭 탐색
- link: /source_code/pr-comments/
  tag: 설명서
  text: Source Code Integration PR 댓글
title: Database Monitoring PR 리뷰
---
{{< callout url="#" btn_hidden="true" header="미리 보기에 참여하세요!" >}}
Database Monitoring PR Reviews는 미리 보기 상태입니다. 액세스를 요청하려면 Datadog 계정 팀에 문의하세요.
{{< /callout >}}

## Overview {#overview}

Database Monitoring PR Reviews는 프로덕션 컨텍스트를 코드 리뷰에 도입하므로, 배포 후가 아닌 병합 전에 예상치 못한 문제를 포착할 수 있습니다.

GitHub 풀 요청이 데이터베이스 쿼리나 스키마를 변경하면, Datadog은 [Database Monitoring][1]이 프로덕션 환경에서 관찰하는 내용과 해당 변경 사항을 대조합니다. 작성자와 검토자는 도구를 전환하거나 추측에 의존할 필요 없이 작업 중인 환경에서 영향을 확인할 수 있습니다.

PR Reviews 사용 시:

- 병합 전에 변경된 쿼리가 처리하는 프로덕션 트래픽의 양 확인
- 실행 중인 쿼리가 여전히 참조하는 표나 열을 삭제하거나 이름을 바꾸는 마이그레이션 포착
- 새롭거나 변경된 Postgres 쿼리에 대한 인덱스 및 쿼리 최적화 제안
- [Workbench][2] 인스턴스에서 마이그레이션 및 새 쿼리를 테스트하여 병합 전에 실패, 손상된 쿼리 및 실행 계획 변경 사항 포착

## 요구 사항 {#requirements}

- [Database Monitoring][1]에서 모니터링하는 데이터베이스.
- 검토하려는 리포지토리에 설치되고 풀 요청에 대한 액세스 권한이 있는 [GitHub 통합][3]. [소스 코드 관리][4]를 참조하세요.
- 조직에 대해 활성화된 Database Monitoring PR Reviews. 액세스를 요청하려면 이 페이지 상단의 연락처 정보를 사용하세요.
- [영향 분석](#impact-analysis)을 위한 조건: [스키마 수집][5]이 활성화된 Postgres 데이터베이스 및 [Workbench][2]에 대한 액세스 권한.

## 작동 방식 {#how-it-works}

풀 요청을 열거나 업데이트하면 Datadog이 diff를 읽고 데이터베이스 변경 사항을 찾습니다.

1. **쿼리 검색** Datadog은 `.sql` 파일, 문자열 리터럴 및 히어독(heredoc), 그리고 ORM 및 쿼리 빌더 코드에서 SQL을 찾습니다. ORM 코드의 경우, AI를 사용하여 해당 코드가 생성하는 SQL을 재구성합니다.
2. **쿼리와 프로덕션 데이터 매칭** Datadog은 각 쿼리를 정규화하고 지난 24시간 동안 Database Monitoring에서 관찰한 쿼리와 매칭합니다. 매칭된 쿼리에는 실행 횟수 및 데이터베이스 부하 점유율과 같은 프로덕션 증거가 포함됩니다.
3. **위험한 스키마 변경 사항 탐지** SQL 파일 및 SQL 문자열에서 Datadog은 표나 컬럼을 삭제하거나 이름을 바꾸는 문을 찾고, 해당 객체를 여전히 참조하는 프로덕션 쿼리를 찾아냅니다.
4. **결과 보고** Datadog은 프로덕션 증거가 있거나 심각도가 중간 또는 높음인 각 결과에 대해 인라인 댓글을 게시합니다. 프로덕션 증거가 없는 낮은 심각도의 결과는 게시되지 않습니다.

<div class="alert alert-info">Datadog은 마이그레이션의 순방향 부분만 분석합니다. 롤백 코드(예:  <code>down</code> 메서드 또는  <code>-- migrate:down</code> 섹션 및 다음과 같이 명명된 파일은  <code>*.down.sql</code> 건너뜁니다.</div>

## 확인 항목 {#what-it-checks}

### 프로덕션 쿼리 변경 사항 {#production-query-changes}

Datadog은 프로덕션에서 실행되는 쿼리를 변경하거나 제거하는 풀 요청에 플래그를 지정합니다. 인라인 댓글에는 변경 전후의 쿼리와 해당 쿼리의 프로덕션 사용 현황이 표시됩니다.

| 필드 | 설명 |
| ----- | ----------- |
| **일일 실행 횟수** | 쿼리의 일일 평균 실행 횟수입니다. |
| **평균 실행 시간** | 쿼리의 평균 실행 시간입니다. |
| **쿼리 트래픽 점유율** | 데이터베이스에서 전체 쿼리 실행 중 해당 쿼리가 차지하는 비율입니다. |
| **DB 워크로드 점유율** | 전체 데이터베이스 시간 중 해당 쿼리가 차지하는 비율입니다. |
| **Database Monitoring에서 보기** | Database Monitoring의 쿼리에 대한 링크입니다. |

심각도는 쿼리의 데이터베이스 워크로드 점유율에 따라 달라집니다.

| DB 워크로드 점유율 | 심각도 |
| -------------------- | -------- |
| 5% 이상 | 높음 |
| 0.5% ~ 5% | 중간 |
| 0.5% 미만 또는 알 수 없음 | 낮음 |

### 라이브 쿼리를 중단시키는 스키마 변경{#schema-changes-that-break-live-queries}

Datadog은 프로덕션 쿼리가 지난 24시간 동안 참조한 표나 열을 삭제하거나 이름을 바꾸는 마이그레이션을 플래그로 표시합니다. 예를 들어, 풀 요청에 다음 마이그레이션이 추가되는 경우:

{{< code-block lang="sql" >}}
ALTER TABLE orders DROP COLUMN legacy_status;
{{< /code-block >}}

다른 서비스에서 여전히 프로덕션 환경에서 이 쿼리를 실행 중입니다.

{{< code-block lang="sql" >}}
SELECT id, total, legacy_status
FROM orders
WHERE customer_id = $1;
{{< /code-block >}}

마이그레이션이 실행된 후 `orders.legacy_status`가 더 이상 존재하지 않으므로 쿼리가 실패합니다. Datadog은 `DROP COLUMN` 줄에 댓글을 달고, 여전히 `orders.legacy_status`을 읽는 쿼리를 각각의 실행 횟수와 마지막으로 확인된 시점, Database Monitoring 링크와 함께 나열합니다. 영향을 받는 쿼리가 4개를 초과하는 경우, 댓글에는 영향이 가장 큰 쿼리 3개가 나열되고 나머지는 요약됩니다.

{{< img src="database_monitoring/pr_reviews/schema-change-comment.png" alt="order_item.quantity 열을 삭제하는 마이그레이션에 대한 Datadog 댓글: 영향을 받는 쿼리와 각 쿼리의 실행 횟수, 마지막 확인 시점 및 Workbench 결과 표시" style="width:100%;" >}}

Datadog은 코드의 SQL 파일 및 SQL 문자열에서 다음 문을 감지합니다.

- `DROP TABLE`
- `ALTER TABLE ... DROP COLUMN`
- `ALTER TABLE ... RENAME TO`
- `ALTER TABLE ... RENAME COLUMN`


<div class="alert alert-info">Datadog은 다음과 같은 ORM 마이그레이션 메서드를 검토하지 않습니다. <code>remove_column</code> 또는 <code>rename_table</code>대신 사용합니다.</div>

### 쿼리 최적화{#query-optimizations}

Datadog은 새롭거나 변경된 Postgres 쿼리를 Database Monitoring 쿼리 최적화 도구를 통해 실행하고, 식별된 문제에 대한 수정 제안을 댓글로 남깁니다.

| 제안 | Datadog이 플래그를 지정하는 항목 |
| ---------- | ------------------ |
| **누락된 인덱스** | 쿼리에 필터나 정렬을 지원하는 인덱스가 없습니다. 댓글에는 추가할 `CREATE INDEX` 문과 해당 인덱스가 도움이 될 다른 쿼리 수가 포함됩니다. |
| **`SELECT *`** | 쿼리가 모든 열을 선택합니다. 가능한 경우, 댓글에는 열 이름을 지정하는 재작성 내용이 포함됩니다. |

### 영향 분석 {#impact-analysis}

[Database Monitoring Workbench][2]를 활성화하면 Datadog은 Database Monitoring이 수집한 스키마 및 통계를 바탕으로 구축된 임시 Postgres 인스턴스에서 변경 사항을 실행하여 다음을 평가할 수 있습니다.

| 변경 | Datadog이 수행하는 작업 | 댓글에 표시되는 내용 |
| ------ | --------------------- | ---------------------- |
| **마이그레이션** (원시 SQL에서 객체를 삭제하거나 이름을 변경하는 경우) | 변경된 문을 Workbench 인스턴스에 적용하고 영향을 받는 표를 사용하는 프로덕션 쿼리를 다시 실행합니다. | 실행 계획, 인덱스 사용량, 실행 시간 또는 논리적 읽기가 변경된 쿼리입니다. |
실패하는 | **마이그레이션** | 변경된 문을 Workbench 인스턴스에 적용합니다. | Postgres가 반환한 오류입니다. |
프로덕션 쿼리를 실패하게 하는 | **마이그레이션** | 변경된 문을 적용하고 영향을 받는 표를 사용하는 프로덕션 쿼리를 다시 실행합니다. | 실패한 쿼리와 그 이유입니다. |
| **새 쿼리**: Postgres `SELECT`, `INSERT`, `UPDATE` 또는 `DELETE` 문 | 동일한 테이블에 대한 프로덕션 워크로드와 함께 Workbench 인스턴스에서 쿼리를 실행합니다. | 중앙값 및 p95 실행 시간, 중앙값 논리적 읽기, 사용된 인덱스 및 쿼리 계획의 개요입니다. |

<div class="alert alert-info">
<p>누락된 함수나 합성 행의 제약 조건 위반과 같이 Workbench가 재현하지 않는 객체나 데이터로 인해 발생하는 실패는 보고되지 않습니다.</p>
<p>Workbench는 다음만 다시 실행합니다 <code>CREATE</code>, <code>ALTER</code>, <code>DROP</code>, <code>RENAME</code> 문 및 <code>SET search_path</code>. 마이그레이션의 데이터 변경문이나 절차문은 절대 다시 실행하지 않습니다.</p>
</div>

## 제한 사항 {#limitations}

| 제한 사항 | 세부 정보 |
| ---------- | ------- |
| **GitHub만 지원** | GitLab, Azure DevOps 및 Bitbucket의 풀 요청은 검토되지 않습니다. |
| **증거 확보를 위해 모니터링되는 데이터베이스에서 실행해야 하는 쿼리** | 증거는 지난 24시간 동안의 Database Monitoring 데이터에서 가져옵니다. 지난 24시간 이내에 실행되지 않았거나 Database Monitoring이 모니터링하지 않는 데이터베이스에서 실행된 쿼리는 일치하는 항목을 찾지 못합니다. |
| **Postgres에서만 지원되는 최적화 및 영향 분석** | 이러한 기능에서는 다른 데이터베이스 엔진이 지원되지 않습니다. |
| **테스트 파일 및 생성된 파일 검토 제외** | 테스트 파일의 쿼리는 애플리케이션이 실행하는 내용을 반영하지 않으며, 생성된 코드는 소스를 복제하므로 Datadog은 둘 다 건너뜁니다. |
| **일부 언어만 지원** | Datadog은 Python, Go, JavaScript 및 TypeScript, Ruby, Java 및 Kotlin, Rust, PHP, C#, Elixir 및 SQL을 검토합니다. 다른 언어로 된 파일은 건너뜁니다. |
| **마이그레이션 검토에 필요한 SQL** | 호환성을 깨뜨리는 스키마 변경 사항은 ORM 마이그레이션 메서드가 아닌 SQL 파일 및 SQL 문자열에서 감지됩니다. Workbench는 마이그레이션 디렉터리에 있는 SQL 파일의 마이그레이션만 실행합니다. |
| **근사치로 재구성된 SQL** | ORM 코드에서 재구성된 SQL은 애플리케이션이 전송하는 정확한 문과 일치하지 않을 수 있으므로, 변경된 일부 쿼리는 프로덕션과 일치하지 않습니다. |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/database_monitoring/
[2]: /ko/database_monitoring/database_monitoring_workbench/
[3]: /ko/integrations/github/
[4]: /ko/source_code/source-code-management/
[5]: /ko/database_monitoring/schema_explorer/
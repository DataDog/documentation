---
description: 로그 파이프라인에서 MySQL 소스를 사용하는 방법을 알아보세요.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: MySQL 소스
---
{{< product-availability >}}

## 개요 {#overview}

{{< callout url="#" btn_hidden="true" header="미리 보기에 참여하세요!" >}}
MySQL 소스는 미리 보기 상태입니다. 액세스 권한을 요청하려면 계정 관리자에게 문의하세요.
{{< /callout >}}

<div class="alert alert-danger">Datadog은 MySQL 소스에 대해 Worker 버전 2.27.0 이상을 권장합니다. 다중 쿼리 및 체크포인트 저장소에는 버전 2.27.0 이상이 필요합니다.</div>

{{% observability_pipelines/database_source/overview source="MySQL" %}}

### 이 소스를 사용하는 경우 {#when-to-use-this-source}

{{% observability_pipelines/database_source/when_to_use source="MySQL" %}}

## Worker의 쿼리 실행 방법 {#how-the-worker-runs-queries}

{{% observability_pipelines/database_source/query_types %}}

### 증분 쿼리 {#incremental-queries}

증분 쿼리의 경우, 결과가 일관되도록 SQL 쿼리에 다음 사항이 포함되어야 합니다.

- MySQL 소스가 각 예약된 실행 중에 `placeholder`를 [체크포인트 값](#checkpoint-values)으로 대체하고 최신 결과를 검색할 수 있도록 하는 `WHERE <incremental_column> <operation> <placeholder>` 절입니다.
  - `incremental_column`: 증분 값이 있는 열입니다. 이 값은 MySQL 소스 구성에서 설정한 열 값과 동일해야 합니다.
  - `operation`: 사용 사례에 따라 `>`, `<`, `>=` 또는 `<=`을 입력합니다.
  - `placeholder`: `?`을 입력합니다.
- MySQL 소스가 최신 값을 검색할 수 있도록 데이터베이스가 예상된 순서로 행을 반환하게 하는 `ORDER BY <incremental_column>` 절입니다.

모든 옵션을 사용하는 예시는 다음과 같습니다. `SELECT * FROM orders WHERE order_id > ? ORDER BY order_id LIMIT 500;`. 마지막 체크포인트 값이 `7`인 경우, 이 쿼리는 `order_id` 열의 값이 `7`보다 큰 모든 행을 검색합니다.

#### 증분 열 {#incremental-columns}

증분 열은 각 새 쿼리의 진행 상황을 추적하는 데 사용됩니다. 증분 쿼리에 대해 지원되는 열 유형은 다음과 같습니다.

- `Varchar`
- `Int`, `float`, `real`, `bigint`, `number`
- `Timestamp`
- `Datetime`

Datadog은 증분 열에 고유한 증분 식별자를 사용할 것을 권장합니다. `timestamp`와 같이 고유하지 않은 식별자를 사용하면 다음과 같은 문제가 발생할 수 있습니다.

- 쿼리에서 `>` 또는 `<`와 같은 엄격한 연산자를 사용하는 경우 데이터가 손실될 수 있습니다.
- `>=`과 같은 포괄적 연산자를 사용하는 경우 데이터가 중복될 수 있습니다.

#### 체크포인트 값 {#checkpoint-values}

각 증분 쿼리에는 자체 체크포인트가 있으며, 이는 Worker가 보낸 마지막 증분 열 값을 기록합니다. 쿼리가 실행되는 동안 Worker는 최대 1,000개의 행으로 구성된 각 세트를 보낸 후 체크포인트를 업데이트합니다. 실행이 중간에 실패하거나 시간이 초과되면, 다음 실행은 Worker가 보낸 마지막 행 이후부터 재개됩니다.

Worker 버전 2.27 이상에서는 Worker가 5초마다 그리고 중지될 때 데이터 디렉토리에 체크포인트 값을 저장합니다. 데이터 디렉토리는 `DD_OP_DATA_DIR`에 의해 설정되며 기본값은 `/var/lib/observability-pipelines-worker`입니다. Worker가 재시작되거나 파이프라인이 업데이트된 후, 각 쿼리는 시작 체크포인트 값 대신 저장된 체크포인트 값부터 재개됩니다. 예기치 않은 종료나 충돌이 발생한 후, Worker는 저장된 체크포인트부터 재개합니다.

**참고**:

- Worker 버전 2.26.x 이하에서는 체크포인트 값을 메모리에만 저장합니다. Worker가 재시작되거나 파이프라인이 업데이트된 후, 각 쿼리는 시작 체크포인트 값부터 다시 시작됩니다.
- 쿼리 이름을 바꾸거나 증분 열 또는 시작 체크포인트 값을 변경하면 쿼리가 시작 체크포인트 값부터 다시 시작됩니다. 쿼리를 제거하면 저장된 체크포인트 값이 삭제됩니다.
- Worker가 데이터 디렉터리에 쓸 수 없는 경우, 체크포인트 값을 메모리에만 유지하고 다음 경고를 로그에 기록합니다. `Cannot store checkpoints in the data directory, keeping them in memory.`
- Kubernetes에서 데이터 디렉토리가 영구 볼륨에 있는 경우에만 포드가 다시 예약된 후에도 체크포인트 값이 유지됩니다. 영구 볼륨을 활성화하려면 Observability Pipelines Helm 차트에서 `persistence.enabled: true`를 설정하세요. 자세한 내용은 Worker 설치 페이지의 [영속성 및 포드 일정 예약][8] 섹션을 참조하세요.

### 다중 쿼리 {#multiple-queries}

<div class="alert alert-danger">Worker 버전 2.27 이상에서는 여러 쿼리를 실행할 수 있습니다. 이전 버전은 파이프라인당 하나의 쿼리만 실행합니다.</div>

MySQL 소스의 쿼리는 병렬로 실행되며, 각각 고유한 일정에 따라 실행되고 데이터베이스 연결 풀 하나를 공유합니다.

- 기본적으로 풀은 쿼리당 하나의 연결을 가지며, 최대 50개의 연결까지 가능합니다.
- 데이터베이스의 부하를 제한하려면 {{< ui >}}Max connections{{< /ui >}} 필드를 1에서 50 사이의 값으로 설정하세요. 자세한 내용은 [설정](#setup) 섹션을 참조하세요.
- 연결 수보다 더 많은 쿼리가 동시에 실행되면, 쿼리는 5분인 쿼리 시간 제한까지 사용 가능한 연결을 기다립니다.
- MySQL 소스는 최대 1,000개의 쿼리를 실행할 수 있습니다.

## 전제 조건 {#prerequisites}

MySQL 소스를 구성하기 전에 Observability Pipelines가 자격 증명, 연결 및 쿼리를 사용하기 전에 유효성을 검사할 수 있도록 다음 필수 구성 요소를 완료하세요. 이 단계를 완료하려면 MySQL Workbench 또는 타사 도구와 같이 Observability Pipelines 외부의 [도구](#external-tools-for-validating-queries)를 사용하세요.

1. [데이터베이스 역할을 생성하세요](#1-create-a-database-role).
1. [연결 문자열의 유효성을 검사하세요](#2-validate-the-connection-string).
1. [SQL 쿼리를 작성, 검증 및 테스트하세요](#3-write-validate-and-test-sql-queries).
1. [SQL 쿼리를 로컬 파일에 저장하세요](#4-store-the-sql-queries-in-local-files).

### 1. 데이터베이스 역할 생성 {#1-create-a-database-role}

로그 수집을 위한 데이터베이스 [역할][4]이 아직 없다면 생성하세요. 역할은 다음 조건을 충족해야 합니다.
- 데이터를 수정하거나 쓸 수 있는 권한 없이 읽기 전용 액세스 권한을 가져야 합니다.
- 로그 수집에 사용되는 대상 쿼리를 실행할 수 있는 권한을 가져야 합니다.
- 로그 수집에 필요한 데이터베이스, 스키마 및 테이블로만 범위가 지정되어야 합니다.

### 2. 연결 문자열 유효성 검사 {#2-validate-the-connection-string}

연결 문자열은 다음 조건을 충족해야 합니다.

- 이전 단계의 역할을 사용하여 인증할 수 있어야 합니다.
- Observability Pipelines Worker가 실행되는 환경에서 데이터베이스에 성공적으로 연결할 수 있어야 합니다.
- `mysql://<username>:<password>@<host>:<port>/<database>` 형식(예: `mysql://myUsername:myPassword@db.example.com:3306/mydatabase`)이어야 합니다.
- 올바른 호스트, 포트, 데이터베이스 이름 및 인증 메커니즘을 사용하세요.
- 런타임 오류를 방지하기 위해 Observability Pipelines에서 구성하기 전에 테스트하세요.

### 3. SQL 쿼리 작성, 유효성 검사 및 테스트 {#3-write-validate-and-test-sql-queries}

SQL 쿼리를 작성하고 테스트하세요. Observability Pipelines에서 구성하기 전에 Observability Pipelines 외부의 [도구](#external-tools-for-validating-queries)를 사용하여 모든 SQL 쿼리의 유효성을 검사하세요. [SQL 쿼리를 로컬 파일에 저장하여](#4-store-the-sql-queries-in-local-files) Worker가 실행하도록 하세요.

**참고**:

- 읽기 전용 쿼리만 실행됩니다. 즉, `SELECT` 및 `SELECT DISTINCT` 문만 지원됩니다. 데이터를 수정하는 쿼리(`INSERT`, `UPDATE`, `DELETE`, `DDL`)는 모두 거부됩니다.
- 증분 실행을 위해 매개변수화된 쿼리가 지원됩니다. 자세한 내용은 [증분 쿼리](#incremental-queries)를 참조하세요.
- 각 쿼리가 읽기 전용 역할을 사용하여 성공적으로 실행되고 예상되는 스키마를 반환하는지 확인하세요.

#### 쿼리 유효성 검사를 위한 외부 도구 {#external-tools-for-validating-queries}

Datadog은 쿼리 유효성 검사 및 테스트를 위해 다음 도구를 권장합니다:

- 타사 도구:
  - DBeaver
  - DataGrip
  - TablePlus
  - DbVisualizer
- 네이티브 MySQL 도구: MySQL Workbench

### 4. SQL 쿼리를 로컬 파일에 저장 {#4-store-the-sql-queries-in-local-files}

Worker가 실행하는 각 SQL 쿼리를 별도의 로컬 파일에 저장하세요.

**참고**:

- 각 SQL 쿼리 파일에는 하나의 쿼리만 포함되어야 합니다.
- 파일은 `observability-pipelines-worker` 그룹 및 `observability-pipelines-worker` 사용자가 소유하거나, 최소한 해당 그룹 또는 사용자가 읽기 권한이 있어야 합니다.
- 파일은 구성 데이터 디렉터리에 있어야 하며, 기본값은 `/var/lib/observability-pipelines-worker/config/`입니다. 자세한 내용은 [고급 Worker 구성][2]을 참조하세요.

## 설정 {#setup}

<div class="alert alert-danger">시크릿 관리의 경우: MySQL URI 연결 문자열의 식별자만 입력하세요. 실제 값은 입력하지 <b>마세요</b></div>.

먼저 [필수 단계](#prerequisites)를 완료하세요. 그런 다음 [파이프라인을 설정][1]할 때 MySQL 소스와 해당 환경 변수를 설정하세요. 아래 정보는 pipeline UI에서 구성됩니다.

pipeline UI에서 MySQL 소스를 선택한 후:

1. URI 연결 문자열의 식별자를 입력하세요. 비워두면 [기본값](#secret-defaults)이 사용됩니다.
    - 파이프라인에 여러 데이터베이스 소스가 있는 경우, 각 소스는 고유한 식별자를 사용해야 합니다. 자세한 내용은 [파이프라인에서 여러 데이터베이스 소스 사용](#using-multiple-database-sources-in-a-pipeline)을 참조하세요.
1. 각 SQL 쿼리의 매개변수를 설정하세요.
    1. 쿼리 이름을 입력하세요. 쿼리 이름은 각 MySQL 소스 내에서 고유해야 합니다. 최대 64자까지 가능하며 문자, 숫자, 밑줄(`_`), 하이픈(`-`)만 포함할 수 있습니다.
    1. 유효성이 검사된 SQL 쿼리가 포함된 로컬 파일의 경로를 입력하세요.
        - **참고**: 모든 파일 경로는 구성 데이터 디렉터리 기준 상대 경로입니다. 예를 들어 SQL 파일 경로가 `/var/lib/observability-pipelines-worker/config/config/db_queries/query.sql`인 경우 `/db_queries/query.sql` 경로를 입력하세요.
    1. 쿼리 유형({{< ui >}}Batch{{< /ui >}} 또는 {{< ui >}}Incremental{{< /ui >}})을 선택하세요. 자세한 정보는 [Worker가 쿼리를 실행하는 방법](#how-the-worker-runs-queries)을 참조하세요.
        - {{< ui >}}Incremental{{< /ui >}}의 경우:
          1. [증분 열](#incremental-columns)을 정의하세요.
          1. 시작 [체크포인트 값](#checkpoint-values)을 설정하세요.
    1. cron 구문을 사용하여 쿼리 일정을 정의하세요. 다음은 다양한 쿼리 일정에 대한 cron 구문 예시:
      | 쿼리 일정             | Cron 표현식 |
      |----------------------------|-----------------|
      | 매시간 17분 | `17 */1 * * *`  |
      | 매시간 45분 | `45 * * * *`    |
      | 매 1분                | `*/1 * * * *`   |
      | 매일 오전 8시         | `0 8 * * *`     |
    1. {{< ui >}}Add query{{< /ui >}}을 클릭하여 다른 쿼리를 추가하세요. 자세한 정보는 [다중 쿼리](#multiple-queries) 섹션을 참조하세요.
1. (선택 사항) {{< ui >}}Max connections{{< /ui >}} 필드에 Worker가 데이터베이스에 설정할 수 있는 최대 동시 연결 수를 입력하세요. 비워 두면 Worker는 쿼리당 하나의 연결을 사용하며 최대 50개까지 연결합니다. 자세한 정보는 [다중 쿼리](#multiple-queries) 섹션을 참조하세요.

{{% observability_pipelines/secrets_env_var_note %}}

## 파이프라인에서 여러 데이터베이스 소스 사용 {#using-multiple-database-sources-in-a-pipeline}

파이프라인에 여러 MySQL 소스 또는 기타 데이터베이스 소스를 추가할 수 있습니다. 각 데이터베이스 소스는 URI 연결 문자열에 대해 고유한 식별자를 사용해야 합니다. 두 데이터베이스 소스가 동일한 식별자를 사용하거나 둘 다 기본 `SOURCE_DATABASE_CONNECTION_STRING` 식별자를 사용하는 경우, 동일한 연결 문자열을 사용하게 됩니다.

각 데이터베이스 소스에 대해 URI 연결 문자열 필드에 서로 다른 식별자를 입력하세요. 그런 다음 각 연결 문자열을 고유한 식별자 아래에 저장하세요.

- **시크릿 관리**: 각 연결 문자열을 `MYSQL_ORDERS_CONNECTION_STRING` 및 `MYSQL_BILLING_CONNECTION_STRING`과 같이 입력한 식별자와 함께 시크릿 관리자에 저장하세요.
- **환경 변수**: 각 연결 문자열에 대한 환경 변수를 설정하세요. 환경 변수는 입력한 식별자 앞에 `DD_OP_`을 붙인 것입니다. 예를 들어, 식별자로 `MYSQL_ORDERS_CONNECTION_STRING` 및 `MYSQL_BILLING_CONNECTION_STRING`를 입력한 경우 다음 환경 변수를 설정하세요.

  ```
  DD_OP_MYSQL_ORDERS_CONNECTION_STRING=mysql://myUsername:myPassword@orders-db.example.com:3306/orders
  DD_OP_MYSQL_BILLING_CONNECTION_STRING=mysql://myUsername:myPassword@billing-db.example.com:3306/billing
  ```

## 시크릿 기본값 {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "시크릿 관리" %}}

- MySQL URI 연결 문자열 식별자:
	- 데이터베이스에 연결하는 데 필요한 데이터베이스 엔진, 호스트, 포트, 자격 증명 등의 매개변수가 포함된 URI를 참조합니다.
	- 기본 식별자는 `SOURCE_DATABASE_CONNECTION_STRING`입니다.

{{% /tab %}}

{{% tab "환경 변수" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/mysql %}}

{{% /tab %}}
{{< /tabs >}}

## 제한 사항 및 요구 사항 {#limits-and-requirements}

### Worker 및 파이프라인 {#worker-and-pipelines}

#### 단일 노드 실행 요구 사항 {#single-node-execution-requirements}

- Observability Pipelines Worker는 비공유 아키텍처로 배포됩니다.
- Datadog은 MySQL 소스를 사용하는 파이프라인을 하나의 Worker 노드에만 배포할 것을 권장합니다. 그렇지 않으면 여러 Worker에서 중복 데이터를 가져올 위험이 있습니다.

### 자격 증명 및 IAM 외부 관리 {#manage-credentials-and-iam-externally}

데이터베이스 사용자, 역할 및 권한은 Datadog 외부에서 생성하고 관리해야 합니다.

## 상태 메트릭 {#health-metrics}

모든 소스에서 내보내는 [구성 요소 메트릭][5] 및 [소스 버퍼 메트릭][6]은 [Pipelines Usage Metrics][7] 설명서를 참조하세요. 데이터베이스 소스 메트릭별로 필터링하거나 그룹화하려면 `component_type:database` 태그를 사용하세요.

### 체크포인트 메트릭 {#checkpoint-metrics}

MySQL 소스는 각 증분 쿼리에 대해 이러한 메트릭을 내보내고 해당 메트릭에 `query_name` 태그를 지정합니다.

**참고**: 체크포인트 메트릭은 Worker 버전 2.27 이상에서 사용할 수 있습니다. Worker 버전 2.26.x 이하의 경우 최신 체크포인트 값은 `Checkpoint updated` 로그 메시지를 참조하세요.

`pipelines.database_checkpoint_value`
: 최신 체크포인트 값. Worker는 증분 열에 숫자나 타임스탬프가 포함된 경우에만 이 메트릭을 내보냅니다. 타임스탬프는 Unix 초 단위로 보고됩니다.

`pipelines.database_checkpoint_last_updated_timestamp_seconds`
: 체크포인트 값이 마지막으로 업데이트된 시간(Unix 초 단위).

#### 체크포인트 진행률 모니터링 {#monitor-checkpoint-progress}

증분 쿼리가 새 데이터 가져오기를 중단할 때 경보를 받으려면 `pipelines.database_checkpoint_value`에 대해 `query_name`(으)로 그룹화된 [메트릭 모니터][9]를 **Change** 경보 유형으로 만드세요. 평가 기간 동안의 변경 사항이 `0` 이하일 때 경고하도록 모니터를 설정하세요.

쿼리 일정과 표의 새 행 사이의 일반적인 간격보다 긴 평가 기간을 선택하세요. 데이터를 드물게 수신하는 표나 실행 일정이 긴 쿼리의 경우, 잘못된 경보를 방지하기 위해 더 긴 기간을 사용하세요.

체크포인트 값이 감소할 때 경고하도록 설정할 수도 있습니다. 감소는 쿼리가 시작 체크포인트 값에서 다시 시작되었음을 의미하며, 이로 인해 데이터가 중복될 수 있습니다. 이런 상황이 발생하는 시기는 [체크포인트 값](#checkpoint-values)을 참조하세요.

**참고**: `pipelines.database_checkpoint_value` 메트릭은 숫자 및 타임스탬프 증분 열에 대해서만 내보내집니다. 다른 열 유형의 경우 대신 `pipelines.database_checkpoint_last_updated_timestamp_seconds` 메트릭을 모니터링하세요.

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /ko/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/
[4]: https://dev.mysql.com/doc/refman/9.2/en/create-role.html
[5]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[6]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#source-buffer-metrics
[7]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[8]: /ko/observability_pipelines/configuration/install_the_worker/?platform=kubernetes#persistence-and-pod-scheduling
[9]: /ko/monitors/types/metric/?tab=change
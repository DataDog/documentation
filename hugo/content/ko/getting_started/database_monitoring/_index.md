---
description: 데이터베이스 상태와 성능을 모니터링하고, 느린 쿼리의 문제를 해결하며, 쿼리 분석 및 최적화를 위한 대시보드를 생성합니다.
further_reading:
- link: /database_monitoring/
  tag: 설명서
  text: Database Monitoring
- link: /database_monitoring/troubleshooting/
  tag: 설명서
  text: 문제 해결
- link: https://www.datadoghq.com/blog/database-performance-monitoring-datadog/
  tag: 블로그
  text: Datadog을 이용한 데이터베이스 성능 모니터링
- link: https://dtdg.co/fe
  tag: 기반 활성화
  text: 대화형 세션에 참여해 Database Monitoring을 한 단계 업그레이드
- link: https://learn.datadoghq.com/courses/database-monitoring
  tag: 학습 센터
  text: Datadog DBM으로 Postgres 데이터베이스 모니터링
title: Database Monitoring 시작
---
## 개요 {#overview}

Datadog Database Monitoring을 사용하면 데이터베이스의 상태와 성능을 더 잘 이해하고 문제의 근본 원인을 파악할 수 있습니다.

한 곳에서 다음을 확인할 수 있습니다.

* 호스트 수준 메트릭
* 실행 계획
* 과거 쿼리 성능 메트릭

이 가이드를 따라 예시 PostgreSQL 데이터베이스에서 Datadog Database Monitoring을 설정해 보세요. 다음으로, 비용이 많이 드는 쿼리를 식별하고, 느린 쿼리의 문제를 해결하며, 쿼리 볼륨의 변화를 확인하기 위한 대시보드를 생성합니다.

## 설정 {#setup}

### 전제 조건 {#prerequisites}

시작하기 전에 [Datadog 계정][1]이 필요합니다.

예시 애플리케이션을 실행하려면 [GNU Make][2]와 [Docker Desktop][3]이 설치된 머신이 필요합니다. Datadog [API 키][4]를 준비합니다.

### 예시 애플리케이션 설치 {#install-the-example-application}

예시 애플리케이션은 PostgreSQL 또는 MySQL 데이터베이스, Datadog Agent, 그리고 지속적으로 실제와 유사한 데이터베이스 트래픽을 생성하는 Go 주문 앱, 이렇게 세 개의 컨테이너를 실행합니다. 앱이 실행되는 동안 Agent는 Datadog으로 다음 신호를 보냅니다.

| 신호 | 설명 |
|---|---|
| 쿼리 메트릭 | 쿼리별 지연 시간, 실행 횟수, 검사된 행 수. |
| 실행 계획 | 런타임에 샘플링된 실행 계획으로, 비용이 많이 드는 작업을 보여줍니다. |
| 전체 표 스캔 | `SELECT * FROM orders WHERE status = ?` 쿼리에 `status`에 대한 인덱스가 없어 순차 스캔이 발생합니다.
| 잠금 경합 | 이 앱은 `SELECT ... FOR UPDATE`을 사용하여 동시 행 잠금을 시뮬레이션합니다. |
| APM ↔ DBM 상관관계 | 주문 서비스의 트레이스가 해당 데이터베이스 쿼리에 연결되어 엔드투엔드 가시성을 제공합니다. |

이 데이터는 Datadog Database Monitoring에서 볼 수 있습니다.

macOS 또는 Linux에 예제 애플리케이션을 설치하려면 다음 지침을 따릅니다.

1. 예제 애플리케이션이 포함된 [리포지토리][5]를 복제합니다.
    ```
    git clone https://github.com/DataDog/dd-database-monitoring-example
    ```

2. `dd-database-monitoring-example` 디렉터리로 이동합니다.
    ```
    cd dd-database-monitoring-example
    ```

3. `DD_API_KEY` 환경 변수를 Datadog API 키로 설정합니다.
    ```
    export DD_API_KEY=<API_KEY>
    ```

4. 애플리케이션을 시작합니다. 모니터링할 데이터베이스를 선택합니다.
   - **PostgreSQL:**
     ```
     make postgres
     ```
   - **MySQL:**
     ```
     make mysql
     ```

   Datadog 계정이 US1 사이트에 있지 않은 경우, `make`을 실행하기 전에 `DD_SITE`도 내보내야 합니다.
   ```
   export DD_SITE=datadoghq.eu   # example: EU site
   ```

   Ctrl + C를 눌러 중지할 때까지 명령이 계속 실행됩니다.

## 비용이 많이 드는 쿼리 식별 {#identify-an-expensive-query}

가장 많은 데이터베이스 시간을 소비하는 쿼리는 무엇입니까? 이를 확인하려면 Query Metrics 보기를 사용합니다.

1. [Database Monitoring][6] 페이지에서 UI의 {{< ui >}}Query metrics{{< /ui >}} 탭을 클릭합니다.

2. Normalized Query 표를 {{< ui >}}Percent time{{< /ui >}} 기준으로 정렬하여 데이터베이스가 실행하는 데 가장 많은 시간을 소비하는 쿼리를 확인합니다.

   가장 많은 데이터베이스 시간을 소비하는 쿼리가 첫 번째 줄에 나타납니다. `status`을 기준으로 `orders` 표를 스캔하는 쿼리를 찾습니다(예: `SELECT * FROM orders WHERE status = ?`). 이 쿼리는 `status` 열에 인덱스가 없어 데이터베이스가 실행할 때마다 표 전체를 순차 스캔하므로 비용이 많이 듭니다.

   {{< img src="database_monitoring/dbm_qm_sort_time.png" alt="시간 비율별로 정렬된 정규화된 쿼리" style="width:100%;">}}

## 느린 쿼리 문제 해결 {#troubleshoot-a-slow-query}

느린 쿼리를 식별하는 것 외에도 Datadog Database Monitoring은 쿼리 진단을 지원합니다. 쿼리의 실행 계획은 데이터베이스가 쿼리를 해결하기 위해 수행하는 단계를 설명합니다. Query Samples 보기에서 샘플을 클릭하여 실행 계획을 확인합니다.

1. [Database Monitoring][6] 내의 Query Samples 보기로 이동하여 {{< ui >}}Samples{{< /ui >}} 탭을 선택합니다.

2. {{< ui >}}In{{< /ui >}} 드롭다운에서 {{< ui >}}Explain Plans{{< /ui >}}를 선택합니다. 

3. Normalized Query 표를 {{< ui >}}Duration{{< /ui >}} 기준으로 정렬합니다.

   {{< img src="database_monitoring/dbm_qs_explain_plan_duration.png" alt="소요 시간순으로 정렬된 정규화된 쿼리 샘플">}}

4. {{< ui >}}Explain Plan{{< /ui >}} 열에 데이터가 있는 쿼리를 표에서 찾아 클릭하여 Sample Details 페이지를 엽니다. 

5. {{< ui >}}Explain Plan{{< /ui >}} 아래에서 {{< ui >}}List View{{< /ui >}}를 클릭합니다. 목록 보기에서는 데이터베이스가 쿼리를 실행하기 위해 수행하는 각 단계(작업 유형, 실행 대상 표, 비용 추정치)를 세분화하여 보여주므로 쿼리가 느린 이유를 파악하기 위한 시작점을 제공합니다.

   {{< img src="database_monitoring/dbm_qs_explain_plan_list_view.png" alt="orders 표에서 Seq Scan을 보여주는 쿼리 실행 계획">}}

## 트레이스 및 데이터베이스 쿼리 상관관계 분석 {#correlate-traces-and-database-queries}

orders 앱은 생성하는 데이터베이스 쿼리에 자동으로 연결되는 APM 트레이스를 내보냅니다. 이 상관관계를 사용하여 느린 트레이스와 그 원인이 되는 정확한 쿼리 사이를 원활하게 이동하세요.

1. [APM > Traces][7]로 이동하여 orders 서비스의 트레이스를 찾습니다.

2. 트레이스 플레임 그래프에서 데이터베이스 스팬을 클릭하여 세부 정보 패널을 엽니다.

3. 세부 정보 패널에서 {{< ui >}}View in DBM{{< /ui >}}을 클릭하여 Database Monitoring의 해당 쿼리로 직접 이동합니다.

반대로 Database Monitoring의 쿼리 샘플에서 {{< ui >}}View Trace{{< /ui >}}을 클릭하여 원본 APM 트레이스를 엽니다.

{{< img src="database_monitoring/dbm_apm_correlation.png" alt="DBM 쿼리 샘플에 연결된 APM 트레이스" style="width:100%;">}}

## 데이터베이스 상태 및 성능 시각화 {#visualize-database-health-and-performance}

데이터베이스의 상태와 성능을 한눈에 파악하려면 Datadog Database Monitoring 메트릭을 대시보드에 추가하세요.

### 쿼리 볼륨의 변경 사항 보기 {#view-changes-in-query-volume}

예를 들어, 쿼리 수 메트릭을 추적하기 위해 {{< ui >}}Change{{< /ui >}} 위젯을 추가하여 지난 한 시간 동안의 쿼리 볼륨 절대 변화량을 확인할 수 있습니다.

1. UI에서 {{< ui >}}Dashboards{{< /ui >}} > {{< ui >}}New Dashboard{{< /ui >}}를 선택합니다.

2. 대시보드 이름을 입력합니다. {{< ui >}}New Dashboard{{< /ui >}} 버튼을 클릭하여 새 대시보드로 이동합니다.

2. 대시보드에 콘텐츠를 추가하려면 {{< ui >}}Add Widgets{{< /ui >}}를 클릭합니다.

3. 위젯 캐러셀에서 {{< ui >}}Change{{< /ui >}} 위젯을 선택합니다.

4. {{< ui >}}Metric{{< /ui >}} 드롭다운에서 `postgresql.queries.count`를 선택합니다. 이 메트릭은 PostgreSQL 데이터베이스로 전송된 쿼리 수를 계산합니다. MySQL을 모니터링하는 경우 대신 `mysql.queries`를 사용하세요.

5. 위젯이 호스트별로 쿼리를 집계하도록 {{< ui >}}Break it down by{{< /ui >}} 드롭다운에서 `host`를 선택합니다.

   {{< img src="database_monitoring/dashboard_change_postgres.png" alt="postgres 쿼리 메트릭에 대한 변경 위젯 구성" style="width:100%;">}}

7. {{< ui >}}Save{{< /ui >}} 버튼을 클릭합니다. 대시보드에 새 위젯이 표시됩니다.

   {{< img src="database_monitoring/dashboard_change_widget.png" alt="쿼리 수를 보여주는 변경 위젯" style="width:100%;">}}

### 기본 제공 대시보드 보기 {#view-out-of-the-box-dashboards}

Datadog Database Monitoring에서 제공하는 기본 제공 대시보드에서 현재 데이터베이스 활동, 리소스 사용률 등을 관찰하세요.

대시보드에 액세스하려면 [Database Monitoring][6] 페이지에서 {{< ui >}}Dashboards{{< /ui >}} 탭을 선택하고 보려는 대시보드를 선택합니다.

기본 제공 대시보드를 복제하고 수정하여 필요에 맞게 사용할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://www.gnu.org/software/make/
[3]: https://www.docker.com/products/docker-desktop/
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: https://github.com/DataDog/dd-database-monitoring-example
[6]: https://app.datadoghq.com/databases
[7]: https://app.datadoghq.com/apm/traces
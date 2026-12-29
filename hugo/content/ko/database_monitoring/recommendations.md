---
description: 시스템의 문제를 선제적으로 해결하기 위한 권장 사항을 확인하세요.
further_reading:
- link: https://www.datadoghq.com/blog/database-monitoring-index-recommendations/
  tag: 블로그
  text: Database Monitoring 인덱스 권장 사항에 대한 심층 분석
- link: https://www.datadoghq.com/blog/database-monitoring-query-regressions/
  tag: 블로그
  text: Datadog Database Monitoring으로 쿼리 회귀를 감지하고 조사하세요.
- link: https://www.datadoghq.com/blog/detect-inefficient-index-scans-with-dbm/
  tag: 블로그
  text: 모든 인덱스 스캔은 동일한 것은 아닙니다. 쿼리 지연 시간 99% 이상 단축
- link: https://www.datadoghq.com/blog/dbm-recommendations-sql-server-cpu/
  tag: 블로그
  text: Datadog Database Monitoring이 SQL Server CPU 병목 현상을 해결하는 방법
title: 권장 사항
---
Database Monitoring(DBM) 권장 사항은 운영 중인 데이터베이스 전반에서 최적화 가능성과 문제가 있는 영역에 주의를 기울이도록 합니다.

{{< img src="database_monitoring/recommendations-page.png" alt="Datadog의 권장 사항 페이지" style="width:90%;" >}}

## 작동 방식 {#how-it-works}

Datadog은 DBM의 메트릭과 샘플 데이터를 분석하여 시스템의 최우선 문제를 식별합니다. 각 권장 사항에 대해 심각도 지표가 계산되어 집중해야 할 가장 영향력 있는 영역을 강조합니다. 심각도가 높은 권장 사항은 즉각적이거나 임박한 문제를 나타낼 수 있으며, 심각도가 낮은 권장 사항은 비동기적으로 해결하여 데이터베이스 상태를 선제적으로 유지할 수 있습니다.

## 지원되는 권장 사항 유형 {#supported-recommendation-types}

| 권장 사항 유형     | 설명                                                                                                                                            | MongoDB                     | MySQL                       | Oracle                      | PostgreSQL                  | SQL Server                  |
|-------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------|-----------------------------|-----------------------------|-----------------------------|-----------------------------|
| {{< ui >}}Function in Filter{{< /ui >}}  | 쿼리가 필터링 중인 열에 함수를 적용하여 일반적인 열 기반 인덱스를 활용할 수 없는, 리소스 소모가 큰 순차 스캔을 유발합니다. |                             |                             |                             | <i class='icon-check-bold'> |                             |
| {{< ui >}}High Disk Queue Depth{{< /ui >}} | 데이터베이스 인스턴스에서 과도한 I/O 대기가 발생하여 워크로드가 느려지고 전체 처리량에 영향을 줄 수 있습니다. <br><br>**참고**: Amazon RDS에서만 사용할 수 있습니다.  |              | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}High Impact Blocker{{< /ui >}} | 쿼리가 차단된 쿼리에 대해 상당한 대기 시간을 유발하고 있습니다.                                                                         |                             |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}High Row Count{{< /ui >}}      | 쿼리가 결과 집합에서 많은 수의 행을 반환합니다.                                                                                            |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}Long Running Query{{< /ui >}}  | 쿼리 지속 시간이 30초 임계값을 초과했습니다.                                                                                  |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}Low Disk Space{{< /ui >}}      | 데이터베이스 인스턴스의 디스크 공간이 부족합니다. <br><br>**참고**: Amazon RDS에서만 사용할 수 있습니다.                                                    |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}Missing Index{{< /ui >}}       | 쿼리의 실행 계획에서 리소스 소모가 큰 순차 스캔이 수행됩니다. 감지 시 Datadog은 인덱스를 사용하여 쿼리 속도를 높일 것을 권장합니다.                | <i class='icon-check-bold'> | <i class='icon-check-bold'> |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}Query Regression{{< /ui >}}       | 쿼리의 총 지속 시간이 크게 증가했습니다.                |                             |  <i class='icon-check-bold'>    |                             | <i class='icon-check-bold'> |                             |
| {{< ui >}}Unused Index{{< /ui >}}        | 최근 실행 계획에서 해당 인덱스가 사용되지 않았습니다.                                                                                           | <i class='icon-check-bold'> |  <i class='icon-check-bold'> |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
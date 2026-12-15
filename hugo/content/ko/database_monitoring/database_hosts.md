---
description: 데이터베이스 호스트의 상태와 구성을 탐색하고 자세히 살펴보세요.
title: 데이터베이스 호스트 탐색
---
{{< img src="database_monitoring/databases-list-4.png" alt="Datadog의 Databases 페이지" style="width:100%;" >}}

[Databases 페이지][1]에서 데이터베이스 호스트 및 [클러스터](#cluster-grouping)의 상태와 활동을 평가할 수 있습니다. 목록을 정렬하고 필터링하여 트리거된 경보, 높은 쿼리량 및 기타 기준에 따라 호스트와 클러스터의 우선순위를 지정하세요. 목록에서 호스트를 클릭하여 세부 정보 패널을 여세요.


{{< img src="database_monitoring/db-list-details-panel-cropped-3.png" alt="Databases 페이지에 있는 단일 데이터베이스 호스트의 세부 정보 패널" style="width:90%;" >}}

해당 호스트에 대한 활성 연결의 필터링 가능한 그래프 외에도 호스트 세부 정보 패널에는 다음 기능이 표시됩니다.

|                                                 | Postgres  | SQL Server | MySQL     | Oracle    |
|-------------------------------------------------|-----------|------------|-----------|-----------|
| [상위 쿼리](#top-queries)                     | {{< X >}} | {{< X >}}  | {{< X >}} | {{< X >}} |
| [저장 프로시저](#stored-procedures)         |           | {{< X >}}  |           |           |
| [메트릭](#metrics)                             | {{< X >}} | {{< X >}}  |           |           |
| [활성 연결](#active-connections)       | {{< X >}} | {{< X >}}  | {{< X >}} | {{< X >}} |
| [스키마](#schema)                               | {{< X >}} | {{< X >}}  |           |           |
| [차단 쿼리](#blocking-queries)           | {{< X >}} | {{< X >}}  | {{< X >}} | {{< X >}} |
| [호출한 서비스](#calling-services)           | {{< X >}} | {{< X >}}  | {{< X >}} |           |
| [구성 세부 정보](#configuration-details) | {{< X >}} | {{< X >}}  | {{< X >}} |           |

## 클러스터 그룹화 {#cluster-grouping}
호스트 태그가 클러스터 토폴로지의 존재를 나타내는 경우 데이터베이스 호스트 목록과 함께 {{< ui >}}Group into clusters{{< /ui >}} 토글이 나타납니다. 이 토글을 활성화하여 목록 내의 호스트를 클러스터로 그룹화하세요.

클러스터 행에는 {{< ui >}}Cluster{{< /ui >}} 배지가 표시되며 클러스터 내의 인스턴스 수가 나타납니다. 클러스터 행의 열에는 클러스터 내 모든 인스턴스의 집계된 데이터가 표시됩니다. 클러스터 행을 선택하여 펼치고 해당 클러스터에 포함된 모든 인스턴스의 목록을 확인하세요.

클러스터 그룹화는 다음 데이터베이스 기술 및 클러스터 토폴로지를 지원합니다:

<table>
  <colgroup>
    <col style="width:15%">
    <col style="width:20%">
    <col style="width:30%">
    <col style="width:35%">
  </colgroup>
  <thead>
    <tr>
      <th>데이터베이스</th>
      <th>토폴로지</th>
      <th>그룹화 태그</th>
      <th>클러스터 이름 소스</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Amazon RDS<br><em>(AWS 통합 필요)</em></td>
      <td>
        <ul>
          <li>Multi-AZ 클러스터</li>
          <li>읽기 전용 복제본</li>
        </ul>
      </td>
      <td>
        <ul>
          <li><code>dbclusteridentifier</code></li>
          <li><code>region</code></li>
          <li><code>aws_account</code></li>
        </ul>
      </td>
      <td>
        <ul>
          <li><code>dbclusteridentifier</code></li>
        </ul>
      </td>
    </tr>
    <tr>
      <td>PostgreSQL<br><em>(Agent v7.58 이상 필요)</em></td>
      <td>
        <ul>
          <li>물리적 복제</li>
        </ul>
      </td>
      <td>
        <ul>
          <li><code>system_identifier</code></li>
          <li><code>env</code></li>
        </ul>
      </td>
      <td>
        <ul>
          <li><code>postgresql_cluster_name</code> (인스턴스에서 <code>cluster_name</code> 설정)</li>
          <li>주 인스턴스 이름</li>
          <li><code>system_identifier</code></li>
        </ul>
      </td>
    </tr>
        <tr>
      <td>MySQL<br><em>(Agent v7.68 이상 필요)</em></td>
      <td>
        <ul>
          <li>일반 복제(그룹 복제 아님)</li>
        </ul>
      </td>
      <td>
        <ul>
          <li><code>cluster_uuid</code></li>
          <li><code>env</code></li>
        </ul>
      </td>
      <td>
        <ul>
          <li>주 인스턴스 이름</li>
          <li><code>cluster_uuid</code></li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

## 상위 쿼리 {#top-queries}

호스트 세부 정보 패널의 {{< ui >}}Top Queries{{< /ui >}} 탭에서 가장 일반적인 쿼리를 최대 지속 시간, 평균 지연 시간 등으로 정렬할 수 있습니다.

{{< img src="database_monitoring/db-list-top-queries.png" alt="Databases 페이지의 단일 데이터베이스 호스트에 대한 세부 정보 패널의 Top Queries 탭" style="width:90%;" >}}

쿼리 문을 클릭하면 다음 항목이 포함된 세부 정보 패널이 열립니다:
- 쿼리 인사이트
- 평균 지연 시간 및 기타 주요 메트릭에 대한 그래프
- 실행 계획
- 차단 활동
- 쿼리를 실행한 호스트
- 호출한 서비스

{{< img src="database_monitoring/db-list-query-details.png" alt="개별 상위 쿼리에 대한 세부 정보 패널" style="width:90%;" >}}

### 저장 프로시저 {#stored-procedures}

지원되는 경우 {{< ui >}}Top Queries{{< /ui >}} 탭에는 각 저장 프로시저를 이름별로 나열하고 평균 지속 시간, 논리적 읽기 횟수, 논리적 쓰기 횟수 등을 표시하는 {{< ui >}}Stored Procedures{{< /ui >}} 섹션이 포함되어 있습니다. 저장 프로시저를 확장하여 개별 SQL 쿼리를 확인하고, 쿼리를 클릭하여 세부 정보 패널을 확인하세요.

{{< img src="database_monitoring/stored-procedures.png" alt="SQL 쿼리가 표시되도록 하나를 펼친 저장 프로시저 목록" style="width:90%;" >}}

## 메트릭 {#metrics}

호스트 세부 정보 패널의 {{< ui >}}Metrics{{< /ui >}} 탭에서 시스템 상태, 쿼리 활동, 차단 작업, 함수 성능 및 기타 주요 영역에 대한 메트릭을 확인하고 필터링할 수 있습니다.

{{< img src="database_monitoring/db-list-metrics.png" alt="Databases 페이지의 단일 데이터베이스 호스트에 대한 세부 정보 패널의 Metrics 탭" style="width:90%;" >}}

## 활성 연결 {#active-connections}

호스트 세부 정보 패널의 {{< ui >}}Active Connections{{< /ui >}} 탭에는 호스트에서 실행 중인 실시간 쿼리가 표시됩니다. 쿼리 문을 클릭하면 이벤트 속성, 관련 트레이스 및 기타 관련 세부 정보가 포함된 패널이 열립니다.

{{< img src="database_monitoring/db-list-active-connections-2.png" alt="Databases 페이지의 단일 데이터베이스 호스트에 대한 세부 정보 패널의 Active Connections 탭" style="width:90%;" >}}

## 스키마 {#schema}

{{< ui >}}Schema{{< /ui >}} 탭을 사용하여 호스트의 모든 데이터베이스에 대한 데이터베이스 구조, 테이블, 열, 데이터 형식, 기존 외래 키 및 인덱싱 전략을 탐색하세요.

{{< img src="database_monitoring/db-list-schema-tab.png" alt="Databases 페이지의 단일 데이터베이스 호스트에 대한 세부 정보 패널의 Schema 탭" style="width:90%;" >}}

## 차단 쿼리 {#blocking-queries}

호스트 세부 정보 패널의 {{< ui >}}Blocking Queries{{< /ui >}} 탭에서 다음 항목에 대한 시각화를 볼 수 있습니다:

- 차단 쿼리 지속 시간
- 차단 쿼리 실행
- 대기 중인 쿼리 수

쿼리 또는 샘플을 검색하고 필터링할 수 있습니다. 세부 정보를 보려면 개별 쿼리 행을 클릭하세요.

{{< img src="database_monitoring/db-list-blocking-queries.png" alt="Databases 페이지의 단일 데이터베이스 호스트에 대한 세부 정보 패널의 Blocking Queries 탭" style="width:90%;" >}}

## 호출한 서비스 {#calling-services}

호스트 세부 정보 패널의 {{< ui >}}Calling Services{{< /ui >}} 탭에서 호스트를 호출한 서비스 목록을 볼 수 있습니다. 표시된 서비스 정보에는 서비스가 배포된 시기, 초당 호스트에 대한 요청 수, 실행된 데이터베이스 쿼리 수 등이 포함됩니다.

{{< img src="database_monitoring/db-list-calling-services.png" alt="Databases 페이지의 단일 데이터베이스 호스트에 대한 세부 정보 패널의 Calling Services 탭" style="width:90%;" >}}

서비스 행을 클릭하여 해당 APM 대시보드를 확인하세요.

## 구성 세부 정보 {#configuration-details}

<div class="alert alert-info">호스트에는 <code>collect_settings</code> 이 기능이 제대로 작동하려면 <a href="https://github.com/DataDog/integrations-core/blob/master/postgres/datadog_checks/postgres/data/conf.yaml.example#L397">인스턴스 구성</a>에서 활성화된 설정이 있어야 합니다.</div>

호스트 세부 정보 패널의 {{< ui >}}Configuration{{< /ui >}} 탭은 데이터베이스 보안을 저해하지 않으면서 호스트의 구성 매개변수를 직접 확인할 수 있는 기능을 제공합니다. 이 탭을 사용하여 잘못 구성된 데이터베이스 매개변수를 식별하고 설정을 조정하여 데이터베이스 성능을 최적화하세요.

{{< img src="database_monitoring/db-list-configuration.png" alt="Databases 페이지의 단일 데이터베이스 호스트에 대한 세부 정보 패널의 Configuration 탭" style="width:90%;" >}}

[1]: https://app.datadoghq.com/databases
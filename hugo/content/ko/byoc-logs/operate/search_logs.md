---
aliases:
- /ko/cloudprem/operate/search_logs/
description: Datadog에서 BYOC Logs 데이터를 쿼리하고 분석하는 방법 알아보기
further_reading:
- link: /byoc-logs/ingest/
  tag: 설명서
  text: BYOC Logs에 로그 수집
- link: /byoc-logs/operate/troubleshooting/
  tag: 설명서
  text: BYOC Logs 문제 해결
- link: /byoc-logs/guides/query_logs_with_ddsql/
  tag: 설명서
  text: Notebooks에서 DDSQL로 BYOC Logs 쿼리하기
- link: /logs/explorer/search_syntax/
  tag: 설명서
  text: 로그 검색 구문
- link: https://www.datadoghq.com/blog/byoc-cross-cluster-queries/
  tag: 블로그
  text: 팀과 AI 에이전트를 위한 클러스터 간 쿼리로 Datadog BYOC 전반에서 데이터 통합하기
title: BYOC Logs 검색
---
## Log Explorer에서 BYOC Logs 탐색{#explore-byoc-logs-in-log-explorer}

BYOC(Bring Your Own Cloud) Logs 인덱스 이름은 다음 형식을 따릅니다.

```text
byoc--<cluster_id>--<index_name>
```

BYOC Logs 인덱스를 검색하려면 다음 단계를 따르세요.

1. [Datadog Log Explorer][1]로 이동합니다.
2. 왼쪽 패싯 패널의 {{< ui >}}BYOC INDEXES{{< /ui >}} 아래에서 검색할 인덱스를 하나 이상 선택합니다.

특정 인덱스를 선택하여 검색 범위를 좁히거나, 클러스터 내 모든 인덱스를 선택하여 전체적으로 검색할 수 있습니다.

검색창에서 클러스터까지 지정한 이름을 사용하여 특정 인덱스를 검색할 수도 있습니다. 예를 들어 `cluster-1`에서 `application` 인덱스를 검색하려면 다음과 같이 입력하세요.

```text
index:byoc--cluster-1--application
```

## 여러 BYOC Logs 클러스터 검색 {#search-across-byoc-logs-clusters}

Log Explorer, 대시보드, 로그 모니터 또는 공개 Logs API를 사용하면 단일 쿼리로 여러 BYOC Logs 클러스터를 검색할 수 있습니다. 선택한 클러스터의 검색 결과는 하나로 합쳐집니다.

### Log Explorer 사용 {#use-log-explorer}

[Log Explorer][1] 검색창에서 각 클러스터 ID 앞에 `byoc--`를 붙입니다. `index:` 뒤에 있는 괄호 안에 이 값들을 넣고, `OR`로 구분합니다. 예를 들면 다음과 같습니다.

```text
index:(byoc--cluster-1 OR byoc--cluster-2)
```

`cluster-1` 및 `cluster-2`를 BYOC Logs 클러스터 ID로 바꿉니다.

선택한 클러스터의 일치하는 로그가 단일 목록에 나타납니다. 검색 필터 및 시간 범위에 대한 변경 사항은 선택한 모든 클러스터에 적용됩니다.

### 대시보드 및 로그 모니터 사용{#use-dashboards-and-log-monitors}

[대시보드 위젯][3] 또는 [로그 모니터][4]의 로그 검색 쿼리에 `index:(byoc--cluster-1 OR byoc--cluster-2)`와 같은 교차 클러스터 쿼리를 입력합니다.

- 대시보드에서 리전 간 서비스 오류 추적과 같이 여러 BYOC Logs 클러스터의 로그를 시각화합니다.
- 로그 모니터에서 여러 BYOC Logs 클러스터에 걸친 조건에 대해 경고합니다.

### Logs API 사용 {#use-the-logs-api}

[로그 검색 엔드포인트][2](`POST /api/v2/logs/events/search`)로 요청을 보냅니다. `filter.query`를 여러 BYOC Logs 클러스터를 지정하는 쿼리로 설정합니다. 예를 들면 다음과 같습니다.

```json
{
  "filter": {
    "from": "now-15m",
    "to": "now",
    "query": "index:(byoc--cluster-1 OR byoc--cluster-2)"
  }
}
```

## DDSQL로 BYOC Logs 쿼리하기{#query-byoc-logs-with-ddsql}

[Datadog Notebooks][5]에서 [DDSQL][6](미리 보기)을 사용하여 BYOC Logs 인덱스를 쿼리할 수 있습니다. `app_logs`이라는 이름의 로그 데이터 소스 셀을 `index:byoc--cluster-1--application`과 같은 쿼리로 추가한 다음, SQL 분석 셀에서 이름으로 해당 셀을 쿼리합니다. 예를 들면 다음과 같습니다.

```sql
SELECT service, COUNT(*) AS events
FROM app_logs
GROUP BY service
ORDER BY events DESC
```

설정 단계 및 추가 예제 쿼리는 [Notebooks에서 DDSQL로 BYOC Logs 쿼리하기][7]를 참조하세요.

## 검색 제한 사항 {#search-limitations}

BYOC Logs 인덱스는 다른 Datadog 로그 인덱스와 함께 쿼리할 수 없습니다. 또한 Flex Logs는 BYOC Logs와 동시에 지원되지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs
[2]: /ko/api/latest/logs/#search-logs
[3]: /ko/dashboards/widgets/
[4]: /ko/monitors/types/log/
[5]: /ko/notebooks/advanced_analysis/
[6]: /ko/ddsql_reference/
[7]: /ko/byoc-logs/guides/query_logs_with_ddsql/
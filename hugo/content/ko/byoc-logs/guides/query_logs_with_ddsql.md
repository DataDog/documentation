---
description: Datadog Notebooks에서 DDSQL을 사용하여 BYOC Logs 인덱스에 저장된 로그를 쿼리하는 방법을 알아보세요.
further_reading:
- link: /ddsql_reference/
  tag: 설명서
  text: DDSQL 참조
- link: /notebooks/advanced_analysis/
  tag: 설명서
  text: Notebooks의 분석 기능
- link: /byoc-logs/operate/search_logs/
  tag: 설명서
  text: BYOC Logs 검색
title: Notebooks에서 DDSQL로 BYOC Logs 쿼리
---
<div class="alert alert-info">BYOC Logs에 대한 DDSQL 지원은 현재 미리 보기 상태입니다.</div>

## 개요 {#overview}

[Datadog Notebooks][2]에서 [DDSQL][1]을 사용하여 Bring Your Own Cloud(BYOC) Logs 인덱스에 저장된 로그에 대해 SQL 쿼리를 실행합니다. DDSQL을 사용하면 다음을 수행할 수 있습니다.

- 로그 데이터 집계, 버킷팅 및 순위 지정
- 문자열, 시간 및 네트워크 함수 적용
- 윈도우 함수 사용
- 단일 쿼리에서 둘 이상의 BYOC Logs 클러스터의 로그 조인

## 전제 조건 {#prerequisites}

- 로그가 수집된 실행 중인 BYOC Logs 배포 환경.
- [Datadog Notebooks][3]에 대한 액세스 권한.
- `byoc--<CLUSTER_NAME>--<INDEX_NAME>` 형식의 BYOC Logs 인덱스 이름. [Log Explorer][4]의 {{< ui >}}BYOC INDEXES{{< /ui >}}에서 찾을 수 있습니다.

## BYOC Logs 쿼리 {#query-byoc-logs}

DDSQL로 BYOC Logs를 쿼리하려면 BYOC Logs 인덱스에서 로그를 선택하는 데이터 소스 셀을 추가합니다. 그런 다음 분석 셀에서 해당 셀을 쿼리합니다.

### BYOC Logs 데이터 소스 추가 {#add-a-byoc-logs-data-source}

1. 노트북에서 `/datasource`를 입력하고 <kbd>Enter</kbd>를 누르거나 페이지 하단의 {{< ui >}}Data Source{{< /ui >}} 타일을 클릭합니다.
1. 데이터 소스로 {{< ui >}}Logs{{< /ui >}}를 선택합니다.
1. 검색창에 BYOC Logs 인덱스가 포함된 쿼리를 입력합니다. 예를 들면 다음과 같습니다.

   ```text
   index:byoc--cluster-1--application service:(checkout OR payments)
   ```

   클러스터의 모든 인덱스를 쿼리하려면 `index:byoc--<CLUSTER_NAME>` 형식을 사용합니다.
1. 셀 이름을 `app_logs` 등의 짧은 이름으로 바꿉니다. 이 이름을 SQL 쿼리의 표 이름으로 사용합니다.

쿼리하거나 조인하려는 각 로그 세트에 대해 별도의 데이터 소스 셀을 추가합니다. 이 페이지의 예제에서는 두 개의 데이터 소스를 사용합니다.

| 데이터 소스 이름 | 쿼리 | 예제에 사용된 속성 |
|------------------|-------|-----------------------------|
| `app_logs` | `index:byoc--cluster-1--application` | `@latency_ms` |
| `access_logs` | `index:byoc--cluster-2--access` | `@status_code`, `@duration_ms`, `@url`, `@user_agent` |

### SQL 쿼리 작성{#write-a-sql-query}

1. 노트북에서 `/sql` 입력 후 <kbd>Enter</kbd> 키를 누르거나 페이지 하단의 {{< ui >}}SQL Query{{< /ui >}} 타일을 클릭합니다.
1. 쿼리를 작성합니다. 데이터 소스 셀 이름을 표 이름으로 사용합니다.
1. {{< ui >}}Run{{< /ui >}}를 클릭합니다.

`timestamp`, `host`, `service`, `status`, `message` 등의 예약된 속성을 이름으로 참조합니다. 다른 속성은 `@` 접두사를 사용하여 큰따옴표로 묶어 참조합니다(예: `"@latency_ms"`). 예를 들면 다음과 같습니다.

```sql
SELECT service, COUNT(*) AS events
FROM app_logs
GROUP BY service
ORDER BY events DESC
```

## 쿼리 예시 {#example-queries}

지원되는 전체 구문 및 함수 목록은 [DDSQL 참조][1]를 참조하세요.

다음 예제에서는 [BYOC Logs 데이터 소스 추가](#add-a-byoc-logs-data-source) 섹션에 설명된 `app_logs` 및 `access_logs` 데이터 소스 셀을 사용합니다. 표 및 속성 이름을 사용자 고유의 이름으로 바꿉니다.

### 서비스별 지연 시간 통계{#latency-statistics-per-service}

이 쿼리를 사용하여 서비스 간 평균, 최대 및 백분위수 지연 시간을 비교합니다.

```sql
SELECT service,
       COUNT(*) AS events,
       ROUND(AVG("@latency_ms"), 2) AS avg_ms,
       MAX("@latency_ms") AS max_ms,
       APPROX_PERCENTILE(0.95) WITHIN GROUP (ORDER BY "@latency_ms") AS p95_ms,
       APPROX_PERCENTILE(0.99) WITHIN GROUP (ORDER BY "@latency_ms") AS p99_ms
FROM app_logs
GROUP BY service
ORDER BY p99_ms DESC
```

### 지연 시간별 로그 버킷화{#bucket-logs-by-latency}

이 쿼리를 사용하여 로그를 지연 시간 범위별로 그룹화하고 각 범위의 로그 수를 계산합니다.

```sql
SELECT CASE
         WHEN "@latency_ms" < 10 THEN 'a. under 10ms'
         WHEN "@latency_ms" < 100 THEN 'b. 10-100ms'
         WHEN "@latency_ms" < 1000 THEN 'c. 100ms-1s'
         ELSE 'd. over 1s'
       END AS latency_bucket,
       COUNT(*) AS events
FROM app_logs
GROUP BY CASE
         WHEN "@latency_ms" < 10 THEN 'a. under 10ms'
         WHEN "@latency_ms" < 100 THEN 'b. 10-100ms'
         WHEN "@latency_ms" < 1000 THEN 'c. 100ms-1s'
         ELSE 'd. over 1s'
       END
ORDER BY latency_bucket
```

### 서비스별 서버 오류율{#server-error-rate-per-service}

이 쿼리를 사용하여 5xx 응답 비율이 가장 높은 서비스를 찾으세요.

```sql
SELECT service,
       COUNT(*) AS requests,
       SUM(CASE WHEN "@status_code" >= 500 THEN 1 ELSE 0 END) AS server_errors,
       ROUND(100.0 * SUM(CASE WHEN "@status_code" >= 500 THEN 1 ELSE 0 END) / COUNT(*), 2) AS error_pct
FROM access_logs
GROUP BY service
ORDER BY error_pct DESC
```

### 분당 로그 볼륨{#log-volume-per-minute}

이 쿼리를 사용하여 1분 간격으로 로그를 집계하고 볼륨의 급증 또는 급락을 파악하세요.

```sql
SELECT DATE_TRUNC('minute', timestamp) AS minute,
       COUNT(*) AS events
FROM app_logs
GROUP BY DATE_TRUNC('minute', timestamp)
ORDER BY minute
```

### 사용자 에이전트별 요청 분류{#classify-requests-by-user-agent}

이 쿼리를 사용하여 사용자 에이전트를 기반으로 봇이나 모바일 장치와 같은 클라이언트 유형별로 요청을 그룹화하세요.

```sql
SELECT CASE
         WHEN REGEXP_LIKE("@user_agent", 'bot|crawl|spider', 'i') THEN 'bot'
         WHEN REGEXP_LIKE("@user_agent", 'Android', 'i') THEN 'android'
         WHEN REGEXP_LIKE("@user_agent", 'iPhone|iPad', 'i') THEN 'ios'
         ELSE 'other'
       END AS client_type,
       COUNT(*) AS requests
FROM access_logs
GROUP BY CASE
         WHEN REGEXP_LIKE("@user_agent", 'bot|crawl|spider', 'i') THEN 'bot'
         WHEN REGEXP_LIKE("@user_agent", 'Android', 'i') THEN 'android'
         WHEN REGEXP_LIKE("@user_agent", 'iPhone|iPad', 'i') THEN 'ios'
         ELSE 'other'
       END
ORDER BY requests DESC
```

### 서비스별 상위 3개 호스트{#top-three-hosts-per-service}

이 쿼리를 사용하여 각 서비스 내에서 로그 볼륨별로 호스트 순위를 매기고 상위 3개를 반환하세요.

```sql
SELECT service, host, events
FROM (
  SELECT service,
         host,
         COUNT(*) AS events,
         ROW_NUMBER() OVER (PARTITION BY service ORDER BY COUNT(*) DESC) AS rn
  FROM app_logs
  GROUP BY service, host
) AS ranked
WHERE rn <= 3
ORDER BY service, events DESC
```

### 두 BYOC Logs 클러스터의 로그 조인 {#join-logs-from-two-byoc-logs-clusters}

이 쿼리를 사용하여 한 클러스터의 애플리케이션 지연 시간과 다른 클러스터의 HTTP 서버 오류율을 비교하세요.

```sql
SELECT a.service,
       ROUND(a.avg_latency_ms, 2) AS app_avg_latency_ms,
       x.server_error_pct
FROM (SELECT service, AVG("@latency_ms") AS avg_latency_ms
      FROM app_logs
      GROUP BY service) AS a
INNER JOIN
     (SELECT service,
             ROUND(100.0 * SUM(CASE WHEN "@status_code" >= 500 THEN 1 ELSE 0 END) / COUNT(*), 2) AS server_error_pct
      FROM access_logs
      GROUP BY service) AS x
  ON a.service = x.service
ORDER BY x.server_error_pct DESC
```

### 공통 표 표현식으로 쿼리 결합 {#combine-queries-with-a-common-table-expression}

공통 표 표현식(CTE)을 사용하여 중간 결과를 정의하고 그 결과를 이름으로 쿼리하세요. 이 쿼리는 로그가 100개를 초과하는 서비스만 유지합니다.

```sql
WITH per_service AS (
  SELECT service, COUNT(*) AS events, AVG("@latency_ms") AS avg_ms
  FROM app_logs
  GROUP BY service
)
SELECT service, events, ROUND(avg_ms, 2) AS avg_ms
FROM per_service
WHERE events > 100
ORDER BY events DESC
```

## 제한 사항 및 권장 사항 {#limitations-and-recommendations}

- 인라인 계산 필드는 지원되지 않습니다. 값을 도출하려면 분석 셀에서 `CASE` 문이나 산술 연산과 같은 SQL 표현식을 사용하세요.
- 정규 표현식 함수와 `UNNEST`을 사용하면 `message`처럼 큰 필드에서 시간 초과가 발생할 수 있습니다. URL이나 사용자 에이전트와 같은 더 짧은 속성에 적용하세요.
- IP 주소 속성에 네트워크 주소 함수를 사용하려면 먼저 해당 속성을 `inet` 형식으로 캐스팅하세요. 예: `CAST("@client_ip" AS inet) << CAST('10.0.0.0/8' AS inet)`.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/ddsql_reference/
[2]: /ko/notebooks/advanced_analysis/
[3]: https://app.datadoghq.com/notebook/list
[4]: https://app.datadoghq.com/logs
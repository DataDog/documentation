---
further_reading:
- link: /logs/log_configuration/processors
  tag: 설명서
  text: 로그 처리 방법 알아보기
- link: /logs/log_configuration/parsing
  tag: 설명서
  text: 구문 분석에 대해 알아보기
- link: /logs/live_tail/
  tag: 설명서
  text: Datadog 라이브 테일링 기능
- link: /logs/explorer/
  tag: 설명서
  text: 로그 탐색 방법 보기
- link: /logs/logging_without_limits/
  tag: 설명서
  text: 제한 없는 로깅*
title: 페이지네이션을 사용하여 여러 로그 수집
---
## 개요 {#overview}

[Logs API][1]가 한 번의 응답으로 반환하는 최대 로그 수보다 긴 로그 목록을 검색하려면 페이지네이션을 사용합니다. 최대값은 v1 API의 경우 `1000`개 로그, v2 API의 경우 `5000`개 로그입니다.

적절한 API 엔드포인트로 POST 요청을 보내 Datadog 사이트에서 로그를 검색할 수 있습니다. URL의 `<DATADOG_SITE>`를 실제 Datadog 사이트 도메인(`{{< region-param key="dd_site" >}}`).

{{< tabs >}}

{{% tab "V1 API" %}}

먼저 지정된 시간 범위의 특정 쿼리와 같이 주어진 맥락에 맞는 로그를 검색할 쿼리를 생성합니다.

```bash
curl -X POST "https://api.<DATADOG_SITE>/api/v1/logs-queries/list" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_CLIENT_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_CLIENT_APP_KEY}" \
-d '{
        "limit": 50,
        "query": "*",
        "sort": "desc",
        "time": {
            "from": "2019-08-06T00:00:00Z",
            "to": "2019-08-07T00:00:00Z"
        }
    }'
```

결과 예시:

```json
{
  "logs": ["(...)"],
  "nextLogId": "AAAAAAAAAAAAAAAABBBBBBBBBBBBBBCCCCCCCCCCDDDDDDDDDD",
  "status": "done",
  "requestId": "cDdWYB0tAm1TYHFsQVZ2R05QWm9nQXx5cFM4aExkLVFPNlhZS21RTGxTUGZ3"
}
```

`logs` 매개변수는 로그 객체의 배열이며, 쿼리의 `limit` 매개변수에 지정된 수만큼의 로그를 최대한 포함합니다. 이 매개변수는 기본적으로 `50`이지만, 최대 `1000`까지 설정할 수 있습니다. 쿼리와 일치하는 로그 수가 `limit`보다 크면 `nextLogId` 매개변수는 `null`과 같지 않습니다.

**`nextLogId` 매개변수가 `null` 이외의 값을 반환하면, 입력한 쿼리가 반환된 로그보다 더 많은 로그와 일치했음을 나타냅니다**.

다음 로그 페이지를 검색하려면 쿼리를 다시 보내되, 이번에는 이전 호출의 `nextLogId` 값을 사용하는 `startAt` 매개변수를 포함합니다.

```bash
curl -X POST "https://api.<DATADOG_SITE>/api/v1/logs-queries/list" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_CLIENT_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_CLIENT_APP_KEY}" \
-d '{
        "limit": 1000,
        "query": "*",
        "startAt": "AAAAAAAAAAAAAAAABBBBBBBBBBBBBBCCCCCCCCCCDDDDDDDDDD",
        "sort": "desc",
        "time": {
            "from": "2019-08-06T00:00:00Z",
            "to": "2019-08-07T00:00:00Z"
        }
    }'
```

다음과 같은 결과가 반환됩니다.

```json
{
  "logs": ["(...)"],
  "nextLogId": "EEEEEEEEEEEEEEEEFFFFFFFFFFFFFFGGGGGGGGGGHHHHHHHHHH",
  "status": "done",
  "requestId": "YVhETk5jQy1TQkDFSFjqU3fhQMh5QXx6M2pSUlA1ODhXNk5PT2NOSUVndThR"
}
```

모든 로그 페이지를 보려면 이전 호출의 `nextLogId` 값을 `startAt` 매개변수로 사용하여 쿼리를 계속 다시 보냅니다. `nextLogId`이 `null`를 반환하면 쿼리와 관련된 모든 로그 페이지를 검색한 것입니다.

**참고**: 페이지네이션 결과를 더 잘 제어하려면 절대 `time` 매개변수를 사용하고 `now` 키워드는 사용하지 않습니다.

{{% /tab %}}

{{% tab "V2 API" %}}
먼저 지정된 시간 범위의 특정 쿼리와 같이 주어진 맥락에 맞는 로그를 검색할 쿼리를 생성합니다.

```bash
curl -X POST "https://api.<DATADOG_SITE>/api/v2/logs/events/search" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_CLIENT_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_CLIENT_APP_KEY}" \
-d '{
      "filter":
              {
                "from": "2019-08-06T00:00:00Z",
                "to": "2019-08-07T00:00:00Z",
                "query": "@datacenter:us @role:db"
               },
      "page":
              {
                  "limit":50
        }
}'
```
결과 예시:

```json
{
  "meta": {
    "page": {
      "after": "eyJhZnRlciI6IkFRQUFBWE4tV0ZVbzZFRGRnZ0FBQUFCQldFNHRWMFpwVG1jelgwRTJURjlaVjBGQlFRIn0"
    }
  },
  "data": [
    {
      "attributes": {"..."},
      "id": "AQAAAXN-WFUo6EDdggAAAABBWE4tV0ZpTmczX0E2TF9ZV0FBQQ",
      "type": "log"
    }
  ],
  "links": {
    "next": "https://api.datadoghq.com/api/v2/logs/events?filter%5Bto%5D=1595552587369&page%5Bcursor%5D=eyJhZnRlciI6IkFRQUFBWE4tV0ZVbzZFRGRnZ0FBQUFCQldFNHRWMFpwVG1jelgwRTJURjlaVjBGQlFRIn0&page%5Blimit%5D=1&filter%5Bfrom%5D=1595552579929"
  }
}
```
`data` 매개변수는 로그 객체의 배열이며, 쿼리의 `limit` 매개변수에 지정된 수만큼의 로그를 최대한 포함합니다. 이 매개변수는 기본적으로 `10`이지만, 최대 `5000`까지 설정할 수 있습니다.

다음 로그 페이지를 보려면 이전 호출의 `after` 값을 사용하는 `cursor` 매개변수를 포함하여 쿼리를 계속 다시 보냅니다. `data`이 `null`을 반환하면 쿼리와 관련된 모든 로그 페이지를 검색한 것입니다.

```bash
curl -X POST https://api.<DATADOG_SITE>/api/v2/logs/events/search \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_CLIENT_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_CLIENT_APP_KEY}" \
-d '{
      "filter":
              {
                "from": "2019-08-06T00:00:00Z",
                "to": "2019-08-07T00:00:00Z",
                "query": "@datacenter:us @role:db"
               },
      "page":
              {
                  "cursor": "eyJhZnRlciI6IkFRQUFBWE4tV0ZVbzZFRGRnZ0FBQUFCQldFNHRWMFpwVG1jelgwRTJURjlaVjBGQlFRIn0",
                  "limit": 50
        }
}'
```
다음과 같은 결과가 반환됩니다.

```json
{
  "meta": {
    "page": {
      "after": "eyJhZnRlciI6IkFRQUFBWE4tV0VsdzZFRGRnUUFBQUFCQldFNHRWMFV5UzJjelgwRTJURjlaY1d0QlFRIn0"
    }
  },
  "data": [
    {
      "attributes": {"..."},
      "id": "AQAAAXN-WElw6EDdgQAAAABBWE4tV0UyS2czX0E2TF9ZcWtBQQ",
      "type": "log"
    }
  ],
  "links": {
    "next": "https://api.datadoghq.com/api/v2/logs/events?filter%5Bto%5D=1595552587369&page%5Bcursor%5D=eyJhZnRlciI6IkFRQUFBWE4tV0VsdzZFRGRnUUFBQUFCQldFNHRWMFV5UzJjelgwRTJURjlaY1d0QlFRIn0&page%5Blimit%5D=10&filter%5Bfrom%5D=1595552579929"
  }
}
```

{{% /tab %}}

{{< /tabs >}}

## Further Reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

*Logging without Limits는 Datadog, Inc.의 상표입니다.

[1]: /ko/api/v1/logs/#get-a-list-of-logs
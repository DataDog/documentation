---
aliases:
- /ko/cloudprem/quickstart/
description: 5분 이내에 로컬에서 BYOC Logs 시작하기
further_reading:
- link: /byoc-logs/install/docker/
  tag: 설명서
  text: BYOC Logs Docker 설치
- link: /byoc-logs/ingest_logs/rest_api/
  tag: 설명서
  text: BYOC Logs REST API
title: BYOC Logs 퀵스타트
---
## 개요 {#overview}

5분 이내에 로컬에서 BYOC(Bring Your Own Cloud) Logs를 시작하세요. 이 퀵스타트에서는 다음 내용을 다룹니다.
1. Docker를 사용하여 로컬에서 BYOC Logs를 시작합니다.
2. 클러스터 상태를 확인합니다.
3. 'Hello World' 로그를 전송합니다.
4. Datadog Log Explorer에서 로그를 확인합니다.

## 전제 조건 {#prerequisites}

- BYOC Logs에 대한 액세스. 액세스를 요청하려면 Datadog 계정 팀에 문의하세요.
- **Datadog API 키**: [API 키 가져오기][2].
- **Docker**: [Docker 설치][3].

## 1단계: BYOC Logs 시작 {#step-1-start-byoc-logs}

로컬 BYOC Logs 인스턴스를 시작하려면 터미널에서 다음 명령을 실행하세요. `<YOUR_API_KEY>`를 실제 Datadog API 키로 교체합니다.

```shell
export DD_API_KEY="<YOUR_API_KEY>"
export DD_SITE="datadoghq.com"

docker run -d \
  --name byoc-logs \
  -v $(pwd)/qwdata:/quickwit/qwdata \
  -e DD_SITE=${DD_SITE} \
  -e DD_API_KEY=${DD_API_KEY} \
  -p 127.0.0.1:7280:7280 \
  datadog/cloudprem run
```

## 2단계: BYOC Logs 콘솔에서 상태 확인 {#step-2-verify-status-in-the-byoc-logs-console}

Datadog에서 [BYOC Logs 콘솔][4]로 이동하여 클러스터가 연결되었는지 확인하세요. `connected` 상태가 표시되어야 합니다.

{{< img src="/cloudprem/quickstart/clouprem_console.png" alt="클러스터 연결 상태를 보여주는 BYOC Logs 콘솔 스크린샷" style="width:100%;" >}}

## 3단계: 로그 전송 {#step-3-send-a-log}

터미널에서 API를 사용하여 'Hello World' 로그 항목을 로컬 BYOC Logs 인스턴스로 직접 전송합니다.

```shell
curl -X POST "http://localhost:7280/api/v2/logs" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -d '[
    {
      "message": "Hello world from BYOC Logs",
      "level": "info",
      "service": "demo"
    }
  ]'
```

## 4단계: 로그 탐색 {#step-4-explore-logs}

1. [Datadog Log Explorer][5]로 이동합니다.
2. 왼쪽 패싯 패널에서 {{< ui >}}BYOC INDEXES{{< /ui >}} 아래의 인덱스 확인란을 선택합니다.
3. 'Hello world from BYOC Logs' 로그 항목이 표시되어야 합니다.

{{< img src="/cloudprem/quickstart/cloudprem_indexes.png" alt="Datadog Log Explorer의 BYOC Logs 인덱스 선택" style="width:100%;" >}}

## 다음 단계 {#next-steps}

BYOC Logs가 실행 중이면 다음 작업을 수행할 수 있습니다.
- [Datadog Agent로 로그 전송][6]하여 컨테이너에서 로그를 자동으로 수집합니다.
- [Observability Pipelines로 로그 전송][7].

[2]: /ko/account_management/api-app-keys/#add-an-api-key-or-client-token
[3]: https://docs.docker.com/get-docker/
[4]: https://app.datadoghq.com/byoc-logs
[5]: https://app.datadoghq.com/logs
[6]: /ko/byoc-logs/ingest/agent/
[7]: /ko/byoc-logs/ingest/observability_pipelines/
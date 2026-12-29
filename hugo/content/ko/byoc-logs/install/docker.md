---
aliases:
- /ko/cloudprem/install/docker/
description: Docker 또는 Docker Compose를 사용하여 로컬에서 로그용 BYOC를 시작하는 방법을 알아보세요.
further_reading:
- link: /byoc-logs/ingest/
  tag: 설명서
  text: 로그 수집 구성
- link: /byoc-logs/configure/
  tag: 설명서
  text: 로그용 BYOC 구성
title: Docker를 사용하여 로컬에 로그용 BYOC 설치
---
## 개요 {#overview}

<div class="alert alert-warning">
<strong>이 설치 방법은 로컬 평가 전용입니다.</strong> Docker를 사용한 프로덕션 배포는 지원되지 않습니다. 프로덕션 워크로드의 경우, <a href="/byoc-logs/install/">지원되는 Kubernetes 플랫폼</a> (EKS, GKE 또는 AKS)에 로그용 BYOC를 배포하세요.
</div>

이 설치 가이드에서는 독립형 Docker 컨테이너 또는 Docker Compose를 사용하여 로컬에서 Datadog 로그용 BYOC(Bring Your Own Cloud)를 실행하는 방법을 설명합니다. 다음 단계에 따라 BYOC 기능을 살펴보고 Datadog으로 로그 수집을 테스트하는 데 적합한 최소한의 BYOC 환경을 머신에 배포하세요.

## 전제 조건 {#prerequisites}

BYOC를 시작하기 전에 다음 사항을 확인하세요.

- BYOC 기능이 활성화된 **Datadog 계정**.
- **API 자격 증명**: [Datadog API 키][2]를 준비하세요.
- **Docker**: 머신에 [Docker][4]가 설치되어 실행 중이어야 합니다.
- **Docker Compose** (선택 사항): 단일 명령으로 설정하기 위한 [Docker Compose][5].

## 설치 단계 {#installation-steps}

다음 설치 방법 중 하나를 선택하세요.

1. **독립형 Docker 컨테이너**: 테스트를 위한 최소 설정
2. **Docker Compose**: 단일 명령으로 BYOC와 Datadog Agent 실행

{{< tabs >}}
{{% tab "독립형 Docker 설정" %}}

이 방법은 최소한의 BYOC 설정을 위해 개별 Docker 컨테이너를 사용합니다.

Datadog 자격 증명을 환경 변수로 내보내세요.

```shell
export DD_SITE="datadoghq.com"  # or your specific Datadog site
export DD_API_KEY="your_datadog_api_key"
```

### 1단계: BYOC 시작 {#step-1-start-byoc-logs}

데이터 디렉터리를 생성하고 BYOC 컨테이너를 시작합니다.

```shell
# Start BYOC
docker run -d \
  --name byoc-logs \
  -v $(pwd)/qwdata:/quickwit/qwdata \
  -e DD_SITE=${DD_SITE} \
  -e DD_API_KEY=${DD_API_KEY} \
  -p 127.0.0.1:7280:7280 \
  datadog/cloudprem run
```

### 2단계: Datadog Agent 시작 {#step-2-start-the-datadog-agent}

로컬 컨테이너에서 로그를 수집하여 BYOC로 보내려면 Datadog Agent를 시작합니다.

```shell
docker run \
  --name dd-agent \
  -e DD_API_KEY=${DD_API_KEY} \
  -e DD_SITE=${DD_SITE} \
  -e DD_DOGSTATSD_NON_LOCAL_TRAFFIC=true \
  -e DD_ENV=dev \
  -e DD_LOGS_ENABLED=true \
  -e DD_LOGS_CONFIG_LOGS_DD_URL=http://host.docker.internal:7280 \
  -e DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true \
  -e DD_CONTAINER_EXCLUDE="name:dd-agent" \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -v /proc/:/host/proc/:ro \
  -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
  -v /var/lib/docker/containers:/var/lib/docker/containers:ro \
  registry.datadoghq.com/agent:latest
```
{{% /tab %}}

{{% tab "Docker Compose 설정" %}}

이 방법은 Datadog Agent 통합이 포함된 BYOC 설정을 제공합니다.

### 1단계: Docker Compose 파일 생성 {#step-1-create-the-docker-compose-file}

작업 디렉터리에 `docker-compose.yml` 파일을 생성합니다.

```yaml
services:
  byoc-logs:
    image: datadog/cloudprem:edge
    command: ["run"]
    ports:
      - "127.0.0.1:7280:7280"
    environment:
      - DD_SITE=${DD_SITE:-datadoghq.com}
      - DD_API_KEY=${DD_API_KEY}
    volumes:
      - ./qwdata:/quickwit/qwdata
    restart: unless-stopped

  datadog-agent:
    image: registry.datadoghq.com/agent:latest
    environment:
      - DD_API_KEY=${DD_API_KEY}
      - DD_SITE=${DD_SITE:-datadoghq.com}
      - DD_DOGSTATSD_NON_LOCAL_TRAFFIC=true
      - DD_LOGS_ENABLED=true
      - DD_LOGS_CONFIG_LOGS_DD_URL=http://byoc-logs:7280
      - DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true
      - DD_LOGS_CONFIG_EXPECTED_TAGS_DURATION=100000
      - DD_CONTAINER_EXCLUDE="name:datadog-agent"
      - DD_ENV=dev
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
      - /proc/:/host/proc/:ro
      - /sys/fs/cgroup/:/host/sys/fs/cgroup:ro
      - /var/lib/docker/containers:/var/lib/docker/containers:ro
    depends_on:
      byoc-logs:
        condition: service_healthy
    restart: unless-stopped
```

Docker Compose 설정:
1. BYOC를 시작하고 정상 상태가 될 때까지 기다립니다.
2. 컨테이너 로그를 수집하기 위해 Datadog Agent를 시작합니다.

### 2단계: 환경 변수 설정 {#step-2-set-environment-variables}

같은 디렉터리에 `.env` 파일을 생성합니다.

```shell
DD_SITE=datadoghq.com
DD_API_KEY=your_datadog_api_key
```

### 3단계: docker compose 시작 {#step-3-start-docker-compose}

```shell
docker compose up -d
```
{{% /tab %}}
{{< /tabs >}}

## 다음 단계 {#next-steps}

어떤 방법으로든 BYOC를 시작한 후, 설치가 올바르게 작동하는지 확인합니다.

### BYOC 상태 확인 {#check-byoc-logs-status}

**BYOC가 실행 중인지 확인**:

```shell
curl http://localhost:7280/api/v1/version
```

버전 정보가 포함된 응답이 표시되어야 합니다.

### 로그 전송 {#send-a-log}

터미널에서 API를 사용하여 'Hello World' 로그 항목을 로컬 BYOC 인스턴스로 직접 보냅니다.

```shell
curl -X POST "http://localhost:7280/api/v2/logs" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -d '[
    {
      "message": "Hello world from BYOC",
      "level": "info",
      "service": "demo"
    }
  ]'
```

### Log Explorer에서 로컬 로그 검색 {#search-your-local-logs-from-the-log-explorer}

BYOC가 실행 중인지 확인하세요. Log Explorer에서 BYOC 인덱스를 선택하여 로그를 검색하고 분석하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/
[2]: https://app.datadoghq.com/organization-settings/api-keys
[4]: https://docs.docker.com/get-docker/
[5]: https://docs.docker.com/compose/install/
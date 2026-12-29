---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: 설명서
  text: OpenTelemetry Collector 설정
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: 블로그
  text: OTel 사용자가 Datadog에서 데이터베이스를 기본적으로 모니터링하는 방법
title: Redis 메트릭
---
## 개요 {#overview}

{{< img src="/opentelemetry/collector_exporter/redis_metrics.png" alt="적중률, 차단된 클라이언트, 키스페이스 크기, 저장되지 않은 변경 사항 및 기본 링크 다운타임을 보여주는 타일이 있는 Redis - Overview 대시보드" style="width:100%;" >}}

[Redis 수신기][1]는 [Redis - Overview][3] 대시보드와 Redis 고메모리 모니터에 표시되는 Redis 메트릭을 수집합니다. `redisreceiver`의 최신 버전 사양에 따라 수신기를 구성하세요.

자세한 내용은 [Redis 수신기][1]에 대한 OpenTelemetry 프로젝트 설명서를 참조하세요.

## 설정 {#setup}

Datadog에서 사용하기 위한 OpenTelemetry 기반 Redis 메트릭 수집:

1. OpenTelemetry Collector 구성에서 [Redis 수신기][1]를 구성합니다.
2. 수신기의 누적 합계를 Datadog에서 요구하는 메트릭 유형으로 변환하는 프로세서를 구성합니다.
3. Collector 구성에 서비스 파이프라인을 추가합니다.
4. Datadog으로 내보내는 OTLP HTTP 내보내기(`otlp_http`)를 사용하여 [권장 구성][4]으로 OpenTelemetry Collector를 설정합니다.

### Redis 수신기 {#redis-receiver}

```yaml
receivers:
  redis/redis-host-1:
    endpoint: "<HOST>:<PORT>"
    password: "<PASSWORD>"
    collection_interval: 10s
    metrics:
      redis.maxmemory:
        enabled: true

processors:
  resource/redis-host-1:
    attributes:
      - action: insert
        key: datadog.host.name
        value: <HOSTNAME>
  transform/redis-host-1:
    metric_statements:
      - context: metric
        statements:
          - convert_sum_to_gauge() where metric.name == "redis.keys.evicted"
          - convert_sum_to_gauge() where metric.name == "redis.keys.expired"
          - convert_sum_to_gauge() where metric.name == "redis.connections.rejected"
  cumulativetodelta/redis-host-1:
    include:
      match_type: strict
      metrics:
        - redis.commands.processed
        - redis.cpu.time
        - redis.keyspace.hits
        - redis.keyspace.misses
  deltatorate/redis-host-1:
    metrics:
      - redis.commands.processed
      - redis.cpu.time
      - redis.keyspace.hits
      - redis.keyspace.misses
```

`<HOST>` 및 `<PORT>`를 Redis 서버 주소로 바꾸고, `<HOSTNAME>`을 Datadog에 표시할 호스트 이름으로 바꿉니다. Redis 서버에 비밀번호가 필요하지 않으면 `password` 줄을 제거하세요.

`redis.mem.maxmemory` Redis 서버에서 `maxmemory`이 설정된 경우에만 값을 보고합니다.

자세한 구성 옵션 및 요구 사항은 [Redis 수신기 설명서][1]를 참조하세요.

### 서비스 파이프라인 {#service-pipelines}

Collector 구성의 `service.pipelines` 아래에 이 파이프라인을 추가합니다. `otlp_http` 내보내기는 [권장 구성][4]에서 제공됩니다.

```yaml
service:
  pipelines:
    metrics/redis-host-1:
      receivers: [redis/redis-host-1]
      processors: [resource/redis-host-1, transform/redis-host-1, cumulativetodelta/redis-host-1, deltatorate/redis-host-1]
      exporters: [otlp_http]
```

## 수집된 데이터 {#data-collected}

{{< mapping-table resource="redis.csv">}}

`redis.db.keys` 및 `redis.db.expires`의 `db` 속성은 Datadog `redis_db` 태그에 매핑됩니다.

OpenTelemetry와 Datadog 메트릭 이름 간의 전체 매핑은 [OpenTelemetry 메트릭 매핑][2]을 참조하세요.

### 알려진 제한 사항 {#known-limitations}

- 수신기는 `db`을 `0`와 같은 접두사 없는 데이터베이스 인덱스로 설정하는 반면, Agent는 `redis_db:db0`에 태그를 지정합니다. OpenTelemetry 시리즈는 `redis_db:0`로 나타나므로 `redis_db:db0`와 같은 필터와 일치하지 않습니다. Redis - Overview 대시보드는 `redis_db`을 기준으로 필터링하거나 그룹화하지 않습니다.
- 이러한 Datadog 메트릭에는 Redis 수신기 대응 항목이 없습니다:
  - `redis.info.latency_ms`
  - `redis.key.length`
  - `redis.replication.delay`
  - `redis.replication.master_link_down_since_seconds`
  - `redis.slowlog.micros.95percentile`
  - `redis.slowlog.micros.count`

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/redisreceiver
[2]: /ko/opentelemetry/mapping/metrics_mapping/
[3]: https://app.datadoghq.com/dash/integration/15/redis---overview
[4]: /ko/opentelemetry/setup/collector_exporter/
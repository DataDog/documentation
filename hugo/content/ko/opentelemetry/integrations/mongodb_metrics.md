---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: 설명서
  text: OpenTelemetry Collector 설정
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: 블로그
  text: OTel 사용자가 Datadog에서 데이터베이스를 네이티브로 모니터링하는 방법
title: MongoDB 메트릭
---
## 개요 {#overview}

{{< img src="/opentelemetry/collector_exporter/mongodb_metrics.png" alt="평균 가동 시간, 정상 상태인 복제본 세트 멤버, 샤드와 프라이머리, 세컨더리 및 구성 서버의 수를 보여주는 MongoDB - 개요 대시보드입니다." style="width:100%;" >}}

[MongoDB 수신기][1]는 [MongoDB - 개요][3] 대시보드와 MongoDB 모니터에 표시되는 MongoDB 메트릭을 수집합니다. `mongodbreceiver`의 최신 버전 사양에 따라 수신기를 구성합니다.

자세한 내용은 [MongoDB 수신기][1]에 대한 OpenTelemetry 프로젝트 설명서를 참조하세요.

## 설정 {#setup}

Datadog에서 사용할 MongoDB 메트릭을 OpenTelemetry로 수집하는 방법:

1. [`clusterMonitor` 역할][5]을 가진 MongoDB 사용자를 만듭니다.
2. OpenTelemetry 수집기 구성에서 각 `mongod` 및 `mongos` 인스턴스마다 [MongoDB 수신기][1] 하나를 구성합니다.
3. 수신기의 네트워크 및 페이지 폴트 카운터를 초당 변화율로 변환하는 프로세서를 구성합니다.
4. 수집기 구성에 서비스 파이프라인을 추가합니다.
5. OTLP HTTP 내보내기(`otlp_http`)를 사용하여 Datadog으로 내보내는 [권장 구성][4]으로 OpenTelemetry 수집기를 설정합니다.

### MongoDB 사용자 {#mongodb-user}

`mongosh`에서 이 명령을 실행합니다.

```javascript
db.getSiblingDB("admin").createUser({
  user: "<USERNAME>",
  pwd: "<PASSWORD>",
  roles: [{ role: "clusterMonitor", db: "admin" }]
})
```

### MongoDB 수신기 {#mongodb-receiver}

```yaml
receivers:
  mongodb/mongodb-node-1:
    hosts:
      - endpoint: "<HOST>:<PORT>"
    username: "<USERNAME>"
    password: "<PASSWORD>"
    direct_connection: true
    tls:
      insecure: true
    collection_interval: 10s
    metrics:
      mongodb.operation.latency.time:
        enabled: true
      mongodb.commands.rate:
        enabled: true
      mongodb.deletes.rate:
        enabled: true
      mongodb.getmores.rate:
        enabled: true
      mongodb.inserts.rate:
        enabled: true
      mongodb.queries.rate:
        enabled: true
      mongodb.updates.rate:
        enabled: true
      mongodb.page_faults:
        enabled: true

processors:
  transform/mongodb-node-1:
    metric_statements:
      - context: metric
        statements:
          - set(metric.is_monotonic, true) where metric.name == "mongodb.network.io.receive"
          - set(metric.is_monotonic, true) where metric.name == "mongodb.network.io.transmit"
  cumulativetodelta/mongodb-node-1:
    initial_value: drop
    include:
      match_type: strict
      metrics:
        - mongodb.network.io.receive
        - mongodb.network.io.transmit
        - mongodb.page_faults
  deltatorate/mongodb-node-1:
    metrics:
      - mongodb.network.io.receive
      - mongodb.network.io.transmit
      - mongodb.page_faults
```

MongoDB 서버가 TLS를 사용하는 경우 `tls.insecure`을 제거하고 수신기의 TLS 설정을 구성합니다.

자세한 구성 옵션 및 요구 사항은 [MongoDB 수신기 설명서][1]를 참조하세요.

### 서비스 파이프라인 {#service-pipelines}

수집기 구성의 `service.pipelines` 아래에 이 파이프라인을 추가합니다. `otlp_http` 내보내기는 [권장 구성][4]에서 제공됩니다.

```yaml
service:
  pipelines:
    metrics/mongodb-node-1:
      receivers: [mongodb/mongodb-node-1]
      processors: [transform/mongodb-node-1, cumulativetodelta/mongodb-node-1, deltatorate/mongodb-node-1]
      exporters: [otlp_http]
```

## 수집되는 데이터 {#data-collected}

{{< mapping-table resource="mongodb.csv">}}

수신기의 `db.namespace` 속성은 Datadog `db` 태그에 매핑됩니다.

OpenTelemetry와 Datadog 메트릭 이름 간의 전체 매핑은 [OpenTelemetry 메트릭 매핑][2]을 참조하세요.

### 알려진 제한 사항 {#known-limitations}

- OpenTelemetry 시리즈에는 `replset_name` 또는 `clustername` 태그가 없습니다. 이러한 태그로 그룹화된 대시보드 위젯 및 모니터는 OpenTelemetry 데이터를 태그가 지정되지 않은 단일 그룹으로 표시합니다.
- `mongodb.uptime` 매핑되지 않습니다. 수신기는 이를 밀리초 단위로 보고하고, Agent는 동일한 메트릭 이름으로 초 단위로 보고합니다.
- `mongodb.stats.datasize` 매핑되지 않습니다. 수신기는 모든 노드에서 `dbStats`을 실행하는 반면, Agent는 독립형, `mongos` 또는 샤딩되지 않은 프라이머리 노드에서만 실행합니다.
- MongoDB 수신기에 대응하는 항목이 없는 Datadog 메트릭:
  - `mongodb.chunks.jumbo`
  - `mongodb.chunks.total`
  - `mongodb.globallock.currentqueue.readers`
  - `mongodb.globallock.currentqueue.writers`
  - `mongodb.oplog.logsizemb`
  - `mongodb.oplog.timediff`
  - `mongodb.oplog.usedsizemb`
  - `mongodb.replset.health`
  - `mongodb.replset.optime_lag`
  - `mongodb.sessions.count`
  - `mongodb.stats.fstotalsize`
  - `mongodb.stats.fsusedsize`

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/mongodbreceiver
[2]: /ko/opentelemetry/mapping/metrics_mapping/
[3]: https://app.datadoghq.com/dash/integration/13/mongodb---overview
[4]: /ko/opentelemetry/setup/collector_exporter/
[5]: https://www.mongodb.com/docs/manual/reference/built-in-roles/#mongodb-authrole-clusterMonitor
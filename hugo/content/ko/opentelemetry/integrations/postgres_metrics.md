---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: 설명서
  text: OpenTelemetry Collector 설정
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: 블로그
  text: OTel 사용자가 Datadog의 기본 기능으로 데이터베이스를 모니터링하는 방법
title: PostgreSQL 메트릭
---
## 개요 {#overview}

{{< img src="/opentelemetry/collector_exporter/postgres_metrics.png" alt="사용 중인 최대 연결 수와 가져오고 반환된 행에 대한 타일, 그리고 죽은 행 그래프를 보여주는 Postgres - Overview 대시보드입니다." style="width:100%;" >}}

[PostgreSQL 수신기][1]를 사용하면 PostgreSQL 메트릭을 수집하고 [PostgreSQL 개요][2] 및 [PostgreSQL 메트릭][3] 대시보드에 액세스할 수 있습니다. `postgresqlreceiver`의 최신 버전 사양에 따라 수신기를 구성하세요.

자세한 내용은 [PostgreSQL 수신기][1]에 대한 OpenTelemetry 프로젝트 설명서를 참조하세요.

{{< callout url="https://www.datadoghq.com/product-preview/opentelemetry-powered-apm-database-monitoring/" >}}
OpenTelemetry를 사용한 Database Monitoring은 미리 보기 상태입니다. 이 기능은 OpenTelemetry 수집기의 데이터를 사용하여 쿼리 성능을 분석하고, 라이브 세션을 검사하며, 데이터베이스 활동을 애플리케이션 추적과 상호 연결합니다. 이 기능에 관심이 있다면 양식을 작성하여 액세스 권한을 요청하세요.
{{< /callout >}}

## 설정 {#setup}

Datadog에서 사용할 PostgreSQL 메트릭을 OpenTelemetry로 수집하는 방법:

1. OpenTelemetry 수집기 구성에서 [PostgreSQL 수신기][1]를 구성하세요.
2. 선택 사항으로, OpenTelemetry 수집기가 PostgreSQL 데이터베이스와 동일한 서버에서 실행 중인 경우 [호스트 메트릭 수신기][6]를 구성하세요.
3. 선택 사항으로, OpenTelemetry 수집기가 PostgreSQL 데이터베이스와 동일한 서버에서 실행 중인 경우 [파일 로그 수신기][7]를 구성하세요.
4. 서비스 파이프라인을 구성하세요.
5. OpenTelemetry 수집기가 [Datadog으로 내보내도록 구성][4]되었는지 확인하세요.

### PostgreSQL 수신기 {#postgresql-receiver}

```yaml
receivers:
  postgresql/pg-host-1:
    endpoint: "<HOST>:<PORT>"
    username: "<USERNAME>"
    password: "<PASSWORD>"
    collection_interval: 15s
    metrics:
      postgresql.blks_hit:
        enabled: true
      postgresql.blks_read:
        enabled: true
      postgresql.database.locks:
        enabled: true
      postgresql.deadlocks:
        enabled: true
      postgresql.function.calls:
        enabled: true
      postgresql.sequential_scans:
        enabled: true
      postgresql.temp_files:
        enabled: true
      postgresql.temp.io:
        enabled: true
      postgresql.tup_deleted:
        enabled: true
      postgresql.tup_fetched:
        enabled: true
      postgresql.tup_inserted:
        enabled: true
      postgresql.tup_returned:
        enabled: true
      postgresql.tup_updated:
        enabled: true
      postgresql.wal.delay:
        enabled: true

processors:
  resource/pg-host-1:
    attributes:
      - action: insert
        key: datadog.host.name
        value: <HOST>
  cumulativetodelta: {}
  deltatorate:
    metrics:
      - postgresql.tup_returned
      - postgresql.tup_fetched
      - postgresql.tup_inserted
      - postgresql.tup_updated
      - postgresql.tup_deleted
      - postgresql.operations
      - postgresql.commits
      - postgresql.rollbacks
      - postgresql.blks_hit
      - postgresql.blks_read
      - postgresql.temp_files
      - postgresql.temp.io
      - postgresql.function.calls
      - postgresql.index.scans
      - postgresql.sequential_scans
      - postgresql.blocks_read
```

자세한 구성 옵션 및 요구 사항은 [PostgreSQL 수신기 설명서][1]를 참조하세요.

### 호스트 메트릭 수신기 {#host-metrics-receiver}

```yaml
receivers:
  hostmetrics:
    scrapers:
      load:
      cpu:
        metrics:
         system.cpu.utilization:
           enabled: true
      memory:
      network:
```

### 파일 로그 수신기 {#file-log-receiver}

이 예제는 `log_destination = 'jsonlog'` 구성이 완료된 PostgreSQL 15+를 전제로 합니다. 기본 `stderr` 로그 형식을 사용하는 경우, `log_line_prefix`에 맞게 연산자를 조정하세요.

```yaml
receivers:
  filelog:
    include:
      - <PATH_TO_YOUR_POSTGRESQL_LOG>
    operators:
      - type: json_parser
        parse_from: body
        timestamp:
          parse_from: attributes.timestamp
          layout: "%Y-%m-%d %H:%M:%S.%L %Z"

processors:
  transform/logs:
    log_statements:
      - context: resource
        statements:
          - set(attributes["datadog.host.name"], "<HOST>")
          - set(attributes["datadog.log.source"], "postgresql")

  batch: {}
```

### 서비스 파이프라인 {#service-pipelines}

```yaml
service:
  pipelines:
    metrics/pg-host-1:
      receivers: [postgresql/pg-host-1]
      processors: [resource/pg-host-1, cumulativetodelta, deltatorate]
      exporters: [datadog/exporter]
```

호스트 메트릭 수신기를 구성한 경우, 별도의 메트릭 파이프라인에 추가하세요.

```yaml
    metrics/host:
      receivers: [hostmetrics]
      processors: [cumulativetodelta]
      exporters: [datadog/exporter]
```

파일 로그 수신기를 구성한 경우, 로그 파이프라인을 추가하세요.

```yaml
    logs:
      receivers: [filelog]
      processors: [transform/logs, batch]
      exporters: [datadog/exporter]
```

## 수집되는 데이터 {#data-collected}

{{< mapping-table resource="postgresql.csv">}}

OpenTelemetry와 Datadog 메트릭 이름 간의 전체 매핑은 [OpenTelemetry Metrics Mapping][5]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/postgresqlreceiver
[2]: https://app.datadoghq.com/dash/integration/235/postgres---overview
[3]: https://app.datadoghq.com/dash/integration/17/postgres---metrics
[4]: /ko/opentelemetry/setup/collector_exporter/
[5]: /ko/opentelemetry/guide/metrics_mapping/
[6]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/hostmetricsreceiver
[7]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/filelogreceiver
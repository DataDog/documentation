---
aliases:
- /ko/opentelemetry/integrations/log_collection/
- /ko/opentelemetry/collector_exporter/log_collection
further_reading:
- link: /opentelemetry/collector_exporter/
  tag: 설명서
  text: OpenTelemetry Collector 설정
- link: /opentelemetry/correlate/logs_and_traces/
  tag: 설명서
  text: OpenTelemetry 트레이스와 로그 상관관계 분석
title: Log Collection
---
## 개요 {#overview}

{{< img src="/opentelemetry/collector_exporter/log_collection.png" alt="OpenTelemetry에서 전송된 정보 로그" style="width:100%;" >}}

파일에서 로그를 수집하려면 OpenTelemetry Collector에서 [filelog 수신기][1]를 구성하고 Datadog으로 데이터를 내보내는 로그 파이프라인에 포함하세요.

자세한 내용은 [filelog 수신기][1]에 대한 OpenTelemetry 프로젝트 설명서를 참조하세요.


## 설정 {#setup}

{{< tabs >}}
{{% tab "호스트" %}}

수집할 로그 파일과 동일한 호스트에 배포된 수집기의 경우, 수집기 구성에서 수집할 로그 파일의 경로를 지정하세요.

```yaml
receivers:
  filelog:
    include_file_path: true
    poll_interval: 500ms
    include:
      - /var/log/*/app.log
    operators:
      - type: json_parser
      # Layout must match log timestamp format. If this section is removed, timestamp will correspond to the time of log intake by Datadog.
      - type: time_parser
        parse_from: attributes.time
        layout: '%Y-%m-%dT%H:%M:%S%z'
```


{{% /tab %}}

{{% tab "Kubernetes" %}}

`values.yaml`에 다음 줄을 추가하세요.

```yaml
presets:
  logsCollection:
    enabled: true
    includeCollectorLogs: true
```

filelog 수신기는 파일 경로에 대한 액세스 권한이 필요합니다. 프리셋은 `/var/log/pods`을 위해 필요한 볼륨을 수집기 컨테이너에 마운트하고 `/var/log/pods/*/*/*.log`에서 모든 로그를 수집합니다. 프리셋에 의해 설정된 전체 설정 목록은 [Kubernetes의 중요 구성 요소][1]를 참조하세요.

수집기 구성은 다양한 형식에 따라 로그를 구문 분석하기 위한 연산자 목록을 설정합니다.

```yaml
filelog:
    include:
      - /var/log/pods/*/*/*.log
    exclude:
      - /var/log/pods/abc/*.log
    operators:
      - type: json_parser
      - type: trace_parser
        trace_id:
          parse_from: attributes.trace_id
        span_id:
          parse_from: attributes.span_id
        trace_flags:
          parse_from: attributes.trace_flags
      - type: time_parser
        parse_from: attributes.time
        layout: '%Y-%m-%dT%H:%M:%S%z'
```

[1]: https://opentelemetry.io/docs/kubernetes/collector/components/#filelog-receiver
{{% /tab %}}

{{< /tabs >}}

### 로그 통합 파이프라인 활성화 {#activate-log-integration-pipelines}

Datadog [로그 통합 파이프라인][4]은 Java, Python, PostgreSQL 또는 Kafka와 같은 잘 알려진 기술의 로그를 구문 분석합니다. 파이프라인은 `source` 태그가 해당 기술과 일치하는 로그를 처리합니다. OpenTelemetry로 수집된 로그는 일반 `source:otlp_log_ingestion` 태그를 갖지만, Datadog이 `source` 태그로 매핑하는 `datadog.log.source` 리소스 속성이 포함된 경우는 예외입니다.

모범 사례로, 로그가 Datadog에 도달하는 모든 워크로드(애플리케이션 및 미들웨어 포함)에 `datadog.log.source`을 설정하세요. 일치하는 통합 파이프라인의 소스를 사용하세요. 애플리케이션에는 해당 언어(`java`, `go`, `python`, `nodejs`, `csharp`), 미들웨어에는 통합의 로그 소스(`postgresql`, `mysql`, `redis`, `kafka`, `nginx`)를 사용하세요. 이는 DDOT SDK 및 업스트림 OpenTelemetry SDK에서도 동일하게 작동하며, OTLP를 통해 내보낸 로그와 수집기가 파일에서 읽은 로그 모두에 적용됩니다.

{{< tabs >}}
{{% tab "Kubernetes" %}}

각 워크로드의 포드 템플릿에 주석을 추가하세요.

```yaml
spec:
  template:
    metadata:
      annotations:
        resource.opentelemetry.io/datadog.log.source: postgresql
```

`extract.otel_annotations`이 `true`일 때 `k8sattributes` 프로세서가 `resource.opentelemetry.io/*` 포드 주석을 리소스 속성으로 변환합니다. 로그 파이프라인에 프로세서를 추가하고 각 로그를 해당 포드와 연결하세요.

```yaml
processors:
  k8sattributes:
    extract:
      otel_annotations: true
    pod_association:
      - sources:
          - from: resource_attribute
            name: k8s.pod.uid
service:
  pipelines:
    logs:
      receivers: [otlp, filelog]
      processors: [k8sattributes, batch]
```

`/var/log/pods`에서 읽은 로그의 경우, filelog 수신기의 `container` 연산자가 로그 파일 경로에서 `k8s.pod.uid`을 추출합니다.

{{% /tab %}}
{{% tab "호스트" %}}

Collector가 파일에서 읽는 로그의 경우, 기술별로 하나의 수신기를 사용하여 filelog 수신기의 `resource` 설정으로 속성을 설정하세요.

```yaml
receivers:
  filelog/postgresql:
    include: [/var/log/postgresql/*.log]
    resource:
      datadog.log.source: postgresql
```

OpenTelemetry SDK로 계측된 애플리케이션의 경우, 애플리케이션 환경에서 속성을 설정하세요.

```shell
OTEL_RESOURCE_ATTRIBUTES=datadog.log.source=java
```

{{% /tab %}}
{{< /tabs >}}

통합 파이프라인은 해당 기술의 기본 로그 형식을 구문 분석합니다. 사용자 지정 로그 형식이나 filelog 수신기의 연산자가 변경한 로그 라인은 파이프라인의 구문 분석 규칙과 일치하지 않을 수 있습니다.

### 사용자 지정 태그 {#custom-tags}
로그에 사용자 지정 Datadog 태그를 추가하려면 로그에 `ddtags` 속성을 설정하세요. 예를 들어, [transform processor][3]를 사용하여 이 작업을 수행할 수 있습니다.

```yaml
processors:
  transform:
    log_statements:
      - context: log
        statements:
          - set(attributes["ddtags"], "first_custom:tag, second_custom:tag")
```

## 수집되는 데이터 {#data-collected}

구성된 파일의 로그


## 로깅 출력 예시 {#example-logging-output}

```
ResourceLog #0
Resource SchemaURL: https://opentelemetry.io/schemas/1.6.1
Resource attributes:
     -> k8s.container.name: Str(loadgenerator)
     -> k8s.namespace.name: Str(otel-staging)
     -> k8s.pod.name: Str(opentelemetry-demo-loadgenerator-d8c4d699d-ztt98)
     -> k8s.container.restart_count: Str(1)
     -> k8s.pod.uid: Str(92bf09ed-0db9-4f69-a9d6-1dadf12e01aa)
     -> k8s.pod.ip: Str(192.168.55.78)
     -> cloud.provider: Str(aws)
     -> cloud.platform: Str(aws_ec2)
     -> cloud.region: Str(us-east-1)
     -> cloud.account.id: Str(XXXXXXXXX)
     -> cloud.availability_zone: Str(us-east-1c)
     -> host.id: Str(i-0368add8e328c28f7)
     -> host.image.id: Str(ami-08a2e6a8e82737230)
     -> host.type: Str(m5.large)
     -> host.name: Str(ip-192-168-53-115.ec2.internal)
     -> os.type: Str(linux)
     -> k8s.daemonset.uid: Str(6d6fef61-d4c7-4226-9b7b-7d6b893cb31d)
     -> k8s.daemonset.name: Str(opentelemetry-collector-agent)
     -> k8s.node.name: Str(ip-192-168-53-115.ec2.internal)
     -> kube_app_name: Str(opentelemetry-collector)
     -> kube_app_instance: Str(opentelemetry-collector)
     -> k8s.pod.start_time: Str(2023-11-20T12:53:23Z)
ScopeLogs #0
ScopeLogs SchemaURL:
InstrumentationScope
LogRecord #0
ObservedTimestamp: 2023-11-20 13:02:04.332021519 +0000 UTC
Timestamp: 2023-11-20 13:01:46.095736502 +0000 UTC
SeverityText:
SeverityNumber: Unspecified(0)
Body: Str( return wrapped_send(self, request, **kwargs))
Attributes:
     -> log.file.path: Str(/var/log/pods/otel-staging_opentelemetry-demo-loadgenerator-d8c4d699d-ztt98_92bf09ed-0db9-4f69-a9d6-1dadf12e01aa/loadgenerator/1.log)
     -> time: Str(2023-11-20T13:01:46.095736502Z)
     -> logtag: Str(F)
     -> log.iostream: Str(stderr)
Trace ID:
Span ID:
Flags: 0
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/filelogreceiver
[3]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/transformprocessor
[4]: /ko/logs/log_configuration/pipelines/?tab=source#integration-pipelines
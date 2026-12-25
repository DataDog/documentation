---
further_reading:
- link: /opentelemetry/setup/
  tag: 설명서
  text: OpenTelemetry 데이터를 Datadog으로 전송하기
title: Podman 메트릭
---
## 개요 {#overview}

{{< img src="/opentelemetry/collector_exporter/podman_metrics.png" alt="CPU 및 메모리 사용량에 대한 메트릭을 보여주는 'Containers - Overview' 대시보드." style="width:100%;" >}}

[Podman 수신기][1]는 [Containers - Overview][5] 대시보드를 채우는 메트릭을 수집합니다.

이 대시보드는 모든 컨테이너 런타임의 메트릭을 표시합니다. Podman 데이터를 보려면 대시보드 상단의 {{< ui >}}runtime{{< /ui >}} 템플릿 변수를 사용하여 `podman` 항목을 선택하세요.

자세한 내용은 [Podman 수신기][1]에 대한 OpenTelemetry 프로젝트 설명서를 참조하세요.

## 설정 {#setup}

이 예시에서는 OpenTelemetry Collector Contrib v0.154.0의 구성 요소 식별자를 사용합니다. 다른 버전이나 배포판의 경우 해당 배포판이 지원하는 식별자를 사용하세요.

Podman 수신기는 Podman API 소켓을 읽으므로 Windows에서는 실행되지 않습니다. 시작하기 전에 Podman API 서비스를 켜기 위해 루트 권한으로 실행하는 Podman에서는 `sudo systemctl enable --now podman.socket`를, 루트 권한 없이 실행하는 Podman에서는 `systemctl --user enable --now podman.socket`를 실행하세요. 소켓을 읽을 수 있는 사용자로 Collector를 실행하세요.

Collector 구성에 다음 줄을 추가합니다.

```yaml
receivers:
  podman_stats:
    endpoint: unix:///run/podman/podman.sock
```

이 엔드포인트는 루트 권한이 있는 Podman용 소켓입니다. Podman은 기본적으로 루트 권한 없이 실행됩니다. 루트 권한이 없는 Podman의 경우 `endpoint` 값을 `unix:///run/user/<UID>/podman/podman.sock` 값으로 설정하고 `<UID>` 값을 Podman을 실행하는 사용자의 ID로 바꿉니다.

구성의 메트릭 파이프라인에 있는 `receivers` 목록에 `podman_stats`를 추가합니다. 해당 파이프라인에 이미 있는 프로세서는 유지하세요. Datadog OTLP 메트릭 수집은 델타 메트릭만 허용하는데 이 수신기는 누적 합계를 생성하므로 파이프라인에 `cumulativetodelta` 항목이 필요합니다. [권장 Collector 설정][4]에는 해당 프로세서가 포함되어 있습니다.

모든 구성 옵션은 [Podman 수신기 설명서][1]를 참조하세요.

## 수집되는 데이터 {#data-collected}

{{< mapping-table resource="podman.csv">}}

OpenTelemetry와 Datadog 메트릭 이름 간의 전체 매핑은 [OpenTelemetry 메트릭 매핑][2]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/podmanreceiver
[2]: /ko/opentelemetry/guide/metrics_mapping/
[4]: /ko/opentelemetry/setup/collector_exporter/
[5]: https://app.datadoghq.com/dash/integration/30657/containers---overview
---
description: OpenTelemetry OpAMP 확장을 사용하여 Fleet Automation에서 업스트림 OpenTelemetry 컬렉터
  구성 및 상태를 확인하세요.
further_reading:
- link: /opentelemetry/integrations/datadog_extension/
  tag: 설명서
  text: Datadog 확장 프로그램
- link: /opentelemetry/integrations/collector_health_metrics/
  tag: 설명서
  text: Collector Health 메트릭
- link: /opentelemetry/fleet_automation/
  tag: 설명서
  text: OpenTelemetry 컬렉터를 위한 Fleet Automation
- link: https://opentelemetry.io/docs/specs/opamp/
  tag: 외부 사이트
  text: Open Agent Management Protocol (OpAMP) 사양
site_support_id: opamp_extension
title: OpAMP 확장
---
{{< callout header="false" btn_hidden="true" >}}
OpAMP 확장은 미리 보기 상태입니다.
{{< /callout >}}

## 개요 {#overview}

[OpenTelemetry OpAMP 확장][1]은 [Open Agent Management Protocol (OpAMP)][2]를 사용하여 업스트림 OpenTelemetry(OTel) 컬렉터를 Datadog에 연결합니다. 컬렉터는 구성, 상태 및 사용 가능한 구성 요소를 보고하며, [Fleet Automation][3]에서 이를 확인할 수 있습니다.

OpAMP 확장은 업스트림 컬렉터를 Fleet Automation에 연결하는 권장 방법인 [Datadog Extension][4]의 대안입니다. OpAMP 확장은 컬렉터의 원격 구성을 지원하지 않습니다.

OpAMP 확장은 OpenTelemetry Collector Contrib의 일부입니다. 이 확장은 업스트림 OpenTelemetry 컬렉터의 contrib 및 k8s 배포판에 포함되어 있으며, [사용자 지정 빌드][6]에 추가할 수 있습니다. 이 확장의 업스트림 안정성 수준은 알파입니다.

<div class="alert alert-info"><a href="/opentelemetry/setup/agent/#agents-collector">Agent의 컬렉터</a> 또는 <a href="/opentelemetry/setup/ddot_collector/">DDOT 컬렉터</a>를 사용하는 경우 OpAMP 확장이 필요하지 않습니다. 둘 다 추가 구성 없이 Fleet Automation에 연결됩니다.</div>

## 설정 {#setup}

OpAMP 확장을 사용하려면 OpenTelemetry Collector Contrib v0.154.0 이상이 필요합니다.

### 1. 컬렉터 구성에 OpAMP 확장 추가 {#1-add-the-opamp-extension-to-your-collector-configuration}

`opamp` 확장을 추가하고 `service.extensions`의 하위 항목으로 나열합니다.

```yaml
extensions:
  opamp:
    server:
      http:
        endpoint: ${env:DD_OPAMP_ENDPOINT}
        headers:
          DD-API-KEY: ${env:DD_API_KEY}

service:
  extensions: [opamp]
```

다음 환경 변수를 설정하세요.

- `DD_OPAMP_ENDPOINT`: [Datadog 사이트][10]에 대한 Datadog OpAMP 엔드포인트입니다.
- `DD_API_KEY`: [Datadog API 키][7]입니다.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
`DD_OPAMP_ENDPOINT` 값을 Datadog 사이트의 OpAMP 엔드포인트로 설정합니다. {{< region-param key="opamp_endpoint" code="true" >}}의 VPC CIDR 블록에 대해 아웃바운드 포트 443이 허용되지 않았을 수 있습니다.
{{< /site-region >}}

확장의 `reports_health`, `reports_effective_config` 및 `reports_available_components` 기능은 기본적으로 켜져 있습니다. 이 기능을 끄면 안 됩니다. Fleet Automation은 다음과 같이 이를 사용합니다.

| 기능 | 사용 용도 | 끄는 경우 |
|---|---|---|
| `reports_health` | Fleet Automation의 컬렉터 상태 | Fleet Automation은 컬렉터의 상태를 표시하지 않습니다. |
| `reports_effective_config` | 컬렉터의 구성 및 이를 기반으로 한 권장 사항 | 구성에 따라 달라지는 권장 사항이 표시되지 않습니다. |
| `reports_available_components` | Collector의 구성 요소 및 버전에 따른 권장 사항 | 구성 요소에 따라 달라지는 권장 사항은 표시되지 않습니다. |

### 2. (선택 사항) 개별 Collector 식별 {#2-optional-identify-individual-collectors}

Fleet Automation은 OpAMP `instance_uid`을 통해 각 Collector를 식별합니다. `instance_uid`을 설정하지 않으면 확장 프로그램이 Collector가 시작될 때마다 새 ID를 생성합니다. 배포할 때마다 Fleet Automation은 더 이상 실행되지 않는 Collector를 나열하며, Collector 상태에는 해당 Collector가 더 이상 데이터를 보고하지 않는 것으로 표시됩니다.

이러한 노이즈를 줄이고 개별 Collector를 더 쉽게 식별하려면 다음과 같이 합니다.

- `service.telemetry.resource` 아래에서 Collector에 태그를 지정하고 `include_resource_attributes`을 설정하여 OpAMP 확장이 Fleet Automation으로 태그를 보내도록 합니다.

  ```yaml
  extensions:
    opamp:
      agent_description:
        include_resource_attributes: true

  service:
    telemetry:
      resource:
        deployment.environment.name: production
        k8s.cluster.name: <CLUSTER_NAME>
  ```

- [OpAMP Supervisor][12]를 사용하여 각 Collector에 영구적인 인스턴스 ID를 부여합니다. 이 Supervisor가 ID를 생성하고 저장합니다. Kubernetes에서는 Supervisor와 Collector를 모두 포함하는 사용자 지정 이미지와 ID를 위한 영구 스토리지가 필요합니다. 게이트웨이 Collector의 경우 `instance_uid`을 설정하지 않은 상태로 둘 수 있습니다.

### 3. Collector의 내부 텔레메트리 전송 {#3-send-the-collectors-internal-telemetry}

Collector의 내부 메트릭을 Datadog으로 전송하여 Collector 상태와 파이프라인 처리량을 모니터링합니다. 메트릭을 OTLP 메트릭 수집 엔드포인트로 직접 푸시하거나 Prometheus 수신기로 스크랩할 수 있습니다. 두 설정 모두 [Collector 상태 메트릭][8]을 참조하세요.

## OpAMP 확장 구성 예시 {#opamp-extension-configuration-example}

다음 예시는 OpAMP 확장과 [Datadog OTLP 메트릭 수집 엔드포인트][9]로 전송되는 내부 텔레메트리를 결합한 것입니다. 수신기, 내보내기 도구 및 파이프라인을 정의하는 기존 Collector 구성에 병합합니다.

```yaml
extensions:
  opamp:
    server:
      http:
        endpoint: ${env:DD_OPAMP_ENDPOINT}
        headers:
          DD-API-KEY: ${env:DD_API_KEY}

service:
  extensions: [opamp]
  telemetry:
    metrics:
      readers:
        - periodic:
            interval: 10000
            exporter:
              otlp:
                protocol: http/protobuf
                endpoint: ${env:DD_OTLP_METRICS_ENDPOINT}
                temporality_preference: delta
                headers:
                  - name: dd-api-key
                    value: ${env:DD_API_KEY}
```

`DD_OTLP_METRICS_ENDPOINT`을 [Datadog 사이트][10]의 OTLP 메트릭 수집 엔드포인트로 설정합니다. {{< region-param key="otlp_metrics_endpoint" code="true" >}}. 이 설정은 파이프라인 프로세서를 건너뜁니다. 호스트 및 환경 태그를 추가하려면 [Collector 상태 메트릭][8]을 참조하세요.

## Fleet Automation에서 Collector 보기 {#view-the-collector-in-fleet-automation}

1. [Fleet Automation][11]으로 이동합니다.
1. OTel Collector를 필터링합니다.
1. Collector를 선택하여 세부 정보 패널을 엽니다.
1. {{< ui >}}Configuration{{< /ui >}} 탭을 클릭하여 Collector의 구성을 확인합니다.

각 Collector 유형이 지원하는 Fleet Automation 기능을 확인하려면 [OpenTelemetry Collector용 Fleet Automation][3]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/extension/opampextension
[2]: https://opentelemetry.io/docs/specs/opamp/
[3]: /ko/opentelemetry/fleet_automation/
[4]: /ko/opentelemetry/integrations/datadog_extension/
[6]: https://opentelemetry.io/docs/collector/custom-collector/
[7]: https://app.datadoghq.com/organization-settings/api-keys
[8]: /ko/opentelemetry/integrations/collector_health_metrics/
[9]: /ko/opentelemetry/setup/otlp_ingest/metrics/
[10]: /ko/getting_started/site
[11]: https://app.datadoghq.com/fleet
[12]: https://opentelemetry.io/docs/collector/management/
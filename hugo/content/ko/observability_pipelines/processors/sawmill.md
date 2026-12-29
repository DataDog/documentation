---
aliases:
- /ko/observability_pipelines/processors/integration_pipelines/
description: Observability Pipelines에서 Sawmill 프로세서를 사용하여 Datadog의 기본 제공 통합 파이프라인과
  사용자 지정 파이프라인을 적용하고, 로그를 대상에 보내기 전에 구문 분석 및 정규화하세요.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Sawmill 프로세서
---
{{< product-availability >}}

{{< callout url="#" btn_hidden="true" header="미리 보기에 참여하세요!" >}}
Sawmill 프로세서는 미리 보기 상태입니다. 액세스 권한을 요청하려면 계정 관리자에게 문의하세요.
{{< /callout >}}

## 개요 {#overview}

Sawmill 프로세서(이전 명칭: Integration Pipelines 프로세서)는 Datadog의 기본 제공 로그 처리 파이프라인을 Observability Pipelines로 가져옵니다. 이를 사용하여 Apache 및 NGINX와 같은 통합에서 가져온 로그를 대상에 보내기 전에 구문 분석하고 정규화하세요. 사용자 지정 Log Management 파이프라인을 Observability Pipelines로 가져올 수도 있습니다.

<div class="alert alert-warning">Datadog은 로그를 Datadog Logs 대상으로 보낼 때 이 프로세서를 사용하지 않는 것을 권장합니다. Worker와 Datadog에서 로그를 모두 처리하면 작업이 중복되고 결과가 충돌할 수 있습니다. Datadog Log Management의 통합 파이프라인은 Worker 카탈로그보다 자동으로 더 자주 업데이트됩니다. Datadog Logs 대상이 프로세서의 구문 분석 및 정규화 작업 중 일부를 되돌릴 수도 있습니다.</div>

통합 파이프라인 카탈로그는 Worker 릴리스를 통해 업데이트됩니다. 자세한 내용은 [통합 파이프라인 카탈로그 업데이트](#update-the-integration-pipelines-catalog)를 참조하세요.

프로세서의 필터와 일치하는 모든 로그에 대해 다음이 수행됩니다.

1. Worker는 통합 파이프라인과 일치하는지 여부에 관계없이 로그를 정규화하고 전처리합니다. 특정 로그 속성에 대한 전처리를 구성할 수 있습니다. 자세한 내용은 [공통 정규화](#common-normalization) 및 [전처리 옵션](#preprocessing-options)을 참조하세요.
1. Worker는 정규화된 로그의 `source`를 사용하여 NGINX 파이프라인의 `source:nginx`과 같은 통합 파이프라인에 일치시킵니다.
1. 통합 파이프라인은 로그를 구문 분석하고, 다시 매핑하고, 보강합니다. 파이프라인과 일치하지 않는 로그는 이 단계를 건너뜁니다.
1. 활성화된 각 [사용자 지정 파이프라인](#custom-pipelines)은 로그가 필터와 일치하는 경우 해당 로그를 처리합니다.
1. Worker는 [예약된 속성](/logs/log_configuration/attributes_naming_convention/#reserved-attributes)이 아닌 속성을 `attributes` 아래로 그룹화합니다.

{{< img src="observability_pipelines/processors/sawmill_panel.png" alt="활성화된 파이프라인과 해당 소스 필터가 나열된 Manage Sawmill 패널의 Integration Pipelines 탭" style="width:100%;" >}}

**참고**:

- Datadog은 Datadog Archives 대상으로 로그를 보낼 때 이 프로세서를 사용하여 로그를 구문 분석하고 정규화할 것을 강력히 권장합니다.
- 통합 파이프라인을 활성화한다고 해서 Worker가 모든 로그를 해당 파이프라인을 통해 보내는 것은 아닙니다. `source:nginx`과 같은 `source` 또는 `ddsource` 로그 속성은 로그가 통합 파이프라인과 일치하는지 여부를 결정합니다. 로그에 이러한 속성 중 하나가 있는지 확인하세요.
    - Worker로 전송된 Datadog Agent 로그에는 이미 `ddsource`가 추가되어 있습니다.
- 통합 파이프라인은 GeoIP 프로세서를 지원하지 않습니다.
- 통합 파이프라인 카탈로그에는 Worker와 함께 번들로 제공되는 기본 파이프라인만 포함되어 있습니다. 사용자 지정 Log Management 파이프라인을 Observability Pipelines로 가져오려면 [사용자 지정 파이프라인](#custom-pipelines)을 참조하세요.

## 설정 {#setup}

Sawmill 프로세서를 설정하려면 다음을 수행합니다.

1. 프로세서에 입력할 로그를 선택하기 위한 필터 쿼리를 정의합니다. 자세한 내용은 [검색 구문][1]을 참조하세요.
    - 일치하는 로그만 정규화되고 처리됩니다.
    - 모든 로그는 필터 쿼리와 일치하는지 여부에 관계없이 파이프라인의 다음 단계로 전송됩니다.
1. (선택 사항) {{< ui >}}Normalization & Preprocessing{{< /ui >}}을 클릭하여 Worker가 전처리에 사용하는 예약된 속성 매핑을 구성합니다. 자세한 내용은 [전처리 옵션](#preprocessing-options)을 참조합니다.
1. {{< ui >}}Integration Pipelines{{< /ui >}} 행에서 {{< ui >}}Edit{{< /ui >}}을 클릭하여 활성화 또는 비활성화된 통합 파이프라인 목록을 확인합니다.
1. {{< ui >}}Manage Sawmill{{< /ui >}} 패널에서 통합 파이프라인을 활성화하거나 비활성화합니다. {{< ui >}}Enabled{{< /ui >}} 버튼이 선택되면 목록에 모든 활성화된 통합 파이프라인이 표시됩니다.
    {{< img src="observability_pipelines/processors/integration_pipelines_enabled_disabled.png" alt="Enabled 및 Disabled 토글이 강조 표시된 Manage Sawmill 패널" style="width:100%;" >}}
    - To enable integration pipelines:
      1. Click {{< ui >}}Disabled{{< /ui >}} to see the list of disabled pipelines.
      1. Select the checkboxes for the pipelines you want to enable.
      1. Click {{< ui >}}Enable Selected{{< /ui >}}.
    - To disable integration pipelines:
      1. Click {{< ui >}}Enabled{{< /ui >}} to see the list of enabled pipelines.
      1. Select the checkboxes for the pipelines you want to disable.
      1. Click {{< ui >}}Disable Selected{{< /ui >}}.
1. (선택 사항) {{< ui >}}Custom Pipelines{{< /ui >}} 행에서 {{< ui >}}Edit{{< /ui >}}을 클릭하여 사용자 지정 파이프라인을 가져오고 관리합니다. 자세한 내용은 [사용자 지정 파이프라인](#custom-pipelines)을 참조합니다.
1. {{< ui >}}Save{{< /ui >}}를 클릭합니다.
1. 통합 또는 사용자 지정 파이프라인을 변경한 경우, 변경 사항이 적용되도록 Observability Pipelines 파이프라인을 다시 배포합니다.

### 전처리 옵션 {#preprocessing-options}

전처리는 로그 속성을 예약된 속성에 매핑합니다. 각 예약된 속성에는 확인할 로그 속성의 정렬된 목록이 있으며, Worker는 목록에서 첫 번째로 일치하는 속성의 값을 사용합니다. {{< ui >}}Normalization & Preprocessing{{< /ui >}} 설정에서 각 목록에 로그 속성을 더 추가할 수 있습니다.

예를 들어, 예약된 속성 `host`에 대한 목록에서 `hostname` 앞에 `custom_host`를 추가하면 Worker는 `custom_host`를 먼저 확인합니다. 목록을 지우면 해당 예약된 속성에 대한 재매핑이 비활성화됩니다.

**참고**: `status`가 설정되지 않은 경우 `status`에 대한 목록이 비어 있어도 기본값은 `info`입니다.

| 예약된 속성 | 기본 로그 속성(순서대로)                                                                                |
| ------------------ | --------------------------------------------------------------------------------------------------------------- |
| `timestamp`        | `@timestamp`, `timestamp`, `_timestamp`, `Timestamp`, `eventTime`, `date`, `published_date`, `syslog.timestamp` |
| `host`             | `host`, `hostname`, `syslog.hostname`                                                                           |
| `message`          | `message`, `msg`, `log`                                                                                         |
| `service`          | `service`, `syslog.appname`, `dd.service`                                                                       |
| `status`           | `status`, `severity`, `level`, `syslog.severity`                                                                |
| `trace_id`         | `dd.trace_id`, `contextMap.dd.trace_id`, `named_tags.dd.trace_id`, `trace_id`                                   |
| `span_id`          | `dd.span_id`, `contextMap.dd.span_id`, `named_tags.dd.span_id`, `span_id`                                       |

## 사용자 지정 파이프라인 {#custom-pipelines}

[Log Management][3]에서 생성된 사용자 지정 파이프라인을 Sawmill 프로세서로 가져와 로그를 처리할 수 있습니다. 프로세서는 먼저 로그를 통합 파이프라인 필터와 일치시킨 다음 사용자 지정 파이프라인 필터와 일치시키려고 시도합니다.

사용자 지정 파이프라인은 {{< ui >}}Custom Pipelines{{< /ui >}} 탭에 나열된 순서대로 위에서 아래로 실행됩니다. 통합 파이프라인에서 이미 처리된 로그를 포함해, 각 로그는 필터와 일치하는 활성화된 모든 사용자 지정 파이프라인에서 처리됩니다.

**참고**: 사용자 지정 파이프라인에는 Worker 버전 2.25.0 이상이 필요합니다. 사용자 지정 파이프라인을 배포하기 전에 파이프라인의 모든 Worker를 업그레이드하세요.

<div class="alert alert-warning">Worker는 GeoIP 파서, Reference Table 조회 또는 위협 인텔리전스 프로세서를 지원하지 않습니다. 파이프라인을 가져오면 가져온 복사본에서 지원되지 않는 프로세서가 제거됩니다. 가져오기 모달에는 각 파이프라인에 포함된 지원되지 않는 프로세서의 수가 표시됩니다.</div>

### Log Management에서 파이프라인 가져오기 {#import-pipelines-from-log-management}

1. Sawmill 프로세서에서 {{< ui >}}Custom Pipelines{{< /ui >}} 행의 {{< ui >}}Edit{{< /ui >}}를 클릭합니다.
1. {{< ui >}}Import Pipelines{{< /ui >}}를 클릭합니다.
1. {{< ui >}}Import Custom Pipelines{{< /ui >}} 모달에서 가져올 Log Management 파이프라인을 선택합니다. 이름, ID 또는 필터로 파이프라인을 검색할 수 있습니다. 각 파이프라인의 토글은 해당 파이프라인이 Log Management에서 활성화되었는지 또는 비활성화되었는지를 나타냅니다.
    {{< img src="observability_pipelines/processors/integration_pipelines_import_custom_pipelines.png" alt="가져올 파이프라인 3개가 선택된 상태로 Log Management 파이프라인이 나열된 Import Custom Pipelines 모달" style="width:100%;" >}}
1. {{< ui >}}Import{{< /ui >}}를 클릭합니다.
1. {{< ui >}}Save{{< /ui >}}를 클릭한 다음 로그 파이프라인을 재배포합니다.

**참고**:

- 사용자 지정 파이프라인을 가져오면 프로세서에 복사본이 생성됩니다. Log Management의 사용자 지정 파이프라인에 대한 이후 변경 사항은 동기화되지 않습니다. 변경 사항을 적용하려면 사용자 지정 파이프라인을 다시 가져오고 로그 파이프라인을 재배포합니다.
- 프로세서에서 사용자 지정 파이프라인을 삭제해도 Log Management의 원본 파이프라인에는 영향을 주지 않습니다.
- 가져온 사용자 지정 파이프라인은 Log Management에서의 활성화 또는 비활성화 상태를 유지합니다.
- 가져온 사용자 지정 파이프라인은 Log Management에서 사용하던 ID를 유지합니다. 동일한 파이프라인을 다시 가져오면 이름, 필터, 활성화 상태 및 프로세서를 포함하여 기존 사용자 지정 파이프라인을 덮어씁니다.
- 복제된 사용자 지정 파이프라인에는 새 ID가 할당되므로 원본 파이프라인을 다시 가져와도 복제본은 덮어써지지 않습니다.
- Log Management에 필터가 없는 사용자 지정 파이프라인에는 모든 로그와 일치하는 `*` 필터가 할당됩니다.

### 사용자 지정 파이프라인 관리 {#manage-custom-pipelines}

{{< ui >}}Custom Pipelines{{< /ui >}} 탭에서 다음 작업을 수행할 수 있습니다.

- 사용자 지정 파이프라인을 활성화하거나 비활성화합니다. {{< ui >}}Enabled{{< /ui >}} 및 {{< ui >}}Disabled{{< /ui >}} 토글을 사용하여 목록 간에 전환합니다.
- 파이프라인을 드래그하여 실행 순서를 변경합니다.
- 파이프라인의 이름과 필터 쿼리를 편집합니다. Observability Pipelines에서는 프로세서를 편집할 수 없습니다. 변경하려면 Log Management에서 파이프라인을 편집한 후 다시 가져옵니다.
- 파이프라인을 복제하거나 삭제합니다.

변경한 후 {{< ui >}}Save{{< /ui >}}을 클릭한 다음, 변경 사항이 적용되도록 로그 파이프라인을 다시 배포합니다.

{{< img src="observability_pipelines/processors/sawmill_custom_pipelines_tab.png" alt="Manage Sawmill 패널의 Custom Pipelines 탭으로, 순서 변경 핸들이 있는 두 개의 활성화된 사용자 지정 파이프라인이 나열되어 있습니다." style="width:100%;" >}}

## CPU 크기 조정 {#cpu-sizing}

Sawmill 프로세서는 CPU 집약적입니다. 보수적인 초기 추정치로 **가상 CPU(vCPU)당 초당 10,000개 이벤트**를 사용한 다음, 샘플 로그와 활성화된 파이프라인을 사용하여 Workers의 크기를 조정합니다.

CPU 사용량은 다음에 따라 달라집니다.

- 활성화된 통합 파이프라인과 일치하는 로그의 비율.
- 통합 파이프라인에 필요한 처리 작업의 양. 예를 들어, Grok, User-Agent 및 URL 파서는 일반적으로 리매퍼보다 더 많은 처리가 필요합니다.
- 통합 파이프라인이 일치하지 않는 로그를 포함하여 프로세서의 필터와 일치하는 모든 로그를 정규화하는 데 드는 처리 오버헤드.

통합 파이프라인을 더 많이 활성화해도 Worker가 `source` 또는 `ddsource` 속성을 기준으로 각 로그를 라우팅하므로 이벤트당 처리 오버헤드가 반드시 증가하지는 않습니다. 모든 활성화된 통합 파이프라인을 통해 로그를 보내지는 않습니다. 적절한 경우 프로세서의 필터를 사용하여 특정 로그를 대상으로 지정하고 트래픽 급증에 대비해 CPU 여유 용량을 확보하세요.

## 일반적인 정규화 {#common-normalization}

Worker는 로그가 통합 파이프라인과 일치하지 않더라도 프로세서의 필터와 일치하는 모든 로그를 정규화합니다. 정규화 프로세스:

- `message`의 JSON 객체를 구문 분석하고 해당 필드를 추출합니다. 예를 들어, 다음 로그:
  ```json
  {
    "message": "{\"message\":\"request complete\",\"http.status_code\":200}"
  }
  ```
  다음과 같이 정규화됩니다.
  ```json
  {
    "message": "request complete",
    "attributes": {
      "http": {
        "status_code": 200
      }
    }
  }
  ```
    In this example, the Worker:
    - Parses the JSON in `message`.
    - Expands the dotted key `http.status_code` into a nested object.
    - Moves the non-reserved `http` attribute under `attributes`.
- 로그 속성을 `timestamp`, `host`, `service`, `message`, `status`, `trace_id` 및 `span_id`와 같은 예약된 속성에 매핑합니다. 예를 들어, `hostname`에서 `host`에 값을 채우고, `level`에서 `status`에 값을 채울 수 있습니다. 자세한 내용은 [전처리 옵션](#preprocessing-options)을 참조하세요.
- 통합 파이프라인을 선택하기 전에 로그의 소스를 확인합니다.

## 통합 파이프라인 카탈로그 업데이트 {#update-the-integration-pipelines-catalog}

Worker의 통합 파이프라인 카탈로그는 새로운 Worker 릴리스를 통해서만 업데이트됩니다. 카탈로그 업데이트를 받으려면 Worker를 업그레이드해야 합니다.

사용 가능한 모든 통합 파이프라인은 Sawmill 프로세서를 처음 추가하고 배포할 때 기본적으로 활성화됩니다. 그러나 이후 Worker 릴리스에서 도입된 통합 파이프라인은 기존 프로세서에서 자동으로 활성화되지는 **않습니다**. 수동으로 활성화해야 합니다.

## 상태 메트릭 {#health-metrics}

모든 프로세서에서 내보내는 메트릭에 대한 자세한 내용은 [Processor buffer metrics][2]를 참조하세요. 이 프로세서별로 필터링하거나 그룹화하려면 `component_type:integration_pipelines`을 사용하세요.

### Sawmill 메트릭 {#sawmill-metrics}

Sawmill 프로세서는 각 통합 파이프라인 및 사용자 지정 파이프라인에 대해 다음 메트릭을 내보냅니다.

수집된 이벤트
: **메트릭**: `pipelines.sawmill_ingested_events_total`
: **설명**: 파이프라인에서 처리된 이벤트 수입니다.

수집된 이벤트의 바이트 수
: **메트릭**: `pipelines.sawmill_ingested_event_bytes_total`
: **설명**: 파이프라인에서 처리된 이벤트의 바이트 크기입니다. 크기는 전처리 전, 이벤트가 프로세서에 들어올 때 측정됩니다.

[구성 요소 태그][4] 외에도 Sawmill 메트릭에는 다음과 같은 태그가 있습니다.

- `sawmill_pipeline_id`: 통합 파이프라인(예: `apache`) 또는 사용자 지정 파이프라인의 ID입니다. **참고**: 태그 값은 소문자로 변환되므로 소문자 ID로 필터링하세요.
- `sawmill_pipeline_name`: 파이프라인의 이름(있는 경우)입니다.
- `is_transformed`: 파이프라인이 이벤트를 수정한 경우 `true`, 그렇지 않은 경우 `false`입니다.
    - 파이프라인이 수정한 이벤트나 바이트를 보려면 `is_transformed:true`를 사용하세요. 파이프라인이 처리하는 데이터 양을 확인하려면 값을 전체와 비교하세요.

예를 들어, [Metrics Explorer][5] 또는 [대시보드 그래프][6]에서 다음 쿼리를 사용하면 Sawmill 프로세서의 각 통합 파이프라인 또는 사용자 지정 파이프라인이 수정한 이벤트 수를 확인할 수 있습니다.

```text
sum:pipelines.sawmill_ingested_events_total{component_id:<COMPONENT_ID>, is_transformed:true} by {sawmill_pipeline_id}.as_count()
```
다음 플레이스홀더 `<COMPONENT_ID>`를 Sawmill 프로세서의 ID로 바꾸세요.


[1]: /ko/observability_pipelines/search_syntax/logs/
[2]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/?tab=processors#buffer
[3]: /ko/logs/log_configuration/pipelines/
[4]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[5]: /ko/metrics/explorer/
[6]: /ko/dashboards/widgets/types/
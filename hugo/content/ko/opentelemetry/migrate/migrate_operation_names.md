---
aliases:
- /ko/opentelemetry/guide/migrate_operation_names/
- /ko/opentelemetry/guide/migrate/migrate_operation_names/
further_reading:
- link: /opentelemetry/schema_semantics/
  tag: Documentation
  text: Datadog 및 OpenTelemetry 규칙 매핑
title: 새 작업 이름 매핑으로 마이그레이션
---
## Overview {#overview}

Datadog과 함께 업스트림 OpenTelemetry SDK를 사용할 때 트레이스에서 불분명하거나 긴 작업 이름이 표시될 수 있으며, 일부 트레이스는 서비스 페이지에 나타나지 않을 수 있습니다. 이는 OpenTelemetry SDK 정보와 Datadog APM 작업 이름 간의 매핑이 누락되어 발생하며, 작업 이름은 [서비스 진입점][1]을 분류하는 스팬 속성입니다.

Datadog은 `enable_operation_and_resource_name_logic_v2` 기능 플래그로 제어되는 OpenTelemetry 트레이스의 작업 이름을 생성하기 위한 새로운 로직을 도입했습니다. 이 새로운 로직은 APM 서비스 페이지에서 트레이스 가시성을 개선하고 아래에 설명된 규칙에 따라 작업 명명 규칙을 표준화합니다.

<div class="alert alert-warning">
<strong>호환성을 깨는 변경 사항:</strong> 이 새로운 로직이 활성화되면(옵트인하거나 향후 기본값으로 적용될 때) 이전 규칙에 따른 작업 이름을 참조하는 모니터나 대시보드에 호환성을 깨는 변경이 발생합니다. <a href="#new-mapping-logic">새로운 매핑 로직</a>에 설명된 새로운 명명 규칙을 사용하도록 모니터와 대시보드를 업데이트해야 합니다. 아직 업데이트할 수 없는 경우 <a href="#disabling-the-new-logic-opt-out">옵트아웃</a>할 수 있습니다.
</div>

## 기본 롤아웃 일정 {#default-rollout-schedule}

`enable_operation_and_resource_name_logic_v2` 기능 플래그가 이 새로운 로직을 제어합니다. 다음 버전부터 기본적으로 활성화됩니다.

- **Agent의 Collector**: Datadog Agent v7.65+
- **업스트림 OpenTelemetry Collector**: v0.126.0+
- **Datadog Agent의 OTLP 엔드포인트**: Datadog Agent v7.66+

이전 버전을 사용 중이며 업그레이드 없이 새로운 로직을 사용하려면 [새로운 로직을 명시적으로 활성화](#enabling-the-new-logic-opt-in)할 수 있습니다.

## 새로운 매핑 로직 {#new-mapping-logic}

`enable_operation_and_resource_name_logic_v2` 플래그가 활성화되면 다음 표는 스팬 속성 및 종류에 따라 작업 이름이 결정되는 방식을 보여줍니다. 시스템은 조건을 위에서 아래로 확인하고 처음으로 일치하는 규칙을 사용합니다.

예를 들어, 새로운 로직이 활성화된 상태에서 이전에 `go.opentelemetry.io_contrib_instrumentation_net_http_otelhttp.server`로 명명된 스팬은 이제 `http.server.request`으로 명명됩니다.

| 스팬 속성 조건                         | 스팬 종류                       | 결과 작업 이름      |
|-------------------------------------------------------|---------------------------------|-------------------------------|
| `operation.name` 설정                               | 임의                             | `operation.name`     |의 값
| `http.request.method` 또는 `http.method` 설정         | 서버                          | `http.server.request`         |
| `http.request.method` 또는 `http.method` 설정         | 클라이언트                          | `http.client.request`         |
| `db.system` 설정                                    | 클라이언트                          | `<db.system>.query`           |
| `messaging.system` 및 `messaging.operation` 설정  | 클라이언트/서버/소비자/생산자 | `<system>.<operation>`        |
| `rpc.system == "aws-api"` 및 `rpc.service` 설정   | 클라이언트                          | `aws.<service>.request`       |
| `rpc.system == "aws-api"`                             | Client                          | `aws.client.request`          |
| `rpc.system` 설정                                   | 클라이언트                          | `<rpc.system>.client.request` |
| `rpc.system` 설정                                   | 서버                          | `<rpc.system>.server.request` |
| `faas.invoked_provider` 및 `faas.invoked_name` 설정 | 클라이언트                          | `<provider>.<name>.invoke`    |
| `faas.trigger` 설정                                 | 서버                          | `<trigger>.invoke`            |
| `graphql.operation.type` 설정                       | 임의                             | `graphql.server.request`      |
| `network.protocol.name` 설정                        | 서버                          | `<protocol>.server.request`   |
| `network.protocol.name` 설정                        | 클라이언트                          | `<protocol>.client.request`   |
| 일치하는 속성 없음                                | 서버                          | `server.request`              |
| 일치하는 속성 없음                                | 클라이언트                          | `client.request`              |
| 일치하는 속성 없음                                | 지정되지 않음 이외의 종류        | `<spanKind>.String()`         |
| 일치하는 속성 없음                                | 지정되지 않음                     | `internal`                    |

**참고**: `<attribute>``<db.system>` 등의 플레이스홀더는 해당 스팬 속성의 값을 나타냅니다.

**참고**: 현재 OpenTelemetry 의미 체계 규칙에서는 `db.system`의 이름을 `db.system.name`로 변경했습니다. Datadog OTLP 수집기로 트레이스를 보낼 때, 작업 및 리소스 이름을 지정할 때는 `db.system.name` 항목을 `db.system` 항목과 동일하게 처리합니다. 스팬에 두 속성이 모두 있는 경우 `db.system.name` 속성이 우선합니다.

## 전제 조건 {#prerequisites}

새 로직을 활성화하기 전에(옵트인하거나 기본값으로 설정된 버전으로 업그레이드하여) 충돌할 수 있는 기존 레거시 스팬 이름 구성을 제거합니다.

{{< tabs >}}
{{% tab "업스트림 OpenTelemetry Collector" %}}

Datadog 익스포터 및 커넥터 구성에서 `span_name_as_resource_name` 및 `span_name_remappings` 항목을 제거합니다.

{{< highlight py "hl_lines=4-7 11-12" >}}
# Remove the highlighted lines if they exist in your configuration
exporters:
  datadog:
    traces:
      span_name_as_resource_name: true
      span_name_remappings:
        "old_name1": "new_name"

connectors:
  datadog/connector:
    traces:
      span_name_as_resource_name: true
{{< /highlight >}}

{{% /tab %}}
{{% tab "Datadog Agent" %}}

1. Datadog Agent의 OTLP 수집 구성(`otlp_config`의 `datadog.yaml`)에서 `span_name_as_resource_name` 및 `span_name_remappings` 항목을 제거합니다.
{{< highlight py "hl_lines=4-6" >}}
# Remove the highlighted lines if they exist in your configuration
otlp_config:
  traces:
    span_name_as_resource_name: true
    span_name_remappings:
      "old_name1": "new_name"
{{< /highlight >}}

2. 이전에 Datadog Agent에 대해 설정했다면 이러한 환경 변수를 제거합니다.
   - `DD_OTLP_CONFIG_TRACES_SPAN_NAME_AS_RESOURCE_NAME`
   - `DD_OTLP_CONFIG_TRACES_SPAN_NAME_REMAPPINGS`

{{% /tab %}}
{{< /tabs >}}

## 새 로직 활성화(옵트인) {#enabling-the-new-logic-opt-in}

[롤아웃 일정](#default-rollout-schedule)에 나열된 버전보다 이전 버전의 Datadog Agent 또는 업스트림 OpenTelemetry Collector를 사용하는 경우, 다음 방법을 사용하여 새 로직을 활성화할 수 있습니다. Datadog은 이 로직을 활성화하고 모니터 및 대시보드를 조정할 것을 강력히 권장합니다.

{{< tabs >}}
{{% tab "업스트림 OpenTelemetry Collector" %}}

기능 게이트를 사용하여 업스트림 OpenTelemetry Collector를 실행합니다(Collector v0.98.0 이상 필요).

```shell
otelcol --config=config.yaml --feature-gates=datadog.EnableOperationAndResourceNameV2
```

{{% /tab %}}
{{% tab "Datadog Agent" %}}

다음 방법 중 하나를 사용하여 OTLP 수집 기능을 활성화합니다.

- Datadog Agent 구성(`datadog.yaml`)에 기능 플래그를 추가합니다.

   ```yaml
   # datadog.yaml
   apm_config:
     features: ["enable_operation_and_resource_name_logic_v2"]
   ```
- Datadog Agent 프로세스에 대한 환경 변수를 설정합니다.

   ```shell
   export DD_APM_FEATURES="enable_operation_and_resource_name_logic_v2"
   ```
   **참고:** 기존 기능에 추가하는 경우 쉼표로 구분된 목록을 사용합니다. 예: `export DD_APM_FEATURES="existing_feature:true,enable_operation_and_resource_name_logic_v2"`

{{% /tab %}}
{{< /tabs >}}

## 새 로직 비활성화(옵트아웃) {#disabling-the-new-logic-opt-out}

이 로직이 기본적으로 활성화된 버전을 사용 중이거나([롤아웃 일정](#default-rollout-schedule) 참조) 수동으로 옵트인한 경우, 다음 방법을 사용하여 이를 비활성화하고 이전 작업 이름 동작을 유지할 수 있습니다.

{{< tabs >}}
{{% tab "업스트림 OpenTelemetry Collector" %}}

빼기 기호(`-`)를 사용하여 기능 게이트가 명시적으로 비활성화된 상태로 업스트림 OpenTelemetry Collector를 실행합니다.

```shell
otelcol --config=config.yaml --feature-gates=-datadog.EnableOperationAndResourceNameV2
```

{{% /tab %}}
{{% tab "Datadog Agent" %}}

다음 방법 중 하나를 사용하여 OTLP 수집 기능을 비활성화합니다.

- Datadog Agent 구성(`datadog.yaml`)에 비활성화 플래그를 추가합니다.

   ```yaml
   # datadog.yaml
   apm_config:
     features: ["disable_operation_and_resource_name_logic_v2"]
   ```

- Datadog Agent 프로세스에 대한 환경 변수를 설정합니다.

   ```shell
   export DD_APM_FEATURES="disable_operation_and_resource_name_logic_v2"
   ```

   **참고**: 이 변수로 이미 구성된 기능이 있는 경우 쉼표로 구분된 목록을 사용하고 올바른 플래그를 비활성화했는지 확인합니다.

   ```shell
   export DD_APM_FEATURES="existing_feature:true,disable_operation_and_resource_name_logic_v2"
   ```

{{% /tab %}}
{{% tab "Agent의 컬렉터" %}}

Agent의 Collector가 이 로직을 기본적으로 활성화하므로 이를 비활성화해야 할 수도 있습니다.

### Helm {#helm}

Helm 값을 사용하여 Agent의 Collector에 기능 게이트 플래그를 전달합니다.

```shell
helm upgrade -i <RELEASE_NAME> datadog/datadog \
  -f datadog-values.yaml \
  --set datadog.otelCollector.featureGates="-datadog.EnableOperationAndResourceNameV2"
```

### Datadog Operator {#datadog-operator}

Datadog Operator를 사용하는 경우 `datadog-agent.yaml`에서 `DD_APM_FEATURES` 환경 변수 재정의를 사용합니다.

```yaml
# datadog-agent.yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  override:
    nodeAgent: # Or clusterAgent depending on where the Collector runs
      env:
        - name: DD_APM_FEATURES
          value: "disable_operation_and_resource_name_logic_v2" # Add comma-separated existing features if needed
```

{{% /tab %}}
{{< /tabs >}}

## 모니터, 대시보드 및 사용자 지정 구성 조정 {#adapting-monitors-dashboards-and-custom-configuration}

새로운 명명 로직이 활성화된 후 다음 단계를 수행합니다.

1.  **(필수) 모니터 및 대시보드 업데이트:**
    - 작업 이름이 어떻게 변경될지 예측하려면 [새 매핑 로직](#new-mapping-logic) 표를 검토하세요.
    - `operation_name`를 기준으로 쿼리, 필터링 또는 그룹화하는 모니터나 대시보드를 업데이트하여 예상되는 새 이름을 사용하도록 합니다.
    - 새로운 작업 이름으로 인해 변경될 수 있는 트레이스에서 파생된 메트릭을 관찰하는 메트릭 모니터나 대시보드를 업데이트합니다(예: 작업 이름으로 태그가 지정된 `trace.*`로 시작하는 메트릭).
2.  **(선택 사항) 이전 사용자 지정 복제:**
    [필수 구성 요소](#prerequisites)에서 제거한 `span_name_as_resource_name` 또는 `span_name_remappings`를 사용했다면 다음과 같이 대체합니다.

{{< tabs >}}
{{% tab "업스트림 OpenTelemetry Collector" %}}

Collector 파이프라인에서 `transform` 프로세서를 사용합니다.

- **`span_name_as_resource_name`** 복제: `operation.name`을 스팬 이름으로 설정합니다. Datadog은 모든 스팬에 대해 새로운 명명 로직을 대체하므로 이 방법을 권장하지 않습니다. 스팬 이름을 작업 이름으로 사용해야 하는 경우에만 사용하세요.
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: span
            statements:
            - set(attributes["operation.name"], name)
    ```
- **`span_name_remappings`** 복제: 일치하는 스팬에만 `operation.name`을 설정합니다. 새로운 명명 로직은 여전히 다른 모든 스팬의 이름을 지정합니다.
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: span
            statements:
            # Example: Rename spans named "old_name" to "new_name"
            - set(attributes["operation.name"], "new_name") where name == "old_name"
            # Add more specific renaming rules as needed
    ```

{{% /tab %}}
{{% tab "Datadog Agent" %}}

이 방법은 애플리케이션이 Collector 없이 Datadog Agent의 OTLP 엔드포인트로 OTLP 데이터를 전송하는 경우에만 사용하세요. Collector 파이프라인이 없으면 `transform` 프로세서나 다른 OpenTelemetry Transformation Language(OTTL) 기능을 사용할 수 없습니다. Agent의 Collector를 사용하는 경우 **Agent's Collector** 탭을 참조하세요.

`span_name_as_resource_name` 또는 `span_name_remappings`의 동작을 재현하려면 SDK가 스팬을 내보내기 전에 애플리케이션 코드에서 `operation.name` 스팬 속성을 설정합니다. 스팬 속성을 설정하는 방법을 알아보려면 해당 언어의 OpenTelemetry SDK 설명서를 참조하세요.

{{% /tab %}}
{{% tab "Agent의 컬렉터" %}}

Agent의 Collector에는 `transform` 프로세서가 포함되어 있습니다. 업스트림 OpenTelemetry Collector에서와 동일한 방식으로 사용합니다.

- **`span_name_as_resource_name`**의 동작을 재현하려면 `operation.name`을 스팬 이름으로 설정합니다. 이 방법은 모든 스팬에 적용되는 새로운 명명 로직을 대체하므로 Datadog은 이 방법을 권장하지 않습니다. 스팬 이름을 작업 이름으로 사용해야 하는 경우에만 사용하세요.
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: span
            statements:
            - set(attributes["operation.name"], name)
    ```
- **`span_name_remappings`**의 동작을 재현하려면 조건에 일치하는 스팬에만 `operation.name`을 설정합니다. 새로운 명명 로직은 여전히 다른 모든 스팬의 이름을 지정합니다.
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: span
            statements:
            # Example: Rename spans named "old_name" to "new_name"
            - set(attributes["operation.name"], "new_name") where name == "old_name"
            # Add more specific renaming rules as needed
    ```

그런 다음 `traces` 파이프라인의 `processors` 목록에 `transform` 항목을 추가합니다. 예를 들어, 기본 구성의 경우:

```yaml
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [infraattributes, transform]
      exporters: [datadog, datadog/connector]
```

Helm 또는 Datadog Operator를 사용하여 사용자 지정 Collector 구성을 제공하려면 [OpenTelemetry Collector 구성][2]을 참조하세요.

[2]: /ko/opentelemetry/setup/agent/collector/kubernetes_daemonset/#configure-the-opentelemetry-collector

{{% /tab %}}
{{< /tabs >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/guide/configuring-primary-operation/#primary-operations
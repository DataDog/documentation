---
description: Datadog Agent에서 태그를 필터링하고 수집 전에 Custom Metrics를 재집계하여 Custom Metrics
  볼륨을 줄이세요.
further_reading:
- link: /metrics/custom_metrics/
  tag: 설명서
  text: Custom Metrics에 대해 더 알아보기
- link: /metrics/guide/filtering-for-custom-metrics/
  tag: 설명서
  text: Custom Metrics에 대한 필터링
- link: /metrics/guide/tag-indexing-rules/
  tag: 설명서
  text: Tag Indexing Rules
- link: /metrics/metrics-without-limits/
  tag: 설명서
  text: Metrics without Limits™
- link: /remote_configuration/
  tag: 설명서
  text: Remote Configuration
title: Agent 측 태그 집계
---
{{< callout url="#" header="false" btn_hidden="true" >}}
Agent 측 태그 집계는 현재 Preview 상태입니다.
{{< /callout >}}

## 개요 {#overview}

Agent 측 태그 집계를 사용하면 Custom Metrics 볼륨을 줄일 수 있습니다. 이 기능은 원치 않는 태그를 필터링하고, 선택한 Custom Metrics를 Datadog으로 전송하기 전에 Datadog Agent에서 재집계합니다.

## 전제 조건 {#prerequisites}

Agent 측 태그 집계 규칙을 생성하고 업데이트하려면 [`metric_tags_write`][3] RBAC 권한이 필요합니다. 모든 사용자는 기존 태그 집계 규칙을 볼 수 있습니다.

Agent 측 태그 집계 규칙을 생성하기 전에 다음 섹션에 설명된 단계를 완료하세요.

1. [Remote Configuration 활성화](#enable-remote-configuration) (Agent에서 사용하는 API 키 대상).
2. [Agent Data Plane 활성화](#enable-the-agent-data-plane).

Agent 측 태그 집계는 Agent 버전 7.80.0 이상에서 지원됩니다. Datadog은 기존 Agent 구성 옵션에 대한 Agent Data Plane의 폭넓은 하위 호환성을 제공하는 7.81.0 이상 버전을 권장합니다. Windows 및 macOS에서는 Agent 버전 7.85.0 이상을 사용하세요.

### Remote Configuration 활성화 {#enable-remote-configuration}

조직과 Agent가 사용하는 API 키에 대해 Remote Configuration이 활성화되어 있어야 합니다. Remote Configuration 보안 모델에 대한 자세한 내용은 [Remote Configuration 보안 백서][4]를 참조하세요.

자세한 지침은 [Remote Configuration 문서][5]에서 확인할 수 있습니다. 단계는 아래에 요약되어 있습니다.

1. [`org_management`][6] 권한으로 조직에 대해 Remote Configuration을 활성화합니다.
2. [`api_keys_write`][7] 권한으로 Agent에서 사용하는 API 키에 대한 Remote Configuration 기능을 활성화합니다.
3. API 키에서 Remote Configuration을 활성화한 후 Agent를 다시 시작합니다. API 키 기능 변경은 Agent가 다시 시작된 후에만 적용됩니다.

### Agent Data Plane 활성화 {#enable-the-agent-data-plane}

Agent를 버전 7.80.0 이상(7.81.0 이상 권장, Windows 및 macOS의 경우 7.85.0 이상)으로 업그레이드하고 Agent Data Plane을 활성화합니다. Agent 측 태그 집계에는 Agent 프로세스 및 컨테이너의 총 리소스 사용량을 낮추는 고성능 데이터 파이프라인인 [Agent Data Plane][11]이 필요합니다.

Agent Data Plane이 활성화되면 다음과 같이 작동합니다.

- Kubernetes 환경에서는 새로운 `agent-data-plane` 컨테이너가 실행됩니다.
- Linux 환경에서는 새로운 `agent-data-plane` systemd 서비스 및 프로세스가 실행됩니다.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Operator 버전 1.27.0 이상에서 `DatadogAgent` CRD에 추가할 내용:

{{< code-block lang="yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    dataPlane:
      enabled: true # enable the Agent Data Plane feature
  override:
    nodeAgent:
      image:
        tag: "7.81.0" # use 7.81.0 or later
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}

Helm 차트 버전 3.202.5 이상에서 `values.yaml`에 추가할 내용:

{{< code-block lang="yaml" >}}
datadog:
  dataPlane:
    enabled: true
  dogstatsd:
    enabled: true # enable the Agent Data Plane feature
agents:
  image:
    tag: "7.81.0" # use 7.81.0 or later
{{< /code-block >}}

{{% /tab %}}
{{% tab "Host (Linux, Windows, macOS)" %}}

Linux에서는 Agent 버전 7.80.0 이상(7.81.0 이상 권장), Windows 및 macOS에서는 7.85.0 이상을 사용하는 경우 `datadog.yaml`에 추가할 내용:

{{< code-block lang="yaml" >}}
data_plane:
  enabled: true
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## 작동 방식 {#how-it-works}

태그 집계는 Agent에서 로컬로 수행되지만, 규칙은 Datadog UI에서 중앙 집중식으로 관리됩니다. 이를 통해 팀은 태그 집계 동작을 구성, 확인 및 업데이트할 수 있는 단일 위치를 확보하며, 적격한 Agent는 수집 전에 해당 규칙을 적용합니다.

Agent 측 태그 집계를 설정한 Custom Metrics의 각 메트릭에서 유지하거나 제거할 태그는 해당 메트릭의 태그 구성에 따라 결정됩니다. 이 구성은 [태그 인덱싱 규칙][1] 및 메트릭별 [Metrics without Limits™][2] 태그 재정의를 바탕으로 결정됩니다.

## 규칙 적용 방법 {#how-rules-are-applied}

Agent 측 태그 집계 규칙을 적용하는 Agent가 모두 충족해야 하는 요구 사항:

- Agent 버전 7.80.0 이상(Windows 및 macOS의 경우 7.85.0 이상)
- Remote Configuration 활성화됨
- Agent Data Plane 활성화됨

7.80.0 이전 버전의 Agent, 7.85.0 이전 버전의 Windows 및 macOS Agent, Remote Configuration이 활성화되지 않은 Agent, Agent Data Plane이 활성화되지 않은 Agent에는 Agent 측 태그 집계 규칙이 적용되지 않습니다.

규칙 업데이트는 일반적으로 약 1분 내에 적격 Agent에 배포되며 최대 2분이 소요될 수 있습니다.

Tag Indexing 규칙 또는 메트릭별 태그 재정의를 통해 Custom Metrics의 태그 구성이 변경되면, 해당 메트릭을 포함하는 모든 Agent 측 태그 집계 규칙이 자동으로 업데이트됩니다. 이러한 업데이트는 최대 30분이 소요될 수 있습니다.

## 태그 처리 방식 {#how-tags-are-handled}

Agent 측 태그 집계는 메트릭이 Datadog으로 전송되기 전에 태그를 필터링할 수 있습니다. 그러나 `host` 태그나 호스트 수준 태그는 제거할 수 없습니다.

태그가 제거되면 Agent는 수집 전에 일치하는 메트릭 포인트를 다시 집계합니다. 이를 통해 Datadog에 전송되는 고유한 태그 조합의 수를 줄여 수집되는 Custom Metrics 볼륨을 줄일 수 있습니다.

### DogStatsD 카운트 및 비율 동작 {#dogstatsd-count-and-rate-behavior}

DogStatsD 카운트 또는 비율 메트릭이 Agent 측 태그 집계용으로 구성된 경우, `sum by` 이외의 집계를 사용하는 쿼리는 다른 결과를 반환할 수 있습니다.

이는 Agent가 태그를 제거한 후 카운트 및 비율 메트릭에 `sum`를 사용하여 메트릭 포인트를 다시 집계하기 때문입니다. `sum by` 이외의 집계(예: `avg by`)에 의존하는 쿼리는 Agent 측 태그 집계가 적용되면 이전과 동일하게 작동하지 않을 수 있습니다. 이 동작에 대한 자세한 내용은 아래의 [예시](#example-query-impact-on-count-and-rate-metrics)를 참조하세요.

## Agent 측 태그 집계 규칙 생성 {#create-agent-side-tag-aggregation-rules}

Remote Configuration 및 Agent Data Plane이 활성화되면 Datadog UI에서 Agent 측 태그 집계를 구성할 수 있습니다.

규칙 생성 절차:

1. [Metrics Catalog][8]로 이동합니다.
2. Agent 측 태그 집계를 적용할 Custom Metrics를 하나 이상 선택합니다.

태그 집계 규칙은 [Metric Settings][10] 페이지에서 확인할 수 있으며, 해당 페이지에서 직접 생성하고 편집할 수도 있습니다.

## 미리 보기 제한 사항 {#preview-limitations}

초기 Preview 릴리스의 제한 사항:

- Agent 측 태그 집계를 위해 최대 500개의 메트릭 이름을 구성할 수 있습니다.
- DogStatsD 분포 메트릭과 DogStatsD 카운트 및 비율 메트릭만 지원됩니다.
- Agent 측 태그 집계 규칙 API는 Preview 상태입니다. API를 통해 규칙을 생성, 나열, 조회, 업데이트 및 삭제할 수 있습니다. 자세한 내용은 [태그 집계 규칙 API 참조][12]를 확인하세요.

Agent 측 태그 집계 규칙을 구성하면 Agent Data Plane의 CPU 사용량은 최대 10%, 상주 세트 크기(RSS)는 최대 25% 증가할 수 있습니다. 이러한 제한 사항은 Preview 기간 동안 Agent의 리소스 사용량에 미치는 영향을 최소화하기 위한 것입니다.

## 예시: 카운트 및 비율 메트릭에 대한 쿼리 영향 {#example-query-impact-on-count-and-rate-metrics}

### 예시 설정 {#example-setup}

두 개의 카운트 및 비율 메트릭이 동일한 값과 태그로 내보내집니다(`1`의 증분이 10초마다 내보내지며, 한 번은 `org:1`으로, 한 번은 `org:2`로 내보내짐):

- 둘 다 동일한 Tag Indexing 또는 Metrics without Limits™ 규칙으로 구성되어 있으며, 이 규칙은 `org` 태그 키를 제외합니다.
- 하나는 태그 집계용으로 구성되어 있고, 다른 하나는 그렇지 않습니다.

### 쿼리 결과 {#query-results}

다음 표는 태그 집계가 비활성화되었을 때와 활성화되었을 때 Agent가 두 개의 카운트 및 비율 메트릭을 어떻게 처리하는지 비교합니다.

|                                          | 태그 집계 비활성화                                   | 태그 집계 활성화     |
|------------------------------------------|------------------------------------------------------------|-----------------------------|
| `org` 태그                                | Agent가 유지                                          | Agent가 제거        |
| Datadog으로 전송된 포인트(10초당)  | 2(`1` 값과 `org:1`, `1` 값과 `org:2`)      | 1(`2` 값, `org` 태그 없음) |
| `sum by {*}` 결과                      | `2`                                                        | `2`                         |
| `avg by {*}` 결과                      | `1`                                                        | `2`                         |

태그 집계가 비활성화된 경우, Agent는 `org` 태그를 유지하고 두 개의 포인트를 전송합니다. Tag Indexing과 Metrics without Limits™는 `avg by` 결과를 보존하며, `org` 태그가 인덱싱에서 제외되어도 마찬가지입니다.

태그 집계가 활성화된 경우, Agent는 `org` 태그를 삭제하고 `sum`을 사용하여 두 포인트를 하나로 다시 집계합니다. 이는 수집된 카디널리티와 볼륨을 줄이지만 `avg by` 결과를 변경합니다.

Agent가 수행하는 `sum` 집계는 `sum by`을 사용하는 쿼리의 결과를 보존하며, 이러한 쿼리는 카운트 및 비율 메트릭에서 가장 일반적이고 유용합니다. `avg by` 또는 `min by` 및 `max by`와 같은 기타 집계를 사용하는 쿼리에 대한 결과는 보존하지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/metrics/guide/tag-indexing-rules/
[2]: /ko/metrics/metrics-without-limits/
[3]: /ko/account_management/rbac/permissions/#metrics
[4]: https://trust.datadoghq.com/?itemUid=dd962673-065c-4c86-83e6-21dcdbe26435&source=search
[5]: /ko/remote_configuration/#enable-remote-configuration
[6]: /ko/account_management/rbac/permissions/#access-management
[7]: /ko/account_management/rbac/permissions/#api-and-application-keys
[8]: https://app.datadoghq.com/metric/catalog
[10]: https://app.datadoghq.com/metric/settings
[11]: /ko/agent/configuration/agent-data-plane/
[12]: /ko/api/latest/metrics/#create-a-tag-aggregation-rule
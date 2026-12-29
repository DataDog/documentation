---
aliases:
- /ko/metrics/guide/agent-filtering-for-dogstatsd-custom-metrics/
- /ko/metrics/guide/agent-filtering-for-custom-metrics/
description: 수집 및 인덱싱되는 볼륨을 줄이려면 Datadog Agent에서 사용하지 않는 Custom Metrics를 필터링하고, 인덱싱되는
  볼륨을 줄이려면 서버 측에서 필터링하세요.
further_reading:
- link: /metrics/custom_metrics/
  tag: 설명서
  text: Custom Metrics에 대해 더 알아보기
- link: /account_management/billing/custom_metrics/?tab=countrate
  tag: 설명서
  text: Custom Metrics 청구
- link: /metrics/guide/tag-indexing-rules/
  tag: 설명서
  text: Tag Indexing Rules
- link: /metrics/metrics-without-limits/
  tag: 설명서
  text: Metrics without Limits™
- link: /metrics/catalog/
  tag: 설명서
  text: Metrics Catalog
- link: https://www.datadoghq.com/blog/custom-metrics-governance/
  tag: 블로그
  text: 엔드투엔드 Custom Metrics 거버넌스 모범 사례
title: Custom Metrics에 대한 필터링
---
{{< callout url="#" header="false" btn_hidden="true" >}}
Custom Metrics에 대한 Agent 측 및 서버 측 필터링은 Preview 상태입니다.
{{< /callout >}}

## 개요 {#overview}

메트릭 필터링을 사용하여 사용하지 않거나 원치 않는 Custom Metrics를 제외하세요. Datadog에서 중앙 집중식으로 필터링 규칙을 관리하며, Datadog은 다음 두 지점에서 이를 적용합니다.

- **Agent 측 필터링**은 Datadog Agent가 메트릭을 Datadog으로 보내기 전에 Datadog Agent에서 DogStatsD 및 Agent 통합의 메트릭을 제외합니다. 이는 수집 및 인덱싱된 Custom Metrics 볼륨을 모두 줄입니다.
- **서버 측 필터링**은 메트릭이 인덱싱되기 전에 Datadog 수집 파이프라인에서 메트릭을 제외합니다. 이는 API를 포함한 모든 소스의 Custom Metrics에 적용됩니다. 이는 인덱싱된 Custom Metrics 볼륨은 줄이지만 수집된 볼륨은 줄이지 않습니다.

두 가지 유형의 필터링을 함께 사용할 수 있습니다. 서버 측 필터링은 Datadog에 여전히 도달하는 메트릭을 대상으로 합니다. 예를 들어 Agent 측 규칙을 적용하지 않는 Agent에서 전송된 메트릭과 Agent를 통과하지 않는 메트릭이 대상입니다. 수집 및 인덱싱되는 볼륨을 모두 줄이려면 DogStatsD 및 Agent 통합의 메트릭에 Agent 측 필터링을 사용하세요.

필터링 규칙을 생성하고 업데이트하려면 [`metric_tags_write`][1] RBAC 권한이 필요합니다. 모든 사용자는 필터링 규칙을 조회할 수 있습니다.

## Agent 측 필터링을 위한 필수 조건 {#prerequisites-for-agent-side-filtering}

- Datadog Agent v7.67.0 이상으로 업그레이드합니다.
    - DogStatsD 메트릭을 필터링하려면 v7.70.0 이상을 사용하는 것이 좋습니다.
    - Agent 통합 메트릭을 필터링하려면 v7.74.0 이상을 사용해야 합니다.
- [`org_management`][2] 권한으로 조직에 대해 [Remote Configuration][3]을 활성화합니다.
- [`api_keys_write`][4] 권한으로 Agent에서 사용하는 [API 키에 대한 Remote Configuration 기능][5]을 활성화합니다. API 키에서 Remote Configuration을 활성화한 후, 변경 사항을 적용하려면 Agent를 다시 시작하세요.

{{<img src="agent/remote_config/RC_Key_updated.png" alt="Remote Configuration 기능의 Enable 버튼이 있는 API 키 속성" width="90%" style="center">}}

## 메트릭 필터링 규칙 생성 {#create-a-metric-filtering-rule}

[Metrics Settings 페이지][6] 또는 [Metrics Catalog 페이지][7]에서 메트릭 필터링 규칙을 생성할 수 있습니다.

Agent 측 규칙은 [Agent 측 필터링을 위한 필수 조건](#prerequisites-for-agent-side-filtering) 섹션의 요구 사항을 충족하는 Agent에만 적용됩니다. 서버 측 규칙은 다른 Agent의 메트릭을 필터링할 수 있습니다.

Agent 측 규칙 업데이트는 1-2분 내에 Agent에 배포됩니다.

### Metrics Settings 페이지에서 규칙 생성 {#create-a-rule-from-the-metrics-settings-page}

1. {{< ui >}}\+ Create Rule{{< /ui >}}를 클릭합니다.
2. {{< ui >}}Metric Name Filtering{{< /ui >}}를 클릭합니다.
3. 규칙의 이름을 입력합니다.
4. {{< ui >}}Metrics to Filter{{< /ui >}} 드롭다운에서 필터링할 메트릭을 선택합니다. 대신 CSV 파일에서 메트릭을 추가하려면 {{< ui >}}Upload CSV{{< /ui >}}를 클릭하고 파일을 선택한 다음 {{< ui >}}Open{{< /ui >}}를 클릭합니다. 여러 CSV 파일을 업로드할 수 있습니다.
5. {{< ui >}}Create Rules{{< /ui >}}를 클릭합니다.
6. 확인 대화 상자를 검토하고 {{< ui >}}Create Rules{{< /ui >}}를 다시 클릭합니다.

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/server-only-creation-form.png" alt="규칙 이름, 선택된 메트릭, 메트릭이 서버 측에서 필터링된다는 배너가 포함된 메트릭 이름 필터링 규칙 양식" width="80%" style="center">}}

### Metrics Catalog 페이지에서 규칙 생성 {#create-a-rule-from-the-metrics-catalog-page}

1. {{< ui >}}Actions{{< /ui >}}를 클릭합니다.
2. {{< ui >}}Manage Metric Name Filtering Rules{{< /ui >}}를 클릭합니다.
3. 규칙의 이름을 입력합니다.
4. {{< ui >}}Metrics to Filter{{< /ui >}} 드롭다운에서 필터링할 메트릭을 선택합니다. 대신 CSV 파일에서 메트릭을 추가하려면 {{< ui >}}Upload CSV{{< /ui >}}를 클릭하고 파일을 선택한 다음 {{< ui >}}Open{{< /ui >}}를 클릭합니다. 여러 CSV 파일을 업로드할 수 있습니다.
5. {{< ui >}}Create Rules{{< /ui >}}를 클릭합니다.
6. 확인 대화 상자를 검토하고 {{< ui >}}Create Rules{{< /ui >}}를 다시 클릭합니다.

### Datadog이 Agent 측 및 서버 측 규칙을 생성하는 방법 {#how-datadog-creates-agent-side-and-server-side-rules}

환경에 따라 Datadog은 한 개 또는 두 개의 규칙을 생성합니다.

- **한 개의 규칙**: 서버 측 규칙만 해당됩니다. 환경에서 Remote Configuration이 활성화되어 있지 않거나 Datadog Agent가 실행되지 않으면 Datadog은 한 개의 규칙을 생성합니다.
- **두 개의 규칙**: 동일한 이름을 공유하는 Agent 측 규칙과 서버 측 규칙입니다. 서버 측 규칙에는 선택한 모든 메트릭 이름이 포함됩니다. Agent 측 규칙에는 선택한 메트릭 이름 중 Agent 측 제한인 최대 10,000개가 포함됩니다. 해당 제한을 초과하는 메트릭은 서버 측에서만 필터링됩니다.

예를 들어 20,000개의 메트릭 이름을 선택하는 경우:

- Agent 측 규칙에는 10,000개의 메트릭 이름이 포함됩니다.
- 서버 측 규칙에는 20,000개의 메트릭 이름이 모두 포함됩니다.

서버 측 규칙에만 포함된 10,000개의 메트릭 이름은 여전히 수집되지만 인덱싱되기 전에 필터링됩니다.

<!-- SCREENSHOT: Confirmation dialog for a two-rule create -->

### 생성된 규칙 확인 {#verify-the-created-rules}

규칙을 생성한 후 각 규칙에 예상한 메트릭이 포함되어 있는지 확인합니다. Datadog이 두 개의 규칙을 생성한 경우 각 규칙을 검토합니다. [Metrics Settings 페이지][6]에서 Agent 측 규칙은 {{< ui >}}Ingestion Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Agent){{< /ui >}} 아래에 있습니다. 서버 측 규칙은 {{< ui >}}Indexing Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Server Side){{< /ui >}} 아래에 있습니다.

Agent 측 규칙의 경우 규칙이 Agent에 도달했는지도 확인합니다.

1. {{< ui >}}Active Rules{{< /ui >}}에서 {{< ui >}}Ingestion Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Agent){{< /ui >}}을 확장합니다.
2. 규칙 이름 옆의 배포 상태를 확인합니다.
3. 규칙을 클릭하여 규칙이 배포된 Agent의 비율을 확인합니다.

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/agent-deployment-status.png" alt="각 Agent 측 규칙의 상태가 Deployed to all agents로 표시된 Metrics Settings의 Ingestion Controls 섹션" style="center">}}

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/agent-coverage.png" alt="배포 상태가 Deployed to all agents이고 Agent coverage가 100%인 Agent 측 규칙의 세부 정보" width="70%" style="center">}}

## 메트릭 필터링 규칙 편집 {#edit-a-metric-filtering-rule}

[Metrics Settings 페이지][6]에서 메트릭 필터링 규칙을 편집할 수 있습니다. 규칙을 편집하면 해당 규칙만 변경됩니다. Datadog이 동일한 이름의 Agent 측 규칙과 서버 측 규칙을 생성한 경우, 둘 다 변경하려면 각각 편집해야 합니다.

1. {{< ui >}}Active Rules{{< /ui >}}에서 규칙 유형에 대한 섹션을 확장합니다.
   - **Agent 측 규칙**: {{< ui >}}Ingestion Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Agent){{< /ui >}}
   - **서버 측 규칙**: {{< ui >}}Indexing Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Server Side){{< /ui >}}
2. 편집할 규칙을 클릭합니다.
3. 오른쪽 상단에서 {{< ui >}}Edit{{< /ui >}}을 클릭합니다.
4. {{< ui >}}Metrics to Filter{{< /ui >}} 드롭다운에서 메트릭을 추가합니다. 대신 CSV 파일에서 메트릭을 추가하려면 {{< ui >}}Upload CSV{{< /ui >}}을 클릭하고 파일을 선택한 다음 {{< ui >}}Open{{< /ui >}}을 클릭합니다. 규칙으로 필터링하지 않으려는 메트릭을 제거합니다.
5. {{< ui >}}Save{{< /ui >}}를 클릭합니다.
6. 확인 대화 상자를 검토하고 {{< ui >}}Filter Metrics{{< /ui >}}을 클릭합니다.

## 모든 규칙 및 필터링된 메트릭 조회 {#view-all-rules-and-filtered-metrics}

[Metrics Settings 페이지][6]에서 모든 필터링 규칙 및 필터링된 메트릭을 조회할 수 있습니다.

### 모든 필터링 규칙 보기 {#view-all-filtering-rules}

Agent 측 규칙을 보려면 {{< ui >}}Active Rules{{< /ui >}} 아래에서 {{< ui >}}Ingestion Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Agent){{< /ui >}}를 확장합니다. 서버 측 규칙을 보려면 {{< ui >}}Indexing Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Server Side){{< /ui >}}를 확장합니다.

규칙을 클릭하여 세부 정보를 열고 편집하거나 삭제할 수 있습니다.

### 모든 필터링된 메트릭 조회 {#view-all-filtered-metrics}

사이드바에서 {{< ui >}}Filtered Metrics{{< /ui >}} 탭을 선택하여 모든 필터링된 메트릭 목록을 확인합니다. {{< ui >}}Agent Rules{{< /ui >}} 및 {{< ui >}}Server-Side Rules{{< /ui >}} 열에는 각 메트릭을 필터링하는 규칙이 나열됩니다.

두 열 중 하나에서 규칙을 클릭하여 편집하거나 삭제합니다.

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/metric-with-agent-and-server-rules.png" alt="Agent Rules 열에 Agent 측 규칙이, Server-Side Rules 열에 서버 측 규칙이 있는 메트릭을 보여주는 Filtered Metrics 표" style="center">}}

## 메트릭 필터링 규칙 삭제 {#delete-a-metric-filtering-rule}

[메트릭 설정 페이지][6]에서 메트릭 필터링 규칙을 삭제할 수 있습니다.

**참고**: 규칙을 삭제해도 다른 규칙이 해당 메트릭을 필터링하고 있다면 필터링이 중단되지 않습니다. 메트릭 필터링을 중단하려면 Agent 측 규칙과 서버 측 규칙을 포함하여 메트릭에 연결된 모든 규칙을 삭제합니다. 메트릭에 연결된 규칙을 찾으려면 [모든 필터링된 메트릭 보기](#view-all-filtered-metrics)를 참조하세요.

1. 삭제할 규칙을 클릭합니다. Agent 측 규칙은 {{< ui >}}Ingestion Controls{{< /ui >}} 아래에 있고, 서버 측 규칙은 {{< ui >}}Indexing Controls{{< /ui >}} 아래에 있습니다.
2. 오른쪽 상단 모서리에서 {{< ui >}}Edit{{< /ui >}} 옆의 드롭다운을 열고 {{< ui >}}Delete rule{{< /ui >}}를 클릭합니다.
3. 확인 대화 상자에서 {{< ui >}}Confirm{{< /ui >}}를 클릭합니다.

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/delete-rule-menu.png" alt="Edit 옆의 드롭다운이 열려 있고 Delete rule 옵션이 표시된 규칙 세부 정보 패널" style="center">}}

## API를 통해 Agent 측 필터링 규칙 관리 {#manage-agent-side-filtering-rules-through-the-api}

<div class="alert alert-danger">이 엔드포인트는 Custom Metrics에 대한 Agent 측 필터링이 미리 보기 상태인 동안 변경될 수 있습니다.</div>

이 엔드포인트는 Agent 측 필터링만 관리합니다. 이 API는 서버 측 필터링을 지원하지 않습니다. 서버 측 규칙을 생성하거나 관리하려면 [메트릭 설정 페이지][6]를 사용하세요.

이 엔드포인트에는 유효한 Datadog API 키와 애플리케이션 키가 필요합니다. 자세한 내용은 API 참조의 [시작하기][8]를 참조하세요.

선택한 [Datadog 사이트][9]의 기본 URL은 다음과 같습니다. {{<region-param key="dd_api" code="true">}}

다음 엔드포인트에서 `<BASE_URL>`을 기본 URL로 대체합니다.

### 필터링된 메트릭 정책 생성 {#create-a-filtered-metric-policy}

**POST** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies`

#### 본문 예시 {#example-body}

{{< code-block lang="json" disable_copy="false" collapsible="true" >}}
{
  "data": {
    "type": "filtered_metrics",
    "attributes": {
      "policy_name": "my policy",
      "metric_names": [
        "metric.name.one",
        "metric.name.two"
      ]
    }
  }
}
{{< /code-block >}}

### 필터링된 메트릭 규칙 업데이트(부분 업데이트) {#update-a-filtered-metric-rule-partial-update}

**PATCH** `<BASE_URL>/api/unstable/remote_config/products/metric_control/rules/{rule-id}`

`metrics_to_add` 및 `metrics_to_remove`을 사용하여 규칙의 메트릭 목록을 교체하지 않고 변경합니다. 두 속성을 모두 보내고 필요하지 않은 속성에는 빈 배열을 사용합니다. 메트릭 이름은 정확히 일치해야 하므로 `.count`, `.avg`, `.95percentile`과 같이 메트릭의 각 변형을 개별적으로 나열합니다.

`{rule-id}` [필터링된 메트릭 정책 목록](#list-filtered-metric-policies) 섹션의 요청에서 반환된 `id`입니다.

#### 본문 예시 {#example-body-1}

{{< code-block lang="json" disable_copy="false" collapsible="true" >}}
{
  "data": {
    "type": "rule",
    "attributes": {
      "rule_name": "my rule",
      "metrics_to_add": [
        "metric.name.three",
        "metric.name.four"
      ],
      "metrics_to_remove": [
        "metric.name.five",
        "metric.name.six"
      ]
    }
  }
}
{{< /code-block >}}

#### 응답 본문 예시 {#example-response-body}

{{< code-block lang="json" disable_copy="false" collapsible="true" >}}
{
  "data": {
    "id": "abc-123-def",
    "type": "rule"
  }
}
{{< /code-block >}}

### 필터링된 메트릭 정책 업데이트(전체 교체) {#update-a-filtered-metric-policy-full-replace}

**PUT** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}`

#### 본문 예시 {#example-body-2}

{{< code-block lang="json" disable_copy="false" collapsible="true" >}}
{
  "data": {
    "type": "filtered_metrics",
    "attributes": {
      "policy_name": "my policy",
      "metric_names": [
        "metric.name.seven",
        "metric.name.eight"
      ]
    }
  }
}
{{< /code-block >}}

### 정책 삭제 {#delete-a-policy}

**DELETE** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}`

### 필터링된 메트릭 정책 가져오기 {#get-a-filtered-metric-policy}

**GET** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}`

#### 응답 본문 예시 {#example-response-body-1}

`data` 배열에는 최대 약 10,000개의 항목이 포함될 수 있습니다. 이 예시에서는 두 개를 보여줍니다.

{{< code-block lang="json" disable_copy="true" collapsible="true" >}}
{
  "data": [
    {
      "type": "filtered_metrics",
      "id": "metric.name.one",
      "attributes": {
        "updated_timestamp": 1745954352
      }
    },
    {
      "type": "filtered_metrics",
      "id": "metric.name.two",
      "attributes": {
        "updated_timestamp": 1745954389
      }
    }
  ],
  "links": {
    "self": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=200&page[limit]=100",
    "next": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=300&page[limit]=100",
    "prev": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=100&page[limit]=100",
    "first": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=0&page[limit]=100",
    "last": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=9900&page[limit]=100"
  },
  "meta": {
    "agent_coverage_percent": 100,
    "agents_with_latest_policy_count": 4,
    "deployment_failure": {
        "failed_agent_count": 0,
        "failure_message": ""
    },
    "deployment_status": "Deployed to all Agents",
    "deployment_strategy": "all",
    "policy_name": "test_policy_1",
    "total": 7,
    "total_agent_count": 4,
    "updated_by": "user@datadoghq.com",
    "updated_timestamp": 1758912365
  }
}
{{< /code-block >}}

### 필터링된 메트릭 정책 목록 {#list-filtered-metric-policies}

**GET** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies`

#### 응답 본문 예시 {#example-response-body-2}

{{< code-block lang="json" disable_copy="true" collapsible="true" >}}
{
    "data": [
        {
            "id": "06b-fab-47e",
            "type": "filtered_metrics",
            "attributes": {
                "count": 85,
                "deployment_status": "Deployed to all Agents",
                "deployment_strategy": "all",
                "policy_name": "policy one",
                "updated_by": "user@datadoghq.com",
                "updated_timestamp": 1758547485,
                "version": 4            
            }
        },
        {
            "id": "07b-201-47e",
            "type": "filtered_metrics",
            "attributes": {
                "count": 8,
                "deployment_status": "Deployed to all Agents",
                "deployment_strategy": "all",
                "policy_name": "policy two",
                "updated_by": "user@datadoghq.com",
                "updated_timestamp": 1758547212,
                "version": 1
            }
        }
    ]
}
{{< /code-block >}}

## 미리 보기 제한 사항 {#preview-limitations}

미리 보기 릴리스에는 다음과 같은 제한 사항이 있습니다.

### Agent 측 필터링 {#agent-side-filtering}

- 최대 10,000개의 메트릭 이름을 필터링할 수 있습니다.
- Agent 측 필터링은 최대 10 MB의 추가 메모리(상주 세트 크기, RSS)를 사용하며 CPU 사용량은 증가시키지 않습니다.
- DogStatsD 또는 Agent 통합에서 수신된 사용자 지정 메트릭만 지원됩니다.

### 서버 측 필터링 {#server-side-filtering}

- 최대 150,000개의 메트릭 이름을 필터링할 수 있습니다.
- API를 통해 제출된 메트릭을 포함하여 모든 소스의 사용자 지정 메트릭이 지원됩니다.
- 서버 측 필터링 규칙은 Datadog UI에서만 관리할 수 있습니다. API는 Agent 측 필터링만 지원합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/rbac/permissions/#metrics
[2]: /ko/account_management/rbac/permissions/#access-management
[3]: https://app.datadoghq.com/organization-settings/remote-config
[4]: /ko/account_management/rbac/permissions#api-and-application-keys
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: https://app.datadoghq.com/metric/settings/rules
[7]: https://app.datadoghq.com/metric/catalog
[8]: /ko/api/latest/#getting-started
[9]: /ko/getting_started/site/
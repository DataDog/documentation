---
aliases:
- /ko/infrastructure/containers/amazon_elastic_container_explorer
further_reading:
- link: https://www.datadoghq.com/blog/ecs-default-monitors/
  tag: 블로그
  text: 기본 모니터링과 ECS Explorer를 사용하여 ECS 문제를 더 빠르게 탐지하고 해결
- link: https://www.datadoghq.com/blog/ecs-managed-instances
  tag: 블로그
  text: Datadog으로 ECS 관리형 인스턴스 모니터링하기
- link: https://www.datadoghq.com/blog/amazon-ecs-datadog-mcp-server/
  tag: 블로그
  text: Datadog MCP Server를 사용하여 AI 에이전트에서 Amazon ECS 워크로드 문제 해결하기
title: Amazon Elastic Container (ECS) Explorer
---
{{< img src="infrastructure/livecontainers/orch_ecs_ex.png" alt="ECS 작업을 표시하는 ECS Explorer." style="width:80%;">}}

## 개요 {#overview}

Datadog Agent와 Datadog Amazon ECS 통합은 [ECS Explorer][1]에 사용할 ECS 리소스를 가져올 수 있습니다. 이 기능을 사용하면 모든 AWS 계정에서 EC2 및 Fargate 작업, 서비스 및 기타 ECS 구성 요소의 상태를 모니터링할 수 있습니다. 서비스 내 작업에 대한 리소스 사양을 확인하고 관련 로그, 메트릭, 프로파일링 등과 연관시킬 수 있습니다.

**참고**: Datadog Agent는 ECS 작업만 보고합니다. 모든 ECS 리소스를 채우려면 AWS 리소스 수집을 활성화합니다.

### 전제 조건 {#prerequisites}

* **[AWS 리소스 수집][10]**: ECS 리소스를 수집하는 데 필요합니다.
* **[ECS on EC2 통합][2]**: EC2 시작 유형을 사용하는 클러스터를 모니터링하는 데 필요합니다.
* **[ECS on Fargate 통합][3]**: Fargate 시작 유형을 사용하는 클러스터를 모니터링하는 데 필요합니다.
* **Datadog Agent 버전 >= 7.58.0**: ECS Explorer 페이지의 새로 고침 간격을 단축하려면 사용하는 것이 좋습니다.

## 설정 {#setup}

[AWS 리소스 수집][10], [ECS on EC2 통합][2] 및 [ECS on Fargate 통합][3]을 활성화했는지 확인합니다.

**참고**: 이러한 통합의 수집 간격은 약 15분입니다. Datadog은 15초의 더 짧은 수집 간격을 달성하기 위해 ECS 클러스터에 Datadog Agent를 설치할 것을 권장합니다.

{{< tabs >}}
{{% tab "작업 정의" %}}

[작업 정의를 사용하여 Datadog Agent를 설치][4]하는 경우, 이 기능을 활성화하려면 Datadog Agent 컨테이너에 이 환경 변수를 추가합니다.

이 기능은 Datadog Agent 버전 7.64.0 이상에서 기본적으로 활성화되어 있습니다.

```yaml
{
  "containerDefinitions": [
    {
      "name": "datadog-agent",
      "environment": [
        {
          "name": "DD_ECS_TASK_COLLECTION_ENABLED",
          "value": "true"
        }
        # (...)
      ]
      # (...)
    }
  ],
# (...)
}
```

[4]: /ko/containers/amazon_ecs/?tab=awscli#setup

{{% /tab %}}
{{% tab "구성 파일" %}}
수동으로 구성하려면 Datadog Agent 구성 파일에 다음 줄을 포함합니다.

```yaml
ecs_task_collection_enabled: true
```
{{% /tab %}}
{{< /tabs >}}

### 로그 {#logs}

Fargate 기반 ECS에서는 Datadog의 Fluent Bit 출력 플러그인을 기반으로 구축된 [AWS FireLens 통합][11]을 사용하여 로그를 Datadog으로 전송하세요. ECS 리소스와 Log Explorer 간에 로그가 올바르게 연관되도록 `dd_source`을 `ecs`로 설정합니다.

```
{
  "logConfiguration": {
    "logDriver": "awsfirelens",
    "options": {
      "Name": "datadog",
      "apikey": "<DATADOG_API_KEY>",
      "Host": "http-intake.logs.datadoghq.com",
      "dd_service": "...",
      "dd_source": "ecs",
      "dd_message_key": "log",
      "dd_tags": "...",
      "TLS": "on",
      "provider": "ecs"
    }
  }
}
```

## Usage {#usage}

### 보기 {#views}

페이지 왼쪽 상단에 있는 {{< ui >}}Select Resources{{< /ui >}} 드롭다운 메뉴를 사용하여 {{< ui >}}Tasks{{< /ui >}}, {{< ui >}}Services{{< /ui >}}, {{< ui >}}Clusters{{< /ui >}} 및 기타 ECS 리소스 간에 전환합니다.

각 보기에는 상태, 이름, AWS 태그와 같은 필드별로 정보를 구성하는 데이터 표와 작업 및 ECS 클러스터의 개요를 제공하는 상세한 Cluster Map이 포함됩니다.

이러한 보기를 필터링하는 방법은 [쿼리 필터 세부 정보](#query-filter-details)를 참조하세요.

#### 그룹화 기능 및 패싯 {#group-by-functionality-and-facets}

태그별로 작업을 그룹화하여 정보를 더 효율적으로 찾을 수 있는 집계 보기를 확인하세요. 아래 그림과 같이 페이지 오른쪽 상단에 있는 {{< ui >}}Group by{{< /ui >}} 막대를 사용하거나 특정 태그를 클릭하고 컨텍스트 메뉴에서 그룹화 기능을 찾아 작업을 그룹화할 수 있습니다.

{{< img src="infrastructure/livecontainers/orch_ecs_ex_groupby.png" alt="시작 유형별 그룹화 예시" style="width:80%;">}}

또한 페이지 왼쪽에 있는 패싯을 사용하여 Fargate 시작 유형의 작업과 같이 관심 있는 리소스를 필터링하거나 그룹화할 수 있습니다.

{{< img src="infrastructure/livecontainers/fargate.mp4" alt="Fargate 작업 그룹화 예시" video=true style="width:80%;">}}

### 클러스터 맵 {#cluster-map}

클러스터 맵은 작업 및 ECS 클러스터에 대한 포괄적인 보기를 제공하므로, 사용자 지정 그룹 및 필터를 사용하여 한 화면에서 모든 리소스를 볼 수 있습니다. 노드 색상을 지정할 메트릭을 선택할 수도 있습니다.

클러스터 맵에서 리소스를 살펴보려면 원이나 그룹을 클릭하여 상세 패널을 표시합니다.

{{< img src="infrastructure/livecontainers/ecs-cluster-map.mp4" alt="사용자 지정 그룹 및 필터가 적용된 클러스터 맵" video=true style="width:80%;">}}

### 정보 패널 {#information-panel}

표의 행이나 Cluster Map의 개체를 클릭하면 사이드 패널에서 특정 리소스에 대한 상세 정보를 볼 수 있습니다.

{{< img src="infrastructure/livecontainers/orch_ecs_ex_panel.png" alt="관련 리소스가 표시된 사이드 패널의 리소스 보기" style="width:80%;">}}

사이드 패널의 {{< ui >}}Task Definition{{< /ui >}} 탭에는 전체 작업 정의가 표시됩니다.

작업 정의의 경우 7일간의 기록도 제공되므로, 지난 일주일 동안 실행된 작업에서 사용된 모든 작업 정의 개정을 확인하고 변경 사항을 비교할 수 있습니다.

{{< img src="infrastructure/livecontainers/orch_ecs_ex_manifest_history.png" alt="작업 정의 기록 기능을 강조하는 사이드 패널의 리소스 세부 정보 보기" style="width:80%;">}}

다른 탭에는 선택한 리소스의 문제를 해결하기 위한 추가 정보가 표시됩니다.

* {{< ui >}}Related Resources{{< /ui >}}: 트리 구조로 관련된 모든 리소스를 조회합니다.
* [**Logs**][5]: 컨테이너 또는 리소스의 로그에 액세스합니다. 로그 항목을 클릭하면 Log Explorer에서 전체 로그 세부 정보를 확인할 수 있습니다.
* [**Metrics**][6]: 컨테이너 또는 리소스의 실시간 메트릭을 조회합니다. 이 탭에서 그래프를 최대화하여 전체 화면으로 보거나, 스냅샷을 공유하거나, 내보낼 수 있습니다.
* [**APM**][7]: 날짜, 서비스, 소요 시간, 메서드 및 상태 코드 등의 세부 정보를 포함한 컨테이너 또는 리소스의 트레이스에 액세스합니다.
* {{< ui >}}Network{{< /ui >}}: 소스, 대상, 전송 및 수신 데이터량, 처리량을 포함하여 컨테이너 또는 리소스의 네트워크 성능 메트릭을 조회합니다. {{< ui >}}Destination{{< /ui >}} 필드를 사용하여 `DNS` 또는 `ip_type`과 같은 태그별로 필터링하거나, {{< ui >}}Group by{{< /ui >}} 필터를 사용하여 `task_name` 또는 `service`와 같은 태그별로 네트워크 데이터를 그룹화합니다.
* {{< ui >}}Monitors{{< /ui >}}: 이 리소스에 대해 태그가 지정되거나, 범위가 지정되거나, 그룹화된 모니터를 조회합니다.

## 쿼리 필터 세부 정보 {#query-filter-details}

페이지 왼쪽 상단에 있는 {{< ui >}}Filter by{{< /ui >}} 검색창에 쿼리를 입력하여 표시되는 리소스의 범위를 좁힐 수 있습니다. 쿼리 필터링은 [Kubernetes Explorer][8]의 필터링과 유사하게 작동합니다.

### AWS 태그 {#aws-tags}

ECS Explorer에서는 `tag#`을 사용하여 Datadog 태그와 AWS 태그를 모두 검색할 수 있습니다.

### 추출된 태그 {#extracted-tags}

Datadog Agent에서 [구성][9]한 태그 외에도, Datadog은 검색 및 그룹화에 도움이 되는 추가 태그를 리소스 속성을 기반으로 생성합니다. 이러한 태그는 관련이 있을 때 리소스에 조건부로 추가됩니다.

#### 모든 리소스 {#all-resources}

모든 리소스에는 다음 태그가 포함됩니다.

* `aws_account`: AWS 계정 ID
* `region`: AWS 계정 리전
* `<resource_name>_arn`: `task_arn`, `task_definition_arn`, `service_arn` 등과 같은 리소스 ARN 태그입니다.
* `ecs_<resource_name>`: `ecs_task`, `ecs_task_definition`, `ecs_service` 등과 같은 리소스 이름 태그입니다.

#### 연관성 {#relationships}

관련 리소스는 서로 연관되어 태그가 지정됩니다. 다음은 몇 가지 예시입니다.

- 'XYZ' 서비스에 속하며 ARN이 `XYZ-ARN`인 작업에는 `ecs_service:xyz` 및 `service_arn:xyz-arn` 태그를 지정할 수 있습니다.
- 'XYZ' 클러스터에 속하며 ARN이 `XYZ-ARN`인 서비스에는 `ecs_cluster:xyz` 및 `cluster_arn:xyz-arn` 태그를 지정할 수 있습니다.

> **팁:** 필터 쿼리 자동 완성 기능을 사용하여 사용 가능한 관련 리소스 태그를 살펴보세요. `ecs_`를 입력하여 추천 결과를 확인합니다.

#### 리소스별 태그 {#resource-specific-tags}

일부 리소스에는 특정 태그가 있습니다. 위에서 언급한 공유 태그 외에도 다음 태그를 사용할 수 있습니다.

| 리소스 | 추출된 태그 |
|---|---|
| **작업** | `task_family`<br>`task_version`<br>`task_launch_type` |
| **작업 정의** | `task_family`<br>`task_version`<br>`task_launch_type`<br>`task_definition_status` |
| **서비스** | `task_family`<br>`task_version`<br>`task_launch_type`<br>`service_status` |

## 참고 사항 및 알려진 문제 {#notes-and-known-issues}

* Agent 및 AWS 통합 설정은 ECS Explorer의 새로 고침 빈도에 영향을 줍니다.

| **리소스**        | **Datadog Agent를 사용한 리소스 수집** | **Datadog Agent 없는 리소스 수집** |  **리소스 수집 없는 Datadog Agent** |
|---------------------|------------------------|--------------------------|--------------------------|
| **클러스터**         | ~15분             | ~15분               | 수집되지 않음               |
| **작업**            | ~15초             | ~15분                 | ~15초               |
| **작업 정의** | ~15초             | ~15분                 | 수집되지 않음               |
| **서비스**         | ~15초             | ~15분                 | 수집되지 않음               |
| **컨테이너 인스턴스**         | ~15분               | ~15분                 | 수집되지 않음               |

* 새로 생성된 ECS 서비스는 일반적으로 약 15초 이내에 수집됩니다. 그러나 기존 서비스의 상태 변경에 대해서는 15초 이내의 새로 고침이 보장되지 않습니다.
* 클러스터에 Datadog Agent를 설치하면 작업 수명 주기 변경 사항을 확인할 수 있습니다. Datadog Agent가 없으면 중지된 작업이 최대 15분 동안 실행 중인 것으로 나타날 수 있습니다.
* 클러스터에 Datadog Agent를 설치하면 `availability_zone`와 같은 추가적인 관련 호스트 수준 태그가 제공됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/orchestration/explorer/ecsTask
[2]: /ko/integrations/amazon_ecs
[3]: /ko/integrations/ecs_fargate
[5]: /ko/logs
[6]: /ko/metrics
[7]: /ko/tracing
[8]: /ko/infrastructure/containers/orchestrator_explorer/?tab=manual#query-filter-details
[9]: /ko/getting_started/tagging/assigning_tags/?tab=containerizedenvironments
[10]: /ko/integrations/amazon_web_services/#resource-collection
[11]: /ko/integrations/aws-fargate/?tab=webui#fluent-bit-and-firelens
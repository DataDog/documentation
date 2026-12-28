---
description: Cloudcraft의 로그 오버레이를 사용하여 아키텍처 다이어그램에 있는 클라우드 리소스의 로그를 보고 검색하세요.
further_reading:
- link: /datadog_cloudcraft/overlays/infrastructure/
  tag: 설명서
  text: 인프라 오버레이
- link: /datadog_cloudcraft/overlays/observability/
  tag: 설명서
  text: 관측 가능성 오버레이
- link: /datadog_cloudcraft/overlays/apm/
  tag: 설명서
  text: APM 오버레이
- link: /logs/
  tag: 설명서
  text: Log Management
site_support_id: cloudcraft_logs_overlay
title: Logs
---
## 개요 {#overview}

로그 오버레이는 Cloudcraft 다이어그램의 맥락에서 클라우드 리소스의 로그를 보여줍니다. 이를 사용하여 아키텍처 뷰를 벗어나지 않고 리소스의 로그를 조사하세요.

오버레이를 열려면 다이어그램 상단의 오버레이 선택기에서 {{< ui >}}Logs{{< /ui >}} 탭을 클릭하세요.

오버레이는 로그가 있는 지원되는 각 리소스에 핀을 추가합니다. 핀은 해당 리소스에 대한 가장 심각한 로그 상태와 해당 상태의 로그 수를 보여줍니다. 또한 다른 상태의 총 로그 수도 보여줍니다. 예를 들어 핀에 **9 Emergency, 14k other**가 표시될 수 있습니다.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_logs_overlay_diagram.png" alt="AWS 다이어그램의 리소스에 표시된 상태별 로그 수가 있는 로그 핀과 로그 검색 패널을 보여주는 Cloudcraft 로그 오버레이" style="width:100%;" >}}

## 전제 조건 {#prerequisites}

Datadog 조직에서 Log Management를 활성화하세요. 로그 수집을 시작하려면 [Log Collection 및 Integrations][1]을 참조하세요.

## 지원되는 리소스 유형 {#supported-resource-types}

로그 오버레이는 다음 리소스 유형을 지원합니다.

| 공급자 | 호스트 | Containers | Serverless | 관리형 데이터베이스 |
|----------|-------|------------|------------|-------------------|
| AWS | EC2 인스턴스 | ECS 서비스 | Lambda 함수 | RDS 인스턴스 |
| Azure | VM 인스턴스 | 없음 | Azure Functions | Azure SQL Server |
| Google Cloud | Compute Engine 인스턴스 | 없음 | Cloud Run 서비스, Cloud Run 함수(이전 명칭 Cloud Functions) | 없음 |

Azure SQL Server의 경우, 오버레이는 서버 리소스에서 서버 및 해당 데이터베이스의 로그를 보여줍니다.

로그 오버레이는 Elastic Load Balancing(ELB) 로드 밸런서를 지원하지 않습니다.

### ECS 서비스의 로그 {#logs-from-ecs-services}

ECS 서비스의 경우 오버레이에 다음 로그가 표시됩니다.

- **AWS 통합의 ECS 이벤트**: 작업 시작, 정상 상태 메시지, 작업 배치 실패와 같은 이벤트입니다. 이 로그는 메시지가 실패를 보고할 때도 항상 `info` 상태를 가집니다. 결과적으로 ECS 서비스의 핀은 서비스가 비정상일 때 `info`를 표시할 수 있습니다. 로그 메시지를 읽어 서비스 상태를 확인하세요.
- **Datadog Agent의 컨테이너 로그**: EC2 시작 유형에서 실행되는 컨테이너의 애플리케이션 로그입니다. 이 로그를 수집하려면 [Amazon ECS Log Collection][3]을 참조하세요.

오버레이에는 다음 ECS 로그가 표시되지 않습니다.

- Fargate 시작 유형에서 실행되는 작업의 컨테이너 로그
- `awslogs` 로그 드라이버를 통해 CloudWatch Logs로 전송된 로그
- FireLens를 통해 전송된 로그

## 로그 조사 {#investigate-logs}

로그 오버레이에는 검색 창, 로그 결과 목록, 다이어그램의 핀이 표시됩니다.

로그 조사 방법:

1. 검색 창에 쿼리를 입력하여 로그를 필터링합니다. 검색 창은 표준 [로그 검색 구문][2]을 사용합니다.
1. (선택 사항) 시간 범위를 변경하려면 {{< ui >}}Group Patterns{{< /ui >}} 토글 옆의 시간 선택기를 사용합니다.
1. (선택 사항) 유사한 로그를 그룹화하려면 {{< ui >}}Group Patterns{{< /ui >}}을 켭니다. 자세한 내용은 [로그를 패턴으로 그룹화][4]를 참조하세요.
1. 결과 목록에서 로그를 클릭하면 로그 측면 패널에서 세부 정보를 볼 수 있습니다.

현재 쿼리를 Log Explorer에서 열려면 결과 목록 오른쪽 상단에 있는 <i class="icon-external-link"></i> **(View in Explorer)** 아이콘을 클릭하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/logs/log_collection/
[2]: /ko/logs/explorer/search_syntax/
[3]: /ko/containers/amazon_ecs/logs/
[4]: /ko/logs/explorer/analytics/patterns/
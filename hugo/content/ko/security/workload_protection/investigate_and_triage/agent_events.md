---
aliases:
- /ko/security/threats/investigate_agent_events
- /ko/security/workload_protection/investigate_agent_events
description: Datadog Agent가 Agent 이벤트로 Datadog에 전송하는 런타임 활동을 검색하고 분석하세요.
disable_toc: false
further_reading:
- link: /security/workload_protection/detect_and_monitor/detection_and_finding_rules/detection_rules
  tag: 설명서
  text: Workload Protection 탐지 규칙 살펴보기
- link: /security/notifications/
  tag: 설명서
  text: 보안 알림에 대해 자세히 알아보기
- link: https://www.datadoghq.com/blog/check-ec2-workloads-imdsv2-readiness/
  tag: 블로그
  text: EC2 워크로드가 IMDSv2를 사용할 준비가 되었는지 확인하는 방법
title: Agent 이벤트
---
Datadog Agent는 Agent 호스트의 시스템 활동을 평가합니다. 활동이 Agent 규칙 표현식과 일치하면 Agent가 이벤트를 생성하여 Datadog 백엔드로 전달합니다.

[Agent Events Explorer][13]를 사용하면 신호와 별도로 Agent 이벤트를 조사할 수 있습니다. 이벤트 사이드 패널을 사용하여 어떤 일이 발생했는지, 어디에서 발생했는지, 어떤 Agent 규칙이 일치했는지 검토하세요. 조사 그래프, 이벤트 트리, 원격 액세스 세션 및 원시 JSON 페이로드를 탐색하고 일치하는 규칙에 대한 분류 및 대응 지침을 조회할 수도 있습니다.

## Agent 이벤트 조사 {#investigate-agent-events}

Agent 이벤트를 조사하려면 다음 단계를 따르세요.

1. [Agent Events Explorer][13]로 이동합니다. Agent 이벤트는 Datadog [Events Explorer][14]의 표준 탐색기 컨트롤을 사용하여 쿼리하고 표시합니다.
2. Agent 이벤트를 선택합니다. 이벤트를 조사하는 데 도움이 되는 탭이 포함된 사이드 패널이 열립니다.

### 개요 {#overview}

{{< ui >}}Overview{{< /ui >}} 탭에서는 이벤트를 요약하며 조사를 시작하기에 가장 적합한 경우가 많습니다.

{{< img src="security/workload_protection/investigate_and_triage/agent_events/agent_event_overview_2.png" alt="What, Where, Agent rule 및 Investigation graph 섹션이 표시된 Agent 이벤트 사이드 패널의 Overview 탭" width="100%">}}

Overview 탭에는 다음 섹션이 포함됩니다.

- {{< ui >}}What{{< /ui >}}: 탐지된 활동에 대한 사람이 읽을 수 있는 설명 예를 들어, *사용자가 호스트 i-0d85f97942d947ca9에서 clang 명령을 실행했습니다*.
- {{< ui >}}Where{{< /ui >}}: 클라우드 제공업체, 계정, 리전, 호스트, Kubernetes 클러스터, 네임스페이스, 포드, 컨테이너 및 이미지를 포함하여 이벤트가 발생한 인프라 컨텍스트
- {{< ui >}}Agent rule{{< /ui >}}: 규칙 이름, 이벤트 이름, 배포 정책, 정책 버전 및 규칙 표현식을 포함하여 이벤트와 일치한 Agent 규칙
- {{< ui >}}Investigation graph{{< /ui >}}: Overview 탭 하단에 표시되는 조사 그래프 미리 보기
- {{< ui >}}Event Tree{{< /ui >}}: 이벤트와 관련된 실행 계보, 영향을 받는 인프라, 프로세스, 파일, 네트워크 또는 커널 활동.

#### 조사 그래프 {#investigation-graph}

{{< ui >}}Investigation graph{{< /ui >}}는 이벤트와 관련된 인프라와 프로세스를 매핑하는 인터랙티브 시각화입니다. 가장 관련성이 높은 엔터티와 프로세스를 강조하여 공격 체인을 간결하게 보여줍니다.

{{< img src="security/workload_protection/investigate_and_triage/agent_events/agent_event_investigation_graph.png" alt="호스트, Kubernetes 포드, 컨테이너, 이미지 및 주요 프로세스 실행 경로를 보여주는 조사 그래프" width="100%">}}

이 그래프는 호스트에서 Kubernetes 포드, 레플리카 세트, 컨테이너 및 컨테이너 이미지와 같은 주변 인프라를 거쳐 프로세스 실행 경로까지 이벤트를 추적합니다. 이벤트와 관련된 주요 프로세스는 개별적으로 표시되고, 관련성이 낮은 프로세스는 의심스러운 활동에 집중할 수 있도록 그룹화된 노드(예: **+7개 프로세스**)로 집계됩니다.

조사 그래프를 사용하여 호스트의 모든 프로세스를 검토하지 않고도 탐지된 활동이 더 넓은 런타임 컨텍스트에서 어떤 의미를 갖는지 파악하세요.

#### 이벤트 트리 {#event-tree}

{{< ui >}}Event Tree{{< /ui >}}는 시스템 init 프로세스에서 중간 프로세스를 거쳐 일치하는 프로세스, 파일, 네트워크 또는 커널 활동까지의 실행을 추적합니다. 이를 사용하여 이벤트로 이어진 실행 경로를 재구성하고 영향을 받는 인프라를 식별하세요.

{{< img src="security/workload_protection/investigate_and_triage/agent_events/agent_event_tree.png" alt="Agent 이벤트에 대해 영향을 받는 호스트, 포드, 컨테이너, 프로세스 계보 및 파일 활동을 보여주는 이벤트 트리" width="100%">}}

각 프로세스 항목은 다음을 표시합니다.

- {{< ui >}}Path{{< /ui >}}: 실행 파일 경로 및 명령줄 인수
- {{< ui >}}PID{{< /ui >}}: 프로세스 ID
- {{< ui >}}User{{< /ui >}}: 프로세스가 실행된 사용자 컨텍스트

프로세스 항목을 확장하여 해당 명령, 자격 증명 및 실행 파일 메타데이터를 조회하세요. 인프라 항목을 확장하여 상태, 태그, 보안 세부 정보 또는 관련 작업과 같은 리소스별 정보를 조회하세요.

{{< ui >}}Show infrastructure entries{{< /ui >}} 토글을 사용하여 영향을 받는 호스트, 포드 및 컨테이너를 표시하거나 숨기세요.

실행 파일 경로, 인수, PID 및 사용자와 같은 속성을 사용하여 관련 Agent 이벤트를 필터링하세요. 프로세스 또는 활동 항목에서 {{< ui >}}View in JSON{{< /ui >}}을 선택하여 원시 이벤트 JSON에서 해당 위치를 여세요.

### 원격 액세스 {#remote-access}

Agent 이벤트가 원격 액세스 세션 내에서 발생하면 {{< ui >}}Remote Access{{< /ui >}} 탭에 이벤트가 속한 전체 세션이 표시됩니다. 이벤트를 개별적으로 검사하는 대신 이를 사용하여 주변 활동의 범위를 파악하세요. 원격 액세스 세션은 SSH 세션이거나 Kubernetes `kubectl exec` 세션이거나, 또는 둘 다입니다.

{{< img src="security/workload_protection/investigate_and_triage/agent_events/agent_event_remote_access.png" alt="Kubernetes 세션의 세부 정보, 실행된 호스트, 세션 내 Agent 이벤트의 타임라인 및 표를 보여주는 원격 액세스 탭" width="100%">}}

이 탭은 다음 세션 유형을 지원합니다.

- {{< ui >}}SSH{{< /ui >}}: 대화형 SSH 세션. 세션 세부 정보에는 세션 ID, 클라이언트 IP, 클라이언트 포트, 인증 방법 및 인증 키가 포함됩니다.
- {{< ui >}}Kubernetes{{< /ui >}}: `kubectl exec` 세션. 세션 세부 정보에는 사용자 이름, 그룹, 세션 ID 및 UID가 포함됩니다.

각 세션에 대해 탭에는 세션이 실행된 호스트, Agent 이벤트의 타임라인 및 해당 이벤트 표도 표시됩니다. 타임라인은 관련 이벤트가 발생한 시점을 차트로 보여주므로 세션 전반에 걸쳐 활동이 급증하는 시점을 파악할 수 있습니다. 타임라인에서 범위를 드래그하여 선택하면 해당 기간으로 표를 좁힐 수 있습니다. 표에서 이벤트를 선택하여 별도의 측면 패널에서 열고 세션 보기를 벗어나지 않고 조사를 계속하세요. 전체 [Agent Events Explorer][13]에서 계속하려면 {{< ui >}}Investigate all events in this session{{< /ui >}}을 선택하세요. 그러면 세션으로 필터링된 탐색기가 열리므로 표준 탐색기 컨트롤을 사용하여 세션 내의 모든 이벤트를 쿼리하고 그룹화할 수 있습니다.

### JSON {#json}

{{< ui >}}JSON{{< /ui >}} 탭은 Agent가 수집한 전체 이벤트 속성 세트가 포함된 원시 이벤트 페이로드를 표시합니다. 이벤트 데이터를 가장 상세하게 조회해야 하는 경우 JSON을 사용하세요. 예를 들어, [Agent Events Explorer][13]에서 고급 쿼리를 작성하거나 조사 중에 전체 이벤트 페이로드를 공유할 수 있습니다. JSON에서 필드를 클릭하여 필터에 포함하거나 제외할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[13]: https://app.datadoghq.com/security/agent-events
[14]: /ko/events/explorer/
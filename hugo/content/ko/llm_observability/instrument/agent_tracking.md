---
description: Agent Tracking을 사용하여 Agent, Agent 버전 및 각 버전의 비용을 모니터링하세요.
further_reading:
- link: /llm_observability/instrument/prompt_tracking
  tag: 설명서
  text: 프롬프트 추적
- link: /llm_observability/guide/agent_monitoring
  tag: 설명서
  text: Agent 모니터링
title: Agent 추적
---
## 개요 {#overview}

Agent Tracking은 애플리케이션의 스팬을 해당 스팬을 생성한 Agent별로 그룹화하므로, 각 Agent를 모니터링하고 버전을 비교하며 버전 간 구성이 어떻게 변경되었는지 확인할 수 있습니다.

Agent Tracking을 통해 다음을 수행할 수 있습니다.
- 호출 볼륨, 지연 시간, 토큰, 예상 비용 및 오류율과 함께 애플리케이션의 모든 Agent 확인
- 가장 비용이 많이 들고 느린 Agent 찾기
- 버전별로 Agent 활동 분석
- 지침, 도구 및 모델의 차이점을 포함하여 두 버전을 나란히 비교
- Agent 또는 특정 버전의 스팬으로 이동

{{< img src="llm_observability/monitoring/agent-tracking-hero.png" alt="Agent Observability의 앱 Overview에 있는 Agents 섹션으로, Agent Usage, Recent agents, Most Expensive Agents, Highest Latency Agents를 보여줍니다." style="width:100%;" >}}

Agent Tracking은 다음 세 가지 데이터를 기반으로 합니다.

| 데이터 | 기능 | 설정 방법 |
|------|--------------|---------------|
| Agent 귀속 | 각 LLM, 도구 및 임베딩 스팬을 해당 스팬을 담당하는 Agent에 연결 | 자동 |
| Agent 버전 | 어떤 Agent 버전이 추적을 생성했는지 식별 | 수동 |
| Agent 매니페스트 | Agent의 구성(지침, 도구, 모델 및 모델 설정)을 설명 | 일부 프레임워크에서는 자동, 그 외에는 수동 |

## Agent Tracking 설정 {#set-up-agent-tracking}

### Agent 귀속 {#agent-attribution}

Agent 귀속에는 코드 변경이 필요하지 않습니다. 스팬이 시작되면 SDK는 가장 가까운 `agent` 상위 항목을 찾아 해당 Agent의 이름과 스팬 ID를 스팬의 `meta.agent_attribution`에 기록합니다. 귀속 정보는 분산 추적 헤더를 통해 서비스 전반에 전파됩니다.

`agent` 상위 항목이 없는 스팬은 어느 Agent에도 귀속되지 않습니다.

#### 지원되는 SDK 버전 {#supported-sdk-versions}

| SDK | 최소 버전 |
|-----|-----------------|
| Python | 4.13.0 |
| Node.js | 5.121.0 또는 6.10.0 |
| Java | 1.66.0 |

### Agent 버전 {#agent-version}

Agent 스팬에 버전을 설정합니다. 버전은 Agent 스팬과 동일한 프로세스 내에서 그 아래에 시작된 스팬에 `agent_version` 태그로 설정됩니다. Agent Tracking은 Agent의 LLM 및 임베딩 스팬에 있는 태그를 사용하여 버전별로 토큰과 비용을 분석합니다.

{{< tabs >}}
{{% tab "Python" %}}
`ddtrace` v4.14.0 이상이 필요합니다.

**참고**: v4.17.0 이전 버전에서는 하위 스팬에 자동으로 태그가 지정되지 않습니다. 버전별로 토큰과 비용을 분석하려면 `LLMObs.annotation_context(tags={"agent_version": "v2"})`를 사용하여 태그를 지정하세요.

```python
from ddtrace.llmobs import LLMObs

with LLMObs.agent(name="travel_planner", version="v2"):
    ...
```

`agent={"version": "v2"}`을 `LLMObs.annotate()` 또는 `LLMObs.annotation_context()`에 전달할 수도 있습니다.
{{% /tab %}}
{{% tab "Node.js" %}}
`dd-trace` v5.134.0 이상 또는 v6.23.0 이상이 필요합니다.

```javascript
const { llmobs } = require('dd-trace')

llmobs.trace({ kind: 'agent', name: 'travel_planner', version: 'v2' }, () => {
  // ...
})
```

버전에는 쉼표를 포함할 수 없습니다. `llmobs.annotate({ agent: { version: 'v2' } })` 또는 `llmobs.annotationContext({ agent: { version: 'v2' } }, fn)`를 사용하여 선언할 수도 있습니다.
{{% /tab %}}
{{% tab "Java" %}}
`dd-trace-java` v1.66.0 이상이 필요합니다.

```java
LLMObsSpan agentSpan = LLMObs.startAgentSpan("travel_planner", null, null, "v2");
```

버전은 `startAgentSpan`에 전달될 때만 전파됩니다. 나중에 `setTag`를 사용하여 `agent_version` 태그를 설정하면 해당 스팬에만 태그를 지정합니다.
{{% /tab %}}
{{< /tabs >}}

### Agent 매니페스트 {#agent-manifest}

Agent 매니페스트는 Agent가 구성되는 방식을 설명합니다. Agent Tracking은 이를 사용하여 버전 간에 무엇이 변경되었는지 보여줍니다.

#### 자동 {#automatic}

Python SDK는 지원되는 프레임워크로 빌드된 Agent에 대해 매니페스트를 자동으로 보고합니다. 각 통합은 해당 프레임워크에서 사용할 수 있는 매니페스트 필드를 보고하므로 필드는 프레임워크마다 다를 수 있습니다. 지원되는 프레임워크에는 PydanticAI, OpenAI Agents SDK, CrewAI, LangGraph, Google ADK 및 Claude Agent SDK가 포함됩니다.

#### 수동 {#manual}

{{< tabs >}}
{{% tab "Python" %}}
`ddtrace` v4.16.0 이상이 필요합니다. `agent` 사전을 Agent 스팬의 `LLMObs.annotate()`에 전달하거나, `LLMObs.annotation_context()`에 전달하여 블록 내의 모든 Agent 스팬에 적용합니다.

```python
from ddtrace.llmobs import LLMObs

with LLMObs.agent(name="travel_planner") as span:
    LLMObs.annotate(
        span=span,
        agent={
            "version": "v2",
            "instructions": "You help users plan trips.",
            "model": "gpt-4o",
            "model_settings": {"temperature": 0.2},
            "tools": [
                {
                    "name": "search_flights",
                    "description": "Search for flights between two cities.",
                    "parameters": {"origin": {"type": "string", "required": True}},
                },
            ],
        },
    )
```
{{% /tab %}}
{{% tab "Node.js" %}}
`dd-trace` v5.132.0 이상 또는 v6.21.0 이상이 필요합니다.

```javascript
llmobs.trace({ kind: 'agent', name: 'travel_planner' }, () => {
  llmobs.annotate({
    agent: {
      version: 'v2',
      instructions: 'You help users plan trips.',
      model: 'gpt-4o',
      modelSettings: { temperature: 0.2 },
      tools: [{ name: 'search_flights', description: 'Search for flights between two cities.' }]
    }
  })
})
```
{{% /tab %}}
{{% tab "Java" %}}
`dd-trace-java` v1.67.0 이상이 필요합니다.

```java
agentSpan.annotateAgentManifest(
    LLMObs.AgentManifest.builder()
        .instructions("You help users plan trips.")
        .model("gpt-4o")
        .tools(List.of(LLMObs.AgentTool.from("search_flights")))
        .build());
```
{{% /tab %}}
{{< /tabs >}}

모든 매니페스트 필드는 선택 사항입니다. 다음 표에 없는 키는 삭제되며, 이후의 각 주석은 설정된 필드만 업데이트합니다.

| 필드 | 설명 |
|-------|-------------|
| `name` | Agent의 이름입니다. Agent 스팬의 이름을 기본값으로 사용합니다. |
| `instructions` | Agent가 실행될 때 사용하는 시스템 지침입니다. |
| `model` | Agent가 호출하도록 구성된 모델입니다. |
| `model_settings` | `temperature`, `max_tokens`, `top_p`와 같은 추론 매개변수입니다. 공급자별 키는 삭제됩니다. |
| `tools` | Agent가 호출할 수 있는 도구입니다. 각 도구에는 `name`이 필요하며 선택적으로 `description` 및 `parameters`를 허용합니다. |

{{< img src="llm_observability/monitoring/agent-version-manifest.png" alt="사용량, 비용 및 지연 시간 차트와 함께 도구를 보여주는 Agent 사이드 패널의 단일 Agent 버전입니다." style="width:100%;" >}}

## Agent Observability에서 Agent Tracking 사용 {#use-agent-tracking-in-agent-observability}

Agent Observability에서 앱을 확인하고 {{< ui >}}Overview{{< /ui >}}을 여세요. {{< ui >}}Agents{{< /ui >}} 섹션에는 다음이 포함됩니다.

- {{< ui >}}Agent Usage{{< /ui >}}: 시간 경과에 따른 Agent당 호출 수를 표시하는 시계열 차트
- {{< ui >}}Recent agents{{< /ui >}}: 각 Agent의 마지막 확인 시간, 버전 수, p95 지연 시간, 토큰, 예상 비용, 스팬 수 및 오류율
- {{< ui >}}Most Expensive Agents{{< /ui >}}: 예상 비용별로 순위가 매겨진 Agent
- {{< ui >}}Highest Latency Agents{{< /ui >}}: p95 지속 시간별로 순위가 매겨진 Agent

토큰과 비용은 각 Agent에 귀속된 LLM 및 임베딩 스팬에서 합산됩니다.

Agent를 클릭하여 버전별로 세분화된 메트릭이 있는 사이드 패널을 여세요. 버전을 선택하여 해당 지침과 매니페스트를 확인하세요.

{{< img src="llm_observability/monitoring/agent-version-details.png" alt="버전별 사용량과 스팬, 토큰, 비용, 지연 시간 및 오류율이 포함된 버전 표를 보여주는 Agent 사이드 패널입니다." style="width:100%;" >}}

{{< ui >}}Compare{{< /ui >}}을 클릭하여 지침, 도구 및 모델의 차이점을 포함해 두 버전을 나란히 비교하세요.

{{< img src="llm_observability/monitoring/agent-version-compare.png" alt="나란히 비교된 두 Agent 버전과 지침 및 버전별 사용량의 차이점입니다." style="width:100%;" >}}

{{< ui >}}View Spans{{< /ui >}}을 클릭하여 해당 Agent나 버전으로 필터링된 [Trace Explorer][1]를 여세요.

## Agent Tracking 제한 사항 {#agent-tracking-limitations}

- **가장 가까운 Agent만**: 스팬은 가장 가까운 상위 Agent에 귀속됩니다. 한 Agent가 다른 Agent를 호출할 때, 내부 Agent가 수행한 LLM 호출은 외부 Agent가 아닌 내부 Agent에만 집계됩니다.
- **이름을 통한 Agent 식별**: 이름이 같은 두 Agent는 결합되며, Agent의 이름을 변경하면 새로운 기록이 시작됩니다.
- **프로세스 내 버전 전파**: `agent_version`의 전파는 서비스 간에 이루어지지 않습니다.
- **버전 비교**: 차이점은 지침, 도구 및 모델을 다룹니다. 기타 매니페스트 필드는 표시되지만 비교되지는 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/traces
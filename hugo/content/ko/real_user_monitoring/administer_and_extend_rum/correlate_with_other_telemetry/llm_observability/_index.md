---
algolia:
  tags:
  - llmobs
  - ai agents
  - llm
aliases:
- /ko/real_user_monitoring/correlate_with_other_telemetry/llm_observability/
description: RUM 세션을 Agent Observability와 연결하여 프론트엔드에서 백엔드 AI 처리까지 AI 에이전트와의 사용자 상호작용을
  추적하세요.
further_reading:
- link: /llm_observability/instrument/sdk/
  tag: 설명서
  text: Agent Observability SDK 참조
title: Agent Observability와 RUM의 상관관계 분석
---
## 개요 {#overview}

RUM 및 Agent Observability 세션을 상호 연관시켜 웹 애플리케이션이 AI 에이전트와 상호작용하는 방식에 대한 가시성을 높이세요. 이 상관관계는 프론트엔드 사용자 상호작용과 백엔드 AI 처리를 연결합니다.

RUM과 Agent Observability 간의 연결은 RUM 세션 ID를 Agent Observability SDK로 전달함으로써 생성됩니다.

## 전제 조건 {#prerequisites}

시작하기 전에 다음이 필요합니다.

- 웹 애플리케이션에 설치 및 구성된 [RUM 브라우저 SDK][1]
- 백엔드 서비스에 설치된 [Agent Observability SDK][2]
- [RUM][3] 및 [Agent Observability][4]가 활성화된 Datadog 계정
- 웹 애플리케이션에서 호출할 수 있는 AI 에이전트 엔드포인트

## 설정 {#setup}

### 1단계: RUM 브라우저 SDK 구성 {#step-1-configure-your-rum-browser-sdk}

웹 애플리케이션에서 RUM 브라우저 SDK를 초기화하세요. 자세한 설정 지침은 [RUM 브라우저 설정 가이드][1]를 참조하세요.

웹 애플리케이션에서 AI 에이전트로 보내는 모든 호출에 RUM 세션 ID를 전송해야 합니다. 아래 예제를 참조하세요.

```javascript
import { datadogRum } from '@datadog/browser-rum'

datadogRum.init({
  /* RUM Browser SDK configuration */
});
```

### 2단계: 프론트엔드 AI 호출 수정 {#step-2-modify-your-frontend-ai-calls}

AI 에이전트에 대한 모든 호출에 RUM 세션 ID가 포함되도록 웹 애플리케이션을 업데이트하세요. RUM 세션 관리에 대한 자세한 내용은 [세션 관리][3]를 참조하세요.

```javascript
 /**
 * Example call to an AI Agent.
 *
 * We send the `session_id` in the body of the request. If the call to the AI agent
 * needs to be a GET request, the `session_id` can be sent as a query param.
 */
 const response = await fetch("/ai-agent-endpoint", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ message, session_id: datadogRum.getInternalContext().session_id }),
});
```

### 3단계: 백엔드 핸들러 업데이트 {#step-3-update-your-backend-handler}

서버 측 코드를 수정하여 세션 ID를 추출하고 이를 Agent Observability SDK로 전달하세요. 자세한 Agent Observability 설정은 [Agent Observability 설정 가이드][2]를 참조하세요.

```python
import json

async def handle_message(request_body):
    # Read the session_id sent by the web application
    message_data = json.loads(request_body)
    session_id = message_data.get("session_id")

    # Pass the session_id to your AI agent
    return await agent_loop(
        message=message_data.get("message", ""),
        session_id=session_id,
        # Other arguments your agent needs
    )
```

Agent Observability SDK를 사용하여 에이전트와 도구를 계측하고 `session_id`을 전달하세요.

### 4단계: AI 에이전트 계측 {#step-4-instrument-your-ai-agent}

Agent Observability SDK를 사용하여 에이전트를 계측하고 RUM 세션과 연결하세요. 자세한 내용은 [Agent Observability SDK 설명서][5]를 참조하세요.

```python
async def agent_loop(
    session_id,
    # Other kwargs
):
    LLMObs.annotate(
        span=None,
        tags={"session_id": session_id},
    )
    # Rest of your agent code
```

## RUM과 Agent Observability 간 탐색 {#navigating-between-rum-and-agent-observability}

구성이 완료되면 상관관계가 있는 데이터 사이를 탐색할 수 있습니다.

- **RUM에서 LLM으로**: RUM 세션에서 측면 패널 헤더의 {{< ui >}}LLM Traces{{< /ui >}} 버튼을 클릭하여 관련 AI 상호작용을 확인하세요.
- **LLM에서 RUM으로**: LLM 추적에서 {{< ui >}}RUM Session{{< /ui >}} 링크를 클릭하여 해당 사용자 세션 재생을 확인하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/setup/install/?platform=browser
[2]: /ko/llm_observability/instrument/
[3]: /ko/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=browser
[4]: /ko/llm_observability/
[5]: /ko/llm_observability/instrument/sdk/
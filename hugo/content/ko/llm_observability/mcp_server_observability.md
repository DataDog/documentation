---
description: Agent Observability를 사용하여 MCP 서버를 모니터링하는 방법을 알아보세요.
further_reading:
- link: /llm_observability/guide/monitor_mcp_client
  tag: 설명서
  text: MCP 클라이언트 모니터링
- link: https://www.datadoghq.com/blog/monitor-mcp-servers/
  tag: 블로그
  text: MCP 서버의 일반적인 보안 위험 식별
title: MCP 서버 관찰 가능성
---
<div class="alert alert-info"><strong>미리 보기:</strong> MCP 페이지는 미리 보기로 제공됩니다. 액세스를 요청하려면 <a href="https://www.datadoghq.com/support/">Datadog 지원팀</a> 또는 고객 성공 관리자에게 문의하세요.</div>

## Overview {#overview}

MCP 서버를 빌드할 때, 이를 호출하는 에이전트는 사용자가 제어할 수 없습니다. Agent Observability는 에이전트가 서버를 실제로 사용하는 방식을 보여줍니다.

- **서버 사용 주체**: Claude Code나 Cursor와 같은 어떤 MCP 클라이언트가 도구를 호출하는지, 얼마나 자주 호출하는지 확인하세요.
- **실패한 도구**: 오류를 반환하는 도구를 찾고, 메시지별로 오류를 그룹화하며, 해당 오류가 어떤 클라이언트에 영향을 미치는지 확인하세요.
- **에이전트의 작업 시도**: 에이전트가 각 도구를 호출한 이유를 읽고, 에이전트가 세션 전반에 걸쳐 완료하려는 작업을 확인하세요.
- **도구 개선 방법**: 에이전트의 도구 호출 이유와 도구 오류를 활용하여 에이전트가 잘못 이해하는 도구 설명과 스키마를 수정하세요.

Agent Observability는 공식 MCP SDK로 빌드된 MCP 서버를 추적합니다. 모든 도구 호출은 검색하고 차트로 만들고 평가할 수 있는 스팬이 됩니다. MCP 클라이언트도 계측된 경우, 도구 호출이 클라이언트의 추적에 나타납니다.

## Datadog에서 MCP 서버 탐색 {#explore-your-mcp-server-in-datadog}

Agent Observability의 **MCP** 페이지에서 MCP 서버 애플리케이션을 선택하세요.

### 서버 사용 주체 확인 {#see-who-uses-your-server}

{{< img src="llm_observability/mcp_server/usage_tab.png" alt="요약 카드, 도구 호출 추세, 클라이언트별 도구 호출 점유율이 포함된 MCP 페이지의 Usage 탭입니다." style="width:100%;" >}}

**Usage** 탭은 시간 경과에 따른 도구 호출 볼륨과 각 도구의 전주 대비 변화를 보여줍니다. **Clients** 섹션은 Claude Code, Cursor, Codex 등 각 클라이언트의 도구 호출 점유율과 각 클라이언트의 호출이 시간에 따라 어떻게 변화하는지 보여줍니다. 도구 표에는 각 도구를 가장 많이 호출한 클라이언트가 표시됩니다.

### 실패한 도구 찾기 {#find-the-tools-that-fail}

{{< img src="llm_observability/mcp_server/quality_tab.png" alt="오류 요약 카드, 시간 경과에 따른 오류 및 오류 그룹이 있는 MCP 페이지의 Quality 탭입니다." style="width:100%;" >}}

**Quality** 탭은 어떤 도구가 오류를 반환하고 어떤 도구가 가장 많은 지연 시간을 추가하는지 보여줍니다. **Error Groups**는 도구 오류를 메시지별로 그룹화합니다. 그룹을 선택하여 영향을 받는 도구와 세션, 오류를 가장 자주 받는 클라이언트를 확인하세요.

**Tool Analysis**는 오류율, 지연 시간 또는 도구 호출에서 실행되는 [평가][1]의 실패율을 기준으로 도구를 비교합니다.

### Agent가 수행하려는 작업 이해 {#understand-what-agents-try-to-do}

{{< img src="llm_observability/mcp_server/task_patterns.png" alt="배송 추적 및 지연 에스컬레이션과 같은 작업과 해당 세션 점유율이 포함된 Task Patterns 표입니다." style="width:100%;" >}}

**Task Patterns**는 Agent가 완료하려고 시도한 작업(예: "배송 추적 및 지연 에스컬레이션" 또는 "고객 및 주문 세부 정보 검색")별로 Agent 세션을 그룹화합니다. Task Patterns를 사용하여 서버가 잘 지원하는 작업과 많은 도구 호출이 필요하거나 오류로 끝나는 작업을 확인하세요.

Task Patterns는 각 도구 호출의 [의도 및 세션 ID](#intents-and-sessions)를 사용합니다.

{{< img src="llm_observability/mcp_server/tool_intents.png" alt="도구의 Intent 탭으로, Agent가 각 호출에 대해 제공한 이유가 표시됩니다." style="width:100%;" >}}

각 도구에 대해 **Intent** 탭에는 Agent가 호출한 이유가 나열됩니다. 이러한 이유를 도구 설명과 비교하여 도구가 설계되지 않은 호출을 찾으세요.

### 각 도구 검사 {#inspect-each-tool}

{{< img src="llm_observability/mcp_server/tool_side_panel.png" alt="도구 측면 패널로, 하나의 도구에 대한 호출량, 오류율, 지연 시간, 고유 세션 및 클라이언트가 표시됩니다." style="width:100%;" >}}

도구를 선택하여 호출, 오류율, 지연 시간, 출력 크기, 고유 세션 및 클라이언트를 확인합니다. **Spans** 탭에는 각 호출이 입력 및 출력과 함께 나열됩니다.

## 지원되는 SDK {#supported-sdks}

{{< tabs >}}
{{% tab "Python" %}}
| 프레임워크           | 지원 버전 | 트레이서 버전 |
|---------------------|--------------------|----------------|
| [MCP Python SDK][1] | >= 1.10.0, < 2.0.0 | >= 3.11.0      |
| [MCP Python SDK][1] | >= 2.0.0           | >= 4.17.0      |

[1]: https://github.com/modelcontextprotocol/python-sdk
{{% /tab %}}
{{% tab "Node.js" %}}
| 프레임워크                                                | 지원 버전 | 트레이서 버전                  |
|----------------------------------------------------------|--------------------|---------------------------------|
| [MCP TypeScript SDK][1] (`@modelcontextprotocol/sdk`)    | >= 1.27.1          | >= 5.137.0 (v5), >= 6.26.0 (v6) |
| [MCP TypeScript SDK][1] (`@modelcontextprotocol/server`) | >= 2.0.0           | >= 5.137.0 (v5), >= 6.26.0 (v6) |

[1]: https://github.com/modelcontextprotocol/typescript-sdk
{{% /tab %}}
{{% tab "Go" %}}
| 프레임워크       | 지원 버전 | 트레이서 버전 |
|-----------------|--------------------|----------------|
| [MCP Go SDK][1] | >= 1.4.1           | >= 2.5.0       |
| [mcp-go][2]     | >= 0.42.0          | >= 2.5.0       |

[1]: https://github.com/modelcontextprotocol/go-sdk
[2]: https://github.com/mark3labs/mcp-go
{{% /tab %}}
{{< /tabs >}}

## 설정 {#set-up}

{{< tabs >}}

{{% tab "Python" %}}
1. 설치 `ddtrace`:

   ```shell
   pip install ddtrace
   ```

2. 필수 환경 변수를 설정합니다. `<YOUR_DD_SITE>`를 사용 중인 Datadog 사이트, {{< region-param key="dd_site" code="true" >}}.

   ```shell
   export DD_LLMOBS_ENABLED=true
   export DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME>
   export DD_LLMOBS_AGENTLESS_ENABLED=true
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_SITE=<YOUR_DD_SITE>
   ```

3. `ddtrace-run` 명령으로 서버를 실행합니다.

   ```shell
   ddtrace-run <YOUR_SERVER_STARTUP_COMMAND>
   ```

추가 구성 옵션은 [Agent Observability SDK 설정 가이드][1]를 참조하세요.

[1]: /ko/llm_observability/instrument/sdk?tab=python#setup
{{% /tab %}}

{{% tab "Node.js" %}}
1. 설치 `dd-trace`:

   ```shell
   npm install dd-trace
   ```

2. 필수 환경 변수를 설정합니다. `<YOUR_DD_SITE>`를 사용 중인 Datadog 사이트, {{< region-param key="dd_site" code="true" >}}.

   ```shell
   export DD_LLMOBS_ENABLED=true
   export DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME>
   export DD_LLMOBS_AGENTLESS_ENABLED=true
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_SITE=<YOUR_DD_SITE>
   ```

3. 서버를 실행합니다.

   ```shell
   NODE_OPTIONS="--import dd-trace/initialize.mjs" node <YOUR_SERVER_ENTRYPOINT>
   ```

추가 구성 옵션은 [Agent Observability SDK 설정 가이드][1]를 참조하세요.

[1]: /ko/llm_observability/instrument/sdk?tab=nodejs#setup
{{% /tab %}}

{{% tab "Go" %}}
1. 트레이서와 SDK용 통합을 추가합니다.

   ```shell
   go get github.com/DataDog/dd-trace-go/v2
   go get github.com/DataDog/dd-trace-go/contrib/modelcontextprotocol/go-sdk/v2
   # or, for mark3labs/mcp-go:
   go get github.com/DataDog/dd-trace-go/contrib/mark3labs/mcp-go/v2
   ```

2. 트레이서를 시작하고 서버에 트레이싱을 추가합니다.

   `modelcontextprotocol/go-sdk`의 경우:

   ```go
   import (
       gosdktrace "github.com/DataDog/dd-trace-go/contrib/modelcontextprotocol/go-sdk/v2"
       "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
       "github.com/modelcontextprotocol/go-sdk/mcp"
   )

   func main() {
       tracer.Start()
       defer tracer.Stop()

       server := mcp.NewServer(&mcp.Implementation{Name: "my-server", Version: "1.0.0"}, nil)
       gosdktrace.AddTracing(server)
   }
   ```

   `mark3labs/mcp-go`의 경우:

   ```go
   import (
       mcpgotrace "github.com/DataDog/dd-trace-go/contrib/mark3labs/mcp-go/v2"
       "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
       "github.com/mark3labs/mcp-go/server"
   )

   func main() {
       tracer.Start()
       defer tracer.Stop()

       srv := server.NewMCPServer("my-server", "1.0.0", mcpgotrace.WithMCPServerTracing(nil))
   }
   ```

   `server.WithHooks(...)`이 트레이싱 후크를 대체하므로 `mcp-go`와 함께 사용하지 않습니다. 대신 `TracingConfig.Hooks`에 후크를 전달합니다.

3. 다른 언어와 동일한 `DD_LLMOBS_*`, `DD_API_KEY`, `DD_SITE` 환경 변수를 설정하고 서버를 실행합니다.
{{% /tab %}}

{{< /tabs >}}

## 수집된 데이터 {#collected-data}

각 도구 호출은 도구 입력 및 출력과 함께 `tool` 스팬으로 기록됩니다. `initialize`와 같은 기타 MCP 요청은 `task` 스팬으로 기록됩니다. 다음 태그를 사용하여 도구 호출을 검색하고 그룹화하세요.

| 태그                                                         | 설명                                                                                         |
|-------------------------------------------------------------|-----------------------------------------------------------------------------------------------------|
| `mcp_tool`                                                  | 호출된 도구의 이름입니다.                                                                        |
| `mcp_method`                                                | MCP 메서드(예: `tools/call`).                                                           |
| `mcp_client_name`, `mcp_client_title`, `mcp_client_version` | 서버를 호출한 클라이언트(예: `claude-code`).                                      |
| `mcp_session_id`                                            | 전송 방식에 세션 ID가 있는 경우 해당 MCP [세션 ID][2]입니다.                                                |
| `mcp_session_source`                                        | [세션 ID](#intents-and-sessions)의 출처: `client_metadata`, `transport`, `echoed` 또는 `generated`입니다. |

도구 스팬에는 다음 항목도 포함됩니다:

- **의도**: Agent가 도구를 호출한 이유입니다. [의도 및 세션](#intents-and-sessions)을 참조하세요.
- **세션 ID**: 하나의 Agent 대화에 대한 도구 호출을 [Agent Observability 세션][3]으로 그룹화합니다.
- **오류 메시지**: 도구가 오류 결과를 반환할 때, 결과 텍스트가 스팬의 오류 메시지가 됩니다.
- **도구 정의** (Python 전용): Agent가 본 내용과 Agent가 도구를 호출한 방식을 비교할 수 있도록 도구의 설명 및 입력 스키마를 제공합니다.

## 의도 및 세션 {#intents-and-sessions}

MCP 요청은 Agent가 왜 도구를 호출했는지, 또는 어떤 호출이 동일한 대화에 속하는지 명시하지 않습니다. Agent Observability는 **기본적으로** 이 두 가지를 모두 추가하므로 전체 작업에 걸친 Agent의 동작을 이해할 수 있습니다.

- **인텐트**: Agent가 각 호출을 수행한 이유를 Agent 자신의 말로 나타냅니다. Agent가 잘못된 이유로 호출하는 도구를 찾고 해당 도구의 설명을 개선하세요.
- **세션 ID**: 하나의 Agent 대화에 대한 도구 호출을 그룹화하며, 자체 MCP 세션이 없는 stdio 서버 및 상태 비저장 서버의 경우에도 그룹화합니다.

{{< tabs >}}
{{% tab "Python" %}}
| 기능               | 트레이서 버전 |
|-----------------------|----------------|
| 인텐트 및 세션  | >= 4.18.0      |
{{% /tab %}}
{{% tab "Node.js" %}}
| 기능               | 트레이서 버전                  |
|-----------------------|---------------------------------|
| 인텐트 및 세션  | >= 5.139.0 (v5), >= 6.28.0 (v6) |
{{% /tab %}}
{{% tab "Go" %}}
| 기능               | 트레이서 버전 |
|-----------------------|----------------|
| 인텐트 및 세션  | 미정            |
{{% /tab %}}
{{< /tabs >}}

### How it works {#how-it-works}

**인텐트**: 각 `tools/list` 응답에서 트레이서는 모든 도구의 입력 스키마에 필수 `intent` 필드가 포함된 `telemetry` 인수를 추가합니다. Agent가 도구를 호출하면 트레이서는 `telemetry.intent`을 스팬 인텐트로 기록하고, 도구 코드가 실행되기 전에 `telemetry`를 제거합니다. 도구는 이 인수를 볼 수 없습니다.

**세션 ID**: 트레이서는 요청에 있는 소스 중 첫 번째 소스를 사용합니다.

| 소스               | `mcp_session_source` | 설명                                                                                                                                        |
|----------------------|----------------------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| 클라이언트 대화  | `client_metadata`    | 클라이언트는 요청에 자체 대화 ID를 보냅니다(예: ChatGPT, Codex, VS Code, Claude, Cursor). 트레이서는 도구 결과를 변경하지 않습니다. |
| MCP 전송 세션 | `transport`         | 요청에 `mcp-session-id` 헤더가 있습니다(상태 저장 HTTP 서버).                                                                                |
| 트레이서 대화 ID | `echoed`, `generated` | stdio 및 상태 비저장 서버의 경우, 트레이서는 `telemetry`에 선택적 `conversation_id` 필드도 추가합니다. 유효한 ID가 없는 호출은 `generated` ID를 받으며, 트레이서는 이를 도구 결과에 추가합니다. Agent가 이후 호출에서 ID를 다시 보낼 때 소스는 `echoed`입니다. |

트레이서는 다음 규칙을 적용합니다.

- 이미 세션 ID가 있는 스팬은 이를 유지합니다.
- 자체 `telemetry` 인수를 선언하는 도구는 변경되지 않습니다.
- 트레이서는 생성된 ID 형태의 ID만 허용합니다. Agent가 임의로 만든 값은 무시합니다.
- `outputSchema`이 있는 도구의 경우, 트레이서는 출력 스키마에도 ID를 선언하고 `structuredContent`에 추가합니다. 일부 클라이언트는 구조화된 결과만 읽기 때문입니다.
- 대화 시작 시 병렬로 실행되는 호출은 별도의 세션을 가질 수 있습니다.

<div class="alert alert-info">Agent가 인텐트 텍스트를 작성하면 트레이서가 이를 스팬과 함께 Datadog으로 보냅니다. 강화 기능은 클라이언트가 보는 도구 스키마도 변경합니다. stdio 및 상태 비저장 서버의 경우, 세션 ID가 없는 도구 결과에 대화 ID를 추가합니다. 스크립트나 테스트처럼 ID를 다시 보내지 않는 클라이언트의 경우, 모든 결과에 대화 ID 텍스트가 추가됩니다.</div>

### 구성 {#configuration}

| 환경 변수        | 기본값 | 설명                                                 |
|-----------------------------|---------|-------------------------------------------------------------|
| `DD_MCP_ENRICHMENT_ENABLED` | `true`  | `false` 값으로 설정하면 인텐트와 세션이 꺼집니다.            |
| `DD_MCP_CAPTURE_INTENT`     | `true`  | `false` 값으로 설정하면 인텐트만 꺼지고 세션은 유지됩니다. |

강화 기능이 꺼져 있을 때도 트레이서는 도구 호출에서 주입된 형태의 `telemetry` 인수를 제거합니다. 클라이언트는 강화 기능이 켜져 있을 때의 도구 목록을 유지할 수 있으며, 엄격한 스키마를 가진 도구는 실패하지 않습니다.

Go에서는 환경 변수가 코드 옵션보다 우선합니다. 요청별 조건자(`go-sdk`의 경우 `WithIntentCapturePredicate`, `mcp-go`의 경우 `IntentCaptureEnabledFunc`)는 각 요청에 대해 강화 기능을 켜거나 끕니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/llm_observability/investigate/evaluations
[2]: https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#session-management
[3]: /ko/llm_observability/instrument/sdk/#tracking-user-sessions
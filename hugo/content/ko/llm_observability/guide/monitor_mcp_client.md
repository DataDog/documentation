---
aliases:
- /ko/llm_observability/monitoring/mcp_client/
description: Agent Observability를 사용하여 MCP 클라이언트를 계측하고 모니터링하는 방법을 알아보세요.
further_reading:
- link: https://www.datadoghq.com/blog/mcp-client-monitoring
  tag: 블로그
  text: Datadog LLM Observability를 통한 MCP 클라이언트의 엔드투엔드 가시성 확보
title: MCP 클라이언트
---
두 가지 방법으로 Agent Observability를 사용하여 MCP 클라이언트를 모니터링할 수 있습니다.

- [자동 계측](#automatically-instrument-your-mcp-client): 공식 [MCP Python SDK][1] 또는 [MCP JavaScript SDK][3]를 사용하는 경우
- [수동 계측](#manually-instrument-your-mcp-client): 공식 MCP SDK를 사용하지 않거나 MCP 클라이언트가 Java로 작성된 경우

## MCP 클라이언트 자동 계측 {#automatically-instrument-your-mcp-client}

{{< tabs >}}

{{% tab "Python" %}}
공식 MCP Python SDK를 사용하여 MCP 클라이언트 세션으로 MCP 서버에 연결하는 경우, 다음 단계에 따라 MCP 클라이언트 애플리케이션을 자동으로 계측하세요.

1. 설치 `ddtrace`:

   ```shell
   pip install ddtrace
   ```

2. 필수 환경 변수를 설정합니다. `<YOUR_DD_SITE>`를 사용 중인 Datadog 사이트, {{< region-param key="dd_site" code="true" >}}의 VPC CIDR 블록에 대해 아웃바운드 포트 443이 허용되지 않았을 수 있습니다.

   ```shell
   export DD_LLMOBS_ENABLED=true
   export DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME>
   export DD_LLMOBS_AGENTLESS_ENABLED=true
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_SITE=<YOUR_DD_SITE>
   ```

3. `ddtrace-run` 명령어로 애플리케이션을 실행하세요.

   ```shell
   ddtrace-run <YOUR_APP_STARTUP_COMMAND>
   ```

추가 구성 옵션은 [Agent Observability SDK 설정 가이드][1]를 참조하세요.

[1]: /ko/llm_observability/instrument/sdk?tab=python#setup
{{% /tab %}}

{{% tab "Node.js" %}}
공식 MCP JavaScript SDK를 사용하여 MCP 클라이언트 세션으로 MCP 서버에 연결하는 경우, 다음 단계에 따라 MCP 클라이언트 애플리케이션을 자동으로 계측하세요.

1. 설치 `dd-trace`:

   ```shell
   npm install dd-trace
   ```

2. 필수 환경 변수를 설정합니다. `<YOUR_DD_SITE>`를 사용 중인 Datadog 사이트, {{< region-param key="dd_site" code="true" >}}의 VPC CIDR 블록에 대해 아웃바운드 포트 443이 허용되지 않았을 수 있습니다.

   ```shell
   export DD_LLMOBS_ENABLED=true
   export DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME>
   export DD_LLMOBS_AGENTLESS_ENABLED=true
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_SITE=<YOUR_DD_SITE>
   ```

3. 애플리케이션 실행:

   ```shell
   NODE_OPTIONS="--import dd-trace/initialize.mjs" node <YOUR_APP_ENTRYPOINT>
   ```

추가 구성 옵션은 [Agent Observability SDK 설정 가이드][1]를 참조하세요.

[1]: /ko/llm_observability/instrument/sdk?tab=nodejs#setup
{{% /tab %}}

{{< /tabs >}}

## MCP 클라이언트 수동 계측 {#manually-instrument-your-mcp-client}

Python, Node.js 및 Java용 [Agent Observability SDK][2]를 사용하여 MCP 클라이언트를 수동으로 계측할 수도 있습니다. 다음 단계에 따라 필요한 태그와 스팬을 추가하세요.

1. Agent Observability SDK 가져오기:

   {{< tabs >}}

{{% tab "Python" %}}
{{< code-block lang="python">}}
from ddtrace.llmobs import LLMObs
{{< /code-block >}}
{{% /tab %}}

{{% tab "Node.js" %}}
{{< code-block lang="javascript">}}
const { llmobs } = require('dd-trace');
{{< /code-block >}}
{{% /tab %}}

{{% tab "Java" %}}
{{< code-block lang="java">}}
import datadog.trace.api.llmobs.LLMObs;
{{< /code-block >}}
{{% /tab %}}

{{< /tabs >}}

2. MCP 클라이언트 세션 주변에서 워크플로 스팬을 시작하세요.

   {{< tabs >}}

{{% tab "Python" %}}
{{< code-block lang="python">}}
with LLMObs.workflow(name="MCP Client Session") as client_session_span:
    # MCP client session logic
{{< /code-block >}}
{{% /tab %}}

{{% tab "Node.js" %}}
{{< code-block lang="javascript">}}
llmobs.trace({ kind: 'workflow', name: 'MCP Client Session' }, async (clientSessionSpan) => {
  // MCP client session logic
})
{{< /code-block >}}
{{% /tab %}}

{{% tab "Java" %}}
{{< code-block lang="java">}}
LLMObsSpan clientSessionSpan = LLMObs.startWorkflowSpan("MCP Client Session");
// MCP client session logic
clientSessionSpan.finish();
{{< /code-block >}}
{{% /tab %}}

{{< /tabs >}}

3. 클라이언트 세션 내에서 MCP 클라이언트 세션 초기화 호출 주변에 작업 스팬을 시작하세요. 초기화 호출에서 반환된 서버 정보로 상위 클라이언트 세션 스팬에 주석을 추가하세요.

   {{< tabs >}}

{{% tab "Python" %}}
{{< code-block lang="python">}}
with LLMObs.task(name="MCP Client Session Initialization"):
    server_info = initialize_mcp_client()
    LLMObs.annotate(
        client_session_span,
        tags={
            "mcp_server_name": server_info.name,
            "mcp_server_version": server_info.version,
            "mcp_server_title": server_info.title,
        }
    )
{{< /code-block >}}
{{% /tab %}}

{{% tab "Node.js" %}}
{{< code-block lang="javascript">}}
llmobs.trace({ kind: 'task', name: 'MCP Client Session Initialization' }, async () => {
  const serverInfo = await initializeMcpClient();
  llmobs.annotate(clientSessionSpan, {
    tags: {
      mcp_server_name: serverInfo.name,
      mcp_server_version: serverInfo.version,
      mcp_server_title: serverInfo.title,
    }
  });
});
{{< /code-block >}}
{{% /tab %}}

{{% tab "Java" %}}
{{< code-block lang="java">}}
LLMObsSpan initializationTaskSpan = LLMObs.startTaskSpan("MCP Client Session Initialization");
Object serverInfo = initializeMcpClient();
clientSessionSpan.setTags(Map.of(
  "mcp_server_name", serverInfo.name(),
  "mcp_server_version", serverInfo.version(),
  "mcp_server_title", serverInfo.title(),
));
initializationTaskSpan.finish();
{{< /code-block >}}
{{% /tab %}}

{{< /tabs >}}

4. 클라이언트 세션 내에서 사용 가능한 도구 목록을 가져오기 위해 MCP 서버로 보내는 호출 주변에 작업 스팬을 시작하세요.

   {{< tabs >}}

{{% tab "Python" %}}
{{< code-block lang="python">}}
with LLMObs.task(name="MCP Client Session List Tool"):
    tools = list_tools()
    LLMObs.annotate(
      output_data=tools,
    )
{{< /code-block >}}
{{% /tab %}}

{{% tab "Node.js" %}}
{{< code-block lang="javascript">}}
const tools = await llmobs.trace({ kind: 'task', name: 'MCP Client Session List Tool' }, async () => {
  const tools = await listTools();
  llmobs.annotate({
    outputData: tools,
  });

  return tools;
});
{{< /code-block >}}
{{% /tab %}}

{{% tab "Java" %}}
{{< code-block lang="java">}}
LLMObsSpan toolsListTaskSpan = LLMObs.startTaskSpan("MCP Client Session List Tool");
List<Object> tools = listTools();
toolsListTaskSpan.annotateIO(null, tools);
toolsListTaskSpan.finish();
{{< /code-block >}}
{{% /tab %}}

{{< /tabs >}}

5. 클라이언트 세션 내에서 MCP 서버에 대한 도구 호출을 감싸는 도구 스팬을 시작하세요. 다음 항목으로 도구 스팬에 주석을 다세요.
   - 초기화 호출에서 반환된 정보의 서버 이름
   - MCP 도구 유형(`client`; 서버 측 모니터링의 경우 `server` 사용)
    
   
   도구 호출이 MCP 서버로부터 오류를 반환하는 경우(일반적으로 오류가 발생하거나 예외가 던져지지 않는 경우라도) 도구 스팬을 오류로 표시하세요.

   {{< tabs >}}

{{% tab "Python" %}}
{{< code-block lang="python">}}
name, arguments = get_next_tool_call()
with LLMObs.tool(name=f"MCP Client Tool: {name}") as tool_span:
    result = call_tool(name, arguments)

    if result.isError:
        tool_span.error = 1
        tool_span.set_tag("error.message", result.content[0].text)

    LLMObs.annotate(
            input_data=arguments,
            output_data=result,
            tags={
              "mcp_server_name": server_info.name,
              "mcp_tool_kind": "client",
            }
        )
{{< /code-block >}}
{{% /tab %}}

{{% tab "Node.js" %}}
{{< code-block lang="javascript">}}
const { name, arguments } = await getNextToolCall();
llmobs.trace({ kind: 'tool', name: `MCP Client Tool: ${name}` }, async () => {
  const result = await callTool(name, arguments);

  if (result.isError) {
    toolSpan.setTag("error", true);
    toolSpan.setTag("error.message", result.content[0].text);
  }

  llmobs.annotate({
    inputData: arguments,
    outputData: result,
    tags: { mcp_server_name: serverInfo.name, mcp_tool_kind: "client" }
  });
})
{{< /code-block >}}
{{% /tab %}}

{{% tab "Java" %}}
{{< code-block lang="java">}}
Object tool = await getNextToolCall();
LLMObsSpan toolSpan = LLMObs.startToolSpan("MCP Client Tool: " + tool.name());
Object result = callTool(tool.name(), tool.arguments());

if (result.isError) {
  toolSpan.setError(true);
  toolSpan.setErrorMessage(result.content[0].text);
}

toolSpan.annotateIO(arguments, result);
toolSpan.setTag("mcp_tool_kind", "client");
toolSpan.setTag("mcp_server_name", serverInfo.name());
toolSpan.finish();
{{< /code-block >}}
{{% /tab %}}

{{< /tabs >}}

6. 이제 계측이 완료되었습니다. 코드는 다음과 유사해야 합니다.

   {{< tabs >}}

{{% tab "Python" %}}
{{< code-block lang="python">}}
with LLMObs.workflow(name="MCP Client Session") as client_session_span:
    with LLMObs.task(name="MCP Client Session Initialization"):
        server_info = initialize_mcp_client()
        LLMObs.annotate(
            client_session_span,
            tags={
                "mcp_server_name": server_info.name,
                "mcp_server_version": server_info.version,
                "mcp_server_title": server_info.title,
            }
        )

    with LLMObs.task(name="MCP Client Session List Tool"):
        tools = list_tools()
        LLMObs.annotate(
          output_data=tools,
        )

    # tool calls as part of a user feedback loop or user interaction
    name, arguments = get_next_tool_call()
    with LLMObs.tool(name=f"MCP Client Tool: {name}") as tool_span:
        result = call_tool(name, arguments)

        if result.isError:
            tool_span.error = 1
            tool_span.set_tag("error.message", result.content[0].text)

        LLMObs.annotate(
            input_data=arguments,
            output_data=result,
            tags={
              "mcp_server_name": server_info.name,
              "mcp_tool_kind": "client",
            }
        )
{{< /code-block >}}
{{% /tab %}}

{{% tab "Node.js" %}}
{{< code-block lang="javascript">}}
llmobs.trace({ kind: 'workflow', name: 'MCP Client Session' }, async (clientSessionSpan) => {
  llmobs.trace({ kind: 'task', name: 'MCP Client Session Initialization' }, async () => {
    const serverInfo = await initializeMcpClient();
    llmobs.annotate(clientSessionSpan, {
      tags: {
        mcp_server_name: serverInfo.name,
        mcp_server_version: serverInfo.version,
        mcp_server_title: serverInfo.title,
      }
    });
  });

  const tools = await llmobs.trace({ kind: 'task', name: 'MCP Client Session List Tool' }, async () => {
    const tools = await listTools();
    llmobs.annotate({
      outputData: tools,
    });

    return tools;
  });

  // tool calls as part of a user feedback loop or user interaction
  const { name, arguments } = await getNextToolCall();
  llmobs.trace({ kind: 'tool', name: `MCP Client Tool: ${name}` }, async () => {
    const result = await callTool(name, arguments);

    if (result.isError) {
      toolSpan.setTag("error", true);
      toolSpan.setTag("error.message", result.content[0].text);
    }

    llmobs.annotate({
      inputData: arguments,
      outputData: result,
      tags: { mcp_server_name: serverInfo.name, mcp_tool_kind: "client" }
    });
  });
})
{{< /code-block >}}
{{% /tab %}}

{{% tab "Java" %}}
{{< code-block lang="java">}}
LLMObsSpan clientSessionSpan = LLMObs.startWorkflowSpan("MCP Client Session");
LLMObsSpan initializationTaskSpan = LLMObs.startTaskSpan("MCP Client Session Initialization");
Object serverInfo = initializeMcpClient();
clientSessionSpan.setTags(Map.of(
  "mcp_server_name", serverInfo.name(),
  "mcp_server_version", serverInfo.version(),
  "mcp_server_title", serverInfo.title(),
));
initializationTaskSpan.finish();

LLMObsSpan toolsListTaskSpan = LLMObs.startTaskSpan("MCP Client Session List Tool");
List<Object> tools = listTools();
toolsListTaskSpan.annotateIO(null, tools);
toolsListTaskSpan.finish();

// tool calls as part of a user feedback loop or user interaction
Object tool = getNextToolCall();
LLMObsSpan toolSpan = LLMObs.startToolSpan("MCP Client Tool: " + tool.name());
Object result = callTool(tool.name(), tool.arguments());

if (result.isError) {
  toolSpan.setTag("error", true);
  toolSpan.setTag("error.message", result.content[0].text);
}

toolSpan.annotateIO(tool.arguments(), result);
toolSpan.setTag("mcp_tool_kind", "client");
toolSpan.setTag("mcp_server_name", serverInfo.name());
toolSpan.finish();
// ... more tool calls, tasks, or user interactions
clientSessionSpan.finish(); // finish at the end of the client session scope
{{< /code-block >}}
{{% /tab %}}

{{< /tabs >}}

7. 필수 환경 변수를 설정하세요.

   ```shell
   export DD_LLMOBS_ENABLED=true
   export DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME>
   export DD_LLMOBS_AGENTLESS_ENABLED=true
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_SITE={{< region-param key="dd_site" >}}
   ```

8. Run your application:

   {{< tabs >}}

{{% tab "Python" %}}
{{< code-block lang="shell">}}
ddtrace-run <YOUR_APP_STARTUP_COMMAND>
{{< /code-block >}}
{{% /tab %}}

{{% tab "Node.js" %}}
{{< code-block lang="shell">}}
NODE_OPTIONS="--import dd-trace/initialize.mjs" node <YOUR_APP_ENTRYPOINT>
{{< /code-block >}}
{{% /tab %}}

{{% tab "Java" %}}
{{< code-block lang="shell">}}
java -javaagent:dd-java-agent.jar -Ddd.llmobs.enabled=true -Ddd.llmobs.ml-app=<YOUR_ML_APP_NAME> -Ddd.llmobs.agentless-enabled=true -Ddd.api-key=<YOUR_API_KEY> -Ddd.site=<YOUR_DATADOG_SITE> <YOUR_APP_STARTUP_COMMAND>
{{< /code-block >}}
{{% /tab %}}

{{< /tabs >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/modelcontextprotocol/python-sdk
[2]: /ko/llm_observability/instrument/sdk
[3]: https://github.com/modelcontextprotocol/typescript-sdk
---
aliases:
- /ja/llm_observability/monitoring/mcp_client/
description: Agent Observability を使用して MCP クライアントをインストルメントおよび監視する方法を学びます。
further_reading:
- link: https://www.datadoghq.com/blog/mcp-client-monitoring
  tag: ブログ
  text: Datadog LLM Observability による MCP クライアントのエンドツーエンドの可視性
title: MCP クライアント
---
Agent Observability を使用して MCP クライアントを監視するには、次の 2 つの方法があります。

- [自動インストルメンテーション](#automatically-instrument-your-mcp-client): 公式の [MCP Python SDK][1] または [MCP JavaScript SDK][3] を使用している場合
- [手動インストルメンテーション](#manually-instrument-your-mcp-client): 公式の MCP SDK を使用していない場合、または MCP クライアントが Java で記述されている場合

## MCP クライアントを自動的にインストルメントする{#automatically-instrument-your-mcp-client}

{{< tabs >}}

{{% tab "Python" %}}
公式の MCP Python SDK を使用して MCP クライアントセッションで MCP サーバーに接続している場合は、次の手順に従って MCP クライアントアプリケーションを自動的にインストルメントします。

1. `ddtrace` をインストールします: 

   ```shell
   pip install ddtrace
   ```

2. 必要な環境変数を設定します。`<YOUR_DD_SITE>` を Datadog サイトに置き換えます: {{< region-param key="dd_site" code="true" >}}.

   ```shell
   export DD_LLMOBS_ENABLED=true
   export DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME>
   export DD_LLMOBS_AGENTLESS_ENABLED=true
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_SITE=<YOUR_DD_SITE>
   ```

3. `ddtrace-run` コマンドを使用してアプリケーションを実行します: 

   ```shell
   ddtrace-run <YOUR_APP_STARTUP_COMMAND>
   ```

その他の設定オプションについては、[Agent Observability SDK セットアップガイド][1] を参照してください。

[1]: /ja/llm_observability/instrument/sdk?tab=python#setup
{{% /tab %}}

{{% tab "Node.js" %}}
公式の MCP JavaScript SDK を使用して MCP クライアントセッションで MCP サーバーに接続している場合は、次の手順に従って MCP クライアントアプリケーションを自動的にインストルメントします。

1. `dd-trace` をインストールします: 

   ```shell
   npm install dd-trace
   ```

2. 必要な環境変数を設定します。`<YOUR_DD_SITE>` を Datadog サイトに置き換えます: {{< region-param key="dd_site" code="true" >}}.

   ```shell
   export DD_LLMOBS_ENABLED=true
   export DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME>
   export DD_LLMOBS_AGENTLESS_ENABLED=true
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_SITE=<YOUR_DD_SITE>
   ```

3. アプリケーションを実行します:

   ```shell
   NODE_OPTIONS="--import dd-trace/initialize.mjs" node <YOUR_APP_ENTRYPOINT>
   ```

その他の設定オプションについては、[Agent Observability SDK セットアップガイド][1] を参照してください。

[1]: /ja/llm_observability/instrument/sdk?tab=nodejs#setup
{{% /tab %}}

{{< /tabs >}}

## MCP クライアントを手動でインストルメントする{#manually-instrument-your-mcp-client}

また、Python、Node.js、Java 向けの [Agent Observability SDK][2] を使用して、MCP クライアントを手動でインストルメントすることもできます。必要なタグとスパンを追加するには、以下の手順に従います: 

1. Agent Observability SDK をインポートします: 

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

2. MCP クライアントセッションを囲むワークフロースパンを開始します: 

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

3. クライアントセッション内で、MCP クライアントセッションの初期化呼び出しを囲むタスクスパンを開始します。初期化呼び出しから返されたサーバー情報を使用して、親クライアントセッションスパンに注釈を付けます。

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

4. クライアントセッション内で、利用可能なツールの一覧を取得するための MCP サーバーへの呼び出しを囲むタスクスパンを開始します: 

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

5. クライアントセッション内で、MCP サーバーへのツール呼び出しを囲むツールスパンを開始します。ツールスパンに以下を注釈として追加します: 
   - 初期化呼び出しから返された情報に含まれるサーバー名
   - MCP ツールタイプ (`client`; サーバー側の監視には `server` を使用します)
    
   
   MCP サーバーからツール呼び出しに対してエラーが返された場合は (通常なら例外が発生しない場合でも)、ツールスパンにエラーのマークを付けます。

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

6. これで、インストルメンテーションは完了です。コードは以下のようになるはずです。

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

7. 必要な環境変数を設定します: 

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

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/modelcontextprotocol/python-sdk
[2]: /ja/llm_observability/instrument/sdk
[3]: https://github.com/modelcontextprotocol/typescript-sdk
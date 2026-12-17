---
title: MCP Server Observability
description: Learn how to monitor your MCP servers with Agent Observability.

further_reading:
  - link: /llm_observability/guide/monitor_mcp_client
    tag: Documentation
    text: Monitor MCP clients
  - link: https://www.datadoghq.com/blog/monitor-mcp-servers/
    tag: Blog
    text: Identify common security risks in MCP servers
---

## Overview

When you build an MCP server, the agents that call it are outside your control. Agent Observability shows you how agents actually use your server:

- **Who uses your server**: See which MCP clients, such as Claude Code or Cursor, call your tools and how often.
- **Which tools fail**: Find the tools that return errors, group the errors by message, and see which clients they affect.
- **What agents try to do**: Read why the agent called each tool, and see the tasks that agents try to complete across a session.
- **How to improve your tools**: Use agents' reasons and tool errors to fix tool descriptions and schemas that agents misunderstand.

Agent Observability traces MCP servers built with the official MCP SDKs. Every tool call becomes a span that you can search, chart, and evaluate. If the MCP client is also instrumented, the tool call appears in the client's trace.

## Explore your MCP server in Datadog

<div class="alert alert-info"><strong>Preview:</strong> The MCP page is available in Preview. To request access, contact <a href="https://www.datadoghq.com/support/">Datadog Support</a> or your Customer Success Manager.</div>

On the **MCP** page in Agent Observability, select your MCP server application.

### See who uses your server

{{< img src="llm_observability/mcp_server/usage_tab.png" alt="The Usage tab of the MCP page, with summary cards, tool call trends, and the share of tool calls by client." style="width:100%;" >}}

The **Usage** tab shows tool call volume over time and the week-over-week change for each tool. The **Clients** section shows each client's share of tool calls, such as Claude Code, Cursor, or Codex, and how the calls from each client change over time. The tools table shows the top client of each tool.

### Find the tools that fail

{{< img src="llm_observability/mcp_server/quality_tab.png" alt="The Quality tab of the MCP page, with error summary cards, errors over time, and Error Groups." style="width:100%;" >}}

The **Quality** tab shows which tools return errors, and which tools add the most latency. **Error Groups** group tool errors by message. Select a group to see the affected tools, the affected sessions, and the client that gets the error most often.

**Tool Analysis** compares your tools by error rate, latency, or the fail rate of [evaluations][1] that run on your tool calls.

### Understand what agents try to do

{{< img src="llm_observability/mcp_server/task_patterns.png" alt="The Task Patterns table, with tasks such as Track Shipments And Escalate Delays and their share of sessions." style="width:100%;" >}}

**Task Patterns** groups agent sessions by the task that the agent tried to complete, such as "Track Shipments And Escalate Delays" or "Retrieve Customer And Order Details". Use Task Patterns to see which tasks your server supports well, and which tasks need many tool calls or end in errors.

Task Patterns use the [intent and session ID](#intents-and-sessions) of each tool call.

{{< img src="llm_observability/mcp_server/tool_intents.png" alt="The Intent tab of a tool, with the reasons that agents gave for each call." style="width:100%;" >}}

For each tool, the **Intent** tab lists the reasons that agents gave for their calls. Compare these reasons with your tool description to find calls that the tool was not designed for.

### Inspect each tool

{{< img src="llm_observability/mcp_server/tool_side_panel.png" alt="The tool side panel, with call volume, error rate, latency, unique sessions, and clients for one tool." style="width:100%;" >}}

Select a tool to see its calls, error rate, latency, output size, unique sessions, and clients. The **Spans** tab lists each call with its input and output.

## Supported SDKs

{{< tabs >}}
{{% tab "Python" %}}
| Framework           | Supported Versions | Tracer Version |
|---------------------|--------------------|----------------|
| [MCP Python SDK][1] | >= 1.10.0, < 2.0.0 | >= 3.11.0      |
| [MCP Python SDK][1] | >= 2.0.0           | >= 4.17.0      |

[1]: https://github.com/modelcontextprotocol/python-sdk
{{% /tab %}}
{{% tab "Node.js" %}}
| Framework                                                | Supported Versions | Tracer Version                  |
|----------------------------------------------------------|--------------------|---------------------------------|
| [MCP TypeScript SDK][1] (`@modelcontextprotocol/sdk`)    | >= 1.27.1          | >= 5.137.0 (v5), >= 6.26.0 (v6) |
| [MCP TypeScript SDK][1] (`@modelcontextprotocol/server`) | >= 2.0.0           | >= 5.137.0 (v5), >= 6.26.0 (v6) |

[1]: https://github.com/modelcontextprotocol/typescript-sdk
{{% /tab %}}
{{% tab "Go" %}}
| Framework       | Supported Versions | Tracer Version |
|-----------------|--------------------|----------------|
| [MCP Go SDK][1] | >= 1.4.1           | >= 2.5.0       |
| [mcp-go][2]     | >= 0.42.0          | >= 2.5.0       |

[1]: https://github.com/modelcontextprotocol/go-sdk
[2]: https://github.com/mark3labs/mcp-go
{{% /tab %}}
{{< /tabs >}}

## Set up

{{< tabs >}}

{{% tab "Python" %}}
1. Install `ddtrace`:

   ```shell
   pip install ddtrace
   ```

2. Set the required environment variables. Replace `<YOUR_DD_SITE>` with your Datadog site: {{< region-param key="dd_site" code="true" >}}.

   ```shell
   export DD_LLMOBS_ENABLED=true
   export DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME>
   export DD_LLMOBS_AGENTLESS_ENABLED=true
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_SITE=<YOUR_DD_SITE>
   ```

3. Run your server with the `ddtrace-run` command:

   ```shell
   ddtrace-run <YOUR_SERVER_STARTUP_COMMAND>
   ```

For additional configuration options, see the [Agent Observability SDK setup guide][1].

[1]: /llm_observability/instrument/sdk?tab=python#setup
{{% /tab %}}

{{% tab "Node.js" %}}
1. Install `dd-trace`:

   ```shell
   npm install dd-trace
   ```

2. Set the required environment variables. Replace `<YOUR_DD_SITE>` with your Datadog site: {{< region-param key="dd_site" code="true" >}}.

   ```shell
   export DD_LLMOBS_ENABLED=true
   export DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME>
   export DD_LLMOBS_AGENTLESS_ENABLED=true
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_SITE=<YOUR_DD_SITE>
   ```

3. Run your server:

   ```shell
   NODE_OPTIONS="--import dd-trace/initialize.mjs" node <YOUR_SERVER_ENTRYPOINT>
   ```

For additional configuration options, see the [Agent Observability SDK setup guide][1].

[1]: /llm_observability/instrument/sdk?tab=nodejs#setup
{{% /tab %}}

{{% tab "Go" %}}
1. Add the tracer and the integration for your SDK:

   ```shell
   go get github.com/DataDog/dd-trace-go/v2
   go get github.com/DataDog/dd-trace-go/contrib/modelcontextprotocol/go-sdk/v2
   # or, for mark3labs/mcp-go:
   go get github.com/DataDog/dd-trace-go/contrib/mark3labs/mcp-go/v2
   ```

2. Start the tracer and add tracing to your server.

   For `modelcontextprotocol/go-sdk`:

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

   For `mark3labs/mcp-go`:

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

   Do not use `server.WithHooks(...)` with `mcp-go`, because it replaces the tracing hooks. Pass your hooks in `TracingConfig.Hooks` instead.

3. Set the same `DD_LLMOBS_*`, `DD_API_KEY`, and `DD_SITE` environment variables as for the other languages, and run your server.
{{% /tab %}}

{{< /tabs >}}

## Collected data

Each tool call is recorded as a `tool` span with the tool input and output. Other MCP requests, such as `initialize`, are recorded as `task` spans. Use the following tags to search and group your tool calls:

| Tag                                                         | Description                                                                                         |
|-------------------------------------------------------------|-----------------------------------------------------------------------------------------------------|
| `mcp_tool`                                                  | The name of the called tool.                                                                        |
| `mcp_method`                                                | The MCP method, for example `tools/call`.                                                           |
| `mcp_client_name`, `mcp_client_title`, `mcp_client_version` | The client that called your server, for example `claude-code`.                                      |
| `mcp_session_id`                                            | The MCP [session ID][2], when the transport has one.                                                |
| `mcp_session_source`                                        | Where the [session ID](#intents-and-sessions) came from: `client_metadata`, `transport`, `echoed`, or `generated`. |

Tool spans also include:

- **Intent**: Why the agent called the tool. See [Intents and sessions](#intents-and-sessions).
- **Session ID**: Groups the tool calls of one agent conversation into an [Agent Observability session][3].
- **Error message**: When a tool returns an error result, the result text becomes the span's error message.
- **Tool definition** (Python only): The tool's description and input schema, so you can compare what the agent saw with how it called the tool.

## Intents and sessions

MCP requests do not say why the agent called a tool, or which calls belong to the same conversation. Agent Observability adds both, **by default**, so you can understand agent behavior across a whole task:

- **Intent**: The agent's reason for each call, in its own words. Find tools that agents call for the wrong reason, and improve their descriptions.
- **Session ID**: Groups the tool calls of one agent conversation, also for stdio servers and stateless servers, which have no MCP session of their own.

{{< tabs >}}
{{% tab "Python" %}}
| Feature               | Tracer Version |
|-----------------------|----------------|
| Intents and sessions  | >= 4.18.0      |
{{% /tab %}}
{{% tab "Node.js" %}}
| Feature               | Tracer Version                  |
|-----------------------|---------------------------------|
| Intents and sessions  | >= 5.139.0 (v5), >= 6.28.0 (v6) |
{{% /tab %}}
{{% tab "Go" %}}
| Feature               | Tracer Version |
|-----------------------|----------------|
| Intents and sessions  | TBD            |
{{% /tab %}}
{{< /tabs >}}

### How it works

**Intent**: In each `tools/list` response, the tracer adds a `telemetry` argument with a required `intent` field to every tool's input schema. When the agent calls a tool, the tracer records `telemetry.intent` as the span intent, and removes `telemetry` before your tool code runs. Your tools never see this argument.

**Session ID**: The tracer uses the first source that the request has:

| Source               | `mcp_session_source` | Description                                                                                                                                        |
|----------------------|----------------------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| Client conversation  | `client_metadata`    | The client sends its own conversation ID in the request, for example ChatGPT, Codex, VS Code, Claude, and Cursor. The tracer does not change the tool result. |
| MCP transport session | `transport`         | The request has an `mcp-session-id` header (stateful HTTP servers).                                                                                |
| Tracer conversation ID | `echoed`, `generated` | For stdio and stateless servers, the tracer also adds an optional `conversation_id` field to `telemetry`. A call without a valid ID gets a `generated` ID, which the tracer adds to the tool result. When the agent sends the ID back in later calls, the source is `echoed`. |

The tracer applies these rules:

- Spans that already have a session ID keep it.
- Tools that declare their own `telemetry` argument are not changed.
- The tracer accepts only IDs with the shape of a generated ID. It ignores values that the agent invents.
- For tools with an `outputSchema`, the tracer also declares the ID in the output schema and adds it to `structuredContent`, because some clients read only structured results.
- Calls that run in parallel at the start of a conversation can get separate sessions.

<div class="alert alert-info">The agent writes the intent text, and the tracer sends it to Datadog with the span. Enrichment also changes the tool schemas that clients see. For stdio and stateless servers, it adds the conversation ID to tool results that have no session ID. Clients that never send the ID back, such as scripts and tests, get the conversation-ID text appended to every result.</div>

### Configuration

| Environment variable        | Default | Description                                                 |
|-----------------------------|---------|-------------------------------------------------------------|
| `DD_MCP_ENRICHMENT_ENABLED` | `true`  | Set to `false` to turn off intents and sessions.            |
| `DD_MCP_CAPTURE_INTENT`     | `true`  | Set to `false` to turn off intents only, and keep sessions. |

When enrichment is off, the tracer still removes a `telemetry` argument of the injected shape from tool calls. Clients can keep a tool list from when enrichment was on, and tools with strict schemas do not fail.

In Go, the environment variables take precedence over code options. The per-request predicates (`WithIntentCapturePredicate` for `go-sdk`, `IntentCaptureEnabledFunc` for `mcp-go`) turn enrichment on or off for each request.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /llm_observability/investigate/evaluations
[2]: https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#session-management
[3]: /llm_observability/instrument/sdk/#tracking-user-sessions

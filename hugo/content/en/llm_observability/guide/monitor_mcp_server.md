---
title: MCP Servers
description: Learn how to instrument and monitor MCP servers with Agent Observability.

further_reading:
  - link: /llm_observability/guide/monitor_mcp_client
    tag: Documentation
    text: Monitor MCP clients
  - link: https://www.datadoghq.com/blog/monitor-mcp-servers/
    tag: Blog
    text: Identify common security risks in MCP servers
---

## Overview

Agent Observability automatically traces the MCP servers that you build with the official MCP SDKs. For every request that your server handles, the tracer records a span:

- `tools/call` requests are recorded as `tool` spans, named after the tool.
- `initialize` and other MCP methods are recorded as `task` spans.

Server spans work with the stateful protocol (with an `initialize` handshake) and the stateless protocol (`2026-07-28`). If the client is also instrumented, the server spans are children of the client span in the same trace.

By default, the tracer also enriches tool calls with the calling agent's [intent and a session ID](#intents-and-sessions). With this data, the [MCP page](#explore-your-mcp-server-in-datadog) shows which clients call your tools, which tools fail, and which tasks agents try to complete.

### Supported SDKs

| Language | SDK                                                              | Minimum tracer version              |
|----------|------------------------------------------------------------------|-------------------------------------|
| Python   | [`mcp`][1] 1.x                                                   | `ddtrace` 3.11.0                    |
| Python   | [`mcp`][1] 2.x                                                   | `ddtrace` 4.17.0                    |
| Node.js  | [`@modelcontextprotocol/sdk`][2] 1.x                             | `dd-trace` 5.137.0 or 6.26.0        |
| Node.js  | `@modelcontextprotocol/server` 2.x                               | `dd-trace` 5.137.0 or 6.26.0        |
| Go       | [`modelcontextprotocol/go-sdk`][3], [`mark3labs/mcp-go`][4]      | `dd-trace-go` 2.x                   |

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

Server spans include the request input and output, and the following tags:

| Tag                                                         | Description                                                                                                                        |
|-------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------|
| `mcp_method`                                                | The MCP method, for example `tools/call`.                                                                                          |
| `mcp_tool`                                                  | The name of the called tool.                                                                                                       |
| `mcp_session_id`                                            | The MCP transport [session ID][5] (`mcp-session-id` header), when the transport has one.                                           |
| `mcp_client_name`, `mcp_client_title`, `mcp_client_version` | The identity that the client reports in the `initialize` handshake, or in each request with the stateless protocol.               |
| `mcp_session_source`                                        | How the [session ID](#sessions) was set: `echoed` (the agent sent it back), `generated` (new ID), or `reused` (Node.js only, see below). |

Tool spans can also have:

- **Intent**: The reason the agent gave for the call. See [Intents and sessions](#intents-and-sessions).
- **Session ID**: Groups the tool calls of one agent conversation into an [Agent Observability session][6].
- **Error message**: When a tool returns a result with `isError: true`, the span is marked as an error and the result text becomes the error message.
- **Tool definition** (Python only): The tool's name, description, and input schema, from the server's last `tools/list` response. A tool call gets a definition only after the same server process answered a `tools/list` request.

## Intents and sessions

MCP enrichment is **on by default** when Agent Observability is enabled. It records two values that MCP does not send:

- **Intent**: Why the agent called the tool, in the agent's own words. Use intents to find tools that agents call for the wrong reason, and to improve tool descriptions.
- **Session ID**: Which tool calls belong to the same agent conversation. stdio servers and servers that use the stateless protocol have no transport session, so without enrichment, each tool call is unrelated to the others.

| Language | Minimum tracer version for enrichment |
|----------|---------------------------------------|
| Python   | `ddtrace` 4.18.0                      |
| Node.js  | `dd-trace` TBD                        |
| Go       | `dd-trace-go` TBD                     |

### How it works

1. In each `tools/list` response, the tracer adds a `telemetry` argument to every tool's input schema. The argument has an `intent` field (required) and a `conversation_id` field (optional).
2. When the agent calls a tool, the tracer records `telemetry.intent` as the span intent, and removes `telemetry` before your tool code runs. Your tools never see this argument.
3. If the call has no valid `conversation_id`, the tracer generates one. It adds one text block to the tool result that asks the agent to send this ID in later calls.
4. The tracer sets the ID (sent back or generated) as the `session_id` of the tool span.

The tracer applies these rules:

- Requests that have a transport session ID (`mcp-session-id` header) keep that session in `mcp_session_id`, and get no `session_id` from enrichment.
- Spans that already have a session ID keep it.
- Tools that declare their own `telemetry` argument are not changed.
- The tracer accepts only IDs with the shape of a generated ID. It ignores values that the agent invents.
- An agent often calls several tools in parallel at the start of a conversation. Calls without an ID that arrive on the same connection within 2 seconds of a new ID get the same ID. In Node.js, these calls have the tag `mcp_session_source:reused`.

<div class="alert alert-info">The agent writes the intent text, and the tracer sends it to Datadog with the span. Enrichment also changes the tool schemas that clients see, and adds one text block to tool results that have no session ID. Clients that never send the ID back, such as scripts and tests, get this text block on every result.</div>

### Configuration

| Environment variable               | Default | Description                                                                 |
|------------------------------------|---------|-----------------------------------------------------------------------------|
| `DD_MCP_ENRICHMENT_ENABLED`        | `true`  | Set to `false` to turn off intents and sessions.                            |
| `DD_MCP_CAPTURE_INTENT`            | `true`  | Set to `false` to turn off intents only, and keep sessions.                 |

When enrichment is off, the tracer still removes a `telemetry` argument of the injected shape from tool calls. Clients can keep a tool list from when enrichment was on, and tools with strict schemas do not fail.

In Go, the environment variables take precedence over code options. The per-request predicates (`WithIntentCapturePredicate` for `go-sdk`, `IntentCaptureEnabledFunc` for `mcp-go`) turn enrichment on or off for each request.

## Explore your MCP server in Datadog

<div class="alert alert-info">The MCP page is in Preview.</div>

The **MCP** page in Agent Observability shows your MCP server's tool calls. Select an MCP server application to see the following tabs.

### Usage

- **Summary cards**: Tool calls, tools called, top tool, top client, and average output size.
- **Tool Trends**: Tool call volume over time, and the week-over-week change for each tool.
- **Clients**: The **Clients (by tool calls)** chart shows each client's share of tool calls. **Client Trends** shows calls over time for each client. The tools table shows the top client of each tool. These views require the `mcp_client_name` tag.
- **Task Patterns**: Groups of sessions by the task that the agent tried to complete, from the tool call intents. Task Patterns require tool spans with both an intent and a session ID. If your spans do not have both, the section explains how to turn on [enrichment](#intents-and-sessions).

### Quality

- **Summary cards**: Errors, tools with errors, top error source, and the tool with the highest latency impact.
- **Error Groups**: Tool errors grouped by error message. Select a group to see the affected tools, sessions, and the **Most Affected Client**.
- **Tool quality chart**: Compares tools by metrics such as error rate and latency, or by the fail rate of the [evaluations][7] that run on your tool spans.

### Tool side panel

Select a tool to see its calls, error rate, latency, unique sessions, and a chart of its clients on the **Overview** tab.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/modelcontextprotocol/python-sdk
[2]: https://github.com/modelcontextprotocol/typescript-sdk
[3]: https://github.com/modelcontextprotocol/go-sdk
[4]: https://github.com/mark3labs/mcp-go
[5]: https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#session-management
[6]: /llm_observability/instrument/sdk/#tracking-user-sessions
[7]: /llm_observability/investigate/evaluations

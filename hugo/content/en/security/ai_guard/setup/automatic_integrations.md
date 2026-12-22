---
title: Automatic Integrations
description: Protect agents built on supported AI frameworks and client libraries with AI Guard, without adding evaluation calls to your code.
---

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard isn't available in the {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

With AI Guard automatic integrations, you can protect agents built on supported AI frameworks and client libraries without adding AI Guard evaluation calls to your code. If your agent calls a supported package, you enable AI Guard through environment variables and Datadog SDK configuration, instead of adding evaluation calls by hand.

When the application starts with the Datadog SDK loaded, the SDK detects supported packages and instruments them. The SDK sends each instrumented model call and tool call to AI Guard for evaluation.

## Supported frameworks and libraries

Automatic integrations work only with specific packages and versions. Check the agent's packages to confirm that an automatic integration applies.

| Language | Package | Package version | Datadog SDK version |
| --- | --- | --- | --- |
| Python | LangChain | 0.1.20 or later | `dd-trace-py` 4.13.0 or later |
| Python | OpenAI | 1.102.0 or later | `dd-trace-py` 4.13.0 or later |
| Python | Anthropic | 0.28.0 or later | `dd-trace-py` 4.13.0 or later |
| Node.js | AI SDK | v6 or later | `dd-trace-js` 5.122.0 or later, or 6.11.0 or later |
| Node.js | OpenAI | 4.87.0 or later | `dd-trace-js` 5.122.0 or later, or 6.11.0 or later |
| Node.js | Anthropic | 0.14.0 or later | `dd-trace-js` 5.122.0 or later, or 6.11.0 or later |
| Ruby | RubyLLM | 2.0.0 or later | `dd-trace-rb` 2.44.0 or later |

Automatic integrations don't support Java. For Java agents, use the [SDK][1]. For Amazon Strands and LiteLLM Proxy, use [manual integrations][2].

In Python, if LangChain calls a supported provider SDK such as OpenAI, AI Guard evaluates the call once, through the LangChain integration.

### Evaluated operations

Each automatic integration evaluates a specific set of operations, so check the operations your agent calls to confirm that AI Guard covers them. To evaluate other calls, add [SDK][1] calls in your code.

| Language | Package | Evaluated operations |
| --- | --- | --- |
| Python | LangChain | LLM `invoke()` and `ainvoke()`, chat model `invoke()` and `ainvoke()`, and the tool calls that LangChain agents decide to run. Tool call evaluation covers AgentExecutor agents and, with `dd-trace-py` 4.12.0 or later, `create_agent` agents in LangChain 1.0 and later. |
| Python | OpenAI | `client.chat.completions.create()`, `client.chat.completions.parse()`, `client.responses.create()`, and `client.responses.parse()`. |
| Python | Anthropic | `client.messages.create()` and `client.messages.stream()`. With the `anthropic` package 0.37.0 or later, also `client.beta.messages.create()` and `client.beta.messages.stream()`. |
| Node.js | AI SDK | Model calls from `generateText`, `streamText`, `generateObject`, and `streamObject`, including the tool calls and tool results they carry. |
| Node.js | OpenAI | `client.chat.completions.create()`, `client.chat.completions.parse()`, and `client.responses.create()`. |
| Node.js | Anthropic | `client.messages.create()`. With the `@anthropic-ai/sdk` package 0.33.0 or later, also `client.beta.messages.create()`. |
| Ruby | RubyLLM | `RubyLLM::Chat#ask` and `RubyLLM::Chat#complete`, including the tool calls the model requests. |

### Streamed responses

A streamed response arrives in pieces while the model generates it, instead of all at once. By default, AI Guard doesn't evaluate streamed model responses, so if your agent streams responses, the model's output reaches the user without an evaluation.

To enable evaluation of streamed responses, set `DD_AI_GUARD_ANALYZE_STREAM_RESPONSES_ENABLED=true`. The Datadog SDK then buffers each streamed response until AI Guard returns a result, and buffering delays the first token.

Streamed response evaluation is supported for these packages at the specified Datadog SDK versions:

| Language | Package | Datadog SDK version |
| --- | --- | --- |
| Python | OpenAI and Anthropic | `dd-trace-py` 4.12.0 or later |
| Node.js | AI SDK | `dd-trace-js` 5.127.0 or later, or 6.16.0 or later |
| Node.js | OpenAI | `dd-trace-js` 5.128.0 or later, or 6.17.0 or later |
| Node.js | Anthropic | `dd-trace-js` 5.130.0 or later, or 6.19.0 or later |

AI Guard doesn't evaluate streamed responses from LangChain or RubyLLM.

### MCP tool calls

An MCP tool call runs a tool on a Model Context Protocol (MCP) server. For the packages in the following tables, the Datadog SDK sends MCP server details with each MCP tool call it evaluates. AI Guard then knows which server runs the tool and the tool's original name on that server. The details identify the server by its configured name, its URL, or the command that starts it.

When AI Guard can block an MCP tool call depends on who runs the MCP client.

#### Client-managed MCP servers

Your application runs the MCP client, and the server can be remote or a local process. AI Guard evaluates each MCP tool call before the MCP client sends it, so a blocked call never reaches the server.

| Language | Package | Evaluated MCP tool calls | Package version | Datadog SDK version |
| --- | --- | --- | --- | --- |
| Python | OpenAI Agents SDK | Calls to the tools of MCP servers configured on an agent, and direct `server.call_tool()` calls | `openai-agents` 0.0.19 or later | `dd-trace-py` 4.18.0 or later |
| Python | Anthropic | Calls to tools converted with the `mcp_tool` and `async_mcp_tool` helpers | `anthropic` 0.84.0 or later | `dd-trace-py` 4.18.0 or later |
| Python | LangChain | Calls to tools loaded with `langchain-mcp-adapters`, including calls made outside an agent | `langchain-mcp-adapters` 0.2.0 or later | `dd-trace-py` 4.18.0 or later |

#### Provider-managed MCP servers

The model provider runs the MCP client and calls the server for your application. AI Guard evaluates the MCP tool calls in the provider's responses. A completed MCP tool call has already run when the response arrives, so blocking withholds the response but can't undo the call.

| Language | Package | Evaluated MCP tool calls | Package version | Datadog SDK version |
| --- | --- | --- | --- | --- |
| Python | OpenAI | Calls and approval requests of `mcp` tools in `client.responses.create()` | `openai` 1.102.0 or later | `dd-trace-py` 4.18.0 or later |
| Python | Anthropic | Calls to MCP connector servers, set in the `mcp_servers` parameter of `client.beta.messages.create()` | `anthropic` 0.52.0 or later | `dd-trace-py` 4.18.0 or later |
| Node.js | OpenAI | Calls of `mcp` tools in `client.responses.create()` | `openai` 4.87.0 or later | `dd-trace-js` 5.139.0 or later, or 6.28.0 or later |

In Python, AI Guard evaluates OpenAI MCP approval requests before your application can approve them. If AI Guard blocks an approval request, the application doesn't receive it. The Datadog SDK also checks later approval submissions when it can associate them with the original approval request. It stops blocked submissions before they reach OpenAI. To evaluate approval requests in streamed responses, the Datadog SDK buffers the response until AI Guard returns a result. It buffers every streamed response whose request has `mcp` tools that can request approval, even when `DD_AI_GUARD_ANALYZE_STREAM_RESPONSES_ENABLED` is `false`.

Other automatic integrations don't send MCP server details. To send MCP server details for other MCP clients, add them to your [SDK calls][9].

#### MCP server details

The Datadog SDK never sends credentials, headers, or environment variables, nor the user information, query string, or fragment of a server URL. For a local server, it sends only the program name of the command and the package, module, or script filename that the command runs. Server URLs keep their path, so if a server URL has a credential in its path, AI Guard receives that credential.

MCP support is on by default. To turn it off, set `DD_AI_GUARD_MCP_ENABLED=false`. The Datadog SDK then sends no MCP server details and doesn't run the MCP checks in the preceding tables. AI Guard still evaluates model calls, and the tool calls they request, as ordinary tool calls.

## Enable automatic integrations

Enable automatic integrations so the Datadog SDK sends every supported model call and tool call from the agent to AI Guard for evaluation.

**Before you begin**: [Check prerequisites][3], [create API and application keys][4], and install a [supported Datadog SDK version](#supported-frameworks-and-libraries) in the application.

1. Set these environment variables in the application's environment:

   | Variable | Value |
   | --- | --- |
   | `DD_AI_GUARD_ENABLED` | `true`. Without this value, AI Guard evaluates nothing. |
   | `DD_API_KEY` | Your Datadog API key. |
   | `DD_APP_KEY` | An application key with the `ai_guard_evaluate` scope. |
   | `DD_SERVICE` | The service name the agent reports to APM. |
   | `DD_ENV` | The environment name. |

   <div class="alert alert-tip">In Python, to turn off AI Guard for one integration without turning it off for the others, set the appropriate variables to <code>false</code>: <code>DD_AI_GUARD_OPENAI_ENABLED</code>, <code>DD_AI_GUARD_ANTHROPIC_ENABLED</code>, or <code>DD_AI_GUARD_LANGCHAIN_ENABLED</code>.</div>

1. Start the application with the Datadog SDK loaded:

   - **Python**: Run the application with `ddtrace-run`, or add `import ddtrace.auto` as the first import in the application.
   - **Node.js**: Start the application with `node --require dd-trace/init`, or call `require('dd-trace').init()` before any other module loads.
   - **Ruby**: Enable the RubyLLM integration in your Datadog configuration. RubyLLM isn't instrumented automatically, so `require 'datadog/auto_instrument'` alone doesn't enable the RubyLLM integration. Add this block to your Datadog configuration:

     ```ruby
     Datadog.configure do |config|
       config.ai_guard.instrument :ruby_llm
     end
     ```

   For other loading options, see [tracing setup for your language][5].

**What's next?** Optionally [limit access to AI Guard spans][7], then [verify the setup][8].

[1]: /security/ai_guard/setup/sdk/
[2]: /security/ai_guard/setup/manual_integrations/
[3]: /security/ai_guard/setup/#prerequisites
[4]: /security/ai_guard/setup/#create-keys
[5]: /tracing/trace_collection/
[7]: /security/ai_guard/setup/#limit-access
[8]: /security/ai_guard/setup/#verify
[9]: /security/ai_guard/setup/sdk/?prog_lang=python#evaluate-mcp-tool-calls

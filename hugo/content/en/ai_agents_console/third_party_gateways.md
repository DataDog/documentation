---
title: Third-Party AI Gateways
description: Send coding agent traffic from LiteLLM, OpenRouter, Kong AI Gateway, Cloudflare AI Gateway, or any gateway that exports OpenTelemetry GenAI traces to Datadog Agent Console to track cost and usage by user, model, and coding agent.
further_reading:
  - link: '/ai_agents_console/setup/'
    tag: 'Documentation'
    text: 'Set Up Agent Console'
  - link: '/ai_agents_console/'
    tag: 'Documentation'
    text: 'Agent Console'
  - link: '/ai_gateway/'
    tag: 'Documentation'
    text: 'Datadog AI Gateway'
---

{{< callout url="#" btn_hidden="true" header="Preview">}}
Third-party AI gateway support in Agent Console is in Preview. To request access, contact your Datadog account team.
{{< /callout >}}

## Overview

If your developers route coding agents through LiteLLM, OpenRouter, Kong AI Gateway, or Cloudflare AI Gateway, export the gateway's OpenTelemetry traces to Datadog. Agent Console reports the cost and token usage of each call by user, model, and coding agent, and groups calls into turns in the {{< ui >}}Tasks{{< /ui >}} view. Other gateways aren't supported.

## Prerequisites

- A [Datadog API key][2].

## Supported coding agents

Agent Console groups calls into sessions and turns for Claude Code, Codex, OpenCode, Pi, the Cursor CLI, and the GitHub Copilot CLI. All of them except Pi send a session by default. For Pi, set the model's `compat.sendSessionAffinityHeaders` setting to `true` in Pi's `models.json`.

For other clients, Agent Console reports the cost and usage of each call. To group their calls into sessions, send an `x-session-id` header.

## Setup

A gateway can send its traces to Datadog in one of three ways:

- **Directly to the Datadog OTLP traces endpoint**, as each gateway's steps below show.
- **Through an [OpenTelemetry Collector][3]**, with the `otlphttp` exporter and the same endpoint and headers:

  ```yaml
  exporters:
    otlphttp/datadog:
      traces_endpoint: {{< region-param key="otlp_trace_endpoint" >}}
      headers:
        dd-api-key: ${env:DD_API_KEY}
        dd-otlp-source: llmobs
  ```

- **Through the [Datadog Agent][5] or the Collector's Datadog Exporter.** These don't send the `dd-otlp-source: llmobs` header, so they truncate prompts and responses longer than 25 KB. Cost, usage, and sessions are still reported, but turns are classified less accurately.

{{< tabs >}}

{{% tab "LiteLLM" %}}

1. Enable the OpenTelemetry callback in your LiteLLM proxy configuration:

   ```yaml
   litellm_settings:
     callbacks: ["otel"]
   ```

2. Set the following environment variables on the LiteLLM proxy, and restart it:

   ```shell
   OTEL_EXPORTER=otlp_http
   OTEL_ENDPOINT={{< region-param key="otlp_trace_endpoint" >}}
   OTEL_HEADERS=dd-api-key=<DATADOG_API_KEY>,dd-otlp-source=llmobs
   OTEL_SERVICE_NAME=<SERVICE_NAME>
   ```

3. Give each developer a [virtual key][101] that belongs to a LiteLLM user with an email address. Virtual keys require LiteLLM's database and `master_key`. Create the user with `user_email` (`POST /user/new`), then generate the key for that `user_id` (`POST /key/generate`).

[101]: https://docs.litellm.ai/docs/proxy/virtual_keys

{{% /tab %}}

{{% tab "OpenRouter" %}}

1. In OpenRouter, go to [**Settings** > **Observability**][201] and turn on **Enable Broadcast**.
2. Click the edit icon next to **OpenTelemetry Collector**, enter the following, and save:

   | Field | Value |
   |-------|-------|
   | Endpoint | `{{< region-param key="otlp_trace_endpoint" code="true" >}}` |
   | Headers | `{"dd-api-key": "<DATADOG_API_KEY>", "dd-otlp-source": "llmobs"}` |

   If the destination is limited to specific API keys, add each developer's key to it.

3. Give each developer their own OpenRouter API key with their email address as its external user. When you [create the key with the API][202], set `"external": {"user": "<USER_EMAIL>"}`.
4. Claude Code sends its own user ID, which OpenRouter reports instead of the key's external user. To stop it, set the following in Claude Code's [managed settings][203] (or each developer's settings file):

   ```json
   {
     "env": {
       "CLAUDE_CODE_EXTRA_BODY": "{\"metadata\":{}}"
     }
   }
   ```

[201]: https://openrouter.ai/settings/observability
[202]: https://openrouter.ai/docs/api/api-reference/api-keys/create-a-new-api-key
[203]: https://code.claude.com/docs/en/settings#settings-files

{{% /tab %}}

{{% tab "Kong AI Gateway" %}}

Requires Kong Gateway 3.16 or later.

1. On each data plane, set the following environment variables:

   ```shell
   KONG_TRACING_INSTRUMENTATIONS=all
   KONG_TRACING_SAMPLING_RATE=1.0
   KONG_NGINX_HTTP_CLIENT_BODY_BUFFER_SIZE=16m
   ```

2. On each AI Proxy plugin that serves coding agents, set the following:

   ```yaml
   config:
     auth:
       header_name: x-api-key
       header_value: <ANTHROPIC_API_KEY>
       allow_override: false
     logging:
       log_statistics: true
     max_request_body_size: 16777216
   ```

   On OpenAI routes, set `header_name: Authorization` and `header_value: Bearer <OPENAI_API_KEY>`.

   Also set `log_payloads: true`, which sends prompts and responses to Datadog so Agent Console can classify turns and price cached input tokens.

   For Codex, set `strip_path: true` on the route that serves the OpenAI Responses API. Kong doesn't log prompts on this route, so Codex calls are grouped into sessions with their cost, but their turns aren't classified.

3. Add the [OpenTelemetry plugin][301] with the following configuration:

   ```yaml
   config:
     traces_endpoint: {{< region-param key="otlp_trace_endpoint" >}}
     headers:
       dd-api-key: <DATADOG_API_KEY>
       dd-otlp-source: llmobs
   ```

4. Enable the [Key Authentication plugin][302] on your AI routes with the following configuration:

   ```yaml
   config:
     key_names:
       - x-api-key
       - authorization
     hide_credentials: true
   ```

   Create a [consumer][303] for each developer with their email address as its `username` and two key credentials: `<KEY>` and `Bearer <KEY>`. Developers use `<KEY>` as their coding agent's API key.

5. Add a [Pre-Function plugin][304] to your AI routes. It sets the developer's email and the coding agent's session on each model call's span, so developers change nothing else. Use one of the following two options. Option 1 also passes each coding agent's sub-agent and turn signals, so Agent Console can keep sub-agents and background requests apart from the developer's turns. Option 2 passes only the session and the coding agent.

{{% collapse-content title="Option 1 (recommended): Copy the coding agent's headers" level="h4" expanded=true %}}

Put the following Lua code in `config.access`:

```lua
local names = {
  "user-agent",
  "x-claude-code-session-id", "x-claude-code-agent-id", "x-claude-code-request-class",
  "x-codex-turn-metadata", "x-openai-subagent",
  "x-agent-id", "x-request-id", "x-client-session-id",
  "x-session-id", "x-session-affinity", "session-id", "session_id",
}
local headers = {}
for _, name in ipairs(names) do
  local value = kong.request.get_header(name)
  if value then headers[name] = value end
end
kong.ctx.shared.agent_console_headers = headers
```

And the following in `config.log`:

```lua
local consumer = kong.client.get_consumer()
local headers = kong.ctx.shared.agent_console_headers or {}
kong.tracing.process_span(function(span)
  if span.attributes and span.attributes["gen_ai.operation.name"] then
    if consumer then span:set_attribute("user.email", consumer.username) end
    for name, value in pairs(headers) do
      span:set_attribute("http.request.header." .. name, value)
    end
  end
end)
```

The plugin copies only the listed headers. It never copies provider API keys or Kong keys.

{{% /collapse-content %}}

{{% collapse-content title="Option 2: Set OpenTelemetry attributes instead" level="h4" %}}

Set `gen_ai.conversation.id` to the session ID and `user_agent.original` to the client's `User-Agent` header. Put the following Lua code in `config.access`:

```lua
kong.ctx.shared.agent_console = {
  session = kong.request.get_header("x-claude-code-session-id")
    or kong.request.get_header("session_id")
    or kong.request.get_header("session-id")
    or kong.request.get_header("x-session-id")
    or kong.request.get_header("x-session-affinity")
    or kong.request.get_header("x-agent-id")
    or kong.request.get_header("x-client-session-id"),
  user_agent = kong.request.get_header("user-agent"),
}
```

And the following in `config.log`:

```lua
local consumer = kong.client.get_consumer()
local ctx = kong.ctx.shared.agent_console or {}
kong.tracing.process_span(function(span)
  if span.attributes and span.attributes["gen_ai.operation.name"] then
    if consumer then span:set_attribute("user.email", consumer.username) end
    if ctx.session then span:set_attribute("gen_ai.conversation.id", ctx.session) end
    if ctx.user_agent then span:set_attribute("user_agent.original", ctx.user_agent) end
  end
end)
```

{{% /collapse-content %}}

[301]: https://developer.konghq.com/plugins/opentelemetry/
[302]: https://developer.konghq.com/plugins/key-auth/
[303]: https://developer.konghq.com/gateway/entities/consumer/
[304]: https://developer.konghq.com/plugins/pre-function/

{{% /tab %}}

{{% tab "Cloudflare AI Gateway" %}}

1. In the Cloudflare dashboard, go to your AI Gateway, then the **Settings** tab, and add an OpenTelemetry exporter with the following:

   | Field | Value |
   |-------|-------|
   | URL | `{{< region-param key="otlp_trace_endpoint" code="true" >}}` |
   | Headers | `dd-api-key: <DATADOG_API_KEY>` and `dd-otlp-source: llmobs` |

2. Turn on [authenticated gateway][402] and create a gateway token. All developers can share one token.

3. On each developer's machine, point the coding agent at the gateway and have it send the gateway token and the developer's email in the [`cf-aig-metadata`][401] header. Developers either keep their own Anthropic or OpenAI API key, or, if you [store provider keys in the gateway][403], set no provider key: for Claude Code, set `ANTHROPIC_AUTH_TOKEN` to any value instead of `ANTHROPIC_API_KEY`; for Codex, leave out `env_key`.

   **Claude Code** (`~/.claude/settings.json`):

   ```json
   {
     "env": {
       "ANTHROPIC_BASE_URL": "https://gateway.ai.cloudflare.com/v1/<ACCOUNT_ID>/<GATEWAY_ID>/anthropic",
       "ANTHROPIC_CUSTOM_HEADERS": "cf-aig-authorization: Bearer <CF_AIG_TOKEN>\ncf-aig-metadata: {\"user\": \"<USER_EMAIL>\"}"
     }
   }
   ```

   **Codex** (`~/.codex/config.toml`), on your model provider:

   ```toml
   [model_providers.<PROVIDER>]
   base_url = "https://gateway.ai.cloudflare.com/v1/<ACCOUNT_ID>/<GATEWAY_ID>/openai"
   http_headers = { "cf-aig-authorization" = "Bearer <CF_AIG_TOKEN>", "cf-aig-metadata" = "{\"user\": \"<USER_EMAIL>\"}" }
   ```

   For clients other than the [supported coding agents](#supported-coding-agents), add a `session_id` key to `cf-aig-metadata` to group their calls into sessions.

If you send traces through the Datadog Agent or the Collector's Datadog Exporter, cached input tokens are priced as uncached.

[401]: https://developers.cloudflare.com/ai-gateway/configuration/custom-metadata/
[402]: https://developers.cloudflare.com/ai-gateway/configuration/authentication/
[403]: https://developers.cloudflare.com/ai-gateway/configuration/bring-your-own-keys/

{{% /tab %}}

{{% tab "Other OpenTelemetry gateways" %}}

Agent Console reads any other gateway that reports its model calls with the [OpenTelemetry GenAI semantic conventions][501]. It counts a call only when the call names a coding agent (Claude Code, Codex, OpenCode, Pi, the Cursor CLI, or the GitHub Copilot CLI) and a developer's email, so the gateway's other LLM traffic isn't counted.

1. Export the gateway's traces to the Datadog OTLP traces endpoint, either directly with the headers above or through an OpenTelemetry Collector.

2. Configure the gateway so that each model call's span, or a parent span in the same trace, has the following attributes:

   | Attribute | Required | Value |
   |-----------|----------|-------|
   | `gen_ai.operation.name` | Yes | The operation, such as `chat`. |
   | `gen_ai.usage.input_tokens` and `gen_ai.usage.output_tokens`, or `gen_ai.usage.cost` | Yes | The call's tokens, or its cost in USD. Without a cost, Agent Console prices the tokens at the model's list price. |
   | `http.request.header.x-user-email` or `user.email` | Yes | The developer's email. |
   | `http.request.header.user-agent` or `user_agent.original` | Yes, unless `gen_ai.input.messages` is set | The coding agent's `User-Agent` header. Agent Console identifies the coding agent by it or by the system prompt. |
   | `http.request.header.<NAME>` | Recommended | Each of the coding agent's session headers listed in [Sessions](#sessions), which group calls into sessions and turns. |
   | `gen_ai.input.messages` | Recommended | The request's messages, which Agent Console uses to classify turns. |
   | `gen_ai.request.model` and `gen_ai.response.model` | Recommended | The requested and served models. |

3. Have each developer's coding agent send their email in an `x-user-email` header:

   - **Claude Code**: `"ANTHROPIC_CUSTOM_HEADERS": "x-user-email: <USER_EMAIL>"` in the `env` of [managed settings][502] or `~/.claude/settings.json`.
   - **Codex**: `http_headers = { "x-user-email" = "<USER_EMAIL>" }` on your model provider in `~/.codex/config.toml`.
   - **OpenCode**: `"headers": { "x-user-email": "<USER_EMAIL>" }` in the provider's `options` in `opencode.json`.
   - **Pi**: `"headers": { "x-user-email": "<USER_EMAIL>" }` on the provider in `models.json`.

The following examples were tested with OpenCode, and with Claude Code, Codex, and Pi where noted. Each notes what its gateway doesn't report.

{{% collapse-content title="agentgateway" level="h4" %}}

Tested with Claude Code, Codex, OpenCode, and Pi. In the agentgateway configuration, add a tracing policy that copies the developer's email, the coding agent's headers, and the prompt onto each call's span:

```yaml
frontendPolicies:
  tracing:
    host: <COLLECTOR_HOST>:4317
    protocol: grpc
    randomSampling: true
    attributes:
      http.request.header.x-user-email: 'default(request.headers.join()["x-user-email"], "")'
      http.request.header.user-agent: 'default(request.headers.join()["user-agent"], "")'
      http.request.header.x-claude-code-session-id: 'default(request.headers.join()["x-claude-code-session-id"], "")'
      http.request.header.x-codex-turn-metadata: 'default(request.headers.join()["x-codex-turn-metadata"], "")'
      http.request.header.session_id: 'default(request.headers.join()["session_id"], "")'
      http.request.header.session-id: 'default(request.headers.join()["session-id"], "")'
      http.request.header.x-session-affinity: 'default(request.headers.join()["x-session-affinity"], "")'
      gen_ai.input.messages: 'toJson(llm.prompt)'
      gen_ai.output.messages: 'toJson(llm.completion)'
```

{{% /collapse-content %}}

{{% collapse-content title="Envoy AI Gateway" level="h4" %}}

Set the following environment variables on the gateway's external processor (with `aigw run`, on the `aigw` process):

```shell
OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=<OTLP_TRACES_ENDPOINT>
AI_GATEWAY_TRACING_SEMCONV=gen_ai
OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=true
OTEL_AIGW_SPAN_REQUEST_HEADER_ATTRIBUTES=x-user-email:http.request.header.x-user-email,user-agent:http.request.header.user-agent,x-claude-code-session-id:http.request.header.x-claude-code-session-id,x-codex-turn-metadata:http.request.header.x-codex-turn-metadata,session_id:http.request.header.session_id,session-id:http.request.header.session-id,x-session-affinity:http.request.header.x-session-affinity
```

Envoy AI Gateway doesn't report token usage for streamed Anthropic Messages and OpenAI Responses calls, so Claude Code and Codex traffic through it doesn't appear in Agent Console. Use it with Chat Completions clients such as OpenCode.

{{% /collapse-content %}}

{{% collapse-content title="Bifrost" level="h4" %}}

Tested with Claude Code, Codex, OpenCode, and Pi. Enable the `otel` plugin with the following configuration:

```json
{
  "enabled": true,
  "name": "otel",
  "config": {
    "collector_url": "<OTLP_TRACES_ENDPOINT>",
    "protocol": "http",
    "trace_type": "genai_extension",
    "request_headers": [
      "user-agent", "x-user-email",
      "x-claude-code-*", "x-codex-*", "x-openai-subagent",
      "x-session-id", "x-session-affinity", "session-id", "session_id"
    ]
  }
}
```

Bifrost reports a cost but no tokens for streamed calls, so Claude Code and Codex calls show cost without token usage.

{{% /collapse-content %}}

{{% collapse-content title="TensorZero" level="h4" %}}

Enable `export.otlp.traces` and set `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` to a gRPC endpoint. Coding agents send the developer's email as `tensorzero-otlp-traces-extra-attribute-user.email: "\"<USER_EMAIL>\""` instead of `x-user-email`.

TensorZero serves only the Chat Completions API, so Claude Code and Codex can't use it. It doesn't pass on sessions, prompts, or cached-token counts, so calls from clients such as OpenCode show cost and usage, priced as uncached input, but aren't grouped into turns.

{{% /collapse-content %}}

[501]: https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-spans/
[502]: https://code.claude.com/docs/en/settings#settings-files

{{% /tab %}}

{{< /tabs >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: /opentelemetry/setup/collector_exporter/
[5]: /opentelemetry/setup/otlp_ingest_in_the_agent/

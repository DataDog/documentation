---
title: Third-Party AI Gateways
description: Send coding agent traffic from LiteLLM, OpenRouter, Kong AI Gateway, or Cloudflare AI Gateway to Datadog Agent Console to track cost and usage by user, model, and coding agent.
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

If your developers route coding agents through your own AI gateway, export the gateway's OpenTelemetry traces to Datadog. Agent Console reports the cost and token usage of each call by user, model, and coding agent, and groups calls into turns in the {{< ui >}}Tasks{{< /ui >}} view.

## Prerequisites

- A [Datadog API key][2].

## Setup

Each gateway's setup exports traces directly to the Datadog OTLP traces endpoint. To send them through an [OpenTelemetry Collector][3] instead, use the `otlphttp` exporter with the same endpoint and headers:

```yaml
exporters:
  otlphttp/datadog:
    traces_endpoint: {{< region-param key="otlp_trace_endpoint" >}}
    headers:
      dd-api-key: ${env:DD_API_KEY}
      dd-otlp-source: llmobs
```

Without the `dd-otlp-source: llmobs` header, including through the Datadog Exporter or the Datadog Agent, Agent Console reports cost and usage but doesn't group calls into turns.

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

   To classify turns, also set `log_payloads: true`, which sends prompts and responses to Datadog. Without it, Agent Console reports sessions and cost but doesn't classify turns, and prices Anthropic cached input tokens as uncached input.

   For Codex, set `strip_path: true` on the route that serves the OpenAI Responses API.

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

5. Add a [Pre-Function plugin][304] to your AI routes. It sets the developer's email and copies the coding agent's session headers onto the model call's span, so Agent Console can group calls into turns. Put the following Lua code in `config.access`:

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

   If you already set the session and client on Kong's spans with your own Pre-Function or plugin, you can set the OpenTelemetry attributes `gen_ai.conversation.id` (the session ID) and `user_agent.original` (the client's `User-Agent` header) instead of copying headers. Kong doesn't set these attributes itself. For example, in `config.access`:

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

   And in `config.log`:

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

   With these attributes alone, Agent Console groups calls into sessions and identifies the coding agent, but it doesn't get the Claude Code and Codex headers that mark sub-agent and background requests, or the Cursor CLI's per-message turn IDs. Copying the headers gives it that detail. Attributes under other names, such as `session_id` or `client.user_agent`, are ignored.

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

[401]: https://developers.cloudflare.com/ai-gateway/configuration/custom-metadata/
[402]: https://developers.cloudflare.com/ai-gateway/configuration/authentication/
[403]: https://developers.cloudflare.com/ai-gateway/configuration/bring-your-own-keys/

{{% /tab %}}

{{< /tabs >}}

## Sessions

Claude Code, Codex, OpenCode, the Cursor CLI, and the GitHub Copilot CLI send a session by default. For Pi, set the model's `compat.sendSessionAffinityHeaders` setting to `true` in Pi's `models.json`. For other clients, send an `x-session-id` header (with Cloudflare, a `session_id` key in `cf-aig-metadata`).

With Kong, the Pre-Function plugin in step 5 copies these headers, or sets them as OpenTelemetry attributes, so developers change nothing else. On any gateway, when the gateway reports no session of its own, Agent Console uses the span's `gen_ai.conversation.id` or `session.id` attribute as the session, and its `user_agent.original` attribute to identify the coding agent. Kong doesn't log Codex prompts on the OpenAI Responses API route, so Codex traffic through Kong is grouped into sessions with cost, but its turns aren't classified.

## Validate your data

After you send traffic through the gateway, open [Agent Console][4]. Within a few minutes, the gateway appears under {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Data Sources{{< /ui >}} > {{< ui >}}Gateways{{< /ui >}}, and its calls appear in {{< ui >}}Tasks{{< /ui >}} under each developer's email. If nothing appears, check the exporter's endpoint and headers.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: /opentelemetry/setup/collector_exporter/
[4]: https://app.datadoghq.com/llm/ai-agents-console

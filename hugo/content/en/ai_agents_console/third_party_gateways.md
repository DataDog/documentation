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

If your developers route coding agents through your own AI gateway, export the gateway's OpenTelemetry traces to Datadog. Coding agents include Claude Code, Codex, OpenCode, and Pi. Agent Console reads each model call from the traces and reports its cost and token usage by user, model, and coding agent. When the gateway reports a session, Agent Console also groups calls into turns and classifies them in the {{< ui >}}Tasks{{< /ui >}} view.

Agent Console attributes a call to a user by email address. To join spend with pull requests, merge requests, and Jira issues, the email must match the `email` column of your [identity mapping table][1].

Each gateway identifies users differently, so the setup required to attribute spend to each user depends on the gateway:

| Gateway | How Agent Console identifies the user | What you configure |
|---------|---------------------------------------|--------------------|
| [LiteLLM](/ai_agents_console/third_party_gateways/?tab=litellm#setup) | The email of the user who owns the LiteLLM virtual key | Give each developer a virtual key that belongs to a LiteLLM user with an email address. |
| [OpenRouter](/ai_agents_console/third_party_gateways/?tab=openrouter#setup) | The OpenRouter API key | Give each developer their own API key, and map each key name to an email in your identity mapping table. |
| [Kong AI Gateway](/ai_agents_console/third_party_gateways/?tab=kongaigateway#setup) | The Kong consumer | Give each developer their own consumer and key, and add a function that adds the consumer to the gateway's traces. |
| [Cloudflare AI Gateway](/ai_agents_console/third_party_gateways/?tab=cloudflareaigateway#setup) | Metadata that each client sends | Configure each developer's coding agent to send their email in the `cf-aig-metadata` header. |

Calls that the gateway can't attribute to a user still appear in Agent Console, without a user.

## Prerequisites

- A [Datadog API key][2].
- An OpenTelemetry trace export from your gateway to the Datadog OTLP traces endpoint, `{{< region-param key="otlp_trace_endpoint" code="true" >}}`, with the `dd-otlp-source: llmobs` header.
- An [identity mapping table][1] uploaded in Agent Console.

With the `dd-otlp-source: llmobs` header, Datadog keeps the full prompt and response of large requests. Agent Console uses them to group calls into turns and classify tasks. The setup for each gateway below exports directly to Datadog.

If your gateway already sends traces to an [OpenTelemetry Collector][3], export them from the Collector with the `otlphttp` exporter, the Datadog OTLP traces endpoint, and the same headers:

```yaml
exporters:
  otlphttp/datadog:
    traces_endpoint: {{< region-param key="otlp_trace_endpoint" >}}
    headers:
      dd-api-key: ${env:DD_API_KEY}
      dd-otlp-source: llmobs
```

Traces sent through the Datadog Exporter, the Datadog Agent, or without the header still report cost and usage by user and model, but Datadog shortens long prompts, so Agent Console can't group those calls into turns or classify them.

## Setup

{{< tabs >}}

{{% tab "LiteLLM" %}}

1. Enable the OpenTelemetry callback in your LiteLLM proxy configuration:

   ```yaml
   litellm_settings:
     callbacks: ["otel"]
   ```

2. Set the following environment variables on the LiteLLM proxy:

   ```shell
   OTEL_EXPORTER=otlp_http
   OTEL_ENDPOINT={{< region-param key="otlp_trace_endpoint" >}}
   OTEL_HEADERS=dd-api-key=<DATADOG_API_KEY>,dd-otlp-source=llmobs
   OTEL_SERVICE_NAME=litellm
   ```

   Replace `<DATADOG_API_KEY>` with your Datadog API key.

3. Make sure that each developer's [virtual key][101] belongs to a LiteLLM user with an email address. For example, create users through LiteLLM SSO or with a `user_email`. Calls made with a key that has no user, or a user without an email, appear in Agent Console without a user.
4. Keep message logging on (`turn_off_message_logging` unset or `false`). Agent Console reads each call's input to group calls into turns.
5. Restart the LiteLLM proxy.

[101]: https://docs.litellm.ai/docs/proxy/virtual_keys

{{% /tab %}}

{{% tab "OpenRouter" %}}

1. In OpenRouter, go to [**Settings** > **Observability**][201] and turn on **Enable Broadcast**. You must be an OpenRouter organization admin.
2. Click the edit icon next to **OpenTelemetry Collector**, and enter the following:

   | Field | Value |
   |-------|-------|
   | Endpoint | `{{< region-param key="otlp_trace_endpoint" code="true" >}}` |
   | Headers | `{"dd-api-key": "<DATADOG_API_KEY>", "dd-otlp-source": "llmobs"}` |

   Replace `<DATADOG_API_KEY>` with your Datadog API key. Use the **OpenTelemetry Collector** destination, not the **Datadog** destination, which sends traces to LLM Observability.
3. Click **Test Connection**, and save the destination.
4. Give each developer their own OpenRouter API key, and name each key so that you can identify its owner. To limit the export to coding agent traffic, select those keys in the destination's API key filter.
5. In your [identity mapping table][202], add an `openrouter_api_key_name` column, and enter the name of each developer's key on their row. Separate multiple key names with semicolons. Then upload the table again.

With Privacy Mode on for the destination, Agent Console reports each call's cost and usage, but can't classify the call into a task.

[201]: https://openrouter.ai/settings/observability
[202]: /ai_agents_console/setup/#map-identities

{{% /tab %}}

{{% tab "Kong AI Gateway" %}}

Kong AI Gateway support requires Kong Gateway 3.16 or later. Earlier versions don't report token usage for streamed responses, which coding agents use.

1. On each data plane, set the following environment variables:

   ```shell
   KONG_TRACING_INSTRUMENTATIONS=all
   KONG_TRACING_SAMPLING_RATE=1.0
   KONG_NGINX_HTTP_CLIENT_BODY_BUFFER_SIZE=16m
   ```

   Coding agent requests are larger than Kong's default body buffer, so raise it to at least `16m`. Lower the sampling rate to export only part of your traffic. Agent Console reports cost and usage only for the calls you export.

2. On each AI Proxy plugin that serves coding agents, set the following:

   ```yaml
   config:
     logging:
       log_statistics: true
       log_payloads: true
     max_request_body_size: 0
   ```

   `log_statistics` adds token usage to Kong's traces. `log_payloads` adds the request and response bodies that Agent Console uses to identify the coding agent. A `max_request_body_size` of `0` removes the plugin's limit; the NGINX body size limit still applies. A route that serves the OpenAI Responses API, which Codex uses, also needs `strip_path: true`.

3. Add the [OpenTelemetry plugin][301] with the following configuration:

   ```yaml
   config:
     traces_endpoint: {{< region-param key="otlp_trace_endpoint" >}}
     headers:
       dd-api-key: <DATADOG_API_KEY>
       dd-otlp-source: llmobs
   ```

   Replace `<DATADOG_API_KEY>` with your Datadog API key.

4. Enable the [Key Authentication plugin][302] on your AI routes. Create a [consumer][303] for each developer with their email address as its `username`, and give each consumer its own key. Each developer uses their key as the API key in their coding agent.

5. Add a [Pre-Function plugin][304] to your AI routes with the following Lua code in `config.log`. The function adds the authenticated consumer to the model call span that Kong exports:

   ```lua
   local consumer = kong.client.get_consumer()
   kong.tracing.process_span(function(span)
     if consumer and span.attributes and span.attributes["gen_ai.operation.name"] then
       span:set_attribute("user.email", consumer.username)
     end
   end)
   ```

<div class="alert alert-warning">Kong doesn't report the cost of a call. Agent Console estimates the cost of Kong calls from token counts and each model's public on-demand list price. Kong reports cached input tokens as uncached input, so estimates for traffic with prompt caching are higher than your provider bill. Estimates also don't reflect discounts or committed-use pricing. Calls to models without a list price show token usage only.</div>

Kong doesn't report a session for each call, so Agent Console reports Kong traffic as cost and usage only, without turns or task classification.

[301]: https://developer.konghq.com/plugins/opentelemetry/
[302]: https://developer.konghq.com/plugins/key-auth/
[303]: https://developer.konghq.com/gateway/entities/consumer/
[304]: https://developer.konghq.com/plugins/pre-function/

{{% /tab %}}

{{% tab "Cloudflare AI Gateway" %}}

Cloudflare AI Gateway doesn't report which API key or token made a call. To attribute calls to users, each developer's coding agent must send the developer's email in the [`cf-aig-metadata`][401] header.

1. In the Cloudflare dashboard, go to your AI Gateway, then the **Settings** tab, and add an OpenTelemetry exporter with the following:

   | Field | Value |
   |-------|-------|
   | URL | `{{< region-param key="otlp_trace_endpoint" code="true" >}}` |
   | Headers | `dd-api-key: <DATADOG_API_KEY>` and `dd-otlp-source: llmobs` |
   | Content type | `protobuf` |

   Replace `<DATADOG_API_KEY>` with your Datadog API key.

2. Configure each developer's coding agent to send the `cf-aig-metadata` header with the developer's email as the `user` value:

   ```text
   cf-aig-metadata: {"user": "<USER_EMAIL>"}
   ```

   Replace `<USER_EMAIL>` with the developer's email. Agent Console attributes each call to the email that the client sends.

3. Distribute the header to every developer with your Mobile Device Management (MDM) system or [Claude Code server-managed settings][402]. For example:

**Claude Code**: in the Claude Code settings file (for example, `~/.claude/settings.json`):

```json
{
  "env": {
    "ANTHROPIC_CUSTOM_HEADERS": "cf-aig-metadata: {\"user\": \"<USER_EMAIL>\"}"
  }
}
```

**Codex**: in the Codex configuration file (`~/.codex/config.toml`), on the model provider that points at your gateway:

```toml
[model_providers.<PROVIDER>.http_headers]
"cf-aig-metadata" = "{\"user\": \"<USER_EMAIL>\"}"
```

[401]: https://developers.cloudflare.com/ai-gateway/configuration/custom-metadata/
[402]: https://code.claude.com/docs/en/server-managed-settings

{{% /tab %}}

{{< /tabs >}}

## Sessions and coding agents

Agent Console groups a gateway's calls into turns by the session that each coding agent sends. Claude Code, Codex, and OpenCode send a session by default. Pi sends one only when the model's `compat.sendSessionAffinityHeaders` setting is `true`. For other clients, send an `x-session-id` header (with Cloudflare, a `session_id` key in `cf-aig-metadata`). Calls without a session appear as cost and usage only.

## Validate your data

After you send traffic through the gateway, open [Agent Console][4]. Cost and usage for the gateway's users, models, and coding agents appear within a few minutes.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ai_agents_console/setup/#map-identities
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: /opentelemetry/setup/collector_exporter/
[4]: https://app.datadoghq.com/llm/ai-agents-console

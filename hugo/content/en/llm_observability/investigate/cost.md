---
title: Cost
aliases:
- /llm_observability/monitoring/cost/
description: Monitor your LLM tokens and costs.
---
{{< img src="llm_observability/ao_cost_overview.png" alt="Cost Overview in Agent Observability." style="width:100%;" >}}

Agent Observability automatically calculates an estimated cost for each LLM request, using providers' public pricing models and token counts annotated on LLM/embedding spans.

By aggregating this information across traces and applications, you can gain insights into the user patterns of your LLM models and their impact on overall spending.

{{< youtube id="OyzVWaWYnDc" title="How to Optimize AI Agent Costs with Datadog Agent Observability" >}}
<br/>

Use cases:
- See and understand where LLM spend is coming from, at the model, request, and application levels
- Track changes in token usage and cost over time to proactively guard against higher bills in the future
- Correlate LLM cost with overall application performance, model versions, model providers, and prompt details in a single view

## Setting up cost monitoring 

Choose the cost source that matches your provider:
- [Automatic](#automatic): Use [supported LLM providers'](#supported-providers) public pricing rates
- [Manual](#manual): For custom pricing rates, self-hosted models, or unsupported providers, manually supply your own cost values.
- [Provider-reported conversation costs](#provider-reported-conversation-costs-unreleased): Submit reported USD charges for a completed ElevenLabs conversation (unreleased).

### Automatic 
If your LLM requests involve any of the [listed supported providers](#supported-providers), Datadog automatically calculates the cost of each request based on the following:

- Token counts attached to the LLM/embedding span, provided by either [auto-instrumentation][1] or manual user annotation
- The model provider's public pricing rates

### Manual
To manually supply cost information, follow the instrumentation steps described in the [SDK Reference][2] or [API][3]. When setting your costs up manually (e.g. setting `total_cost`), the unit must be in dollar units; however, the unit will be stored as nanodollars.

<div class="alert alert-info">If you provide partial cost information, Datadog tries to estimate missing information. For example, if you supply a total cost but not I/O cost values, Datadog uses provider pricing and token values annotated on your span to compute the I/O cost values. This can cause a mismatch between your manually provided total cost and the sum of Datadog's computed I/O costs. Datadog always displays your provided total cost as-is, even if these values differ.</div>

#### How token counts are calculated
The following relationships apply to token usage fields:
{{< img src="llm_observability/llm_token_relationships.png" alt="Diagram showing how Agent Observability computes token counts: total_tokens is the sum of input_tokens and output_tokens; input_tokens is the sum of non_cached_input_tokens, cache_read_input_tokens, and cache_write_input_tokens; reasoning_output_tokens is a subset of output_tokens." style="width:100%;" >}}

When all sub-components of a token field are provided, Datadog automatically calculates the parent token field, so it does not need to be sent separately.

For example:
- `input_tokens` can be inferred from `non_cached_input_tokens`, `cache_read_input_tokens`, and `cache_write_input_tokens`
- `total_tokens` can be inferred from input_tokens and output_tokens

Datadog recommends providing the full cache token breakdown whenever cache usage information is available. Datadog automatically applies provider-specific cache read and cache write pricing rates when calculating cached input costs.

If only `input_tokens` is provided, Datadog treats all input tokens as non-cached input tokens. Providing only a partial cache breakdown may result in inaccurate token counts or cost discrepancies.

## Provider-reported conversation costs (unreleased)

This feature requires Datadog backend support and a released Python or Node.js tracer exposing the [conversation billing API](/llm_observability/instrument/sdk/#submit-conversation-costs-unreleased).

ElevenLabs reports its conversation-level USD total in `metadata.cost_fiat`. Datadog prefers that total and retains `metadata.charging.llm_price` and `metadata.charging.platform_price` as breakdowns. Without a reported total, both USD components are required to derive one. A missing amount stays unknown; an explicit zero stays zero. A user total override takes precedence, including when provider amounts are unavailable.

Managed Agents responses default to reported conversation billing. Without a webhook or an application-submitted completed report, the conversation cost remains unknown rather than zero.

Optional LLM-only estimates are [explicitly enabled in the SDK](/llm_observability/instrument/sdk/#optional-cost-estimates). They require supplied usage, appear only as diagnostic span metadata, and exclude platform charges. They are not added to reported totals or cost metrics, including when billing arrives later. Other ElevenLabs spans keep their existing pricing behavior.

Start webhook billing with new conversations after compatible Datadog support and tracer versions are deployed. Costs emitted by older versions are not removed retroactively; do not replay older conversations whose token estimates were already counted.

One dedicated conversation billing workflow owns the charge. For example, a total of **$0.12**, with **$0.02 LLM** and **$0.10 platform**, contributes **$0.12 once**. Conversation totals are not copied onto turns or added to their component charges. Keep the hosted provider as `elevenlabs`, including when its configured model is an OpenAI or Anthropic model.

Configure an ElevenLabs [post-call transcription webhook](https://elevenlabs.io/docs/eleven-agents/workflows/post-call-webhooks), verify its signature in your application, and submit the received data with the conversation billing API. The tracer makes no background billing polls or additional provider requests. The conversation process can exit before billing arrives; the webhook handler must finish submitting and flushing its data before it exits. You can also submit completed details your application already obtained.

Billing can arrive after completion. Exact retries are no-ops. Missing-to-known enrichment is accepted for 24 hours after the first known total is accepted; retries do not extend that deadline. Expired enrichment is rejected asynchronously. A late initial report starts its window when accepted, regardless of the conversation start time. Changes to known amounts are rejected. Supply any user override on the first submission.

Pass the originating voice application when submitting from a webhook service with a different configured application. The first accepted application owns the charge; later observations cannot reassign it.

Initial cost-metric delivery must occur within 3 hours and 55 minutes of first acceptance. After that deadline, undelivered records remain pending for diagnosis and accounting, without automatic backfill.

USD inputs are stored in nanodollars (USD multiplied by 1e9, rounded to the nearest nanodollar), while original USD amounts and provenance remain on the billing workflow. The [conversation cost metric](/llm_observability/investigate/metrics/#conversation-costs-unreleased) is attributed to when Datadog first accepts a known total.

Credit fields such as `metadata.cost`, `llm_charge`, and `platform_charge` are not converted to USD. Captured WAV length, transcript length, and `context_usage` do not establish billable usage. Separate charge records are not added to the documented USD total. This API does not backfill transcript token usage onto already-exported response spans.

## Supported providers
Datadog automatically calculates the cost of LLM requests made to the following supported providers using the publicly available pricing information from their official documentation.

Token-based estimates depend on supported provider and model pricing. Provider-reported conversation billing uses USD charges separately from token pricing.

Datadog supports estimated costs for [800+ models][4], from OpenAI, Hugging Face, Gemini, Anthropic to models served by OpenRouter.

## Metrics

Find the available cost and token metrics in [Agent Observability Metrics][5]. Estimated cost metrics are measured in **nanodollars**, and token metrics are measured in **tokens**.

The cost metrics include a `source` tag to indicate where the value originated:
- `source:auto` — automatically calculated
- `source:user` — manually provided

### Cost and token breakdowns

`ml_obs.span.llm.cost` and `ml_obs.span.llm.tokens` are Count metrics that partition cost and token usage by the following tags. Cost includes LLM and embedding spans, plus user-provided tool-span costs. Token usage includes LLM spans only. For embedding token usage, use `ml_obs.span.embedding.input.tokens`.

Automatic OpenAI Realtime token breakdowns require `ddtrace` 4.17.0 or later for Python. For Node.js, use `dd-trace` 6.25.0 or later (v6), or 5.136.0 or later (v5). See [multimodal instrumentation][11] for supported integrations.

Provider tool charges are charges for built-in tools, such as web search, on LLM spans. User-provided tool-span costs are costs you manually supply on tool spans.

| Tag | Values | Description |
|-----|--------|-------------|
| `io_type` | `input`, `output`, `unknown` | Input or output contribution. |
| `input_type` | `non_cached`, `cache_read`, `cache_write`, `unknown` | Cache category for input values. Omitted for other directions. |
| `output_type` | `reasoning`, `non_reasoning`, `unknown` | Reasoning category for output values when the data establishes the category. Non-token tool charges omit this tag. |
| `token_modality` | `text`, `audio`, `image`, `unknown`, `other` | Token modality. `other` applies only to non-token cost contributions, such as provider tool charges and user-provided tool-span costs. |
| `ttl` | `5m`, `1h` | Cache-write lifetime when that breakdown is available. Omitted for other contributions. |

For applicable breakdown tags, unavailable details use `unknown`. An `unknown` value does not mean zero usage. For example, if a provider does not report cache usage, input tokens are tagged `input_type:unknown`. When cache or reasoning usage cannot be assigned to individual modalities, the values keep their known category and use `token_modality:unknown`.

{{< img src="llm_observability/input_token_breakdown.png" alt="Input token tooltip showing text and audio usage split into non-cached and cache-read tokens." caption="Input tokens for an LLM span, broken down by modality and cache category." style="width:100%;" >}}

### Choose between total and breakdown metrics

Use total metrics for per-span statistics, and breakdown metrics to compare usage across categories.

#### Analyze totals per span

Use the `ml_obs.span.llm.total.cost` and `ml_obs.span.llm.total.tokens` distributions for per-span averages and percentiles. Each distribution records one total observation per applicable span. Total cost includes LLM and embedding spans, plus user-provided tool-span costs. Total tokens include LLM spans only.

For example, chart average cost and average token usage per span:

```text
avg:ml_obs.span.llm.total.cost{ml_app:my-app}
avg:ml_obs.span.llm.total.tokens{ml_app:my-app}
```

#### Analyze usage by category

Use `ml_obs.span.llm.cost` and `ml_obs.span.llm.tokens` to compare cost and token usage across categories. Use `sum` with `.as_count()` to aggregate contributions. These metrics do not provide per-span averages or percentiles.

For example, the following queries chart cost by input or output and modality, and input tokens by cache category and modality:

```text
sum:ml_obs.span.llm.cost{ml_app:my-app} by {io_type,token_modality}.as_count()
sum:ml_obs.span.llm.tokens{ml_app:my-app,io_type:input} by {input_type,token_modality}.as_count()
```

{{< img src="llm_observability/cost_by_token_modality.png" alt="Line chart of estimated LLM cost by token modality, showing audio and text in cents." caption="Estimated LLM cost grouped by token modality, displayed in cents." style="width:100%;" >}}

For a span with a valid total cost or token count, its breakdown values add up to that total. When a total is unavailable for cost or tokens, the breakdown metrics retain the available input or output values. The corresponding total distribution receives no observation.

Do not add breakdown metrics to their matching `.total.*` metrics when calculating totals, because that counts the same usage twice.

## Custom tags on cost and tokens metrics

Datadog's LLM cost and token metrics ship with OOTB tags such as `model_name`, `model_provider`, and `ml_app`. To break down LLM spend by attributes specific to your application — for example team, customer tier or feature, you can promote a subset of your span tags as custom tags on the generated cost and token metrics.

<div class="alert alert-info">Custom tags apply only to LLM <strong>cost</strong> (<code>ml_obs.span.* cost</code>) and <strong>tokens</strong> (<code>ml_obs.span.* tokens</code>) metrics. Other span metrics (such as <code>ml_obs.span.duration</code>) are not affected.</div>

### How it works

1. Tag your LLM spans with the attributes you want to break spend down by, using the SDK's `tags` parameter (or auto-instrumentation)
2. In the same annotation, mark which of those tag keys should propagate to cost metrics by passing the keys to the `cost_tags` (Python) or `costTags` (Node.js) parameter. See the [SDK Reference][7] for the full instrumentation syntax and timing rules. For OpenTelemetry instrumentation, set the `_dd.ml_obs.cost_tags` span attribute. See [OpenTelemetry cost tags][12]
3. Once propagated, those tag keys appear as tags on the LLM cost and token metrics. You can use them anywhere in Datadog that consumes these metrics — dashboards, monitors, notebooks, and trace search

<div class="alert alert-warning">Only configure tags with bounded values (such as <code>team</code>, <code>customer_tier</code>, or <code>feature</code>). Tags with unbounded or high-cardinality values (such as user IDs or request IDs) are not fully supported and may be truncated or omitted from the resulting metrics.</div>

### Use case: Filter and group spend by an application attribute

Use custom tags to break down spend by attributes that aren't part of the OOTB metric tags. Build a dashboard widget of `ml_obs.span.llm.total.cost` grouped by `team` to see which teams' LLM usage is driving consumption over time, and configure a metric monitor on the same query to alert independently for each team (or customer tier, feature, environment) when usage crosses a threshold.

### Use case: Track prompt caching effectiveness

Many LLM providers cache reused prompt prefixes to reduce repeated processing. Tagging spans with a prompt identifiers such as "prompt_version" or "prompt_template_id," which are then broken down by theese tags, allows you to:

- Compare prompt variants by how effectively they reuse provider caching. For example, tracking the cache hit rate using the formula `ml_obs.span.llm.input.cache_read.tokens / ml_obs.span.llm.input.cache_write.tokens` 
- Identify prompts that populate the cache but rarely reuse it, which is usually a sign of unstable prefixes or aggressive invalidation
- Spot prompts that miss caching entirely because the prefix is too short to qualify or changes with every call.
- Alert on caching regressions in token metrics before they result in increased costs

{{< img src="llm_observability/cost_tags_cache.png" alt="Dashboard comparing cache read, cache write, and non-cached input tokens grouped by a custom prompt_version tag." style="width:100%;" >}}

## View costs in Agent Observability
In Agent Observability, select {{< ui >}}Cost{{< /ui >}} from the left navigation to open the _Cost Overview_. This page shows your estimated AI spend across all your LLM applications, providers, and models for the selected time range.

The Cost Overview includes:
- {{< ui >}}Spend breakdown{{< /ui >}}: A Sankey diagram of your {{< ui >}}Total Estimated Spend{{< /ui >}}, compared with the previous period. Select {{< ui >}}By app{{< /ui >}}, {{< ui >}}By provider{{< /ui >}}, or {{< ui >}}Custom Tags{{< /ui >}} to analyze which applications, providers, or [custom tags](#custom-tags-on-cost-and-tokens-metrics) account for your spend. Each entry shows the amount spent, its share of the total spend, and the change from the previous period.
- {{< ui >}}Cost Savings Opportunity{{< /ui >}}: [Insights][8] that identify specific ways to reduce spend, such as prompts that don't use the provider's prompt cache. Each insight lists the affected application and estimated savings. [Frontier model sizing][9] highlights premium-model spend to prioritize trials with lower-cost models.
- {{< ui >}}Cost Trend{{< /ui >}}: A timeseries of spend across one or all applications. Group it by application, service, model name, model provider, or custom tags, and add filters to narrow the results.
- {{< ui >}}Wasted Spend{{< /ui >}}: Spend on failed calls, low-quality responses, and issues found by [Insights][8], broken down by application. For waste identified by Insights, open the finding to review the root cause, affected traces, and recommended fix. See [how Insights measures wasted spend][10].
- {{< ui >}}Cache Efficiency{{< /ui >}}: Net savings from prompt caching, along with cache hit ratio, cache reuse ratio, and non-cached input cost. For accurate cache metrics, provide the complete [cache token breakdown](#how-token-counts-are-calculated).

To view costs for a single application, click the application in the Cost Overview Sankey diagram. Alternatively, select it from {{< ui >}}Applications{{< /ui >}} and open the {{< ui >}}Cost{{< /ui >}} tab. The application's _Cost view_ features:
- {{< ui >}}Filter{{< /ui >}}: Options to narrow the Cost view to specific attributes
- {{< ui >}}Total Cost (Estimated){{< /ui >}} and {{< ui >}}Total Tokens{{< /ui >}}: Summaries broken down by token type, including output, non-cached input, cache read input, cache write input, and embedding tokens
- {{< ui >}}Cost Trend{{< /ui >}}: Spend over time, grouped by model, provider, token type, or custom tags
- {{< ui >}}Most Expensive LLM Calls{{< /ui >}}: A list of your most expensive requests

{{< img src="llm_observability/cost_tracking_trace_v2.png" alt="Cost data in trace detail." style="width:100%;" >}}

Cost data is also available within your application's traces and spans, allowing you to understand cost at both the request (trace) and operation level (span).
Click any trace or span to open a detailed side-panel view that includes cost metrics for the full trace and for each individual LLM call.
At the top of the trace view, the banner shows aggregated cost information for the full trace, including estimated cost and total tokens. Hovering over these values reveals a breakdown of input and output token/costs.

Selecting an individual LLM span shows similar cost metrics specific to that LLM request.

To query cost-related data in Traces page, use the left side {{< ui >}}Cost{{< /ui >}} facets. 

Alternatively, query the following span attributes directly:
- `@metrics.input_tokens` / `@metrics.estimated_input_cost`
- `@metrics.output_tokens` / `@metrics.estimated_output_cost`
- `@metrics.total_tokens` / `@metrics.estimated_total_cost`
- `@metrics.non_cached_input_tokens` / `@metrics.estimated_non_cached_input_cost`
- `@metrics.cache_read_input_tokens` / `@metrics.estimated_cache_read_input_cost`
- `@metrics.cache_write_input_tokens` / `@metrics.estimated_cache_write_input_cost`
- `@metrics.reasoning_output_tokens` / `@metrics.estimated_reasoning_output_cost`

## Troubleshoot LLM cost monitoring

If LLM cost values are missing from a trace or appear inaccurate, see the following sections for common causes and fixes.

### Trace shows "PARTIAL COST" or "COST UNAVAILABLE"

Each LLM span in a trace is priced independently. The warning appears when one or more LLM spans in the trace are missing a cost estimate:

- {{< ui >}}PARTIAL COST{{< /ui >}}: Datadog computed costs for some LLM spans in the trace, but not the rest. The {{< ui >}}Estimated Cost{{< /ui >}} value reflects the sum of only the spans for which cost was computed.
- {{< ui >}}COST UNAVAILABLE{{< /ui >}}: Datadog could not compute cost for any LLM span in the trace.

Hover over the warning to see the number of affected spans, the reason cost is missing, and the names of the affected spans. The reasons fall into one of the following categories.

#### Unsupported model provider

The LLM model provider on the span is not in the [list of supported providers](#supported-providers), so Datadog has no public pricing rates to apply.

How to fix:
- Verify the span's `model_provider` matches a supported provider identifier. See the [list of supported providers](#supported-providers).
- Manually supply cost values on the span. See the [SDK Reference][2] or [API][3].

#### Unsupported model name

The LLM provider is supported, but the `model_name` on the span does not match any entry in the provider's [pricing catalog][4]. This usually happens when the model name is misspelled, abbreviated, or uses an internal alias.

How to fix:
- Update the span's `model_name` to match the official name in the provider's [pricing catalog][4].
- For privately deployed or customized variants of a supported model, manually supply cost values on the span. See the [SDK Reference][2] or [API][3].

#### Missing token counts

The span has no `input_tokens` or `output_tokens` annotation, so Datadog has no token values for cost calculation. (For embedding spans, only `input_tokens` is required.)

How to fix:
- For [auto-instrumentation][1], confirm your provider and SDK version are supported.
- For manual instrumentation, annotate input and output token counts on the span. See the [SDK Reference][2] or [API][3].

### Inaccurate cost when prompt caching is enabled

If a span includes only aggregate `input_tokens` and `output_tokens`, but is missing `cache_read_input_tokens`, `cache_write_input_tokens`, or `non_cached_input_tokens`, Datadog applies the standard input rate to the entire `input_tokens`.

For providers that support prompt caching, cache reads, cache writes, and non-cached inputs are billed at different rates. Without this breakdown, the input cost calculation may be inaccurate.

How to fix:
- For [auto-instrumentation][1], verify that your provider and SDK version emit cache-specific token counts.
- For manual instrumentation, annotate `cache_read_input_tokens`, `cache_write_input_tokens`, and `non_cached_input_tokens` in addition to `input_tokens`. See the [SDK Reference][2] or [API][3].

[1]: /llm_observability/instrument/auto_instrumentation
[2]: /llm_observability/instrument/sdk/?tab=python#monitoring-costs
[3]: /llm_observability/instrument/api/#metrics
[4]: https://github.com/pydantic/genai-prices/tree/main?tab=readme-ov-file#providers
[5]: /llm_observability/investigate/metrics/#llm-cost-metrics
[7]: /llm_observability/instrument/sdk/#adding-custom-tags-to-cost-and-tokens-metrics
[8]: /llm_observability/investigate/insights/
[9]: /llm_observability/investigate/insights/#frontier-model-sizing
[10]: /llm_observability/investigate/insights/#wasted-spend
[11]: /llm_observability/instrument/multimodal/#automatic-instrumentation

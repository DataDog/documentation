---
title: External Evaluations
description: Submit custom evaluations to Agent Observability using the Python SDK or the Agent Observability API to track response quality.
aliases:
    - /tracing/llm_observability/submit_evaluations
    - /llm_observability/submit_evaluations
    - /llm_observability/evaluations/submit_evaluations
    - /llm_observability/configure/evaluations/submit_evaluations
    - /llm_observability/evaluations/external_evaluations/
    - /llm_observability/configure/evaluations/external_evaluations/
further_reading:
    - link: '/llm_observability/investigate/evaluations/evaluation_developer_guide'
      tag: 'Documentation'
      text: 'Learn about building custom evaluators'
    - link: '/llm_observability/setup/sdk'
      tag: 'Documentation'
      text: 'Learn about the Agent Observability SDK for Python'
    - link: '/llm_observability/setup/api'
      tag: 'Documentation'
      text: 'Learn about the Evaluations API'
    - link: '/llm_observability/investigate/evaluations/external_evaluations/nemo'
      tag: 'Documentation'
      text: 'Learn about submitting evaluations from NVIDIA NeMo'
    - link: '/llm_observability/investigate/evaluations/end_user_feedback'
      tag: 'Documentation'
      text: 'Learn about submitting end-user feedback'
    - link: "https://www.datadoghq.com/blog/jev-evals-agent-observability/"
      tag: "Blog"
      text: "Using TypeSafe’s Jev for evals in Datadog Agent Observability"
---

## Overview

Evaluations measure the quality of your LLM application's responses.
While Agent Observability provides a few out-of-the-box evaluators for your traces, you can submit your own evaluations to Agent Observability in two ways: with Datadog's [SDK](#submitting-evaluations-with-the-sdk), or with the [Agent Observability API](#submitting-evaluations-with-the-api). Use this naming convention for the evaluation label:

* Evaluation labels must start with a letter.
* Evaluation labels must only contain ASCII alphanumerics or underscores.
  * Other characters, including spaces, are converted to underscores.
  * Unicode is not supported.
* Evaluation labels must not exceed 200 characters. Fewer than 100 is preferred from a UI perspective.

<div class="alert alert-info">

Evaluation labels must be unique for a given LLM application (<code>ml_app</code>) and organization.

</div>

<div class="alert alert-info">For feedback submitted by your users such as thumbs-up or thumbs-down ratings, accepted changes, free-text comments, and other signals, see <a href="/llm_observability/investigate/evaluations/end_user_feedback/">End-User Feedback</a>.</div>

## Submitting external evaluations with the SDK

The Agent Observability SDK provides the methods `LLMObs.submit_evaluation()` and `LLMObs.export_span()` to help your traced LLM application submit external evaluations to Agent Observability. See the [Python][3] or [Node.js][4] SDK documentation for more details.

<div class="alert alert-info">For building reusable, class-based evaluators with rich result metadata, see the <a href="/llm_observability/investigate/evaluations/evaluation_developer_guide/">Evaluator Developer Guide</a>.</div>

### Example

{{< code-block lang="python" >}}
from ddtrace.llmobs import LLMObs
from ddtrace.llmobs.decorators import llm

def my_harmfulness_eval(input: Any) -> float:
  score = ... # custom harmfulness evaluation logic

  return score

@llm(model_name="claude", name="invoke_llm", model_provider="anthropic")
def llm_call():
    completion = ... # user application logic to invoke LLM

    # joining an evaluation to a span via span ID and trace ID
    span_context = LLMObs.export_span(span=None)
    LLMObs.submit_evaluation(
        span = span_context,
        ml_app = "chatbot",
        label="harmfulness",
        metric_type="score", # can be score or categorical
        value=my_harmfulness_eval(completion),
        tags={"type": "custom"},
        timestamp_ms=1765990800016, # optional, unix timestamp in milliseconds
        assessment="pass", # optional, "pass" or "fail"
        reasoning="it makes sense", # optional, judge llm reasoning
    )
{{< /code-block >}}


## Submitting external evaluations with the API

You can use the evaluations API provided by Agent Observability to send evaluations associated with spans, traces, or sessions to Datadog. See the [Evaluations API][2] for more details on the API specifications. For building reusable evaluators, see the [Evaluator Developer Guide][5].

To submit evaluations for <a href="/llm_observability/instrument/otel_instrumentation">OpenTelemetry spans</a> directly to the Evaluations API, include the <code>source:otel</code> tag. To associate an evaluation with a span, format the IDs as follows:

- <code>trace_id</code>: Use the 32-character lowercase hexadecimal trace ID from OpenTelemetry as is, including any leading zeros.
- <code>span_id</code>: Convert the OpenTelemetry hexadecimal span ID to a decimal string, for example with <code>str(int(hex_span_id, 16))</code> in Python.

To join by span and trace ID, set `join_on.span` on the evaluation metric.

{{< code-block lang="json" >}}
{
  "join_on": {
    "span": {
      "span_id": "1311768467463790320",
      "trace_id": "0000a0c8e6a948a69d75bead2d872afe"
    }
  }
}
{{< /code-block >}}

### Example

This request joins the evaluation by tag.

{{< code-block lang="json" >}}
{
  "data": {
    "type": "evaluation_metric",
    "id": "456f4567-e89b-12d3-a456-426655440000",
    "attributes": {
      "metrics": [
        {
          "id": "cdfc4fc7-e2f6-4149-9c35-edc4bbf7b525",
          "join_on": {
            "tag": {
              "key": "msg_id",
              "value": "1123132"
            }
          },
          "ml_app": "weather-bot",
          "timestamp_ms": 1765990800016,
          "metric_type": "score",
          "label": "Accuracy",
          "score_value": 3,
          "tags": ["source:otel"],
          "assessment": "pass",
          "reasoning": "it makes sense"
        }
      ]
    }
  }
}
{{< /code-block >}}

## Supported evaluation frameworks

{{< whatsnext desc="Submit evaluations from these tools:" >}}
    {{< nextlink href="/llm_observability/investigate/evaluations/external_evaluations/deepeval" >}}DeepEval Evaluations{{< /nextlink >}}
    {{< nextlink href="/llm_observability/investigate/evaluations/external_evaluations/pydantic" >}}Pydantic Evaluations{{< /nextlink >}}
    {{< nextlink href="/llm_observability/investigate/evaluations/external_evaluations/nemo" >}}NeMo Evaluations{{< /nextlink >}}
{{< /whatsnext >}}

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /metrics/custom_metrics/#naming-custom-metrics
[2]: /llm_observability/setup/api/?tab=model#evaluations-api
[3]: /llm_observability/setup/sdk/python/#evaluations
[4]: /llm_observability/setup/sdk/nodejs/#evaluations
[5]: /llm_observability/investigate/evaluations/evaluation_developer_guide

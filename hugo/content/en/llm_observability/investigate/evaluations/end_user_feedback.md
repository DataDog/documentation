---
title: End-User Feedback
aliases:
- /llm_observability/evaluations/end_user_feedback/
- /llm_observability/configure/evaluations/end_user_feedback/
description: Submit end-user feedback to Agent Observability and connect it to spans, traces, sessions, or external entities.
further_reading:
    - link: '/llm_observability/instrument/api/#evaluations-api'
      tag: 'Documentation'
      text: 'Learn about the Evaluations API'
    - link: '/llm_observability/investigate/evaluations/external_evaluations'
      tag: 'Documentation'
      text: 'Learn about submitting external evaluations'
    - link: '/llm_observability/investigate/annotation_queues'
      tag: 'Documentation'
      text: 'Learn about Annotation Queues'
    - link: "https://www.datadoghq.com/blog/debug-and-evaluate-your-ai-app-from-your-coding-agent/"
      tag: "Blog"
      text: "Debug and evaluate your AI app from your coding agent with Datadog Agent Observability"
---

## Overview

End-user feedback captures input from users of your LLM application in Agent Observability. Examples include thumbs-up or thumbs-down ratings, whether a user accepted an agent's change, and free-text comments about a response.

Feedback is different from an evaluation. Use feedback for signals submitted by an end user. Use [external evaluations][1] for results produced by your own evaluator logic, where who submitted the evaluation is not relevant. Use [Annotation Queues][2] for structured review workflows run by your team.

Submitted feedback appears when viewing Agent Observability sessions, traces, or spans.

## Submit feedback

Submit feedback with the [Evaluations API][3] by setting `event_kind` to `feedback`.

Feedback events require:

- `event_kind: "feedback"`
- `submitter.id`, which identifies the user or agent that submitted the feedback
- Exactly one target field: `span_id`, `trace_id`, `session_id`, or `feedback_join_key`
- A value field that matches `metric_type`

Feedback events must not include `join_on`. If `eval_scope` is omitted, Datadog infers it from the target field. If `eval_scope` is provided, it must match the selected target.

### Target feedback

| Target | Field | Use when |
|--------|-------|----------|
| Span | `span_id` | The feedback applies to one span. |
| Trace | `trace_id` | The feedback applies to an entire trace. |
| Session | `session_id` | The feedback applies to an entire session. |
| External entity | `feedback_join_key` | The feedback applies to a customer-defined entity, such as an incident ID, report ID, task ID, or release check ID. |

### Use a feedback join key

Use `feedback_join_key` when feedback is not tied to a single span, trace, or session. First, enrich your spans with the `feedback_join_key` tag related to the external entity using the SDK's [Enriching spans][4] workflow or the [Spans API][5]. Then, submit feedback with the same `feedback_join_key`.

## Examples

### Submit thumbs-down feedback for a span

{{< code-block lang="json" >}}
{
  "data": {
    "type": "evaluation_metric",
    "attributes": {
      "metrics": [
        {
          "event_kind": "feedback",
          "span_id": "20245611112024561111",
          "ml_app": "weather-bot",
          "timestamp_ms": 1765990800016,
          "metric_type": "categorical",
          "label": "thumbs",
          "categorical_value": "down",
          "assessment": "fail",
          "submitter": {
            "id": "user-123",
            "type": "user"
          }
        }
      ]
    }
  }
}
{{< /code-block >}}

### Submit free-text feedback with a feedback join key

{{< code-block lang="json" >}}
{
  "data": {
    "type": "evaluation_metric",
    "attributes": {
      "metrics": [
        {
          "event_kind": "feedback",
          "feedback_join_key": "incident-123",
          "ml_app": "incident-agent",
          "timestamp_ms": 1765990800016,
          "metric_type": "text",
          "label": "user_comment",
          "text_value": "The investigation missed the customer impact.",
          "assessment": "fail",
          "submitter": {
            "id": "user-123",
            "type": "user"
          }
        }
      ]
    }
  }
}
{{< /code-block >}}

## Analyze feedback

Feedback is an event type within the LLM Observability data source, not a separate data source. To create a dashboard widget for feedback, create the widget as you would for an evaluation, select the **LLM Observability** data source, and filter to feedback events with `@event_kind:feedback`.

To build the widget with the Dashboards API or Terraform, set the event query `data_source` to `llm_observability` and use a search query like the following:

```
@event_type:eval-metric @event_kind:feedback @ml_app:<ML_APP_NAME>
```

To search and filter spans and traces by feedback, use the Trace Explorer. See [Feedback queries][6].

{{< img src="llm_observability/evaluations/feedback_widget_query.png" alt="The Datadog widget editor showing a count of all feedback." style="width:100%;" >}}

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /llm_observability/investigate/evaluations/external_evaluations
[2]: /llm_observability/investigate/annotation_queues
[3]: /llm_observability/instrument/api/#evaluations-api
[4]: /llm_observability/instrument/sdk/?tab=python#enriching-spans
[5]: /llm_observability/instrument/api/?tab=model#spans-api
[6]: /llm_observability/investigate/querying/#feedback-queries

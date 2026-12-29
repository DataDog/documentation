---
title: Evaluations
description: Learn how to configure Evaluators for your LLM application.
aliases:
    - /tracing/llm_observability/evaluations/
    - /llm_observability/configuration/
    - /llm_observability/evaluations/
    - /llm_observability/configure/evaluations/

further_reading:
  - link: https://www.datadoghq.com/blog/llm-prompt-tracking
    tag: Blog
    text: Track, compare, and optimize your LLM prompts with Datadog LLM Observability

---

## Overview

Agent Observability offers several ways to support evaluations. Evaluators can be configured by navigating to [{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Evaluators{{< /ui >}}][8].

### Evaluators provided by Datadog

[Evaluators provided by Datadog][16] check whether your agent completed the user's goal and the tasks it took on. Datadog runs them for you on your traces, with no setup and no LLM provider account.

### Custom LLM-as-a-judge evaluators

[Custom LLM-as-a-judge evaluators][1] allow you to define your own evaluation logic using natural language prompts. You can create custom evaluators to assess subjective or objective criteria (like tone, helpfulness, or factuality) and run them at scale across your traces and spans.

### LLM providers

Custom LLM-as-a-judge evaluators run on a model from an LLM provider account you connect. See [LLM Providers][16] for the supported providers and how to choose one.

### Code evaluators

[Code evaluators][15] run a JavaScript function you write on your spans, traces, or sessions instead of calling an LLM judge. Use them for checks with a definite answer, such as detecting empty tool results or matching keywords.

### Managed evaluators

Datadog builds and supports [managed evaluators][2] to support common use cases. You can enable and configure them within the Agent Observability application.

### Submit end-user feedback

[End-user feedback][13] lets you submit thumbs-up or thumbs-down ratings, accepted changes, free-text comments, and other user or agent feedback to Datadog. Feedback can be connected to spans, traces, sessions, or customer-defined entities with a feedback join key.

### Submit external evaluations

You can also submit [external evaluations][3] using Datadog's API. Use this approach when you have your own evaluation system but want to centralize evaluation results within Datadog.

### Building custom evaluators

For developers building custom evaluators, see the [Evaluator Developer Guide][10].

### Evaluation integrations

Datadog also supports integrations with some 3rd party evaluation frameworks, such as [NeMo][5].

### Annotation Queues

[Annotation Queues][11] provide a structured workflow for systematic human review of LLM traces.

### Sensitive Data Scanner integration

In addition to evaluating the input and output of LLM requests, agents, workflows, or the application, Agent Observability integrates with [Sensitive Data Scanner][6], which helps prevent data leakage by identifying and redacting any sensitive information. For a list of the out-of-the-box rules included with Sensitive Data Scanner, see [Library Rules][12].

### Security

{{< learning-center-callout header="Get real-time security guardrails for your AI apps and agents" btn_title="Join the preview" hide_image="true" btn_url="https://www.datadoghq.com/product-preview/ai-security/">}}
  AI Guard helps secure your AI apps and agents in real time against prompt injection, jailbreaking, tool misuse, and sensitive data exfiltration attacks. Try it today!
{{< /learning-center-callout >}}

### Permissions

[`Agent Observability Write` permissions][7] are necessary to configure evaluators.

To restrict an application's evaluator configs to specific teams or roles, see [Data Access Control in Agent Observability][14].

### Retrieving spans

Agent Observability offers an [Export API][9] that you can use to retrieve spans for running external evaluations. This helps circumvent the need to keep track of evaluation-relevant data at execution time.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
[2]: /llm_observability/investigate/evaluations/managed_evaluations
[3]: /llm_observability/investigate/evaluations/external_evaluations
[5]: /llm_observability/investigate/evaluations/external_evaluations/nemo
[6]: /security/sensitive_data_scanner/
[7]: /account_management/rbac/permissions/#llm-observability
[8]: https://app.datadoghq.com/llm/evaluations
[9]: /llm_observability/investigate/export_api
[10]: /llm_observability/investigate/evaluations/evaluation_developer_guide
[11]: /llm_observability/investigate/annotation_queues
[12]: /security/sensitive_data_scanner/scanning_rules/library_rules/
[13]: /llm_observability/investigate/evaluations/end_user_feedback
[14]: /llm_observability/data_governance/access_control/
[15]: /llm_observability/investigate/evaluations/code_evaluations
[16]: /llm_observability/investigate/evaluations/llm_providers

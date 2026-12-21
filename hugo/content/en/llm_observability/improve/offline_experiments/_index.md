---
title: Offline Experiments
description: An overview of the Agent Observability Offline Experiments feature.
aliases:
  - /llm_observability/improve/experiments/
  - /llm_observability/experiments_preview
  - /llm_observability/experiments/
further_reading:
  - link: /llm_observability/guide/offline_experiments
    tag: "Documentation"
    text: Set up and use Agent Observability Offline Experiments
  - link: "https://www.datadoghq.com/blog/llm-experiments/"
    tag: "Blog"
    text: "Create and monitor LLM experiments with Datadog"
  - link: https://www.datadoghq.com/blog/llm-otel-semantic-convention
    tag: Blog
    text: Datadog LLM Observability natively supports OpenTelemetry GenAI Semantic Conventions
  - link: "https://www.datadoghq.com/blog/manage-ai-cost-and-performance-with-datadog/"
    tag: "Blog"
    text: "Driving AI ROI: How Datadog connects cost, performance, and infrastructure so you can scale responsibly"
  - link: "https://www.datadoghq.com/blog/llm-observability-at-datadog-nlq"
    tag: "Blog"
    text: "How we cut our NLQ agent debugging time from hours to minutes with LLM Observability"
  - link: "https://www.datadoghq.com/blog/offline-llm-evaluations/"
    tag: "Blog"
    text: "Offline evaluation for AI agents: Best practices"
  - link: "https://www.datadoghq.com/blog/datadog-google-cloud-ai-stack/"
    tag: "Blog"
    text: "Evaluate, optimize, and secure your Google Cloud AI stack with Datadog"
  - link: "https://www.datadoghq.com/blog/llm-experimentation-autoresearch/"
    tag: "Blog"
    text: "How we made a SQL query optimization agent 59% more accurate using autoresearch and Agent Observability"
  - link: "https://www.datadoghq.com/blog/from-traces-to-experiments-a-loop-for-improving-ai-agents/"
    tag: "Blog"
    text: "From traces to experiments: A loop for improving AI agents"
  - link: "https://www.datadoghq.com/blog/cost-agent-observability/"
    tag: "Blog"
    text: "Optimize AI costs with Agent Observability"
  - link: "https://www.datadoghq.com/blog/fine-tuning-patterns-baseten/"
    tag: "Blog"
    text: "How we fine-tuned a faster model for Patterns on Baseten"
---

{{< img src="llm_observability/experiments/Experiments_LLMO.png" alt="Agent Observability, Experiment view. Heading: 'Comparing 6 offline experiments across 9 fields'. Line graph visualization charting the accuracy, correctness, duration, estimated cost, and other metrics of various offline experiments." style="width:100%;" >}}

Agent Observability [Offline Experiments][1] supports the entire lifecycle of building LLM applications and agents. It helps you understand how changes to prompts, models, providers, or system architecture affect performance. With this feature, you can:

- Create and version datasets
- Run and manage offline experiments
- Compare results to evaluate impact

{{< youtube id="8Ofb9215Xzw" title="Can a Cheaper LLM Deliver the Same Quality? Test with Datadog Agent Observability" >}}
<br/>

## Set up offline experiments

Follow the [Set Up and Use Agent Observability Offline Experiments][3] guide to install the SDK, configure credentials, create datasets, define tasks and evaluators, run offline experiments, and review results.

## Cookbooks

For in-depth examples of what you can do with Offline Experiments, see Datadog's provided [Jupyter notebooks][2].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/testing/experiments
[2]: https://github.com/DataDog/llm-observability/tree/main/experiments/notebooks
[3]: /llm_observability/guide/offline_experiments/

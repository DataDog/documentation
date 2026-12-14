---
title: AI Impact
description: "Measure the impact of AI coding agents and review agents on your software delivery performance."
aliases:
- /dora_metrics/ai-impact/
- /dora_metrics/ai_impact/
further_reading:
- link: '/delivery_performance/ai_impact/setup'
  tag: 'Documentation'
  text: 'Set up AI Impact' 
- link: '/delivery_performance/dora_metrics/'
  tag: 'Documentation'
  text: 'Learn about DORA Metrics'
- link: '/delivery_performance/dora_metrics/setup/'
  tag: 'Documentation'
  text: 'Set up DORA Metrics'
- link: '/delivery_performance/dora_metrics/calculation/'
  tag: 'Documentation'
  text: 'Learn how DORA metrics are calculated'
- link: "https://www.datadoghq.com/blog/devex-measurement-pitfalls-ai-era/"
  tag: "Blog"
  text: "5 pitfalls to avoid when measuring developer experience in the AI era"
- link: "https://www.datadoghq.com/blog/ai-impact/"
  tag: "Blog"
  text: "Measure the real impact of AI coding tools on software delivery with Datadog AI Impact"
- link: "https://www.datadoghq.com/blog/how-to-measure-developer-experience-in-the-ai-era/"
  tag: "Blog"
  text: "How to measure developer experience in the AI era"
---

{{< callout url="#" btn_hidden="true" header="Join the Preview!" >}}
AI Impact is available to all Datadog customers in Preview.
{{< /callout >}}

AI Impact measures how AI coding tools affect your software delivery performance. Engineering leaders can use it to compare outcomes for work that involves AI tools against other work, and to compare tools against each other to inform adoption and standardization decisions.

AI Impact covers the following types of AI tools:

- **Coding assistants** help a developer write code.
- **Review agents** review pull requests (PRs).
- **Autonomous agents** create pull requests on their own.

Datadog detects AI contribution from several types of sources. Sources include co-author patterns in commit metadata, provider integrations, pull request labels, mapping rules, and data you send yourself. For details on how each type of tool is detected, see [How AI detection works][3].

AI Impact shows two views:

- [{{< ui >}}Coding Agents{{< /ui >}}](#coding-agents) compares the delivery outcomes of coding assistants and autonomous agents.
- [{{< ui >}}Review Agents{{< /ui >}}](#review-agents) shows how much of your review activity involves AI review agents and how that affects delivery outcomes.

<div class="alert alert-info">AI Impact shows correlation, not causation. Differences in outcomes compare work that involves AI tools with other work, and do not prove that an AI tool caused them.</div>

## Getting started

Datadog detects some AI activity automatically after [DORA Metrics][1] is set up with deployment, commit, and pull request data. AI tools may be identified through co-author signatures, review comments, and other author information in commits that commonly indicate AI involvement. To more completely capture AI activity in your organization, see [Set Up AI Impact][2] to configure sources and mapping rules that identify your specific AI tools and their contributions.

## Coding Agents

The {{< ui >}}Coding Agents{{< /ui >}} view includes both coding assistants and autonomous agents. It shows how widely each tool is adopted and compares the impact of the tools side by side. The same impact metrics apply to both types of tools.

For more on how Datadog detects coding assistants and autonomous agents, see [How AI detection works][3].

{{< img src="/delivery_performance/ai_impact/coding-agents.png" alt="Coding Agents view showing the impact of coding assistants and autonomous agents" >}}

### Overview cards

The overview cards at the top of the {{< ui >}}Coding Agents{{< /ui >}} view summarize the usage and delivery impact of your most adopted coding tools. Each card shows a headline metric, how the top two tools compare, and a summary of the supporting metrics. Click a card to display its details.

| Card | Description |
|------|-------------|
| {{< ui >}}Adoption{{< /ui >}} | The percentage of PRs that involve each tool, and how adoption changed since the previous period. |
| {{< ui >}}Impact on Throughput{{< /ui >}} | PRs per day per user for each tool, with a summary of related velocity differences. |
| {{< ui >}}Impact on Quality{{< /ui >}} | The change failure rate for each tool, with a summary of related quality differences. |

### Compare impact of coding agents

The {{< ui >}}Compare impact across any dimensions{{< /ui >}} table compares coding agents and groups results by a dimension you choose—such as AI tools, LLM models, teams, or repositories—so you can see where coding agents have the most effect.

Use the {{< ui >}}Group by{{< /ui >}} dropdown to select the dimension you want to analyze. Some dimensions allow you to select additional options for comparison.

#### Impact metrics

Impact metrics compare PRs, deployments, and authors that involve AI with those that do not.

| Metric | Definition |
|--------|------------|
| AI-assisted PRs | PRs containing at least one AI-assisted commit, divided by total PRs. |
| PR Throughput | Number of PRs deployed per user per day for AI-assisted authors compared to non-assisted authors. |
| PR Cycle Time | Median time from a PR's first commit to merge for AI-assisted PRs compared to non-assisted PRs. |
| Change Failure Rate | Failure rate weighted by the proportion of AI-assisted commits in each deployment, compared to the weighted rate for non-assisted commits. For example, if a failed deployment has 3 out of 10 commits assisted by AI, only 30% of that failure is attributed to AI. |
| Recovery Time | Median recovery time of failed deployments containing AI-assisted commits compared to deployments without. |
| PR Size | Size of AI-assisted PRs compared to non-assisted PRs. Requires GitHub. |
| CI Failures | CI failures for AI-assisted PRs compared to non-assisted PRs. Requires CI Visibility. |
| Time CI Broken | Total time CI remained in a failing state across the commits of AI-assisted PRs compared to non-assisted PRs. Requires CI Visibility. |
| New Flaky Tests per PR | New flaky tests introduced per AI-assisted PR compared to non-assisted PRs. Requires Test Optimization. |
| Patch Coverage | Percentage of new or modified lines covered by tests in AI-assisted PRs compared to non-assisted PRs. Requires Code Coverage. |

<!-- Open question for PM review: confirm the definitions of PR Size (unit: lines changed, files changed, or both), CI Failures, and New Flaky Tests per PR, and the product each requires. Related PR fields are listed in /delivery_performance/dora_metrics/data_collected/#pull-request-fields. -->

For the fields behind PR size, CI, and coverage metrics, see [Data Collected][4].

<div class="alert alert-info">Change Failure Rate only includes deployments linked to code changes. Configuration-only or infrastructure deployments are excluded to help the comparison reflect the impact of AI on code-related failures. This differs from standard DORA Change Failure Rate, which counts all deployment types.</div>

<div class="alert alert-info">For GitHub only, PR-level metrics exclude PRs whose commits are entirely bot-authored. This keeps automated activity out of the non-AI baseline.</div>

## Review Agents

The {{< ui >}}Review Agents{{< /ui >}} view shows how much of your review activity involves review agents and how those reviews relate to delivery outcomes. Use it to see which review agents give useful feedback and which add noise, so you can decide which agents to keep or roll out more broadly. To compare agents, look at how often developers address their findings, how their reviews relate to change failure rate, and how much human review effort remains.

Use the view to answer questions such as:

- What share of PRs does a review agent review?
- How many of an agent's findings do developers act on?
- Do PRs reviewed by agents have fewer change failures or take less human review effort?

{{< img src="/delivery_performance/ai_impact/review-agents.png" alt="Review Agents view showing the impact of review agents on PRs" style="width:100%;" >}}

### Overview cards

The overview cards at the top of the {{< ui >}}Review Agents{{< /ui >}} view summarize adoption and how review agents relate to change failures and human review effort. Click a card to expand its details.

| Card | What it shows |
|------|---------------|
| {{< ui >}}Adoption{{< /ui >}} | The share of PRs reviewed by any review agent. |
| {{< ui >}}Impact on Change Failures{{< /ui >}} | The change failure rate of PRs reviewed by review agents compared to PRs that were not. |
| {{< ui >}}Impact on Human Review Load{{< /ui >}} | How review agents affect the number of reviewer comments and the time humans spend reviewing, compared to PRs that were not reviewed by agents. |

<!-- Open question for PM review: confirm the exact comparison and denominators for the Impact on Human Review Load card (comments and review time per PR?). -->

### Adoption details and per-agent breakdowns

Expand the {{< ui >}}Adoption{{< /ui >}} card to display {{< ui >}}Adoption Details{{< /ui >}}, which breaks adoption down by review agent, so you can see which agents review the most PRs and how many of their findings developers address.

<!-- Open question for PM review: confirm the definition of "findings addressed" (denominator: findings posted by the agent? what counts as addressing one?) and the timing semantics for human review time. -->

### Compare impact of review agents

The {{< ui >}}Compare impact across any dimensions{{< /ui >}} table compares review agents and groups results by a dimension you choose—such as team, service, or repository—so you can see where review agents have the most effect.

Use the {{< ui >}}Group by{{< /ui >}} dropdown to select the dimension you want to analyze. Within the table, expand a row to display detailed metrics for each review agent within that grouping.

{{< img src="/delivery_performance/ai_impact/review-agents-compare-impact-expand.png" alt="Compare impact table with expanded row showing detailed metrics for each review agent" style="width:100%;" >}}

### Metric availability by source control management system

Some metrics depend on data that is available only from GitHub.

| Metric | GitHub | Other supported SCMs |
|--------|--------|----------------------|
| PRs reviewed | Available | Available |
| Findings addressed | Available | Not available |
| Change failure rate | Available | Available |
| Reviewer comments | Available | Not available |
| Review time / human review time | Available | Available |

### How Datadog detects reviewed PRs

Datadog automatically detects common review agents. To track a custom review agent, define a mapping rule that matches the author login of its review comments or GitHub reactions.

Detection differs by source control management (SCM) system:

- **GitHub:** A PR counts as reviewed when a review agent leaves a thumbs-up reaction on the PR or on a review comment, or leaves a review comment.
- **Other supported SCMs:** A PR counts as reviewed only when a review agent leaves a review comment.

Datadog attributes a review to a named agent when a mapping rule matches the review author. To define these rules, see [Set up review agents][5].

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /delivery_performance/dora_metrics/setup/
[2]: /delivery_performance/ai_impact/setup/
[3]: /delivery_performance/ai_impact/setup/#how-ai-detection-works
[4]: /delivery_performance/dora_metrics/data_collected/#pull-request-fields
[5]: /delivery_performance/ai_impact/setup/#set-up-review-agents

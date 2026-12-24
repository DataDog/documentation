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

AI Impact measures how AI coding tools affect your software delivery performance. Engineering leaders can compare outcomes for work that involves AI tools against other work, and compare tools against each other to guide adoption and standardization decisions. Break down impact by repository, team, service, and more.

<div class="alert alert-info">AI Impact shows correlation, not causation. A difference in outcomes between work that involves AI tools and other work does not prove that an AI tool caused the difference.</div>

## Getting started

Datadog detects some AI activity automatically after [DORA Metrics][1] is set up with deployment, commit, and pull request data. AI tools may be identified through co-author signatures, review comments, and other author information in commits that commonly indicate AI involvement. To more completely capture AI activity in your organization, see [Set Up AI Impact][2] to configure sources and mapping rules that identify your specific AI tools and their contributions.

## Coding Agents

The {{< ui >}}Coding Agents{{< /ui >}} view covers coding assistants, which help a developer write code, and autonomous agents, which create pull requests (PRs) on their own. It shows how widely each tool is adopted and compares the impact of the tools on your delivery outcomes. The same impact metrics apply to both coding assistants and autonomous agents. Group results by a dimension such as AI tools, LLMs, teams, or repositories.

{{< img src="/delivery_performance/ai_impact/coding-agents.png" alt="Coding Agents view showing the impact of coding assistants and autonomous agents" >}}

### Impact metrics for coding agents

Impact metrics compare PRs, deployments, and authors that involve AI with those that do not.

| Metric | Definition |
|--------|------------|
| AI-assisted PRs | PRs containing at least one AI-assisted commit, divided by total PRs. |
| PR Throughput | Number of PRs deployed per user per day for AI-assisted authors compared to non-assisted authors. |
| PR Cycle Time | Median time to merge for AI-assisted PRs compared to non-assisted PRs. The clock starts at the PR's first commit or when the PR was created, whichever is earlier. |
| Change Failure Rate | Failure rate weighted by the proportion of AI-assisted commits in each deployment, compared to the weighted rate for non-assisted commits. For example, if a failed deployment has 3 out of 10 commits assisted by AI, only 30% of that failure is attributed to AI. |
| Recovery Time | Median recovery time of failed deployments containing AI-assisted commits compared to deployments without. |
| PR Size (GitHub only) | Average lines changed per PR for AI-assisted PRs compared to non-assisted PRs. |
| CI Failure Rate | Percentage of CI jobs that fail for AI-assisted PRs compared to non-assisted PRs. Requires CI Visibility. |
| Time CI Broken | Total time CI remained in a failing state across the commits of AI-assisted PRs compared to non-assisted PRs. Requires CI Visibility. |
| New Flaky Test Rate | Percentage of AI-assisted PRs that introduce at least one new flaky test compared to non-assisted PRs. Requires Test Optimization. |
| Patch Coverage | Median percentage of changed lines covered by tests in AI-assisted PRs compared to non-assisted PRs. Requires Code Coverage. |

For the fields that determine PR size, CI, and coverage metrics, see [Data Collected][4].

<div class="alert alert-info">Change Failure Rate only includes deployments linked to code changes. Configuration-only or infrastructure deployments are excluded to help the comparison reflect the impact of AI on code-related failures. This differs from standard DORA Change Failure Rate, which counts all deployment types.</div>

<div class="alert alert-info">For GitHub only, PR-level metrics exclude PRs whose commits are entirely bot-authored. This keeps automated activity out of the non-AI baseline.</div>

### How detection works for coding agents

Datadog detects some AI activity automatically after [DORA Metrics][1] is set up. Sources include co-author patterns in commit metadata, provider integrations, pull request labels, mapping rules, and data you send yourself. For details on how Datadog detects coding assistants and autonomous agents, see [How AI detection works][3].

## Review Agents

The {{< ui >}}Review Agents{{< /ui >}} view covers review agents, which review PRs. Use it to see which agents give useful feedback, so you can decide which to keep or roll out more broadly. Compare how often developers address each agent's findings, how its reviews relate to change failure rate, and how much human review effort remains.

{{< img src="/delivery_performance/ai_impact/review-agents.png" alt="Review Agents view showing the impact of review agents on PRs" style="width:100%;" >}}

### Impact metrics for review agents

Impact metrics compare PRs reviewed by review agents with PRs that aren't reviewed by agents. Some metrics depend on data available only from GitHub, while others are available for all supported Git providers.

| Metric | Definition | Availability |
|--------|------------|--------------|
| PRs Reviewed by Agents | The number and percentage of PRs that a review agent reviews. | All providers |
| PRs with Findings | The number and percentage of reviewed PRs where the agent left at least one finding. | GitHub only |
| Findings Addressed | The number and percentage of an agent's suggested changes that developers address. A suggestion counts as addressed when the code it points to changes afterward, which makes GitHub mark it as **Outdated**. | GitHub only |
| Change Failure Rate | The change failure rate of PRs reviewed by review agents compared to PRs without review agents. | All providers |
| Reviewer Comments | The average number of comments that human reviewers leave on PRs reviewed by review agents, compared to PRs without review agents. | GitHub only |
| Review Time | The median time from when a PR is marked ready for review to when it's approved, compared to PRs without review agents. | All providers |

### How detection works for review agents

Datadog automatically detects common review agents. On GitHub, a PR counts as reviewed when a review agent leaves a thumbs-up reaction on the PR or on a review comment, or leaves a review comment. On other supported Git providers, the agent must leave a review comment. To track a custom review agent, define a mapping rule that matches the author login of its review comments or GitHub reactions. See [Set up review agents][5].

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /delivery_performance/dora_metrics/setup/
[2]: /delivery_performance/ai_impact/setup/
[3]: /delivery_performance/ai_impact/setup/#how-ai-detection-works
[4]: /delivery_performance/dora_metrics/data_collected/#pull-request-fields
[5]: /delivery_performance/ai_impact/setup/#set-up-review-agents

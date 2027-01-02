---
title: Bits Code
aliases:
- /bits_ai/bits_ai_dev_agent/
further_reading:
  - link: "/account_management/billing/ai_credits/"
    tag: "Documentation"
    text: "AI Credits"
  - link: "https://learn.datadoghq.com/courses/apm-error-tracking-bits-code"
    tag: "Learning Center"
    text: "APM Error Tracking with Bits Code"
  - link: "https://www.datadoghq.com/blog/bits-ai-dev-agent/"
    tag: "Blog"
    text: "Automatically identify issues and generate fixes with Bits Code"
  - link: "https://www.datadoghq.com/blog/bitsai-dev-agent-code-security"
    tag: "Blog"
    text: "Introducing Bits Code for Code Security"
  - link: "https://www.datadoghq.com/blog/agentic-tracking-plans-product-analytics/"
    tag: "Blog"
    text: "Ship features faster with full product telemetry using Agentic Tracking Plans"
---

## Overview

Bits Code is a generative AI coding assistant that uses Datadog observability data to automatically diagnose and fix issues in your code. It integrates with [source code providers](#supported-source-code-providers) to create production-ready pull or merge requests, then iterates on changes using CI logs and developer feedback. 

You can work with Bits Code in Datadog (including in the [Datadog Mobile App][45]) or in a [Slack code channel][40].

{{< img src="bits_ai/dev_agent/sessions_overview.png" alt="A tab titled 'Sessions' shows a text field with suggestions underneath" style="width:100%;" >}}

Each time Bits Code investigates an issue or generates a fix, it creates a [session](#sessions), which captures the agent's analysis, actions, and any resulting code changes across supported Datadog products. Set up [automations][28] to have Bits Code run sessions on a schedule or in response to signals from other Datadog products, such as a new APM Recommendation or flaky test.

To get started with Bits Code, [set up a source code integration][6] and complete any additional configuration. Then, [start your first session](#start-a-session).

Learn how your Bits Code usage is billed on [AI Credits][27].

## Sessions
A session captures a segment of work with Bits Code, including its analysis and code changes. Start, view, and manage your sessions at {{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Bits Code{{< /ui >}} > [{{< ui >}}Sessions{{< /ui >}}][7].

{{< img src="bits_ai/dev_agent/code_fix.png" alt="A session showing a Bits AI summary and task list on the left and a code diff on the right" style="width:100%;" >}}

### Start a session
After [completing setup][6], do one of the following to start a Bits Code session:
- Enter a freeform prompt at [{{< ui >}}Sessions{{< /ui >}}][7]: enter a custom prompt or generate one by clicking a suggested prompt card
- Invoke Bits Code in a [supported Datadog product](#supported-datadog-products)
- Set up a Bits Code [automation][28]
- Invoke the {{< ui >}}Create code session{{< /ui >}} action from the [Action Catalog][42], for example, in a workflow in [Workflow Automation][43] or an app in [App Builder][44]
- In Slack, ask [Bits Chat][16] (with `@Datadog`) to make a code change, which hands off the task to Bits Code and creates a [code channel][40]

A session can also be created when another Bits AI agent (like [Bits Chat][16] or [Bits Investigation][17]) hands off a coding task to Bits Code.

### Session visibility

Bits Code sessions are shared across your Datadog organization by default. Anyone in your organization can open a session to review its analysis, actions, and code changes—or continue working with Bits Code in it. This makes it easy to share context and pick up a teammate's in-progress work.

### View and manage sessions
On [{{< ui >}}Sessions{{< /ui >}}][7], the {{< ui >}}My Sessions{{< /ui >}} panel shows the sessions you're involved in. A session appears here if you initiated it or interacted with it in some way, like participating in the conversation or creating an associated PR or MR. {{< ui >}}My Sessions{{< /ui >}} is a personalized view, not a privacy boundary—that is, other members of your organization can still access these sessions.

Click a session to view its details and continue working with Bits Code. To remove a session from your {{< ui >}}My Sessions{{< /ui >}} list, click one of the following:
- <i class="icon-eye-slashed-wui"></i> ({{< ui >}}Unwatch session{{< /ui >}}): removes the session from your own {{< ui >}}My Sessions{{< /ui >}} list only. Other users are not affected.
- <i class="icon-archive-wui"></i> ({{< ui >}}Archive for everyone{{< /ui >}}): archives the session for all users in your organization.

### Comment on code changes
To give Bits Code feedback on specific code, select a line or a range of lines in a session's code diff, then click ({{< ui >}}Add comment{{< /ui >}}). Enter your comment in the {{< ui >}}Request a change{{< /ui >}} field.

Adding a comment appends the file path, line or line range, code snippet, and your comment to the draft in the session's chat input, along with any text you've already typed. Review the draft, then send it to Bits Code as a regular message. You can add comments while Bits Code is still running, which lets you prepare feedback without waiting for the run to finish. Commenting isn't available in read-only views of a session.

## Supported source code providers
Bits Code supports the following source code providers:
- **GitHub**: GitHub.com, [GitHub Enterprise Cloud][30], [GitHub Enterprise Cloud with data residency][31], and [GitHub Enterprise Server][38].
- **GitLab**: GitLab.com and GitLab Self-Managed.
- **Azure DevOps Cloud**: [dev.azure.com and *.visualstudio.com][39].
- **Bitbucket**: Bitbucket.org with a [Premium plan][41].

The following plans are not supported:
- **Azure DevOps Server**: On-premises instances are not supported by Bits Code or Datadog [Source Code Integration][37].
- **Bitbucket**: Data Center and Server on-premises deployments are not supported by Bits Code or Datadog [Source Code Integration][37].

## Supported Datadog products

Bits Code can suggest code improvements within several Datadog products, including the following:

| Product                   | Capabilities                                                       |
|---------------------------|--------------------------------------------------------------------|
| [APM][20]                 | Proposes code changes for relevant [APM Recommendations][21]|
| [Bits Investigation][17]         | Generates code remediations based on Bits Investigations |
| [Bits Chat][16]   | Suggests code changes arising from Bits Chat conversations |
| [Cloud Cost][22]          | Generates code changes for [Cloud Cost Recommendations][23] |
| [Cloud Security][34]      | Remediates [misconfiguration findings][35] in the IaC that defines the affected resource |
| [Error Tracking][1]       | Diagnoses issues and generates code fixes on-demand or autonomously |
| [Code Security][2]        | Remediates [SAST vulnerabilities][15], [IaC vulnerabilities][25], and [SCA vulnerabilities][26] (individually or in bulk)  |
| [Test Optimization][4]    | Provides code fixes for [flaky tests][24] and verifies that tests remain stable  |
| [Continuous Profiler][3]  | Provides code changes for [Automated Analysis][10] insights   |
| [Containers][12]          | Provides code changes for [Kubernetes Remediations][13]  |
| [Sensitive Data Scanner][36] | Generates code fixes for logs causing sensitive data leaks |

## Key capabilities 

### Code fixes and optimizations surfaced by Datadog products

Across [supported Datadog products](#supported-datadog-products), use Bits Code to implement optimizations and fixes—for example, [Cloud Cost Recommendations][23], [Error Tracking][1] issues, and [SAST vulnerabilities][15]. In certain products, [Bits Chat][16] explores and investigates issues, then hands off its findings to Bits Code to implement a code change.

{{< img src="bits_ai/dev_agent/fix_with_bits.png" alt="A button labeled with the text 'Fix with Bits.'" style="width:25%" >}}

You can manually prompt Bits Code to implement changes for a certain finding, or configure an [automation][28] so that it does so autonomously. 

### General coding tasks

Use the freeform prompt field at [{{< ui >}}Sessions{{< /ui >}}][7] to work with Bits Code on general coding tasks.

### Multi-repository sessions

A single Bits Code session can read code from multiple repositories to investigate issues across codebases. Bits Code adds repositories to the session as the task requires, and you can name specific repositories in your prompt. Bits Code can read only repositories that are accessible through your [source code integration][6].

### Automations

[Automations][28] run Bits Code sessions automatically, on a schedule or in response to signals from Datadog products like Error Tracking, APM, or Code Security. After a session completes, Bits Code delivers the results as a pull or merge request (optionally in draft mode) or a Slack notification.

You can build automations from triggers (a product finding, a custom prompt, a schedule, or a combination) and configure one or more outputs. Datadog-provided templates are also available to help you get started. Create and manage automations at {{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Bits Code{{< /ui >}} > [{{< ui >}}Automations{{< /ui >}}][29].

### Custom agent skills and instructions

Bits Code can use custom skills defined in your repository. It discovers skills formatted like `<skill-name>/SKILL.md` in `.claude/skills/`, `.codex/skills/`, and `.gemini/skills/` directories. Skills should contain YAML `name` and `description` frontmatter keys.

Bits Code automatically invokes appropriate skills based on their `name` and `description` values, and you can encourage use by mentioning skills in your [custom instructions file][33]. You can also prompt Bits Code to use a certain skill directly.

Bits Code also [ingests custom instructions][33] defined in your repository and Bits Code settings.

### Code channels in Slack

When you ask [Bits Chat][16] in Slack to make a code change, Bits Code creates a dedicated [code channel][40] for that task. In the code channel, you and your team can steer the agent, view a diff of proposed changes, and open a pull or merge request.

### Bits Code on mobile

Start and monitor Bits Code sessions from the [Datadog Mobile App][45]. Track a session's progress, see when Bits Code needs your input, and take action without returning to your computer.

### Pull or merge request collaboration

Bits Code integrates with [source code providers](#supported-source-code-providers) to:
- Create pull or merge requests, generating titles and descriptions based on your repository's pull or merge request template
- Iterate on pull or merge requests in response to comments on GitHub, GitLab, and Azure DevOps: mention `@Datadog` in a comment to ask Bits Code for updates
- Monitor CI logs and pull or merge request state to fix failures and merge blockers

While Bits Code works on your request, it keeps a single status comment up to date on the pull or merge request. The comment shows the state of the run and the actions and links available to you, including a link to the Datadog session when the request is backed by one. When CI Auto-fix is available, the comment also shows its status and controls to fix failing CI checks.

Bits Code never auto-merges PRs or MRs. See all the PRs or MRs that Bits Code is working on in {{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Bits Code{{< /ui >}} > [{{< ui >}}Sessions{{< /ui >}}][7].

## Limitations

- Bits Code is an AI product, which means it can make mistakes. Use best practices when reviewing and testing agent-generated code.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /error_tracking
[2]: /security/code_security
[3]: /profiler/
[4]: /tests/
[5]: https://app.datadoghq.com/integrations/github
[6]: /bits_ai/bits_code/setup/
[7]: https://app.datadoghq.com/code
[8]: /bits_ai/bits_investigation/
[10]: /profiler/automated_analysis/
[12]: /containers/
[13]: /containers/bits_ai_kubernetes_remediation
[15]: /security/code_security/static_analysis/ai_enhanced_sast/#remediation
[16]: /bits_ai/bits_chat/
[17]: /bits_ai/bits_investigation/
[20]: /tracing/
[21]: /tracing/recommendations/
[22]: /cloud_cost_management/
[23]: /cloud_cost_management/recommendations
[24]: /tests/flaky_management#bits-ai-powered-flaky-test-fixes
[25]: /security/code_security/iac_security/
[26]: /security/code_security/software_composition_analysis/
[27]: /account_management/billing/ai_credits/
[28]: /bits_ai/bits_code/automations/
[29]: https://app.datadoghq.com/code/automations
[34]: /security/cloud_security_management/
[35]: /security/cloud_security_management/review_remediate/remediate_with_ai/
[36]: /security/sensitive_data_scanner/
[30]: https://docs.github.com/en/enterprise-cloud@latest/admin/overview/about-github-enterprise-cloud
[31]: https://docs.github.com/en/enterprise-cloud@latest/admin/overview/about-github-enterprise-cloud#about-data-residency
[32]: https://docs.gitlab.com/subscriptions/gitlab_dedicated/
[33]: /bits_ai/bits_code/setup/#configure-custom-instructions
[37]: /source_code/source-code-management#source-code-management-providers
[38]: https://docs.github.com/en/enterprise-server@3.17/admin/overview/about-github-enterprise-server
[39]: https://learn.microsoft.com/en-us/azure/devops/?view=azure-devops
[40]: /bits_ai/bits_code/slack_code_channels/
[41]: https://bitbucket.org/product/premium
[42]: /actions/actions_catalog/
[43]: /actions/workflows/
[44]: /actions/app_builder/
[45]: /mobile/#bits-code

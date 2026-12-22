---
title: Infrastructure as Code (IaC) Security
aliases:
  - /security/cloud_security_management/iac_scanning/
further_reading:
  - link: "/security/code_security/iac_security/setup"
    tag: "Documentation"
    text: "Set up IaC Security"
  - link: "/security/code_security/iac_security/configuration"
    tag: "Documentation"
    text: "Configure IaC Security"
  - link: "/security/code_security/iac_security/iac_rules/"
    tag: "Documentation"
    text: "IaC Security Rules"
  - link: "/security/code_security/iac_security/custom_rules/"
    tag: "Documentation"
    text: "IaC Custom Rules"
  - link: "/pr_gates/"
    tag: "Documentation"
    text: "PR Gates"
  - link: "https://www.datadoghq.com/blog/datadog-iac-security/"
    tag: "Blog"
    text: "Prevent cloud misconfigurations from reaching production with Datadog IaC Security"
  - link: https://www.datadoghq.com/blog/code-security-secret-scanning
    tag: Blog
    text: Detect and block exposed credentials with Datadog Secret Scanning
  - link: "https://www.datadoghq.com/blog/github-actions-iac-security/"
    tag: "Blog"
    text: "Spotting CI/CD misconfigurations before the bots do: Securing GitHub Actions with Datadog IaC Security"
  - link: "https://www.datadoghq.com/blog/pqc-transition/"
    tag: "Blog"
    text: "Managing your post-quantum cryptography transition"
---

Datadog Infrastructure as Code (IaC) Security detects misconfigurations in IaC configurations before they're deployed. It flags issues such as missing encryption or overly permissive access in files stored in your connected GitHub, GitLab, or Azure DevOps repositories. For more information, see [IaC Security Rules][13].

{{< img src="/security/infrastructure_as_code/iac_misconfiguration_side_panel.png" alt="IaC misconfiguration side panel showing details for the high severity IMDSv1 Enabled issue, including a security summary, code snippet, detection timestamps, and remediation steps." width="100%">}}

## How it works

IaC Security integrates with your repositories to continuously scan for misconfigurations, and scans every commit across all branches for each configured repository. When violations are detected, findings are surfaced and linked to the relevant repository, branch, and file path. This helps you identify, prioritize, and fix misconfigurations directly at the source.

## Key capabilities

### Review and fix violations in pull requests

When a pull request includes infrastructure-as-code changes, Datadog adds inline comments to flag any violations. Where applicable, it also suggests code fixes that can be applied directly in the pull request. You can also open a new pull request from Datadog to remediate a finding. For more information, see [Pull Request Comments][5].

### Fix with Cursor
You can hand off remediation for an IaC finding to an AI coding agent such as Cursor.

1. On the [Code Security Vulnerabilities][3] page, click a finding to open its side panel.
2. In the {{< ui >}}Next Steps{{< /ui >}} > {{< ui >}}Remediation{{< /ui >}} section, click {{< ui >}}Remediate with AI{{< /ui >}}.
3. Select the {{< ui >}}Coding agent{{< /ui >}} tab.
4. Under {{< ui >}}Generate your fix directly from Claude Code, Codex, or Cursor{{< /ui >}}, click {{< ui >}}Open{{< /ui >}} next to {{< ui >}}Fix with Cursor{{< /ui >}}. Datadog opens Cursor with a tailored remediation prompt for the misconfiguration.

To use a different agent, click {{< ui >}}Copy{{< /ui >}} next to {{< ui >}}Copy fix prompt{{< /ui >}} and paste the prompt into the agent of your choice.

To handle the Cursor deep link, install the [Datadog extension for VS Code and Cursor](/ide_plugins/vscode/?tab=cursor).

{{< img src="code_security/iac_security/fix-with-cursor.png" alt="The Remediate with AI dialog with the Coding agent tab selected, showing Fix with Cursor and Copy fix prompt options" style="width:100%;" >}}

### Automatically block risky changes with PR Gates

Use [PR Gates][11] to enforce security standards on infrastructure-as-code changes before they're merged. Datadog scans the IaC changes in each pull request, identifies any vulnerabilities above your configured severity threshold, and reports a pass or fail status to GitHub or Azure DevOps.

By default, checks are informational, but you can make them blocking in GitHub or Azure DevOps to prevent merging when critical issues are detected. For setup instructions, see [Set up PR Gate Rules][12].

### View and filter findings

After setting up IaC Security, each commit to a scanned repository triggers a scan. Findings are summarized on the [Code Security Vulnerabilities][3] page and grouped per repository on the [Code Security Repositories][6] page.

Use filters to narrow results by:

- Severity
- Status (open, muted, fixed)
- Resource type
- Cloud provider
- File path
- Team
- Repository

Click any finding to open a side panel that shows:

- {{< ui >}}Details{{< /ui >}}: A description and the relevant code that triggered the finding. (To view code snippets, [install the GitHub App][9].)
- {{< ui >}}Remediation{{< /ui >}}: If available, suggested code fixes are provided for findings that support remediation.

### Prioritize misconfigurations with runtime context

IaC Security findings show the services that each finding maps to and the runtime risks those services carry, such as {{< ui >}}In Production{{< /ui >}} and {{< ui >}}Exposed to Attacks{{< /ui >}}. A mapping means that the IaC file is in the mapped service's repository or deployment files. It does not confirm that the misconfiguration is present in the running service. Use the {{< ui >}}Risks{{< /ui >}} facets to focus on findings mapped to live, exposed services. For more information, see [Prioritize Findings with Runtime Context][15].

### Create Jira tickets from findings

You can create a bidirectional Jira ticket directly from any finding to track and remediate issues in your existing workflows. Ticket status remains synced between Datadog and Jira. For more information, see [Bidirectional ticket syncing with Jira][4].

### Mute findings

To suppress a finding, click {{< ui >}}Mute{{< /ui >}} in the finding details panel. This opens a workflow where you can [create a Muting Rule][10] for context-aware filtering by tag values (for example, by `service` or `environment`). Muting a finding hides it and excludes it from reports.

To restore a muted finding, click {{< ui >}}Unmute{{< /ui >}} in the details panel. You can also use the {{< ui >}}Status{{< /ui >}} filter on the [Code Security Vulnerabilities][3] page to review muted findings.

### Exclude specific rules, files, or resources

You can configure exclusions to prevent certain findings from appearing in scan results. Exclusions can be based on rule ID, file path, resource type, severity, or tag.

Exclusions are managed through a configuration file or inline comments in your IaC code. For supported formats and usage examples, see [Configure IaC Security][7].

## Next steps

1. [Set up IaC Security][1] in your environment.
2. Configure [IaC Security][2] to reduce false positives or ignore expected results.
3. Review and triage findings on the [Code Security Vulnerabilities][3] page.
4. Create [IaC Custom Rules][14] to enforce requirements specific to your organization.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /security/code_security/iac_security/setup
[2]: /security/code_security/iac_security/configuration
[3]: https://app.datadoghq.com/security/code-security/iac
[4]: /security/ticketing_integrations#bidirectional-ticket-syncing-with-jira
[5]: /security/code_security/dev_tool_int/github_pull_requests/
[6]: https://app.datadoghq.com/ci/code-analysis?
[7]: /security/code_security/iac_security/configuration/
[8]: /security/automation_pipelines/mute
[9]: https://app.datadoghq.com/integrations/github/
[10]: /security/automation_pipelines/
[11]: /pr_gates/
[12]: /pr_gates/setup
[13]: /security/code_security/iac_security/iac_rules
[14]: /security/code_security/iac_security/custom_rules
[15]: /security/code_security/runtime_context/

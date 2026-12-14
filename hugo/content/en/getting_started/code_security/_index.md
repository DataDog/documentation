---
title: Getting Started with Code Security
description: Secure applications with SAST, SCA, and IAST tools to detect vulnerabilities in first-party code and open source libraries.
aliases:
- /getting_started/code_analysis/
further_reading:
- link: "https://learn.datadoghq.com/courses/code-security-SAST"
  tag: "Learning Center"
  text: "Write secure code with Datadog Code Security"

---

## Overview

Datadog Code Security helps you secure and maintain your applications’ first-party code and open source libraries from development to production.

It offers a suite of tools to help you secure your code throughout the software development lifecycle:

- **Static Code Analysis (SAST)** uses a Static Application Security Testing method to scan your repositories for security and quality issues in first-party code, providing suggested fixes to prevent these issues from reaching production.
- **Software Composition Analysis (SCA)** detects vulnerable open source libraries present in your repositories and affecting your services at runtime, helping you secure and maintain your software supply chain.
- **Runtime Code Analysis (IAST)** uses an Interactive Application Security Testing method to detect vulnerabilities affecting your services at runtime.

## Set up Code Security

### Open source libraries

Datadog Software Composition Analysis detects library vulnerabilities and catalogs dependencies within your codebase and running services.

See [Software Composition Analysis][1] to set up static and/or runtime library vulnerability detection.

### First-party code

{{< whatsnext desc="There are two ways to secure and maintain your first-party code with Datadog:">}}
    {{< nextlink href="security/code_security/static_analysis/setup/" >}}Static Code Analysis (SAST) Setup{{< /nextlink >}}
    {{< nextlink href="security/code_security/iast/setup/" >}}Runtime Code Analysis (IAST) Setup{{< /nextlink >}}
{{< /whatsnext >}}

## Developer tool integrations

### Enable pull request comments

Datadog can act as an automatic code reviewer to flag vulnerabilities and quality violations in GitHub pull requests. For more information, see [GitHub Pull Requests][2].

{{< img src="/security/application_security/code_security/github_suggestion.png" alt="Datadog code reviewing in Github" style="width:100%;" >}}

### Install IDE integrations

Install the [Datadog IDE plugins][5] to identify Code Security issues directly in your code editor. Depending on your IDE, the plugins support the following capabilities:

- Static Code Analysis (SAST)
- Software Composition Analysis (SCA)
- Runtime Code Analysis (IAST)
- Secret Scanning
- Infrastructure as Code (IaC) Scanning

{{< whatsnext desc="For setup instructions and details about supported capabilities, see the documentation for your code editor of choice:">}}
    {{< nextlink href="ide_plugins/idea/code_security/" >}}<u>JetBrains IDEs</u>: IntelliJ IDEA, GoLand, PyCharm, RubyMine, WebStorm, and PhpStorm{{< /nextlink >}}
    {{< nextlink href="ide_plugins/vscode/code_security/" >}}<u>Visual Studio Code & Cursor</u>{{< /nextlink >}}
{{< /whatsnext >}}

### Customize your repository settings
In [Code Security Settings][3], you can manage which repositories have PR comments enabled, as well as [customize the configuration][11] of which Static Code Analysis (SAST) rules are applied across or within repositories. For all the default rules provided by Datadog, see the [SAST Rules][4].

### Set up PR Gates

Datadog provides [PR Gates][6] as a platform capability to help you maintain and enforce security and quality standards for changes introduced to your codebase. For more information, see [PR Gate setup][7].

## Prioritize vulnerabilities with runtime context

Code Security offers **vulnerability-centric views** of all library and code vulnerabilities detected from both static repository scanning and runtime service detection.

### Explore vulnerabilities

For library vulnerabilities, each row in the table represents a specific vulnerability affecting a library version. The {{< ui >}}Detected In{{< /ui >}} column shows how many repositories Static SCA detected the vulnerability in, and how many services Runtime SCA detected the vulnerability in.

To focus on vulnerabilities with the most risk, filter by facets in the {{< ui >}}Risks{{< /ui >}} group, such as {{< ui >}}Reachable{{< /ui >}}, {{< ui >}}Public Exploit Availability{{< /ui >}}, and {{< ui >}}Service in Production{{< /ui >}}. For how runtime risks work, see [Prioritize Findings with Runtime Context][12].

In the side panel for a single library vulnerability in SCA, in addition to details about the vulnerability, Datadog shows:

- A {{< ui >}}Severity Breakdown{{< /ui >}} of the highest-severity instance of this vulnerability seen across your repositories and your services. For each detected location of the vulnerability in your repositories or services, Datadog adjusts the base severity score of the vulnerability based on environmental factors. To learn how the score is calculated, see [Datadog severity score][8].
- A {{< ui >}}Repositories{{< /ui >}} table of all instances where the vulnerability was detected in your repositories. For each instance, Datadog shows whether the dependency is classified as direct or transitive, the remediation status of the vulnerability, as well as specific remediation steps.
- An {{< ui >}}Impacted Services{{< /ui >}} table of all running services affected by this library vulnerability. A service is affected by a library vulnerability if the library was loaded at runtime and detected by Datadog’s application SDKs.

 Severities are scored by the following:
| CVSS Score    | Qualitative Rating
| --------------| -------------------|
|   `0.0`         | None                |
|   `0.1 - 3.9`   | Low                 |
|   `4.0 - 6.9`   | Medium              |
|   `7.0 - 8.9`   | High                |
|   `9.0 - 10.0`  | Critical            |

### Explore results per repository

Code Security also offers **repository-centric views** of static scan results, supporting granular filtering across all branches and commits for scanned repositories.

Click on a repository on the {{< ui >}}Repositories{{< /ui >}} page to access a more detailed view where you can customize the search query by branch (with the default branch appearing first) and by commit (starting with the latest).

{{< tabs >}}
{{% tab "Static Code Analysis (SAST)" %}}

Use the {{< ui >}}Code Vulnerabilities{{< /ui >}} tab to identify and resolve security risks in your code, and the {{< ui >}}Code Quality{{< /ui >}} tab to resolve poor coding practices. Filter results by facets for rules, Common Weakness Enumeration categories, source files, and available fixes.

You can access suggested fixes directly from the results to address security vulnerabilities or improve code quality practices.

{{< img src="/getting_started/code_analysis/suggested_fix.png" alt="A suggested code fix on the Fixes tab of a Code Analysis result" style="width:100%" >}}

{{% /tab %}}
{{% tab "Software Composition Analysis" %}}

Use the {{< ui >}}Vulnerable Libraries{{< /ui >}} tab to identify and address security risks in third-party libraries, and the {{< ui >}}Library Catalog{{< /ui >}} tab to review your library inventory. Filter libraries by facets such as {{< ui >}}Library Name{{< /ui >}}, {{< ui >}}Service{{< /ui >}}, {{< ui >}}Team{{< /ui >}}, and {{< ui >}}Datadog Severity{{< /ui >}}.

By default, the {{< ui >}}Vulnerable Libraries{{< /ui >}} tab shows only libraries used in production code. To include development libraries, change the {{< ui >}}Library scope{{< /ui >}} filter.

You can access vulnerability reports and locate the source files where the vulnerability was discovered in your projects, along with information about the file’s code owners.

{{< img src="/security/application_security/code_security/sci_vulnerabilities.png" alt="A link to the source code directly in GitHub from a detected library vulnerability" style="width:100%" >}}

{{% /tab %}}
{{< /tabs >}}

## Notify, remediate, and report

Code Security helps you set up workflows to track and manage remediation of findings:

- Set up [notification rules][9] to notify your team(s) of new findings via Slack, Jira, email, and more
- Track vulnerabilities by service and team in the {{< ui >}}Code Security Summary{{< /ui >}} page.

## Link findings to Datadog services and teams

{{% security-products/link-findings-to-datadog-services-and-teams %}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /security/code_security/software_composition_analysis/
[2]: /security/code_security/dev_tool_int/github_pull_requests/
[3]: https://app.datadoghq.com/security/configuration/code-security/setup
[4]: /security/code_security/static_analysis/static_analysis_rules/
[5]: /security/code_security/dev_tool_int/ide_plugins/
[6]: /pr_gates/
[7]: /pr_gates/setup
[8]: /security/code_security/software_composition_analysis/#datadog-severity-score
[9]: https://app.datadoghq.com/security/configuration/notification-rules
[10]: /account_management/teams/
[11]: /security/code_security/static_analysis/setup/#customize-your-configuration
[12]: /security/code_security/runtime_context/

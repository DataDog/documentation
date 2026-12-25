---
title: Static Code Analysis (SAST)
description: Learn about Datadog Static Code Analysis to scan code for quality issues and security vulnerabilities before your code reaches production.
aliases:
- /code_analysis/static_analysis
is_beta: false
algolia:
  tags: ['static analysis', 'datadog static analysis', 'code quality', 'SAST']
further_reading:
- link: "https://www.datadoghq.com/blog/secure-your-github-ecosystem/"
  tag: "Blog"
  text: "CI/CD security: How to secure your GitHub ecosystem"
- link: "https://www.datadoghq.com/blog/bitsai-dev-agent-code-security"
  tag: "Blog"
  text: "Introducing Bits Code for Code Security"
- link: https://www.datadoghq.com/blog/code-security-secret-scanning
  tag: Blog
  text: Detect and block exposed credentials with Datadog Secret Scanning
- link: "https://www.datadoghq.com/blog/using-llms-to-filter-out-false-positives/"
  tag: "Blog"
  text: "Using LLMs to filter out false positives from static code analysis"
- link: "https://www.datadoghq.com/blog/pqc-transition/"
  tag: "Blog"
  text: "Managing your post-quantum cryptography transition"
- link: "https://www.datadoghq.com/blog/ai/introducing-bound-an-agentic-formal-verification-system/"
  tag: "Blog"
  text: "Introducing Bound: An agentic formal verification system that turns software artifacts into checked formal models"
---

{{% site-region region="gov,gov2" %}}
<div class="alert alert-warning">
    Code Security is not available for the {{< region-param key="dd_site_name" >}} site.
</div>
{{% /site-region %}}


## Overview

Static Code Analysis is Datadog's Static Application Security Testing (SAST) capability. SAST is a clear-box software testing technique that analyzes a program's pre-production code without the need to execute the program.

Static Code Analysis helps you identify security vulnerabilities and maintainability issues early in the software development life cycle (SDLC) to ensure only the highest quality, most secure code makes it to production. It provides organizations with the following benefits:

* Applications are less vulnerable to security breaches over time, due to new vulnerabilities being caught through SAST scans before code reaches production.
* Takes the guesswork out of adhering to an organization's code standards, enabling your development team to ship compliant code without significant impacts to developer velocity.
* Onboard developers faster because Static Code Analysis enables an organization to maintain a more readable codebase over time.

## Set up Static Code Analysis

Static Code Analysis supports scanning for security vulnerabilities and poor coding practices in the following languages and technologies:

{{< card-grid card_width="130px" >}}
  {{< image-card href="/security/code_security/static_analysis/static_analysis_rules?languages=Python" src="integrations_logos/python_avatar.svg" alt="python" >}}
  {{< image-card href="/security/code_security/static_analysis/static_analysis_rules?languages=JavaScript" src="integrations_logos/javascript_large.png" alt="javascript" >}}
  {{< image-card href="/security/code_security/static_analysis/static_analysis_rules?languages=TypeScript" src="integrations_logos/typescript_large.svg" alt="typescript" >}}
  {{< image-card href="/security/code_security/static_analysis/static_analysis_rules?languages=Java" src="integrations_logos/java_avatar.svg" alt="java" >}}
  {{< image-card href="/security/code_security/static_analysis/static_analysis_rules?languages=CSharp" src="integrations_logos/dotnet_avatar.svg" alt="c sharp" >}}
  {{< image-card href="/security/code_security/static_analysis/static_analysis_rules?languages=Go" src="integrations_logos/golang-avatar.png" alt="go" >}}
  {{< image-card href="/security/code_security/static_analysis/static_analysis_rules?languages=Ruby" src="integrations_logos/ruby_avatar.svg" alt="ruby" image_width="60" >}}
  {{< image-card href="/security/code_security/static_analysis/static_analysis_rules?languages=PHP" src="integrations_logos/php_opcache.png" alt="php" >}}
  {{< image-card href="/security/code_security/static_analysis/static_analysis_rules?languages=Docker" src="integrations_logos/docker_avatar.svg" alt="docker" >}}
  {{< image-card href="/security/code_security/static_analysis/static_analysis_rules?languages=YAML" src="integrations_logos/yaml.png" alt="yaml" >}}
  {{< image-card href="/security/code_security/static_analysis/static_analysis_rules?languages=Kotlin" src="integrations_logos/kotlin.png" alt="kotlin" >}}
  {{< image-card href="/security/code_security/static_analysis/static_analysis_rules?languages=Elixir" src="integrations_logos/elixir.png" alt="elixir" >}}
  {{< image-card href="/security/code_security/static_analysis/static_analysis_rules?languages=Apex" src="integrations_logos/salesforce_large.svg" alt="apex" >}}
  {{< image-card href="/security/code_security/static_analysis/static_analysis_rules?languages=Swift" src="integrations_logos/swift_large.svg" alt="swift" >}}
  {{< image-card href="/security/code_security/static_analysis/setup/?tab=circleciorbs#upload-third-party-static-analysis-results-to-datadog" src="integrations_logos/datadog_avatar.svg" alt="other" >}}
{{< /card-grid >}}

Scans can run via your CI/CD pipelines or directly in Datadog with hosted scanning.  
To get started, go to the [{{< ui >}}Code Security{{< /ui >}} setup page][12] or see the [Setup documentation][9].

## Integrate into the development lifecycle

### Source code management
{{< whatsnext desc="During code reviews, Datadog can automatically flag Static Code Analysis violations in pull requests by adding inline review comments on the relevant line(s) of code. This is supported for GitHub, GitLab, and Azure DevOps repositories (cloud-hosted). When applicable, Datadog also provides suggested fixes that can be applied directly in the pull request." >}}
    {{< nextlink href="static_analysis/github_pull_requests" >}}Pull Requests{{< /nextlink >}}
{{< /whatsnext >}}

### IDEs
{{< whatsnext desc="You can identify code vulnerabilities in real time as you edit a file in your Integrated Development Environment (IDE). See integration-specific documentation for more information:">}}
    {{< nextlink href="ide_plugins/idea/code_security/" >}}Datadog Plugin for JetBrains IDEs{{< /nextlink >}}
    {{< nextlink href="ide_plugins/vscode/code_security/" >}}Datadog Extension for Visual Studio Code & Cursor{{< /nextlink >}}
{{< /whatsnext >}}

## Search and filter results
After setting up Static Code Analysis, a scan is run on each commit to a scanned repository. Violations are summarized per repository on the [{{< ui >}}Code Security Repositories{{< /ui >}} page][1]. Click on a repository to analyze {{< ui >}}Code Vulnerabilities{{< /ui >}} and {{< ui >}}Code Quality{{< /ui >}} results from Static Code Analysis.

* The {{< ui >}}Code Vulnerabilities{{< /ui >}} tab contains the violations found by Datadog's rules in the [Security category][2].
* The {{< ui >}}Code Quality{{< /ui >}} tab contains the violations found by Datadog's rules in the [Best Practices, Code Style, Error Prone, or Performance categories][3].

To filter your results, use the facets to the left of the list, or search. Results can be [filtered by service or team facets][13].

Every row represents a violation. Each violation is associated with the specific commit and branch that is selected in the filters at the top of the page (by default, results are shown for the latest commit on the default branch of the repository you are viewing).

Click on a violation to open a side panel that contains information about the scope of the violation and where it originated.

<!-- {{< img src="code_security/static_analysis/static-analysis-violation.png" alt="Side panel for a static analysis violation" style="width:80%;">}}  -->

The content of the violation is shown in tabs:

- {{< ui >}}Details{{< /ui >}}: A description of the violation and the lines of code that caused it. To see the offending code snippet, configure the relevant source code integration for your provider ([GitHub][4], [GitLab][5], Azure[6]).
- {{< ui >}}Remediation{{< /ui >}}: One or more code fixes that can resolve the violation, with options for remediation.
- {{< ui >}}Event{{< /ui >}}: JSON metadata regarding the violation.

### Filter out false positives
For a subset of SAST vulnerabilities, Bits AI can review the context and assess whether it is more likely to be a true or false positive, along with a short explanation of the reasoning. 

For more information, see [AI-Enhanced Static Code Analysis][17].

## Customize your configuration
To customize which Static Code Analysis rules are configured in your repositories or across your organization, see the [Setup documentation][8].

## Prioritize findings with runtime context

Static Code Analysis findings show the services that each finding maps to and the runtime risks those services carry, such as {{< ui >}}Service in Production{{< /ui >}} and {{< ui >}}Service Exposed to Attacks{{< /ui >}}. Use the {{< ui >}}Risks{{< /ui >}} facets to focus on findings in live, exposed services. For more information, see [Prioritize Findings with Runtime Context][18].

## Link findings to Datadog services and teams
To link findings to Datadog services and teams, see the [Setup documentation][13].

## Apply suggested fixes
<!-- {{< img src="code_security/static_analysis/static-analysis-fixes.png" alt="Fixes tab of a static analysis violation" style="width:80%;">}} -->

In Datadog Static Code Analysis, there are two types of suggested fixes:

1. **Deterministic Suggested Fix:** For simple violations like linting issues, the rule analyzer automatically provides templated fixes.
2. **AI-suggested Fix:** For complex violations, fixes are typically not available beforehand. Instead, you can use AI-suggested fixes, which use OpenAI's GPT-4 to generate a suggested fix. You can choose between {{< ui >}}Text{{< /ui >}} and {{< ui >}}Unified Diff{{< /ui >}} fixes, which outputs plain text instructions or a code change for resolving the violation, respectively.

<!-- {{< img src="code_security/static_analysis/static-analysis-default-fix.png" alt="Visual indicator of a default static analysis suggested fix" style="width:60%;">}}

{{< img src="code_security/static_analysis/static-analysis-ai-fix.png" alt="Visual indicator of an AI static analysis suggested fix" style="width:60%;">}} -->

### Fix a vulnerability or quality issue directly from Datadog

<!-- {{< img src="ci/sast_one_click_light.png" alt="Example of one-click remediation for Code Security" style="width:90%;" >}} -->

If GitHub is your source code manager, you can push a code change to fix a SAST issue directly from Datadog in two ways.

#### Open a pull request
If your GitHub app's {{< ui >}}Pull Requests{{< /ui >}} permission is set to {{< ui >}}Read & Write{{< /ui >}}, one-click remediation is enabled for all Static Code Analysis findings with an available suggested fix.

Follow these steps to fix a vulnerability and open a pull request:
1. View a specific SAST result in Code Security.
2. Click {{< ui >}}Fix Violation{{< /ui >}} in the side panel of the result.
3. Select {{< ui >}}Open a Pull Request{{< /ui >}}.
4. Enter a pull request title and commit message.
5. Click {{< ui >}}Create PR{{< /ui >}}.

#### Commit directly to the current branch
You can also fix a vulnerability by committing directly to the branch the result was found on.

To commit a suggested fix:

1. View a specific SAST result in Code Security.
2. Click {{< ui >}}Fix Violation{{< /ui >}} in the side panel of the result.
3. Click {{< ui >}}Commit to current branch{{< /ui >}}.

### Fix with Cursor
You can hand off remediation for a SAST finding to an AI coding agent such as Cursor.

1. View a specific SAST result in Code Security.
2. In the side panel's {{< ui >}}Next Steps{{< /ui >}} > {{< ui >}}Remediation{{< /ui >}} section, click {{< ui >}}Remediate with AI{{< /ui >}}.
3. Select the {{< ui >}}Coding agent{{< /ui >}} tab.
4. Under {{< ui >}}Generate your fix directly from Claude Code, Codex, or Cursor{{< /ui >}}, click {{< ui >}}Open{{< /ui >}} next to {{< ui >}}Fix with Cursor{{< /ui >}}. Datadog opens Cursor with a tailored remediation prompt for the finding. Review the suggested changes before you commit them.

To use a different AI coding agent, click {{< ui >}}Copy{{< /ui >}} next to {{< ui >}}Copy fix prompt{{< /ui >}} and paste the prompt into the agent of your choice.

To handle the Cursor deep link, install the [Datadog extension for VS Code and Cursor](/ide_plugins/vscode/?tab=cursor).

{{< img src="code_security/static_analysis/fix-with-cursor.png" alt="The Remediate with AI dialog with the Coding agent tab selected, showing Fix with Cursor and Copy fix prompt options" style="width:100%;" >}}

## Report false positives
If you believe a specific violation is a false positive, you can flag it as a false positive with a reason for flagging, which sends a report directly to Datadog. Submissions are reviewed on a regular basis to improve ruleset quality over time.

<!-- {{< img src="code_security/static_analysis/flag-false-positive.png" alt="Button for reporting a Static Code Analysis violation as a false positive" style="width:60%;">}} -->

<!-- ## Further Reading

{{< partial name="whats-next/whats-next.html" >}} -->

[1]: https://app.datadoghq.com/ci/code-analysis
[2]: /security/code_security/static_analysis_rules?categories=Security
[3]: /security/code_security/static_analysis_rules?categories=Best+Practices&categories=Code+Style&categories=Error+Prone&categories=Performance
[4]: /integrations/github/
[5]: /integrations/gitlab-source-code/
[6]: https://en.wikipedia.org/wiki/Camel_case
[7]: https://en.wikipedia.org/wiki/Snake_case
[8]: /security/code_security/static_analysis/setup/#customize-your-configuration
[9]: /security/code_security/static_analysis/setup
[10]: /security/code_security/dev_tool_int/github_pull_requests/
[11]: /getting_started/code_security/
[12]: https://app.datadoghq.com/security/configuration/code-security/setup
[13]: /security/code_security/static_analysis/setup/?tab=github#link-findings-to-datadog-services-and-teams
[14]: /account_management/teams/
[15]: /integrations/github/#connect-github-teams-to-datadog-teams
[16]: /integrations/azure-devops-source-code/
[17]: /security/code_security/static_analysis/ai_enhanced_sast/
[18]: /security/code_security/runtime_context/

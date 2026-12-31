---
aliases:
- /ko/code_analysis/
disable_toc: false
further_reading:
- link: https://learn.datadoghq.com/courses/code-security-SAST
  tag: Learning Center
  text: Write secure code with Datadog Code Security
- link: https://www.datadoghq.com/blog/secure-your-github-ecosystem/
  tag: Blog
  text: 'CI/CD security: How to secure your GitHub ecosystem'
- link: https://www.datadoghq.com/blog/bitsai-dev-agent-code-security
  tag: Blog
  text: Introducing Bits Code for Code Security
- link: https://www.datadoghq.com/blog/remediate-faster-code-security
  tag: Blog
  text: Remediate transitive vulnerabilities faster with Datadog Software Composition
    Analysis
- link: https://www.datadoghq.com/blog/audit-reports-datadog-sheets
  tag: Blog
  text: Generate audit-ready vulnerability and compliance reports with Datadog Sheets
- link: https://www.datadoghq.com/blog/gitlab-source-code-integration
  tag: Blog
  text: Troubleshoot faster with the GitLab Source Code integration in Datadog
- link: https://www.datadoghq.com/blog/code-security-secret-scanning
  tag: Blog
  text: Detect and block exposed credentials with Datadog Secret Scanning
- link: https://www.datadoghq.com/blog/code-security-ai-capabilities
  tag: Blog
  text: Secure your code at scale with AI-driven vulnerability management
- link: https://www.datadoghq.com/blog/monitor-mcp-servers/
  tag: Blog
  text: Identify common security risks in MCP servers
- link: https://www.datadoghq.com/blog/using-llms-to-filter-out-false-positives/
  tag: Blog
  text: Using LLMs to filter out false positives from static code analysis
title: Code Security
---
Code Security scans your first-party code and open source libraries used in your applications in both your repositories and running services, providing end-to-end visibility from development to production. It encompasses the following capabilities:

- [Static Code Analysis (SAST)][1] for identifying security and quality issues in your first-party code
- [Software Composition Analysis (SCA)][2] for identifying open source dependencies in both your repositories and your services
- [Runtime Code Analysis (IAST)][3] for identifying vulnerabilities in the first-party code within your services
- [Secret Scanning][8] for identifying and validating leaked secrets
- [Infrastructure as Code (IaC) Security][10] for identifying security misconfigurations in IaC stored in your repositories
- [Supply Chain Security](#supply-chain-security-preview) for preventing malicious packages from entering your development environment and code repositories

Code Security helps teams implement DevSecOps throughout the organization:
- **Developers:** early vulnerability detection, code quality improvements, faster development as developers spend less time debugging and patching.
- **Security Administrators:** enhanced security posture, improved patch management in response to early vulnerability alerts, and compliance monitoring.
- **Site Reliability Engineers (SREs):** automated security checks throughout CI/CD workflow, security compliance, and system resilience. SAST reduces manual overhead for SREs and ensures that each release is thoroughly tested for vulnerabilities.

The following vulnerability management capabilities are available across Code Security:
- [Developer tool integrations][16] to flag vulnerabilities in IDE and pull request comments, and block vulnerabilities from being merged to your production codebase
- [Ticketing integrations][13] with Jira and Datadog Case Management, with bidirectional syncing
- [Notifications][14]
- [Automation pipelines][15] for automatically muting vulnerabilities and assigning due dates by severity
- [MCP 서버][17]를 통해 AI 코딩 어시스턴트에서 직접 Code Security 스캔을 실행하세요(미리 보기)

## Static Code Analysis (SAST) {#static-code-analysis-sast}
Static Code Analysis (SAST) analyzes pre-production code to identify security and quality issues. You can embed best security and development practices throughout the software development lifecycle with:
- IDE integration to flag violations in real time with deterministic suggested fixes
- In-line pull request comments with deterministic suggested fixes and incremental/diff-aware scanning
- Ability to open a pull request to fix a violation directly from Datadog 

Scans can run via your CI/CD pipelines or directly in Datadog with hosted scanning.  
See [Static Code Analysis Setup][6] to get started.

Static Code Analysis can also scan your pull requests at scale to detect and prevent malicious code changes. This allows Datadog to not only check for known code vulnerabilities, but also detect potentially malicious intent in PRs submitted to default branches of your repositories. [Request access to the Preview][12].

## Software Composition Analysis {#software-composition-analysis}
Software Composition Analysis (SCA) analyzes open source libraries in both your repositories and running services. You can track and manage dependencies across the software development lifecycle with:
- IDE integration to flag vulnerabilities affecting libraries running on your services
- Ability to open a pull request to fix a library vulnerability directly from Datadog
- Runtime-informed prioritization of vulnerabilities with the Datadog severity score

SCA supports both static and runtime dependency detection.  
For static scanning, you can scan via your CI/CD pipelines or directly via Datadog with hosted scanning. See [static setup][4] to get started.  
For runtime vulnerability detection, you can easily enable SCA on your services instrumented with Datadog APM. See [runtime setup][5] to get started.

## Runtime Code Analysis (IAST) {#runtime-code-analysis-iast}
Runtime Code Analysis (IAST) identifies code-level vulnerabilities in your running services. It relies on inspection of legitimate application traffic as opposed to external testing that often requires extra configuration or periodic scheduling. IAST provides an up-to-date view of your attack surface area by:
- Monitoring your code's interactions with other components of your stack (such as libraries and infrastructure)
- Providing 100% coverage of the OWASP Top 10
- Runtime-informed prioritization of vulnerabilities with the Datadog severity score

You can enable IAST on your services instrumented with Datadog APM. See [IAST setup][3] to get started.

## Secret Scanning {#secret-scanning}
Secret Scanning identifies and validates exposed credentials, API keys, and other sensitive secrets in your codebase. You can prevent leaked secrets throughout your software development life cycle with:
- Pre-commit hooks to block secrets from being committed locally before they ever reach your repository
- Pull-request gates to block leaked secrets from reaching your default branch
- Third-party validation to confirm whether a detected secret is active and exploitable, reducing noise from rotated or invalid credentials
- [Git history scanning][22] to find secrets that were removed from code but can still be recovered from earlier commits

Scans can run through your CI/CD pipelines or directly in Datadog with hosted scanning. See [Secret Scanning setup][9] to get started.

## Infrastructure as Code Security (IaC Security) {#infrastructure-as-code-security-iac-security}
IaC Security analyzes infrastructure-as-code to detect misconfigurations before they are provisioned to your cloud environment. You can secure your infrastructure and CI/CD with:
- In-line pull request comments with deterministic suggested fixes and incremental/diff-aware scanning
- Pull-request gates to block high-severity misconfigurations from reaching your production environment
- Hundreds of detections across Terraform, CloudFormation, Kubernetes, GitHub Actions, and more

With [Cloud Security Management (CSM)][18], you can see misconfigurations in IaC Security directly from runtime findings. See [IaC Security setup][17] to get started.

## Supply Chain Security (Preview) {#supply-chain-security-preview}

{{< callout url=https://docs.google.com/forms/d/1Xqh5h1n3-jC7au2t30fdTq732dkTJqt_cb7C7T-AkPc/viewform?edit_requested=true
 btn_hidden="false" header="Join the Preview!">}}
Use this form to submit your request to join the Supply Chain Security Preview.
{{< /callout >}}

Supply Chain Security prevents malicious open source packages from entering your development environments at the point of installation, before they reach your repositories or CI/CD pipelines.

Unlike SCA, which scans dependencies already in your codebase, the Datadog Supply Chain Firewall (SCFW) intercepts package manager commands (`npm`, `pip`, `poetry`) in real time and blocks malicious or recently published packages before they are installed.

Supply Chain Security evaluates every package install against Datadog's malicious package feed (powered by [GuardDog][21]), known vulnerability advisories, and configurable recency thresholds. If a package matches one of these checks, SCFW immediately blocks the installation and displays a clear, actionable message on developer laptops and [CI runners][20].

In addition to protecting individual developer machines or CI pipelines, SCFW provides event observability to search, filter, and audit ALLOW, WARN, and BLOCK events across developer machines and CI systems in a unified event feed.

## Code Security MCP Server (Preview) {#code-security-mcp-server-preview}
The [Code Security MCP Server][19] is a local Model Context Protocol (MCP) server that brings SAST, secrets detection, SCA, IaC scanning, and SBOM generation directly into AI coding assistants such as Cursor, Claude Desktop, and VS Code. Read the [MCP Server documentation][17] to get started.

## Further Reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/code_security/static_analysis/
[2]: /ko/security/code_security/software_composition_analysis/
[3]: /ko/security/code_security/iast/
[4]: /ko/security/code_security/software_composition_analysis/setup_static/
[5]: /ko/security/code_security/software_composition_analysis/setup_runtime/
[6]: /ko/security/code_security/static_analysis/setup/
[7]: /ko/security/code_security/iast/setup/
[8]: /ko/security/code_security/secret_scanning/
[9]: /ko/security/code_security/secret_scanning/#set-up-secret-scanning
[10]: /ko/security/code_security/iac_security
[12]: https://www.datadoghq.com/product-preview/malicious-pr-protection/
[13]: /ko/security/ticketing_integrations
[14]: /ko/security/notifications/
[15]: /ko/security/automation_pipelines/
[16]: /ko/security/code_security/dev_tool_int/
[17]: /ko/security/code_security/iac_security/setup/?tab=github
[18]: /ko/security/cloud_security_management/
[19]: /ko/security/code_security/dev_tool_int/mcp_server/
[20]: /ko/security/code_security/dev_tool_int/scfw_github_action/
[21]: https://github.com/DataDog/guarddog
[22]: /ko/security/code_security/secret_scanning/#detect-secrets-in-git-history
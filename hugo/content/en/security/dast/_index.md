---
title: Dynamic Application Security Testing (DAST)
description: Evaluate Datadog DAST, configure API security scans, and investigate findings during the preview.
private: true
---

{{< beta-callout header="DAST Preview" url="https://www.datadoghq.com/product-preview/offensive-security-dast-ai-red-teaming/" >}}
DAST is available in Preview. Request access to evaluate API security testing with the Datadog team.
{{< /beta-callout >}}

## Overview

Datadog Dynamic Application Security Testing (DAST) runs automated security tests against running HTTP APIs to identify vulnerabilities. Configure scans from APIs discovered in Datadog or from an OpenAPI definition, then investigate the resulting findings in Datadog.

DAST helps application security and engineering teams:

- Test deployed APIs for common injection, access control, and configuration issues.
- Test authenticated endpoints with configured API identities.
- Review findings with evidence and remediation guidance.

DAST uses Datadog Synthetic Monitoring infrastructure to execute security tests. It does not require access to your application's source code.

## Scan workflow

A scan brings together three elements:

1. **Targets:** The APIs and endpoints to test.
2. **Test configuration:** The security tests, API identities, and execution locations used for those targets.
3. **Results:** Execution information and security findings to investigate.

For example, select a service and environment, configure an API identity, and choose a test framework. DAST sends test requests to the selected API and evaluates the responses for signs of a vulnerability.

### Test coverage

Examples of test areas include:

| Test area | Examples |
| --- | --- |
| Injection and request handling | SQL injection, server-side request forgery, and open redirects |
| Authentication and authorization | Authentication bypass and broken object-level authorization |
| API configuration and data exposure | CORS configuration, sensitive file exposure, and information disclosure |

Available tests depend on the selected framework and the target configuration. A framework selection does not mean that every endpoint or every security requirement is tested.

## Before you begin

Prepare the following for your preview evaluation:

- **A Datadog organization with DAST access.** Request preview access if DAST is not enabled. Your user needs permission to configure scans and use the selected resources.
- **A defined API scope.** Choose APIs that you own or are authorized to test. Start with a limited scope in a non-production environment.
- **A target source.** Use APIs discovered in Datadog, or provide an OpenAPI definition and the API base URL. The OpenAPI path does not depend on discovering the API through APM.
- **Network access.** The execution location must be able to resolve and reach the API. For private APIs, work with the preview team to confirm private-location availability and setup for your organization.
- **API credentials, when required.** Use dedicated test identities and test data. DAST supports Header, Basic, Digest, and OAuth 2.0 authentication.

Security tests send requests to your application and may exercise operations that change data. Review the target scope and selected tests with the application owner before scanning.

## Configure your first scan

After DAST access is enabled:

1. Open **Security Testing** in Datadog and select **Create Scan**.
2. **Choose targets.** Select the relevant services, environments, and API endpoints, or use an OpenAPI definition. Confirm that the base URL points to the environment you intend to test.
3. **Assign identities.** For authenticated APIs, associate the appropriate test identity with the targets. Authentication determines which endpoints and behaviors a test can exercise.
4. **Choose an execution location.** Select a location that can reach the API. For a private API, confirm the location configuration with the preview team.
5. **Select a framework and review the tests.** Keep the tests relevant to your evaluation and remove tests outside the agreed scope.
6. **Review and create the scan.** Check the targets, authentication, location, and selected tests before saving.

Scans run daily. Review execution information in the scan details to confirm that tests actually ran.

<!-- SCREENSHOT_SETUP -->

## Review scan execution and findings

Use the Scans view to find your scan and inspect its execution status, targets, and findings.

A saved scan does not establish that all intended tests executed. If results are missing, check target reachability, authentication, and the selected test configuration with your preview contact.

<!-- SCREENSHOT_SCANS -->

Open a finding to review the affected endpoint, severity, evidence, and remediation guidance. Inspect the HTTP request and response and the replay command where they are available.

Share relevant findings with the application owner to investigate and address the issue. After remediation, review a subsequent scan to check whether the same issue is still detected.

<!-- SCREENSHOT_FINDING -->

An absence of findings is not proof that an application is free of vulnerabilities. Assess the results together with the tests and endpoints that were actually exercised.

## Preview scope and limitations

Consider these limits when evaluating DAST:

- **API authentication:** Browser-based login, interactive SSO, and MFA flows are not supported.
- **Execution:** Scans run on a daily schedule. CI/CD-triggered scans and manual on-demand runs are not supported in this preview.
- **GraphQL:** Support is limited. Confirm suitability for your API with the preview team.
- **Compliance:** Framework mappings cover a subset of security tests. They do not establish full PCI DSS coverage or replace a compliance assessment.
- **Evaluation scope:** The preview focuses on automated API security tests. Discuss broader application testing requirements with the preview team.

Contact your Datadog account team or preview contact if DAST is not visible in your organization. They can also help troubleshoot missing execution results.

## Request preview access

Use the Offensive Security product preview form to request access to DAST. Specify that you are interested in DAST and describe the API environment you want to evaluate.

Preview access is subject to approval.

{{< beta-callout header="Evaluate DAST with your team" url="https://www.datadoghq.com/product-preview/offensive-security-dast-ai-red-teaming/" >}}
Request access to evaluate DAST with your team.
{{< /beta-callout >}}

---
title: Dynamic Application Security Testing (DAST)
description: Evaluate Datadog DAST, configure API security scans, and investigate findings during the preview.
private: true
---

{{< beta-callout header="DAST Preview" url="https://www.datadoghq.com/product-preview/offensive-security-dast-ai-red-teaming/" >}}
Request access to evaluate DAST with the Datadog team.
{{< /beta-callout >}}

Datadog Dynamic Application Security Testing (DAST) runs automated security tests against running HTTP APIs. Use APIs discovered in Datadog or an OpenAPI definition, then investigate findings with evidence and remediation guidance. Source code access is not required.

## Before you begin

You need DAST preview access and an API you are authorized to test.

## Configure a scan

If **Create Scan** is available in **Security Testing**:

1. **Add targets:** Select services and endpoints, or provide an OpenAPI definition and base URL. OpenAPI targets do not require APM discovery.
2. **Configure access:** Choose a public or private location that can reach your API. Add an API identity if authentication is required.
3. **Choose tests:** Select a framework, review the included tests, and save the scan.

{{< img src="security/dast/scan-targets.png" alt="Example scan configuration with API targets, identities, and test selection" width="100%" caption="Example target and test selection. Preview screens may vary." >}}

Start with test data in a non-production environment, as security tests can change application data. Scans run daily. Check execution results to confirm that the intended tests ran. If results are missing, check API reachability and authentication.

## Investigate findings

Open a finding to review its severity, affected endpoint, evidence, and remediation guidance. Inspect request and response details where available.

{{< img src="security/dast/finding-details.png" alt="Example SQL injection finding showing severity, affected service, endpoint, and failing test" width="100%" caption="Example finding details." >}}

Share findings with the application owner. After remediation, review a subsequent scan for the same issue.

## Preview limitations

- Browser login, interactive SSO, MFA, CI/CD triggers, and on-demand scans are not supported.
- GraphQL support is limited; confirm suitability with your preview contact.
- Coverage depends on the selected tests and targets. Framework mappings do not establish full PCI DSS coverage. An absence of findings does not prove that an API is free of vulnerabilities.

## Frequently asked questions

### Which IP addresses should you allow?

For Datadog-managed locations, allow the [Synthetic Monitoring IP ranges](https://docs.datadoghq.com/synthetics/guide/identify_synthetics_bots/#ip-addresses) for your Datadog site and selected locations. For a private location, allow the worker's source IP as seen by your API, such as its NAT gateway address.

### How do you set up a private location?

1. Open **Digital Experience > Settings > Private Locations**, create a location, and generate its configuration.
2. Install the worker inside your network using the [private location setup guide](https://docs.datadoghq.com/getting_started/synthetics/private_location/). Allow your API's internal addresses in the worker's [network settings](https://docs.datadoghq.com/synthetics/platform/private_locations/network_security/).
3. After the location reports **OK**, select it for your DAST target.

### How do you test an authenticated API?

In **Security Testing > Settings > Identities**, click **Create Identity**. Choose Header, Basic, Digest, or OAuth 2.0 authentication and enter the credentials. For example, use Header authentication with `Authorization: Bearer <YOUR_TOKEN>`. Assign the identity to the relevant services and environments or API definitions, then save.

### How do you exclude endpoints from testing?

In **Security Testing > Targets**, open the target. Under **Endpoints**, clear the checkboxes for endpoints you want to exclude, then click **Save changes**. Exclusions apply when endpoints are next selected for scans of that target.

## Request preview access

{{< beta-callout header="Evaluate DAST" url="https://www.datadoghq.com/product-preview/offensive-security-dast-ai-red-teaming/" >}}
Specify DAST and the API environment you want to evaluate. Preview access is subject to approval.
{{< /beta-callout >}}

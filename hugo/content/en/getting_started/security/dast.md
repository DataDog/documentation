---
title: Getting Started with Dynamic Application Security Testing (DAST)
description: Evaluate Datadog DAST, configure API security scans, and investigate findings during the preview.
aliases:
- /security/dast/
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

- **Datadog-managed locations:** Allow the [Synthetic Monitoring IP ranges][1] for your Datadog site and selected locations.
- **Private locations:** Allow the worker's source IP address as seen by your API. This may be your NAT gateway address.

### How do you set up a private location?

- Create a location in **Digital Experience > Settings > Private Locations** and generate its configuration.
- Install the worker inside your network. Follow the [private location setup guide][2].
- Allow your API's internal addresses in the worker's [network settings][3].
- Wait for the location status to show **OK**.
- In the scan creation form, use the target's **Location** column to select the private location.

### How do you test an authenticated API?

- Open **Security Testing > Settings > Identities** and click **Create Identity**.
- Choose Header, Basic, Digest, or OAuth 2.0. Enter your credentials.
- For a bearer token, use Header authentication with `Authorization: Bearer <YOUR_TOKEN>`.
- Assign the identity to the relevant services and environments or API definitions. Save the identity.

### How do you exclude endpoints from testing?

- Open **Security Testing > Targets** and select the target.
- Under **Endpoints**, clear the checkboxes for endpoints you want to exclude.
- Click **Save changes**.
- Exclusions apply when endpoints are next selected for scans of that target.

### Does a scan test every location where your service runs?

No.
- For APIs discovered through APM, scans test a subset of observed hosts.
- Hosts are selected per endpoint and can change between runs. Different tests for the same endpoint may also use different hosts.
- A scan does not guarantee coverage of every server or region, even if they share the same service and environment.

### How much load does a scan create?

- Scans send API requests to your application.
- The traffic they generate depends on the endpoints and tests you select.
- You can control the scan scope by selecting tests and excluding endpoints.

## Request preview access

{{< beta-callout header="Evaluate DAST" url="https://www.datadoghq.com/product-preview/offensive-security-dast-ai-red-teaming/" >}}
Specify DAST and the API environment you want to evaluate. Preview access is subject to approval.
{{< /beta-callout >}}

[1]: /synthetics/guide/identify_synthetics_bots/#ip-addresses
[2]: /getting_started/synthetics/private_location/
[3]: /synthetics/platform/private_locations/network_security/

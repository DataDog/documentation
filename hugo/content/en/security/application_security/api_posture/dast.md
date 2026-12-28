---
title: Dynamic Application Security Testing
description: Evaluate Datadog DAST, configure API security scans, and investigate findings during the preview.
site_support_id: dast
further_reading:
- link: "/security/application_security/api_posture/"
  tag: "Documentation"
  text: "API Posture"
- link: "/security/application_security/api_posture/endpoint_scanning/"
  tag: "Documentation"
  text: "Endpoint Scanning"
- link: "/getting_started/synthetics/private_location/"
  tag: "Documentation"
  text: "Getting Started with Private Locations"
---

{{< callout url="https://www.datadoghq.com/product-preview/offensive-security-dast-ai-red-teaming/" header="Join the Preview!" >}}
DAST is in Preview. Complete the form to request access.
{{< /callout >}}

Datadog Dynamic Application Security Testing (DAST) runs automated security tests against running HTTP APIs. Scan APIs discovered in Datadog or provide an OpenAPI definition, and investigate findings with evidence and remediation guidance. Source code access is not required.

## Prerequisites

- DAST preview access
- An HTTP API you are authorized to test

<div class="alert alert-warning">Security tests can change application data. Start with test data in a non-production environment.</div>

## Limitations

DAST has the following limitations during the Preview:

- Browser login, interactive SSO, MFA, CI/CD triggers, and on-demand scans are not supported.
- GraphQL support includes unauthenticated introspection checks, but not schema-based testing of queries or mutations.
- Scans only cover the tests and targets you select. Framework mappings do not cover all PCI DSS requirements, and seeing no findings does not mean an API has no vulnerabilities.

## Configure a scan

Go to [**Security Testing > Scans**][4] and click **Create Scan**:

1. **Add targets:** Under **Targets**, choose **From Catalog** to select APIs discovered in Datadog, or choose **External API** to upload an OpenAPI definition and base URL. OpenAPI targets do not require APM discovery.
2. **Configure access:** For each target, choose a public or private location in the **Location** column. For network and private location setup, see [Allow scan traffic](#allow-scan-traffic) and [Set up a private location](#set-up-a-private-location). Add an API identity in the **Identity** column if authentication is required. See [Test an authenticated API](#test-an-authenticated-api).
3. **Choose tests:** Under **Framework**, select an existing framework or pick individual tests.
4. **Review schedule and save:** Under **Scheduling**, scans are set to run daily. Review or edit the **Name and description** fields, then click **Create scan**.

Scans run daily after you save them. To modify or remove a scan, select **Edit scan** or **Delete scan** from its row action menu on the [Scans page][4].

{{< img src="security/dast/scan-targets.png" alt="Example scan configuration with API targets, identities, and test selection" width="100%" caption="Example target and test selection. Preview screens may vary." >}}

Check execution results to confirm that the intended tests ran. If results are missing, check API reachability and authentication.

## Configure target access and exclusions

### Allow scan traffic

- **Datadog-managed locations:** Allow the [Synthetic Monitoring IP ranges][1] for your Datadog site and selected locations.
- **Private locations:** Allow the worker's source IP address as seen by your API. This may be your NAT gateway address.

### Set up a private location

1. Create a location in **Digital Experience > Settings > Private Locations** and generate its configuration.
2. Install the worker inside your network. Follow the [private location setup guide][2].
3. Allow your API's internal addresses in the worker's [network settings][3].
4. Wait for the location status to show **OK**.
5. In the scan creation form, use the target's **Location** column to select the private location.

### Test an authenticated API

1. Open **Security Testing > Settings > Identities** and click **Create Identity**.
2. Choose Header, Basic, Digest, or OAuth 2.0, and enter your credentials. For a bearer token, use Header authentication with `Authorization: Bearer <YOUR_TOKEN>`.
3. Assign the identity to the relevant API definitions, or to specific services and environments. Save the identity.

### Exclude endpoints from testing

1. Open **Security Testing > Targets** and select the target.
2. Under **Endpoints**, clear the checkboxes for endpoints you want to exclude.
3. Click **Save changes**.

Exclusions apply when endpoints are next selected for scans of that target.

## Investigate findings

Open a finding to review its severity, affected endpoint, evidence, and remediation guidance. Inspect request and response details where available.

{{< img src="security/dast/finding-details.png" alt="Example SQL injection finding showing severity, affected service, endpoint, and failing test" width="100%" caption="Example finding details." >}}

Share findings with the application owner. After remediation, review a subsequent scan for the same issue.

## Scan behavior

### Host and region coverage

A scan does not necessarily test every host where your service runs:

- For APIs discovered through APM, scans test a subset of observed hosts.
- Hosts are selected per endpoint and can change between runs. Different tests for the same endpoint may also use different hosts.
- A scan does not guarantee coverage of every server or region, even if they share the same service and environment.

### Scan traffic

Scans send API requests to your application. The traffic they generate depends on the endpoints and tests you select. To control the scan scope, select specific tests and [exclude endpoints](#exclude-endpoints-from-testing).

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /synthetics/guide/identify_synthetics_bots/#ip-addresses
[2]: /getting_started/synthetics/private_location/
[3]: /synthetics/platform/private_locations/network_security/
[4]: https://app.datadoghq.com/security/security-testing/scans

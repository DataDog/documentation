---
title: Set up Bits Security Analyst
description: Set up Bits Security Analyst, choose which rules it investigates, connect third-party sources and services for mitigation actions, and configure user outreach.
---

{{< site-region region="gov" >}}
<div class="alert alert-danger">This product is not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Use the settings on this page to:

- Enable Bits Security Analyst and choose which signals it investigates.
- Connect third-party sources so Bits can query data that isn't in Datadog.
- Connect the services Bits needs to run mitigation actions.
- Set up user outreach.

## Prerequisites

- Your organization must use a non-legacy version of Cloud SIEM. If you need assistance, contact [Datadog support][2].
- To set up Bits Security Analyst, you need the **Bits Security Analyst Config Write** [permission][10].

## Enable Bits Security Analyst

When you enable Bits Security Analyst, Datadog checks which of your rules, including custom rules, are [eligible](#rule-eligibility) for investigation. By default, Bits autonomously investigates signals of medium severity and above from all eligible rules.

1. In Datadog, go to **Security** > **Settings** > **Bits Security Analyst** > [**Analyst Configuration**][1].
1. Turn on the **Enable Bits Security Analyst** toggle. Additional settings appear.
1. (Optional) Change which rules and severities Bits investigates. By default, Bits investigates signals of medium severity and above. There are two ways to change this:
   - Click **Rule Settings** to configure investigations for individual rules. You can change the minimum severity for signals to be investigated, and enable or disable individual rules for investigation.
   - Click **Query Filter** to write a signal query filter, so Bits only investigates signals that match your filter.
1. If any of your log sources need credentials, [connect third-party sources](#connect-third-party-sources).

## Rule eligibility

All detection rules for [supported sources](#supported-sources) are eligible for Bits Security Analyst by default. This includes both out-of-the-box rules and your custom rules, and applies to new rules you create later. An eligible rule is one you can turn on for Bits investigations in **Rule Settings**.

A rule is eligible when:

- It's enabled in Cloud SIEM and isn't deprecated.
- Its source is one of the [supported sources](#supported-sources).

Rules on sources that aren't in the supported sources list aren't eligible. In rare cases, a rule for a supported source is also ineligible, for example because the investigation requires additional non-SIEM telemetry. To view ineligible rules, go to [**Analyst Configuration**][1], then turn on **Show currently ineligible rules**.

<!-- TK: Confirm whether newly eligible rules (including custom rules) are investigated automatically, or need to be turned on in Rule Settings. Also confirm whether first activation only turns on medium-and-above rules, and whether "eligible by default" means users can turn them on. -->

If you have a question about a rule that isn't eligible, contact [Datadog support][2].

## Connect third-party sources

Some sources need credentials so Bits can query data that isn't in Datadog during investigations, or run mitigation actions. You manage all of them on the **Integrations** page: go to **Security** > **Settings** > **Bits Security Analyst** > **Integrations**. <!-- TK: add the in-app link -->

{{% collapse-content title="Supported sources" level="h3" expanded=false id="supported-sources" %}}

Bits Security Analyst has dedicated investigation capabilities for the following security log sources:

- 1Password
- Abnormal Security
- Airtable (Crest Data Systems)
- Amazon ELB
- Amazon FSx
- Amazon GuardDuty, where supported [finding types][3] cover:
  - Anomalous and compromised IAM credentials
  - EC2 and resource credential exfiltration and misuse
  - Bedrock logging changes, anomalous model invocation, cost harvesting, and direct prompt injection
  - Compromised EKS and ECS cluster attack sequences
  - Kubernetes credential access, anomalous behavior, execution, privilege escalation, persistence, policy changes, and malicious callers
  - S3 anomalous behavior, data exposure, malicious callers, and penetration test activity
  - CloudTrail or S3 defense evasion
  - Attack sequences correlating IAM credential and S3 data compromise
- Apache
- Asana
- Atlassian Event Logs
- Auth0
- AWS CloudTrail
- Azure
- Check Point Harmony Email & Collaboration
- Cisco Duo
- Cisco Umbrella DNS
- Claude Compliance Logs
- Cloudflare
- Confluence Audit Records
- CrowdStrike
- Datadog Audit Trail
- Datadog Code Security
- Datadog Supply Chain Firewall
- Delinea Privilege Manager
- DNSFilter
- Email phishing
- Fastly
- Forcepoint Secure Web Gateway
- Forcepoint Security Service Edge
- GCP
- GitHub
- GitLab
- Google Workspace
- GuardDog
- HashiCorp Vault
- iboss
- IIS
- Jira Audit Records
- JumpCloud
- Keeper
- Keycloak
- Kubernetes
- LastPass
- Linux Audit Logs
- Microsoft 365
- Microsoft Defender for Endpoint
- Microsoft Entra ID
- MySQL
- Netskope
- NGINX
- NGINX Ingress Controller
- Okta
- OneLogin
- Oracle Cloud Infrastructure
- Oracle Fusion
- OSSEC Security
- Palo Alto Networks Firewall
- PingFederate
- PingOne
- PostgreSQL
- Salesforce
- SentinelOne
- Slack
- Snowflake
- Suricata
- Symantec VIP
- Tailscale
- Trellix Endpoint Security
- Twilio
- Twistlock
- Windows
- Workday
- Zeek
- Zendesk
- Zoom
- Zscaler

{{% /collapse-content %}}

<!-- TK: The current page lists "Microsoft Defender for EDR". The integration tile is named "Microsoft Defender for Endpoint". Confirm the name and use it consistently in the list and the credentials section. -->

The page has two parts:

- **Available integrations**: Integrations built for Bits Security Analyst, such as Microsoft Defender for Endpoint and VirusTotal. Click **Connect** on a tile to set it up.
- **Integration Connections**: Sources that use credentials stored in Actions Catalog. Each source is labeled with what its credentials are used for:
  - **Required for Investigations**: Bits needs these credentials to investigate signals from this source.
  - **Optional for Investigations**: Bits can investigate without these credentials, but uses them to enrich investigations.
  - **Mitigation Actions**: Bits uses these credentials to [run mitigation actions](#connect-services-for-mitigation-actions).

  Click a label at the top of the list to filter by it.

### Add credentials for a source

1. On the **Integrations** page, under **Integration Connections**, find your source.
1. Click **Add credentials**, or **Edit credentials** if the source already has a connection.
1. In the **Select or Add Connection** window, select an [existing connection][4] from Actions Catalog, or add a new one. Datadog securely stores and restricts all credentials using Actions Catalog.

Some sources need additional setup to create the connection. Follow the instructions for your source.

{{% collapse-content title="CrowdStrike" level="h4" expanded=false id="crowdstrike" %}}

1. In CrowdStrike, go to **Support and resources**, then click **API clients and keys**.
1. Click **Create API client**.
1. Select scopes for the API client:
   - Set all scopes to **Read Only**, except **NGSIEM**.
   - Set the **NGSIEM** scope to **Read and Write**. Querying NGSIEM requires POST requests, which CrowdStrike classifies as a write action.
1. After you create the API client, securely save the **Client ID**, **Secret**, and **Base URL**. The secret displays only once, and the base URL must match your CrowdStrike region.
1. In Datadog, in the **Select or Add Connection** window, in the dropdown, select **New Connection**, then click the **HTTP** tile.
1. Add the following information:
   - In the **Base URL** field, enter your CrowdStrike management URL.
   - For **Authentication Type**, select **2 Step Auth**.
1. Under **Query your access token**:
   - For **Secret Type**, select **Token Auth**, then add two tokens:

     | Token name | Token value                |
     | ---------- | -------------------------- |
     | `secret`   | Your CrowdStrike secret    |
     | `clientid` | Your CrowdStrike client ID |

   - In the **Request URL** field, enter `{your_base_url}/oauth2/token` (for example, `https://api.crowdstrike.com/oauth2/token`).
   - In the **Body** field, add your `client_id` and `client_secret`. The content type must be `application/x-www-form-urlencoded`.
1. Under **Get Access Token from Response**:
   - Set **Variable Path to Access Token** to `body.access_token`.
   - Set **Refresh Interval** to `1700`.
   - Under **Request Headers**, add the following two headers:

     | Name            | Value                    |
     | --------------- | ------------------------ |
     | `Authorization` | `Bearer {{accessToken}}` |
     | `Accept`        | `application/json`       |

1. Click **Next, Confirm Access** to verify your connection.

{{% /collapse-content %}}

{{% collapse-content title="SentinelOne" level="h4" expanded=false id="sentinelone" %}}

1. In SentinelOne, make sure you have permission to create an API token. Create a SentinelOne API service user, then assign the **Viewer** role to that user.
1. In Datadog, in the **Select or Add Connection** window, in the dropdown, select **New Connection**, then click the **HTTP** tile.
1. Add the following information:
   - In the **Description** field, Datadog recommends adding your token's expiry date, so you can find it later.
   - In the **Base URL** field, enter your SentinelOne Management Console URL.
   - Under **Token Auth**, enter a name for your token in the **Token Name** field, and your API token in the **Token Value** field.
1. On the **Headers** tab, under **Request Headers**, click **Add a Header**. Add the following two headers:

   | Name            | Value                     |
   | --------------- | ------------------------- |
   | `Authorization` | `Bearer {{ <TOKEN_NAME> }}` |
   | `Content-Type`  | `application/json`        |

   Replace `<TOKEN_NAME>` with the token name you entered in the **Token Name** field, and keep the space after `Bearer`. For example, if your token name is `s1_token`, the value is `Bearer {{ s1_token }}`.
1. Click **Next, Confirm Access** to verify your connection.

{{% /collapse-content %}}

{{% collapse-content title="Microsoft Defender for Endpoint" level="h4" expanded=false id="microsoft-defender-for-endpoint" %}}

1. In the [Microsoft Entra admin center][12], go to **Entra ID** > **App registrations**, then select **New registration**.
1. Under **API permissions**, add the **Microsoft Graph** API and grant the following _application_ permissions:
   - `ThreatHunting.Read.All`
   - `SecurityAlert.Read.All`
   - `SecurityIncident.Read.All`
   - `DeviceManagementManagedDevices.Read.All`
   - `Device.Read.All`
   - `User.Read.All`
1. Grant admin consent for the permissions.
1. Under **Certificates & secrets**, create a client secret and securely save its value. The value displays only once.
1. On the app registration's **Overview** page, copy the **Directory (tenant) ID** and **Application (client) ID**.
1. In Datadog, on the Bits Security Analyst **Integrations** page, click **Connect** on the **Microsoft Defender for Endpoint** tile, then go to the **Configure** tab.
1. Add the following information:
   - In the **Account name** field, enter a name to identify this account in Datadog.
   - In the **Microsoft Entra tenant ID** field, enter your Directory (tenant) ID.
   - In the **Application (client) ID** field, enter your Application (client) ID.
   - In the **Client secret** field, enter your client secret.
   - (Optional) In the **Description of the account scope** field, describe what the account covers, such as a tenant or business unit.
1. Click **Create Account**.

{{% /collapse-content %}}

{{% collapse-content title="VirusTotal" level="h4" expanded=false id="virustotal" %}}

The VirusTotal integration lets Bits enrich investigations with IP reputation data from your VirusTotal account.

<!-- TK: Setup steps (API key location, any account tier requirement, field names on the Configure tab). -->

1. In VirusTotal, <!-- TK -->.
1. On the Bits Security Analyst **Integrations** page, click **Connect** on the **VirusTotal** tile, then open the **Configure** tab.
1. <!-- TK -->

{{% /collapse-content %}}

## Connect services for mitigation actions

To [run mitigation actions][6] from an investigation, Bits needs a connection to the service where the action runs. Bits uses [Action Connections][4] in Actions Catalog, so the same connection can be reused by Workflow Automation.

1. On the **Integrations** page, under **Integration Connections**, click the **Mitigation Actions** label to show sources that support mitigation actions, such as AWS, Azure, Cloudflare, and CrowdStrike.
1. Click **Add credentials**, or **Edit credentials** if the source already has a connection.
1. In the **Select or Add Connection** window, select an existing connection, or create one. The connection's credentials must have permission to perform the actions you want Bits to run. For example, to let Bits suspend a user, the connection needs permission to change user status.

<!-- TK: Per-service permissions needed for each supported action. -->

## Configure user outreach

[User outreach][7] lets Bits ask the person behind a suspicious investigation, over Slack, whether the activity was theirs. You choose whether every outreach needs an analyst's approval, or whether Bits can send it on its own for detections you trust.

### Prerequisites {#user-outreach-prerequisites}

User outreach supports Slack only. Before you set it up, install the [Datadog Slack app][8] in your Slack workspace.

<!-- TK: How Bits maps a signal's user (email, username) to a Slack user. -->

### Set up user outreach

1. In Datadog, go to **Security** > **Settings** > **Bits Security Analyst** > **User Outreach**.
1. Under **Outreach Mode**, select a mode:
   - **Off**: Bits doesn't send any outreach, including outreach started by an analyst.
   - **Manual**: Analysts review and approve every outreach before it sends. Nothing sends without a click.
   - **Automated**: Bits automatically sends outreach for every rule it investigates, except rules you turn off.
1. Under **Allowed Email Domains**, enter a domain, such as `example.com`, and click **Add Domain**. Repeat for each domain. Bits only sends outreach to people whose email address is on one of these domains. At least one domain is required for **Automated** mode.
1. (Automated mode only) Under **Automated Rules**, choose which rules Bits sends outreach for automatically. By default, every Cloud SIEM and Workload Protection rule Bits investigates is turned on. To change this:
   - Expand a source to turn individual rules on or off. Use the **Rule Severity** filter or the search field to find a rule or source.
   - Click **Bulk Toggle Rules** to turn multiple rules on or off at once.

   Analysts can still start outreach manually on any rule, including rules you turn off here.

## Disable Bits Security Analyst

1. In Datadog, go to **Security** > **Settings** > **Bits Security Analyst** > [**Analyst Configuration**][1].
1. Scroll to the bottom of the page. Under **Disable Bits Security Analyst**, turn off the **Enabled** toggle.

<div class="alert alert-warning">Disabling Bits Security Analyst permanently resets all configuration settings.</div>

[1]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/analyst-configuration
[2]: /help
[3]: https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_finding-types-active.html
[4]: /actions/connections
[6]: /bits_ai/bits_security_analyst/respond#run-mitigation-actions
[7]: /bits_ai/bits_security_analyst/investigate_signals#user-outreach
[8]: /integrations/slack/?tab=datadogforslack
[10]: /account_management/rbac/permissions#cloud-security-platform
[12]: https://entra.microsoft.com

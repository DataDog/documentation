---
title: Workload Identity Federation
description: Authenticate to Datadog from the Agent, GitHub Actions, HCP Terraform, the Terraform provider, and your own programs without static API or application keys.
aliases:
    - /account_management/cloud_authentication/
    - /account_management/cloud_provider_authentication/
algolia:
  tags: ['workload identity federation', 'cloud authentication', 'aws authentication', 'terraform provider', 'agent authentication', 'github actions', 'hcp terraform', 'terraform cloud', 'dynamic provider credentials', 'custom oidc', 'delegated auth']
further_reading:
- link: "/getting_started/integrations/terraform/"
  tag: "Documentation"
  text: "Managing Datadog with Terraform"
- link: "/agent/configuration/"
  tag: "Documentation"
  text: "Agent Configuration"
- link: "/account_management/api-app-keys/"
  tag: "Documentation"
  text: "API and Application Keys"
- link: "/integrations/amazon_web_services/"
  tag: "Documentation"
  text: "AWS Integration"
---

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Workload Identity Federation is not available for the selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Overview

Workload Identity Federation lets external systems authenticate to Datadog with an identity they already have, instead of static API and application keys. For example, the Datadog Agent can use its AWS role, and a GitHub Actions workflow can use its GitHub OIDC token.

Static keys must be created, stored, rotated, and revoked, and they can leak. With Workload Identity Federation, there is no long-lived Datadog secret to manage: Each workload proves its identity and receives a short-lived credential.

## How it works

Every identity provider follows the same pattern:

1. **The workload gets proof of its identity** from the platform it runs on. Depending on the provider, this is a signed AWS request or a signed OIDC token.
2. **The workload sends the proof to Datadog.** Datadog verifies the proof with the identity provider and checks it against the mappings configured in your organization.
3. **Datadog returns a Datadog credential** if a mapping matches. The type of credential depends on the type of mapping.

| Mapping type | What the workload receives | Use it to |
|---|---|---|
| **Identity mapping** | A short-lived access token that acts as a specific Datadog user or service account | Call Datadog API endpoints, for example with the Datadog Terraform provider |
| **Intake mapping** | A Datadog API key that Datadog manages and rotates automatically | Send telemetry such as logs, metrics, and traces, for example with the Datadog Agent |

<div class="alert alert-info">Map workloads to a Datadog service account where possible, so authentication isn't tied to a specific person. Map to a user only when a person acts through the workload.</div>

## Supported identity providers

Workload Identity Federation is available on commercial Datadog sites only.

| Identity provider | Identity mappings | Intake mappings | Clients that exchange credentials for you | Status |
|---|---|---|---|---|
| [AWS](#aws) | Yes | Yes | Datadog Terraform provider, Datadog Go and Python API clients, Datadog Agent | Available |
| [GitHub Actions](#github-actions) | Yes | Yes | Datadog Workload Identity Federation GitHub Action | Preview |
| [HCP Terraform](#hcp-terraform) | Yes | No | Datadog Terraform provider | Preview |
| [Custom OIDC providers](#custom-oidc-providers) | Yes | Yes | Call the token exchange endpoints directly | Preview |

Microsoft Entra ID can also use Workload Identity Federation to provision users to Datadog over SCIM, without a stored token. Entra ID authenticates with a token from your tenant, and Datadog issues a short-lived token that can only be used for SCIM. This flow doesn't use identity or intake mappings. See [Configure SCIM with Microsoft Entra ID][14].

## Before you begin

- **Permissions**: You need the `workload_identity_federation_write` permission to create and delete mappings, and the `workload_identity_federation_read` permission to view them.
- **Organization UUID**: Every setup on this page uses your Datadog organization UUID. Find it at the top of the [**Organization Settings** > **Workload Identity Federation**][6] page.
- **Where to manage mappings**: Create mappings on the [**Organization Settings** > **Workload Identity Federation**][6] page, or with the API. For the full request and response schemas, see the [Workload Identity Federation API reference][8].

<a id="set-up-workload-identity-federation-for-aws"></a>

## AWS

Workloads that run with AWS credentials can authenticate with Datadog using their AWS identity. Examples include an EC2 instance role, an ECS task role, or an EKS pod role. AWS supports both identity mappings and intake mappings.

<a id="how-it-works-aws-authentication-process"></a>

### How AWS verification works

The client proves its AWS identity without sending AWS credentials to Datadog:

1. The client signs an [AWS Security Token Service (STS)][1] `GetCallerIdentity` request with its current AWS credentials.
2. Datadog sends the signed request to AWS STS, which returns the caller's ARN, user ID, and account ID.
3. Datadog matches the caller's ARN against your AWS mappings and returns an access token or a managed API key.

### AWS requirements

- You have configured the [Datadog-AWS integration][4] and added the AWS account that the workload runs in. See the [AWS Integration docs][3]. If the account is not integrated, Datadog cannot verify the caller and the mapping fails.
- The workload runs with AWS credentials. To create an IAM role, see the [AWS IAM role creation documentation][5].

### AWS ARN patterns

AWS mappings match the workload's **assumed-role ARN**, not its IAM role ARN:

- **IAM role ARN** (shown in the AWS Console): `arn:aws:iam::123456789012:role/my-role`
- **Assumed-role ARN** (required by Datadog): `arn:aws:sts::123456789012:assumed-role/my-role/session-name`

To find the assumed-role ARN for your workload, run `aws sts get-caller-identity` from the workload's environment and use the `Arn` field of the response.

The session name at the end of an assumed-role ARN often changes from run to run, so most patterns end with a wildcard. Wildcard rules:
- Wildcards (`*`) are only allowed in the last portion of the resource ARN.
- You must specify a specific resource before the wildcard.
- Wildcards cannot be placed in the middle of the ARN.

For example, `arn:aws:sts::123456789012:assumed-role/DatadogTerraformerRole/*` matches these ARNs:
- `arn:aws:sts::123456789012:assumed-role/DatadogTerraformerRole/run-abcdefghijk`
- `arn:aws:sts::123456789012:assumed-role/DatadogTerraformerRole/session-xyz789`

### Create an AWS identity mapping

An AWS identity mapping lets workloads with a matching ARN call the Datadog API as a Datadog user or service account.

#### Using the UI

{{< img src="account_management/workload_identity_federation/identity-mappings-list.png" alt="Identity Mappings tab in the Workload Identity Federation page, showing the Org UUID field and a list of AWS ARN patterns mapped to Datadog users and service accounts" style="width:100%;" >}}

1. Navigate to [**Organization Settings** > **Workload Identity Federation**][6] and click the **Identity Mappings** tab.
2. Click {{< ui >}}\+ New Mapping{{< /ui >}}.
3. Select **AWS** as the **Identity Provider**.
4. Enter an assumed-role ARN pattern in **Source Pattern (ARN)**. See the [AWS ARN patterns](#aws-arn-patterns) section.
5. Select the **Target Identity**: the Datadog user or service account the workload authenticates as.
6. Click {{< ui >}}Create Mapping{{< /ui >}}.

{{< img src="account_management/workload_identity_federation/identity-mapping-create.png" alt="Create Identity Mapping dialog with AWS selected as the Identity Provider, and fields for Source Pattern (ARN) and Target Identity." style="width:70%;" >}}

#### Using the API

Create mappings with the `/api/v2/cloud_auth/aws/persona_mapping` endpoint. It takes an `arn_pattern` and the `account_identifier` of the target Datadog user or service account:
- For a **user**, use the email shown in the user's Datadog profile.
- For a **service account**, use its email address or its UUID. To find the UUID, go to {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Service accounts{{< /ui >}}, click the service account, and copy the `service_account_id` from the URL.

**Example**: An API call that maps an AWS role to a Datadog service account, `terraform-service-account@myorg.com`.

```bash
# Example: map an AWS role to a Datadog service account
curl -X POST "{{< region-param key=dd_api code="true" >}}/api/v2/cloud_auth/aws/persona_mapping" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
-d '{
  "data": {
    "type": "aws_cloud_auth_config",
    "attributes": {
      "account_identifier": "terraform-service-account@myorg.com",
      "arn_pattern": "arn:aws:sts::123456789012:assumed-role/terraform-runner/*"
    }
  }
}'
```

To list existing mappings:

```bash
curl -X GET "{{< region-param key=dd_api code="true" >}}/api/v2/cloud_auth/aws/persona_mapping" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}"
```

### Use AWS credentials with the Terraform provider or API clients

The Datadog Terraform provider version 3.70 or later can authenticate with an AWS identity mapping. These API clients also support AWS identity mappings:
- Datadog Go API client (`datadog-api-client-go`) version 2.44.0 or later
- Datadog Python API client (`datadog-api-client-python`) version 2.48.0 or later

To switch the Terraform provider from static keys, replace the keys in your provider block:

```hcl
# Old configuration
provider "datadog" {
  api_key = var.datadog_api_key
  app_key = var.datadog_app_key
}
```

Replace them with your organization UUID and the AWS provider type:

```hcl
# New configuration using AWS authentication
provider "datadog" {
  org_uuid             = var.datadog_org_uuid
  cloud_provider_type  = "aws"
}
```

The provider uses the AWS credentials available in its environment, such as environment variables, an AWS credentials file, or an instance role. To pass AWS credentials explicitly instead:

```hcl
provider "datadog" {
  org_uuid              = var.datadog_org_uuid
  cloud_provider_type   = "aws"
  aws_access_key_id     = var.aws_access_key_id
  aws_secret_access_key = var.aws_secret_access_key
  aws_session_token     = var.aws_session_token  # If using temporary credentials
}
```

The Python API client can also authenticate with an AWS identity mapping instead of API and application keys. Before you run the following example, set these environment variables:

- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and `AWS_SESSION_TOKEN`. The Python client reads AWS credentials only from these variables.
- `DD_ORG_UUID`: your organization UUID
- `DD_SITE`: your Datadog site ({{< region-param key="dd_site" code="true" >}})

```python
import os
from datadog_api_client import ApiClient, Configuration
from datadog_api_client.aws import AWSAuth
from datadog_api_client.v2.api.teams_api import TeamsApi

configuration = Configuration()
configuration.delegated_auth_provider = AWSAuth()
configuration.delegated_auth_org_uuid = os.environ["DD_ORG_UUID"]

with ApiClient(configuration) as api_client:
    print(TeamsApi(api_client).list_teams())
```


For the Go API client, see the [AWS authentication example][13].

### Create an AWS intake mapping

An AWS intake mapping lets Datadog Agents with a matching ARN send telemetry. Unlike an identity mapping, an intake mapping takes only an ARN pattern, because the Agent sends data instead of acting as a Datadog user. Datadog provisions, configures, and rotates the underlying API key for you.

#### Using the UI

{{< img src="account_management/workload_identity_federation/intake-mappings-list.png" alt="Intake Mappings tab in the Workload Identity Federation page, showing the Org UUID field and a list of AWS ARN patterns authorized for Agent authentication" style="width:100%;" >}}

1. Navigate to [**Organization Settings** > **Workload Identity Federation**][6] and click the **Intake Mappings** tab.
2. Click {{< ui >}}\+ New Mapping{{< /ui >}}.
3. Select **AWS** as the **Identity Provider**.
4. Enter an assumed-role ARN pattern in **Source Pattern (ARN)**, for example `arn:aws:sts::123456789012:assumed-role/DatadogAgentRole/*`. See the [AWS ARN patterns](#aws-arn-patterns) section.
5. Click {{< ui >}}Create Mapping{{< /ui >}}.

{{< img src="account_management/workload_identity_federation/intake-mapping-create.png" alt="Create Intake Mapping dialog with AWS selected as the Identity Provider, a Source Pattern (ARN) field, and collapsed Additional settings." style="width:70%;" >}}

#### Using the API

Create intake mappings with the `/api/v2/cloud_auth/aws/intake_mapping` endpoint.

**Example**: An API call that authorizes Agents running with the `DatadogAgentRole` IAM role.

```bash
curl -X POST "{{< region-param key=dd_api code="true" >}}/api/v2/cloud_auth/aws/intake_mapping" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
-d '{
  "data": {
    "type": "aws_cloud_auth_intake_mapping",
    "attributes": {
      "arn_pattern": "arn:aws:sts::123456789012:assumed-role/DatadogAgentRole/*"
    }
  }
}'
```

To list existing intake mappings:

```bash
curl -X GET "{{< region-param key=dd_api code="true" >}}/api/v2/cloud_auth/aws/intake_mapping" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}"
```

To delete an intake mapping:

```bash
curl -X DELETE "{{< region-param key=dd_api code="true" >}}/api/v2/cloud_auth/aws/intake_mapping/<MAPPING_UUID>" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}"
```

<a id="set-up-workload-identity-federation-for-the-datadog-agent"></a>

### Configure the Datadog Agent

The Agent exchanges its AWS identity for a managed API key that Datadog rotates automatically. The Agent supports only AWS credentials.

#### Supported Agent versions and AWS credentials

Support depends on the Agent version, the Agent type, and how the Agent obtains AWS credentials.

| How the Agent gets AWS credentials | Agent 7.78-7.81 | Agent 7.82 | Agent 7.83+ |
|---|---|---|---|
| Environment variables (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`) | All Agents | All Agents | All Agents |
| EC2 instance metadata service (IMDS) role | Core Agents only | Core Agents only | All Agents |
| EKS IRSA (`AWS_ROLE_ARN`, `AWS_WEB_IDENTITY_TOKEN_FILE`) | Not supported | Core Agents only | All Agents |
| ECS task role or EKS Pod Identity (`AWS_CONTAINER_CREDENTIALS_*`) | Not supported | Core Agents only | All Agents |

**Core Agents**: The Agent, Cluster Agent, Process Agent, Security Agent, System Probe, and the installer.

**All Agents**: Core Agents plus the Trace Agent, standalone DogStatsD, the Private Action Runner, the IoT Agent, and the Heroku Agent.

The OpenTelemetry Collector (`otel-agent`) does not support Workload Identity Federation.

<div class="alert alert-info">For an unsupported Agent type, identity provider, or way of supplying credentials, <a href="/help/">open a feature request with Datadog Support</a>.</div>

#### Global configuration

After you [create an AWS intake mapping](#create-an-aws-intake-mapping), add the `delegated_auth` section to your `datadog.yaml` file to enable Workload Identity Federation for all Agent data:

```yaml
delegated_auth:
  org_uuid: <YOUR_ORG_UUID>
```

The Agent detects when it runs in an AWS environment and uses the available AWS credentials.

#### Provider-specific options

To configure AWS as the provider explicitly, and to set provider-specific options, use the `provider` and `aws` subsections:

```yaml
delegated_auth:
  org_uuid: <YOUR_ORG_UUID>
  provider: aws  # Optional: auto-detects if omitted
  aws:
    region: <AWS_REGION>  # Optional: auto-detects from IMDS if omitted or uses global STS
```

Replace `<AWS_REGION>` with the AWS region to use for STS authentication (for example, `us-east-1`).

#### Per-product configuration

You can enable delegated authentication for specific Agent products independently. Use this to send different data types to different Datadog organizations, or to use Workload Identity Federation for only some products.

To enable delegated authentication for logs only:

```yaml
logs_config:
  delegated_auth:
    org_uuid: <YOUR_ORG_UUID>
```

To use different organizations for different products:

```yaml
delegated_auth:
  org_uuid: <YOUR_GLOBAL_ORG_UUID>
  provider: aws
  aws:
    region: <AWS_REGION>

logs_config:
  delegated_auth:
    org_uuid: <YOUR_LOGS_ORG_UUID>
```

<div class="alert alert-info">Provider-specific settings (such as <code>provider</code> and <code>aws</code>) are only configured in the global <code>delegated_auth</code> section. Per-product sections only support <code>org_uuid</code>.</div>

#### Fallback behavior

If delegated authentication fails for any reason, the Agent falls back to the API key configured in your `datadog.yaml` file. This fallback limits the risk to your existing configuration during onboarding and protects against authentication service disruptions.

To keep the fallback, leave your existing `api_key` alongside the new `delegated_auth` configuration:

```yaml
api_key: <YOUR_API_KEY>

delegated_auth:
  org_uuid: <YOUR_ORG_UUID>
```

<a id="set-up-workload-identity-federation-for-github-actions"></a>

## GitHub Actions

<div class="alert alert-info">Workload Identity Federation for GitHub Actions is in Preview.</div>

A GitHub Actions workflow can exchange its GitHub OIDC token for a short-lived Datadog credential. You do not need to store Datadog keys as GitHub secrets. GitHub Actions supports both identity mappings and intake mappings.

Workload Identity Federation accepts OIDC tokens from GitHub Actions on `github.com`. GitHub Enterprise Server and GitHub Enterprise Cloud with data residency are not supported.

### GitHub Actions requirements

- Your workflow grants the `id-token: write` permission so GitHub can issue its OIDC token.

### Create a GitHub Actions mapping

GitHub Actions mappings match claims in the workflow's OIDC token. See the [Match GitHub claims safely](#match-github-claims-safely) section.

#### Using the UI

1. Navigate to [**Organization Settings** > **Workload Identity Federation**][6] and click the **Identity Mappings** tab (for API access) or the **Intake Mappings** tab (for telemetry).
2. Click {{< ui >}}\+ New Mapping{{< /ui >}}.
3. Select **GitHub** as the **Identity Provider**.
4. Under **Claim Matchers**, enter the `sub` pattern, then click {{< ui >}}Add claim{{< /ui >}} for each additional claim the token must match.
5. For an identity mapping, select the **Target Identity**: the Datadog user or service account the workflow authenticates as.
6. Click {{< ui >}}Create Mapping{{< /ui >}}.

#### Using the API

Create mappings with the `/api/v2/wif/github/persona_mapping` (identity) and `/api/v2/wif/github/intake_mapping` (intake) endpoints. Both endpoints take a `claim_matchers` object. Identity mappings also take the `account_identifier` of the target Datadog user or service account.

**Example**: An API call that maps workflows from one GitHub repository to a Datadog service account, `terraform-service-account@myorg.com`.

```bash
# Example: map a GitHub repository to a Datadog service account
curl -X POST "{{< region-param key=dd_api code="true" >}}/api/v2/wif/github/persona_mapping" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
-d '{
  "data": {
    "type": "github_oidc_auth_config",
    "attributes": {
      "account_identifier": "terraform-service-account@myorg.com",
      "claim_matchers": {
        "sub": "repo:my-org/.*",
        "repository": "my-org/my-repo",
        "repository_owner_id": "123456789"
      }
    }
  }
}'
```

### Match GitHub claims safely

Claim matchers are regular expressions matched against the full value of each claim in the workflow's OIDC token.

**Required claim**: Every mapping must include a `sub` matcher that pins a GitHub owner, such as `repo:my-org/.*`. This scopes the mapping to a single GitHub organization or user.

**Recommended claims**: Pin `repository_owner_id` or `repository_id` exactly (these claims accept only literal digits), and narrow the mapping further with `repository` plus `ref` or `environment`. Other supported claims are `repository_owner`, `workflow`, `workflow_ref`, `job_workflow_ref`, `event_name`, `actor`, `actor_id`, `enterprise`, `enterprise_id`, `ref_type`, `repository_visibility`, and `runner_environment`. `actor_id` and `enterprise_id` also accept only literal digits. `ref_type`, `repository_visibility`, and `runner_environment` accept only the values listed in [GitHub's OIDC token claims reference][9], separated by `|` to allow more than one.

<div class="alert alert-warning">Wildcards can over-match. A <code>ref</code> pattern like <code>refs/heads/main.*</code> also matches <code>refs/heads/main-test</code>, a branch that anyone with push access can create. Match exact values where you can, such as <code>refs/heads/main</code>.</div>

### Use the GitHub action in a workflow

The official [Datadog Workload Identity Federation GitHub Action][7] exchanges the workflow's OIDC token for a Datadog credential. Pin a released tag such as `@v1`.

The action has two entry points, one per mapping type:

| Mapping type | Action path | Output |
|---|---|---|
| Identity mapping | `DataDog/datadog-workload-identity-federation-github-action/identity@v1` | `access_token` |
| Intake mapping | `DataDog/datadog-workload-identity-federation-github-action/intake@v1` | `api_key` |

Both entry points take the same inputs: `org_uuid` (required) and `site` (defaults to `datadoghq.com`). The action requests the GitHub OIDC token for the audience `datadog/<org_uuid>`, so set `org_uuid` to the organization where you created the mapping.

**Example**: A workflow that uses an identity mapping to call the Datadog API.

```yaml
name: Call the Datadog API

on:
  workflow_dispatch:

permissions: {}

jobs:
  call-api:
    runs-on: ubuntu-latest
    permissions:
      id-token: write  # Needed to federate the OIDC token.
    steps:
      - name: Get Datadog access token
        id: wif
        uses: DataDog/datadog-workload-identity-federation-github-action/identity@v1
        with:
          org_uuid: <YOUR_ORG_UUID>
          site: {{< region-param key="dd_site" code="true" >}}

      - name: Fetch the current user profile
        env:
          DD_ACCESS_TOKEN: ${{ steps.wif.outputs.access_token }}
          DD_SITE: {{< region-param key="dd_site" code="true" >}}
        run: |
          set -euo pipefail
          curl -fsS \
            -H "Accept: application/json" \
            -H "Authorization: Bearer ${DD_ACCESS_TOKEN}" \
            "https://api.${DD_SITE}/api/v2/current_user"
```

The example calls `/api/v2/current_user` because it is read-only and shows which Datadog identity the token maps to. Use the access token to call other Datadog API endpoints in the same way.

For an intake mapping, use the `intake` entry point. It returns an `api_key` for sending telemetry.

### Run the Datadog Terraform provider from GitHub Actions

The Datadog Terraform provider (version 4.11.0 or later) accepts the identity action's `access_token` as a bearer token. Set the `DD_BEARER_TOKEN` environment variable in the step that runs Terraform:

```yaml
      - name: Terraform apply
        env:
          DD_BEARER_TOKEN: ${{ steps.wif.outputs.access_token }}
        run: terraform apply -auto-approve
```

Leave `api_key`, `app_key`, and `cloud_provider_type` unset in the provider block so the provider uses the bearer token. For sites other than US1, also set the provider's `api_url`:

```hcl
provider "datadog" {
  # api_key, app_key, and cloud_provider_type are not set, so the provider uses DD_BEARER_TOKEN.
  api_url = "{{< region-param key=dd_api code="true" >}}/"
}
```

## HCP Terraform

<div class="alert alert-info">Workload Identity Federation for HCP Terraform is in Preview.</div>

An [HCP Terraform][10] (formerly Terraform Cloud) run can exchange its workload identity token for a short-lived Datadog credential, using HCP Terraform [dynamic provider credentials][11]. You do not need to store Datadog keys as workspace variables. HCP Terraform supports only identity mappings, not intake mappings.

Workload Identity Federation accepts HCP Terraform tokens from the `app.terraform.io` and `app.eu.terraform.io` issuers. Self-hosted Terraform Enterprise is not supported. Runs that execute locally, such as runs in workspaces that use local execution mode, do not receive a workload identity token.

### HCP Terraform requirements

- Datadog Terraform provider version 4.26.0 or later.
- If your workspace uses self-hosted HCP Terraform agents, agent version 1.12.0 or later.

### Create an HCP Terraform mapping

HCP Terraform mappings match the `sub` claim of the run's workload identity token. The claim has the format `organization:<ORG>:project:<PROJECT>:workspace:<WORKSPACE>:run_phase:<PHASE>`, where `<PHASE>` is `plan` or `apply`.

#### Using the UI

1. Navigate to [**Organization Settings** > **Workload Identity Federation**][6] and click the **Identity Mappings** tab.
2. Click {{< ui >}}\+ New Mapping{{< /ui >}}.
3. Select **HCP Terraform** as the **Identity Provider**.
4. Choose the HCP Terraform region that matches your HCP Terraform organization URL: **Global (app.terraform.io)** or **Europe (app.eu.terraform.io)**.
5. Enter your **HCP Terraform organization**, and choose the project, workspace, and run phase to match. You can match all projects, all workspaces, or both plan and apply runs.
6. Choose the **Target Identity**: an existing user or service account, or a new service account.
7. Click {{< ui >}}Create Mapping{{< /ui >}}.

After you create the mapping, the dialog shows the audience value to set in HCP Terraform.

#### Using the API

Create mappings with the `/api/v2/wif/terraform/persona_mapping` endpoint. It takes the `issuer_url` of your HCP Terraform region (`https://app.terraform.io` or `https://app.eu.terraform.io`), a `sub_pattern`, and the `account_identifier` of the target Datadog user or service account.

**Example**: An API call that maps `plan` and `apply` runs from one HCP Terraform workspace to a Datadog service account, `terraform-service-account@myorg.com`.

```bash
# Example: map an HCP Terraform workspace to a Datadog service account
curl -X POST "{{< region-param key=dd_api code="true" >}}/api/v2/wif/terraform/persona_mapping" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
-d '{
  "data": {
    "type": "terraform_cloud_auth_config",
    "attributes": {
      "issuer_url": "https://app.terraform.io",
      "sub_pattern": "organization:my-org:project:my-project:workspace:datadog-prod:run_phase:*",
      "account_identifier": "terraform-service-account@myorg.com"
    }
  }
}'
```

The response includes an `audience` attribute with the value `datadog/<YOUR_ORG_UUID>`. Use this value in the next step.

**Sub pattern rules**:
- Use `*` to match any value for an entire segment, for example `workspace:*`. A `*` inside a segment, such as `workspace:prod-*`, is matched literally.
- The organization segment cannot be `*`.
- Within an HCP Terraform region, a pattern is rejected if it duplicates an existing mapping. It is also rejected if it can match the same token as a mapping to a different Datadog identity.

### Set the audience variable in HCP Terraform

In HCP Terraform, add an environment variable to the workspace, or to a variable set applied to it:

| Key | Value | Category |
|---|---|---|
| `TFC_WORKLOAD_IDENTITY_AUDIENCE_DATADOG` | `datadog/<YOUR_ORG_UUID>` | Environment variable |

HCP Terraform then injects a workload identity token for that audience into each run as `TFC_WORKLOAD_IDENTITY_TOKEN_DATADOG`. Do not set that variable yourself.

### Configure the Datadog Terraform provider for HCP Terraform

The provider detects the HCP Terraform workload identity token and exchanges it for a Datadog credential. Leave `api_key`, `app_key`, `bearer_token`, and `cloud_provider_type` unset in the provider block, including through Terraform variables. Credentials set in the provider block take precedence over the workload identity token.

```hcl
provider "datadog" {
  # Set api_url to your Datadog site. The HCP Terraform region does not select it.
  api_url = "{{< region-param key=dd_api code="true" >}}/"
}
```

To test the mapping, start a plan-only run in the workspace. If the run fails to authenticate, check that the run's `sub` claim matches the mapping's sub pattern and run phase. Also check that the audience variable matches the value from the mapping.

For other options, including untagged tokens and custom token tags, see the provider's [dynamic provider credentials guide][12].

## Custom OIDC providers

<div class="alert alert-info">Workload Identity Federation for custom OIDC providers is in Preview.</div>

Any workload that can obtain a signed OIDC token from an identity provider you control can exchange that token for a short-lived Datadog credential. Examples include a CI system, a Kubernetes cluster, or a corporate identity provider. Custom OIDC providers support both identity mappings and intake mappings.

Use a custom OIDC provider when your workload's identity provider is not AWS, GitHub Actions, or HCP Terraform. Those providers have dedicated setups on this page, and their issuers are rejected as custom OIDC providers.

### Custom OIDC requirements

- Your identity provider publishes its signing keys over HTTPS, through an OIDC discovery document or a JSON Web Key Set (JWKS) URL.
- The workload's tokens carry your Datadog organization UUID, either in a `dd_org_uuid` claim or as an audience of the form `datadog/<YOUR_ORG_UUID>`.

### Register the OIDC provider in Datadog

A provider tells Datadog how to validate tokens from your identity provider. The token's `iss` claim must exactly match the provider's issuer URL. You cannot change a provider's issuer URL or key discovery type after you create it. To change them, delete the provider and create a new one. A provider cannot be deleted while a mapping references it.

#### Using the UI

1. Navigate to [**Organization Settings** > **Workload Identity Federation**][6] and click the **OIDC Providers** tab.
2. Click {{< ui >}}Add Provider{{< /ui >}}.
3. Enter a **Name** and the **Issuer URL**.
4. Under **Key discovery**, select **OIDC discovery** to read signing keys from the issuer's discovery document, or **Direct JWKS URL** and enter the **JWKS URL**.
5. Under **Org routing**, choose whether tokens identify your Datadog organization with a `dd_org_uuid` claim or a `datadog/<YOUR_ORG_UUID>` audience.
6. Enter one or more **Audiences** that tokens must carry.
7. Optionally, add **Required claims** that every token from this provider must match.
8. Click {{< ui >}}Create Provider{{< /ui >}}.

#### Using the API

Create providers with the `/api/v2/wif/oidc/provider` endpoint.

```bash
# Example: register an OIDC provider that uses OIDC discovery
curl -X POST "{{< region-param key=dd_api code="true" >}}/api/v2/wif/oidc/provider" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
-d '{
  "data": {
    "type": "custom_oidc_provider_config",
    "attributes": {
      "provider_name": "ci-idp",
      "issuer_url": "https://idp.example.com",
      "discovery_type": "oidc_discovery",
      "audiences": ["datadog/<YOUR_ORG_UUID>"],
      "org_uuid_source": "aud"
    }
  }
}'
```

Provider attributes:

- `provider_name` (required): A name for the provider, unique in your organization.
- `issuer_url` (required): The HTTPS issuer URL, unique in your organization. Must use a DNS hostname and cannot contain credentials or a query string.
- `discovery_type` (required): `oidc_discovery` or `direct_jwks`.
- `jwks_url`: Required when `discovery_type` is `direct_jwks`.
- `audiences` (required): At least one audience that tokens must carry.
- `org_uuid_source`: `dd_org_uuid` (default) reads the organization UUID from the `dd_org_uuid` claim. `aud` also accepts a `datadog/<YOUR_ORG_UUID>` audience, which must be listed in `audiences`.
- `required_claims`: Claim matchers that every token from this provider must pass, in addition to its mapping's matchers. Uses the same format as [mapping claim matchers](#match-custom-oidc-claims-safely).

<div class="alert alert-warning">If your issuer is shared by many tenants, such as <code>accounts.google.com</code> or <code>gitlab.com</code>, pin your tenant. A tenant is a separate organization or account that uses the same issuer, such as another GitLab group. Add a <code>required_claims</code> entry with <code>exact</code> mode for a claim that identifies your tenant. Without it, tokens from other tenants of the same issuer could match your mappings.</div>

### Create a custom OIDC mapping

Custom OIDC mappings reference a registered provider and match claims in the workload's token. See [Match custom OIDC claims safely](#match-custom-oidc-claims-safely).

#### Using the UI

1. Navigate to [**Organization Settings** > **Workload Identity Federation**][6] and click the **Identity Mappings** tab (for API access) or the **Intake Mappings** tab (for telemetry).
2. Click {{< ui >}}\+ New Mapping{{< /ui >}}.
3. Select **Custom OIDC** as the **Identity Provider**, then select the **OIDC Provider** you registered. If the list is empty, [register a provider](#register-the-oidc-provider-in-datadog) first.
4. Under **Claim Matchers**, add each claim that the workload's token must match.
5. For an identity mapping, select the Datadog user or service account the workload authenticates as.
6. Click {{< ui >}}Create Mapping{{< /ui >}}.

#### Using the API

Create mappings with the `/api/v2/wif/oidc/persona_mapping` (identity) and `/api/v2/wif/oidc/intake_mapping` (intake) endpoints. Both take the `provider_id` of a registered provider and a `claim_matchers` list. Identity mappings also take the `account_uuid` of the target Datadog user or service account.

**Example**: An API call that maps a CI pipeline's tokens to a Datadog service account.

```bash
# Example: map tokens for one CI project to a Datadog service account
curl -X POST "{{< region-param key=dd_api code="true" >}}/api/v2/wif/oidc/persona_mapping" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
-d '{
  "data": {
    "type": "custom_oidc_identity_mapping",
    "attributes": {
      "provider_id": "<PROVIDER_ID>",
      "account_uuid": "<SERVICE_ACCOUNT_UUID>",
      "claim_matchers": [
        { "claim": "sub", "mode": "glob", "values": ["project:my-team/deploy:*"] },
        { "claim": "environment", "mode": "exact", "values": ["production"] }
      ]
    }
  }
}'
```

### Match custom OIDC claims safely

Each claim matcher has a `claim` name, a `mode`, and a list of `values`. A token must pass every matcher in a mapping. A matcher passes when the claim equals any one of its values.

- **`exact`** (default): case-sensitive string equality.
- **`glob`**: matches the whole claim value. `*` matches any run of characters, including `/`. `?` matches one character. There is no escaping.

Every mapping must include at least one `exact` matcher, or a `glob` matcher with at least three literal characters before the first wildcard in each value. You cannot match on `iss`, `aud`, `exp`, `iat`, `nbf`, `jti`, or `dd_org_uuid`. Datadog validates those claims separately.

<div class="alert alert-warning">Glob patterns can over-match, because <code>*</code> also matches <code>/</code>. A pattern like <code>project:my-team*</code> also matches <code>project:my-team-other/...</code>. Match exact values where you can, and pin the claims that identify your workload most narrowly.</div>

### Exchange the workload's token for a Datadog credential

To exchange a token, call the exchange endpoint and send the OIDC token in the `Authorization` header. Add the `oidc-` prefix to the token, as in the examples below.

**Identity mapping**: request a Datadog access token, then use it as a bearer token.

```bash
DD_ACCESS_TOKEN=$(curl -fsS -X POST "{{< region-param key=dd_api code="true" >}}/api/v2/delegated-token" \
  -H "Authorization: Delegated oidc-${OIDC_TOKEN}" \
  | jq -r '.data.attributes.access_token')

curl -fsS "{{< region-param key=dd_api code="true" >}}/api/v2/current_user" \
  -H "Authorization: Bearer ${DD_ACCESS_TOKEN}"
```

The access token is short-lived. The response's `expires` attribute gives its expiration time. Request a new token when it expires.

**Intake mapping**: request a Datadog API key for sending telemetry.

```bash
DD_API_KEY=$(curl -fsS -X POST "{{< region-param key=dd_api code="true" >}}/api/v2/intake-key" \
  -H "Authorization: Delegated oidc-${OIDC_TOKEN}" \
  | jq -r '.data.attributes.api_key')
```

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.aws.amazon.com/STS/latest/APIReference/welcome.html
[3]: /integrations/amazon-web-services/
[4]: https://app.datadoghq.com/integrations/amazon-web-services
[5]: https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create.html
[6]: https://app.datadoghq.com/organization-settings/workload-identity-federation
[7]: https://github.com/DataDog/datadog-workload-identity-federation-github-action
[8]: /api/latest/cloud-authentication/
[9]: https://docs.github.com/en/actions/reference/security/oidc#oidc-token-claims
[10]: https://developer.hashicorp.com/terraform/cloud-docs
[11]: https://developer.hashicorp.com/terraform/cloud-docs/dynamic-provider-credentials
[12]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/guides/dynamic_provider_credentials
[13]: https://github.com/DataDog/datadog-api-client-go/blob/master/examples/datadog/aws.go
[14]: /account_management/scim/entra/

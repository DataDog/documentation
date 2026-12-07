---
title: Agentic Onboarding
description: Set up Datadog with the Pup CLI, the Datadog MCP Server, or agent skills for AI coding agents.
aliases:
- /agentic_onboarding/setup/
- /product_analytics/agentic_onboarding/
- /real_user_monitoring/application_monitoring/agentic_onboarding/
- /security/application_security/agentic_onboarding/
further_reading:
- link: "https://github.com/datadog-labs/agent-skills"
  tag: "GitHub"
  text: "Datadog skills for AI agents"
- link: "https://www.datadoghq.com/blog/serverless-agentic-onboarding/"
  tag: "Blog"
  text: "Instrument serverless apps with agentic onboarding"
- link: "https://www.datadoghq.com/blog/agentic-onboarding/"
  tag: "Blog"
  text: "Let your AI agent set up Datadog with Agentic Onboarding"
---

## Overview

Agentic Onboarding is a set of AI-driven tools that automate Datadog instrumentation for your applications and infrastructure:

- [Pup CLI](#pup-cli): Set up Datadog from a terminal with `pup setup`, without a coding assistant.
- [MCP server](#mcp-server): Set up Datadog through a coding assistant (such as Claude Code or Cursor), which handles framework detection and configuration from your IDE.
- [Agent skills](#agent-skills): Add Datadog instructions to your coding agent so it can set up Datadog from a plain-language goal and handle other Datadog tasks.

These paths are complementary and use the same Datadog account. For example, you can install the Datadog MCP Server in your IDE and run the CLI in a terminal.

## Pup CLI

The [Pup CLI][20] sets up Datadog from your terminal. It doesn't need your own coding assistant or AI model, so setup doesn't use your model tokens. Use the CLI when:

- You don't have access to your own coding assistant or AI model.
- You don't want to spend your model tokens on setup.
- You don't want to install an MCP server.
- You need to create a Datadog account, which the MCP setup doesn't support.

The Pup CLI can:

- Create a Datadog account end-to-end from the terminal
- Link an existing Datadog account to your local environment
- Instrument local infrastructure as code (Terraform, Helm, Kustomize, Ansible, Pulumi, raw Kubernetes manifests, Docker Compose files) by editing files in place
- Instrument local application code by adding SDK initialization and configuration for supported frontends and backends

### Prerequisites

- Node.js 22 or later. `pup setup` runs Datadog's setup package with `npx`, so it needs Node.js even if you installed Pup with Homebrew or a prebuilt binary.

### Supported products

The Pup CLI can set up the following products. Pass the value in the `--product` column to the `--product` flag:

| Product | `--product` |
|---------|------------|
| Agent Observability | `llm-obs` |
| Amazon ECS | `ecs` |
| App and API Protection | `app_and_api_protection` |
| Code Coverage | `ci_code_coverage` |
| Docker | `docker` |
| Error Tracking | `error-tracking` |
| Infrastructure Monitoring (Kubernetes) | `infra-monitoring` |
| Linux | `linux` |
| OpenTelemetry | `otel` |
| Product Analytics | `product-analytics` |
| Real User Monitoring (RUM) | `rum` |
| Serverless Monitoring | `serverless` |
| Studio | `studio` |
| Test Optimization | `test-optimization` |

#### Product-specific flags

Some products accept extra, optional flags alongside `--product`. Each flag takes a value:

| `--product` | Flags |
|-------------|-------|
| `ci_code_coverage`, `llm-obs`, `serverless`, `test-optimization` | `--api-key`: Datadog API key. |
| `docker` | `--products`: Comma-separated products to enable: `infra`, `apm`, `logs`. Defaults to all three.<br>`--library-versions`: Tracer library versions, such as `java:v1,python:v4`.<br>`--env`: Environment tag. Sets `DD_ENV`. |
| `ecs` | `--ecs-launch-type`: `fargate` or `ec2`.<br>`--ecs-deployment-method`: `cli`, `terraform`, `cdk`, or `cloudformation`. |
| `error-tracking`, `product-analytics`, `rum`, `studio` | `--rum-application-id` (alias: `--app-id`): RUM application ID. |
| `infra-monitoring` | `--enabled-products` (alias: `--k8s-products`): Comma-separated products to enable, such as `infrastructure,logs,apm,otel`.<br>`--k8s-distro`: Kubernetes distribution, such as `gke`, `eks`, `aks`, or `minikube`.<br>`--k8s-cluster-name`: Cluster name.<br>`--k8s-env-name`: Environment tag.<br>`--k8s-library-versions`: Tracer library versions, such as `java:v1,python:v4`.<br>`--k8s-target-namespaces`: Comma-separated namespaces to include.<br>`--k8s-disabled-namespaces`: Comma-separated namespaces to exclude.<br>`--k8s-registry`: Container registry for Datadog images, such as a mirror or private registry. |
| `linux` | `--products`: Comma-separated products to enable: `infra`, `apm`, `logs`, `otel`. Defaults to `infra,apm,logs`.<br>`--env`: Environment tag. Sets `DD_ENV`. |
| `llm-obs` | `--llm-obs-app`: LLM application name. Sets `DD_LLMOBS_ML_APP`. |
| `product-analytics`, `rum` | `--rum-client-token`: RUM client token. |
| `rum` | `--rum-framework`: `react`, `vue`, `angular`, `nextjs`, `browser`, `react-native`, or `expo`. |
| `serverless` | `--serverless-compute-type`: `aws-lambda`, `gcp-cloud-run`, `gcp-cloud-run-functions`, or `azure-container-apps`.<br>`--serverless-runtime`: `nodejs`, `python`, `java`, `ruby`, `dotnet`, `go`, or `php` (`php` is supported for Cloud Run and Container Apps only).<br>`--development-framework`: `aws-cdk`, `aws-sam`, `serverless-framework`, `terraform`, `ci`, or `other`.<br>`--use-otel true`: Instrument with the OpenTelemetry SDK, sending directly to the Datadog OTLP intake. |

For example:

```shell
npx @datadog/pup setup --site datadoghq.com --product ecs --ecs-launch-type fargate --ecs-deployment-method terraform
```

### Run the setup command

Run `pup setup` with `npx`, passing `--site` to target your [Datadog site][16] ({{< region-param key=dd_site code="true" >}}). You don't need to install Pup first, because `npx` downloads it. If Pup is already [installed][20], run `pup setup` directly instead of `npx @datadog/pup setup`, using the same flags.

If you've logged in with [`pup auth login`][22], `pup setup` uses that login.

You have two options, depending on whether you already have a Datadog account:

   {{< tabs >}}
   {{% tab "Interactive setup" %}}
1. Use this option if you don't have a Datadog account, or if you want the CLI to recommend products based on your code analysis. The CLI steps you through account setup, repository analysis, and product recommendations.

   ```shell
   npx @datadog/pup setup --site datadoghq.com
   ```
   Replace the value of `--site` with the Datadog site for your account: ({{< region-param key=dd_site code="true" >}}).

1. Press <kbd>Enter</kbd> at the welcome screen and choose whether you have a Datadog account. A browser opens for OAuth (or for account creation if you don't have an account yet). Complete the flow and grant access to your Datadog account.
1. Enter the path to the repository you want to instrument.
1. With your consent, the CLI analyzes the repository in read-only mode to detect your stack.
1. Based on the detected stack, the CLI recommends up to three supported Datadog products. Recommendations are selected by default. Deselect individual recommendations, confirm the selection, or choose **View all setup options** to use the full list of setup options instead.
   
   {{% /tab %}}
   
   {{% tab "Direct setup" %}}
1. Use this option if you already have a Datadog account and know which product you want to install. Add the `--product` flag to go straight to setup and skip repository analysis and product recommendations.

   ```shell
   npx @datadog/pup setup --site datadoghq.com --product <PRODUCT>
   ```

   - Replace the value of `--site` with the Datadog site for your account: ({{< region-param key=dd_site code="true" >}}).
   - Replace `<PRODUCT>` with one of the products listed in the [Supported products](#supported-products) section.
   - Optionally, add any of the [product-specific flags](#product-specific-flags) for that product.

1. Press <kbd>Enter</kbd> at the welcome screen and choose whether you have a Datadog account. A browser opens for OAuth (or for account creation if you don't have an account yet). Complete the flow and grant access to your Datadog account.

   {{% /tab %}}
   {{< /tabs >}}

#### Configure and verify your setup

1. If the CLI can't generate recommendations, or doesn't find a strong match for your repository, it directs you to the full list of setup options.
   {{< img src="agentic_onboarding/product-selection.png" alt="CLI menu 'What would you like to set up?' grouped by Infrastructure and Backend monitoring, Frontend Monitoring, LLM-Based applications, and CI Testing." style="width:80%;" >}}
1. The CLI detects your project's frameworks, applies the required configuration, and provisions any necessary environment variables. Progress is reported stage by stage.
   {{< img src="agentic_onboarding/setup-example.png" alt="CLI showing 'Instrumenting your app, Stage 1 of 3: Datadog RUM (Real User Monitoring)' with progress steps." style="width:80%;" >}}
1. When setup completes, the CLI lists the products it instrumented and links to the Datadog UI to verify incoming data.

1. Commit the changes to your repository. You can edit the Datadog environment variables (API keys, application IDs) for your specific environment.

After the CLI completes, see the [Next steps](#next-steps) section to confirm data is flowing.

### Headless mode

Headless mode is designed for unattended setups. An AI coding agent, CI job, or script can run the CLI directly in your repository and complete Datadog instrumentation on its own. No person needs to be present to approve prompts or make interactive choices.

Headless mode turns on automatically when a [supported AI coding agent][21] starts `pup setup`, or when there's no interactive terminal, such as in a CI job. To enable it manually, add `--headless`:

```shell
DD_API_KEY=<API_KEY> DD_APP_KEY=<APP_KEY> \
  npx @datadog/pup setup \
  --headless \
  --site datadoghq.com \
  --product rum
```

In headless mode:

- `--site` is optional. If you leave it out, `pup setup` uses the `DD_SITE` environment variable, then the site from your Pup login or config file, then `datadoghq.com`.
- `--product` is optional. If you leave it out, `pup setup` analyzes the repository and sets up the top recommended product. To see the recommendations without changing anything, add `--recommend-only`, which prints them as JSON and exits.

Headless mode signs in with the first of these that's available:

1. Your Pup login, or the `DD_ACCESS_TOKEN` environment variable. If either is present, `pup setup` ignores `DD_API_KEY` and `DD_APP_KEY`.
1. The `DD_API_KEY` and `DD_APP_KEY` [environment variables][19]. Provide both variables together.
1. Browser OAuth. The setup command opens a browser so you can log in. This is the only step in headless mode that requires user input, and it needs a localhost callback. On remote machines or fully unattended runs, use one of the other options.

By running `pup setup` in headless mode, you confirm that source-code upload and automatic command execution are authorized for the target project. This applies whether you add `--headless` or headless mode turns on automatically.

## MCP Server

The Datadog MCP Server exposes the `onboarding` toolset to any MCP-compatible coding assistant. After you install and authenticate the server, you instrument a project by typing a one-line prompt. The agent reads your code, calls MCP tools (with your permission), applies changes, and verifies the result.

### Prerequisites

- An MCP-compatible coding assistant, such as [Claude Code][17] or [Cursor][18]
- A Datadog account

### Supported frameworks

| Product | Frameworks |
|---------|------------|
| Error Tracking, RUM, Product Analytics | Android, Angular, iOS, Next.js, React, Svelte, Vanilla JS, Vue |
| Kubernetes Observability | Helm, Kustomize, raw manifests, Terraform, Pulumi, Ansible (across GKE, EKS, AKS, minikube, and others such as kind, k3s, and OpenShift) |
| Docker Observability | `docker-compose` and sidecar (`docker run`) deployments; Terraform, Ansible, and other IaC (Pulumi, CloudFormation, Puppet, Chef) |
| Linux Observability | Terraform, Ansible, other IaC (Pulumi, CloudFormation, Puppet, Chef), and plain-shell install |
| Serverless Monitoring (AWS Lambda) | AWS SAM, AWS CDK, Serverless Framework, Terraform, `datadog-ci lambda instrument` |
| Serverless Monitoring (GCP Cloud Run and Cloud Run Functions) | Terraform, `gcloud run deploy`, Cloud Run YAML, Dockerfile, Gen 2 `gcloud functions deploy` |
| Serverless Monitoring (Azure Container Apps) | Terraform, Bicep, ARM template, `azure.yaml` (azd), `az containerapp` CLI |
| Agent Observability | OpenAI, Anthropic, LangChain, Vercel AI SDK (auto-detected from project dependencies) |
| OpenTelemetry | Node.js / server-side TS, Browser JS / React / Vite, Python (Django, Flask, FastAPI), Java, Go |
| App and API Protection | Python, Node.js, Java, Go, Ruby, .NET, PHP, and proxies (Envoy, HAProxy) for Linux, Windows, Kubernetes, Docker, GCP Cloud Run, and AWS Lambda, AWS Fargate/ECS |
| Code Coverage, Test Optimization | Jest, Vitest, Mocha, Playwright, Cypress, pytest, unittest, JUnit, TestNG, RSpec, minitest, xUnit, NUnit, MSTest v2, `go test`, XCTest / Swift Testing |

### Step 1: Install the MCP Server

{{< tabs >}}
{{% tab "Claude Code" %}}
In an active Claude Code session, run:

   <pre><code>claude mcp add --transport http datadog-onboarding-{{< region-param key="dd_datacenter_lowercase" >}} "{{< region-param key="mcp_server_endpoint" >}}?toolsets=onboarding"</code></pre>
{{% /tab %}}

{{% tab "Cursor" %}}
**Option 1: Install deeplink (recommended)**

Click the install deeplink for your [Datadog site][1], then confirm {{< ui >}}Install{{< /ui >}} for the `datadog-onboarding-{{< region-param key="dd_datacenter_lowercase" >}}` server when Cursor opens.

   <pre><code>{{< region-param key="cursor_mcp_install_deeplink" >}}</code></pre>

**Option 2: Manual configuration**

Add the server to `~/.cursor/mcp.json`:

<pre><code>{
  "mcpServers": {
    "datadog-onboarding-{{< region-param key="dd_datacenter_lowercase" >}}": {
      "url": "{{< region-param key="mcp_server_endpoint" >}}?toolsets=onboarding"
    }
  }
}</code></pre>

[1]: /getting_started/site/

{{% /tab %}}

{{% tab "Other MCP clients" %}}

Any MCP client that supports HTTP transport can connect to the Datadog MCP Server. Point it at the endpoint for your [Datadog site][1]:

   <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=onboarding</code></pre>

[1]: /getting_started/site/

{{% /tab %}}
{{< /tabs >}}

### Step 2: Authenticate the MCP Server

1. After you install the MCP Server, your coding assistant prompts you to authenticate. Press <kbd>Enter</kbd> to open the Datadog OAuth screen in your browser.
1. After authentication completes, choose {{< ui >}}Open{{< /ui >}} to return to your IDE and grant the MCP Server access to your Datadog account.
1. Confirm that MCP tools appear under the `datadog-onboarding-{{< region-param key="dd_datacenter_lowercase" >}}` server.

### Step 3: Instrument your project

Send the prompt that matches the product you want to set up:

{{< tabs >}}
{{% tab "Error Tracking" %}}
{{< code-block lang="text" >}}Add Datadog Error Tracking to my project{{< /code-block >}}
{{% /tab %}}

{{% tab "Real User Monitoring" %}}
{{< code-block lang="text" >}}Add Datadog Real User Monitoring to my project{{< /code-block >}}
{{% /tab %}}

{{% tab "Product Analytics" %}}
{{< code-block lang="text" >}}Add Datadog Product Analytics to my project{{< /code-block >}}
{{% /tab %}}

{{% tab "Infrastructure Monitoring" %}}

**Kubernetes**
{{< code-block lang="text" >}}Add Datadog for Kubernetes to my project{{< /code-block >}}

**Docker**
{{< code-block lang="text" >}}Add Datadog for Docker to my project{{< /code-block >}}

{{% /tab %}}

{{% tab "App and API Protection" %}}
{{< code-block lang="text" >}}Add Datadog App and API Protection to my project{{< /code-block >}}
{{% /tab %}}

{{% tab "Serverless Monitoring" %}}

**AWS Lambda**
{{< code-block lang="text" >}}Add Datadog for AWS Lambda to my project{{< /code-block >}}

{{< code-block lang="shell" >}}npx @datadog/pup setup --product serverless --serverless-compute-type=aws-lambda{{< /code-block >}}

**GCP Cloud Run containers**
{{< code-block lang="text" >}}Add Datadog for GCP Cloud Run containers to my project{{< /code-block >}}

{{< code-block lang="shell" >}}npx @datadog/pup setup --product serverless --serverless-compute-type=gcp-cloud-run{{< /code-block >}}

**GCP Cloud Run functions**
{{< code-block lang="text" >}}Add Datadog for GCP Cloud Run functions to my project{{< /code-block >}}

{{< code-block lang="shell" >}}npx @datadog/pup setup --product serverless --serverless-compute-type=gcp-cloud-run-functions{{< /code-block >}}

**Azure Container Apps**
{{< code-block lang="text" >}}Add Datadog for Azure Container Apps to my project{{< /code-block >}}

{{< code-block lang="shell" >}}npx @datadog/pup setup --product serverless --serverless-compute-type=azure-container-apps{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

The agent detects your stack, requests permission before each tool call, applies changes locally (without committing them), and prints verification steps.

After the agent completes, commit the changes to your repository and set any new environment variables (API keys, application IDs) in your production environment. Then see the [Next steps](#next-steps) section to confirm data is flowing.

## Agent skills

Agent skills are instructions that teach an AI coding agent how to complete Datadog tasks. Use them to set up Datadog from a plain-language goal, such as "monitor this app," or for tasks such as searching logs and creating monitors.

Start with the `dd-orchestrator` skill. It recommends Datadog products for your project, shows you a setup plan, and carries out the plan after you approve it.

**Note**: The `dd-orchestrator` skill is in beta.

### Prerequisites

- A coding agent that supports skills, such as Claude Code, Codex, Cursor, or Gemini CLI
- Node.js 22.20 or later, to install skills with `npx`
- Python 3, for the `dd-orchestrator` skill

Some setup steps also use tools for your environment, such as `kubectl` and Helm for Kubernetes, Terraform for cloud integrations, or the [Pup CLI][20].

### Install the orchestrator

Run this command from your project directory:

```shell
npx skills add datadog-labs/agent-skills --skill dd-orchestrator --full-depth
```

When prompted, select your agent and choose whether to install the skill for this project or for all projects. You don't need to install other skills. The orchestrator gets the skills it needs during setup.

To confirm the installation, run `npx skills list` and check that `dd-orchestrator` appears in the output.

### Set up Datadog with the orchestrator

1. Open your project in your coding agent.
1. Ask the agent to set up Datadog:

   ```text
   Use the dd-orchestrator skill to set up Datadog for this project.
   ```

   To choose the products yourself, name them in the prompt. For example: "Use the dd-orchestrator skill to set up APM and RUM."
1. Sign in to Datadog or create an account when prompted. If `DD_API_KEY`, `DD_APP_KEY`, and `DD_SITE` are already set, the orchestrator offers to use them.
1. Review the plan. It lists the products to set up, the steps to run, any choices you need to make, and any products it can't set up for you. Approve the plan to start setup.
1. When setup finishes, read the summary. It lists what changed, any steps left for you to do, and links to confirm that data reaches Datadog.
1. Review the changes and commit them to your repository. If the orchestrator saved API keys to a `.env` file, it also added `.env` to your `.gitignore` file.

To sign in without a browser, such as on a remote machine, set `DD_API_KEY`, `DD_APP_KEY`, and `DD_SITE` before you start, and ask for a non-interactive setup in your prompt. The orchestrator still asks you to approve the plan.

Some product pages include a ready-to-use prompt or install command, such as [RUM Browser Monitoring][24] and [Single Step APM Instrumentation][25].

Then see the [Next steps](#next-steps) section to confirm data is flowing.

### Available skills

The orchestrator uses other skills as needed. You can also use a skill on its own for a specific task.

| Skill | Use it to |
|-------|-----------|
| `dd-orchestrator` | Set up Datadog for a project from a plain-language goal. |
| `dd-account-setup` | Connect or create a Datadog account and get an API key. |
| `dd-product-recommender` | Choose Datadog products for an application or goal. |
| `dd-apm` | Set up APM on Kubernetes or Linux, and investigate service performance. |
| `dd-instrument-rum` | Add or repair Browser RUM in React, Next.js, Angular, Vue, Nuxt, Svelte, or plain JavaScript apps. |
| `dd-browser-sdk` | Configure Browser SDK features such as Logs and Session Replay, and upgrade SDK versions. |
| `dd-aws-integration` | Connect AWS with Terraform. |
| `dd-azure-integration` | Connect Azure with Terraform. |
| `dd-gcp-integration` | Connect Google Cloud with Terraform. |
| `dd-oci-integration` | Connect Oracle Cloud Infrastructure with Terraform. |
| `dd-logs` | Search logs and manage logging configuration. |
| `dd-monitors` | Create monitors and manage alerts. |
| `dd-audit` | Investigate account activity, configuration changes, and usage increases. |
| `datadog-app` | Build and publish Datadog Apps. |
| `k9-ownership-byod-setup` | Set ownership preferences for Cloud Security resources. |
| `dd-pup` | Authenticate and use the Pup CLI. |
| `dd-docs` | Find Datadog documentation. |

Other skills cover [Agent Observability][34] (experiments, evaluations, and trace analysis) and [Software Delivery][35] (failing pipelines and flaky tests). To see every skill name, run:

```shell
npx skills add datadog-labs/agent-skills --list --full-depth
```

To install a skill, run the following command with its name, then name the skill in your prompt:

```shell
npx skills add datadog-labs/agent-skills --skill <SKILL_NAME> --full-depth
```

To read the source for a skill or contribute, see the [agent skills repository][23].

### Update or remove skills

To update your installed skills, run:

```shell
npx skills update
```

To remove a skill, run:

```shell
npx skills remove <SKILL_NAME>
```

## Next steps

Confirm data is flowing in the Datadog UI for the product you set up:

- [Error Tracking][6]
- [App and API Protection][11]
- [RUM > Applications][7]
- [APM > Services][12]
- [Infrastructure > Hosts][8]
- [Serverless > Functions][9]
- [Logs > Live Tail][10]


## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[6]: https://app.datadoghq.com/error-tracking
[7]: https://app.datadoghq.com/rum/list
[8]: https://app.datadoghq.com/infrastructure
[9]: https://app.datadoghq.com/functions
[10]: https://app.datadoghq.com/logs/livetail
[11]: https://app.datadoghq.com/security/appsec
[12]: https://app.datadoghq.com/apm/services
[16]: /getting_started/site/
[17]: https://claude.com/product/claude-code
[18]: https://cursor.com/
[19]: /account_management/api-app-keys/
[20]: /cli/
[21]: /cli/#agent-mode
[22]: /cli/#authentication
[23]: https://github.com/datadog-labs/agent-skills
[24]: /real_user_monitoring/application_monitoring/browser/
[25]: /tracing/trace_collection/single-step-apm/
[34]: https://github.com/datadog-labs/agent-skills/tree/main/agent-observability
[35]: https://github.com/datadog-labs/agent-skills/tree/main/dd-software-delivery

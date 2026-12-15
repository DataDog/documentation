---
title: Choosing an Instrumentation Method for Containers
further_reading:
  - link: "/integrations/google-cloud-run/"
    tag: "Documentation"
    text: "Google Cloud Run Integration"
  - link: 'https://www.datadoghq.com/blog/collect-traces-logs-from-cloud-run-with-datadog/'
    tag: 'Blog'
    text: 'Collect traces, logs, and custom metrics from Cloud Run services'
  - link: "/serverless/google_cloud_run/containers/in_container/"
    tag: 'Documentation'
    text: 'Instrument your container with the in-container approach'
  - link: "/serverless/google_cloud_run/containers/sidecar/"
    tag: 'Documentation'
    text: 'Instrument your container with the sidecar approach'
  - link: 'https://www.datadoghq.com/blog/instrument-cloud-run-with-datadog-sidecar/'
    tag: 'Blog'
    text: 'Instrument Google Cloud Run applications with the new Datadog Agent sidecar'
  - link: "/mcp_server/tools/#serverless_onboarding"
    tag: 'Documentation'
    text: 'Datadog MCP Server: serverless_onboarding tool'
---

## Set up with agentic onboarding

Use agentic onboarding to set up monitoring for your Cloud Run containers with AI assistance. Agentic onboarding detects your project's frameworks, applies the required configuration in place, and verifies that data is flowing. Three complementary paths use the same Datadog account:

- **Pup CLI**: Run `pup setup` from your terminal. It doesn't need your own coding assistant or AI model, so setup doesn't use your model tokens.
- **Agent skill**: Give your coding assistant, such as Claude Code, Cursor, or Codex, a prompt that points it at a Datadog skill. It doesn't need the MCP server.
- **MCP server**: Set up from your IDE through a coding assistant such as Claude Code or Cursor.

{{< tabs >}}
{{% tab "Pup CLI" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">This feature is not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Run `pup setup` in your project directory (requires Node.js 22+). It links your Datadog account, then instruments your Cloud Run service:

```shell
npx @datadog/pup setup --product serverless --serverless-compute-type=gcp-cloud-run
```

Omit `--product` to run interactively, or add `--site` to target your Datadog site.

{{% /tab %}}
{{% tab "Agent skill" %}}

Paste this prompt into your coding assistant, such as Claude Code, Cursor, or Codex, from your project directory:

{{< code-block lang="text" >}}
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-instrument-cloud-run/SKILL.md, set up Datadog Serverless Monitoring for my Cloud Run services.
{{< /code-block >}}

The skill detects how your services are deployed (Terraform, service YAML, or gcloud and source deploys) and applies the matching Datadog setup: the Terraform module, the YAML sidecar, the Datadog CLI, or In-Container. It edits your code and configuration but doesn't deploy, and it asks before the Datadog CLI changes live resources.

{{% /tab %}}
{{% tab "MCP server" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">This feature is not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Use the Datadog MCP server's [`serverless_onboarding`](https://docs.datadoghq.com/agentic_onboarding/?tab=serverlessmonitoring#mcp-server) tool to set up monitoring for your Cloud Run containers with AI assistance. After you connect, try a prompt like:

```
Help me monitor my GCP Cloud Run services with Datadog using Terraform.
```

{{% /tab %}}
{{< /tabs >}}

## Manual instrumentation
To instrument your Google Cloud Run containers with Datadog, choose one of two options:

{{% gcr-container-options %}}

- [**In-Container**][1]: Wraps your application container with the Datadog Agent. Choose this option for a simpler setup, lower cost overhead, and direct log piping.
- [**Sidecar**][2]: Deploys the Datadog Agent in a separate container alongside your app container. Choose this option if you have multiple containers in a single service, if you prefer strict isolation of the Datadog Agent, or if you have performance-sensitive workloads.

### Comparison: In-Container versus sidecar instrumentation

| Aspect                        | In-Container                                               | Sidecar                                                                                                                                                      |
|-------------------------------|----------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Deployment                    | One container (your app, wrapped with the Datadog Agent) | Two containers (your app, Datadog Agent)                                                                                                                    |
| Image changes                 | Increases app image size.                                | No change to app image.                                                                                                                                      |
| Cost overhead                 | Less than sidecar (no extra container).                  | Extra vCPU/memory. Overallocating the sidecar wastes cost; underallocating leads to premature scaling.                                                       |
| Logging                       | Direct stdout/stderr access.                             | Shared volume + log library routing to a log file. Uncaught errors require extra handling, since they are not automatically handled by your logging library. |
| Failure isolation             | In rare cases, Datadog Agent bugs can affect your app.   | Datadog Agent faults are isolated.                                                                                                                           |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /serverless/google_cloud_run/containers/in_container
[2]: /serverless/google_cloud_run/containers/sidecar
[3]: /agentic_onboarding/

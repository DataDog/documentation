---
title: Instrument AWS Lambda applications
aliases:
    - /serverless/installation/installing_the_library/
    - /serverless/installation
    - /serverless/aws_lambda/installation
further_reading:
    - link: '/serverless/configuration/'
      tag: 'Documentation'
      text: 'Configure Serverless Monitoring'
    - link: "/integrations/amazon_lambda/"
      tag: "Documentation"
      text: "AWS Lambda Integration"
    - link: "https://learn.datadoghq.com/courses/visibility-aws-lambda"
      tag: "Learning Center"
      text: "Configure AWS Lambda for Serverless Monitoring with Datadog"
    - link: "/mcp_server/tools/#serverless_onboarding"
      tag: 'Documentation'
      text: 'Datadog MCP Server: serverless_onboarding tool'
---

## Overview

Instrument your AWS Lambda applications with a Datadog Lambda Extension to collect traces, enhanced metrics, and custom metrics. The Datadog Lambda Extension is analogous to using the Datadog Agent and Datadog SDKs for host-based infrastructure and applications.

{{< img src="serverless/serverless_tracing_installation_instructions.png" alt="A diagram that shows how Datadog receives telemetry from your instrumented AWS Lambda application. Your Lambda application, instrumented with a Datadog Lambda Library, sends logs, traces, enhanced metrics, and custom metrics to the Datadog Lambda Extension, which then pushes this data to Datadog." style="width:100%;" >}}

## Quick start

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">This feature is not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

To get started, [sign up for a Datadog account][1] if you don’t already have one. Then, follow the [in-app installation flow in Fleet Automation][8] for AWS Lambda to instrument your Lambda functions. This quick-start configuration enables your functions to send real-time metrics, logs, and traces to Datadog.

A sample application is [available on GitHub][6] with instructions on how to deploy with multiple runtimes and infrastructure-as-code tools.

The quick start process configures your Lambda functions on the fly. To instrument Lambda functions permanently, see the sections below for agentic onboarding or manual instrumentation.

## Set up with agentic onboarding

Use agentic onboarding to set up monitoring for your Lambda functions with AI assistance. Agentic onboarding detects your project's frameworks, applies the required configuration in place, and verifies that data is flowing. Three complementary paths use the same Datadog account:

- **Pup CLI**: Run `pup setup` from your terminal. It doesn't need your own coding assistant or AI model, so setup doesn't use your model tokens.
- **Agent skill**: Give your coding assistant, such as Claude Code, Cursor, or Codex, a prompt that points it at a Datadog skill. It doesn't need the MCP server.
- **MCP server**: Set up from your IDE through a coding assistant such as Claude Code or Cursor.

{{< tabs >}}
{{% tab "Pup CLI" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">This feature is not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Run `pup setup` in your project directory (requires Node.js 22+). It links your Datadog account, then instruments your Lambda function:

```shell
npx @datadog/pup setup --product serverless --serverless-compute-type=aws-lambda
```

Omit `--product` to run interactively, or add `--site` to target your Datadog site.

{{% /tab %}}
{{% tab "Agent skill" %}}

Paste this prompt into your coding assistant, such as Claude Code, Cursor, or Codex, from your project directory:

{{< code-block lang="text" >}}
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-instrument-lambda/SKILL.md, set up Datadog Serverless Monitoring for my AWS Lambda functions.
{{< /code-block >}}

The skill detects how your functions are deployed (Serverless Framework, AWS SAM, AWS CDK, Terraform, SST v3, or the Datadog CLI) and applies the matching Datadog setup. It edits your code and configuration but doesn't deploy, and it asks before the Datadog CLI changes live resources.

{{% /tab %}}
{{% tab "MCP server" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">This feature is not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Use the Datadog MCP server's [`serverless_onboarding`](https://docs.datadoghq.com/agentic_onboarding/?tab=serverlessmonitoring#mcp-server) tool to set up monitoring for your Lambda functions with AI assistance. After you connect, try a prompt like:

```
Help me monitor my AWS Lambda functions with Datadog.
```

{{% /tab %}}
{{< /tabs >}}

## Manual Instrumentation

{{< card-grid card_width="30%" image_width="200" >}}
  {{< image-card href="/serverless/installation/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/serverless/installation/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/serverless/installation/ruby/" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/serverless/installation/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/serverless/installation/go/" src="integrations_logos/go-metro.png" alt="go" >}}
  {{< image-card href="/serverless/installation/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
{{< /card-grid >}}

## Memory requirements

The Datadog Lambda Extension and the Datadog SDK run inside your function, so they add to the memory that every invocation uses. The overhead varies by runtime. For example, on Python, the extension and the SDK together use about 70 MB. Datadog does not change your function's memory size or timeout. A function with little headroom, such as one that uses the AWS default of 128 MB, can run out of memory or time out after you instrument it.

Datadog recommends a memory size of at least 256 MB for instrumented functions. If a function has less than 256 MB of memory, increase its memory size before you instrument it. After you instrument the function, check its memory use and duration.

The following installation tools show a warning when they instrument a function that has less than 256 MB of memory. The tools still instrument the function. To silence the warning after you confirm that a function has enough headroom, use the option for your tool:

| Tool | Option to silence the warning | Default |
|---|---|---|
| [Datadog CLI][10] (`datadog-ci lambda instrument`) | `--suppress-low-memory-warning` flag, or `"suppressLowMemoryWarning": true` in the `lambda` section of the `datadog-ci.json` configuration file | `false` |
| [Serverless Framework plugin][11] | `suppressLowMemoryWarning: true` setting under `custom.datadog` | `false` |
| [AWS CDK construct][12] (`DatadogLambda`) | `suppressLowMemoryWarning: true` property (`suppress_low_memory_warning=True` in Python) | `false` |
| [CloudFormation macro][13] | `suppressLowMemoryWarning: true` parameter, or the `DD_SUPPRESS_LOW_MEMORY_WARNING=true` environment variable on the macro function | `false` |
| [Terraform module][14] (`terraform-aws-lambda-datadog`) | `suppress_low_memory_warning = true` variable | `false` |

The Terraform module reports the warning as a Terraform check warning. The CloudFormation macro cannot return warnings to the deployment, so it writes the warning to the macro function's CloudWatch logs.

If a function does not set a memory size, the AWS CDK construct, the CloudFormation macro, and the Terraform module use the AWS default of 128 MB and show the warning. The Serverless Framework uses a default memory size of 1,024 MB, so the Serverless Framework plugin does not show the warning for these functions.

[Remote instrumentation][5] does not warn about or skip functions with less than 256 MB of memory. To leave these functions uninstrumented, don't select them.

## Advanced configurations

After you're done with instrumentation and you've set up telemetry collection, you can use [Configure Serverless Monitoring for AWS Lambda][3] to:

- connect your metrics, traces, and logs using tags
- collect telemetry from AWS resources such as API Gateway, AppSync, and Step Functions
- capture the request and response payloads for individual Lambda invocations
- link errors of your Lambda functions to your source code
- filter or scrub sensitive information from logs or traces

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/signup/
[3]: /serverless/aws_lambda/configuration/
[4]: /serverless/aws_lambda/fips-compliance/
[5]: /serverless/aws_lambda/remote_instrumentation
[6]: https://github.com/DataDog/serverless-sample-app
[8]: https://app.datadoghq.com/fleet/install-agent/latest?platform=lambda
[9]: /mcp_server/tools/#serverless_onboarding
[10]: /serverless/libraries_integrations/cli/
[11]: /serverless/libraries_integrations/plugin/
[12]: /serverless/libraries_integrations/cdk/
[13]: /serverless/libraries_integrations/macro/
[14]: https://github.com/DataDog/terraform-aws-lambda-datadog

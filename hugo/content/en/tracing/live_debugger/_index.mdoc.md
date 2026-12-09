---
title: Live Debugger
description: Inspect running applications in real time using non-breaking logpoints that collect logs and variable snapshots without pausing execution or requiring a redeployment.
content_filters:
  - trait_id: prog_lang
    option_group_id: live_debugger_language_options
    label: "Language"
aliases:
  - /ide_plugins/idea/live_debugger/
  - /developers/ide_plugins/idea/live_debugger/
  - /ide_plugins/vscode/live_debugger/
  - /tracing/trace_collection/dynamic_instrumentation/enabling/nodejs/
  - /dynamic_instrumentation/enabling/nodejs
  - /tracing/dynamic_instrumentation/enabling/nodejs
  - /tracing/trace_collection/dynamic_instrumentation/enabling/ruby/
  - /dynamic_instrumentation/enabling/ruby/
  - /tracing/dynamic_instrumentation/enabling/ruby
  - /tracing/trace_collection/dynamic_instrumentation/enabling/go/
  - /dynamic_instrumentation/enabling/go
further_reading:
  - link: "/dynamic_instrumentation/"
    tag: "Documentation"
    text: "Dynamic Instrumentation"
  - link: "/dynamic_instrumentation/expression-language/"
    tag: "Documentation"
    text: "Expression Language"
  - link: "/tracing/live_debugger/sensitive-data-scrubbing/"
    tag: "Documentation"
    text: "Sensitive Data Scrubbing"
  - link: "/dynamic_instrumentation/symdb/"
    tag: "Documentation"
    text: "Autocomplete and Search"
  - link: "/error_tracking/backend/exception_replay"
    tag: "Documentation"
    text: "Exception Replay"
  - link: "https://www.datadoghq.com/blog/azure-devops-source-code-integration/"
    tag: "Blog"
    text: "Identify and fix code issues faster with Datadog’s Azure DevOps Source Code integration"
  - link: "https://www.datadoghq.com/blog/gitlab-source-code-integration"
    tag: "Blog"
    text: "Troubleshoot faster with the GitLab Source Code integration in Datadog"
---

## Overview

Live Debugger lets you inspect application behavior in real time, directly in running services, without redeploying code or interrupting execution.

Instead of adding temporary debug logs or reproducing issues locally, you can dynamically capture application state at specific points in the code. This includes variable values, method parameters, and execution context. Live Debugger is well suited for diagnosing issues in production or other long-running environments.

Live Debugger uses logpoints: auto-expiring, non-breaking breakpoints that collect diagnostic data without pausing the application. Since execution continues normally, Live Debugger can be used safely on production systems to investigate problems as they happen.

## Key capabilities

Live Debugger provides:

- **Dynamic logpoints** (non-breaking breakpoints) placed at supported code locations in your application or third-party libraries.
- **Real-time inspection** of variable values, method arguments, and execution context in running code.
- **Safe, non-invasive data capture** that collects debugging information without pausing applications or requiring redeploys.
- **Auto-expiring logpoints** that deactivate automatically after a configurable duration.
- **Conditional data capture** based on user-defined expressions, so information is collected only when specific conditions are met.
- **Built-in sensitive data scrubbing** to help prevent exposure of personal data, secrets, and credentials.

## Live Debugger vs. Dynamic Instrumentation

Live Debugger and [Dynamic Instrumentation][38] use the same instrumentation technology. They share an [expression language][15] and some configuration settings. Both collect data from running services without requiring code changes, redeployments, or restarts.

The products differ in the data they capture and how long the instrumentation remains active:
- Use Live Debugger to investigate a problem. Its logpoints capture log events and variable snapshots, and expire when the Debug Session ends.
- Use Dynamic Instrumentation to add custom APM instrumentation. Dynamic spans, span tags, and metrics remain active until you disable them.

## Requirements

<!-- Java -->
{% if equals($prog_lang, "java") %}

- [Datadog Java SDK][30], version 1.64.0 or higher strongly recommended (JDK 8 or higher); versions below 1.64.0 may result in unexpected errors and a degraded experience
  - Minimum for [in-app enablement](#enable-in-app): 1.48.0
  - Minimum for [manual enablement](#enable-with-environment-variables): 1.42.0
- [Datadog Agent][2], version 7.49.0 or higher

{% /if %}
<!-- end Java -->

<!-- Python -->
{% if equals($prog_lang, "python") %}

- [Datadog Python SDK (`ddtrace`)][31], version 4.11.0 or higher strongly recommended; versions below 4.11.0 may result in unexpected errors and a degraded experience
  - Minimum for [in-app enablement](#enable-in-app): 3.10.0
  - Minimum for [manual enablement](#enable-with-environment-variables): 2.9.0
- [Datadog Agent][2], version 7.49.0 or higher

{% /if %}
<!-- end Python -->

<!-- .NET -->
{% if equals($prog_lang, "dot_net") %}

- [Datadog .NET SDK][32], version 3.46.0 or higher strongly recommended; versions below 3.46.0 may result in unexpected errors and a degraded experience
  - Minimum for [in-app enablement](#enable-in-app): 3.57.0
  - Minimum for [manual enablement](#enable-with-environment-variables): 3.9.0
- [Datadog Agent][2], version 7.49.0 or higher

{% /if %}
<!-- end .NET -->

<!-- Node.js -->
{% if equals($prog_lang, "node_js") %}

- [Datadog Node.js SDK (`dd-trace-js`)][33], version 5.109.0 or higher strongly recommended; versions below 5.109.0 may result in unexpected errors and a degraded experience
  - Minimum for [in-app enablement](#enable-in-app): 5.84.0
  - Minimum for [manual enablement](#enable-with-environment-variables): 5.39.0
- Source maps published with the deployed application if source code is transpiled or bundled (for example, TypeScript, Babel, or Webpack). See [TypeScript import limitations](#limitations).
- Node.js runtime (Bun and Deno are not supported)
- [Datadog Agent][2], version 7.49.0 or higher

{% /if %}
<!-- end Node.js -->

<!-- Ruby -->
{% if equals($prog_lang, "ruby") %}

- [Datadog Ruby SDK (`ddtrace`)][34], minimum version 2.37.0; version 2.38.0 or higher strongly recommended; versions below 2.38.0 may result in unexpected errors and a degraded experience
- **Ruby** 2.6 or higher (MRI/CRuby only; JRuby is not supported)
- A Rack-based framework (Rails, Sinatra, or other Rack-compatible frameworks); background workers (such as Sidekiq or Resque) are not supported
- `RAILS_ENV` or `RACK_ENV` set to `production`
- [Datadog Agent][2], version 7.49.0 or higher

{% /if %}
<!-- end Ruby -->

<!-- PHP -->
{% if equals($prog_lang, "php") %}

- [Datadog PHP SDK (`dd-trace-php`)][35], minimum version 1.5.0; version 1.23.0 or higher strongly recommended; versions below 1.23.0 may result in unexpected errors and a degraded experience
- [Datadog Agent][2], version 7.49.0 or higher

{% /if %}
<!-- end PHP -->

<!-- Go -->
{% if equals($prog_lang, "go") %}

- [Datadog Go SDK][36], version 2.9.0 or higher strongly recommended (or 1.74.6 or higher on the v1 line); versions below 2.9.0 may result in unexpected errors and a degraded experience
  - Minimum for [in-app enablement](#enable-in-app): 2.6.0
- [Datadog Agent][2], version 7.73.0 or higher, running on the same host as your application
- **Linux kernel** 5.17 or higher

{% /if %}
<!-- end Go -->

### Datadog configuration

- [Unified Service Tagging][27] configured with `service`, `env`, and `version` tags on your deployment
- [Remote Configuration][4] enabled in the Agent
- Agent log collection enabled with `logs_enabled: true`
  - If log collection is disabled, set `apm_config.debugger_logs_enabled_override: true` (`DD_APM_DEBUGGER_LOGS_ENABLED_OVERRIDE=true`) to forward Live Debugger logs.
- (Recommended) [Source Code Integration][28]

### Permissions

The following permissions are required to use Live Debugger:

- **Live Debugger Read** (`live_debugger_read`): Required to access the Live Debugger page.
- **Live Debugger Write** (`live_debugger_write`): Required to create or modify Debug Sessions and logpoints.
- **Live Debugger Redaction Write** (`live_debugger_redaction_write`): Required to change the [redaction mode][24] for captured data.

For more information about roles and how to assign roles to users, see [Role Based Access Control][21].

## Setup

<!-- Go: Agent configuration (prerequisite) -->
{% if equals($prog_lang, "go") %}

To use Live Debugger, configure the Datadog Agent and then enable Live Debugger on your application.

### Configure the Datadog Agent {% #configure-the-datadog-agent %}

Use one of the following methods to configure the Agent for Live Debugger:

{% tabs %}

{% tab label="YAML" %}

Update `system-probe.yaml` (located alongside `datadog.yaml`) with the following:

```yaml
dynamic_instrumentation:
  enabled: true
```

For more information, see [Agent configuration files][37].

{% /tab %}

{% tab label="Environment variable" %}

Add the following to your Datadog Agent manifest:

```text
DD_DYNAMIC_INSTRUMENTATION_ENABLED=true
```

{% /tab %}

{% tab label="Helm" %}

Add the following to your Helm chart:

```yaml
datadog:
  dynamicInstrumentationGo:
    enabled: true
```

{% /tab %}

{% /tabs %}

{% /if %}
<!-- end Go: Agent configuration -->

### Enable Live Debugger

{% if includes($prog_lang, ["java", "python", "dot_net", "node_js", "go"]) %}

You can enable Live Debugger in-app or with environment variables.

#### Enable in-app (recommended) {% #enable-in-app %}

Enable Live Debugger in-app in one of two ways:

- On the [Live Debugger Settings page][26], enable the service and environment.
- Start a Debug Session. Live Debugger is enabled automatically on the selected service and environment.

#### Enable with environment variables {% #enable-with-environment-variables %}

{% if includes($prog_lang, ["java", "python", "dot_net", "node_js", "go"]) %}

Set the following environment variables if your SDK is below the [in-app minimum](#requirements), or if you want to manage enablement outside the Datadog UI.

{% /if %}

<!-- Java -->
{% if equals($prog_lang, "java") %}

Start your service with `DD_DYNAMIC_INSTRUMENTATION_ENABLED=true`, along with `DD_SERVICE`, `DD_ENV`, and `DD_VERSION`. The `-javaagent` argument must come before `-jar`:

```shell
export DD_SERVICE=<YOUR_SERVICE>
export DD_ENV=<YOUR_ENV>
export DD_VERSION=<YOUR_VERSION>
export DD_DYNAMIC_INSTRUMENTATION_ENABLED=true
java \
    -javaagent:dd-java-agent.jar \
    -jar <YOUR_SERVICE>.jar
```

**Note**: On JDK 18 and earlier, classes compiled with the `-parameters` flag (default in Spring 6+, Spring Boot 3+, and Scala) may fail to instrument with the error `Method Parameters detected`.

{% /if %}
<!-- end Java -->

<!-- Python -->
{% if equals($prog_lang, "python") %}

Install `ddtrace`, then start your service with `DD_DYNAMIC_INSTRUMENTATION_ENABLED=true` and `ddtrace-run`:

```shell
pip install ddtrace
export DD_SERVICE=<YOUR_SERVICE>
export DD_ENV=<YOUR_ENV>
export DD_VERSION=<YOUR_VERSION>
export DD_DYNAMIC_INSTRUMENTATION_ENABLED=true
ddtrace-run python -m myapp
```

{% /if %}
<!-- end Python -->

<!-- .NET, Node.js, Go -->
{% if includes($prog_lang, ["dot_net", "node_js", "go"]) %}

Start your service with the following environment variables set:

```shell
DD_SERVICE=<YOUR_SERVICE>
DD_ENV=<YOUR_ENV>
DD_VERSION=<YOUR_VERSION>
DD_DYNAMIC_INSTRUMENTATION_ENABLED=true
```

{% /if %}
<!-- end .NET, Node.js, Go -->

{% /if %}

<!-- Ruby -->
{% if equals($prog_lang, "ruby") %}

Start your service with the following environment variables set:

```shell
export DD_SERVICE=<YOUR_SERVICE>
export DD_ENV=<YOUR_ENV>
export DD_VERSION=<YOUR_VERSION>
export DD_DYNAMIC_INSTRUMENTATION_ENABLED=true
```

**Note**: Live Debugger initializes on the first HTTP request. Your service must receive at least one request before you can create a logpoint.

{% /if %}
<!-- end Ruby -->

<!-- PHP -->
{% if equals($prog_lang, "php") %}

Start your service with the following environment variables set:

```shell
DD_SERVICE=<YOUR_SERVICE>
DD_ENV=<YOUR_ENV>
DD_VERSION=<YOUR_VERSION>
DD_DYNAMIC_INSTRUMENTATION_ENABLED=true
```

{% /if %}
<!-- end PHP -->

#### Enablement modes

After you enable Live Debugger, you can check and update the enablement status of each service and environment on the [Live Debugger Settings page][26]. Each service and environment can be in one of three modes:

- {% ui %}Automatic{% /ui %}: Live Debugger has not been set to {% ui %}Enabled{% /ui %} or {% ui %}Disabled{% /ui %} yet on this service and environment. This setting changes to {% ui %}Enabled{% /ui %} automatically the first time a Debug Session is started. For a faster first-time debugging experience, switch the setting to {% ui %}Enabled{% /ui %} in advance.
- {% ui %}Enabled{% /ui %}: Live Debugger is activated on the selected service and environment, including debug symbol uploads and faster delivery of new logpoints.
- {% ui %}Disabled{% /ui %}: Logpoints cannot be created or reactivated on the given service and environment.

### Create a logs index {% #create-a-logs-index %}

Live Debugger generates logs that are sent to Datadog and appear alongside your application logs. A dedicated logs index helps ensure these logs aren't unintentionally filtered out, especially if you use [Exclusion filters][11].

To create the index:

1. Create a logs index and [configure it][12] to the desired retention with **no sampling**.
2. Set the filter to match on the `source:dd_debugger` tag. All Live Debugger logs have this source.
3. Make sure the new index takes precedence over any other with filters that match that tag, because the first match wins.

### Link your source code {% #link-your-source-code %}

Set up [Source Code Integration][28] to view source code files directly in Live Debugger. After you link the service and environment to the corresponding repository and Git commit SHA, you can add logpoints and see existing ones in the source code as you would with breakpoints in an IDE. This helps you confirm logpoints are placed accurately and avoid capturing unintended data or generating invalid results.

**Note**: Source Code Integration is optional when starting a Debug Session manually, but it is required when using [Bits Live Debugger][23].

## Using Live Debugger

### Creating and using a Debug Session

A Debug Session lets you inspect running code using auto-expiring logpoints. To create and use a Debug Session:

1. Start a Debug Session from one of the following locations:
   - (Preview) On the [Live Debugger page][13], submit a question or investigation prompt to [Bits Live Debugger][29].
   - On the [Live Debugger page][13], click {% ui %}Create Debug Session{% /ui %} or {% ui %}New Session{% /ui %}.
   - In the [Trace Explorer][14], open a trace, locate the [Code Origin][20] section in the side panel, and click {% ui %}Start Debug Session{% /ui %}.
2. Select a code location to add the first logpoint and begin capturing log events.
3. Add, remove, or modify logpoints as needed during the session.
4. Log events captured by the logpoints appear in the Debug Session view as they are ingested and indexed. You can also view, query, and analyze these logs in Logs Explorer and other Datadog tools that reference log data.
5. View active and inactive Debug Sessions created by users in your organization in the Live Debugger Sessions list. A Debug Session's log events are visible only during the retention period defined for [the logs index](#create-a-logs-index).

Debug Sessions expire automatically. You can also manually disable or re-enable a session, as well as individual logpoints, at any time.

### Creating logpoints

Logpoints are "non-breaking breakpoints" that specify where in the code to capture information, what data to include, and under what conditions. To add a logpoint for debugging:

1. Go to the [Live Debugger page][13].
2. Click {% ui %}Create Debug Session{% /ui %}.
3. Choose your service, environment, and select where in your code to place the first logpoint.
4. Define a logpoint message template using the [expression language][15].
5. (Optional) Use the {% ui %}Capture Variables{% /ui %} option to collect all execution context or specific variables as part of the log event metadata (this feature is rate-limited to 1 execution per second). To capture only a log message string, remove the capture variables option from the logpoint definition.
6. (Optional) Define a condition for when the logs should be emitted.
7. Click {% ui %}Apply changes{% /ui %} to save modifications to existing logpoint definitions.

Most logpoint settings can be modified after creation, even if the logpoint already started capturing log events. However, the logpoint's originally selected service, environment, and code location cannot be modified (a new logpoint or Debug Session should be created in this case).

After a logpoint is created, modified, or re-activated, it can take a couple of minutes to instrument the code and begin capturing log events. If expected logs or variable values are missing, see [Troubleshooting](#troubleshooting).

### Protecting sensitive data

Configure redaction for captured logs and variables using the [sensitive data scrubbing guide][1].

### Using Bits Live Debugger {% #bits-live-debugger %}

{% alert %}
Bits Live Debugger is in Preview. [Learn more about Bits Live Debugger and request access](/tracing/live_debugger/bits-live-debugger/).
{% /alert %}

[Bits Live Debugger][23] lets you investigate a running service by describing the issue in plain language. Bits Code handles logpoint placement, captures variable snapshots, and helps interpret the results.

**Note**: [Bits Live Debugger][23] requires the service and environment to be in Targeted Mode. See [Mode-based redaction][24] for details.

### Using Live Debugger through MCP {% #use-live-debugger-through-mcp %}

{% alert %}
The Live Debugger toolset for the Datadog Model Context Protocol (MCP) server is in Preview. See the [Datadog MCP Server documentation][39] for setup and access requirements.
{% /alert %}

Use the `live-debugger` toolset to investigate running services with your own coding assistant.

## Limitations

The following constraints apply to Live Debugger usage and configuration:

- **Rate limits**:
   - Logpoints with variable capture: Limited to 1 execution per second.
   - Logpoints without variable capture: Limited to 5000 executions per second, per service instance.

{% if equals($prog_lang, "node_js") %}

- **Bundling**:
   - Live Debugger doesn't work if `dd-trace` is bundled into your application (for example, with esbuild or Webpack). Live Debugger uses a worker thread that loads its code from the `dd-trace` files on disk.
   - For more information, see [Bundling][40].

- **TypeScript imports**:
   - When TypeScript compiles named or default imports to CommonJS, expressions using imported names can fail with `ReferenceError`, even with source maps. This affects logpoint messages, conditions, and variable capture expressions.
   - To reference the imported value without redeploying, inspect the JavaScript from the deployed build or captured variables to find the generated module name. For example, if `import { LIMIT } from './limits'` compiles to `const limits_1 = require('./limits')`, replace `count > LIMIT` with `count > limits_1.LIMIT`.
   - The generated name must be in scope at the logpoint and can change between builds.
   - This workaround does not apply to `instanceof`, which does not support qualified class names such as `foo_1.Foo`.

- **Minified code**:
   - Minifiers rename variables to short names (for example, `user` to `a`). Logpoint messages, conditions, and variable capture expressions that use the original names fail with `ReferenceError`, even with source maps. Captured variables show the minified names.
   - Next.js production builds and webpack's `production` mode minify server code by default.
   - To keep the original names, turn off minification for server code, or turn off only variable renaming:
     - Next.js with webpack: `experimental.serverMinification: false`
     - webpack: `optimization.minimize: false`
     - esbuild: `minifyWhitespace` and `minifySyntax` instead of `minify`
     - Terser: `mangle: false`
   - The esbuild and Terser settings turn off only renaming, so the minifier can still inline or remove some variables. To keep those variables, turn off minification.

{% /if %}

## Troubleshooting

If expected logs or variable values are missing from a logpoint, check that:

- The selected service and environment are receiving traffic that executes the instrumented code.
- The source file and location match the deployed version.
- The condition matches that traffic, and the log events have no `debugger.snapshot.evaluationErrors`.
- The [logs index](#create-a-logs-index) retains `source:dd_debugger` events.
- The values you need are not redacted or outside the capture limits.

[1]: /tracing/live_debugger/sensitive-data-scrubbing/
[2]: /agent/
[4]: /tracing/guide/remote_config
[11]: /logs/log_configuration/indexes/#exclusion-filters
[12]: /logs/log_configuration/indexes/#add-indexes
[13]: https://app.datadoghq.com/debugging/
[14]: https://app.datadoghq.com/apm/traces
[15]: /dynamic_instrumentation/expression-language/
[20]: /tracing/code_origin
[21]: /account_management/rbac/permissions#apm
[23]: /tracing/live_debugger/bits-live-debugger/
[24]: /tracing/live_debugger/sensitive-data-scrubbing/#mode-based-redaction
[26]: https://app.datadoghq.com/debugging/settings
[27]: /getting_started/tagging/unified_service_tagging/
[28]: /integrations/guide/source-code-integration/
[29]: /tracing/live_debugger/bits-live-debugger/#start-a-debugging-session
[30]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/java/
[31]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/python/
[32]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core
[33]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/nodejs/
[34]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/ruby/
[35]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/php
[36]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/go
[37]: /agent/configuration/agent-configuration-files/?tab=agentv6v7#agent-main-configuration-file
[38]: /dynamic_instrumentation/
[39]: /mcp_server/
[40]: /tracing/trace_collection/dd_libraries/nodejs/#bundling

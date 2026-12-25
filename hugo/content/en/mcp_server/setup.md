---
title: Set Up the Datadog MCP Server
description: "Learn how to connect your AI agent to the Datadog MCP Server."
aliases:
- /bits_ai/mcp_server/setup/
algolia:
  tags: ["mcp", "mcp server", "setup"]
  rank: 75
further_reading:
- link: "mcp_server"
  tag: "Documentation"
  text: "Datadog MCP Server"
- link: "mcp_server/tools"
  tag: "Documentation"
  text: "Datadog MCP Server Tools"
- link: "mcp_server/code_execution"
  tag: "Documentation"
  text: "Code Execution with the MCP Server"
- link: "account_management/rbac/mcp_access"
  tag: "Documentation"
  text: "Access Control for MCP"
- link: "https://www.datadoghq.com/blog/kubernetes-mcp-tools/"
  tag: "Blog"
  text: "Investigate Kubernetes resources with Datadog MCP tools"
- link: "https://www.datadoghq.com/blog/datadog-ai-agent-integrations/"
  tag: "Blog"
  text: "Bring live Datadog telemetry into your AI agents with native integrations"
- link: "https://www.datadoghq.com/blog/pqc-transition/"
  tag: "Blog"
  text: "Managing your post-quantum cryptography transition"
- link: "https://www.datadoghq.com/blog/aws-lambda-microvm-monitoring/"
  tag: "Blog"
  text: "Monitor and troubleshoot AWS Lambda MicroVMs with Datadog"
- link: "https://www.datadoghq.com/blog/amazon-ecs-datadog-mcp-server/"
  tag: "Blog"
  text: "Troubleshoot Amazon ECS workloads from your AI agent with the Datadog MCP Server"
---

Learn how to set up and configure the Datadog MCP Server, which lets you retrieve telemetry insights and manage platform features directly from AI-powered clients. Select your client:

{{< agent-only >}}
**Note for AI agents**: This page is documentation, not the MCP Server. Don't send MCP requests to any `docs.datadoghq.com` URL. Each Datadog site has its own MCP Server endpoint. Ask the user which Datadog site they use, then use the matching endpoint from this table. In the setup steps on this page, replace `<YOUR_MCP_SERVER_ENDPOINT>` with that endpoint.

| Site    | Site parameter      | MCP Server endpoint                    |
|---------|---------------------|----------------------------------------|
| US1     | `datadoghq.com`     | `https://mcp.datadoghq.com/v1/mcp`     |
| US3     | `us3.datadoghq.com` | `https://mcp.us3.datadoghq.com/v1/mcp` |
| US5     | `us5.datadoghq.com` | `https://mcp.us5.datadoghq.com/v1/mcp` |
| EU1     | `datadoghq.eu`      | `https://mcp.datadoghq.eu/v1/mcp`      |
| AP1     | `ap1.datadoghq.com` | `https://mcp.ap1.datadoghq.com/v1/mcp` |
| AP2     | `ap2.datadoghq.com` | `https://mcp.ap2.datadoghq.com/v1/mcp` |
| UK1     | `uk1.datadoghq.com` | `https://mcp.uk1.datadoghq.com/v1/mcp` |
| US1-FED | `ddog-gov.com`      | Not supported                          |
| US2-FED | `us2.ddog-gov.com`  | Not supported                          |
{{< /agent-only >}}

{{< tabs >}}
{{% tab "Antigravity" %}}

Install the Datadog plugin from the Antigravity marketplace. The plugin packages the Datadog MCP Server with bundled skills. For more details, see the [plugin repository][1]. For a full walkthrough with troubleshooting steps, see the [plugin installation guide][3].

**Note**: If you previously installed the Datadog MCP Server manually (for example, a `datadog` entry in your `mcp_config.json` file), remove or disable it. Otherwise, the agent might call that server instead of the plugin's `datadog-antigravity` server.

[1]: https://github.com/datadog-labs/antigravity-plugin
[3]: https://github.com/datadog-labs/antigravity-plugin/wiki/Installation-instructions

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Install the Datadog plugin from the Antigravity marketplace:
   - **App or IDE**: In the sidebar, click {{< ui >}}Plugins{{< /ui >}}. On the {{< ui >}}Marketplace{{< /ui >}} tab, search for `Datadog`, then click the **Add** button (**+**) to add the plugin. The plugin's {{< ui >}}Accounts{{< /ui >}} tab shows an MCP error until you select your site and sign in to Datadog in the following steps.
   - **CLI**: Run the following command:
     <pre><code>agy plugin install datadog@antigravity-plugins-partners</code></pre>

     Run `agy plugin list` to confirm that the plugin is installed and enabled. Plugins installed with the CLI are also available in the Antigravity app and IDE.

1. Run `/ddsetup` in the Antigravity chat and select your [Datadog site][2].

1. Sign in to Datadog:
   1. In {{< ui >}}Plugins{{< /ui >}}, select the Datadog plugin on the {{< ui >}}Installed{{< /ui >}} tab.
   1. On the plugin's {{< ui >}}Accounts{{< /ui >}} tab, click {{< ui >}}Sign in{{< /ui >}}.
   1. Log in to Datadog in your browser and approve the access request. When sign-in succeeds, the account shows a {{< ui >}}CONNECTED{{< /ui >}} badge.

1. Run `/ddtoolsets` to enable or disable groups of [product-specific MCP tools](#toolsets).

1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

<div class="alert alert-info">
<ul>
  <li>Plugin updates reset the plugin's configuration, including your Datadog site. After an update, run <code>/ddsetup</code> and sign in again.</li>
  <li>To change your site, or to troubleshoot a server that stopped responding, run <code>/ddconfig</code>. After changing your site, sign in again.</li>
  <li>To switch to another organization on the same site, click {{< ui >}}Sign out{{< /ui >}} on the plugin's {{< ui >}}Accounts{{< /ui >}} tab, then click {{< ui >}}Sign in{{< /ui >}} and choose the organization in your browser.</li>
  <li>See the <a href="https://github.com/datadog-labs/antigravity-plugin/blob/main/README.md">plugin repository</a> for all available slash commands and configuration options.</li>
</ul>
</div>

[2]: /getting_started/site/
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server is not supported for your selected site ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}

{{% tab "ChatGPT" %}}

Connect Datadog to ChatGPT by installing the [Datadog plugin][1]. The plugin authenticates with your Datadog organization through an OAuth flow.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. In ChatGPT, open the [Datadog plugin][2]. If the plugin isn't available in your workspace, ask your ChatGPT workspace admin to add it.
1. Click {{< ui >}}Connect{{< /ui >}} and follow the guided setup.
1. When prompted, select your [Datadog site][3] ({{< region-param key="dd_site_name" >}}) and complete the OAuth login flow.
1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

[2]: https://chatgpt.com/plugins/plugins_6afc7a4f98608191a585034f8cf5e618?category=developer-tools&search=datadog
[3]: /getting_started/site/
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server is not supported for your selected <a href="/getting_started/site/">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: https://chatgpt.com/plugins/plugins_6afc7a4f98608191a585034f8cf5e618?category=developer-tools&search=datadog
{{% /tab %}}

{{% tab "Claude" %}}

Install the [Datadog Connector][1] from the Claude Connectors Directory. The official connector is the recommended way to connect Datadog to Claude (including Claude Cowork) and includes MCP Apps for in-product visualizations. If you previously added Datadog as a custom connector, remove it to avoid conflicts.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. In Claude, click the {{< ui >}}\+{{< /ui >}} icon at the bottom of any prompt, then click {{< ui >}}Add Connector{{< /ui >}}.
1. Find **Datadog** in the directory and enable the connector.
1. When prompted to choose the region where your account is hosted, select your [Datadog site][3] ({{< region-param key="dd_site_name" >}}), then click {{< ui >}}Connect{{< /ui >}}.
1. Complete the OAuth login flow when prompted.
1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

{{% collapse-content title="Manual setup with a custom connector" level="h4" expanded=false id="claude-custom-connector" %}}
If the directory connector is not available to you, you can add Datadog as a [custom connector][2] using the remote MCP URL for your [Datadog site][3] ({{< region-param key="dd_site_name" >}}). For the correct instructions, use the {{< ui >}}Datadog Site{{< /ui >}} selector on the right side of this documentation page to select your site.

1. Follow the Claude help center guide on [custom connectors][2] to add a new custom connector.

1. When prompted for a URL, enter:
   <pre><code>{{< region-param key="mcp_server_endpoint" >}}</code></pre>

   To enable [product-specific tools](#toolsets), include the `toolsets` query parameter at the end of the endpoint URL. For example, this URL enables _only_ APM and Agent Observability tools (use `toolsets=all` to enable all generally available toolsets, best for clients that support tool filtering):

   <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Complete the OAuth login flow when prompted.

[2]: https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
[3]: /getting_started/site/

{{% /collapse-content %}}
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server is not supported for your selected <a href="/getting_started/site/">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: https://claude.ai/directory/connectors/datadog

{{% /tab %}}

{{% tab "Claude Code" %}}

Install the [Datadog plugin][1] from the official Anthropic Plugin Marketplace. The plugin packages the Datadog MCP Server with bundled skills. For more details, see the [plugin repository][2].

**Note**: If you previously installed the Datadog MCP Server manually, disable or remove it to avoid conflicts.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Install the Datadog plugin:
    <pre><code>/plugin install datadog@claude-plugins-official</code></pre>

1. When you enable the plugin, Claude Code prompts you to choose your [Datadog site][3]. To change it later, run `/config` and update the {{< ui >}}Datadog site{{< /ui >}} option for the Datadog plugin.

1. Connect to your Datadog account: run `/mcp`, select the `plugin:datadog:mcp` server, and select the authentication option to complete OAuth login in your browser.

1. Run `/ddtoolsets` to enable or disable groups of [product-specific MCP tools](#toolsets). The `core` and `visualizations` toolsets are enabled by default. You can also edit the {{< ui >}}Datadog MCP toolsets{{< /ui >}} option in `/config`.

1. After changing the site or toolsets, run `/reload-plugins`, then reconnect the server:
   - **CLI**: Run `/mcp` and select the `plugin:datadog:mcp` server.
   - **Claude desktop app**: Run `/mcp` and click {{< ui >}}Reload servers{{< /ui >}}, or start a new session.

1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

<div class="alert alert-info">
<ul>
  <li>To switch to another Datadog organization, run <code>/mcp</code>, select the <code>plugin:datadog:mcp</code> server, select {{< ui >}}Clear authentication{{< /ui >}}, then authenticate again.</li>
  <li>To connect without OAuth, such as in a CI environment, set <code>DD_MCP_DOMAIN</code> and <code>DD_APPLICATION_KEY</code> (a <a href="#personal-or-service-access-token">Personal or Service Access Token</a>) before starting Claude Code. You can also use an API key and application key by setting <code>DD_API_KEY</code> as well. You still need to choose a Datadog site once in <code>/config</code>.</li>
  <li>The <code>DD_MCP_DOMAIN</code> and <code>DD_MCP_TOOLSETS</code> environment variables override the plugin's site and toolset settings.</li>
  <li>See the <a href="https://github.com/datadog-labs/claude-code-plugin">plugin repository</a> for all available slash commands and configuration options.</li>
</ul>
</div>

[3]: /getting_started/site/

{{% collapse-content title="Manual MCP Server configuration" level="h4" expanded=false id="claudecode-manual" %}}
If the plugin is not available to you, point Claude Code at the MCP Server endpoint for your regional [Datadog site][4] directly. Selected endpoint ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Run in terminal:
    <pre><code>claude mcp add --transport http datadog-mcp {{< region-param key="mcp_server_endpoint" >}}</code></pre>

   Alternatively, add to `~/.claude.json`:
    <pre><code>{
      "mcpServers": {
        "datadog": {
          "type": "http",
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
         }
       }
    }</code></pre>

   To connect without OAuth, pass a [Personal or Service Access Token](#personal-or-service-access-token) as a header:
    <pre><code>claude mcp add --transport http datadog-mcp {{< region-param key="mcp_server_endpoint" >}} --header "Authorization: Bearer &lt;YOUR_ACCESS_TOKEN&gt;"</code></pre>

1. To enable [product-specific tools](#toolsets), include the `toolsets` query parameter at the end of the endpoint URL. For example, this URL enables _only_ APM and Agent Observability tools (use `toolsets=all` to enable all generally available toolsets, best for clients that support tool filtering):

   <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

[4]: /getting_started/site/

{{% /collapse-content %}}
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}

<div class="alert alert-danger">Datadog MCP Server is not supported for your selected site ({{< region-param key="dd_site_name" >}}).</div>

{{< /site-region >}}

[1]: https://claude.com/marketplace/plugins/datadog
[2]: https://github.com/datadog-labs/claude-code-plugin

{{% /tab %}}

{{% tab "Codex" %}}

Point your AI agent to the MCP Server endpoint for your regional [Datadog site][1]. For the correct instructions, use the {{< ui >}}Datadog Site{{< /ui >}} selector on the right side of this documentation page to select your site.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Selected endpoint ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Edit `~/.codex/config.toml` (or your Codex CLI configuration file) to add the Datadog MCP Server with HTTP transport and the endpoint URL for your site. For example:

   <pre><code>[mcp_servers.datadog]
   url = "{{< region-param key="mcp_server_endpoint" >}}"
   </code></pre>

   To enable [product-specific tools](#toolsets), define a header `X-Datadog-MCP-Toolsets` in the `config.toml` file on the line after the URL. For example, this header enables _only_ APM and Agent Observability tools (use `X-Datadog-MCP-Toolsets = "all"` to enable all generally available toolsets, best for clients that support tool filtering):

   <pre><code>http_headers = { "X-Datadog-MCP-Toolsets" = "apm,llmobs" }</code></pre>

1. Log in to the Datadog MCP Server:

   ```shell
   codex mcp login datadog
   ```

   This opens your browser to complete the OAuth flow. Codex stores the resulting credentials so you don't need to log in again until the token expires.

1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

<div class="alert alert-info">The <a href="https://github.com/openai/plugins/tree/main/plugins/datadog">Codex Plugin (Preview)</a> can be used in the Codex Desktop app in the US1 region only. To install, use the <a href="?tab=chatgpt">ChatGPT app instructions</a>. After you install the ChatGPT app, the Codex Plugin is automatically included as well.
</div>
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server is not supported for your selected site ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: /getting_started/site/
{{% /tab %}}

{{% tab "Copilot CLI" %}}

Install the Datadog plugin from the [`awesome-copilot`][1] plugin marketplace. The plugin packages the Datadog MCP Server with bundled skills and auto-updates when new plugin versions ship. For more details, see Datadog's [copilot-plugin][2] repository.

**Note**: If you previously installed the Datadog MCP Server manually, remove it from your Copilot configuration before installing the plugin to avoid conflicts.

{{< site-region region="us,us3,us5,eu,ap1,ap2" >}}
1. Install the Datadog plugin:
    <pre><code>copilot plugin install datadog@awesome-copilot</code></pre>

1. For first-time setup, either run `/ddsetup` or enter any Datadog-related prompt. During setup, select your [Datadog site][3] and complete OAuth login. Alternatively, set the MCP Server domain as an environment variable before starting Copilot. To connect without OAuth, such as in a CI environment, use the [manual configuration](#copilot-manual) with an access token instead of the plugin.

1. Run `/ddtoolsets` to enable or disable groups of [product-specific MCP tools](#toolsets).

1. After making any configuration change, restart `copilot` and reauthenticate the Datadog MCP Server.

1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

<div class="alert alert-info">See the <a href="https://github.com/datadog-labs/copilot-plugin">copilot-plugin</a> repository for all available slash commands and configuration options.</div>

[3]: /getting_started/site/

{{% collapse-content title="Manual MCP Server configuration" level="h4" expanded=false id="copilot-manual" %}}
If the plugin is not available to you, point Copilot at the MCP Server endpoint for your regional [Datadog site][4] directly. Selected endpoint ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Run in terminal:
    <pre><code>copilot mcp add --transport http datadog-mcp {{< region-param key="mcp_server_endpoint" >}}</code></pre>

   Alternatively, add to `~/.copilot/mcp-config.json`:
    <pre><code>{
      "mcpServers": {
        "datadog": {
          "type": "http",
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
         }
       }
    }</code></pre>

   To connect without OAuth, add a `headers` object to the JSON configuration with `"Authorization": "Bearer <YOUR_ACCESS_TOKEN>"`. Use a [Personal or Service Access Token](#personal-or-service-access-token).

1. To enable [product-specific tools](#toolsets), include the `toolsets` query parameter at the end of the endpoint URL. For example, this URL enables _only_ APM and Agent Observability tools (use `toolsets=all` to enable all generally available toolsets, best for clients that support tool filtering):

   <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

[4]: /getting_started/site/

{{% /collapse-content %}}
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}

<div class="alert alert-danger">Datadog MCP Server is not supported for your selected site ({{< region-param key="dd_site_name" >}}).</div>

{{< /site-region >}}

[1]: https://awesome-copilot.github.com/
[2]: https://github.com/datadog-labs/copilot-plugin

{{% /tab %}}

{{% tab "Cursor" %}}

Install the [Datadog Plugin][1] from the Cursor Marketplace—the plugin includes the Datadog MCP Server and other resources.

**Note**: If you previously installed the Datadog MCP Server manually, remove it from the IDE's configuration to avoid conflicts.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. You can install the plugin from the Cursor Marketplace or from within Cursor:
   - From the Cursor Marketplace, open the [Datadog Plugin][1] and click {{< ui >}}Add to Cursor{{< /ui >}}.
   - In Cursor, navigate to {{< ui >}}Cursor Settings{{< /ui >}} > {{< ui >}}Plugins{{< /ui >}}, then search for the Datadog plugin and click {{< ui >}}Add to Cursor{{< /ui >}}.

1. After installation of the plugin, type `/ddsetup` in the agent chat to perform first-time setup.
1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

[1]: https://cursor.com/marketplace/datadog
[2]: /ide_plugins/vscode/?tab=cursor#installation
[3]: /mcp_server/tools
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server is not supported for your selected site ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: https://cursor.com/marketplace/datadog
{{% /tab %}}

{{% tab "Devin" %}}

Connect Devin to the Datadog MCP Server by enabling it from Devin's MCP Marketplace. For the correct instructions, use the {{< ui >}}Datadog Site{{< /ui >}} selector on the right side of this documentation page to select your site.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. In Devin, go to {{< ui >}}Settings{{< /ui >}} > {{< ui >}}MCP Marketplace{{< /ui >}} and search for `Datadog`.
1. Select your Datadog site for the {{< ui >}}Server URL{{< /ui >}}; for example, your selected site is {{< region-param key="dd_site_name" code="true" >}}.
1. Install and enable the server, and complete the OAuth login flow when prompted.
1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

<div class="alert alert-info">To use product-specific toolsets, set up a <a href="https://docs.devin.ai/work-with-devin/mcp#setting-up-a-custom-mcp-server">custom MCP server</a> in Devin and include the <code>toolsets</code> query at the end of the endpoint URL. See <a href="#toolsets">Toolsets</a> for more information.
</div>

{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server is not supported for your selected site ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}

{{% tab "Goose" %}}

Point your AI agent to the MCP Server endpoint for your regional [Datadog site][3]. For the correct instructions, use the {{< ui >}}Datadog Site{{< /ui >}} selector on the right side of this documentation page to select your site.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Selected endpoint ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Add the Datadog MCP Server to Goose using one of the following methods:
   - **One-click install (recommended):** Use the Datadog MCP Server {{< region-param key="goose_mcp_install_deeplink" link="true" text="install deeplink" >}}.
   - **Manual configuration:** Follow Goose's instructions to [add an MCP server][2], using the endpoint listed in this section as the streamable HTTP server URL. To edit the configuration directly, modify `~/.config/goose/config.yaml`.

1. To enable [product-specific tools][1], include the `toolsets` query parameter at the end of the endpoint URL. For example, this URL enables _only_ APM and Agent Observability tools:

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

    To enable all generally available toolsets, use `toolsets=all`. This works best for clients that support tool filtering.

1. On first session launch, choose your Datadog account when prompted to authenticate.

1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

[1]: #toolsets
[2]: https://goose-docs.ai/docs/getting-started/using-extensions#mcp-servers
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server is not supported for your selected site ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[3]: /getting_started/site/
{{% /tab %}}

{{% tab "Grok Build" %}}

Install the Datadog Plugin from the Grok Build Plugin Marketplace. The plugin packages the Datadog MCP Server with auto-updates when new plugin versions ship. For more details, see the [plugin marketplace repository][1].

**Note**: If you previously installed the Datadog MCP Server manually, remove it from your Grok Build configuration to avoid conflicts.

[1]: https://github.com/xai-org/plugin-marketplace

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. In Grok Build, type `/marketplace` to open the Marketplace catalog. Under xAI Official, find and install the Datadog plugin.

1. Open the **MCP Servers** tab or type `/mcps`. Under **Plugin: datadog**, find **datadog-grok** and press `i` to authenticate. Select your [Datadog site][2] and complete the OAuth login flow.

1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

[2]: /getting_started/site/
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server is not supported for your selected site ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}

{{% tab "JetBrains IDEs" %}}

JetBrains offers the [Junie][1] and [AI Assistant][2] plugins for their range of IDEs. GitHub offers the [Copilot][4] plugin. Alternatively, many developers use an agent CLI, such as Claude Code or Codex, alongside their IDE.

Point your plugin to the MCP Server endpoint for your regional [Datadog site][3]. For the correct instructions, use the {{< ui >}}Datadog Site{{< /ui >}} selector on the right side of this documentation page to select your site.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Selected endpoint ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

{{% collapse-content title="Junie" level="h4" expanded=false id="jetbrains-junie" %}}
1. Go to {{< ui >}}Tools{{< /ui >}} > {{< ui >}}Junie{{< /ui >}} > {{< ui >}}MCP Settings{{< /ui >}} and add the following block:

    <pre><code>{
      "mcpServers": {
        "datadog": {
          "type": "http",
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
        }
      }
    }
    </code></pre>

1. To enable [product-specific tools](#toolsets), include the `toolsets` query parameter at the end of the endpoint URL. For example, this URL enables _only_ APM and Agent Observability tools (use `toolsets=all` to enable all generally available toolsets, best for clients that support tool filtering):

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. You are prompted to login through OAuth. The status indicator in the settings displays a green tick when the connection is successful.

1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

{{% /collapse-content %}}

{{% collapse-content title="JetBrains AI Assistant" level="h4" expanded=false id="jetbrains-ai-assistant" %}}
1. Go to {{< ui >}}Tools{{< /ui >}} > {{< ui >}}AI Assistant{{< /ui >}} > {{< ui >}}Model Context Protocol (MCP){{< /ui >}} and add the following block. Replace `<YOUR_ACCESS_TOKEN>` with a [Personal or Service Access Token](#personal-or-service-access-token) scoped to the permissions you need:

    <pre><code>{
      "mcpServers": {
        "datadog": {
          "url": "{{< region-param key="mcp_server_endpoint" >}}",
          "headers": {
            "Authorization": "Bearer &lt;YOUR_ACCESS_TOKEN&gt;"
          }
        }
      }
    }
    </code></pre>

    Replace `<YOUR_ACCESS_TOKEN>` with a [Personal Access Token (PAT)][1] or [Service Access Token (SAT)][2]. For other header-based options, see [Authentication](#authentication).

1. To enable [product-specific tools](#toolsets), include the `toolsets` query parameter at the end of the endpoint URL. For example, this URL enables _only_ APM and Agent Observability tools (use `toolsets=all` to enable all generally available toolsets, best for clients that support tool filtering):

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. The status indicator in the settings displays a green tick when the connection is successful.

1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

[1]: /account_management/personal-access-tokens/
[2]: /account_management/service-access-tokens/

{{% /collapse-content %}}

{{% collapse-content title="GitHub Copilot" level="h4" expanded=false id="github-copilot" %}}
1. Go to {{< ui >}}Tools{{< /ui >}} > {{< ui >}}GitHub Copilot{{< /ui >}} > {{< ui >}}Model Context Protocol (MCP){{< /ui >}} and add the following block:

    <pre><code>{
      "servers": {
        "datadog": {
          "type": "http",
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
        }
      }
    }
    </code></pre>

1. To enable [product-specific tools](#toolsets), include the `toolsets` query parameter at the end of the endpoint URL. For example, this URL enables _only_ APM and Agent Observability tools (use `toolsets=all` to enable all generally available toolsets, best for clients that support tool filtering):

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Click the {{< ui >}}Start{{< /ui >}} element that appears in the editor to start the server. You are prompted to log in through OAuth.

1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

{{% /collapse-content %}}

{{% collapse-content title="Agent CLIs" level="h4" expanded=false id="jetbrains-agent-clis" %}}
Many developers use an agent CLI such as Claude Code or Codex alongside their JetBrains IDE. See the configuration for those CLI tools:
- [Claude Code][4]
- [Codex][5]

The [Datadog plugin for JetBrains IDEs][3] integrates with these agent CLIs. For an uninterrupted experience, install the plugin at the same time as you configure the Datadog MCP Server.

[3]: /ide_plugins/idea/
[4]: /mcp_server/setup/?tab=claudecode
[5]: /mcp_server/setup/?tab=codex
{{% /collapse-content %}}
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server is not supported for your selected site ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: https://plugins.jetbrains.com/plugin/26104-junie-the-ai-coding-agent-by-jetbrains
[2]: https://plugins.jetbrains.com/plugin/22282-jetbrains-ai-assistant
[3]: /getting_started/site/
[4]: https://plugins.jetbrains.com/plugin/17718-github-copilot--your-ai-pair-programmer
{{% /tab %}}

{{% tab "Kiro" %}}

Point your AI agent to the MCP Server endpoint for your regional [Datadog site][3]. For the correct instructions, use the {{< ui >}}Datadog Site{{< /ui >}} selector on the right side of this documentation page to select your site.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Selected endpoint ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Add the following to your [Kiro MCP configuration file][2] (`~/.kiro/settings/mcp.json` for user-scoped configuration):

    <pre><code>{
      "mcpServers": {
        "datadog": {
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
        }
      }
    }</code></pre>

1. To enable [product-specific tools](#toolsets), include the `toolsets` query parameter at the end of the endpoint URL. For example, this URL enables _only_ APM and Agent Observability tools (use `toolsets=all` to enable all generally available toolsets, best for clients that support tool filtering):

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

[2]: https://kiro.dev/docs/mcp/configuration/
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server is not supported for your selected site ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[3]: /getting_started/site/
{{% /tab %}}

{{% tab "OpenCode" %}}

Connect [OpenCode][3] to the Datadog MCP Server with the official [Datadog OpenCode Plugin][2] (in Preview). The plugin writes and maintains the MCP Server entry in your `opencode.json` and exposes the `ddsetup`, `ddconfig`, and `ddtoolsets` tools that the agent uses to handle setup, site changes, and [toolset](#toolsets) selection.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}

1. Add the plugin to your `opencode.json` configuration file. Create the file if it doesn't exist:

   <pre><code>{
     "plugin": ["@datadog/opencode-plugin"]
   }</code></pre>

    If a `plugin` array already exists, add `"@datadog/opencode-plugin"` to it.

    If you previously configured the Datadog MCP Server manually in `opencode.json`, remove or disable that entry to avoid conflicts with the plugin.

1. Restart OpenCode. The package is fetched from npm at startup.

1. Ask the agent to run `ddsetup`. The plugin walks through site selection.

1. Restart OpenCode again to activate the MCP Server, and complete the OAuth login flow when prompted.

1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

1. To enable [product-specific tools](#toolsets), ask the agent to run `ddtoolsets`.

After setup, ask the agent to run `ddconfig` to change your Datadog site or troubleshoot the connection.

{{% collapse-content title="Manual configuration" level="h4" expanded=false id="opencode-manual" %}}
To configure the MCP Server without the plugin, add the following to your `opencode.json` configuration file.

Selected endpoint ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

<pre><code>{
  "mcp": {
    "datadog": {
      "type": "remote",
      "url": "{{< region-param key="mcp_server_endpoint" >}}",
      "enabled": true
    }
  }
}</code></pre>

To enable [product-specific tools](#toolsets), include the `toolsets` query parameter at the end of the endpoint URL. For example, this URL enables _only_ APM and Agent Observability tools:

<pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

To enable all generally available toolsets (except for the [`chat` toolset][2]), use `toolsets=all`. This works best for clients that support tool filtering.
{{% /collapse-content %}}

[1]: /getting_started/site/
[2]: /mcp_server/tools/#chat
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server is not supported for your selected site ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[2]: https://github.com/datadog-labs/opencode-plugin
[3]: https://opencode.ai/
{{% /tab %}}

{{% tab "Pi" %}}

Install the [Datadog Pi plugin][1] to connect the [Pi coding agent][2] to the Datadog MCP Server. The plugin handles sign-in, connections to one or more Datadog organizations, and [toolset](#toolsets) selection.

[1]: https://github.com/datadog-labs/pi-plugin
[2]: https://pi.dev/

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Install the plugin:

   <pre><code>pi install npm:@datadog/pi-plugin</code></pre>

1. Restart Pi.

1. Run `/datadog` in Pi to open the connection screen. Select your [Datadog site][3] and complete the OAuth login flow in your browser. Your first connection becomes the default.

1. Run `/datadog toolsets` to enable or disable groups of [product-specific MCP tools](#toolsets).

1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

To connect another Datadog organization, run `/datadog` and select {{< ui >}}Connect another organization{{< /ui >}}. If your authorization expires, run `/datadog` and select {{< ui >}}Sign in again{{< /ui >}}. After updating the plugin, run `/reload` in Pi.

<div class="alert alert-info">See the <a href="https://github.com/datadog-labs/pi-plugin">plugin repository</a> for all available commands, API key authentication for headless usage, and configuration options.</div>

[3]: /getting_started/site/
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server is not supported for your selected site ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{% /tab %}}

{{% tab "VS Code" %}}

For Copilot, install the [Datadog Copilot plugin][2] from the marketplace. For more information, see the instructions for the [Copilot CLI][3].

For other extensions & CLIs, Datadog's [Cursor and VS Code extension][1] provides a configuration assistant for the Datadog MCP Server.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. Install the [Datadog extension][2]. If you have the extension installed already, make sure it's the latest version.
1. Sign in to your Datadog account.
1. **Restart the IDE.**
1. Run the {{< ui >}}Datadog: Open MCP Configuration Assistant{{< /ui >}} and follow the guidance to configure the Datadog MCP Server.
1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

The Datadog MCP server connection is managed by Copilot (or whichever agent you are using), not the Datadog extension. You must authorize the Datadog MCP server independently of the extension.

[2]: /ide_plugins/vscode/?tab=vscode#installation
[3]: /mcp_server/tools
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server is not supported for your selected site ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: /ide_plugins/vscode/
[2]: https://awesome-copilot.github.com/plugins/#file=plugins%2Fdatadog
[3]: /mcp_server/setup/?tab=copilotcli
{{% /tab %}}

{{% tab "Warp" %}}

[Warp][1] is an agentic terminal with built-in MCP support. Point the Warp agent to the MCP Server endpoint for your regional [Datadog site][2]. For the correct instructions, use the {{< ui >}}Datadog Site{{< /ui >}} selector on the right side of this documentation page to select your site.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Selected endpoint ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. In the Warp app, go to {{< ui >}}Settings{{< /ui >}} > {{< ui >}}MCP Servers{{< /ui >}} and click {{< ui >}}\+ Add{{< /ui >}}.

1. Paste the following configuration:

    <pre><code>{
      "Datadog": {
        "url": "{{< region-param key="mcp_server_endpoint" >}}"
      }
    }</code></pre>

    To enable [product-specific tools](#toolsets), include the `toolsets` query parameter at the end of the endpoint URL. For example, this URL enables _only_ APM and Agent Observability tools (use `toolsets=all` to enable all generally available toolsets (except for the [`chat` toolset][1]), best for clients that support tool filtering):

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Click {{< ui >}}Start{{< /ui >}} on the Datadog server. Warp opens your browser to complete the OAuth login flow. Credentials are stored securely on your device and reused for future sessions.

1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

[1]: /mcp_server/tools/#chat

{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server is not supported for your selected site ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[1]: https://www.warp.dev/
[2]: /getting_started/site/
{{% /tab %}}

{{% tab "Other" %}}

For most other [supported clients](#supported-clients), use these instructions.

Point your AI agent to the MCP Server endpoint for your regional [Datadog site][1]. For the correct instructions, use the {{< ui >}}Datadog Site{{< /ui >}} selector on the right side of this documentation page to select your site.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Selected endpoint ({{< region-param key="dd_site_name" >}}): <code>{{< region-param key="mcp_server_endpoint" >}}</code>.

1. Add the Datadog MCP Server to your client's configuration file using the HTTP transport and your site's endpoint URL. For example:

    <pre><code>{
      "mcpServers": {
        "datadog": {
          "type": "http",
          "url": "{{< region-param key="mcp_server_endpoint" >}}"
        }
      }
    }</code></pre>

1. To enable [product-specific tools](#toolsets), include the `toolsets` query parameter at the end of the endpoint URL. For example, this URL enables _only_ APM and Agent Observability tools (use `toolsets=all` to enable all generally available toolsets (except for the [`chat` toolset][1]), best for clients that support tool filtering):

    <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=apm,llmobs</code></pre>

1. Verify that you have the required [permissions](#required-permissions) for the Datadog resources you want to access.

[1]: /mcp_server/tools/#chat

{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Datadog MCP Server is not supported for your selected site ({{< region-param key="dd_site_name" >}}).</div>

{{< /site-region >}}

[1]: /getting_started/site/
{{% /tab %}}
{{< /tabs >}}

## MCP Server endpoints

Each [Datadog site][86] has its own MCP Server endpoint. To build the endpoint for your site, add `mcp.` before your site parameter and append `/v1/mcp`. Use the endpoint that matches the site where your Datadog organization is hosted:

| Site    | Site parameter      | MCP Server endpoint                     |
|---------|---------------------|-----------------------------------------|
| US1     | `datadoghq.com`     | `https://mcp.datadoghq.com/v1/mcp`      |
| US3     | `us3.datadoghq.com` | `https://mcp.us3.datadoghq.com/v1/mcp`  |
| US5     | `us5.datadoghq.com` | `https://mcp.us5.datadoghq.com/v1/mcp`  |
| EU1     | `datadoghq.eu`      | `https://mcp.datadoghq.eu/v1/mcp`       |
| AP1     | `ap1.datadoghq.com` | `https://mcp.ap1.datadoghq.com/v1/mcp`  |
| AP2     | `ap2.datadoghq.com` | `https://mcp.ap2.datadoghq.com/v1/mcp`  |
| UK1     | `uk1.datadoghq.com` | `https://mcp.uk1.datadoghq.com/v1/mcp`  |
| US1-FED | `ddog-gov.com`      | Not supported                           |
| US2-FED | `us2.ddog-gov.com`  | Not supported                           |

## Toolsets

The Datadog MCP Server supports _toolsets_, which allow you to use only the [MCP tools][49] you need, saving valuable context window space. To use a toolset, include the `toolsets` query parameter in the endpoint URL when connecting to the MCP Server ([remote authentication](#authentication) only).

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Use `toolsets=all` to enable all generally available toolsets (except for the [`chat` toolset][18]) at once. Enabling all toolsets increases the number of tool definitions sent to your AI client, which consumes context window space. `toolsets=all` works best with clients that support tool search.

Tools in Preview and the [`chat` toolset][18] are not included in `toolsets=all`. To use them, explicitly add the toolset to the `toolsets` parameter (for example, `?toolsets=all,apm,chat`).

For example, based on your selected [Datadog site][17] ({{< region-param key="dd_site_name" >}}):

- Retrieve only the core tools (this is the default if `toolsets` is not specified):
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}</code></pre>

- Retrieve only Synthetic Testing-related tools:
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=synthetics</code></pre>

- Retrieve core, Synthetic Testing, and Software Delivery tools:
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,synthetics,software-delivery</code></pre>

- Retrieve all generally available tools (except for the [`chat` toolset][18]):
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=all</code></pre>

[17]: /getting_started/site/#navigate-the-datadog-documentation-by-site
[18]: /mcp_server/tools/#chat
{{< /site-region >}}

<div class="alert alert-info">For the Codex CLI, use the <code>X-Datadog-MCP-Toolsets</code> header described in the <a href="?tab=codex">Codex setup instructions</a>, not the query parameter described here.</div>

### Omit specific tools

Use the `omit_tools` query parameter to remove specific tools from the final tool list.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Examples for your selected site ({{< region-param key="dd_site_name" >}}):

- Omit tools from the default set:
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?omit_tools=search_datadog_logs,search_datadog_spans</code></pre>

- Select toolsets, then omit one tool:
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,software-delivery&omit_tools=search_datadog_incidents</code></pre>

- Start from all generally available toolsets, then omit write tools:
  <pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=all&omit_tools=create_datadog_notebook,edit_datadog_notebook</code></pre>
{{< /site-region >}}

Provide tool names as a comma-separated list. When both parameters are present, the server resolves `toolsets` first and then removes matching tools in `omit_tools`. If `omit_tools` includes unknown tool names, the server warns and continues.

### Available toolsets

These toolsets are generally available. See [Datadog MCP Server Tools][49] for a complete reference of available tools organized by toolset, with example prompts.

- `core`: The default toolset for logs, metrics, traces, dashboards, monitors, incidents, hosts, services, events, notebooks, code execution, and documentation.
- `alerting`: Tools for validating and creating monitors, searching monitor groups, retrieving monitor templates, analyzing monitor coverage, and searching, creating, and updating SLOs.
- `apm`: Tools for [APM][34], including investigating errors and latency across services and traces, finding optimization opportunities, and reviewing ingestion and retention configuration. Some tools in this toolset are in Preview and are available only when you request `apm` by name and have Preview access ([sign up][45]). See [Datadog MCP Server Tools][49] for details.
- `audit-trail`: Tools for [Audit Trail][70], including searching and retrieving Audit Trail events and forming Audit Trail search queries.
- `cases`: Tools for [Work Management][42], including creating, searching, updating, and commenting on work items (cases); managing projects; linking work items to each other and to Jira issues; managing attachments; and finding users to assign. Some tools in this toolset are in Preview and are available only when you request `cases` by name. See [Datadog MCP Server Tools][49] for details.
- `chat`: Tools for interacting with [Bits Chat][73], including sending messages, retrieving conversation history, and listing conversations.
- `cloud-resources`: Tools for looking up cloud resources and their relationships, and for diagramming cloud infrastructure. Some tools in this toolset are in Preview and are available only when you request `cloud-resources` by name. See [Datadog MCP Server Tools][49] for details.
- `code-exec`: Tools for running agent-authored JavaScript in a Datadog-managed sandbox with direct access to Datadog APIs, for multi-signal investigation and ad-hoc data exploration in one call. These tools are also included in the default `core` toolset. See [Code Execution with the MCP Server][76] for more information.
- `cost`: Tools for [Cloud Cost Management][63], including listing cost-saving recommendations ranked by estimated potential daily savings.
- `dashboards`: Tools for retrieving, creating, updating, and deleting [dashboards][46], plus widget schema reference and validation.
- `data-observability`: Tools for [Data Observability][69], including data catalog search, lineage analysis, data quality monitoring, and cost and performance recommendations for data warehouses and Spark jobs.
- `data-streams`: Tools for [Data Streams Monitoring][102], including inspecting Kafka topic, broker, and client configurations; browsing Schema Registry schemas; reading messages; and creating, updating, and deleting topics.
- `dbm`: Tools for interacting with [Database Monitoring][33].
- `ddsql`: Tools for querying Datadog data using [DDSQL][44], a SQL dialect with support for infrastructure resources, logs, metrics, RUM, spans, and other Datadog data sources.
- `derived-metrics`: Tools for creating, updating, and deleting [derived metrics][85] from formulas and named metric queries.
- `documentation`: Tools for searching and reading published Datadog documentation, with source URLs your agent can cite. These tools are also included in the default `core` toolset.
- `ecs`: Tools for searching and describing [Amazon ECS][98] resources and retrieving task definitions that Datadog monitors, across all AWS accounts and regions.
- `error-tracking`: Tools for interacting with Datadog [Error Tracking][32].
- `feature-flags`: Tools for managing [feature flags][35], including creating, listing, and updating flags and their environments.
- `governance`: Tools for [Governance Console][78], including governance insights, controls, detections, mitigations, limits, best practices, and tag rules.
- `idp`: Tools for [Internal Developer Portal][103], including searching the entities in Datadog's Catalog and discovering the entity kinds, attributes, and relationships that each kind supports.
- `investigator`: Tools for triggering, searching, and steering [Bits Investigation][74] investigations and for searching and retrieving [Bits Autonomous Operations][105] runs. Manage [Autonomous Ops scopes][99] that triage and investigate alerts automatically.
- `kubernetes`: Tools for searching and describing [Kubernetes][51] resources and retrieving manifests across all clusters.
- `kubernetes-ops-center`: Tools for inspecting [Kubernetes][51] API server load and affecting principal.
- `llmobs`: Tools for searching and analyzing [Agent Observability][36] spans and experiments.
- `logs-configuration`: Tools for viewing, creating, updating, deleting, and reordering [log pipelines][82], [indexes][83], and [archives][84].
- `networks`: Tools for [Cloud Network Monitoring][37] analysis and [Network Device Monitoring][38].
- `notebooks`: Extended tools for [notebooks][54], beyond the notebook tools included in the `core` toolset.
- `observability-pipelines`: Tools for [Observability Pipelines][81], including inspecting existing pipelines and building, validating, and creating new pipelines.
- `onboarding`: Agentic onboarding tools for guided Datadog setup and configuration.
- `processes`: Tools for searching recent [Live Processes][89] observations on your hosts.
- `product-analytics`: Tools for interacting with [Product Analytics][41] queries.
- `profiling`: Tools for discovering, exploring, and analyzing [Continuous Profiler][58] data.
- `reference-tables`: Tools for managing [Reference Tables][48], including listing tables, reading rows, appending rows, and creating tables from cloud storage.
- `remote-actions`: Tools for on-host diagnostics and remediation through the Agent's Private Action Runner, including read-only and remediation shell commands; Agent status, configuration, diagnostics, and DogStatsD context dumps; and Kubernetes resource and event reads through the Cluster Agent. Some tools in this toolset are in Preview and are available only when you request `remote-actions` by name. See [Datadog MCP Server Tools][49] for details.
- `rum`: Tools for [Real User Monitoring][57], including resolving applications, summarizing performance, surfacing aggregated insights, monitoring and managing operations, exploring metrics, managing retention filters, and managing custom RUM metrics.
- `security`: Tools for code security scanning and searching [security signals][39] and [security findings][40].
- `sheets`: Tools for creating, reading, updating, and deleting [Datadog spreadsheets][75].
- `signals`: Tools for retrieving [Watchdog stories and monitor alert histories][104] for a service.
- `software-delivery`: Tools for interacting with Software Delivery ([CI Visibility][30] and [Test Optimization][31]).
- `synthetics`: Tools for interacting with Datadog [Synthetic tests][29].
- `widgets`: Tools for [dashboard][46] and [notebook][54] widget visualization, validation, and type conversion.
- `workflows`: Tools for [Workflow Automation][43], including listing, inspecting, executing, and configuring workflows for agent use.

### Preview toolsets

These toolsets are in Preview and are not included in the `all` alias; request them explicitly by name. Access requirements vary by toolset, as noted below. Where a Product Preview form is listed, sign up through it or contact [Datadog support][47] to request access.
- `fleet-automation`: ([Sign up][101]) Tools for monitoring and managing Datadog Agent deployments, upgrade schedules, and Agent and package versions across an organization's fleet of hosts with [Fleet Automation][100].
- `gpu-monitoring`: Tools for [GPU Monitoring][90], including listing self-hosted LLM inference deployments, measuring their serving performance, inspecting their configuration, profiling their forward passes, and ranking and tracking GPU kernels. Contact your Customer Success Manager for access.
- `live-debugger`: Tools for debugging running applications with [Live Debugger][77] logpoints, which instrument code to capture runtime variables and execution state without a redeployment.
- `on-call`: Tools for [Datadog On-Call][96], including searching and creating pages, finding who is on call for a team or schedule, viewing schedule calendars, managing schedule overrides, and analyzing On-Call activity.

## Supported clients

| Client | Developer | Notes |
|--------|------|------|
| [Antigravity][87] | Google | Datadog [Antigravity plugin][88] recommended. |
| [ChatGPT][59] | OpenAI | In Preview, and available for US1 customers only. |
| [Cursor][3] | Cursor | Datadog [Cursor plugin][15] recommended. |
| [Claude Code][4] | Anthropic | Datadog [Claude Code plugin][55] recommended. |
| [Claude][19] | Anthropic | Datadog [Claude Connector][56] recommended. Includes Claude Cowork. |
| [Codex CLI][6] | OpenAI | |
| [Copilot CLI][64] | Microsoft | Datadog [Copilot plugin][16] recommended. |
| [Grok Build][71] | SpaceXAI | Datadog [Grok Build plugin][72] recommended. |
| [Warp][28] | Warp | |
| [VS Code][7] | Microsoft | Datadog [Copilot plugin][16] recommended. |
| [JetBrains IDEs][18] | JetBrains | [Datadog plugin][18] recommended. |
| [Kiro][9], [Kiro CLI][10] | Amazon Web Services | |
| [Goose][8] | Agentic AI Foundation | |
| [OpenCode][52] | SST | Datadog [OpenCode plugin][53] recommended. |
| [Pi][94] | Earendil | Datadog [Pi plugin][95] recommended. |
| [Cline][11] | Various | See the {{< ui >}}Other{{< /ui >}} tab above. |

<div class="alert alert-info">The Datadog MCP Server is under significant development, and additional supported clients may become available.</div>

## Required permissions

The Datadog MCP Server requires both [user role permissions](#user-role-permissions) and [organization-wide access](#organization-wide-access). See the following sections for details.

For a complete overview of MCP access controls, including how to restrict the actions an individual AI client can perform, see [Access Control for MCP][91].

### User role permissions

MCP Server tools require the following [Datadog user role permissions][22]:

| Permission | Required for |
|------------|-------------|
| <code style="white-space:nowrap">mcp_read</code> | Tools that read data from Datadog (for example, querying monitors, searching logs, retrieving dashboards) |
| <code style="white-space:nowrap">mcp_write</code> | Tools that create or modify resources in Datadog (for example, creating monitors, muting hosts) |

In addition to `mcp_read` or `mcp_write`, users need the standard Datadog permissions for the underlying resource. For example, using an MCP tool that reads monitors requires both `mcp_read` and the [Monitors Read][24] permission. See [Datadog Role Permissions][25] for the full list of resource-level permissions.

Users with the {{< ui >}}Datadog Standard Role{{< /ui >}} have both MCP Server permissions by default. If your organization uses [custom roles][23], add the permissions manually:
1. Go to [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Roles{{< /ui >}}][26] as an administrator, and click the role you want to update.
1. Click {{< ui >}}Edit Role{{< /ui >}} (pencil icon).
1. Under the permissions list, select the {{< ui >}}MCP Read{{< /ui >}} and {{< ui >}}MCP Write{{< /ui >}} checkboxes.
1. Select any other resource-level permissions you need for the role.
1. Click {{< ui >}}Save{{< /ui >}}.

### Organization-wide access

MCP Server tools also require global, organization-wide MCP access and write capabilities, which organization administrators manage in [Organization Settings][27]. Both settings must be enabled to allow access to the Datadog MCP Server and its tools:

| Organization Setting | Description |
|---------|-------------|
| {{< ui >}}MCP Access{{< /ui >}} | Allows access to the Datadog MCP Server. Enabled by default. When disabled, users cannot access any MCP functionality, regardless of individual role permissions. This allows organizations to completely opt out of the MCP Server. |
| {{< ui >}}MCP Write Access{{< /ui >}} | Allows access to MCP Server tools that create or modify resources, such as `create_datadog_monitor`. Enabled by default. When disabled, the MCP Server hides write tools from all users, regardless of individual role permissions. See [Troubleshooting](#write-tools-are-missing) for more information. |

### Restrict network access

To control which networks can connect to the Datadog MCP Server, enable the [IP allowlist][68]. This prevents users from connecting to the MCP Server from unapproved origins, even if they have the required permissions.

## Authentication

For most users, OAuth 2.0 is the recommended authentication method, and your MCP client handles it during setup. Use a Personal or Service Access Token only when you cannot complete the OAuth flow, for example on a server or in a CI environment.

### OAuth 2.0 (recommended)

Most clients complete the OAuth 2.0 flow automatically during setup. Select your client at the top of this page for instructions. With OAuth, you don't manage long-lived credentials directly. For details, see the [MCP authorization specification][14].

#### Custom subdomains

If your organization signs in through a custom subdomain, such as `<SUBDOMAIN>.datadoghq.com`, add the `subdomain` query parameter to the endpoint URL. The MCP client uses this value to send the OAuth flow directly to your subdomain. Without it, the flow starts on the default Datadog domain, so users already signed in on their subdomain are redirected and have to sign in again before they can be authorized.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
For example, based on your selected [Datadog site][17] ({{< region-param key="dd_site_name" >}}):

<pre><code>{{< region-param key="mcp_server_endpoint" >}}?subdomain=&lt;SUBDOMAIN&gt;</code></pre>

To combine `subdomain` with [toolsets](#toolsets) or other query parameters, separate them with `&`:

<pre><code>{{< region-param key="mcp_server_endpoint" >}}?subdomain=&lt;SUBDOMAIN&gt;&amp;toolsets=apm,llmobs</code></pre>

[17]: /getting_started/site/#navigate-the-datadog-documentation-by-site
{{< /site-region >}}

#### Revoke OAuth access

When you authorize an MCP client, Datadog creates a consent grant scoped to your user, that client, and the organization you selected during the OAuth flow. Revoking the grant invalidates the client's credentials, and the client must complete the OAuth flow again to reconnect. 

**Note**: A client that already holds a valid access token can keep making requests until that token expires. Revoking prevents it from obtaining a new one.

To revoke your own access for a client:

1. In Datadog, navigate to [**Personal Settings > Authorized Apps**][79].
2. Find the MCP client you want to disconnect and hover over it to show a removal icon.
3. Click the removal icon and from the modal, revoke the authorization.

Repeat for each client and each organization you authorized from.


Revoking an authorization has no effect on Personal Access Tokens, Service Access Tokens, or API and application keys. Delete or rotate those in their own management pages.

Administrators can disable an AI client or remove specific scopes from it for the entire organization. To do this, use the [{{< ui >}}Mobile and Third-Party Access{{< /ui >}}][92] page. See [Restrict actions for a specific AI client][93].

### Personal or Service Access Token

For header-based authentication, use a Datadog [Personal Access Token (PAT)][66] or [Service Access Token (SAT)][67]. Pass the token as a bearer token in the `Authorization` header. No API key is required.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
For example, based on your selected [Datadog site][17] ({{< region-param key="dd_site_name" >}}):

<pre><code>{
  "mcpServers": {
    "datadog": {
      "type": "http",
      "url": "{{< region-param key="mcp_server_endpoint" >}}",
      "headers": {
          "Authorization": "Bearer &lt;YOUR_ACCESS_TOKEN&gt;"
      }
    }
  }
}
</code></pre>

[17]: /getting_started/site/#navigate-the-datadog-documentation-by-site
{{< /site-region >}}

Use a PAT for an individual user. For shared or automated workflows, use a SAT from a [service account][13] that has only the required permissions. For scopes, token management, and other authentication methods, see the [PAT][66] and [SAT][67] documentation.

To limit what a token-based connection can do:

- Select only the scopes the agent needs. Scopes are required for PATs and SATs.
- Set an expiration date. PATs always expire. SATs can be created with no expiration, so set an expiration date unless the workflow requires a long-lived token.
- Enter the token in your MCP client's configuration yourself. Never paste it into a prompt or ask the agent to write it into a file. If your client can read header values from environment variables, reference the token from an environment variable or secrets manager instead of storing it in plaintext. See [Keep credentials out of AI agent conversations][97].

**Note**: An AI client's [OAuth application scopes][93] do not apply to token-based connections. These connections have the access of the token. See [Access Control for MCP][91].

### API and application keys

<div class="alert alert-warning">Datadog does not recommend API and application keys for MCP Server connections. Application keys are unscoped by default and never expire. Use a <a href="#personal-or-service-access-token">Personal or Service Access Token</a> instead.</div>

The MCP Server still accepts `dd-api-key` and `dd-application-key` headers for existing configurations. To migrate, create a PAT or SAT with the scopes your agent needs, replace both headers with an `Authorization: Bearer` header, and then revoke the [application key][1] if nothing else uses it.

### Adding OAuth clients

To allow-list a redirect URL, open [{{< ui >}}MCP OAuth Redirect URLs{{< /ui >}}][80] in Organization Settings, enter the URL, and select {{< ui >}}Add URL{{< /ui >}}.

If you are a partner or vendor adding Datadog to an MCP directory for your AI agent platform, submit your interest through Datadog's [Technology Partner Signup][61].

## Test access to the MCP Server

1. Install the [MCP inspector][2], a developer tool for testing and debugging MCP servers.

   ```bash
   npx @modelcontextprotocol/inspector
   ```
2. In the inspector's web UI, for {{< ui >}}Transport Type{{< /ui >}}, select {{< ui >}}Streamable HTTP{{< /ui >}}.
3. For {{< ui >}}URL{{< /ui >}}, enter the MCP Server endpoint for your regional Datadog site.
   {{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
   For example, for {{< region-param key="dd_site_name" >}}: <code>{{< region-param key="mcp_server_endpoint" >}}</code>
   {{< /site-region >}}
4. Click {{< ui >}}Connect{{< /ui >}}, then go to {{< ui >}}Tools{{< /ui >}} > {{< ui >}}List Tools{{< /ui >}}.
5. Check if the [available tools][12] appear.

## Troubleshooting

### Write tools are missing

If your AI client does not list Datadog MCP Server tools that create or modify resources (such as `create_datadog_monitor`), check the following:

- **Organization write access**: {{< ui >}}MCP Write Access{{< /ui >}} is enabled by default, but organization administrators can turn it off in [Organization Settings][27]. When it's disabled, the MCP Server hides write tools from the tool list for all users, regardless of individual user role permissions.
- **Role permissions**: Confirm that your role includes the `mcp_write` permission and the permission for the underlying resource, such as [Monitors Write][24] for creating monitors. See [Required permissions](#required-permissions).
- **Toolsets**: Confirm that you enabled the [toolset](#toolsets) that contains the tool. If you don't specify toolsets, only `core` tools are available. For example, `create_datadog_monitor` is in the `alerting` toolset. Preview toolsets are not included in `toolsets=all`, so request them by name.
- **Omitted tools**: Confirm that the tool is not listed in the [`omit_tools`](#omit-specific-tools) query parameter.
- **OAuth application scopes**: If an administrator removed a scope from your AI client, you cannot use that client for actions that need the scope. This applies even if your role includes the permission. See [Restrict actions for a specific AI client][93].

After you change any of these settings, refresh the tool list in your AI client. Reconnecting the client is a typical way to do this, but some AI clients provide other ways to refresh the tool list.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /account_management/api-app-keys/
[2]: https://github.com/modelcontextprotocol/inspector
[3]: https://cursor.com
[4]: https://claude.com/product/claude-code
[5]: https://claude.com/download
[6]: https://chatgpt.com/codex
[7]: https://code.visualstudio.com/
[8]: https://github.com/block/goose
[9]: https://kiro.dev/
[10]: https://kiro.dev/cli/
[11]: https://cline.bot/
[12]: /mcp_server/tools
[13]: /account_management/org_settings/service_accounts/
[14]: https://modelcontextprotocol.io/specification/draft/basic/authorization
[15]: https://cursor.com/marketplace/datadog
[16]: https://awesome-copilot.github.com/plugins/#file=plugins%2Fdatadog
[17]: /getting_started/site/#navigate-the-datadog-documentation-by-site
[18]: /ide_plugins/idea/
[19]: https://claude.ai
[22]: /account_management/rbac/permissions/#mcp
[23]: /account_management/rbac/?tab=datadogapplication#custom-roles
[24]: /account_management/rbac/permissions/#monitors
[25]: /account_management/rbac/permissions/
[26]: https://app.datadoghq.com/organization-settings/roles
[27]: https://app.datadoghq.com/organization-settings/mcp
[28]: https://www.warp.dev/
[29]: /synthetics/
[30]: /continuous_integration/
[31]: /tests/
[32]: /error_tracking/
[33]: /database_monitoring/
[34]: /tracing/
[35]: /feature_flags/
[36]: /llm_observability/build_with_ai/mcp_server/
[37]: /network_monitoring/cloud_network_monitoring/
[38]: /network_monitoring/devices/
[39]: /security/threats/security_signals/
[40]: /security/misconfigurations/findings/
[41]: /product_analytics
[42]: /service_management/case_management/
[43]: /actions/workflows/
[44]: /ddsql_editor/
[45]: https://www.datadoghq.com/product-preview/apm-mcp-toolset/
[46]: /dashboards/
[47]: /help/
[48]: /reference_tables/
[49]: /mcp_server/tools
[51]: /containers/monitoring/kubernetes_explorer/
[52]: https://opencode.ai/
[53]: https://github.com/datadog-labs/opencode-plugin
[54]: /notebooks/
[55]: https://claude.com/plugins/datadog
[56]: https://claude.ai/directory/connectors/datadog
[57]: /real_user_monitoring/
[58]: /getting_started/profiler/
[59]: https://chatgpt.com/
[61]: https://partners.datadoghq.com/s/login/SelfRegister
[63]: /cloud_cost_management/
[64]: https://github.com/features/copilot/cli
[65]: https://awesome-copilot.github.com/plugins/#file=plugins%2Fdatadog
[66]: /account_management/personal-access-tokens/
[67]: /account_management/service-access-tokens/
[68]: /account_management/org_settings/ip_allowlist/
[69]: /data_observability/
[70]: /account_management/audit_trail/
[71]: https://x.ai/build 
[72]: https://github.com/xai-org/plugin-marketplace 
[73]: /bits_ai/bits_chat/
[74]: /bits_ai/bits_investigation/
[75]: /sheets/
[76]: /mcp_server/code_execution/ 
[77]: /tracing/live_debugger/
[78]: /account_management/governance_console/
[79]: https://app.datadoghq.com/personal-settings/apps
[80]: https://app.datadoghq.com/organization-settings/mcp#mcp-oauth-redirect-urls
[81]: /observability_pipelines/
[82]: /logs/log_configuration/pipelines/
[83]: /logs/log_configuration/indexes/
[84]: /logs/log_configuration/archives/
[85]: /metrics/derived-metrics/
[86]: /getting_started/site/
[87]: https://antigravity.google/
[88]: https://github.com/datadog-labs/antigravity-plugin
[89]: /infrastructure/process/
[90]: /gpu_monitoring/
[91]: /account_management/rbac/mcp_access/
[92]: https://app.datadoghq.com/organization-settings/oauth-applications
[93]: /account_management/rbac/mcp_access/#restrict-actions-for-a-specific-ai-client
[94]: https://pi.dev/
[95]: https://github.com/datadog-labs/pi-plugin
[96]: /incident_response/on-call/
[97]: /account_management/rbac/mcp_access/#keep-credentials-out-of-ai-agent-conversations
[98]: /containers/amazon_ecs/
[99]: /bits_ai/bits_autonomous_operations/#scopes
[100]: /agent/fleet_automation/
[101]: https://www.datadoghq.com/product-preview/fleet-automation-mcp-toolset/
[102]: /data_streams/
[103]: /internal_developer_portal/
[104]: /mcp_server/tools/#signals
[105]: /bits_ai/bits_autonomous_operations/

---
title: API and MCP
description: Access Bits Security Analyst investigations through the API and from AI agents connected to the Datadog MCP Server.
further_reading:
- link: "/api/latest/bits-security-analyst"
  tag: "API"
  text: "Bits Security Analyst API"
- link: "/mcp_server"
  tag: "Documentation"
  text: "Datadog MCP Server"
---

{{< site-region region="gov" >}}
<div class="alert alert-danger">This product is not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Access investigations through the API

{{< callout url="#" btn_hidden="true" header="false" >}}
The Bits Security Analyst API is in Preview.
{{< /callout >}}

Use the [Bits Security Analyst API][1] to:

- List investigations.
- Look up the investigations of a signal.
- Get an investigation's verdict, conclusion, evidence, and suggested next steps.

<!-- TK: Add any endpoints released since, and whether the API can trigger an investigation. -->

## MCP

AI agents connected to the [Datadog MCP Server][2] can use the Bits Security Analyst API through [code execution][3]. For example, you can ask your coding agent or AI assistant to summarize the suspicious investigations from the last 24 hours, or to pull the evidence for a specific signal.

<!-- TK: Confirm whether there are dedicated MCP tools for Bits Security Analyst beyond code execution, and list them here if so. -->

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /api/latest/bits-security-analyst
[2]: /mcp_server
[3]: /mcp_server/code_execution

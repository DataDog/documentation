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

Use the [Bits Security Analyst API][1] to retrieve investigations and their results, and to manage user outreach settings.

## MCP

AI agents connected to the [Datadog MCP Server][2] can use the Bits Security Analyst API through [code execution][3].

<!-- TK: Confirm whether there are dedicated MCP tools for Bits Security Analyst beyond code execution, and list them here if so. -->

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /api/latest/bits-security-analyst
[2]: /mcp_server
[3]: /mcp_server/code_execution

---
title: API and MCP
description: Access Bits Security Analyst investigations and knowledge sources through the API, Terraform, and AI agents connected to the Datadog MCP Server.
further_reading:
- link: "/api/latest/bits-security-analyst"
  tag: "API"
  text: "Bits Security Analyst API"
- link: "/mcp_server"
  tag: "Documentation"
  text: "Datadog MCP Server"
---

## Access investigations through the API

Use the [Bits Security Analyst API][1] to retrieve investigations and their results, to manage [knowledge sources][4], and to manage user outreach settings.

## Manage knowledge sources with the API or Terraform

Each type of knowledge source has its own API endpoints and Terraform resource. The Terraform resources require Datadog provider v4.35.0 or later.

| Knowledge source | API name | Terraform resource |
| ---------------- | -------- | ------------------ |
| General org context (bits.md) | Global knowledge | [`datadog_security_analyst_global_knowledge`][5] |
| Situational context | Situational knowledge | [`datadog_security_analyst_situational_knowledge`][6] |
| Skills | Skills | [`datadog_security_analyst_skill`][7] |

## MCP

AI agents connected to the [Datadog MCP Server][2] can use the Bits Security Analyst API through [code execution][3]. To change knowledge sources, the agent needs [write operations][8].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /api/latest/bits-security-analyst
[2]: /mcp_server
[3]: /mcp_server/code_execution
[4]: /bits_ai/bits_security_analyst/knowledge_sources
[5]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/security_analyst_global_knowledge
[6]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/security_analyst_situational_knowledge
[7]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/security_analyst_skill
[8]: /mcp_server/code_execution/#enable-write-operations

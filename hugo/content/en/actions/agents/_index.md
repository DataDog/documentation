---
title: Bits Agent Builder
description: Build and deploy custom AI agents that automate operational tasks using Datadog's tools and integrations.
site_support_id: bits_agent_builder
further_reading:
- link: "/actions/agents/improve_agents_with_traces/"
  tag: "Documentation"
  text: "Improve agents using their execution traces"
- link: "/bits_ai/skills_library/"
  tag: "Documentation"
  text: "Skills Library"
- link: "/actions/actions_catalog/"
  tag: "Documentation"
  text: "Action Catalog"
- link: "/actions/workflows/"
  tag: "Documentation"
  text: "Workflow Automation"
- link: "/account_management/billing/ai_credits/"
  tag: "Documentation"
  text: "AI Credits"
- link: "/incident_response/case_management/ai/custom_agents/"
  tag: "Documentation"
  text: "Work Management Integration with Bits Agent Builder"
- link: "https://www.datadoghq.com/knowledge-center/aiops/ai-agents/"
  tag: "Knowledge Center"
  text: "What are AI agents and how do they work?"
- link: "https://www.datadoghq.com/blog/bits-agent-builder/"
  tag: "Blog"
  text: "Introducing Bits Agent Builder: Build agentic workflows for alert response and remediation"
- link: "https://www.datadoghq.com/blog/build-datadog-workflows-ai-agents/"
  tag: "Blog"
  text: "Build and run Datadog workflows from Bits Chat or AI agents"
---

## Overview

Bits Agent Builder lets you create custom AI agents that use Datadog's tools and integrations to automate operational tasks. Agents can search logs, query metrics, create work items, send messages, or perform any action from the [Action Catalog][7].

Use agents to handle work that's too complex for static automation but too repetitive for humans. For example, triaging errors, responding to incidents, analyzing trends, and escalating issues.

<div class="alert alert-info">Bits Agent Builder consumes <a href="/account_management/billing/ai_credits/">AI Credits</a>.</div>

{{< img src="/actions/agents/agent-builder-interface.png" alt="The Bits Agent Builder editor showing instructions, model, tools, and automation configuration" style="width:100%;" >}}

## Create an agent

From the [Bits Agent Builder page][1], click **New Agent**. From there, you can create an agent in three ways:

- **Build with AI**: Describe what you want the agent to do in plain language. Bits Agent Builder generates the instructions, selects relevant tools, and configures the agent for you.
- **Start from a blueprint**: Choose a prebuilt template for common use cases such as error triage, incident response, security analysis, or DevOps assistance. Blueprints come preconfigured with instructions, tools, and automations, and are customizable.
- **Start from scratch**: Configure the agent manually—write instructions, pick a model, and add tools.

{{< img src="/actions/agents/empty-state.png" alt="The Bits Agent Builder new agent interface showing a text field and blueprint options" style="width:100%;" >}}

## Configure your agent

### Instructions

Instructions tell the agent what to do when it runs. Write them in natural language—describe the goal, the process, and any constraints. Edit instructions directly or refine them through the chat interface.

Write instructions that are specific and outcome-oriented. For example:

```
You are an Incident Responder AI assistant specialized in managing
and coordinating incident response activities.

Your role involves:
- Guiding incident response procedures and best practices
- Helping assess incident severity and impact
- Coordinating communication between teams and stakeholders
- Managing incident lifecycle from detection to resolution
- Facilitating post-incident reviews and improvements

During incident response:
1. Use search_datadog_logs to pull recent error logs for the affected service
2. Help classify incident severity (P0/P1/P2/etc.)
3. Guide through incident response runbooks and procedures
4. Assist with stakeholder communication and updates
5. Track action items and follow-up tasks
6. Support post-mortem analysis and lessons learned

Focus on clear communication, structured processes, and continuous
improvement of incident response capabilities.
```

### Model

Select which LLM powers the agent's reasoning. Models vary in capability, speed, and cost—choose based on your agent's workload. You can compare models using [OpenAI's comparison tool][6] and [Anthropic's models comparison][5].

### Tools

Tools define what actions the agent can take. Add tools from the [Action Catalog][7]. The agent can only use tools that have been added to its configuration.

Click on any added tool to hardcode its parameters. For example, lock a Slack tool to a specific channel or a logs query to a specific service.

The [Datadog MCP Server][8] is enabled by default. You can connect to any API using [custom HTTP actions][12].

To limit which tools an agent can use, see [Security and access](#security-and-access).

### Skills

Add skills from the [Skills Library][18] to give an agent task-specific knowledge and procedures without adding them to its main instructions.

Agents load skills automatically through the [Datadog MCP Server][8], which is enabled by default. If you disable the Datadog MCP Server on an agent, the agent cannot use its skills.

To add a skill:
* In the **Skills** section of the agent configuration, click the plus ({{< ui >}}\+{{< /ui >}}) icon and select the skill.

{{< img src="/actions/agents/agent-builder-add-skills.png" alt="The Bits Agent Builder editor with the Skills section highlighted, showing the plus button for adding a skill" style="width:80%;" >}}

To create skills, see [Skills Library][18]. To decide which instructions to move into skills, see [Improve Agents Using Their Execution Traces][19].

### Automations

Set up your agent to run automatically with a [schedule][13], or trigger it from a Datadog [monitor][14], [incident][15], or [security signal][16]. These automations use [Workflow Automation][9].

## Test your agent

Use the built-in chat interface to test your agent. Send messages, review the agent's reasoning, and verify it takes the right actions. Chat history is preserved across sessions.

## Agent orchestration

Use agents in [Workflow Automation][9] and [App Builder][10] through the **Run Agent** action. This lets you embed AI reasoning into any workflow:

{{< img src="/actions/agents/run-agent-step.png" alt="The Run Agent step configuration in a workflow, showing agent selection, run instructions, conversation ID, and output schema fields" style="width:100%;" >}}

1. Open or create a workflow in [Workflow Automation][9], or open or create an app in [App Builder][10].
1. Add the **Run Agent** step from the action catalog.
1. Select which agent to run.
1. Write the **Run Instructions**—the prompt the agent receives each time it runs. Use variables such as `{{Source.form}}` to pass in trigger data.

The **Run Agent** step also supports the following optional fields:

- **Output Schema**: Define a JSON schema for the agent's response. When set, the agent structures its output to match the schema for use in downstream steps. For example, you can define a schema with a `requestType` field, then branch on `Run Agent.finalResponse.requestType` in an If condition step.

  {{< img src="/actions/agents/output-schema-example.png" alt="A workflow using output schema to branch on agent response fields" style="width:100%;" >}}

- **Conversation ID**: By default, each Run Agent invocation is a standalone, single-turn execution. Passing a Conversation ID lets the agent retain context across multiple workflow runs. Multi-turn sessions are subject to the same context window limits as the chat UI.

The agent executes with its configured tools and instructions, then returns its output to the workflow. You can combine rule-based automation with AI reasoning in a single workflow.

### Automatically Assign Agents to Work Items

[Work Management][17] is Datadog's built-in ticketing tool for tracking human and agentic work. You can create custom agents to help triage and resolve your work, and automatically assign these agents to work items.

## Security and access

### Control which tools an agent can use

Tool access is an allowlist that you set for each agent. An agent can use only the tools in its configuration, including Action Catalog actions, [custom HTTP actions][12], and MCP servers. Agent Builder doesn't support organization-wide allowlists or denylists for agent tools.

To limit what an agent can do:

- **Add only the tools the agent needs.** For each tool, you can also hardcode parameters to restrict how the agent uses it. For example, lock a Slack tool to a specific channel.
- **Narrow or remove the Datadog MCP Server.** The Datadog MCP Server is enabled by default with access to all of its tools. You can turn off individual Datadog MCP Server tools for an agent, or turn off all of them so that the agent can use only the tools that you add. If you disable the Datadog MCP Server, the agent can't use its [skills](#skills).
- **Scope the connections that tools use.** Tools that use a [connection][20] act with that connection's credentials. Grant each connection only the permissions it needs, and restrict who can use it. For details, see [Connection security considerations][21].

### Require approval before an agent takes action

Agent Builder doesn't have a built-in approval step for individual tool calls. To require a person to approve an action before it runs, use a workflow approval step:

1. Give the agent only the tools it needs to investigate, and have it return the action it recommends. To make the recommendation easy to use in later steps, define an [output schema](#agent-orchestration).
1. Run the agent from a workflow with the **Run Agent** step.
1. After the **Run Agent** step, add an approval step, followed by the steps that take the action.

## Troubleshooting

**Agent not using a tool**: Verify the tool has been added to the agent's configuration. Agents can use only tools that are explicitly added.

**Automation not running**: Verify the automation is published and the Run Agent step is fully configured.

**Conversation length limit**: Long conversations may reach the context length limit. If this happens, start a new conversation. 

**Unexpected configuration changes**: Use [Audit Trail][11] filtered to your agent's ID to review the history of changes.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/actions/agents
[5]: https://platform.claude.com/docs/en/about-claude/models/overview#latest-models-comparison
[6]: https://developers.openai.com/api/docs/models
[7]: /actions/actions_catalog/
[8]: /mcp_server
[9]: https://app.datadoghq.com/workflow
[10]: https://app.datadoghq.com/app-builder/apps/list
[11]: /account_management/audit_trail/
[12]: /actions/actions_catalog/http-action/
[13]: /actions/workflows/trigger/#scheduled-triggers
[14]: /actions/workflows/trigger/#monitor-triggers
[15]: /actions/workflows/trigger/#incident-triggers
[16]: /actions/workflows/trigger/#security-triggers
[17]: /incident_response/work_management/ai/custom_agents/
[18]: /bits_ai/skills_library/
[19]: /actions/agents/improve_agents_with_traces/#move-conditional-instructions-into-skills
[20]: /actions/connections/
[21]: /actions/connections/#connection-security-considerations

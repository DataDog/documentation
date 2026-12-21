---
title: Integration Actions
description: Integration-specific setup, access controls, and behavior for actions that work with third-party services.
disable_toc: false
further_reading:
- link: "/actions/connections/"
  tag: "Documentation"
  text: "Connections"
- link: "/actions/actions_catalog/"
  tag: "Documentation"
  text: "Action Catalog"
- link: "/actions/private_actions/"
  tag: "Documentation"
  text: "Private Actions"
---

## Overview

Many actions in Workflow Automation and App Builder run against third-party services, such as posting a message to Slack. Each integration handles authentication and access differently.

## Authentication and authorization

Every integration action depends on two things:

Authentication
: The credentials an action uses to sign in to the service. Credentials come from the integration tile, a dedicated [connection][1], or an [integration connection][2], which uses credentials from an existing Datadog integration.

Authorization
: Which Datadog users can run which actions, against which targets. Depending on the integration, actions are authorized through [Execution Policies][3] (for example, AWS accounts and regions, Azure App Registrations and subscriptions, or private Slack channels), integration-level permissions (such as ServiceNow), or connection access controls. When an action uses integration tile credentials without Execution Policies, anyone who can use that integration's actions in Workflows or App Builder can run it.

## Available integrations

| Integration | Authentication | Access controls |
|---|---|---|
| [AWS][5] | AWS integration (Role Delegation default IAM role) or dedicated connection | [Execution Policies][3] for AWS integration connections |
| [Azure][6] | Azure integration App Registration (Public Azure) or dedicated connection | [Execution Policies][3] for Azure integration connections |
| [Slack][4] | Slack integration tile | Slack execution policies for private channels |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /actions/connections/
[2]: /actions/connections/integration/
[3]: /actions/execution_policies/
[4]: /actions/integrations/slack/
[5]: /actions/connections/integration/#aws-integration-connections
[6]: /actions/connections/integration/#azure-integration-connections

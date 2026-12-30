---
title: Trigger a workflow
description: Learn how to trigger workflows manually or automatically from dashboards, monitors, security signals, and other sources.
disable_toc: false
algolia:
  tags: ['workflow', 'workflows', 'workflow automation']
aliases:
- /workflows/trigger
- /service_management/workflows/trigger
further_reading:
- link: https://www.datadoghq.com/blog/datadog-automation-rules
  tag: Blog
  text: Instantly respond to changes in your data with Datadog automation rules
- link: "/getting_started/workflow_automation/"
  tag: "Documentation"
  text: "Getting Started with Workflow Automation"
- link: "/actions/workflows/access_and_auth/#workflow-identity"
  tag: "Documentation"
  text: "Find out more about the identity used to run a workflow"
- link: "dashboards"
  tag: "Documentation"
  text: "Find out more about setting up a dashboard"
- link: "/security"
  tag: "Documentation"
  text: "Find out more about Security Signals"
- link: "monitors"
  tag: "Documentation"
  text: "Find out more about Monitors"
- link: "/security/cloud_security_management/workflows"
  tag: "Documentation"
  text: "Automate Security Workflows with Workflow Automation"
---

{{< site-region region="gov2" >}}
<div class="alert alert-info">Workflow Automation is in Preview on your selected Datadog site ({{< region-param key=dd_site_name >}}).</div>
{{< /site-region >}}

You can trigger a workflow manually or automatically and a workflow can have multiple triggers. This allows you to trigger a workflow from a variety of different sources, like a Datadog monitor and a Datadog dashboard.

A workflow runs with the identity of its owner, the user who triggered the run, or an associated service account. Triggers that fire without a user, such as schedules and webhooks, require the owner or a service account. For more information, see [Workflow identity][1].

{{< img src="actions/workflows/trigger/multiple-triggers.png" alt="A workflow with multiple triggers" style="width:100%;" >}}

## Manual triggers

To trigger a workflow manually:
1. From the workflow page, click {{< ui >}}Run{{< /ui >}}.
1. Enter the values for existing trigger variables.
1. When you're ready to run the workflow, click {{< ui >}}Save & Run{{< /ui >}}.

## Dashboard triggers

To trigger a workflow from a dashboard, add the {{< ui >}}Run Workflow{{< /ui >}} widget:
1. From your dashboard, click {{< ui >}}Add Widget{{< /ui >}}.
1. Search for `workflows` and add the {{< ui >}}Run Workflow{{< /ui >}} widget.
1. Under {{< ui >}}Select the workflow{{< /ui >}}, find your workflow in the dropdown menu. Only published workflows with dashboard triggers appear in the list.
1. Map dashboard template variables to workflow input parameters. This allows the values of your dashboard template variables to be mapped directly to the input parameters when you run the workflow.
1. Enter a title for the widget and click {{< ui >}}Save{{< /ui >}}.

To run the workflow:
1. Click {{< ui >}}Run Workflow{{< /ui >}} on your dashboard widget.
1. Under {{< ui >}}Run parameters{{< /ui >}}, any template variables you mapped to workflow inputs are automatically populated. Enter the values for any unmapped run parameters, or edit the existing values if needed.
1. Click {{< ui >}}Run{{< /ui >}} to run the workflow.

## Monitor triggers

### Add a monitor trigger to your workflow

1. Add a monitor trigger to your workflow:
   - If your workflow doesn't have any triggers, click {{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Monitor{{< /ui >}}.
   - If your workflow already has one or more triggers and you're adding the monitor as an additional trigger, click the {{< ui >}}Add Trigger{{< /ui >}} (lightning bolt) icon and select {{< ui >}}Monitor{{< /ui >}}.
1. Make sure the trigger is connected to a step in the workflow. You can connect the trigger to a step by clicking and dragging the plus icon ({{< ui >}}\+{{< /ui >}}) under the trigger.
1. Click the trigger and take note of the {{< ui >}}Mention handle{{< /ui >}}.
1. Monitor triggers are set to trigger automatically by default. If you don't want the workflow to trigger automatically, toggle the {{< ui >}}Automatic triggering{{< /ui >}} option.
1. Save your workflow.
1. Click {{< ui >}}Publish{{< /ui >}} to publish your workflow. Workflows don't run automatically until you've published them. Published workflows accrue costs based on workflow runs. For more information, see the [Datadog Pricing page][11].

### Add the workflow to your monitor

1. Navigate to the [**Monitors** page][2] in Datadog.
1. Find the monitor you'd like to use to trigger the workflow and edit it, or create a new monitor.
1. In the {{< ui >}}Configure notifications & automations{{< /ui >}} section, click {{< ui >}}\+ Add Workflow{{< /ui >}}.
1. Use the workflow mention name to search for your workflow and select it from the dropdown. Only workflows with monitor triggers appear in the list.<br>A mention for the monitor appears in the notification message field, in the format `@workflow-name` if it takes no input parameters or `@workflow-name(param="")` if it takes input parameters.
1. If the workflow takes input parameters:
    1. Click {{< ui >}}Configure Inputs{{< /ui >}} next to the monitor name and ID.
        {{< img src="actions/workflows/trigger/monitor-configure-inputs-arrow.png" alt="An attached workflow with a Configure Inputs link available" style="width:100%;" >}}
    1. Enter values for the input parameters.<br>**Note**: Values can include monitor message template variables. To see a list of available variables, click {{< ui >}}Use Message Template Variables{{< /ui >}} in the upper-right of the {{< ui >}}Configure notifications & automations{{< /ui >}} section.
    <br>The parameters populate in the mention within the notification message field.<br>For example, if you configure a workflow named `@workflow-test-inputs` to have the following parameters:
        {{< img src="actions/workflows/trigger/monitor-configure-inputs-modal.png" alt="Configure Inputs panel with values set as follows: im_a_string to 'abc', im_a_number to 123, im_a_boolean toggled to true, and i_have_a_default_value to 'override this'" style="width:70%;" >}}
        the mention changes to `@workflow-test-inputs(im_a_string="abc", im_a_number=123, im_a_boolean=true, i_have_a_default_value="override this")`.
1. Save the monitor.

Each time the monitor threshold is reached, the monitor triggers a workflow run.

### Test a monitor trigger

See the test and debug page for information on [how to test a monitor trigger][12].

## Incident triggers

Incident triggers can run a workflow automatically based on incident events, or manually from within an incident.

<div class="alert alert-info">To set up incident automations within Incident Management, with incident context built in and no additional billing, see <a href="/incident_response/incident_management/setup_and_configuration/automations">Incident Automations</a>. Use a workflow with an incident trigger when incident events are one trigger among others, or when the workflow is managed outside of Incident Management.</div>

To add an incident trigger to your workflow:
1. From the [Workflow creation page][6], scroll down to the Trigger options and click {{< ui >}}Incident{{< /ui >}}.
1. Select the incident event type that should trigger your workflow, such as when an incident is declared or updated, or on a recurring schedule.
   For a manual trigger, Workflows creates a handle that you can use in monitors or [incident notification rules][16].
1. Click {{< ui >}}Create{{< /ui >}}.
1. Click {{< ui >}}Publish{{< /ui >}} to publish your workflow. Workflows don't run until you've published them. Published workflows accrue costs based on workflow runs. For more information, see the [Datadog Pricing page][11].

## Feature flags triggers

A Datadog Feature Flags trigger starts a workflow automatically when flag events occur. Events include flag creation, configuration changes, rollout progress, and approval requests or reviews. For example, notify a Slack channel when a rollout pauses or a flag is disabled.

For setup from Feature Flags settings, supported events, conditions, and examples, see [Feature Flags and Workflow Automation][18].

To add a Feature Flags trigger to your workflow:

1. From the [Workflow creation page][6], select the Feature Flag event that should trigger your workflow. For example, choose {{< ui >}}Feature Flag Enabled{{< /ui >}} or {{< ui >}}Feature Flag Rollout Paused{{< /ui >}}.
1. Click {{< ui >}}Create{{< /ui >}}.
1. Click the trigger to configure its conditions. Select the {{< ui >}}Feature flags{{< /ui >}} and, for events associated with an environment, {{< ui >}}Environments{{< /ui >}} to match. Leave a field empty to match all values. The {{< ui >}}Feature Flag Created{{< /ui >}} trigger applies to all newly created flags and has no flag or environment filters.
1. Add the actions to run and connect the trigger to the first step.
1. Save your workflow and click {{< ui >}}Publish{{< /ui >}}. Workflows do not run automatically until published. Published workflows accrue costs based on workflow executions. For more information, see the [Datadog Pricing page][11].

To add a Feature Flags trigger to an existing workflow, click {{< ui >}}Add Trigger{{< /ui >}} and select the event type.

## Security triggers

You can trigger a workflow automatically for any Security Signal or Security Finding. You can also trigger a workflow manually from a Cloud SIEM Security Signal panel, Misconfiguration panel, Identity Risk panel, or Entity Risks panel.

**Note**: Before adding a workflow to a Security Signal, Security Finding, or Entity Risks, the workflow must have a security trigger.

### Security Notification Rule triggers

You can set up a workflow to trigger whenever a Security Notification Rule sends a notification for either a Security Signal or a Security Finding.

To trigger a workflow from a notification rule, you must first add a security trigger to your workflow:
1. Add a security trigger to your workflow:
   - If your workflow doesn't have any triggers, click {{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Security{{< /ui >}}.
   - If your workflow already has one or more triggers and you're adding the security trigger as an additional trigger, click the {{< ui >}}Add Trigger{{< /ui >}} (lightning bolt) icon and select {{< ui >}}Security{{< /ui >}}.
1. Make sure the trigger is connected to a step in the workflow. You can connect the trigger to a step by clicking and dragging the plus icon ({{< ui >}}\+{{< /ui >}}) under the trigger.
1. Click the trigger and take note of the {{< ui >}}Mention handle{{< /ui >}}.
1. Security triggers are set to trigger automatically by default. If you don't want the workflow to trigger automatically, toggle the {{< ui >}}Automatic triggering{{< /ui >}} option.
1. Save your workflow.
1. Click {{< ui >}}Publish{{< /ui >}} to publish your workflow. Workflows don't run automatically until you've published them. Published workflows accrue costs based on workflow runs. For more information, see the [Datadog Pricing page][11].

Add the workflow to your notification rule:
1. From the [Configuration][3] page, find the notification rule you'd like to use to trigger your workflow, or create a new rule.
1. In the {{< ui >}}Recipient{{< /ui >}} section, use the workflow mention name to find your workflow. For example, `@workflow-my-workflow`.
1. Select the workflow from the drop-down. Only workflows with security triggers appear in the list.
1. Click {{< ui >}}Save{{< /ui >}}.

{{< img src="actions/workflows/trigger/notification-rule-trigger2.png" alt="Add the workflow name to the recipient section of a Notification rule" >}}

Each time the notification rule fires, it triggers a workflow run.

### Manual triggers

You can manually start a workflow from a Cloud SIEM Security Signal panel, a Misconfiguration panel, or an Identity Risk panel:

1. Click {{< ui >}}Run Workflow{{< /ui >}} in the {{< ui >}}Next Steps{{< /ui >}} box at the top of the side panel.
1. In the search modal, enter the name of the workflow you want to run and select it. Only workflows with security triggers appear in the list.
1. If your workflow requires input parameters, enter the required values. You can copy values from the object JSON displayed next to the input parameters and paste them into the parameter fields.
1. Click {{< ui >}}Run{{< /ui >}}.

You can see the workflow run status in the {{< ui >}}Workflows{{< /ui >}} section of the side panel.

To run a workflow on an entity from the Entity Risks panel, see [Run workflows on an entity][19].

For additional examples of security workflows you can automate, see [Automate Security Workflows with Workflow Automation][4].

## Catalog triggers

To run a workflow from a software catalog entity, you must first add a software catalog trigger to your workflow:

1. Add a software catalog trigger to your workflow:
   - If your workflow doesn't have any triggers, click {{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Catalog{{< /ui >}}.
   - If your workflow already has one or more triggers and you're adding the software catalog as an additional trigger, click the {{< ui >}}Add Trigger{{< /ui >}} (lightning bolt) icon and select {{< ui >}}Catalog{{< /ui >}}.
2. Make sure the trigger is connected to a step in the workflow. You can connect the trigger to a step by clicking and dragging the plus icon ({{< ui >}}\+{{< /ui >}}) under the trigger.
3. Save your workflow.
4. Click {{< ui >}}Publish{{< /ui >}} to publish your workflow. Published workflows accrue costs based on workflow runs. For more information, see the [Datadog Pricing page][11].

Run the workflow from your Catalog entity:

1. On the [Catalog page][14], choose an entity from the list.
1. Click {{< ui >}}Run Workflow{{< /ui >}} at the top of the side panel.
1. In the search modal, enter the name of the workflow you want to run and select it. Only workflows with Catalog triggers appear in the list.
1. If your workflow requires input parameters, enter the values as required.
1. Click {{< ui >}}Run{{< /ui >}} to run the workflow.

## GitHub triggers

<div class="alert alert-info">Your GitHub account must have permission to create webhooks to use this feature.</div>

You can trigger a workflow from GitHub using the following steps.

1. Add a GitHub trigger to your workflow:
   - If your workflow doesn't have any triggers, click {{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}GitHub{{< /ui >}}.
   - If your workflow already has one or more triggers and you're adding GitHub as an additional trigger, click the {{< ui >}}Add Trigger{{< /ui >}} (lightning bolt) icon and select {{< ui >}}GitHub{{< /ui >}}.
1. Navigate to the GitHub repo you want to use to trigger your workflow.
1. In GitHub, click {{< ui >}}Settings{{< /ui >}}, click {{< ui >}}Webhooks{{< /ui >}}, and then click {{< ui >}}Add webhook{{< /ui >}}.
1. In the {{< ui >}}Configure{{< /ui >}} tab of your workflow, copy the {{< ui >}}Payload URL{{< /ui >}}. Paste it into the {{< ui >}}Payload URL{{< /ui >}} field on the GitHub webhook creation page.
1. In GitHub, set the {{< ui >}}Content type{{< /ui >}} of your webhook to `application/json`.
1. In GitHub, create a secret that is at least 16 characters long, then copy this secret to the {{< ui >}}Secret{{< /ui >}} field of your workflow trigger.
1. In GitHub, choose which events you would like to trigger your webhook, then click {{< ui >}}Add webhook{{< /ui >}}.
1. _Optionally_, in your workflow, click the {{< ui >}}\+{{< /ui >}} to add a {{< ui >}}Rate Limit{{< /ui >}}.
1. Click {{< ui >}}Save{{< /ui >}} on your workflow.
1. Click {{< ui >}}Publish{{< /ui >}} to publish the workflow. A workflow must be published before you can trigger it from GitHub. Published workflows accrue costs based on workflow runs. For more information, see the [Datadog Pricing page][11].

## Slack triggers

<div class="alert alert-info">You must install the Datadog App in your Slack workspace to use this feature. For more information, see <a href="/integrations/slack/?tab=datadogforslack#setup">Slack Setup</a>.</div>

<div class="alert alert-info"><strong>Quick start</strong>: Click to create a <a href="https://app.datadoghq.com/workflow/create?source=slack">workflow</a> with a Slack trigger.</div>

You can trigger a workflow from Slack manually with the `/datadog workflow` command, or automatically when an emoji reaction is added to a message or when a message is posted in a channel.

### Manual Slack trigger

1. Add a Slack trigger to your workflow:
   - If your workflow doesn't have any triggers, click {{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Slack{{< /ui >}}.
   - If your workflow already has one or more triggers and you're adding the Slack trigger as an additional trigger, click the {{< ui >}}Add Trigger{{< /ui >}} (lightning bolt) icon and select {{< ui >}}Slack{{< /ui >}}.
1. Make sure the trigger is connected to a step in the workflow. You can connect the trigger to a step by clicking and dragging the plus icon ({{< ui >}}\+{{< /ui >}}) under the trigger.
1. Click {{< ui >}}Save{{< /ui >}} on your workflow.
1. Click {{< ui >}}Publish{{< /ui >}} to publish the workflow. A workflow must be published before you can trigger it from Slack. Published workflows accrue costs based on workflow runs. For more information, see the [Datadog Pricing page][11].
1. In a Slack channel with the Datadog App, run `/datadog workflow` to select and run a workflow. You can also use the `/dd` alias to run /datadog commands.

### Emoji reaction Slack trigger

You can configure a workflow to trigger automatically when a user adds a specific emoji reaction to a message in Slack.

1. Add a Slack trigger to your workflow:
   - If your workflow doesn't have any triggers, click {{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Slack{{< /ui >}}.
   - If your workflow already has one or more triggers and you're adding the Slack trigger as an additional trigger, click the {{< ui >}}Add Trigger{{< /ui >}} (lightning bolt) icon and select {{< ui >}}Slack{{< /ui >}}.
1. In the {{< ui >}}Configure{{< /ui >}} tab, select the Slack workspace where you want to listen for reactions.
1. If the workspace requires the `emoji:read` permission, click {{< ui >}}Enable Permission{{< /ui >}} to reinstall the Slack app with the necessary scope.
1. Select one or more emoji reactions that trigger the workflow.
1. Click {{< ui >}}Save{{< /ui >}}, then {{< ui >}}Publish{{< /ui >}}.

### Message Slack trigger

You can configure a workflow to trigger automatically when a message that matches your rules is posted in one or more Slack channels.

<div class="alert alert-info">The Datadog Slack App must be a member of each channel you select. Messages posted by the Datadog Slack App itself don't trigger workflows.</div>

1. Add a Slack trigger to your workflow:
   - If your workflow doesn't have any triggers, click {{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Slack{{< /ui >}}.
   - If your workflow already has one or more triggers and you're adding the Slack trigger as an additional trigger, click the {{< ui >}}Add Trigger{{< /ui >}} (lightning bolt) icon and select {{< ui >}}Slack{{< /ui >}}.
1. In the {{< ui >}}Configure{{< /ui >}} tab, under {{< ui >}}Message triggers{{< /ui >}}, select the Slack {{< ui >}}Workspace{{< /ui >}}.
1. Select one or more {{< ui >}}Channels{{< /ui >}} to listen to.
1. Choose a {{< ui >}}Match type{{< /ui >}}:
   - {{< ui >}}Any message{{< /ui >}}: Every message in the selected channels triggers the workflow.
   - {{< ui >}}Contains text{{< /ui >}}: The message must contain the text you enter in {{< ui >}}Message pattern{{< /ui >}}. Matching is not case-sensitive.
   - {{< ui >}}Matches regular expression{{< /ui >}}: The message must match the regular expression you enter in {{< ui >}}Message pattern{{< /ui >}}. Matching is case-sensitive, and the pattern can match anywhere in the message. To match the whole message, use `^` and `$`, for example `^deploy\s+production$`. To ignore case, add `(?i)` at the start of the pattern.
1. Optionally, filter which messages count:
   - {{< ui >}}Thread replies{{< /ui >}}: {{< ui >}}Include all messages{{< /ui >}}, {{< ui >}}Only thread replies{{< /ui >}}, or {{< ui >}}Exclude thread replies{{< /ui >}}.
   - {{< ui >}}App messages{{< /ui >}}: {{< ui >}}Include all messages{{< /ui >}}, {{< ui >}}Only app messages{{< /ui >}}, or {{< ui >}}Exclude app messages{{< /ui >}}.
1. To listen for different patterns or channels, click {{< ui >}}Add message rule{{< /ui >}}. If a message matches more than one rule, the workflow runs once.
1. Click {{< ui >}}Save{{< /ui >}}, then {{< ui >}}Publish{{< /ui >}}.

#### Access the Slack message

In later steps of your workflow, use `Source.slack_message` to reference the message that triggered the workflow:

| Variable | Description |
|---|---|
| `Source.slack_message.text` | The text of the message. |
| `Source.slack_message.user_id` | The Slack ID of the user who posted the message, when present. |
| `Source.slack_message.channel_id` | The Slack ID of the channel the message was posted in. |
| `Source.slack_message.team_id` | The Slack ID of the workspace. |
| `Source.slack_message.message_ts` | The Slack timestamp of the message. |
| `Source.slack_message.thread_ts` | The Slack timestamp of the parent message, when the message is a thread reply. |
| `Source.slack_message.app_id` | The Slack ID of the app that posted the message, when the message was posted by an app. |
| `Source.slack_message.bot_id` | The Slack ID of the bot that posted the message, when the message was posted by a bot. |

## API triggers

Triggering a workflow using an API call requires an [API key][8] and an [application key][9] with the `workflows_run` scope. For information on adding a scope to an application key, see [Scopes][10].

<div class="alert alert-info">Unscoped keys do not include the <code>workflows_run</code> scope by default. Make sure you're following security best practices and use an application key with the minimum scopes needed to perform the desired task.</div>

You can trigger a workflow by sending a POST request with the workflow ID to the endpoint `https://api.datadoghq.com/api/v2/workflows/WORKFLOW-ID/instances`. When you add an API trigger to a workflow, the trigger interface gives you an example cURL request that you can use to trigger the workflow.

### Add an API trigger to your workflow

To add an API trigger to a workflow:
1. Click {{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}API{{< /ui >}}.
1. On the workflow canvas, click {{< ui >}}API{{< /ui >}} and note the example workflow cURL request, which includes the required headers and data to trigger your workflow.

   A cURL request to trigger a workflow looks something like this:
   {{< code-block lang="shell" >}}
curl -X POST \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d '{}' \
  https://api.datadoghq.com/api/v2/workflows/32866005-d275-4553-be86-9f1b13066d84/instances
{{< /code-block >}}

1. Click {{< ui >}}Save{{< /ui >}}.
1. Click {{< ui >}}Publish{{< /ui >}} to publish the workflow. A workflow must be published before you can trigger it with a POST request. Published workflows accrue costs based on workflow runs. For more information, see the [Datadog Pricing page][11].

### Pass data in the API request body

The request body must be a JSON object. Any other request body, such as plain text, XML, or form-encoded data, is rejected with a `400` error, and the workflow doesn't run.

How you structure the JSON object depends on how you want to use the data in your workflow:

- **Pass input parameters**: If the workflow includes [input parameters][5], pass their values in the `meta.payload` object of the request body. Datadog maps the fields in `meta.payload` to the workflow's input parameters. The following example uses two input parameters, `example_input1` and `example_input2`:

  {{< code-block lang="shell" >}}
curl -X POST \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d '{ "meta": { "payload": {
    "example_input1": "...",
    "example_input2": "..."
  } } }' \
  https://api.datadoghq.com/api/v2/workflows/32866005-d275-4553-be86-9f1b13066d84/instances
  {{< /code-block >}}

- **Send a JSON object with a different structure**: If the request body doesn't use `meta.payload`, such as when another tool sends the request, Datadog doesn't map its fields to input parameters. Instead, parse the body in the workflow.

In any workflow step that runs after the trigger, use `Source.api.requestBody` to reference the body of the incoming API request. `Source.api.requestBody` contains the raw JSON request body as a string, including requests that use `meta.payload`. Parse it with `JSON.parse()` before accessing individual fields. For example, use `${JSON.parse(Source.api.requestBody).my_field}` instead of `Source.api.requestBody.my_field`.

## Scheduled triggers

To schedule a workflow run:
1. On the workflow canvas, click {{< ui >}}Add an Automated Trigger{{< /ui >}} and select {{< ui >}}Schedule{{< /ui >}}.
1. Click {{< ui >}}Create{{< /ui >}} to create a service account. For more information, see [Run as a service account][17].
1. Enter a time and frequency for the run.
1. (Optional) Enter a description for the workflow in the {{< ui >}}Memo{{< /ui >}} field.
1. Click {{< ui >}}Save{{< /ui >}}.
1. Click {{< ui >}}Publish{{< /ui >}}. Scheduled workflows don't run until you've published them. Published workflows accrue costs based on workflow runs. For more information, see the [Datadog Pricing page][11].

## Trigger a workflow from a workflow

You can trigger a child workflow from another workflow using the {{< ui >}}Trigger Workflow{{< /ui >}} action. For example, if you have a complex series of steps that you need to reuse in several workflows, there's no need to recreate those steps for all of your workflows. Instead, add the steps to a new workflow and trigger it in your other workflows using the Trigger Workflow action.

<div class="alert alert-info">For billing purposes, triggering a child workflow registers as a new workflow run.</div>

If the child workflow has [input parameters][5], these parameters appear as required fields in the Trigger Workflow action. In the example below, the `service_name` input parameter is required because `service_name` is set as an input parameter in the child workflow.

{{< img src="actions/workflows/trigger/trigger-workflow-step.png" alt="The service_name input parameter is required in the child workflow" style="width:100%;" >}}

### Access the result of a child workflow

You can pass the result of a child workflow back to the parent workflow by defining {{< ui >}}Output parameters{{< /ui >}} in the child workflow. Use the `WorkflowOutputs` context variable in the parent workflow to retrieve the output parameters of the child workflow. For example, given a child workflow named `Example_workflow` with an output parameter named `exampleList`, use `Steps.Example_workflow.workflowOutputs.exampleList` to access the result of the child workflow.

## Run history

After you trigger a workflow, the workflow page switches to the workflow's {{< ui >}}Run History{{< /ui >}}. Click {{< ui >}}Configuration{{< /ui >}} or {{< ui >}}Run History{{< /ui >}} in the top-left to switch between the configuration and run history views. Use run history to watch the progress of a triggered workflow or [debug a failed step][13].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

<br>Do you have questions or feedback? Join the {{< ui >}}#workflows{{< /ui >}} channel on the [Datadog Community Slack][7].

[1]: /actions/workflows/access_and_auth/#workflow-identity
[2]: https://app.datadoghq.com/monitors/manage
[3]: https://app.datadoghq.com/security/configuration/notification-rules
[4]: /security/cloud_security_management/workflows
[5]: /actions/workflows/build/#input-parameters
[6]: https://app.datadoghq.com/workflow/create
[7]: https://chat.datadoghq.com/
[8]: /account_management/api-app-keys/#api-keys
[9]: /account_management/api-app-keys/#application-keys
[10]: /account_management/api-app-keys/#scopes
[11]: https://www.datadoghq.com/pricing/?product=workflow-automation#products
[12]: /actions/workflows/test_and_debug/#test-a-monitor-trigger
[13]: /actions/workflows/test_and_debug/#debug-a-failed-step
[14]: https://app.datadoghq.com/software
[15]: /incident_response/incident_management/setup_and_configuration/automations
[16]: /incident_response/incident_management/setup_and_configuration/notification_rules/
[17]: /actions/workflows/access_and_auth/#run-as-a-service-account
[18]: /feature_flags/concepts/workflow_automation/
[19]: /security/cloud_siem/triage_and_investigate/entities_and_risk_scoring/#run-workflows-on-an-entity

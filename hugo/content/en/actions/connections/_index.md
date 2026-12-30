---
title: Connections
description: Connections for actions
further_reading:
- link: "/getting_started/workflow_automation/"
  tag: "Documentation"
  text: "Getting Started with Workflow Automation"
- link: "/actions/app_builder/"
  tag: "Documentation"
  text: "App Builder documentation"
- link: "https://learn.datadoghq.com/courses/automating-meaningful-actions"
  tag: "Learning Center"
  text: "Automating Meaningful Actions with Datadog Workflow Automation"
- link: "https://learn.datadoghq.com/courses/app-builder-integration"
  tag: "Learning Center"
  text: "Build Self-Serve Apps with App Builder for Third-Party Integrations"
aliases:
- /workflows/connections
- /workflows/setup
- /service_management/workflows/connections
- /service_management/app_builder/connections
disable_toc: false
---

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Actions, Workflows, and Apps might use Connections that send customer data to third-party services outside the Datadog for Government region. See <a href="https://trust.datadoghq.com">Trust Center</a> for instructions to obtain the customer responsibility matrix and additional information about the Datadog for Government region.</div>
{{< /site-region >}}

Because actions connect with external software systems, you may need to authenticate your Datadog account to the corresponding integration. An app or workflow can run successfully only if every action that requires authentication can verify the identity of your Datadog account. When granting permissions to Datadog, ensure that you're following security best practice and only granting the permissions necessary for an app or workflow to run.

Actions can be authenticated in two ways:
- Credentials and permissions configured in the integration tile
- Connection credentials

## Integration tile credentials

Credentials and account authentication that you set up in the following Datadog integration tiles automatically propagate to the corresponding actions in workflows or apps:

- GitHub
- Jira
- Microsoft Teams
- Opsgenie
- PagerDuty
- Slack
- Statuspage

Configure the integration tiles by following instructions in [Datadog Integrations][6].

For the GitHub integration, you can use credentials from the integration tile or authenticate with an installation of your own GitHub App. To use your own app, set up a [GitHub App connection][16]. To create a connection that uses the GitHub App from the integration tile, see [GitHub Integration connection](#github-integration-connection).

If the integration you need to set up is not listed above, set up connection credentials.

## Connection credentials

Connections extend your installed integrations to give you control over workflow step authentication. Use connection credentials to authenticate:

- A [generic action][8]
- Actions as your own [GitHub App](#github-app-connection)
- Any action for which the integration tile does not offer authentication

For a list of integrations that use the integration tile for authentication, see the [Integration tile credentials](#integration-tile-credentials) section. Connection credentials are only available for use within the Workflow Automation and App Builder products.

Connections support the following example use cases:
- The integration you need is not available as a built-in connection.
- You wish to authenticate a custom action. For instance, you need to use the HTTP action with your own service.
- You need credentials other than the integration's default, such as a separate AWS IAM role.
- You want granular access control, for example restricting user access to certain workflows.

### Connection security considerations

Before you create a connection, think about the permissions needed to fulfill the required task and grant the connection only the necessary permissions to fulfill that task. In addition, the connection should be restricted to only the people who need to use it.

Where possible, use granular connections for different workflows or apps. For example, if you have a workflow that writes to an Amazon S3 bucket, and an app that terminates Amazon EC2 instances, do not use the same connection for both. Instead, create two respective connections, each corresponding to an IAM role with limited scope.

## Work with connections

### View connections

1. From the [Workflow Automation page][2] or the [App Builder page][14], click the {{< ui >}}Connections{{< /ui >}} tab. The connections list opens.
1. Click on a single line to view connection details.

### Create a connection

Establishing a connection requires the following information:
- What to connect to (for example, product name, URL)
- How to authenticate (for example, API key, username/password, oauth)

To create a connection:
1. From the [Workflow Automation page][2] or the [App Builder page][14], click the {{< ui >}}Connections{{< /ui >}} tab. The connections list opens.
1. Click the {{< ui >}}New Connection{{< /ui >}} button in the upper right. The {{< ui >}}New Connection{{< /ui >}} dialog box appears.
1. Click on an icon to choose an integration schema.
1. Fill in the appropriate fields. <div class="alert alert-info">If you want to add the connection to a connection group in the future, add one or more <a href="#connection-identifier-tags">Identifier Tags</a>.</div>
1. Click {{< ui >}}Create{{< /ui >}}.

Alternatively, add a connection from a workflow or app page:


{{< tabs >}}
{{% tab "Workflow Automation" %}}
1. Navigate to the [Workflow Automation list][1].
1. Select the workflow containing the action to which you need to add a credential. The workflow builder appears.
1. In the workflow visualization, click the action to which you need to add a credential. The right side panel populates with the action details.
1. Under the {{< ui >}}Configure{{< /ui >}} tab, look for the {{< ui >}}Connection{{< /ui >}} dropdown and click the {{< ui >}}\+{{< /ui >}} icon.
1. In the {{< ui >}}New Connection{{< /ui >}} dialog box, name the connection and enter the required authentication details.
1. Click {{< ui >}}Save{{< /ui >}}.

[1]: https://app.datadoghq.com/workflow
{{% /tab %}}

{{% tab "App Builder" %}}
1. Navigate to the [App Builder app list][1].
1. Select the app containing the action you need to add a credential to. The app canvas appears.
1. Click {{< ui >}}Edit{{< /ui >}} in the upper right.
1. Under {{< ui >}}Data{{< /ui >}} on the left-hand side, click the action to which you need to add a credential. The left side panel populates with the action details.
1. Look for the {{< ui >}}Connection{{< /ui >}} dropdown and click the {{< ui >}}\+{{< /ui >}} icon.
1. In the {{< ui >}}New Connection{{< /ui >}} dialog box, name the connection and enter the required authentication details.
1. Click {{< ui >}}Save{{< /ui >}}.

[1]: https://app.datadoghq.com/app-builder
{{% /tab %}}
{{< /tabs >}}

The example below shows the {{< ui >}}New Connection{{< /ui >}} dialog box for the OpenAI connection. Each connection requires different authentication information. The OpenAI connection requires a valid Connection Name and API Token.

{{< img src="actions/connections/new-connection-2.png" alt="The New Connection dialog box for the OpenAI connection" >}}

### Edit a connection

1. From the [Workflow Automation page][2] or the [App Builder page][14], click the {{< ui >}}Connections{{< /ui >}} tab. The connections list opens.
1. Hover over the connection you would like to edit. {{< ui >}}Edit{{< /ui >}}, {{< ui >}}Permissions{{< /ui >}}, and {{< ui >}}Delete{{< /ui >}} icons appear on the right.
1. Click the pencil ({{< ui >}}Edit{{< /ui >}}) icon. A dialog box appears.
1. Update the fields you would like to change.
1. Click {{< ui >}}Save{{< /ui >}}.

### Delete a connection

1. Navigate to the [connections list][3].
1. Hover over the connection you would like to delete. {{< ui >}}Edit{{< /ui >}}, {{< ui >}}Permissions{{< /ui >}}, and {{< ui >}}Delete{{< /ui >}} icons appear on the right.
1. Click the trash can ({{< ui >}}Delete{{< /ui >}}) icon. "Are you sure?" text appears.
1. Select {{< ui >}}Delete{{< /ui >}}.

### Restrict connection use

To learn how to restrict connection use, see Access and Authentication for [Workflow Automation][12] or [App Builder][15].

## HTTP connection

To connect to an arbitrary service, use the HTTP connection type. For authentication options and setup instructions, see the [HTTP action][10].

## GitHub Integration connection

To authenticate actions with a GitHub App installed through the [Datadog GitHub integration][18], use the GitHub Integration credential type for a GitHub connection.

The GitHub account you authenticate with must be an owner of the GitHub organization where the app is installed. If it isn't, creating the connection fails with the error `You don't have sufficient privileges.`

If you aren't an organization owner, ask an owner to create the connection and grant you {{< ui >}}Resolver{{< /ui >}} access to it. For instructions on granting access, see Access and Authentication for [Workflow Automation][12] or [App Builder][15].

## GitHub App connection

To authenticate actions as an installation of your own GitHub App, use the GitHub App credential type for a GitHub connection. For setup instructions, see [GitHub App][16].

## Connection identifier tags

You can add identifier tags to connections. The tagging rules for connections are based on [Datadog tags][13], with the following additional requirements:
- Identifier tags must follow the format `tag:value`, and additional colons are not allowed. For example, the identifier tags `env:staging:east` and `env` are invalid formats for connection tags.
- Identifier tags must start with a letter, after which they can contain:
    - Alphanumerics
    - Underscores
    - Minuses
    - Slashes
    - Exactly one colon
- `default` is a reserved value for connection identifier tags. It can't be used as a stand-alone tag key or as a tag value. For example, `default:yes` and `aws:default` are invalid for connection tags.

## Connection groups

You can create groups of connections so that your workflows and apps can authenticate into the correct account or accounts based on the given inputs. Connections can be grouped together only if they share the same integration (for example, you cannot group GCP and AWS connections within the same group).

You define the members of a connection group using a connection's _Identifier Tags_. For example, you can create a connection group consisting of AWS accounts that have the `account_id` tag.

Each connection in the group must have a set of unique identifier tags so that a workflow can dynamically select the correct connection at runtime. For example:
- `connectionA {account_id:123456789}` and `connectionB {account_id:987654321}` can be grouped together.
- `connectionA {account_id:123456789}` and `connectionC {account_id:123456789}` can't be grouped, because the group would contain duplicate tag values.

### Create a connection group

<div class="alert alert-info">You can only add connections to a group if you have <a href="/actions/workflows/access_and_auth/#restrict-access-on-a-specific-connection">Resolver permission</a> for them.</div>

To create a connection group:

1. Navigate to the [connection groups list][17].
1. Click {{< ui >}}\+ New Group{{< /ui >}}, then select an integration.
1. Enter a group name, then enter a set of up to three {{< ui >}}Identifier Tags{{< /ui >}} that the connections you want to include in your group all have.
1. Under {{< ui >}}Confirm Group{{< /ui >}}, use the checkboxes to select the specific members of your group.
1. Click {{< ui >}}Next, Confirm Access{{< /ui >}}, then choose your desired access level for the group.
1. Click {{< ui >}}Create{{< /ui >}}.

### Use a connection group

To use a connection group:

1. In your workflow or app, select an action that requires a connection.
1. In the {{< ui >}}Connection{{< /ui >}} field, in the drop-down, select the desired connection group under {{< ui >}}Groups{{< /ui >}}.
1. Fill in the desired values for the connection group {{< ui >}}Identifiers{{< /ui >}}. For example, if your connection group is defined using the `env` Identifier Tag, and you have two environments, `prod` and `staging`, you could use either of those values (or an expression that evaluates to one of those values).
1. Fill in any other required step values, then click {{< ui >}}Save{{< /ui >}}.

**Note**: You can only use connections within a group if you have [Resolver permission][12] for those connections. If a workflow or app tries to use a connection you don't have Resolver permission for, it fails with a `403 Forbidden` error. To fix this issue, you can:
- Configure the workflow or app so that it can't point to a connection that doesn't have a Resolver permission.
- Remove the connection that doesn't have a Resolver permission from the connection group. <div class="alert alert-warning">If you are using a connection group for multiple workflows or multiple apps, removing a connection that another workflow relies on causes that workflow to fail.</div>

### Update a connection group

If you have edit access to a connection group, you can update the following attributes:
- Group name
- Identifier Tags (these can never be empty, but they can be completely replaced)
- Connections (a group can be empty)

### Delete a connection group

To delete a connection group:

1. Navigate to the [connection groups list][17].
1. Hover over the group you want to delete and click the {{< ui >}}delete (trash can){{< /ui >}} icon.
1. Click {{< ui >}}Delete{{< /ui >}}.

<div class="alert alert-danger">Deleting a connection group impacts any workflows and apps that are using that group.</div>

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

<br>Do you have questions or feedback? Join the **#workflows** or **#app-builder** channel on the [Datadog Community Slack][11].

[2]: https://app.datadoghq.com/workflow
[3]: https://app.datadoghq.com/actions/connections
[6]: /integrations/
[8]: /actions/workflows/actions/
[9]: https://app.datadoghq.com/workflow
[10]: /actions/connections/http/
[11]: https://chat.datadoghq.com/
[12]: /actions/workflows/access_and_auth/#restrict-access-on-a-specific-connection
[13]: /getting_started/tagging/
[14]: https://app.datadoghq.com/app-builder/
[15]: /actions/app_builder/access_and_auth/#restrict-access-to-a-specific-connection
[16]: /actions/connections/github_app/
[17]: https://app.datadoghq.com/actions/connections?sort=-updated_at&tab=groups
[18]: /integrations/github/

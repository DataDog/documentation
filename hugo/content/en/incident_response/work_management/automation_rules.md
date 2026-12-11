---
title: Work item automation rules
aliases:
- /service_management/case_management/automation_rules/
- /incident_response/case_management/automation_rules/
further_reading:
- link: "/incident_response/work_management"
  tag: "Documentation"
  text: "Learn more about Work Management"
- link: "https://www.datadoghq.com/blog/work-management/"
  tag: "Blog"
  text: "Centralize human and agentic work with Datadog Work Management"
---

## Overview

Work Item Automation Rules streamline your incident management workflow by automatically triggering actions when specific conditions are met, allowing teams to standardize their response processes.

You can define automated actions based on these key triggers:
- **Work item creation** - Automatically assign new work items to on-call team members
- **Status changes** - Trigger follow-up actions when work items move between states
- **Attribute changes** - Respond instantly when work item properties like priority are modified
- **Work item approvals** - Trigger workflows when work items receive approvals or declines
- **GitHub pull request labels** - Run an action when a label is added to or removed from a GitHub pull request linked to a work item

These capabilities deliver faster response times while reducing manual effort. Teams can focus on problem-solving instead of work item management, ensuring consistent work item handling with full audit transparency for compliance and visibility.

## Configuring automation rules

To configure automation rules:
1. Navigate to **[Work Management > Settings][1]**.
1. Select the project you want to create automation rules for.
1. Select **Automation Rules**.
1. Click **Create rule**.

Add the following to your configuration:

1. **Define a trigger** - Choose when an automation rule should run:
    1. Upon work item creation
    1. When a work item's status changes
    1. When a work item attribute is added or deleted
    1. When a work item receives an approval or decline
    1. When a label changes on a linked GitHub pull request (see [GitHub pull request label triggers](#github-pull-request-label-triggers))
1. **Choose an action** - Select what the rule does when it runs:
    - **Trigger workflow** - Use [Workflow Automation][2] to automate actions such as:
        - Assigning the work item to a team member
        - Adding comments
        - Closing a resolved work item
    - **Assign agent** - Assign the work item to an agent, such as a [custom agent][3] or [Bits Code][4].
    - **Route to Jira**, **Route to ServiceNow**, or **Route to Linear** - Create a third-party ticket from an integration template. For details, see the [Third party tickets][5] section of the Notifications and Integrations page.
1. **Enable and name your rule** - Set a descriptive name for the rule and choose to enable or disable it.


## GitHub pull request label triggers

{{< site-region region="gov" >}}
<div class="alert alert-danger">GitHub pull request label triggers are not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

The **GitHub PR Label Change** trigger runs an action when a label changes on a GitHub pull request linked to a work item. For example, assign an agent when a reviewer adds a `needs-fix` label, or trigger a workflow that escalates the work item when someone adds a `blocked` label.

### Prerequisites

- The [GitHub integration][6] is installed, and its GitHub App has access to the repository with the **Pull requests: Read** permission and the **Pull request** event.
- The repository is hosted on `github.com`. GitHub Enterprise Server is not supported.
- The pull request is linked to the work item. You can link it manually or automatically. For more information, see [GitHub pull requests][7].

### Create a label trigger rule

1. Navigate to **[Work Management > Settings][1]** and select your project.
1. Select **Automation Rules** and click **Create rule**.
1. For the trigger, select **GitHub PR Label Change**.
1. In **Repository**, select the GitHub repository.
1. In **Label**, enter the label name exactly as it appears in GitHub, including capitalization and spaces.
1. In **Change type**, select **Label added**, **Label removed**, or **Any change**.
1. Choose an action: **Trigger workflow** or **Assign agent**. The **Route to** actions are not available for this trigger.
1. (Optional) Enter a query to run the rule only for matching work items.
1. Name the rule, enable it, and save it.

### How label triggers work

- The rule runs for each work item in the project that is linked to the pull request and matches the rule's query. Archived and deleted work items are excluded. If a pull request is linked to work items in several projects, each project evaluates its own rules.
- The repository match is case-insensitive. The label match is exact.
- Only label changes made after the rule is enabled trigger it. Labels already on a pull request do not trigger the rule, and merging a pull request does not trigger it either.
- The trigger is independent of [status sync][8]. Label rules run whether or not status sync is enabled, and the trigger itself does not change the work item's status. To change the status, use a workflow.
- Disabling or deleting a rule does not cancel workflows or agent sessions that have already started.

### Workflow context

Workflows triggered by a label rule receive the usual work item context in `Source.case`, plus a `Source.github` object with the following fields:

| Field         | Description                                                    |
| ------------- | -------------------------------------------------------------- |
| `repository`  | Repository in `<OWNER>/<REPO>` format.                         |
| `pr_url`      | URL of the pull request.                                       |
| `pr_number`   | Pull request number.                                           |
| `label_name`  | Label that was added or removed.                               |
| `actor`       | GitHub login of the user who changed the label.                |
| `delivery_id` | ID of the GitHub webhook delivery.                             |
| `change_type` | `VALUE_ADDED` if the label was added, `VALUE_DELETED` if removed. |

For example, a workflow can use `Source.case.id` in a Work Management action to update the work item, and read `Source.github.label_name` or `Source.github.pr_url` in later steps.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/work/settings
[2]: /actions/workflows/
[3]: /incident_response/work_management/ai/custom_agents/
[4]: /bits_ai/bits_code/
[5]: /incident_response/work_management/notifications_integrations/#third-party-tickets
[6]: /integrations/github/
[7]: /incident_response/work_management/notifications_integrations/#link-pull-requests-to-work-items
[8]: /incident_response/work_management/notifications_integrations/#how-status-sync-works
---
title: Usability Issue Detection
description: Detect friction in real user sessions and get a ranked list of usability issues, each backed by the session replays that show it.
aliases:
- /product_analytics/usability/
disable_toc: false
further_reading:
- link: "/session_replay/"
  tag: "Documentation"
  text: "Session Replay"
- link: "/product_analytics/charts/funnel_analysis/"
  tag: "Documentation"
  text: "Funnel Analysis"
- link: "/account_management/rbac/permissions/"
  tag: "Documentation"
  text: "Role-based access control permissions"
algolia:
  tags: ['usability', 'usability issue detection', 'ux friction', 'detect issues']
---

{{< callout url="https://www.datadoghq.com/product-preview/usability-issue-detection/" header="Join the Preview!">}}
Usability Issue Detection is in Preview. Complete the form to request access.
{{< /callout >}}

## Overview

Usability Issue Detection reviews the session replays you choose and finds where users run into friction. It groups the results into a ranked list of issues. Each issue includes a severity, a category, example session replays that show the problem, and a step-by-step breakdown of what the user did. An issue reflects friction the user experienced, such as repeated attempts, getting stuck, waiting, or leaving a task unfinished.

Usability Issue Detection is available to Session Replay customers who use either Real User Monitoring (RUM) or Product Analytics. It works with both browser and mobile session replays.

Each detected issue falls into one of the following categories:

Category | What it means | Example
---|---|---
Broken action | Something the user did had no effect, failed, or produced the wrong result. | A user clicks **Add to cart**, but the cart count does not change and no error appears.
Blocked and disabled states | A control the user needed was unavailable, with no way to tell what would enable it. | The **Continue** button on a signup form stays disabled, and nothing on the page says which field is missing.
Missing feedback | The user could not tell what had happened, why, or what to do next. | A user saves their profile, sees no confirmation, and clicks **Save** three more times.
Waiting and responsiveness | A delay or lag in the interface disrupted the user. | Search results take several seconds to appear with no loading indicator, so the user submits the search again.
Discoverability and affordance | The user could not find a control, or tell what was clickable. | A user repeatedly clicks a product image expecting a larger view, but the image is not interactive.
Workflow inefficiency | Finishing one task took avoidable steps, or made the user redo completed work. | Going back to change the shipping address clears the payment details the user already entered.
Navigation | The user landed somewhere they did not intend, or had to detour to get back on task. | A **Back** link on a product page returns the user to the home page instead of their search results.

Each issue also has a severity:

- **Blocking**: The user could not complete their task.
- **Disruptive**: The user completed their task, but with significant effort or delay.
- **Minor**: The user noticed the friction, but it had little effect on their task.

## Prerequisites

- **Session Replay**: Enable [Session Replay][1] for your application. Datadog analyzes session replays to find friction.
- **RUM or Product Analytics**: Enable either [Real User Monitoring][2] or [Product Analytics][3] for the same application.
- **Permission**: To start an analysis or triage issues, users need the `session_replay_analysis_write` permission. This permission is included in the Datadog Standard and Admin roles. Custom roles do not include it by default. Administrators can grant it to custom roles through [Role-based access control][4].

## Start an analysis

You can start an analysis from four places. Each one opens the {{< ui >}}Detect Usability Issues{{< /ui >}} dialog. If you start from search filters, a replay, or a funnel, the dialog preselects the matching sessions. You can then confirm the scope and start the analysis.

### From Session Replay search

1. Go to [{{< ui >}}Session Replay{{< /ui >}} > {{< ui >}}Search Recordings{{< /ui >}}][5].
1. Filter the replay list to the sessions you want to analyze. You can filter by session attributes, such as country or device, and by what users did, such as visiting a view and then clicking a button.
1. Select {{< ui >}}Detect issues{{< /ui >}}.

{{< img src="session_replay/usability/search-entry-point.png" alt="The Session Replay search page with the Detect issues button highlighted below the session filters." style="width:100%;" >}}

### From the Usability page

1. Go to [{{< ui >}}Session Replay{{< /ui >}} > {{< ui >}}Usability{{< /ui >}}][6].
1. Select {{< ui >}}Detect Issues{{< /ui >}}.
1. In the dialog, use {{< ui >}}Start from{{< /ui >}} to choose which sessions to analyze. You can start from the filters applied on the Search Recordings page, or from the sessions in a saved Product Analytics funnel or launch.
1. Optionally, edit the filters to narrow down the sessions further.

{{< img src="session_replay/usability/usability-entry-point.png" alt="The Usability page with the Detect Issues button highlighted." style="width:100%;" >}}

### From a replay

1. Open a session replay.
1. Pause the replay on the view you want to analyze.
1. Select {{< ui >}}Detect issues for this view{{< /ui >}}.

{{< img src="session_replay/usability/replay-entry-point.png" alt="A paused session replay with the Detect issues for this view button highlighted on the player." style="width:100%;" >}}

### From a Product Analytics funnel

1. Build a [funnel chart][7].
1. Select a step in the funnel chart to open the conversion analysis panel.
1. Under {{< ui >}}Usability issues{{< /ui >}}, select {{< ui >}}Usability Analysis{{< /ui >}}.

The dialog opens with the funnel's steps set as the session filters.

{{< img src="session_replay/usability/funnel-entry-point.png" alt="A funnel chart with the conversion analysis panel open and the Usability Analysis button highlighted under Usability issues." style="width:100%;" >}}

## Choose what to analyze

The {{< ui >}}Detect Usability Issues{{< /ui >}} dialog asks two things: which sessions to analyze, and which part of each session to scan.

### Sessions

The dialog shows the time range and how many sessions match. If the dialog opens on the analysis scope step, select {{< ui >}}Edit filters{{< /ui >}} to change the sessions. Filter changes apply to this analysis only and do not change the page you started from.

- **Filter for sessions with attributes**: Narrow the sessions by user, environment, time spent, action count, or any other session attribute.
- **Where users did**: Pick the views and actions users went through, in order. For example, users who viewed `/cart`, then clicked **Checkout**.
- **Also analyze dropped-off sessions**: Includes sessions that started the first step but did not finish the last one. This option applies when you pick more than one step. Users who experience friction often leave partway through, so many issues show up in these sessions.

For the best results, aim for more than 100 matching sessions. If too few sessions match, the dialog shows {{< ui >}}Too few to analyze{{< /ui >}}. Widen the time range or remove filters to include more sessions.

After you set the sessions, select {{< ui >}}Next{{< /ui >}}.

{{< img src="session_replay/usability/edit-filters.png" alt="The Detect Usability Issues dialog with session filters, two steps, and the option to include dropped-off sessions selected." style="width:100%;" >}}

### Analysis scope

Choose how much of each session to scan. A narrower scope looks more closely at the part of the journey you care about and finds fewer unrelated issues.

- **Find issues anywhere in the session**: Scans every view in each session. Use this to catch the widest range of issues. This is the default when you have not picked steps.
- **Find issues after user visited** `<FIRST_STEP>`: Scans the views users most commonly pass through between your first and last step. For sessions that dropped off, it scans from the first step until the user leaves those views. This option appears when you pick more than one step, and is the default in that case.
- **Find issues on specific views**: Scans only the views you select, such as the checkout page.

{{< img src="session_replay/usability/analysis-scope.png" alt="The Analysis scope step of the Detect Usability Issues dialog, with three scope options and the Analyze sessions button." style="width:100%;" >}}

### Run the analysis

**Note**: Usability Issue Detection is free during Preview. Billing starts after Preview ends.

Select {{< ui >}}Analyze sessions{{< /ui >}} to start.

An analysis runs in the background and takes a few minutes. After you start it, the Usability page opens, filtered to your analysis, with a progress bar. Issues appear as the analysis confirms them, and you can leave the page while it runs.

## View issues

The {{< ui >}}Issues Found{{< /ui >}} tab on the Usability page lists detected issues. Each card shows the issue's title, view, severity, and category. It also shows how many replays contain the issue and how many have expired. Hover over a category to see its definition.

Issues are split into two lists:

- **Needs triage**: Issues no one on your team has reviewed.
- **Triaged**: Issues your team has marked, and issues whose replays have all expired. Use the {{< ui >}}Status{{< /ui >}} filter to show only one triage status.

Use the filters to narrow the list by severity, view name, issue category, or analysis. The {{< ui >}}Analysis{{< /ui >}} filter shows only the issues from one run. Sort by {{< ui >}}Most severe{{< /ui >}} to see the highest-impact issues first.

{{< img src="session_replay/usability/issues-list.png" alt="The Issues Found tab with the Needs triage and Triaged lists and the triage buttons on an issue card highlighted." style="width:100%;" >}}

### Issue details

Select an issue to open its details, which include:

- **Issue identification**
  - **Title and description**: A summary of the friction and its effect on the user.
  - **Category**: One of the categories listed in the [Overview](#overview) section.
  - **View name**: The page or view where the issue occurs.
- **Impact and priority**
  - **Severity**: Blocking, Disruptive, or Minor.
  - **Reach**: The number of affected users in the last 30 days. Datadog hides this field when it cannot calculate reach for an issue.
- **Investigation**
  - **Example session**: A session replay that shows the issue, with the player set to the moment it happens.
  - **Session list and steps breakdown**: Sessions with the same issue, and a timestamped breakdown of what the user did. Select a step to jump to that moment in the replay.
  - **Related errors**: A linked error, when one is associated with the issue.

{{< img src="session_replay/usability/issue-details.png" alt="An issue's details panel showing the description, an example session replay, the session list, and the steps breakdown." style="width:100%;" >}}

## Triage issues

Triage each issue so your team can separate new friction from issues already handled. On an issue card or in the issue details, select one of the following:

- **Real issue**: The issue is real and worth fixing.
- **Won't fix**: The issue is real, but your team does not plan to fix it.
- **Not real**: The issue is not real or not actionable. Datadog uses this feedback to improve future detection.

A triaged issue moves from {{< ui >}}Needs triage{{< /ui >}} to {{< ui >}}Triaged{{< /ui >}}. To reverse a decision, select {{< ui >}}Undo{{< /ui >}} on the issue in the {{< ui >}}Triaged{{< /ui >}} list.

If a later analysis finds an issue again, Datadog adds the new sessions to the existing issue instead of creating a duplicate.

## Analysis history

The {{< ui >}}History{{< /ui >}} tab lists previous analysis runs from every entry point. For each run, it shows the scope the analysis used, the number of issues found, the status, who started it, and when it ran. Use the {{< ui >}}Status{{< /ui >}} filter to narrow the list.

From a run, you can:

- Select {{< ui >}}View Issues{{< /ui >}} to open the {{< ui >}}Issues Found{{< /ui >}} tab filtered to that analysis.
- Open the run's menu and select {{< ui >}}Rerun Usability Analysis{{< /ui >}} to run it again with the same scope.
- For a run started from a funnel, open the run's menu and select {{< ui >}}View funnel{{< /ui >}}.

{{< img src="session_replay/usability/history.png" alt="The History tab listing analysis runs, with the View Issues button and a run's open menu highlighted." style="width:100%;" >}}

## Data retention

Datadog retains detected issues for 15 months.

Each issue is tied to the session replays that show it. Session replays have a [default retention period of 30 days][8]. After a replay expires, it no longer appears in the issue's session list. When every replay on an issue has expired, Datadog removes the issue from {{< ui >}}Needs triage{{< /ui >}} and shows it in {{< ui >}}Triaged{{< /ui >}} with an {{< ui >}}Expired{{< /ui >}} label. If a later analysis finds the issue again, it returns to {{< ui >}}Needs triage{{< /ui >}} with the new replays.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /session_replay/
[2]: /real_user_monitoring/
[3]: /product_analytics/
[4]: /account_management/rbac/permissions/
[5]: https://app.datadoghq.com/rum/replay/sessions/
[6]: https://app.datadoghq.com/rum/replay/usability
[7]: /product_analytics/charts/funnel_analysis/
[8]: /data_security/data_retention_periods/

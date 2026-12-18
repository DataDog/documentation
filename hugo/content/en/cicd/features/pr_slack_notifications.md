---
title: PR Slack Notifications
description: "Get a Slack message with the cause of the failure and the relevant error whenever CI fails on your pull request."
further_reading:
  - link: "/source_code/pr-comments/#pr-comments-for-ci-visibility"
    tag: "Documentation"
    text: "Learn about PR comments for CI Visibility"
  - link: "/integrations/slack/"
    tag: "Documentation"
    text: "Set up the Datadog Slack integration"
  - link: "/continuous_integration/pipelines/github/"
    tag: "Documentation"
    text: "Set up CI Visibility for GitHub Actions"
---

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">PR Slack Notifications are not available in the selected site ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Overview

PR Slack Notifications send the author of a pull request a Slack message every time a CI run fails on that pull request. The message includes:

- The cause of the failure
- The relevant error message
- A link to the pull request page in Datadog, which has the full failure details

The message carries the same failure analysis as the CI Visibility [PR comment][1], delivered to the developer in Slack so they don't have to open the pull request to find out that CI failed.

{{< img src="continuous_integration/pr_slack_notifications.mp4" alt="A PR Slack Notification arriving in Slack, showing the cause of a failed CI run and the relevant error message" video=true >}}

<div class="alert alert-info">PR Slack Notifications are available for pull requests on <a href="/continuous_integration/pipelines/github/">GitHub</a>.</div>

## Why use PR Slack Notifications

A failed CI run on a pull request often goes unnoticed. The developer has moved on to other work and finds out about the failure when they come back to merge. Then they still have to search through logs to work out what broke.

With PR Slack Notifications:

- **Developers hear about failures right away.** The PR author gets a Slack message as soon as the CI run fails, instead of at merge time.
- **The cause comes first.** The message includes the cause of the failure and the error that matters, so the developer can fix it, or hand it to their coding agent, without opening CI logs first.
- **Pull requests keep moving.** When teams use coding agents, more pull requests get opened and more CI runs happen. Notifications keep failures from piling up faster than developers can check on them.

## How PR Slack Notifications work

When a CI run fails on a pull request:

1. Datadog analyzes the failure to identify its cause and the relevant error message. This is the same analysis used in the CI Visibility [PR comment][1].
1. Datadog sends a Slack direct message to the pull request author, if they have turned on PR Slack Notifications.
1. The message links to the pull request page in Datadog, where the developer can see the full failure details.

A notification is sent for every failed CI run on the pull request.

## Prerequisites

To use PR Slack Notifications:

- [CI Visibility][2] must be set up for your GitHub repositories, with the [GitHub integration][3] installed.
- The [Datadog Slack integration][4] must be installed.
- [PR comments for CI Visibility][1] must be enabled for the repository. PR comments are enabled by default. To check, open [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][5] and make sure {{< ui >}}PR Comments{{< /ui >}} is toggled on under {{< ui >}}General{{< /ui >}}.

## Enable PR Slack Notifications

PR Slack Notifications are turned on by each developer for themselves. After the prerequisites are met:

1. Open [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Notifications{{< /ui >}} > {{< ui >}}PR Signals{{< /ui >}}][6].
1. Turn on Slack notifications.

From then on, you get a Slack message every time CI fails on a pull request you authored.

**Note**: If PR comments are turned off for a repository, PR Slack Notifications are not sent for pull requests in that repository.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /source_code/pr-comments/#pr-comments-for-ci-visibility
[2]: /continuous_integration/pipelines/github/
[3]: /integrations/github/
[4]: /integrations/slack/
[5]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[6]: https://app.datadoghq.com/ci/settings/ci-cd/notifications?notification_type=pr-signals

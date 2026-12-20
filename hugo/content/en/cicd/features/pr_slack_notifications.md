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

<div class="alert alert-info">PR Slack Notifications are available for pull requests on <a href="/continuous_integration/pipelines/github/">GitHub</a> repositories that use CI Visibility. They are not available if you use only Test Optimization.</div>

## How PR Slack Notifications work

When a CI run fails on a pull request:

1. Datadog analyzes the failure to identify its cause and the relevant error message. This is the same analysis used in the CI Visibility [PR comment][1].
1. If PR Slack Notifications are enabled for the repository, Datadog sends a Slack direct message to the pull request author.
1. The message links to the pull request page in Datadog, where the developer can see the full failure details.

Datadog sends a notification for every failed CI run on the pull request. When a later commit fixes the failure, Datadog sends a follow-up message that names the commit with the fix.

## Prerequisites

To use PR Slack Notifications:

- [CI Visibility][2] must be set up for your GitHub repositories, with the [GitHub integration][3] installed. Test Optimization alone is not enough.
- The [Datadog Slack integration][4] must be installed.
- [PR comments for CI Visibility][1] must be enabled for the repository. PR comments are enabled by default. To check, open [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][5] and make sure {{< ui >}}PR Comments{{< /ui >}} is toggled on under {{< ui >}}General{{< /ui >}}.
- [Logs Analysis][7] must be enabled for the repository. Logs Analysis is enabled by default, and you can manage it in the same [repository settings][5].

## Enable PR Slack Notifications

After the prerequisites are met:

1. Open [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Notifications{{< /ui >}} > {{< ui >}}PR Signals{{< /ui >}}][6].
1. Turn on PR Slack Notifications for the organization, or for specific repositories.

After that, pull request authors in those repositories get a Slack message every time CI fails on their pull request. Developers don't need to set anything up.

**Note**: If PR comments or Logs Analysis are turned off for a repository, Datadog doesn't send PR Slack Notifications for pull requests in that repository.

## Turn off PR Slack Notifications for yourself

To stop receiving PR Slack Notifications, open [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Notifications{{< /ui >}} > {{< ui >}}PR Signals{{< /ui >}}][6] and turn them off.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /source_code/pr-comments/#pr-comments-for-ci-visibility
[2]: /continuous_integration/pipelines/github/
[3]: /integrations/github/
[4]: /integrations/slack/
[5]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[6]: https://app.datadoghq.com/ci/settings/ci-cd/notifications?notification_type=pr-signals
[7]: /continuous_integration/pipelines/github/#logs-analysis

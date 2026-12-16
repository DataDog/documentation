---
title: Health Overview
description: Track the reliability of your teams, services, and environments over time with Test Suite SLOs.
further_reading:
- link: "/synthetics/test_suites/"
  tag: "Documentation"
  text: "Test Suites"
- link: "/service_level_objectives/"
  tag: "Documentation"
  text: "Service Level Objectives"
- link: "/journey_monitoring/"
  tag: "Documentation"
  text: "Journey Monitoring"
---

## Overview

Use the Health Overview to see how reliable your test suites have been over time, grouped by team, service, or environment. It shows which groups breach their [service level objectives (SLOs)][1] most often, how that changes week by week, and which tests caused the breaches.

Key features include:

- **Rankings**: See which test suites, teams, services, or environments stand out for reliability and traffic.
- **Breakdown over time**: Compare the number of breached test suites week by week.
- **SLO status by test suite**: Compare the test suites in one team, service, or environment over time.
- **SLO details**: View the target, remaining error budget, uptime, and the tests that contributed most to downtime.

{{< img src="synthetics/test_suites/test_suites_health_overview.png" alt="The Health Overview page, with a banner showing the share of tests in test suites, View by options and a time range selector, and rankings of test suites by traffic and remaining error budget." style="width:100%;" >}}

## Requirements

- The Health Overview includes only tests that belong to a [test suite][2].
- Reliability data comes from the SLO that Datadog creates automatically for each test suite. The default SLO target is 99.9%. Custom SLOs are not included.
- The history for a test suite starts when the test suite is created. Data from before that date is not available.
- The real-user traffic ranking in the {{< ui >}}Test Suites{{< /ui >}} view requires [Journey Monitoring][3].

<!-- TODO: Add site availability and required permissions after confirming with the PM. -->

## Open the Health Overview

1. Navigate to [{{< ui >}}Synthetic Monitoring & Testing{{< /ui >}} > {{< ui >}}Test Suites{{< /ui >}} > {{< ui >}}Health Overview{{< /ui >}}][4].
1. Next to {{< ui >}}View by{{< /ui >}}, choose how to group your test suites:
   - {{< ui >}}Test Suites{{< /ui >}}: All test suites, for an overall view.
   - {{< ui >}}Services{{< /ui >}}: Test suites grouped by service.
   - {{< ui >}}Teams{{< /ui >}}: Test suites grouped by team.
   - {{< ui >}}Environments{{< /ui >}}: Test suites grouped by environment.
1. Select a time range: {{< ui >}}4 Weeks{{< /ui >}}, {{< ui >}}12 Weeks{{< /ui >}}, or {{< ui >}}24 Weeks{{< /ui >}}. Time ranges use full weeks that start on Monday. For example, {{< ui >}}4 Weeks{{< /ui >}} covers the last four full weeks, not the last 28 days.

<!-- TODO: Confirm which tags drive each grouping. Add a screenshot. -->

## Rankings

The rankings show what stands out for the selected {{< ui >}}View by{{< /ui >}} option. Each ranking lists the top three.

When you view by {{< ui >}}Services{{< /ui >}}, {{< ui >}}Teams{{< /ui >}}, or {{< ui >}}Environments{{< /ui >}}:

| Ranking | Description |
|---|---|
| {{< ui >}}Highest traffic{{< /ui >}} | The groups whose breached test suites got the most APM hits in the selected time range. |
| {{< ui >}}Highest number of breached suites{{< /ui >}} | The groups with the most breached test suites in the selected time range. |
| {{< ui >}}Lowest number of breached suites{{< /ui >}} | The groups with the fewest breached test suites in the selected time range. |

To rank individual test suites within the selected grouping instead, select {{< ui >}}Top Suites{{< /ui >}}.

{{< img src="synthetics/test_suites/test_suites_health_overview_rankings.png" alt="The Health Overview rankings when viewing by Services, with cards for Highest traffic, Highest number of breached suites, and Lowest number of breached suites." style="width:100%;" >}}

When you view by {{< ui >}}Test Suites{{< /ui >}}:

| Ranking | Description |
|---|---|
| {{< ui >}}Highest traffic{{< /ui >}} | The breached test suites with the most real-user traffic, with their median remaining error budget. |
| {{< ui >}}Lowest remaining error budget{{< /ui >}} | The test suites with the lowest median remaining error budget, where reliability is furthest from the SLO target. |
| {{< ui >}}Highest remaining error budget{{< /ui >}} | The test suites with the highest median remaining error budget, where reliability has most consistently exceeded the SLO target. |

In the {{< ui >}}Test Suites{{< /ui >}} view, {{< ui >}}Highest traffic{{< /ui >}} uses up to 30 days of real-user traffic data. It requires [Journey Monitoring][3].

<!-- TODO: Confirm how a breach is counted. Confirm the traffic source for each view: the grouped views say "APM hits," while the Test Suites view says real-user traffic (Journey Monitoring). Confirm whether the Top Suites toggle is still available. -->

## Breakdown over time

The breakdown over time shows how many test suites breached in each team, service, or environment, week by week. Use the {{< ui >}}Number of breached test suites{{< /ui >}} chart to compare groups with each other and to see whether reliability is improving. Use {{< ui >}}Show top{{< /ui >}} to change how many groups the chart shows.

## SLO status by test suite

Select a team, service, or environment in the breakdown to compare its test suites over time. Toggle between {{< ui >}}SLO Status{{< /ui >}} and {{< ui >}}Error Budget{{< /ui >}} to change the metric.

<!-- TODO: Add a screenshot of the breakdown and SLO status charts. -->

## SLO details

Select a test suite to open its SLO details in a side panel. The panel shows:

- The SLO target
- The remaining error budget
- Uptime
- The tests that contributed most to downtime

To change the SLO target or time window, see the [Edit the service level objective][5] section of the Test Suites page.

<!-- TODO: Confirm whether the Health Overview uses edited SLO targets and time windows. Add a screenshot. -->

## Add tests to test suites

A banner at the top of the page shows the share of your tests that aren't in a test suite. The Health Overview doesn't include those tests. To review recommended test suites and create them, click {{< ui >}}Review Test Suites{{< /ui >}}. For more information, see the [Create test suites from recommendations][6] section of the Test Suites page.

## Best practices

- Organize test suites around user journeys, for example one test suite for each user journey within a team. [Test suite recommendations][6] can help you group existing tests.
- Tag your tests by team, service, and environment so that each {{< ui >}}View by{{< /ui >}} option groups them correctly and the Health Overview shows how each journey performs.
- Tag your tests by team, service, and environment so that each {{< ui >}}View by{{< /ui >}} option groups them correctly.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /service_level_objectives/
[2]: /synthetics/test_suites/
[3]: /journey_monitoring/
[4]: https://app.datadoghq.com/synthetics/suites/slo-report
[5]: /synthetics/test_suites/#edit-the-service-level-objective
[6]: /synthetics/test_suites/#create-test-suites-from-recommendations

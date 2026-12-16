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

<!--
  DRAFT for DOCS-16457. Open questions for the PM before publishing:
  - Regions: which Datadog sites support the Health Overview? (The feature announcement says all sites, to confirm.)
  - Permissions: which permissions are required to view the page?
  - Breach definition: when does a test suite count as breached, and is it counted once per week or once per breach?
  - Edited SLOs: if a user changes the SLO target or time window, does the Health Overview use the edited values?
  - Filters: confirm what the Service, Teams, and Env filters do alongside View by.
  - Screenshots for each section (the feature announcement screenshots are from staging and include employee names).
-->

## Overview

The Health Overview shows how reliable your teams, services, and environments have been over time. It's based on the [service level objectives (SLOs)][1] that Datadog creates for each test suite. Use it to spot reliability trends, compare parts of your organization, and decide where to invest.

The page goes from a high-level view to the details:

- **Rankings** show which test suites, teams, services, or environments stand out for reliability and real-user traffic.
- **Breakdown over time** compares the number of breached test suites week by week.
- **SLO status by test suite** compares the test suites in one team, service, or environment over time.
- **SLO details** show the target, remaining error budget, uptime, and the tests that contributed most to downtime.

<!-- TODO: Add an overview screenshot of the Health Overview page. -->

## Requirements

- The Health Overview includes only tests that belong to a [test suite][2].
- Reliability data comes from the SLO that Datadog creates automatically for each test suite. The default SLO target is 99.9%. Custom SLOs are not included.
- The history for a test suite starts when the test suite is created. Data from before that date is not available.
- The real-user traffic ranking requires [Journey Monitoring][3].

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
| {{< ui >}}Highest number of breached suites{{< /ui >}} | The groups with the most breached test suites in the selected time range. |
| {{< ui >}}Lowest number of breached suites{{< /ui >}} | The groups with the fewest breached test suites in the selected time range. |
| {{< ui >}}Highest traffic{{< /ui >}} | The groups with the most real-user traffic across their breached test suites. |

To rank individual test suites within the selected grouping instead, select {{< ui >}}Top Suites{{< /ui >}}.

When you view by {{< ui >}}Test Suites{{< /ui >}}:

| Ranking | Description |
|---|---|
| {{< ui >}}Lowest remaining error budget{{< /ui >}} | The test suites whose reliability is furthest from their SLO target. |
| {{< ui >}}Highest remaining error budget{{< /ui >}} | The test suites whose reliability has most consistently exceeded their SLO target. |
| {{< ui >}}Highest traffic{{< /ui >}} | The breached test suites with the most real-user traffic. |

The {{< ui >}}Highest traffic{{< /ui >}} ranking uses up to 30 days of traffic data and requires [Journey Monitoring][3].

<!-- TODO: Confirm how a breach is counted. Add a screenshot. -->

## Breakdown over time

The breakdown over time shows how many test suites breached in each team, service, or environment, week by week. Use the {{< ui >}}Number of breached test suites{{< /ui >}} chart to compare groups with each other and to see whether reliability is improving. Use {{< ui >}}Show top{{< /ui >}} to change how many groups the chart shows.

## SLO status by test suite

Select a team, service, or environment in the breakdown to compare its test suites over time, for example one test suite for each user journey. Toggle between {{< ui >}}SLO Status{{< /ui >}} and {{< ui >}}Error Budget{{< /ui >}} to change the metric.

<!-- TODO: Add a screenshot of the breakdown and SLO status charts. -->

## SLO details

Select a test suite to open its SLO details in a side panel. The panel shows:

- The SLO target
- The remaining error budget
- Uptime
- The tests that contributed most to downtime

To change the SLO target or time window, see [Edit the service level objective][5].

<!-- TODO: Confirm whether the Health Overview uses edited SLO targets and time windows. Add a screenshot. -->

## Add tests to test suites

A banner at the top of the page shows the share of your tests that aren't in a test suite. The Health Overview doesn't include those tests. To review recommended test suites and create them, click {{< ui >}}Review Test Suites{{< /ui >}}. For more information, see [Create test suites from recommendations][6].

## Best practices

- Organize test suites around user journeys, for example one test suite for each user journey within a team. Tag them by team, service, and environment, so the Health Overview shows how each journey performs. [Test suite recommendations][6] can help you group existing tests.
- Tag your tests by team, service, and environment so that each {{< ui >}}View by{{< /ui >}} option groups them correctly.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /service_level_objectives/
[2]: /synthetics/test_suites/
[3]: /journey_monitoring/
[4]: https://app.datadoghq.com/synthetics/suites/slo-report
[5]: /synthetics/test_suites/#edit-the-service-level-objective
[6]: /synthetics/test_suites/#create-test-suites-from-recommendations

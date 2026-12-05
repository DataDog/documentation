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
  - Regions: which Datadog sites support the Health Overview?
  - Availability: GA or Preview at launch? Feature flag?
  - Permissions: which permissions are required to view the page?
  - View by: do the groupings use the test suite's tags or its tests' tags?
  - Breach definition: when does a test suite count as breached, and is it counted once per week or once per breach?
  - Edited SLOs: if a user changes the SLO target or time window, does the Health Overview use the edited values?
  - Time range: which options are available? (Weeks start on Monday.)
  - Real-user traffic: how does the ~30-day RUM retention affect the traffic ranking on longer time ranges?
  - Exact UI labels for View by options, rankings, and widgets.
  - Screenshots for each section.
-->

## Overview

The Health Overview shows how reliable your teams, services, and environments have been over time. It's based on the [service level objectives (SLOs)][1] that Datadog creates for each test suite. Use it to spot reliability trends, compare parts of your organization, and decide where to invest.

The page goes from a high-level view to the details:

- **Rankings** show which teams, services, or environments breach the most and the least, and which have the most real-user traffic.
- **Breakdown over time** compares the number of breached test suites week by week.
- **Breach history** shows which test suites breached, how often, and for how long.
- **SLO details** show the target, remaining error budget, uptime, and the tests that contributed most to downtime.

<!-- TODO: Add an overview screenshot of the Health Overview page. -->

## Requirements

- The Health Overview includes only tests that belong to a [test suite][2]. Test suites without tests are not shown.
- Reliability data comes from the SLO that Datadog creates automatically for each test suite. Custom SLOs are not included.
- The history for a test suite starts when the test suite is created. Data from before that date is not available.
- The real-user traffic ranking requires [Journey Monitoring][3].

<!-- TODO: Add site availability, Preview/GA status, and required permissions after confirming with the PM. -->

## Open the Health Overview

1. Navigate to [**Synthetic Monitoring & Testing > Test Suites**][4] and select **Health Overview**.
1. Under **View by**, choose how to group your test suites:
   - **All**: All test suites, for an overall view.
   - **Team**: Test suites grouped by team.
   - **Services**: Test suites grouped by service.
   - **Environments**: Test suites grouped by environment.
1. Select a time range. Time ranges use full weeks that start on Monday. For example, **4 weeks** covers the last four full weeks, not the last 28 days.

<!-- TODO: Confirm the exact View by labels, which tags drive each grouping, and the available time range options. Add a screenshot. -->

## Rankings

The rankings show which groups stand out for the selected View by option. For example, when you view by team:

| Ranking | Description |
|---|---|
| **Highest number of breaching suites** | The three teams whose test suites breached most often. |
| **Lowest number of breaching suites** | The three teams whose test suites breached least often. |
| **Highest traffic** | The three teams with the most real-user traffic, and how often their test suites breached. Requires [Journey Monitoring][3]. |

Select a group in a ranking to open its breach history.

<!-- TODO: Confirm how a breach is counted. Add a screenshot. -->

## Breakdown over time

The breakdown over time shows the number of breached test suites for each team, service, or environment, week by week. Use it to compare groups with each other and to see whether reliability is improving.

<!-- TODO: Add a screenshot. -->

## Breach history

Select a team, service, or environment to view the SLO status or error budget of each of its test suites over time. Use this view to compare the test suites in that group, for example one test suite for each user journey.

The breach history shows which test suites breached, how often, and for how long, and when each last breached, on a day-by-day timeline.

<!-- TODO: Add a screenshot. -->

## SLO details

Select a test suite to open its SLO details in a side panel. The panel shows:

- The SLO target
- The remaining error budget
- Uptime
- The tests that contributed most to downtime

To change the SLO target or time window, see [Edit the service level objective][5].

<!-- TODO: Confirm whether the Health Overview uses edited SLO targets and time windows. Add a screenshot. -->

## Add tests to test suites

If some of your tests are not in a test suite, a banner shows the share of tests that the Health Overview doesn't include. Click **Review Test Suites** in the banner to review recommended test suites and create them.

<!-- TODO: Link to the Test Suite recommendations documentation (DOCS-16577) when it's published. -->

## Best practices

- Organize test suites around user journeys, for example one test suite for each user journey within a team. The breach history then shows how each journey performs.
- Tag test suites and tests by team, service, and environment so that each View by option groups them correctly.

<!-- TODO: Confirm whether View by uses test suite tags, test tags, or both, and update the second bullet. -->

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /service_level_objectives/
[2]: /synthetics/test_suites/
[3]: /journey_monitoring/
[4]: https://app.datadoghq.com/synthetics/suites
[5]: /synthetics/test_suites/#edit-the-service-level-objective

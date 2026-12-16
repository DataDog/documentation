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

{{% site-region region="gov,gov2" %}}
<div class="alert alert-warning">The Health Overview is not supported for this <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{% /site-region %}}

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
- The {{< ui >}}Highest traffic{{< /ui >}} ranking requires [APM][7] when you view by {{< ui >}}Services{{< /ui >}}, and [Journey Monitoring][3] for all other views.

### Permissions

To view the Health Overview, you need the Synthetics Read (`synthetics_read`) [permission][8].

The rankings and charts include every test suite in your organization. Test suite details follow the access levels described in [Restrict access][10]:

- A test suite you can't view appears with only its name and error budget. Selecting it opens a side panel that says you don't have access.
- To view a test suite's SLO details in the side panel, you also need [SLO read access][9].
- To run a test suite from the side panel with {{< ui >}}Run Suite Now{{< /ui >}}, you need Runner access on the suite and the `synthetics_write` permission.

## Open the Health Overview

1. Navigate to [{{< ui >}}Synthetic Monitoring & Testing{{< /ui >}} > {{< ui >}}Test Suites{{< /ui >}} > {{< ui >}}Health Overview{{< /ui >}}][4].
1. Next to {{< ui >}}View by{{< /ui >}}, choose how to group your test suites:
   - {{< ui >}}Test Suites{{< /ui >}}: All test suites, for an overall view.
   - {{< ui >}}Services{{< /ui >}}: Test suites grouped by service.
   - {{< ui >}}Teams{{< /ui >}}: Test suites grouped by team.
   - {{< ui >}}Environments{{< /ui >}}: Test suites grouped by environment.
1. Select a time range: {{< ui >}}4 Weeks{{< /ui >}}, {{< ui >}}12 Weeks{{< /ui >}}, or {{< ui >}}24 Weeks{{< /ui >}}. Each range starts on the Monday of the earliest week and runs through today, so it includes the current, partial week. The {{< ui >}}12 Weeks{{< /ui >}} and {{< ui >}}24 Weeks{{< /ui >}} options become available after Datadog collects that much history.

### How test suites are grouped

- **Teams** and **Environments** use the `team` and `env` tags on the test suite. Tags on the suite's tests are not used.
- **Services** combines the `service` tags on the test suite, the `service` tags on its tests, and the services seen in APM traces from its test runs.

A test suite with more than one value, such as two teams, counts once in each group.

## Rankings

The rankings show what stands out for the selected {{< ui >}}View by{{< /ui >}} option. Each ranking lists the top three.

Every day, Datadog checks each test suite's SLO over the previous full day (UTC). If the SLO is below its target for that day, the day counts as breached. A test suite counts as breached for a week (Monday to Sunday, UTC) if it has at least one breached day that week.

When you view by {{< ui >}}Services{{< /ui >}}, {{< ui >}}Teams{{< /ui >}}, or {{< ui >}}Environments{{< /ui >}}:

| Ranking | Description |
|---|---|
| {{< ui >}}Highest traffic{{< /ui >}} | The groups whose breached test suites got the most traffic in the selected time range. Traffic is APM hits when you view by {{< ui >}}Services{{< /ui >}}, and real-user traffic for {{< ui >}}Teams{{< /ui >}} and {{< ui >}}Environments{{< /ui >}}. |
| {{< ui >}}Highest number of breached suites{{< /ui >}} | The groups with the most breached test suites in the selected time range. |
| {{< ui >}}Lowest number of breached suites{{< /ui >}} | The groups with the fewest breached test suites in the selected time range. |

{{< img src="synthetics/test_suites/test_suites_health_overview_rankings.png" alt="The Health Overview rankings when viewing by Services, with cards for Highest traffic, Highest number of breached suites, and Lowest number of breached suites." style="width:100%;" >}}

When you view by {{< ui >}}Test Suites{{< /ui >}}:

| Ranking | Description |
|---|---|
| {{< ui >}}Highest traffic{{< /ui >}} | The breached test suites with the most real-user traffic, with their median remaining error budget. |
| {{< ui >}}Lowest remaining error budget{{< /ui >}} | The test suites with the lowest median remaining error budget, where reliability is furthest from the SLO target. |
| {{< ui >}}Highest remaining error budget{{< /ui >}} | The test suites with the highest median remaining error budget, where reliability has most consistently exceeded the SLO target. |

Real-user traffic covers up to the last 31 days. If APM or Journey Monitoring isn't set up for the selected view, the {{< ui >}}Highest traffic{{< /ui >}} ranking shows a setup card instead.

## Breakdown over time

The breakdown over time shows how many test suites breached in each team, service, or environment, week by week. It appears when you view by {{< ui >}}Services{{< /ui >}}, {{< ui >}}Teams{{< /ui >}}, or {{< ui >}}Environments{{< /ui >}}. Use the {{< ui >}}Number of breached test suites{{< /ui >}} chart to compare groups with each other and to see whether reliability is improving. By default, the chart highlights the group with the most breaches. To change how many groups the chart shows, use the {{< ui >}}Show top{{< /ui >}} dropdown in the upper right of the chart.

## SLO status by test suite

The {{< ui >}}SLO status by test suite{{< /ui >}} chart compares the test suites in the selected group over time. To compare a different group, select it in the {{< ui >}}Number of breached test suites{{< /ui >}} chart.

- To change the metric, toggle between {{< ui >}}SLO Status{{< /ui >}} and {{< ui >}}Error Budget{{< /ui >}}.
- To change how many test suites the chart shows, use the {{< ui >}}Show top{{< /ui >}} dropdown in the upper right of the chart.

{{< img src="synthetics/test_suites/test_suites_health_overview_breakdown.png" alt="The Services breakdown over time, with the Number of breached test suites chart highlighting the service with the most breaches, and the SLO status by test suite chart showing that service's test suites over four weeks." style="width:100%;" >}}

## SLO details

Select a test suite in a ranking or chart to open its details in a side panel. The panel shows:

- **SLO**: The current SLO status, the rolling window, the target, and the remaining error budget.
- **Global uptime**: A timeline of the suite's status over the selected time range.
- **Contributors**: The tests that contributed to downtime in the SLO window, with each test's status, share of downtime, and duration.

To run all the tests in the suite, click {{< ui >}}Run Suite Now{{< /ui >}}. To view the suite's activity, test runs, and full list of tests, click {{< ui >}}Open Full Page{{< /ui >}}.

{{< img src="synthetics/test_suites/test_suites_health_overview_slo_details.png" alt="The SLO details side panel for a breached test suite, showing the SLO status and target, remaining error budget, a global uptime timeline, and the tests that contributed to downtime." style="width:100%;" >}}

### Edited SLOs

The Health Overview uses each SLO's current target and rolling window (7, 30, or 90 days). If you edit an SLO, the change applies from that point on. Data already recorded isn't recalculated. The side panel always shows the SLO's current values.

To change the SLO target or time window, see the [Edit the service level objective][5] section of the Test Suites page.

## Add tests to test suites

A banner at the top of the page shows the share of your tests that aren't in a test suite. The Health Overview doesn't include those tests. To review recommended test suites and create them, click {{< ui >}}Review Test Suites{{< /ui >}}. For more information, see the [Create test suites from recommendations][6] section of the Test Suites page.

For the most useful view, organize test suites around user journeys, for example one test suite for each user journey within a team. Tag each test suite with `team` and `env` so it appears in the right groups.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /synthetics/test_suites/#service-level-objectives
[2]: /synthetics/test_suites/
[3]: /journey_monitoring/
[4]: https://app.datadoghq.com/synthetics/suites/slo-report
[5]: /synthetics/test_suites/#edit-the-service-level-objective
[6]: /synthetics/test_suites/#create-test-suites-from-recommendations
[7]: /tracing/
[8]: /account_management/rbac/permissions/#synthetic-monitoring
[9]: /service_level_objectives/#permissions
[10]: /synthetics/test_suites/#restrict-access

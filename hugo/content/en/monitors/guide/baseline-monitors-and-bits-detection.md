---
title: Compare Baseline Monitors and Bits Detection
description: "Learn how Baseline Monitors and Bits Detection differ, and how to use them together."
further_reading:
- link: "/monitors/baseline_monitors/"
  tag: "Documentation"
  text: "Baseline Monitors"
- link: "/bits_ai/bits_detection/"
  tag: "Documentation"
  text: "Bits Detection"
---

## Overview

[Baseline Monitors][1] and [Bits Detection][2] both create monitors for you automatically:

- **Baseline Monitors**: Datadog applies the same deterministic rules to every APM service in scope, so every service gets a consistent minimum of coverage.
- **Bits Detection**: Bits uses AI reasoning to decide what to monitor. It identifies critical endpoints, sets detection logic from production behavior, and keeps that coverage current as your services change. It also monitors resources beyond APM, such as hosts and serverless functions.

You can use both features at the same time. With both, every service in scope gets baseline coverage, and Bits Detection adds coverage for the endpoints it identifies as critical.

## Feature comparison

| | Baseline Monitors | Bits Detection |
|---|---|---|
| Resource types | APM services | APM services, hosts, and serverless functions |
| What it monitors | Every entry point of every service in scope | The endpoints that Bits identifies as critical to your users and business |
| Monitors per endpoint | Error rate, latency, and low traffic | Error rate, latency, and low traffic, plus service-level anomaly and Watchdog monitors |
| How you enable it | [Monitor Settings][3] | An Autonomous Ops scope |
| Notifications | Created as drafts by default. A monitor sends notifications after you publish it. | Created as published monitors. Alerts can start Bits investigations automatically. |
| Your edits | Datadog keeps your changes. | Datadog replaces your changes with its own configuration. |
| Deleted monitors | You cannot delete them. Reduce the scope to have Datadog delete them. | Created again on the next update, if the endpoint is still critical. |
| Cost | Included at no additional cost. | Consumes [AI Credits][4]. |

**Note**: Each feature creates its own monitors. An endpoint that both features cover can have two sets of monitors.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /monitors/baseline_monitors/
[2]: /bits_ai/bits_detection/
[3]: /monitors/baseline_monitors/#enable-baseline-monitors
[4]: /account_management/billing/ai_credits/

---
title: Troubleshoot with AI
description: "Use Bits Investigation and Bits Chat from RUM to optimize your application's performance, find the root cause of regressions, and ask questions about your frontend."
aliases:
  - /real_user_monitoring/ai_investigations/
  - /real_user_monitoring/bits_ai/
further_reading:
  - link: "/bits_ai/bits_investigation/"
    tag: "Documentation"
    text: "Bits Investigation"
  - link: "/bits_ai/bits_chat/"
    tag: "Documentation"
    text: "Bits Chat"
  - link: "/real_user_monitoring/track_critical_operations/"
    tag: "Documentation"
    text: "Operations Monitoring"
---

## Overview

Real User Monitoring (RUM) is integrated with [Bits AI][1]. You can start [Bits Investigations][2] from RUM, and use [Bits Chat][3] on any RUM page. RUM provides Bits with frontend-specific context, such as Core Web Vitals, view load timelines, operation health, and session-level signals. Bits correlates that context with the rest of your telemetry, including APM traces, logs, profiles, and source code, to identify root causes.

Every investigation you start from RUM is saved in [{{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Runs{{< /ui >}}][4]. You can share it with your team or send it to [Bits Code][5] to generate a fix. Investigations also take your past feedback into account.

You can use Bits in RUM in three ways:

| Use case | Description | Bits capability |
|---|---|---|
| [Optimize performance][6] | Get recommendations on potential issues affecting your application's performance, and start an investigation on any of them. | Bits Investigation |
| [Investigate regressions and alerts][7] | Investigate anomalies on your performance metrics, or enable automatic investigations on alerting monitors. | Bits Investigation |
| [Ask questions and get tasks done][8] | Ask questions on any RUM page, such as `Why is this view slow?` or `Which pages have the worst INP?`, and let Bits take action on your behalf. | Bits Chat |

## Prerequisites

- Bits AI must be enabled for your organization.
- To start a Bits Investigation, you need the **Bits Investigations Write** permission. For more information, see [Configure Bits Investigation][9].
- To get code-level findings, set up the [Source Code Integration][10] with GitHub.
- To let Bits attribute frontend issues to backend services, [correlate RUM with APM traces][11].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /bits_ai/
[2]: /bits_ai/bits_investigation/
[3]: /bits_ai/bits_chat/
[4]: https://app.datadoghq.com/bits/autonomous-ops/activity
[5]: /bits_ai/bits_code/
[6]: /real_user_monitoring/investigate_problems/troubleshoot_with_ai/optimize_performance/
[7]: /real_user_monitoring/investigate_problems/troubleshoot_with_ai/investigate_regressions/
[8]: /real_user_monitoring/investigate_problems/troubleshoot_with_ai/bits_chat/
[9]: /bits_ai/bits_investigation/configure/
[10]: /source_code/
[11]: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/

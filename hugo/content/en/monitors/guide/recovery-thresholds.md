---
title: Recovery thresholds
description: "Configure recovery thresholds to add conditions for monitor recovery from alert states and reduce alert flapping noise."
further_reading:
- link: "/monitors/types/metric/"
  tag: "Documentation"
  text: "Metric monitor"
- link: "/monitors/types/log/"
  tag: "Documentation"
  text: "Log monitor"
aliases:
- /monitors/faq/what-are-recovery-thresholds
---

## Definition

Recovery thresholds are optional thresholds added to a monitor to indicate an additional condition to a monitor's recovery from alert or warning states.

Recovery thresholds are available for threshold-based metric monitors and for monitors built on the Datadog event platform, such as [Log][2], [APM Trace Analytics][3], [Audit Trail][4], [CI][5], [Error Tracking][6], [Event][7], and [RUM][8] monitors.

## Behavior

The recovery threshold adds a condition to the monitor's recovery such that it only enters recovered state once it has **passed** the recovery threshold. If no recovery threshold is set, the monitor recovers whenever the alert conditions are no longer met.

The recovery threshold is satisfied with the recovery condition is met. The recovery condition varies based on the alert condition:

| Alert condition    | Recovery condition          |
|--------------------|-----------------------------|
| > alert threshold  | <= alert recovery threshold |
| >= alert threshold | < alert recovery threshold  |
| < alert threshold  | >= alert recovery threshold |
| <= alert threshold | > alert recovery threshold  |

## Use case

Recovery thresholds reduce noise of a flapping monitor. This can increase confidence that upon recovery, the alerting metric has recovered and the issue is resolved.

## How to set up recovery thresholds?

### Website UI

Set the alert or warning recovery threshold when creating a monitor under {{< ui >}}Set alert conditions{{< /ui >}} > {{< ui >}}Advanced Options{{< /ui >}}.

### API

When you [create/edit a monitor via the API][1], use the attributes `critical_recovery` and `warning_recovery` in the `options.thresholds` attribute of your JSON monitor:

```text
"thresholds": {
                "critical": 80,
                "warning": 60,
                "critical_recovery": 70,
                "warning_recovery": 50
              }
```

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /api/v1/monitors/
[2]: /monitors/types/log/
[3]: /monitors/types/apm/?tab=traceanalytics
[4]: /monitors/types/audit_trail/
[5]: /monitors/types/ci/
[6]: /monitors/types/error_tracking/
[7]: /monitors/types/event/
[8]: /monitors/types/real_user_monitoring/

---
title: Configuration
aliases:
- /service_management/events/correlation/configuration/
further_reading:
- link: "events/correlation/triage_and_notify"
  tag: "Documentation"
  text: "Learn about triaging and notifying on work items"
- link: "events/correlation/analytics"
  tag: "Documentation"
  text: "Analytics on work items"
---

## Overview

There are three types of correlations: 

- {{< ui >}}Pattern-based{{< /ui >}}: you control how the events are correlated. Datadog also automatically enriches your pattern-based correlation with intelligent alerts powered by ML model.
- {{< ui >}}Topology{{< /ui >}}: Datadog groups alerts based on the dependencies between your services or network devices.
- {{< ui >}}Intelligent{{< /ui >}}: uses a ML modeling approach, where Datadog automatically correlates on your behalf, without the need for any configuration. You can optionally filter the scope of events considered for intelligent correlation.


### Configure Correlation

{{< whatsnext desc=" " >}}
   {{< nextlink href="events/correlation/patterns" >}}Pattern-based correlation{{< /nextlink >}}
   {{< nextlink href="events/correlation/topology" >}}Topology correlation{{< /nextlink >}}
   {{< nextlink href="events/correlation/intelligent" >}}Intelligent correlation{{< /nextlink >}}
{{< /whatsnext >}}


## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

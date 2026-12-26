---
title: Migration
description: "Send your existing log sources to Datadog, and translate the searches, alerts, and dashboards you built in Splunk."
further_reading:
- link: "/logs/log_collection/"
  tag: "Documentation"
  text: "Log collection and integrations"
- link: "/logs/explorer/search_syntax/"
  tag: "Documentation"
  text: "Log search syntax"
- link: "/logs/log_configuration/indexes/"
  tag: "Documentation"
  text: "Log indexes"
---

## Overview

Moving to Datadog Log Management has two parts: sending your logs to Datadog, and recreating the searches, alerts, and dashboards your teams rely on.

To migrate a SIEM, such as Splunk Enterprise Security, to Cloud SIEM, see [Migrate from Splunk to Cloud SIEM][5].

## Send your logs to Datadog

Configure the [Datadog Agent][1] to collect logs from files, containers, and network sources. [Integrations][2] that support log collection include their own log configurations.

## Translate your queries and assets

After your logs are in Datadog, use [Migration Tools][3] to convert Splunk Processing Language (SPL) into Datadog [log search syntax][4]. Translate a single query at a time, or translate the queries in Splunk alerts and dashboards in bulk and use them to create Datadog monitors and dashboards. Migration Tools support only Splunk as a source platform.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /agent/logs/
[2]: /integrations/
[3]: /logs/migration/migration_tools/
[4]: /logs/explorer/search_syntax/
[5]: /security/cloud_siem/guide/migrate-from-splunk-to-cloud-siem/

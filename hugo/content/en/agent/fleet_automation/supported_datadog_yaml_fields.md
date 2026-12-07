---
title: Supported datadog.yaml Configuration Fields
description: "Reference of the Agent configuration fields supported by Fleet Automation."
further_reading:
- link: "/agent/fleet_automation/"
  tag: "Documentation"
  text: "Fleet Automation"
- link: "/agent/fleet_automation/configure_agents/"
  tag: "Documentation"
  text: "Configure Agents"
- link: "/api/latest/fleet-automation/"
  tag: "Documentation"
  text: "Fleet Automation API"
---

Fleet Automation supports a subset of `datadog.yaml` fields when you [configure Agents][1]. Every change you supply is validated against a schema, and any field not listed here is rejected with a schema validation error.

Expand a section below to see each supported field with its type, description, and valid values.

{{% fa-config-fields %}}

## Log tag filtering

Use `logs_config.tag_filters` to remove Agent-added tags from logs before the Agent sends them to Datadog. Log tag filtering requires Agent 7.86.0 or later. For how filters are evaluated, see [Filter tags before ingestion][2].

- `exclude`: Patterns for tags to remove.
- `include`: Patterns for tags to keep when an `exclude` pattern matches them. An `include` pattern doesn't remove any tags.

Patterns use `key:value` syntax. Keys must match exactly and can't contain wildcards. Values can contain `*` wildcards. Fleet Automation rejects patterns that don't follow this syntax.

```yaml
logs_config:
  tag_filters:
    exclude:
      - "filename:*"
      - "dirname:*"
    include:
      - "filename:audit.log"
```

Fleet Automation also accepts `tag_filters` on individual `logs:` entries in integration configurations, except for `journald` sources. Per-source filters are evaluated before global filters, so a per-source `include` pattern can keep a tag that a global `exclude` pattern removes. For details, see [Per-source filters][3].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /agent/fleet_automation/configure_agents/
[2]: /agent/logs/agent_tags/#filter-tags-before-ingestion
[3]: /agent/logs/agent_tags/#per-source-filters

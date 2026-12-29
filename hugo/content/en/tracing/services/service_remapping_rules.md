---
title: Service remapping rules
aliases:
- /tracing/services/inferred_entity_remapping_rules/
- /tracing/services/renaming_rules/
further_reading:
- link: "https://www.datadoghq.com/blog/service-remapping/"
  tag: "Blog"
  text: "Comprehensively connect your service data with Service Remapping"
- link: "https://www.datadoghq.com/blog/how-american-family-insurance-untangled-service-detection-for-hundreds-of-java-apps-with-datadog-apm/"
  tag: "Blog"
  text: "How American Family Insurance untangled service detection for hundreds of Java apps with Datadog APM"
---

## Overview

Update how your services appear across Datadog without changing tracer configuration or redeploying code. Service remapping rules allow you to rename, merge, or split services; or create new services based on infrastructure tags from the Datadog UI. You can also create remapping rules for other entity types, such as inferred services, datastores, and queues.

<div class="alert alert-info">Each organization can contain up to 100 remapping rules.</div>

**Note**: To rewrite APM resource names, such as collapsing resources that differ only by an ID, see [Resource renaming rules][17].

## Prerequisites

You must have the **APM Service Remapping Write** permission (`apm_service_renaming_write`) to create, edit, and delete remapping rules. See [Permissions][1] for details on Datadog role-based access control.

### Tracer version requirements

You can create service remapping rules only for services instrumented with supported tracer versions. If a service is reporting from an older tracer version, upgrade the SDK before creating remapping rules for that service.

**Note**: This only applies to instrumented services. There is no tracer version requirement to remap inferred services, datastores, or queues. 

| Language   | Minimum supported tracer version |
|------------|----------------------------------|
| C++        | All versions supported           |
| Dotnet     | [3.4.0][3]                       |
| Go         | [1.55.0][6]                      |
| Java       | [1.20.0][2]                      |
| JavaScript | [3.37.0][16]-3.x or [4.16.0][4]  |
| PHP        | [0.94.1][7]                      |
| Python     | [1.19.0][5]                      |
| Ruby       | [1.15.0][8]                      |

## Create a service remapping rule 

### Step 1: Select remapping action and entities to target

1. In Datadog, navigate to {{< ui >}}APM{{< /ui >}} > {{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Manage{{< /ui >}} > [{{< ui >}}Service Remapping{{< /ui >}}][13]. Click {{< ui >}}Add Service Rule{{< /ui >}} to remap instrumented services. To remap inferred services, datastores, or queues, select the {{< ui >}}Inferred Entity Rules{{< /ui >}} tab and click {{< ui >}}Add Inferred Entity Rule{{< /ui >}}. 

   Alternatively, navigate to {{< ui >}}APM{{< /ui >}} > [{{< ui >}}Catalog{{< /ui >}}][14] and click on a service to open the service side panel. From there, click {{< ui >}}Service Page{{< /ui >}} > {{< ui >}}Service Remapping{{< /ui >}}.
   {{< img src="tracing/services/renaming_rules/service-side-panel.png" alt="The side panel for a service, showing the Service Page dropdown menu with a Service Remapping option" style="width:100%;" >}}
1. Choose a remapping action to perform for your new remapping rule.
   - Select {{< ui >}}Remap services{{< /ui >}} to split a single entity, rename an entity, merge multiple entities together, or rename several entities.
   - Select {{< ui >}}Correlate telemetry{{< /ui >}} to identify a service based on an infrastructure tag.
1. Use the search bar to build a query of the entities you want to remap.
   - You can select one or more entities, but all must be of the same type (service, inferred service, datastore, or queue). Select services based on their `service` or `peer.service` tag, not by their Display Name metadata.
   - You can also use wildcards (*) to select multiple entities at once.
   - The service query supports all tags and the following attributes: `@language`, `@http.endpoint`, `@http.method`, `@peer.*`.
   - If you're correlating a service with infrastructure tags, you can only select _one_ service. Choose infra tag(s) to correlate telemetry on. All telemetry with the same infra tag(s) as the service chosen will be remapped to a single unified service name.

### Step 2: Specify new entity name

In the text box, enter a unique name for the selected entity (or entities). Alternatively, use tag values with the `{{tagName}}` syntax to remap based on an entity's tags. As you type, a preview of the new service name(s) appears.
   1. If tag values follow a pattern, apply a regular expression to extract only the portion you want in the name.
**Note**: The preview is not an exhaustive list. If you are remapping a service based on a tag with several values, only the values with the most spans appear in the preview. 

### Step 3: Name your rule and review

1. Optionally, enter a descriptive name for the remapping rule so you can identify it later.
1. Review and save your remapping rule. After you save your rule, _it may take about a minute for it to take effect_.

## Service remapping with Bits Chat 
Rename your services with the Bits Chat service remapping skill. To enable the skill, navigate to **Bits AI** > **Bits Chat** > **Settings**. Go to **Skills**, and turn on `service-remapping`. Then, prompt Bits Chat to create, delete, or update remapping rules.

## Remapping rules behavior

Remapping rules work by overriding the `service` tag for remapping services, or the `peer.service` tag for remapping inferred services, datastores, and queues. Services are remapped at intake, and any preexisting configuration specifying a service name does not change when a remapping rule is created. Service remapping rules take precedence over all other service name configurations.

Remapping rules are applied across APM, Logs, Metrics, USM, DSM, DJM, DBM, Profiling, NPM, Live Processes, Live Containers, Kubernetes, and Events.

- **Historical data:** Changes made by remapping rules affect only telemetry ingested while a rule is active, and past data is not updated retroactively. Deleting or modifying a rule stops it from applying to new data, but does not revert names on previously ingested data.
- **Rule order:** Service remapping rules are applied in order. Rules at the top of the rule list are applied first. A service is remapped only by the first rule that captures it (multiple rules are not applied to the same service).
- **Regular expressions:** Regular expressions can be used to define new service names, but greedy quantifiers are not allowed inside the capture group.
- **Logs service remapper:** Service remapping rules occur before logs pipelines. If the logs service remapper and remapping rules are both applied to a service, the remapping rules take precedence. 
- **Dashboards and monitors:** Existing queries that reference old service names are not automatically updated. Review and update these manually.
**Integration and custom overrides:** If integration overrides or custom overrides fall within the scope of a remapping rule, they are also remapped. [Remove integration overrides][15] for the best APM experience.
- **Service naming hierarchy:** Service names are determined by the following hierarchy, from highest to lowest priority:
  1. Service remapping rules
  2. Service defined in code (`tracer.Start(WithService(xx))`)
  3. Service defined in the system property (`-Ddd.service={}`)
  4. Service defined in the environment variable (`DD_SERVICE`)
  5. Service defined in the config file (`application_monitoring.yaml`)

[1]: /account_management/rbac/permissions
[2]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.20.0
[3]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v3.4.0
[4]: https://github.com/DataDog/dd-trace-js/releases/tag/v4.16.0
[5]: https://github.com/DataDog/dd-trace-py/releases/tag/v1.19.0
[6]: https://github.com/DataDog/dd-trace-go/releases/tag/v1.55.0
[7]: https://github.com/DataDog/dd-trace-php/releases/tag/0.94.1
[8]: https://github.com/DataDog/dd-trace-rb/releases/tag/v1.15.0
[9]: /tracing/services/
[10]: /internal_developer_portal/catalog/
[11]: /logs/explorer/
[12]: /metrics/explorer/
[13]: https://app.datadoghq.com/software/settings/service-rename
[14]: https://app.datadoghq.com/software
[15]: /tracing/services/service_override_removal
[16]: https://github.com/DataDog/dd-trace-js/releases/tag/v3.37.0
[17]: /tracing/services/resource_renaming_rules/

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

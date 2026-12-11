---
title: Compatibility Requirements
type: multi-code-lang
further_reading:
- link: "/security/application_security/troubleshooting"
  tag: "Documentation"
  text: "Troubleshooting App and API Protection"
- link: "/security/application_security/how-it-works/"
  tag: "Documentation"
  text: "How App and API Protection Works in Datadog"
---

The following capabilities are supported relative to each language's SDK:

| Capability               | Java    | .NET     | Node.js        | Python        | Go              | Ruby          | PHP           |
|-----------------------------------------------|---------|----------|----------------|---------------|-----------------|---------------|---------------|
| Runtime Code Analysis (IAST)                                 | 1.15.0  | 2.42.0   | 4.18.0         | Preview          | not supported   | not supported | not supported |

For OpenTelemetry Protocol (OTLP) trace export support across Datadog SDKs, see [OpenTelemetry Compatibility Requirements][1].

Select your application language for details about framework compatibility and feature support.

{{< card-grid card_width="170px" >}}
  {{< image-card href="java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="dotnet/" src="integrations_logos/dotnet_text.png" alt=".Net" >}}
  {{< image-card href="nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="python/" src="integrations_logos/python.png" alt="Python" >}}
{{< /card-grid >}}

[1]: /security/code_security/iast/setup/compatibility/opentelemetry/


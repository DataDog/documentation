---
title: Setting up Workload Protection on Windows
description: Enable Workload Protection on Windows hosts with the Datadog Agent.
aliases:
  - /security/workload_protection/setup/agent/windows
disable_toc: false
---

{{< site-region region="gov,gov2" >}}
<div class="alert alert-info"><strong>{{< region-param key="dd_site_name" >}} Remote Configuration requirements:</strong> Remote Configuration is not enabled by default on US1-FED and US2-FED. Enable it in <a href="https://app.datadoghq.com/organization-settings/remote-config">Organization Settings &gt; Remote Configuration</a>. Agents reporting to US1-FED or US2-FED, or running in FIPS mode, must explicitly set <code>remote_configuration.enabled: true</code> in <code>datadog.yaml</code> (or set <code>DD_REMOTE_CONFIGURATION_ENABLED=true</code>). Without Remote Configuration, managed default-rule updates, custom rules pushed over Remote Configuration, Active Protection, and signal remediation do not work.</div>
{{< /site-region >}}

{{% wp-windows-setup %}}

{{< partial name="security-platform/WP-billing-note.html" >}}

---
title: Content Packs
description: Content Packs bundle detection rules, dashboards, workflows, and OCSF pipelines for key security integrations.
disable_toc: true
aliases:
  - /security/cloud_siem/content_packs
further_reading:
- link: "/security/cloud_siem/detect_and_monitor/custom_detection_rules"
  tag: "Documentation"
  text: "Create log detection rules"
- link: "/security/cloud_siem/triage_and_investigate/investigator"
  tag: "Documentation"
  text: "Learn more about the Investigator"
- link: "/security/cloud_siem/triage_and_investigate/investigate_security_signals"
  tag: "Documentation"
  text: "Investigate security signals"
- link: "https://www.datadoghq.com/blog/cloud-siem-content-packs-whats-new-2024-09/"
  tag: "Blog"
  text: "What's new in Cloud SIEM Content Packs: September 2024"
- link: "https://www.datadoghq.com/blog/microsoft-365-detections/"
  tag: "Blog"
  text: "How attackers take advantage of Microsoft 365 services"
- link: "https://www.datadoghq.com/blog/google-workspace-detections/"
  tag: "Blog"
  text: "Detect malicious activity in Google Workspace apps with Datadog Cloud SIEM"
- link: "https://www.datadoghq.com/blog/ocsf-common-data-model/"
  tag: "Blog"
  text: "Normalize your data with the OCSF Common Data Model in Datadog Cloud SIEM"
- link: "https://www.datadoghq.com/blog/cloud-siem-whats-new-rsa-2026"
  tag: "Blog"
  text: "What's new in Cloud SIEM: AI-powered investigations, enhanced threat intelligence, and scalable security operations"
- link: "https://www.datadoghq.com/blog/cloud-siem-enterprise-security"
  tag: "Blog"
  text: "Datadog Cloud SIEM: Driving innovation in security operations"
- link: https://www.datadoghq.com/blog/oci-content-pack
  tag: Blog
  text: Monitor OCI Audit Logs with Datadog Cloud SIEM
---

## Overview

[Cloud SIEM Content Packs][1] provide out-of-the-box content for key security integrations. Depending on the integration, a Content Pack can include the following:

- [Detection Rules][2] to provide comprehensive coverage of your environment
- An interactive dashboard with detailed insights into the state of logs and security signals for the Content Pack
- [Investigator][3], an interactive graphical interface for investigating suspicious activity by a user or resource
- [Workflow Automation][4], to automate actions and accelerate investigation and remediation of issues
- Configuration guides
- [OCSF pipelines][5] to normalize the integration's logs to the Open Cybersecurity Schema Framework common data model
- Third-party alerts from the integration, mapped to Cloud SIEM security signals

You can filter Content Packs by the following types:
- **Content Packs**: Integrations bundled with security-relevant content such as detection rules, SOAR (Security Orchestration, Automation, and Response) workflows, and custom tooling.
- **Enrichment Packs**: Content to add valuable context to SIEM analysis, such as vulnerabilities or third-party insights, to improve investigations.
- **Integration Packs**: Content curated from Datadog's catalog to be relevant for use with Cloud SIEM.
- **Entity Packs**: Integrations that identify the users in your environment. They enable user context in signals and risks, risk scoring per user, and user-based investigations. At least one entity pack is required to detect risky users.

In addition to the Content Packs listed on this page, Cloud SIEM includes **Always-On Content Packs**. Always-On Content Packs are threat intelligence enrichments that Datadog automatically applies to your logs and security signals, with no installation or configuration required.

{{% cloud-siem-content-packs %}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/siem/content-packs
[2]: /security/detection_rules/
[3]: /security/cloud_siem/triage_and_investigate/investigator
[4]: /actions/workflows/
[5]: /security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/

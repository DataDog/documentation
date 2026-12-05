---
title: Security
description: "Use the Security overlay in Cloudcraft to identify security exposures, misconfigurations, and vulnerabilities in your architecture."
further_reading:
- link: "/datadog_cloudcraft/overlays/infrastructure/"
  tag: "Documentation"
  text: "Infrastructure overlay"
- link: "/datadog_cloudcraft/overlays/observability/"
  tag: "Documentation"
  text: "Agent overlay"
- link: "/datadog_cloudcraft/overlays/ccm/"
  tag: "Documentation"
  text: "Cloud Cost Management overlay"
- link: "/security/"
  tag: "Documentation"
  text: "Cloud Security"
---

## Overview

<div class="alert alert-info">The Security overlay is not available for vSphere accounts.</div>

The Security overlay highlights potential security exposures in your architecture, grouping resources by Region, VPC, and Security Group. It displays security findings detected by Cloud Security, helping you:

- Identify security issues directly in infrastructure diagrams
- Analyze findings in context, so you can prioritize remediation:
  - Misconfigurations
  - Identity risks
  - Sensitive data (S3 buckets only)
- Assess your security posture before deploying applications

This view is ideal for mapping attack surfaces during penetration tests or security audits. To keep the diagram focused, components like EBS volumes and NAT Gateways are excluded. 

## Investigate misconfigurations and identity risks

By default, the security overlay shows Critical, High, and Medium severity misconfigurations or identity risks, which you can filter in the legend at the bottom right of the diagram. Use the {{< ui >}}Misconfigurations{{< /ui >}}, {{< ui >}}Vulnerabilities{{< /ui >}}, {{< ui >}}Identity Risks{{< /ui >}}, and {{< ui >}}Sensitive Data{{< /ui >}} buttons at the top of the diagram to switch between finding types.

You can click on any resource that has findings to open a mini panel, then click {{< ui >}}View Full Details{{< /ui >}} to open a side panel with more details, allowing deeper investigation without leaving the diagram. Click {{< ui >}}Investigate{{< /ui >}} to get more context about the finding and learn how to remediate it.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_security_overlay_misconfigurations_4.png" alt="Security overlay in Cloudcraft with Misconfigurations selected and a resource side panel open, highlighting the Security overlay button and the Investigate button" style="width:100%;" >}}

## Investigate sensitive data

**Note**: Viewing sensitive data is available for AWS accounts only.

You can view sensitive data matches for your S3 buckets. Click a bucket with matches to open a mini panel with its number of matches, then click {{< ui >}}View Full Details{{< /ui >}} to open a side panel that lists the bucket's files with sensitive data matches. Hover over a filename and click its {{< ui >}}Inspect in AWS{{< /ui >}} button.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_security_overlay_sensitive_data_4.png" alt="Security overlay in Cloudcraft with Sensitive Data selected and an S3 bucket's side panel open, highlighting the Sensitive Data tab and the Inspect in AWS button." style="width:100%;" >}}

## Investigate vulnerabilities

View security vulnerability matches associated with your EC2 instances. Click an instance that has a matching vulnerability to open a mini panel with its vulnerability counts by severity, then click {{< ui >}}View Full Details{{< /ui >}} to open a side panel with detailed vulnerability data, including severity, affected packages, and exploit status. For deeper analysis, click {{< ui >}}Investigate{{< /ui >}} to get more context about the vulnerability and learn how to remediate it.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_security_vuln_4.png" alt="Security overlay in Cloudcraft with Vulnerabilities selected and an EC2 instance side panel open, highlighting the Vulnerabilities button and the Investigate button." style="width:100%;" >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}


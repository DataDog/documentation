---
title: SOC 2 Compliance Guide
description: Learn how Datadog security products produce evidence for SOC 2 Trust Services Criteria.
further_reading:
- link: "/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks/supported_frameworks/"
  tag: "Documentation"
  text: "Supported frameworks and industry benchmarks"
- link: "https://trust.datadoghq.com/"
  tag: "Trust Center"
  text: "Datadog Trust Center"
---

## Overview

[SOC 2][1] is an attestation framework from the American Institute of Certified Public Accountants (AICPA). It evaluates how a service organization protects the information it handles, based on the Trust Services Criteria for security, availability, processing integrity, confidentiality, and privacy. For service organizations of every size, a SOC 2 report shows customers that their data is protected and reduces the time spent on security questionnaires.

Use this guide to find which Datadog security products produce evidence for each SOC 2 criterion, so you can show your auditor how your Datadog deployment supports your compliance.

**Note**: This guide describes how Datadog products support your SOC 2 program. It does not replace an examination by a licensed CPA firm. Your organization is responsible for its own compliance. For Datadog's own SOC 2 report, see the [Datadog Trust Center][18].

## How Datadog helps

[Cloud Security Misconfigurations][2] includes a built-in SOC 2 compliance framework. The framework maps out-of-the-box rules for AWS, Azure, and Google Cloud resources to SOC 2 criteria. For the list of supported frameworks, see [Supported Frameworks and Industry Benchmarks][3].

The following Datadog security products can also help achieve and prove SOC 2 compliance:

- [**Sensitive Data Scanner**][4]: Redact customer data in your telemetry, and find it in Amazon S3 buckets and code repositories.
- [**App and API Protection**][5]: Block attacks on your applications and APIs, and find exposed API endpoints.
- [**Cloud SIEM**][6]: Detect threats in your logs and automate the response with workflows.
- [**Workload Protection**][7]: Stop runtime threats by terminating processes or containers, or by blocking network traffic.
- [**Code Security**][8]: Fix vulnerabilities and leaked secrets in your code before they merge, with suggested fixes and pull request gates.
- [**Cloud Security Vulnerabilities**][9]: Fix exploitable vulnerabilities in hosts, containers, and serverless functions first, with guided remediation and SLAs.

The next section shows which SOC 2 criteria each of these products supports.

## How the Datadog security platform applies to SOC 2

Select a criterion to see how each product supports it:

| Criteria | Datadog security products |
|---|---|
| CC1. Control environment | Cloud Security Misconfigurations |
| CC2. Communication and information | Cloud Security Misconfigurations |
| [CC3. Risk assessment](#cc3-risk-assessment) | Cloud Security Misconfigurations, Cloud Security Vulnerabilities |
| [CC4. Monitoring activities](#cc4-monitoring-activities) | Cloud Security Misconfigurations, Cloud SIEM, Workload Protection, Cloud Security Vulnerabilities, App and API Protection |
| CC5. Control activities | Cloud Security Misconfigurations |
| [CC6. Logical and physical access controls](#cc6-logical-and-physical-access-controls) | Cloud Security Misconfigurations, Sensitive Data Scanner, App and API Protection, Code Security, Cloud SIEM, Workload Protection |
| [CC7. System operations](#cc7-system-operations) | Cloud Security Misconfigurations, Cloud Security Vulnerabilities, Code Security, Workload Protection, Cloud SIEM, App and API Protection |
| [CC8. Change management](#cc8-change-management) | Cloud Security Misconfigurations, Code Security |
| CC9. Risk mitigation | Cloud Security Misconfigurations |
| A1. Additional criteria for availability | Cloud Security Misconfigurations |
| [C1. Additional criteria for confidentiality](#c1-additional-criteria-for-confidentiality) | Cloud Security Misconfigurations, Sensitive Data Scanner |

### CC3: Risk assessment

| SOC 2 criterion | Datadog capabilities |
|---|---|
| **CC3.2:** COSO Principle 7: The entity identifies risks to the achievement of its objectives across the entity and analyzes risks as a basis for determining how the risks should be managed. | Datadog Cloud Security Vulnerabilities identifies vulnerabilities in container images, hosts, host images, and serverless functions, and ranks them with the Datadog Severity Score. The score combines CVSS with CISA KEV, EPSS, exploit availability, and runtime context such as exposure to attacks. Use these findings as input to your risk assessment. |

### CC4: Monitoring activities

| SOC 2 criterion | Datadog capabilities |
|---|---|
| **CC4.1:** COSO Principle 16: The entity selects, develops, and performs ongoing and/or separate evaluations to ascertain whether the components of internal control are present and functioning. | Each Datadog security product reports whether its own controls are present and working. Cloud SIEM [Content Pack health][15] shows log sources in warning or broken states, and the **Overview** page reports detection rule performance. Workload Protection [Coverage][16] lists unprotected hosts, containers, and serverless workloads, and policy deployment issues. Cloud Security Vulnerabilities exports scan coverage through the public API. The App and API Protection [Services explorer][17] shows the security coverage of each service. Export these views at regular intervals during the review period, as evidence that your controls operate continuously. |

### CC6: Logical and physical access controls

| SOC 2 criterion | Datadog capabilities |
|---|---|
| **CC6.1:** The entity implements logical access security software, infrastructure, and architectures over protected information assets to protect them from security events to meet the entity's objectives. | Datadog Sensitive Data Scanner discovers and classifies sensitive data in logs, APM spans, RUM events, events, Amazon S3 buckets, and code repositories, and redacts it in telemetry. [API Inventory][10] in App and API Protection lists your API endpoints with their authentication status and public exposure. Code Security [Secret Scanning][11] detects exposed credentials in source code and validates whether each one is active. Use these findings to show which information assets you protect, and how. |
| **CC6.6:** The entity implements logical access security measures to protect against threats from sources outside its system boundaries. | Datadog App and API Protection, an in-app web application firewall (WAF) and runtime application self-protection (RASP) solution, detects and blocks attacks from outside your system boundaries, and generates an audit log for each attack. Cloud SIEM detection rules flag external threats in authentication logs, such as brute force and credential stuffing. |
| **CC6.8:** The entity implements controls to prevent or detect and act upon the introduction of unauthorized or malicious software to meet the entity's objectives. | Datadog Workload Protection detects malicious activity on hosts, containers, and serverless workloads in real time. When it detects a threat, it can terminate a process or container, or block network traffic. Use its signals and response records as evidence that you detect and act on malicious software. |

### CC7: System operations

| SOC 2 criterion | Datadog capabilities |
|---|---|
| **CC7.1:** To meet its objectives, the entity uses detection and monitoring procedures to identify (1) changes to configurations that result in the introduction of new vulnerabilities, and (2) susceptibilities to newly discovered vulnerabilities. | Datadog Cloud Security Vulnerabilities continuously scans container images, hosts, host images, and serverless functions for newly published CVEs. Code Security finds vulnerabilities and infrastructure as code (IaC) misconfigurations in code changes before deployment. Workload Protection File Integrity Monitoring detects changes to critical configuration files. |
| **CC7.2:** The entity monitors system components and the operation of those components for anomalies that are indicative of malicious acts, natural disasters, and errors affecting the entity's ability to meet its objectives; anomalies are analyzed to determine whether they represent security events. | Datadog Cloud SIEM analyzes your logs continuously with detection rules mapped to MITRE ATT&CK, and generates signals for anomalies. Workload Protection monitors file, network, and process activity on hosts and containers in real time. App and API Protection monitors application traffic for attacks. Use these signals as evidence that you monitor system components and analyze anomalies. |
| **CC7.3:** The entity evaluates security events to determine whether they could or have resulted in a failure of the entity to meet its objectives (security incidents) and, if so, takes actions to prevent or address such failures. | Triage Cloud SIEM signals, track them in Case Management, and archive each signal with a reason. The Cloud SIEM **Overview** page reports mean time to detect, mean time to resolve, and the false-positive rate for each rule, as evidence that you evaluate security events. |
| **CC7.4:** The entity responds to identified security incidents by executing a defined incident response program to understand, contain, remediate, and communicate security incidents, as appropriate. | Datadog Workload Protection contains threats by terminating a process or container, or by blocking network traffic. App and API Protection in **Blocking** mode blocks detected attacks and generates alerts and audit logs. Cloud SIEM triggers [Workflow Automation][12] workflows from signals to automate containment and remediation steps in your incident response program. |

### CC8: Change management

| SOC 2 criterion | Datadog capabilities |
|---|---|
| **CC8.1:** The entity authorizes, designs, develops or acquires, configures, documents, tests, approves, and implements changes to infrastructure, data, software, and procedures to meet its objectives. | Datadog Code Security adds [pull request comments with suggested fixes][13], and pull request gates block vulnerable code, leaked secrets, and IaC misconfigurations before they merge. Use the pull request history as evidence that you test and approve changes to software and infrastructure. |

### C1: Additional criteria for confidentiality

| SOC 2 criterion | Datadog capabilities |
|---|---|
| **C1.1:** The entity identifies and maintains confidential information to meet the entity's objectives related to confidentiality. | Datadog Sensitive Data Scanner identifies and classifies confidential information with [library][14] and custom scanning rules. Its findings show where confidential information is stored in Datadog telemetry, Amazon S3 buckets, and code repositories. |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.aicpa-cima.com/resources/landing/system-and-organization-controls-soc-suite-of-services
[2]: /security/cloud_security_management/misconfigurations/
[3]: /security/cloud_security_management/misconfigurations/frameworks_and_benchmarks/supported_frameworks/
[4]: /security/sensitive_data_scanner/
[5]: /security/application_security/
[6]: /security/cloud_siem/
[7]: /security/workload_protection/
[8]: /security/code_security/
[9]: /security/cloud_security_management/vulnerabilities/
[10]: /security/application_security/api_posture/api_inventory/
[11]: /security/code_security/secret_scanning/
[12]: /actions/workflows/
[13]: /security/code_security/dev_tool_int/pull_request_comments/
[14]: /security/sensitive_data_scanner/scanning_rules/library_rules/
[15]: /security/cloud_siem/ingest_and_enrich/content_packs/
[16]: /security/workload_protection/inventory/
[17]: /security/application_security/api_posture/api_inventory/services/
[18]: https://trust.datadoghq.com/

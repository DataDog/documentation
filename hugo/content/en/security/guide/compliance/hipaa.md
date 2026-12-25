---
title: HIPAA Compliance Guide
description: Learn how Datadog security products produce evidence for the HIPAA Security Rule.
further_reading:
- link: "/data_security/hipaa_compliance/"
  tag: "Documentation"
  text: "HIPAA compliance for the Datadog platform"
- link: "/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks/supported_frameworks/"
  tag: "Documentation"
  text: "Supported frameworks and industry benchmarks"
---

## Overview

The [Health Insurance Portability and Accountability Act (HIPAA)][1] Security Rule sets national standards for protecting electronic protected health information (ePHI). It applies to covered entities, such as health plans and healthcare providers, and to the business associates that handle ePHI for them. The Office for Civil Rights at the U.S. Department of Health and Human Services enforces it.

Use this guide to find which Datadog security products produce evidence for each HIPAA Security Rule requirement, so you can show your auditor how your Datadog deployment supports your compliance.

**Note**: This guide describes how Datadog products support your HIPAA program. It does not replace your own risk analysis or legal advice. Your organization is responsible for its own compliance. For the Datadog services that you can use with protected health information, see [HIPAA Compliance][10].

## How Datadog helps

[Cloud Security Misconfigurations][2] includes a built-in HIPAA compliance framework. The framework maps out-of-the-box rules for AWS, Azure, and Google Cloud resources to HIPAA Security Rule requirements. For the list of supported frameworks, see [Supported Frameworks and Industry Benchmarks][3].

The following Datadog security products can also help achieve and prove HIPAA compliance:

- [**Sensitive Data Scanner**][4]: Redact protected health information (PHI) in your telemetry, and find it in Amazon S3 buckets and code repositories.
- [**App and API Protection**][5]: Block attacks on your applications and APIs, and find exposed API endpoints.
- [**Cloud SIEM**][6]: Detect threats in your logs and automate the response with workflows.
- [**Workload Protection**][7]: Stop runtime threats by terminating processes or containers, or by blocking network traffic.
- [**Cloud Security Vulnerabilities**][8]: Fix exploitable vulnerabilities in hosts, containers, and serverless functions first, with guided remediation and SLAs.

The next section shows which HIPAA Security Rule requirements each of these products supports.

## How the Datadog security platform applies to HIPAA

Select a safeguard to see how each product supports it:

| Safeguards | Datadog security products |
|---|---|
| 164.306. Security standards: general rules | Cloud Security Misconfigurations |
| [164.308. Administrative safeguards](#164308-administrative-safeguards) | Cloud Security Misconfigurations, Cloud Security Vulnerabilities, Sensitive Data Scanner, Cloud SIEM, Workload Protection, App and API Protection |
| 164.310. Physical safeguards | Cloud Security Misconfigurations |
| [164.312. Technical safeguards](#164312-technical-safeguards) | Cloud Security Misconfigurations, Cloud SIEM, Workload Protection |
| 164.316. Policies and procedures and documentation requirements | Cloud Security Misconfigurations |

### 164.308: Administrative safeguards

| HIPAA requirement | Datadog capabilities |
|---|---|
| **164.308(a)(1)(ii)(A):** Risk analysis (Required). Conduct an accurate and thorough assessment of the potential risks and vulnerabilities to the confidentiality, integrity, and availability of electronic protected health information held by the covered entity or business associate. | Datadog Cloud Security Vulnerabilities finds vulnerabilities in the hosts, containers, and serverless functions that store or process ePHI, and ranks them with the Datadog Severity Score. Sensitive Data Scanner shows where PHI appears in telemetry, Amazon S3 buckets, and code repositories, so you know which systems your risk analysis must cover. |
| **164.308(a)(1)(ii)(B):** Risk management (Required). Implement security measures sufficient to reduce risks and vulnerabilities to a reasonable and appropriate level to comply with § 164.306(a). | Datadog Cloud Security Vulnerabilities gives guided remediation for each vulnerability. Use [Automation Pipelines][9] to set remediation due dates by severity, and track SLA compliance as evidence that you reduce risks to an acceptable level. |
| **164.308(a)(1)(ii)(D):** Information system activity review (Required). Implement procedures to regularly review records of information system activity, such as audit logs, access reports, and security incident tracking reports. | Datadog Cloud SIEM reviews your audit logs continuously with detection rules, and generates signals for suspicious activity. The Cloud SIEM **Overview** page shows open signals, open cases, and signal trends for your regular reviews. |
| **164.308(a)(5)(ii)(B):** Protection from malicious software (Addressable). Procedures for guarding against, detecting, and reporting malicious software. | Datadog Workload Protection detects malicious activity on hosts, containers, and serverless workloads in real time. It can terminate a process or container, or block network traffic, and its signals report each detection. |
| **164.308(a)(5)(ii)(C):** Log-in monitoring (Addressable). Procedures for monitoring log-in attempts and reporting discrepancies. | Datadog Cloud SIEM analyzes authentication logs from sources such as Okta, AWS CloudTrail, Auth0, and Microsoft 365. Default detection rules flag discrepancies, such as 10 or more failed login attempts followed by a successful login. |
| **164.308(a)(6)(ii):** Implementation specification: Response and reporting (Required). Identify and respond to suspected or known security incidents; mitigate, to the extent practicable, harmful effects of security incidents that are known to the covered entity or business associate; and document security incidents and their outcomes. | Datadog Cloud SIEM identifies suspected incidents as signals, and Case Management documents each incident and its outcome. Workload Protection mitigates threats by terminating a process or container, or by blocking network traffic. App and API Protection in **Blocking** mode blocks detected attacks and generates an audit log for each one. |

### 164.312: Technical safeguards

| HIPAA requirement | Datadog capabilities |
|---|---|
| **164.312(b):** Standard: Audit controls. Implement hardware, software, and/or procedural mechanisms that record and examine activity in information systems that contain or use electronic protected health information. | Datadog Cloud SIEM examines activity in the log sources from systems that contain ePHI. Workload Protection records file, process, and network activity on hosts and containers. |
| **164.312(c)(2):** Implementation specification: Mechanism to authenticate electronic protected health information (Addressable). Implement electronic mechanisms to corroborate that electronic protected health information has not been altered or destroyed in an unauthorized manner. | Datadog Workload Protection File Integrity Monitoring watches files and directories for changes, and generates a signal for each unauthorized change or deletion. Create agent rules for the paths that store ePHI. |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.hhs.gov/hipaa/for-professionals/security/index.html
[2]: /security/cloud_security_management/misconfigurations/
[3]: /security/cloud_security_management/misconfigurations/frameworks_and_benchmarks/supported_frameworks/
[4]: /security/sensitive_data_scanner/
[5]: /security/application_security/
[6]: /security/cloud_siem/
[7]: /security/workload_protection/
[8]: /security/cloud_security_management/vulnerabilities/
[9]: /security/automation_pipelines/
[10]: /data_security/hipaa_compliance/

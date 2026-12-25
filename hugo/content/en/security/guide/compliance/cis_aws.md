---
title: CIS AWS Foundations Benchmark Compliance Guide
description: Learn how Datadog security products produce evidence for the CIS AWS Foundations Benchmark v7.1.0.
further_reading:
- link: "/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks/supported_frameworks/"
  tag: "Documentation"
  text: "Supported frameworks and industry benchmarks"
- link: "/security/cloud_siem/guide/aws-config-guide-for-cloud-siem/"
  tag: "Guide"
  text: "AWS Configuration Guide for Cloud SIEM"
---

## Overview

The [CIS AWS Foundations Benchmark][1] from the Center for Internet Security (CIS) is a set of consensus recommendations for configuring AWS accounts securely. It covers identity and access management, storage, logging, monitoring, networking, and machine learning services, and many organizations use it as the baseline for their AWS security posture.

This guide covers CIS AWS Foundations Benchmark v7.1.0. Recommendation numbers in this guide follow v7.1.0 and differ in other versions.

Use this guide to find which Datadog security products produce evidence for each CIS AWS Foundations Benchmark recommendation, so you can show your auditor how your Datadog deployment supports your compliance.

**Note**: This guide describes how Datadog products support your CIS AWS Foundations Benchmark program. It does not replace a review by your auditor. Your organization is responsible for its own compliance.

## How Datadog helps

[Cloud Security Misconfigurations][2] includes a built-in CIS AWS Foundations Benchmark compliance framework. The framework maps out-of-the-box rules for AWS resources to CIS AWS recommendations. For the list of supported frameworks, see [Supported Frameworks and Industry Benchmarks][3].

[Cloud SIEM][4] can also help achieve and prove CIS AWS Foundations Benchmark compliance. It detects threats in your logs and automates the response with workflows.

The next section shows which CIS AWS recommendations Cloud SIEM supports.

## How the Datadog security platform applies to CIS AWS

### 5: Monitoring

Recommendations 5.1 to 5.15 in the Monitoring section ask you to monitor AWS CloudTrail for 15 types of events, such as use of the root account, IAM policy changes, and security group changes. Cloud Security Misconfigurations and Cloud SIEM cover different parts of this section:

- **Cloud Security Misconfigurations** checks that each AWS account has the monitoring that the benchmark describes: a multi-region CloudTrail trail that logs all management events to Amazon CloudWatch Logs, a metric filter for each event type, a CloudWatch alarm on that metric filter, and an Amazon SNS topic with at least one confirmed subscriber. The framework report shows a pass or fail result for each recommendation.
- **Cloud SIEM** analyzes the same CloudTrail events in Datadog. Its out-of-the-box detection rules generate signals for suspicious activity, so you can triage, investigate, and respond to each event, and keep a record of what happened.

To cover recommendations 5.1 to 5.15:

1. In each AWS account, create the CloudWatch metric filters and alarms that each recommendation requires. Each Cloud Security Misconfigurations rule includes the remediation steps.
2. [Forward CloudTrail logs][5] to Datadog, and enable Cloud SIEM.
3. Review the CIS AWS framework report for the result of each recommendation. Use Cloud SIEM signals and cases as evidence that you detect and act on these events.

| CIS AWS recommendation | Datadog capabilities |
|---|---|
| **5.1:** Ensure unauthorized API calls are monitored | Datadog Cloud SIEM detects unauthorized API calls in your CloudTrail logs. |
| **5.2:** Ensure management console sign-in without MFA is monitored | Cloud SIEM detects AWS Management Console sign-ins without multi-factor authentication (MFA). |
| **5.3:** Ensure usage of the 'root' account is monitored | Cloud SIEM detects use of the root account. |
| **5.4:** Ensure IAM policy changes are monitored | Cloud SIEM detects IAM policy changes. |
| **5.5:** Ensure CloudTrail configuration changes are monitored | Cloud SIEM detects CloudTrail configuration changes. |
| **5.6:** Ensure AWS Management Console authentication failures are monitored | Cloud SIEM detects AWS Management Console authentication failures. |
| **5.7:** Ensure disabling or scheduled deletion of customer created CMKs is monitored | Cloud SIEM detects when a customer managed key (CMK) is disabled or scheduled for deletion. |
| **5.8:** Ensure S3 bucket policy changes are monitored | Cloud SIEM detects Amazon S3 bucket policy changes. |
| **5.9:** Ensure AWS Config configuration changes are monitored | Cloud SIEM detects AWS Config configuration changes. |
| **5.10:** Ensure security group changes are monitored | Cloud SIEM detects security group changes. |
| **5.11:** Ensure Network Access Control Lists (NACL) changes are monitored | Cloud SIEM detects network ACL changes. |
| **5.12:** Ensure changes to network gateways are monitored | Cloud SIEM detects network gateway changes. |
| **5.13:** Ensure route table changes are monitored | Cloud SIEM detects route table changes. |
| **5.14:** Ensure VPC changes are monitored | Cloud SIEM detects VPC changes. |
| **5.15:** Ensure AWS Organizations changes are monitored | Cloud SIEM detects AWS Organizations changes. |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.cisecurity.org/benchmark/amazon_web_services/
[2]: /security/cloud_security_management/misconfigurations/
[3]: /security/cloud_security_management/misconfigurations/frameworks_and_benchmarks/supported_frameworks/
[4]: /security/cloud_siem/
[5]: /integrations/amazon_cloudtrail/

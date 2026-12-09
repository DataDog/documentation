---
title: Data Retention Periods
disable_sidebar: true
type: data_retention_periods
aliases:
  - /developers/faq/data-collection-resolution-retention/
  - /developers/guide/data-collection-resolution-retention
further_reading:
    - link: '/data_security/'
      tag: 'Documentation'
      text: 'Review the main categories of data submitted to Datadog'
algolia:
  tags: ['data retention']
filter_all: All
content: "The following table lists default data retention periods by data type and product. Optionally, search by keyword or description text to find the data type or product you're interested in. For collection interval and minimum resolution information, see [Datadog Data Collection and Resolution](/extend/guide/data-collection-resolution). Still need help? Contact [Datadog support](/help)."
attributes:
  - product: APM
    data_type: |
       - **Errors**: 15 days
       - **Indexed spans**: 15 or 30 days, determined by customer plan
       - **Services/resources statistics**: 30 days
       - **Viewed traces**: Retained for the duration of the account
  - product: App and API Protection
    data_type: |
       - **Security signals**: 15 months
       - **Spans**: 90 days
  - product: Audit Trail
    data_type: |
       - **Audit logs (Audit Trail enabled)**: 90 days
       - **Audit logs (Audit Trail disabled)**: 7 days
  - product: Bits Chat
    data_type: |
       - **Messages**: 15 months
  - product: Bits Code
    data_type: |
       - **Source Code**: 7 days
  - product: Bits Investigation
    data_type: |
       - **Investigations**: Retained for the duration of the account
  - product: Browser RUM
    data_type: |
       - **Session, View, Action, and Error Events**: 30 days
       - **Resource, Long Task, and Vitals Events**: 15 Days
       - **Profiles**: 14 days
  - product: Work Management
    data_type: |
       - **Cases**: Retained for the duration of the account
  - product: CD Visibility
    data_type: |
       - **Deployments**: 30 days
  - product: CI Pipeline Visibility
    data_type: |
       - **Pipelines, stages, jobs, setups, commands**: 15 months
  - product: Cloud Cost Management
    data_type: |
       - **Cost metrics**: 15 months
       - **Recommendations**: 90 days
  - product: Cloud Security
    data_type: |
       - **Open findings**: Retained while still detected
       - **Resolved vulnerabilities**: 30 days after the resource was last scanned
       - **Misconfigurations, identity risks, and attack paths**: 15 months
  - product: Cloud SIEM
    data_type: |
       - **Signals**: 15 months
       - **Detections, notifications, suppressions**: Retained for the duration of the account
  - product: Workload Protection
    data_type: |
       - **Events**: 90 days
       - **Security signals**: 15 months
  - product: Code Security SAST
    data_type: |
       - **Scans**: 15 months
  - product: Code Security IAST
    data_type: |
       - **Detected vulnerabilities**: 15 months
  - product: Container and Process Monitoring
    data_type: |
       - **Container metadata**: 2 hours
       - **Live processes and containers**: 36 hours
       - **YAML definitions**: 7 days
  - product: Continuous Profiler
    data_type: |
       - **Flame graphs, call graphs, and thread timelines**: 8 days
       - **Flame graphs exported to a notebook**: 1 year
       - **Individual profiles opened in the UI at least once**: 1 year
       - **Profile metrics**: 30 days
  - product: Continuous Testing
    data_type: |
       - **Batch results**: 2 months
       - **Test results**: 2 months
  - product: "Data Observability: Jobs Monitoring"
    data_type: |
       - **Job traces**: 90 days
  - product: Database Monitoring
    data_type: |
       - **Query samples**: 15 days
       - **Query metrics**: 15 months
  - product: Datadog App
    data_type: |
       - **Dashboards, Notebooks, Monitors**: Retained for the duration of the account
  - product: DORA Metrics
    data_type: |
       - **Deployments**: 2 years
  - product: Error Tracking
    data_type: |
       - **Error samples**: 30 days
       - **Issues**: 1 year after last activity
  - product: Event Management
    data_type: |
       - **Events**: 15 months
  - product: Incident Management
    data_type: |
       - **Incidents**: Retained for the duration of the account
  - product: Agent Observability
    data_type: |
       - **Production Traces and spans**: 15 (default), 30, 60, or 90 days, determined by customer plan
       - **Experiments Traces and spans**: 15 (default), 90, 180, 270, 365 days, determined by customer plan
       - **Datasets**: 3 years
  - product: Log Management
    data_type: |
       - **Logs**: Determined by customer plan
       - **Sensitive Data Scanner example logs**: 7 days
  - product: Metrics
    data_type: |
       - **Tags and values**: 15 months
  - product: Mobile App Testing
    data_type: |
       - **Test results (not displayed in UI)**: 2 months
       - **Test results (displayed in UI)**: 15 months
       - **Mobile application binaries**: Retained for the duration of the account
  - product: Mobile RUM
    data_type: |
       - **Session, View, Action, and Error Events**: 30 days
       - **Resource, Long Task, and Vitals Events**: 15 Days
       - **Profiles**: 14 days
  - product: Network Device Monitoring
    data_type: |
       - **NetFlow**: 15, 30, 60, or 90 days, determined by customer plan
       - **SNMP traps**: Determined by customer plan, default to 15 days
  - product: Cloud Network Monitoring
    data_type: |
       - **Network traffic**: 14 days
  - product: Network Path
    data_type: |
       - **Network Path Tests**: 30 days
  - product: Product Analytics
    data_type: |
       - **Events**: 15 months
       - **User Profiles**: 15 months, or 30 days if <a href="/product_analytics/guide/rum_and_product_analytics/#how-do-i-set-up-product-analytics">Product Analytics is not enabled</a>
  - product: Quality Gates
    data_type: |
       - **Gate evaluations**: 30 days
  - product: Reference Tables
    data_type: |
       - **Tables**: Retained for the duration of the account
  - product: Service Catalog
    data_type: |
       - **Service metadata**: Retained for the duration of the account
  - product: Service Level Objectives
    data_type: |
       - **SLO results**: 15 months
  - product: Session Replay
    data_type: |
       - **Replays (extension option in UI is unchecked)**: 30 days
       - **Replays (extension option in UI is checked)**: 15 months
  - product: Software Composition Analysis (SCA)
    data_type: |
       - **Detected vulnerabilities**: 15 months
  - product: Source Code Integration
    data_type: |
       - **Source Code**: 7 days
  - product: Synthetics
    data_type: |
       - **Test results**: 15 months
  - product: Test Visibility & Intelligent Test Runner
    data_type: |
       - **Tests**: 3 months
  - product: Workflow Automation
    data_type: |
       - **Workflows**: 30 days
---

### Further Reading

{{< partial name="whats-next/whats-next.html" >}}


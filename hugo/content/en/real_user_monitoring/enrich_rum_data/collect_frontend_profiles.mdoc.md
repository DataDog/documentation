---
title: Collect Frontend Profiles
description: "Use profiling with RUM to understand application performance issues affecting user experience."
content_filters:
  - trait_id: platform
    option_group_id: rum_sdk_profiling_options
    label: "SDK"
aliases:
  - /real_user_monitoring/correlate_with_other_telemetry/profiling/browser_profiling
  - /real_user_monitoring/correlate_with_other_telemetry/profiling/ios_profiling
  - /real_user_monitoring/correlate_with_other_telemetry/profiling/android_profiling
  - /real_user_monitoring/correlate_with_other_telemetry/profiling/
  - /real_user_monitoring/administer_and_extend_rum/correlate_with_other_telemetry/profiling/
further_reading:
  - link: "https://www.datadoghq.com/blog/real-user-monitoring-with-datadog/"
    tag: "Blog"
    text: "Real User Monitoring"
  - link: "https://www.datadoghq.com/blog/modern-frontend-monitoring/"
    tag: "Blog"
    text: "Start monitoring single-page applications"
  - link: "https://docs.datadoghq.com/real_user_monitoring/application_monitoring/android"
    tag: "Documentation"
    text: "Start monitoring Android applications"
  - link: "https://docs.datadoghq.com/real_user_monitoring/application_monitoring/ios"
    tag: "Documentation"
    text: "Start monitoring iOS applications"
  - link: "/tracing/"
    tag: "Documentation"
    text: "APM and Distributed Tracing"
---
## Overview

Datadog RUM supports profiling for browser, Electron, iOS, and Android applications. Use profiling data to identify performance bottlenecks, optimize slow code paths, and improve rendering performance at both the system and code level.

Datadog retains RUM profiling data for 14 days. For other data types, see [Data Retention Periods](/data_security/data_retention_periods/). RUM profiling is available on all Datadog sites.

Select your SDK for platform-specific instructions on collecting frontend profiles with RUM.

{% if equals($platform, "browser") %}
{% partial file="sdk/collect_frontend_profiles/browser.mdoc.md" /%}
{% /if %}

{% if equals($platform, "electron") %}
{% partial file="sdk/collect_frontend_profiles/electron.mdoc.md" /%}
{% /if %}

{% if equals($platform, "android") %}
{% partial file="sdk/collect_frontend_profiles/android.mdoc.md" /%}
{% /if %}

{% if equals($platform, "ios") %}
{% partial file="sdk/collect_frontend_profiles/ios.mdoc.md" /%}
{% /if %}


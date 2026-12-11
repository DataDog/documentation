---
title: Feature Flags
description: Learn about feature flags in Datadog.
further_reading:
- link: "https://www.datadoghq.com/blog/experiments"
  tag: "Blog"
  text: "Measure the business impact of every product change with Datadog Experiments"
- link: "https://www.datadoghq.com/blog/guardrail-metrics"
  tag: "Blog"
  text: "Make use of guardrail metrics and stop babysitting your releases"
- link: "/getting_started/feature_flags/"
  tag: "Documentation"
  text: "Getting started with Feature Flags"
- link: "/feature_flags/use_cases/"
  tag: "Documentation"
  text: "Feature Flags Use Cases"
- link: "/feature_flags/concepts/"
  tag: "Documentation"
  text: "Learn the core concepts of Feature Flags"
- link: "/feature_flags/client/"
  tag: "Documentation"
  text: "Set up Feature Flags for client-side applications"
- link: "/feature_flags/server/"
  tag: "Documentation"
  text: "Set up Feature Flags for server-side applications"
- link: "/feature_flags/implementation_patterns/"
  tag: "Documentation"
  text: "Explore Feature Flags implementation patterns"
- link: "/feature_flags/guide/migrate_from_launchdarkly"
  tag: "Guide"
  text: "Migrate Your Feature Flags from LaunchDarkly"
- link: "/feature_flags/guide/migrate_from_statsig"
  tag: "Guide"
  text: "Migrate Your Feature Flags from Statsig"
- link: "/feature_flags/guide/headless_cms"
  tag: "Guide"
  text: "Integrate Feature Flags with a Headless CMS"
---

## Overview

Datadog Feature Flags is Datadog's flag management product. You create flags in Datadog, deliver flag configuration to Datadog Feature Flags SDKs, and evaluate variants in your application through Datadog or OpenFeature APIs.

Datadog Feature Flags is built on the [OpenFeature standard](https://openfeature.dev/docs/reference/intro/), an open-source, vendor-neutral specification for feature flag APIs. If you're new to OpenFeature concepts like providers, evaluation context, and hooks, see the [OpenFeature concepts documentation](https://openfeature.dev/docs/category/concepts).

Feature flags enable you to toggle features on and off, conduct A/B/n testing, gradually roll out new functionality, and personalize user experiences without the need for extensive code deployments. With feature flags, you can empower your team to make dynamic changes, iterate rapidly, and deliver enhanced user experiences.

If your flags are managed by LaunchDarkly, Split, ConfigCat, or another provider and you only want Datadog to record evaluated variants in RUM, see [RUM Feature Flag Tracking](/real_user_monitoring/enrich_rum_data/track_feature_flags/) instead.

## How Feature Flags SDKs work

Use a client SDK when the flag is evaluated in a browser, mobile app, or game client. Use a server SDK when the flag is evaluated in a backend service. Both evaluate flags inside your application, so an individual flag evaluation does not make a network request. They differ in what configuration they download, when they request it, and what they keep when Datadog is unreachable.

| | Client SDKs | Server SDKs |
|---|---|---|
| Runs in | Browsers, mobile apps, and game clients | Backend services |
| Configuration received | Assignments that Datadog precomputes for one evaluation context, or targeting rules for browser rules-based evaluation | Targeting rules for the flags in the environment |
| Evaluation | Reads stored assignments by default; evaluates targeting rules locally with browser rules-based evaluation | Evaluates targeting rules against the evaluation context passed to each evaluation |
| Configuration requests | On initialization and context changes for precomputed assignments; controlled by the application for browser rules-based evaluation | Periodic polling, or delivery through the Datadog Agent |
| Used when Datadog is unreachable | Stored assignments, which some SDKs keep across application restarts | The last configuration in memory, which is not kept across process restarts |
| Details | [How client SDKs receive assignments][1] and [Client SDK caching][2] | [How server SDKs receive configuration][3] and [Server SDK caching][4] |
| Setup | [Client-Side Feature Flags][5] | [Server-Side Feature Flags][6] |

### Credentials at a glance

| Credential | Used by | Where it goes | Sensitive? |
| --- | --- | --- | --- |
| Client token | Browser, mobile, and game SDKs | Client application configuration | No — safe to ship in public client code |
| Application ID | Browser and RUM-backed client SDKs | Client application configuration | No — public identifier |
| API key | Server SDKs and the Datadog Agent | Application configuration for agentless delivery; Agent configuration for Remote Configuration | Yes — keep server-side only |

Do not put API keys in browser, mobile, or game applications.

### Evaluation context and bucketing

Evaluation context attributes are the flat string, number, and Boolean values that Datadog uses for targeting rules. Set a stable `targetingKey`, such as a user ID, session ID, or device ID, so percentage rollouts are consistent.

Percentage rollouts and traffic splits use deterministic bucketing based on the `targetingKey`. Other attributes determine which targeting rule applies, but they do not affect bucket assignment. A subject, such as a user or device, with the same `targetingKey` lands in the same bucket for a given flag configuration, so the subject receives the same variant on repeat evaluations.

Client and server SDKs assign the same variant to the same `targetingKey` when the same targeting rule applies. A flag evaluated in both a frontend and a backend returns consistent results for a subject.

Where bucketing happens depends on how the SDK evaluates flags:

- **Server SDKs and browser rules-based evaluation**: The SDK computes the bucket locally from the flag configuration and the evaluation context.
- **Precomputed client assignments**: Datadog computes the bucket when it generates assignments for the evaluation context.

See [Traffic Splitting and Randomization][7] and [Evaluation Context][8].

### Telemetry

Feature Flags telemetry includes exposure events, flag evaluation metrics, and optional RUM correlation depending on the SDK and configuration.

### Set up an SDK

Client SDKs
: [Android and Android TV][9], [Angular][10], [Dart and Flutter][11], [iOS and tvOS][12], [JavaScript][13], [React][14], [React Native][15], [Unity][16]. See [Client-Side Feature Flags][5] for platform-wide options.

Server SDKs
: [.NET][17], [Go][18], [Java][19], [Node.js][20], [PHP][21], [Python][22], [Ruby][23]. See [Server-Side Feature Flags][6] for minimum versions and shared setup.

## Automate feature flag events

Use [Feature Flags automations][24] to run workflows when flags are created, enabled, disabled, or archived, and when rollouts, approvals, or targeting rules change. For example, send a notification when a rollout pauses or a flag is disabled.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /feature_flags/client/#how-client-sdks-receive-assignments
[2]: /feature_flags/client/#client-sdk-caching
[3]: /feature_flags/server/#how-server-sdks-receive-configuration
[4]: /feature_flags/server/#server-sdk-caching
[5]: /feature_flags/client/
[6]: /feature_flags/server/
[7]: /feature_flags/concepts/traffic_splitting/
[8]: /feature_flags/concepts/evaluation_context/
[9]: /feature_flags/client/android/
[10]: /feature_flags/client/angular/
[11]: /feature_flags/client/flutter/
[12]: /feature_flags/client/ios/
[13]: /feature_flags/client/javascript/
[14]: /feature_flags/client/react/
[15]: /feature_flags/client/reactnative/
[16]: /feature_flags/client/unity/
[17]: /feature_flags/server/dotnet/
[18]: /feature_flags/server/go/
[19]: /feature_flags/server/java/
[20]: /feature_flags/server/nodejs/
[21]: /feature_flags/server/php/
[22]: /feature_flags/server/python/
[23]: /feature_flags/server/ruby/
[24]: /feature_flags/concepts/workflow_automation/

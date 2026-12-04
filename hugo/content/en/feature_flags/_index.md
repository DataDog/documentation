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

If your flags are managed by LaunchDarkly, Split, ConfigCat, or another provider and you only want Datadog to record evaluated variants in RUM, see [RUM Feature Flag Tracking](/real_user_monitoring/feature_flag_tracking/) instead.

## How Feature Flags SDKs work

Use a client SDK when the flag is evaluated in a browser, mobile app, or game client. Use a server SDK when the flag is evaluated in a backend service. Both implement OpenFeature and evaluate flags inside your application, so an individual flag evaluation does not make a network request. They differ in what configuration they download, when they request it, and what they keep when Datadog is unreachable.

| | Client SDKs | Server SDKs |
|---|---|---|
| Runs in | Browsers, mobile apps, and game clients | Backend services |
| Configuration received | Assignments that Datadog precomputes for one evaluation context. Browsers can also use rules-based evaluation. | Targeting rules for the flags in the environment |
| Evaluation | Reads the stored assignments | Evaluates targeting rules against the evaluation context passed to each evaluation |
| Configuration requests | When the application sets the first evaluation context and each time the context changes | Periodic polling, or delivery through the Datadog Agent |
| Setup | [Client-Side Feature Flags][3] | [Server-Side Feature Flags][4] |

### Credentials at a glance

| Credential | Used by | Where it goes | Sensitive? |
| --- | --- | --- | --- |
| Client token | Browser, mobile, and game SDKs | Client application configuration | No — safe to ship in public client code |
| Application ID | Browser and RUM-backed client SDKs | Client application configuration | No — public identifier |
| API key | Server SDKs and the Datadog Agent | Application configuration for agentless delivery; Agent configuration for Remote Configuration | Yes — keep server-side only |

Do not put API keys in browser, mobile, or game applications.

### How server SDKs receive configuration

Server SDKs download the targeting rules for the environment selected by `DD_ENV` and keep them in memory. The [configuration source][1] determines how the rules arrive:

Agentless delivery
: The default for new setups. The SDK polls the Datadog-managed content delivery network (CDN) over HTTPS with the API key configured in the application. By default, the SDK waits 30 seconds after each completed poll before starting the next one, so polls do not overlap. Requests include the last ETag, so unchanged configuration is not downloaded again. PHP requires `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless`. In PHP, the Datadog sidecar process polls for configuration and shares it with PHP worker processes on the same host.

Agent delivery
: Set `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config`. The Datadog Agent receives flag configuration through [Remote Configuration][5], and the SDK's Remote Configuration client polls the Agent, every 5 seconds by default.

To change polling, timeout, or endpoint settings, see the [Configure agentless delivery][6] section of the Server SDK Configuration Sources page.

Each evaluation runs the targeting rules in memory against the evaluation context passed to that evaluation. A single process can evaluate flags for many users, sessions, or requests without downloading additional configuration.

### How client SDKs receive assignments

By default, client SDKs use precomputed assignments. The SDK sends the evaluation context, including the `targetingKey` and other attributes, to Datadog. Datadog evaluates the flags for that context and returns the resulting assignments. The SDK stores the assignments, and evaluations read them locally.

A client SDK requests assignments in these cases:

- **Initialization**: When the application sets the first evaluation context, usually while initializing the provider.
- **Evaluation context changes**: Each time the application sets a new evaluation context, for example, when a user logs in or logs out.
- **Manual refresh (Dart and Flutter)**: When the application calls `refresh()` on the Flutter `DatadogProvider`. See [Dart and Flutter Feature Flags][7].

Client SDKs do not poll for flag changes. A change made in Datadog reaches a client application the next time the SDK requests assignments.

#### Rules-based evaluation in browsers

Browser applications that change evaluation context often can use `DatadogCoreProvider` from `@datadog/openfeature-browser/rules-based`, version 2.0.0 or later. The application fetches the targeting rules and supplies them to the provider. The provider then evaluates the rules locally, including after context changes, without requesting new assignments. It does not poll, and the application controls when to refresh the rules.

Rules-based evaluation requires the **client rules delivery** organization setting, which is disabled by default. Anyone using the browser can inspect the targeting rules delivered to it, so keep sensitive values and authorization decisions on the server. See [Browser Rules-Based Evaluation][8] for setup, refresh, and tracking options.

### Caching and behavior when Datadog is unreachable

#### Server SDK caching

- Server SDKs keep flag configuration in memory and do not write it to disk.
- If a poll fails because of a network error, an error response, or an invalid payload, the SDK keeps evaluating with the last accepted configuration.
- Before the SDK receives its first configuration, evaluations return the default value passed in your code with the `PROVIDER_NOT_READY` error code. This also applies after a process restart while Datadog is unreachable.
- Provider initialization can wait for the first configuration. The wait time and how a timeout is reported differ by language. See the [language setup guide][4].

For Agent delivery, see the [Agent availability][9] section of the Server SDK Configuration Sources page.

#### Client SDK caching

Client SDKs keep assignments for the current evaluation context, so evaluations continue to work without network access after the SDK receives assignments. Because client SDKs do not poll, a Datadog outage does not affect evaluations until the SDK requests new assignments.

Some client SDKs also store assignments across application restarts:

| SDK | Stores assignments across restarts |
|---|---|
| JavaScript, React, and Angular (`@datadog/openfeature-browser`) | Yes, in the browser's IndexedDB, for each client token and evaluation context. If IndexedDB is unavailable, assignments are kept in memory only. |
| Android | Yes, on the device, for each client. |
| iOS | Yes, on the device, for each client. Stored assignments are used when the evaluation context matches. |
| Dart and Flutter (`DatadogProvider`) | Only when the application provides a `store`. See [Last-known assignment storage][10]. |
| Unity | No. Assignments are kept in memory only. |

If a request for assignments fails, the result depends on what the SDK has:

- **No assignments are available**, for example, on first launch without network access: evaluations return the default value passed in your code.
- **Assignments are available**: The SDK continues to use them and reports a stale or error state. Whether an SDK keeps using assignments from a previous evaluation context after a failed context change differs by SDK.

To handle these states in your application, see the provider state or event section of your [platform's setup guide][3].

### Evaluation context and bucketing

Evaluation context attributes are the flat string, number, and Boolean values that Datadog uses for targeting rules. Set a stable `targetingKey`, such as a user ID, session ID, or device ID, so percentage rollouts are consistent.

Percentage rollouts and traffic splits use deterministic bucketing based on the `targetingKey`. Other attributes determine which targeting rule applies, but they do not affect bucket assignment. A subject with the same `targetingKey` lands in the same bucket for a given flag configuration, so the subject receives the same variant on repeat evaluations.

Client and server SDKs assign the same variant to the same `targetingKey` when the same targeting rule applies. A flag evaluated in both a frontend and a backend returns consistent results for a subject.

Where bucketing happens depends on how the SDK evaluates flags:

- **Server SDKs and browser rules-based evaluation**: The SDK computes the bucket locally from the flag configuration and the evaluation context.
- **Precomputed client assignments**: Datadog computes the bucket when it generates assignments for the evaluation context.

See [Traffic Splitting and Randomization][11] and [Evaluation Context][12].

### Telemetry

Feature Flags telemetry includes exposure events, flag evaluation metrics, and optional RUM correlation depending on the SDK and configuration.

### Set up an SDK

Client SDKs
: [Android and Android TV][13], [Angular][14], [Dart and Flutter][7], [iOS and tvOS][15], [JavaScript][16], [React][17], [React Native][18], [Unity][19]. See [Client-Side Feature Flags][3] for platform-wide options.

Server SDKs
: [.NET][20], [Go][21], [Java][22], [Node.js][23], [PHP][24], [Python][25], [Ruby][26]. See [Server-Side Feature Flags][4] for minimum versions and shared setup.

## Automate feature flag events

Use [Feature Flags automations][2] to run workflows when flags are created, enabled, disabled, or archived, and when rollouts, approvals, or targeting rules change. For example, send a notification when a rollout pauses or a flag is disabled.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /feature_flags/concepts/configuration_sources/
[2]: /feature_flags/concepts/workflow_automation/
[3]: /feature_flags/client/
[4]: /feature_flags/server/
[5]: /remote_configuration/
[6]: /feature_flags/concepts/configuration_sources/#configure-agentless-delivery
[7]: /feature_flags/client/flutter/
[8]: /feature_flags/implementation_patterns/browser_rules_based_evaluation/
[9]: /feature_flags/concepts/configuration_sources/#agent-availability
[10]: /feature_flags/client/flutter/#last-known-assignment-storage
[11]: /feature_flags/concepts/traffic_splitting/
[12]: /feature_flags/concepts/evaluation_context/
[13]: /feature_flags/client/android/
[14]: /feature_flags/client/angular/
[15]: /feature_flags/client/ios/
[16]: /feature_flags/client/javascript/
[17]: /feature_flags/client/react/
[18]: /feature_flags/client/reactnative/
[19]: /feature_flags/client/unity/
[20]: /feature_flags/server/dotnet/
[21]: /feature_flags/server/go/
[22]: /feature_flags/server/java/
[23]: /feature_flags/server/nodejs/
[24]: /feature_flags/server/php/
[25]: /feature_flags/server/python/
[26]: /feature_flags/server/ruby/

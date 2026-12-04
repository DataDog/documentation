---
title: Feature Flags SDKs
description: Learn how Datadog Feature Flags client and server SDKs receive flag configuration, evaluate flags, and behave when Datadog is unreachable.
further_reading:
- link: "/feature_flags/client/"
  tag: "Documentation"
  text: "Client-Side Feature Flags"
- link: "/feature_flags/server/"
  tag: "Documentation"
  text: "Server-Side Feature Flags"
- link: "/feature_flags/concepts/configuration_sources/"
  tag: "Concept"
  text: "Server SDK Configuration Sources"
- link: "/feature_flags/implementation_patterns/browser_rules_based_evaluation/"
  tag: "Documentation"
  text: "Browser Rules-Based Evaluation"
- link: "/feature_flags/concepts/traffic_splitting/"
  tag: "Concept"
  text: "Traffic Splitting and Randomization"
---

## Overview

Datadog Feature Flags provides client SDKs and server SDKs. Both implement the [OpenFeature standard][1] and evaluate flags inside your application, so an individual flag evaluation does not make a network request. They differ in what configuration they download, when they request it, and what they keep when Datadog is unreachable.

| | Client SDKs | Server SDKs |
|---|---|---|
| Runs in | Browsers, mobile apps, and game clients | Backend services |
| Credential | [Client token][2] | [API key][3] |
| Configuration received | Assignments that Datadog precomputes for one evaluation context. Browsers can also use rules-based evaluation. | Targeting rules for the flags in the environment |
| Evaluation | Reads the stored assignments | Evaluates targeting rules against the evaluation context passed to each evaluation |
| Configuration requests | When the application sets the first evaluation context and each time the context changes | Periodic polling, or delivery through the Datadog Agent |
| Setup | [Client-Side Feature Flags][4] | [Server-Side Feature Flags][5] |

## Server SDKs

### How server SDKs receive configuration

Server SDKs download the targeting rules for the environment selected by `DD_ENV` and keep them in memory. The [configuration source][6] determines how the rules arrive:

Agentless delivery
: The default for new setups. The SDK polls the Datadog-managed content delivery network (CDN) over HTTPS with the API key configured in the application. By default, the SDK waits 30 seconds after each completed poll before starting the next one, so polls do not overlap. Requests include the last ETag, so unchanged configuration is not downloaded again. PHP requires `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless`. In PHP, the Datadog sidecar process polls for configuration and shares it with PHP worker processes on the same host.

Agent delivery
: Set `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config`. The Datadog Agent receives flag configuration through [Remote Configuration][7], and the SDK's Remote Configuration client polls the Agent, every 5 seconds by default.

To change polling, timeout, or endpoint settings, see [Configure agentless delivery][8].

### How server SDKs evaluate flags

Each evaluation runs the targeting rules in memory against the evaluation context passed to that evaluation. A single process can evaluate flags for many users, sessions, or requests without downloading additional configuration.

## Client SDKs

### Precomputed assignments

By default, client SDKs use precomputed assignments. The SDK sends the evaluation context, including the `targetingKey` and other attributes, to Datadog. Datadog evaluates the flags for that context and returns the resulting assignments. The SDK stores the assignments, and evaluations read them locally.

A client SDK requests assignments in these cases:

- **Initialization**: When the application sets the first evaluation context, usually while initializing the provider.
- **Evaluation context changes**: Each time the application sets a new evaluation context, for example, when a user logs in or logs out.
- **Manual refresh (Dart and Flutter)**: When the application calls `refresh()` on the Flutter `DatadogProvider`. See [Dart and Flutter Feature Flags][9].

Client SDKs do not poll for flag changes. A change made in Datadog reaches a client application the next time the SDK requests assignments.

### Rules-based evaluation in browsers

Browser applications that change evaluation context often can use `DatadogCoreProvider` from `@datadog/openfeature-browser/rules-based`, version 2.0.0 or later. The application fetches the targeting rules and supplies them to the provider. The provider then evaluates the rules locally, including after context changes, without requesting new assignments. It does not poll, and the application controls when to refresh the rules.

Rules-based evaluation requires an organization setting that is disabled by default. Configuration delivered to a browser is inspectable. See [Browser Rules-Based Evaluation][10] for setup, refresh, and tracking options.

## Caching and behavior when Datadog is unreachable

### Server SDKs

- Server SDKs keep flag configuration in memory and do not write it to disk.
- If a poll fails because of a network error, an error response, or an invalid payload, the SDK keeps evaluating with the last accepted configuration.
- Before the SDK receives its first configuration, evaluations return the default value passed in your code with the `PROVIDER_NOT_READY` error code. This also applies after a process restart while Datadog is unreachable.
- Provider initialization can wait for the first configuration. The wait time and how a timeout is reported differ by language. See the [language setup guide][5].

For Agent delivery, see [Agent availability][11].

### Client SDKs

Client SDKs keep assignments for the current evaluation context, so evaluations continue to work without network access after the SDK receives assignments. Because client SDKs do not poll, a Datadog outage does not affect evaluations until the SDK requests new assignments.

Some client SDKs also store assignments across application restarts:

| SDK | Stores assignments across restarts |
|---|---|
| JavaScript, React, and Angular (`@datadog/openfeature-browser`) | Yes, in the browser's IndexedDB, for each client token and evaluation context. If IndexedDB is unavailable, assignments are kept in memory only. |
| Android | Yes, on the device, for each client. |
| iOS | Yes, on the device, for each client. Stored assignments are used when the evaluation context matches. |
| Dart and Flutter (`DatadogProvider`) | Only when the application provides a `store`. See [Last-known assignment storage][12]. |
| Unity | No. Assignments are kept in memory only. |

If a request for assignments fails, the result depends on what the SDK has:

- **No assignments are available**, for example, on first launch without network access: evaluations return the default value passed in your code.
- **Assignments are available**: The SDK continues to use them and reports a stale or error state. Whether an SDK keeps using assignments from a previous evaluation context after a failed context change differs by SDK.

To handle these states in your application, see the provider state or event section of your [platform's setup guide][4].

## Deterministic bucketing

Percentage rollouts and traffic splits use deterministic bucketing. A subject with the same `targetingKey` lands in the same bucket for a given flag configuration, so the subject receives the same variant on repeat evaluations. Use a stable value, such as a user ID or device ID, for the `targetingKey`.

Where bucketing happens depends on how the SDK evaluates flags:

- **Server SDKs and browser rules-based evaluation**: The SDK computes the bucket locally from the flag configuration and the evaluation context.
- **Precomputed client assignments**: Datadog computes the bucket when it generates assignments for the evaluation context.

See [Traffic Splitting and Randomization][13] and [Evaluation Context][14].

## Set up an SDK

Client SDKs
: [Android and Android TV][15], [Angular][16], [Dart and Flutter][9], [iOS and tvOS][17], [JavaScript][18], [React][19], [React Native][20], [Unity][21]. See [Client-Side Feature Flags][4] for platform-wide options.

Server SDKs
: [.NET][22], [Go][23], [Java][24], [Node.js][25], [PHP][26], [Python][27], [Ruby][28]. See [Server-Side Feature Flags][5] for minimum versions and shared setup.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/docs/reference/intro/
[2]: /account_management/api-app-keys/#client-tokens
[3]: /account_management/api-app-keys/#api-keys
[4]: /feature_flags/client/
[5]: /feature_flags/server/
[6]: /feature_flags/concepts/configuration_sources/
[7]: /remote_configuration/
[8]: /feature_flags/concepts/configuration_sources/#configure-agentless-delivery
[9]: /feature_flags/client/flutter/
[10]: /feature_flags/implementation_patterns/browser_rules_based_evaluation/
[11]: /feature_flags/concepts/configuration_sources/#agent-availability
[12]: /feature_flags/client/flutter/#last-known-assignment-storage
[13]: /feature_flags/concepts/traffic_splitting/
[14]: /feature_flags/concepts/evaluation_context/
[15]: /feature_flags/client/android/
[16]: /feature_flags/client/angular/
[17]: /feature_flags/client/ios/
[18]: /feature_flags/client/javascript/
[19]: /feature_flags/client/react/
[20]: /feature_flags/client/reactnative/
[21]: /feature_flags/client/unity/
[22]: /feature_flags/server/dotnet/
[23]: /feature_flags/server/go/
[24]: /feature_flags/server/java/
[25]: /feature_flags/server/nodejs/
[26]: /feature_flags/server/php/
[27]: /feature_flags/server/python/
[28]: /feature_flags/server/ruby/

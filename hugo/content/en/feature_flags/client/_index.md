---
title: Client-Side Feature Flags
description: Set up Datadog Feature Flags for client-side applications.
aliases:
  - /feature_flags/setup/
further_reading:
- link: "/feature_flags/"
  tag: "Documentation"
  text: "Learn about Feature Flags"
- link: "/getting_started/feature_flags/"
  tag: "Documentation"
  text: "Getting Started with Feature Flags"
- link: "feature_flags/server/"
  tag: "Documentation"
  text: "Server-Side Feature Flags"
- link: "/feature_flags/#how-feature-flags-sdks-work"
  tag: "Documentation"
  text: "How Feature Flags SDKs work"
---

## Overview

Set up Datadog Feature Flags for your applications. Follow the platform-specific guides below to integrate feature flags into your application and start collecting feature flag data:

Datadog Feature Flags is built on the [OpenFeature standard](https://openfeature.dev/docs/reference/intro/), an open source, vendor-neutral specification for feature flag APIs. If you're new to OpenFeature concepts like providers, evaluation context, and hooks, see the [OpenFeature concepts documentation](https://openfeature.dev/docs/category/concepts).

To compare client and server SDKs, or to learn about shared concepts such as evaluation context and bucketing, see the [How Feature Flags SDKs work][7] section of the Feature Flags overview.

If Datadog is temporarily unable to serve fresh flag configuration, the Datadog CDN returns the most recent cached flag assignments instead of an error, so SDK initialization and evaluation context updates continue to succeed. Flag changes you saved recently might not appear until configuration delivery refreshes successfully. A configuration request can still fail when no cached assignments are available for it.

{{< card-grid card_width="200px">}}
  {{< image-card href="/feature_flags/client/android/" src="integrations_logos/android_large.svg" alt="Android" >}}
  {{< image-card href="/feature_flags/client/android/" src="integrations_logos/android_tv_large.svg" alt="Android TV" >}}
  {{< image-card href="/feature_flags/client/angular/" src="integrations_logos/angular_large.svg" alt="Angular" >}}
  {{< image-card href="/feature_flags/client/flutter/" src="integrations_logos/flutter_large.svg" alt="Dart and Flutter" >}}
  {{< image-card href="/feature_flags/client/ios/" src="integrations_logos/ios_large.svg" alt="iOS" >}}
  {{< image-card href="/feature_flags/client/javascript/" src="integrations_logos/javascript_large.svg" alt="JavaScript" >}}
  {{< image-card href="/feature_flags/client/react/" src="integrations_logos/react_large.svg" alt="React" >}}
  {{< image-card href="/feature_flags/client/reactnative/" src="integrations_logos/react-native_large.svg" alt="React Native" >}}
  {{< image-card href="/feature_flags/client/ios/" src="integrations_logos/tv_os_large.svg" alt="tvOS" >}}
  {{< image-card href="/feature_flags/client/unity/" src="integrations_logos/rum-unity_large.svg" alt="Unity" >}}
{{< /card-grid >}}

The JavaScript SDK, `@datadog/openfeature-browser`, supports [flag key obfuscation][2] for precomputed assignments in version `2.1.0` or later. No additional provider configuration is required.

To protect flag assignments from response tampering, the JavaScript (browser) SDK can verify that each response comes from Datadog and was not changed or replayed. This feature, response signing, is in Preview. See [Verify Flag Responses with Response Signing][5].

## How client SDKs receive assignments

By default, client SDKs use precomputed assignments. The SDK sends the evaluation context, including the `targetingKey` and other attributes, to Datadog. Datadog evaluates the flags for that context and returns the resulting assignments. The SDK stores the assignments, and evaluations read them locally.

A client SDK requests assignments in the following cases:

- **Initialization**: When the application sets the first evaluation context, usually while initializing the provider.
- **Evaluation context changes**: Each time the application sets a new evaluation context, for example, when a user logs in or logs out.
- **Manual refresh (Dart and Flutter)**: When the application calls `refresh()` on the Flutter `DatadogProvider`. See [Dart and Flutter Feature Flags][8].

Client SDKs do not poll for flag changes. A change made in Datadog reaches a client application the next time the SDK requests assignments.

### Rules-based evaluation in browsers

Browser applications that frequently change evaluation context can use `DatadogCoreProvider` from `@datadog/openfeature-browser/rules-based`, version 2.0.0 or later. The application fetches the targeting rules and supplies them to the provider. The provider then evaluates the rules locally, including after context changes, without requesting new assignments. It does not poll, and the application controls when to refresh the rules.

Rules-based evaluation requires the **Allow local rule evaluation in client SDKs** organization setting in **Feature Flags** > **Settings** > **Flag Delivery**. This setting is disabled by default. Anyone using the browser can inspect the targeting rules delivered to it, so keep sensitive values and authorization decisions on the server. See [Browser Rules-Based Evaluation][1] for setup, refresh, and tracking options.

## Client SDK caching

By default, client SDKs keep assignments for the current evaluation context, so evaluations continue to work without network access after the SDK receives assignments. Because client SDKs do not poll, evaluations are not affected when Datadog is unreachable until the SDK requests new assignments.

In `@datadog/openfeature-browser` 2.5.0 or later, the optional `expireAfter` provider setting limits how long assignments stay usable. Assignments expire based on their age, even if the SDK makes no other request. After they expire, evaluations return the default value passed in your code until the SDK receives new assignments. This limit is disabled by default. See [Limit the age of flags][11].

Whether assignments persist after the application restarts depends on the SDK:

| SDK | Keeps assignments after a restart |
|---|---|
| JavaScript, React, and Angular (`@datadog/openfeature-browser`) | Yes, in the browser's IndexedDB, for each client token and evaluation context. If IndexedDB is unavailable, assignments are kept in memory only. |
| Android | Yes, on the device, for each named `FlagsClient` instance. |
| iOS | Yes, on the device, for each named `FlagsClient` instance. Stored assignments are used when the evaluation context matches. |
| Dart and Flutter (`DatadogProvider`) | Only when the application provides a `store`. See [Last-known assignment storage][9]. |
| Unity | No. Assignments are kept in memory only. |

If a request for assignments fails, the result depends on what the SDK has:

- **No assignments are available**: Evaluations return the default value passed in your code. For example, this happens on first launch without network access.
- **Assignments are available**: The SDK can continue to use them and report a stale or error state. With some settings, such as [strict context switching][10] in Dart and Flutter, evaluations instead return the default value after a failed refresh. SDKs also differ in whether they keep using assignments from the previous evaluation context after a failed context change.

To handle these states in your application, see the provider state or events section of your platform's setup guide in the [Overview](#overview) section.

## Opt out individual users or devices

Flag evaluation opt-out and experimentation opt-out control different behaviors for a subject, such as a user or device. See [Flag Evaluation and Experimentation Opt-Out][3] for the shared concepts and SDK support considerations.

## Authorize assignment downloads

Use [subject authorization][12] to restrict feature flag assignment downloads to authenticated users or accounts.

## Telemetry options by platform

The web, mobile, and Unity providers expose similar telemetry controls with platform-specific option names. The following Boolean options default to `true`; set an option to `false` to disable its behavior. Flutter OpenFeature RUM association requires an explicit hook.

The web options below apply to `DatadogProvider`, the recommended browser provider. The advanced `DatadogCoreProvider` does not enable telemetry automatically. Applications using it explicitly register tracking hooks and manage their life cycle. See [Browser Rules-Based Evaluation][1].

<div class="alert alert-info">The iOS OpenFeature bridge (<a href="https://github.com/DataDog/dd-openfeature-provider-swift">dd-openfeature-provider-swift</a>) is available for use as a pre-1.0 package. Until it reaches 1.0, version updates may include breaking changes. For the most stable iOS API surface, use the <code>FlagsClient</code> API directly.</div>

### Send exposure events

Default: `true`. Set to `false` to disable.

- **Web** (`@datadog/openfeature-browser`): `trackExposures` (version 2.3.0 and later). Earlier versions use `enableExposureLogging`, which is deprecated.
- **Android** (`dd-sdk-android-flags`): `trackExposures`
- **Dart and Flutter** (`datadog_flags`, `datadog_flags_flutter`): `trackExposures`
- **iOS** (`DatadogFlags`): `trackExposures`
- **React Native**: `trackExposures`
- **Unity**: `trackExposures`

### Send aggregated flag evaluation telemetry

Default: `true`. Set to `false` to disable.

- **Web** (`@datadog/openfeature-browser`): `enableFlagEvaluationTracking`
- **Android** (`dd-sdk-android-flags`): `trackEvaluations`
- **Dart and Flutter** (`datadog_flags`, `datadog_flags_flutter`): `trackEvaluations`
- **iOS** (`DatadogFlags`): `trackEvaluations`
- **React Native**: Not exposed
- **Unity**: `trackEvaluations`

### Attach evaluations to RUM

The Boolean options default to `true`. Set to `false` to disable. For Flutter OpenFeature, register the RUM hook explicitly.

- **Web** (`@datadog/openfeature-browser`): `enableRumFeatureFlagTracking`
- **Android** (`dd-sdk-android-flags`): `rumIntegrationEnabled`
- **Flutter** (`datadog_flags_flutter`): Register `DatadogRumHook` with the OpenFeature API. Omit the hook to disable RUM association. The legacy plugin uses `rumIntegrationEnabled`. See [Dart and Flutter setup][4].
- **iOS** (`DatadogFlags`): `rumIntegrationEnabled`
- **React Native**: `rumIntegrationEnabled`
- **Unity**: Not exposed

## Testing with in-memory providers

Datadog supports these testing approaches:

- **Integration tests**: Point `DatadogProvider` at a dedicated test environment and control flag values from the Datadog UI. This exercises the real provider end-to-end, including the CDN-delivered flag assignments.
- **Unit tests**: Swap `DatadogProvider` for OpenFeature's standard `InMemoryProvider` (or an equivalent test stub, where no in-memory provider is available in the language) and set flag values directly in test code. This keeps tests hermetic and offline.

This section covers the in-memory approach. Because the OpenFeature API is designed to make providers swappable at runtime, your application code does not change—only the provider registered during test setup.

A typical test follows this pattern:

1. Build a map of flag keys to variants in your test setup.
2. Register an `InMemoryProvider` with that map through the OpenFeature API.
3. Call the OpenFeature client in the units being tested. The `InMemoryProvider` returns the flag assignments configured at test setup.
4. Reset the provider in test teardown to avoid cross-test state leakage.

See your platform's SDK page (select from the top of this page) for a concrete test example.

## Context attribute requirements

<div class="alert alert-warning">
Evaluation context attributes must be flat primitive values (strings, numbers, Booleans). Nested objects and arrays are <strong>not supported</strong>. Depending on the SDK, they can cause flag assignment requests to fail or exposure events to be silently dropped.
</div>

Datadog also limits the number of attributes, string value length, and event size. See [Attribute limits][6].

Use flat attributes in your evaluation context:

{{< code-block lang="javascript" >}}
const evaluationContext = {
  targetingKey: 'user-123',
  userId: 'user-123',
  tier: 'premium',
  age: 25
};

await OpenFeature.setProviderAndWait(provider, evaluationContext);
{{< /code-block >}}

Avoid nested objects and arrays:

{{< code-block lang="javascript" >}}
// These attributes will cause exposure events to be dropped
const evaluationContext = {
  targetingKey: 'user-123',
  user: { id: 'user-123' },        // nested object - NOT SUPPORTED
  features: ['beta', 'analytics']  // array - NOT SUPPORTED
};
{{< /code-block >}}

## Further reading

For percentage-based rollouts and deterministic bucketing, see [Traffic Splitting and Randomization](/feature_flags/concepts/traffic_splitting/).

{{< partial name="whats-next/whats-next.html" >}}

[1]: /feature_flags/implementation_patterns/browser_rules_based_evaluation/
[2]: /feature_flags/concepts/flag_key_obfuscation/
[3]: /feature_flags/concepts/opt_out/
[4]: /feature_flags/client/flutter/#flutter-integrated-setup
[5]: /feature_flags/guide/prevent_response_tampering/
[6]: /feature_flags/concepts/evaluation_context/#attribute-limits
[7]: /feature_flags/#how-feature-flags-sdks-work
[8]: /feature_flags/client/flutter/
[9]: /feature_flags/client/flutter/#last-known-assignment-storage
[10]: /feature_flags/client/flutter/#strict-context-switching
[11]: /feature_flags/client/javascript/#limit-the-age-of-flags
[12]: /feature_flags/concepts/subject_authorization/

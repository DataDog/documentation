---
title: Android and Android TV Feature Flags
description: Set up Datadog Feature Flags for Android and Android TV applications using the OpenFeature standard API.
aliases:
  - /feature_flags/setup/android/
further_reading:
- link: "/feature_flags/client/"
  tag: "Documentation"
  text: "Client-Side Feature Flags"
- link: "https://openfeature.dev/docs/reference/technologies/client/kotlin/"
  tag: "External"
  text: "OpenFeature Kotlin SDK"
- link: "/real_user_monitoring/android/"
  tag: "Documentation"
  text: "Android and Android TV Monitoring"
- link: "/feature_flags/guide/proxy_sdk_traffic/"
  tag: "Guide"
  text: "Proxy Feature Flag SDK Traffic"
---

## Overview

This page describes how to instrument your Android or Android TV application with the Datadog Feature Flags SDK. Datadog feature flags provide a unified way to remotely control feature availability in your app, experiment safely, and deliver new experiences with confidence.

The Datadog Feature Flags SDK for Android is built on [OpenFeature][1], an open standard for feature flag management. This guide explains how to install the SDK, configure the Datadog provider, and evaluate flags in your application.

<div class="alert alert-info">For most applications, the OpenFeature API is the recommended approach. If you need multiple independent evaluation contexts in the same application, see <a href="#direct-flagsclient-integration-advanced">Direct FlagsClient Integration</a>.</div>

## Getting started

Here's a minimal example to get feature flags working in your Android app:

```kotlin
// 1. Add dependencies (see Installation section)

// 2. Initialize the Datadog Android SDK (in Application.onCreate)
val configuration = Configuration.Builder(
    clientToken = "<CLIENT_TOKEN>",
    env = "<ENV_NAME>",
    variant = "<APP_VARIANT_NAME>"
)
    .useSite(DatadogSite.{{< region-param key="dd_site_name" code="true" >}})
    .build()
Datadog.initialize(this, configuration, TrackingConsent.GRANTED)

// 3. Enable Feature Flags with a bounded initialization timeout
Flags.enable(
    FlagsConfiguration.Builder()
        .initializationTimeout(2_000L)
        .build()
)

// 4. Create and set up the OpenFeature provider
val provider = FlagsClient.Builder().build().asOpenFeatureProvider()
OpenFeatureAPI.setProviderAndWait(provider)

// 5. Set evaluation context (who is the user)
OpenFeatureAPI.setEvaluationContext(
    ImmutableContext(
        targetingKey = "user-123",
        attributes = mapOf("tier" to Value.String("premium"))
    )
)

// 6. Evaluate flags anywhere in your app
val client = OpenFeatureAPI.getClient()
val isEnabled = client.getBooleanValue("my-feature", false)
```

The rest of this guide explains each step in detail.

## Installation

Add the Datadog Feature Flags SDK and OpenFeature Provider as Gradle dependencies in your application module's `build.gradle` file:

{{< code-block lang="groovy" filename="build.gradle" >}}
dependencies {
    implementation "com.datadoghq:dd-sdk-android-flags:<latest-version>"
    implementation "com.datadoghq:dd-sdk-android-flags-openfeature:<latest-version>"

    // Recommended: RUM integration drives analysis and enriches RUM session data
    implementation "com.datadoghq:dd-sdk-android-rum:<latest-version>"
}
{{< /code-block >}}

## Initialize the SDK

Initialize Datadog as early as possible in your app lifecycle—typically in your `Application` class's `onCreate()` method. This helps ensure all feature flag evaluations and telemetry are captured correctly. To create a client token, see [Client tokens][2].

```kotlin
val configuration = Configuration.Builder(
    clientToken = "<CLIENT_TOKEN>",
    env = "<ENV_NAME>",
    variant = "<APP_VARIANT_NAME>"
)
    .useSite(DatadogSite.{{< region-param key="dd_site_name" code="true" >}})
    .build()

Datadog.initialize(this, configuration, TrackingConsent.GRANTED)
```

## Enable flags

After initializing Datadog, enable `Flags` to attach it to the current Datadog Android SDK instance and prepare for provider creation and flag evaluation:

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.Flags
Flags.enable()
{{< /code-block >}}

You can also pass a configuration object; see [Advanced configuration](#advanced-configuration).

## Create and configure the provider

Create a `FlagsClient` and convert it to an OpenFeature provider using the `asOpenFeatureProvider()` extension. Do this once during app startup:

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.openfeature.asOpenFeatureProvider
import dev.openfeature.kotlin.sdk.OpenFeatureAPI

// Create and configure the provider
val provider = FlagsClient.Builder().build().asOpenFeatureProvider()

// Set it as the OpenFeature provider
OpenFeatureAPI.setProviderAndWait(provider)
{{< /code-block >}}

<div class="alert alert-info">The OpenFeature provider wraps a Datadog <code>FlagsClient</code> internally. This is an implementation detail—once set up, you interact exclusively through the standard OpenFeature API. One exception: with response signing, fetch again through the <code>FlagsClient</code>. See <a href="#fetch-again-before-expiry">Fetch again before expiry</a>.</div>

<div class="alert alert-warning">The OpenFeature Kotlin SDK uses a single global provider and evaluation context. If you need multiple independent evaluation contexts in the same app (for example, for different users in a multi-user app), see <a href="#direct-flagsclient-integration-advanced">Direct FlagsClient Integration</a>.</div>

## Set the evaluation context

Define who or what the flag evaluation applies to using an `ImmutableContext`. The evaluation context includes user or session information used to determine which flag variations should be returned. Set this before evaluating flags to help ensure proper targeting.

<div class="alert alert-warning">Datadog Feature Flags requires evaluation context attributes to be flat primitive values: strings, numbers, and Booleans. Do not pass nested objects or arrays; they are not supported and can cause exposure data to be dropped.</div>

{{< code-block lang="kotlin" >}}
import dev.openfeature.kotlin.sdk.ImmutableContext
import dev.openfeature.kotlin.sdk.Value

OpenFeatureAPI.setEvaluationContext(
    ImmutableContext(
        targetingKey = "user-123",
        attributes = mapOf(
            "email" to Value.String("user@example.com"),
            "tier" to Value.String("premium")
        )
    )
)
{{< /code-block >}}

<div class="alert alert-info">OpenFeature attributes must use flat <code>Value</code> primitives such as <code>Value.String()</code>, <code>Value.Integer()</code>, <code>Value.Double()</code>, or <code>Value.Boolean()</code>. The targeting key should be consistent for the same user to help ensure consistent flag evaluation across sessions. For anonymous users, use a persistent UUID stored, for example, in <code>SharedPreferences</code>.</div>

## Evaluate flags

After setting up your provider and evaluation context, you can read flag values throughout your app. Flag evaluation is _local and instantaneous_—the SDK uses locally cached data, so no network requests occur when evaluating flags. This makes evaluations safe to perform on the main thread.

Each flag is identified by a _key_ (a unique string) and can be evaluated with a typed method that returns a value of the expected type. If the flag doesn't exist or cannot be evaluated, the SDK returns the provided default value.

First, get an OpenFeature client:

{{< code-block lang="kotlin" >}}
import dev.openfeature.kotlin.sdk.OpenFeatureAPI

val client = OpenFeatureAPI.getClient()
{{< /code-block >}}

### Boolean flags

Boolean flags represent on/off or true/false conditions:

{{< code-block lang="kotlin" >}}
val isNewCheckoutEnabled = client.getBooleanValue(
    key = "checkout.new",
    defaultValue = false
)

if (isNewCheckoutEnabled) {
    showNewCheckoutFlow()
} else {
    showLegacyCheckout()
}
{{< /code-block >}}

### String flags

String flags select between multiple variants or configuration strings:

{{< code-block lang="kotlin" >}}
val theme = client.getStringValue(
    key = "ui.theme",
    defaultValue = "light"
)

when (theme) {
    "light" -> setLightTheme()
    "dark" -> setDarkTheme()
    else -> setLightTheme()
}
{{< /code-block >}}

### Integer and double flags

Numeric flags are appropriate when a feature depends on a numeric parameter such as a limit, percentage, or multiplier:

{{< code-block lang="kotlin" >}}
val maxItems = client.getIntegerValue(
    key = "cart.items.max",
    defaultValue = 20
)

val priceMultiplier = client.getDoubleValue(
    key = "pricing.multiplier",
    defaultValue = 1.0
)
{{< /code-block >}}

### Structured flags

Structured flags are useful for remote configuration scenarios where multiple properties need to be provided together as JSON-like data:

{{< code-block lang="kotlin" >}}
import dev.openfeature.kotlin.sdk.Value

val config = client.getObjectValue(
    key = "ui.config",
    defaultValue = Value.Structure(mapOf(
        "color" to Value.String("#00A3FF"),
        "fontSize" to Value.Integer(14)
    ))
)

// Access nested values
val color = config.asStructure()?.get("color")?.asString()
val fontSize = config.asStructure()?.get("fontSize")?.asInteger()
{{< /code-block >}}

### Flag evaluation details

When you need more than the flag value, you can get detailed evaluation metadata including the evaluated value, variant name, reason, and any error codes:

{{< code-block lang="kotlin" >}}
val details = client.getStringDetails(
    key = "paywall.layout",
    defaultValue = "control"
)

print(details.value)      // Evaluated value (for example: "A", "B", or "control")
print(details.variant)    // Variant name, if applicable
print(details.reason)     // Reason for this value (for example: "TARGETING_MATCH" or "DEFAULT")
print(details.errorCode)  // Error code, if any
{{< /code-block >}}

Similar detail methods exist for other types: `getBooleanDetails()`, `getIntegerDetails()`, `getDoubleDetails()`, and `getObjectDetails()`.

Flag details help you debug evaluation behavior and understand why a user received a given value.

## Observe provider events

<div class="alert alert-info">Provider event observation is available in <code>dd-sdk-android-flags-openfeature</code> 3.6.0 and later. Use the same version for <code>dd-sdk-android-flags</code>.</div>

Use `OpenFeatureAPI.observe()` to react to provider state changes. The Datadog OpenFeature provider emits `ProviderReady`, `ProviderStale`, and `ProviderError` based on the underlying `FlagsClient` state.

{{< code-block lang="kotlin" >}}
import dev.openfeature.kotlin.sdk.OpenFeatureAPI
import dev.openfeature.kotlin.sdk.events.OpenFeatureProviderEvents
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch

val stateJob = lifecycleScope.launch {
    OpenFeatureAPI.observe<OpenFeatureProviderEvents>()
        .catch {
            // Handle Flow collection errors.
        }
        .collect { event ->
            when (event) {
                is OpenFeatureProviderEvents.ProviderReady -> {
                    // The provider is ready to evaluate flags.
                }
                is OpenFeatureProviderEvents.ProviderStale -> {
                    // Cached assignments are available, but they may be out of date.
                }
                is OpenFeatureProviderEvents.ProviderError -> {
                    // The provider cannot evaluate flags.
                }
                is OpenFeatureProviderEvents.ProviderConfigurationChanged -> {
                    // The provider configuration changed.
                }
                else -> {
                    // Handle other OpenFeature provider events as needed.
                }
            }
        }
}
{{< /code-block >}}

Cancel the collection job when the observing component stops. For example, collect from `lifecycleScope` in an Android `Activity` or `Fragment`, or from `viewModelScope` in a `ViewModel`.

## Control flag evaluation telemetry and experiment participation

Flag evaluation telemetry opt-out requires version `3.16.0` or later. Experimentation opt-out requires version `3.17.0` or later. Use the same version of `dd-sdk-android-flags` and `dd-sdk-android-flags-openfeature`. Both controls are independent and disabled by default. See [Flag Evaluation and Experimentation Opt-Out][4] for shared concepts.

### Control flag evaluation telemetry

In version `3.16.0` or later, enable telemetry opt-out on the underlying client. Supply the user's preference as a typed Boolean in the OpenFeature context:

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.openfeature.asOpenFeatureProvider
import dev.openfeature.kotlin.sdk.ImmutableContext
import dev.openfeature.kotlin.sdk.OpenFeatureAPI
import dev.openfeature.kotlin.sdk.Value

val provider = FlagsClient.Builder()
    .enableEvaluationTelemetryOptOutParameter(true)
    .build()
    .asOpenFeatureProvider()
val initialContext = ImmutableContext(
    targetingKey = "user-123",
    attributes = mapOf("dd_evaluation_telemetry_opt_out" to Value.Boolean(true))
)
OpenFeatureAPI.setProviderAndWait(provider, initialContext = initialContext)
{{< /code-block >}}

Run `setProviderAndWait` from a coroutine. Update the preference with `OpenFeatureAPI.setEvaluationContext`, while preserving the targeting key and other attributes. The latest preference suppresses telemetry immediately, including during a pending or failed assignment refresh.

For the native Flags client, use the typed setter instead of a string context attribute:

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.setEvaluationTelemetryOptOut

val flagsClient = FlagsClient.Builder()
    .enableEvaluationTelemetryOptOutParameter(true)
    .build()
flagsClient.setEvaluationTelemetryOptOut(true)
{{< /code-block >}}

Call `setEvaluationTelemetryOptOut(false)` to resume telemetry. Update this decision when the user or preference changes. The native targeting context contains strings; a string `"true"` does not activate suppression.

### Configure the provider

After initializing Datadog and enabling Flags, configure both controls before building the client. The following example requires version `3.17.0` or later. It suppresses flag evaluation telemetry and immediately excludes the user from experiment allocations:

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.ExperimentationOptOutMode
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.openfeature.asOpenFeatureProvider
import dev.openfeature.kotlin.sdk.ImmutableContext
import dev.openfeature.kotlin.sdk.OpenFeatureAPI
import dev.openfeature.kotlin.sdk.Value

val provider = FlagsClient.Builder()
    .enableEvaluationTelemetryOptOutParameter(true)
    .experimentationOptOutMode(ExperimentationOptOutMode.IMMEDIATE)
    .build()
    .asOpenFeatureProvider()

val preferenceTimestamp = "2026-10-30T12:00:00Z" // Use the user's stored preference.
val attributes = mapOf(
    "tier" to Value.String("premium"),
    "dd_evaluation_telemetry_opt_out" to Value.Boolean(true),
    "dd_experimentation_opt_out_at" to Value.String(preferenceTimestamp)
)
OpenFeatureAPI.setProviderAndWait(
    provider,
    initialContext = ImmutableContext(targetingKey = "user-123", attributes = attributes)
)
{{< /code-block >}}

Run `setProviderAndWait` from a coroutine. Configure the client at its original creation site; do not create another client with the same name to change these options.

When enabled, flag evaluation opt-out suppresses new evaluation events, aggregated counts, and automatic RUM flag annotations. Use `Value.Boolean(true)`, not the string `"true"`. It does not change flag values or suppress experiment exposures, and it does not delete previously recorded telemetry.

### Choose an experimentation policy

| Mode | Behavior with a valid opt-out timestamp |
| --- | --- |
| `ExperimentationOptOutMode.DISABLED` | Ignore the timestamp. This is the default. |
| `ExperimentationOptOutMode.IMMEDIATE` | Exclude all experiment allocations. Ordinary feature allocations remain available. |
| `ExperimentationOptOutMode.FUTURE_EXPERIMENTS_ONLY` | Exclude allocations activated at or after the timestamp, or without activation metadata. Earlier allocations remain eligible. |

Future-experiments-only mode checks allocation activation time, not previous enrollment. An older allocation can assign a user for the first time. Both enabled modes take effect immediately; a future timestamp does not schedule a preference change.

Store the timestamp when the user chooses to opt out. Reuse it across application restarts and clients that share the preference. Use a valid timestamp with a timezone, such as `2026-10-30T12:00:00Z`. Invalid timestamps in an enabled mode prevent assignment requests and cause evaluations to return the application default with an invalid-context error.

Enabled experimentation modes require backend support for the selected policy. During context changes, evaluations return application defaults until matching assignments are available. This also applies when the context has no opt-out timestamp.

Version `3.17.0` adds `ErrorCode.INVALID_CONTEXT`. Update exhaustive Kotlin `when` expressions when upgrading.

### Update the preference

Update the context on the existing client instead of creating another client. Preserve the targeting key and other application attributes. To resume flag evaluation telemetry, set `dd_evaluation_telemetry_opt_out` to Boolean `false`. To permit experimentation again, remove `dd_experimentation_opt_out_at`.

{{< code-block lang="kotlin" >}}
val updatedAttributes = attributes.toMutableMap()
updatedAttributes["dd_evaluation_telemetry_opt_out"] = Value.Boolean(false)
updatedAttributes.remove("dd_experimentation_opt_out_at")
OpenFeatureAPI.setEvaluationContext(
    ImmutableContext(targetingKey = "user-123", attributes = updatedAttributes)
)
{{< /code-block >}}

These controls do not replace an application consent system. Assignment requests and permitted experiment exposures can still contain user data.

## Advanced configuration

### Global configuration

The `Flags.enable()` API accepts optional configuration with the options listed below. These settings apply globally to all providers:

{{< code-block lang="kotlin" >}}
val config = FlagsConfiguration.Builder()
    .initializationTimeout(2_000L)
    // configure additional options here
    .build()

Flags.enable(config)
{{< /code-block >}}

`initializationTimeout(timeoutMs)`
: Maximum time, in milliseconds, to wait for the first evaluation context to become ready. The timeout covers loading cached data, fetching assignments, reading and decoding the response, storing assignments, and publishing the ready state. It does not change the HTTP client's timeout. The assignment operation continues after the timeout and can move the client to `Ready` when it completes.

The timeout applies only to the first `setEvaluationContext` call. That call consumes the timeout even if the operation fails or never starts. Later calls have no initialization timer. The default is `5_000` milliseconds. Set it to zero or a negative value to disable the timeout. When the timeout expires, the client becomes `Stale` if matching cached assignments are available. Otherwise, it becomes `Error`.

<div class="alert alert-info"><code>initializationTimeout</code> is available in <code>dd-sdk-android-flags</code> 3.14.0 and later.</div>

`trackExposures()`
: When `true` (default), the SDK automatically records an _exposure event_ when a flag is evaluated. These events contain metadata about which flag was accessed, which variant was served, and under what context. They are sent to Datadog so you can later analyze feature adoption. If you only need local evaluation without telemetry, you can disable it with: `trackExposures(false)`.

`rumIntegrationEnabled()`
: When `true` (default), flag evaluations are tracked in RUM, which enables correlating them with user sessions. This enables analytics such as _"Do users in variant B experience more errors?"_. If your app does not use RUM, this flag has no effect and can be safely left at its default value. Use `rumIntegrationEnabled(false)` to disable RUM integration.

`gracefulModeEnabled()`
: Controls how the SDK handles incorrect use of the API—for example, creating a client before calling `Flags.enable()`, creating a duplicate client with the same name, or retrieving a client that hasn't been created yet.

  The exact behavior of Graceful Mode depends on your build configuration:

  * **Release builds**: The SDK always enforces Graceful Mode: any misuse is only logged internally if `Datadog.setVerbosity()` is configured.
  * **Debug builds** with `gracefulModeEnabled = true` (default): The SDK always logs warnings to the console.
  * **Debug builds** with `gracefulModeEnabled = false`: The SDK raises `IllegalStateException` for incorrect API usage, enforcing a fail-fast approach that helps detect configuration mistakes early.

  You can adjust `gracefulModeEnabled()` depending on your development or QA phase.

### Per-provider configuration

You can configure individual providers with custom endpoints before creating them:

{{< code-block lang="kotlin" >}}
val provider = FlagsClient.Builder()
    .useCustomFlagEndpoint("https://your-proxy.example.com/flags")
    .useCustomExposureEndpoint("https://your-proxy.example.com/exposure")
    .useCustomEvaluationEndpoint("https://your-proxy.example.com/evaluations")
    .build()
    .asOpenFeatureProvider()

OpenFeatureAPI.setProviderAndWait(provider)
{{< /code-block >}}

## Limit the age of stale flags

Use `maxStaleAge(maxStaleAgeMs)` on `FlagsConfiguration.Builder` to limit how long the client serves flags without a new response. It is not a response signing option, and it applies in all response signing modes, including `OFF`. It applies to flags in memory and to flags that the client loads from its local cache. By default, there is no limit.

{{< code-block lang="kotlin" >}}
val config = FlagsConfiguration.Builder()
    // Stop serving flags that are more than 1 hour old.
    .maxStaleAge(60 * 60 * 1000L)
    .build()

Flags.enable(config)
{{< /code-block >}}

`maxStaleAgeMs` is a `Long` in milliseconds. If the value is 0 or less, the client logs one warning and sets no limit.

The age starts when the client receives the flags. For flags in memory, the client measures the age on the elapsed-time clock, so a change to the device clock cannot make it longer. For flags from the local cache, the client uses the device clock at the time of storage.

When the age reaches `maxStaleAge`, the client stops serving the flags. Its state changes to `FlagsClientState.Error` with a `FlagsMaxStaleAgeException`, and evaluations return default values. A new response changes the state to `FlagsClientState.Ready`. The client applies the limit with a timer and with a check at each flag read.

Set `maxStaleAge` if a network component, such as a proxy, can block flag refreshes. See [Limit the age of stale flags][8].

## Verify flag responses with response signing

{{< callout url="https://www.datadoghq.com/support/" btn_hidden="true" header="Response signing is in Preview" >}}
Feature Flags response signing is in Preview. It works only with the Datadog staging flag endpoint. Production sites are not supported yet. To request access, contact <a href="https://www.datadoghq.com/support/">Datadog Support</a> or your account team.<br><br>The response signing SDK option is experimental. Its name and behavior can change before general availability.
{{< /callout >}}

Response signing protects flag assignments from response tampering and replay. The SDK verifies that each response comes from Datadog (origin attestation) and answers the current request. The signature uses a profile of RFC 9421 HTTP Message Signatures. For the threat model and trust model, see [Verify Flag Responses with Response Signing][5].

<!-- TODO: set the first SDK release version that includes response signing. -->
Response signing requires `dd-sdk-android-flags` version `X.Y.Z` or later.

Response signing works only when the SDK targets the Datadog staging site. Initialize the Datadog SDK with `.useSite(DatadogSite.STAGING)`. Then set `experimentalResponseSigning` in the global Flags configuration. The response signing API is experimental and requires opt-in with `@OptIn(ExperimentalFlagsApi::class)`:

{{< code-block lang="kotlin" >}}
@OptIn(ExperimentalFlagsApi::class)
fun enableFlags() {
    val config = FlagsConfiguration.Builder()
        .experimentalResponseSigning(ResponseSigningMode.REQUIRED)
        .build()

    Flags.enable(config)
}
{{< /code-block >}}

`experimentalResponseSigning(mode)` accepts these modes:

`ResponseSigningMode.OFF` (default)
: The SDK does not request or verify signatures. Requests and responses are the same as without this option.

`ResponseSigningMode.OBSERVE`
: The SDK requests a signature and verifies it, but it also accepts responses that fail verification. Use this mode to test signing in your application before you enforce it.

`ResponseSigningMode.REQUIRED`
: The SDK requests a signature and uses only verified responses. If verification fails, the SDK rejects the response.

One more builder option applies to `REQUIRED` mode only. See [Signature expiry](#signature-expiry).

`expireVerifiedFlags(enabled)`
: If `true`, the client returns default values immediately when the signature of the last verified response expires. The default is `false`.

On a site other than `DatadogSite.STAGING`:

- `OBSERVE` has no effect. The client logs a warning once and sends unchanged requests, so flags are not verified.
- `REQUIRED` fails closed. The client logs an error once, sends no assignment request, and fails every fetch with `FlagsResponseSigningException` with the reason `unsupported-site`. The client state is `Error`, and evaluations return default values.

You do not need to configure keys or certificates. The SDK contains the Datadog staging root certificate, and Datadog rotates signing certificates automatically.

Response signing does not support a flag proxy or a custom flag endpoint, such as `useCustomFlagEndpoint`. The SDK must send flag assignment requests to the Datadog staging flag endpoint. In `REQUIRED` mode, the SDK fails closed for a proxy or custom flag endpoint: it sends no flag request, and evaluations return default values. In `OBSERVE` mode, response signing stays off for it. A network proxy that forwards requests and responses without change does not affect verification. A proxy that changes the response body or a covered header causes verification to fail.

### Confirm that response signing works

1. Use a network inspector, or route your test device through an HTTPS debugging proxy that you trust. The proxy must forward traffic without change. Do not use proxy features that rewrite requests or responses.
1. Find the flag assignment request.
1. Confirm that the request includes the `Accept-Signature`, `Content-Digest`, and `x-dd-feature-flags-signing` headers.
1. Confirm that the response includes the `Signature-Input`, `Signature`, and `x-datadog-feature-flags-signing-chain` headers.
1. Confirm that the client state is `Ready` and that flag evaluations return assigned values.

The SDK writes response signing warnings and errors to Logcat. To see them, set `Datadog.setVerbosity(Log.WARN)` or a lower level.

### Verification failures

In `REQUIRED` mode, the client rejects a response that fails verification. It does not retry the request without signing.

- The fetch fails with `FlagsResponseSigningException`. Its `reason` property is a `ResponseSigningFailureReason` value, such as `ResponseSigningFailureReason.INVALID_SIGNATURE`. `reason.code` is the [reason code][6], such as `invalid-signature`. A signing failure is not reported as a network error. `FlagsResponseSigningException` and `ResponseSigningFailureReason` are part of the experimental API.
- The SDK logs `Flag response signing failed (<code>): <what failed>. <fix hint>.` once for each reason code, as an error.
- If no verified assignments are available for the evaluation context, the client state is `Error` and evaluations return the default value.
- If a refresh fails, also because of a verification failure, and verified assignments for the same evaluation context are available, the client continues to serve them in the `Stale` state, not the `Error` state.
- The client keeps verified assignments in memory only. It does not read or write flag data on disk in this mode. After an app restart, or after a change to the evaluation context, evaluations return default values until a new verified response arrives.
- Verification uses the device clock, raised to at least a floor in the SDK release and a stored high-water mark from earlier verified responses. The SDK rejects a signature if its issue time is more than 30 seconds after that time, or if its expiry time is at or before that time. After verification, the SDK treats the signature as expired if the device clock reads more than 30 seconds earlier than the device time at verification. See [Device clock][7].

In `OBSERVE` mode, the client accepts otherwise valid responses and logs the same message as a warning.

### Signature expiry

Each signature expires at most 5 minutes after Datadog issues it. It can expire sooner. In `REQUIRED` mode, `expireVerifiedFlags` sets what the client does when the signature of the last verified response expires:

- `expireVerifiedFlags(false)` (default): The client continues to serve the last verified flags. Its state changes to `FlagsClientState.Stale`, and the OpenFeature provider emits `PROVIDER_STALE`. The SDK does not fetch again by itself. See [Fetch again before expiry](#fetch-again-before-expiry).
- `expireVerifiedFlags(true)`: The client stops serving the verified flags at the expiry time. Its state changes to `FlagsClientState.Error`, and evaluations return default values.

In both settings, a new verified response changes the state to `FlagsClientState.Ready`.

{{< code-block lang="kotlin" >}}
@OptIn(ExperimentalFlagsApi::class)
val config = FlagsConfiguration.Builder()
    .experimentalResponseSigning(ResponseSigningMode.REQUIRED)
    .expireVerifiedFlags(true)
    .build()
{{< /code-block >}}

<div class="alert alert-warning">With the default setting, a network attacker who blocks refreshes can keep the flags at their last verified values. The attacker cannot change the values. The guarantee is that Datadog verified the values once, not that they are fresh. If your application must use default values instead of old verified values, set <code>expireVerifiedFlags(true)</code>, or limit the age of stale flags with <code>maxStaleAge</code>. See <a href="#limit-the-age-of-stale-flags">Limit the age of stale flags</a>.</div>

#### Fetch again before expiry

The SDK does not fetch flag assignments again when a signature expires. To get a new verified response, call `setEvaluationContext` on the `FlagsClient` with the current context. Each call starts a new fetch, also when the context does not change:

{{< code-block lang="kotlin" >}}
flagsClient.setEvaluationContext(evaluationContext)
{{< /code-block >}}

If you use OpenFeature, `OpenFeatureAPI.setEvaluationContext` with an unchanged context does not start a fetch. To fetch again, call `setEvaluationContext` on the `FlagsClient` that the provider wraps. For the default client, use `FlagsClient.get()`. Pass the Datadog `EvaluationContext` that matches the context that the provider already uses. To change the context, continue to use `OpenFeatureAPI.setEvaluationContext`:

{{< code-block lang="kotlin" >}}
FlagsClient.get().setEvaluationContext(evaluationContext)
{{< /code-block >}}

If you set `expireVerifiedFlags` to `true`, fetch again before the signature expires. Leave time for network latency. For example, fetch again every 2 minutes while the application is in use.

## Direct FlagsClient integration (advanced)

For most applications, the OpenFeature API described above is the recommended approach. However, you can use the Datadog `FlagsClient` directly if you have specific requirements that the OpenFeature abstraction doesn't support.

**Use FlagsClient directly only if you:**

- Require **multiple independent evaluation contexts** in the same app (for example, different contexts for different users in a multi-user app)
- Want to work with **native Kotlin types** directly (`JSONObject` instead of `Value.Structure`)
- Need **fine-grained control** over client lifecycle and configuration per instance

### Installation (FlagsClient)

If you only need the direct API, you can omit the OpenFeature dependency:

{{< code-block lang="groovy" filename="build.gradle" >}}
dependencies {
    implementation "com.datadoghq:dd-sdk-android-flags:<latest-version>"

    // Recommended: RUM integration drives analysis and enriches RUM session data
    implementation "com.datadoghq:dd-sdk-android-rum:<latest-version>"
}
{{< /code-block >}}

### Create and retrieve a client (FlagsClient)

Create a client once, typically during app startup:

{{< code-block lang="kotlin" >}}
FlagsClient.Builder().build() // Creates the default client
{{< /code-block >}}

Retrieve the same client anywhere in your app:

{{< code-block lang="kotlin" >}}
val flagsClient = FlagsClient.get() // Retrieves the "default" client
{{< /code-block >}}

You can also create and retrieve multiple clients by providing the `name` parameter:

{{< code-block lang="kotlin" >}}
FlagsClient.Builder("checkout").build()
val flagsClient = FlagsClient.get("checkout")
{{< /code-block >}}

<div class="alert alert-info">If a client with the given name already exists, the existing instance is reused.</div>

### Set the evaluation context (FlagsClient)

{{< code-block lang="kotlin" >}}
flagsClient.setEvaluationContext(
    EvaluationContext(
        targetingKey = "user-123",
        attributes = mapOf(
            "email" to "user@example.com",
            "tier" to "premium"
        )
    )
)
{{< /code-block >}}

This method fetches flag assignments from the server asynchronously in the background. The operation is non-blocking and thread-safe. Flag updates are available for subsequent evaluations after the background operation completes.

### Observe direct client state changes

<div class="alert alert-info">Direct client state observation with <code>flagsClient.state</code> is available in <code>dd-sdk-android-flags</code> 3.4.0 and later.</div>

Use `flagsClient.state` to check the current direct-client state or register a listener for state changes:

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.FlagsStateListener
import com.datadog.android.flags.model.FlagsClientState

val listener = object : FlagsStateListener {
    override fun onStateChanged(newState: FlagsClientState) {
        when (newState) {
            FlagsClientState.NotReady -> {
                // The client has not loaded assignments yet.
            }
            FlagsClientState.Reconciling -> {
                // The client is fetching assignments for a context change.
            }
            FlagsClientState.Ready -> {
                // Assignments are loaded and available for evaluation.
            }
            FlagsClientState.Stale -> {
                // Cached assignments are available, but the latest fetch failed.
            }
            is FlagsClientState.Error -> {
                // No assignments are available for evaluation.
            }
        }
    }
}

flagsClient.state.addListener(listener)

val currentState = flagsClient.state.getCurrentState()
{{< /code-block >}}

The listener receives the current state when it is registered, then receives future state changes. Keep the callback fast and dispatch long-running work to another thread. Call `flagsClient.state.removeListener(listener)` when the observing component stops.

### Evaluate flags (FlagsClient)

{{% collapse-content title="Boolean flags" level="h4" %}}
{{< code-block lang="kotlin" >}}
val isNewCheckoutEnabled = flagsClient.resolveBooleanValue(
    flagKey = "checkout.new",
    defaultValue = false
)
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="String flags" level="h4" %}}
{{< code-block lang="kotlin" >}}
val theme = flagsClient.resolveStringValue(
    flagKey = "ui.theme",
    defaultValue = "light"
)
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Integer and double flags" level="h4" %}}
{{< code-block lang="kotlin" >}}
val maxItems = flagsClient.resolveIntValue(
    flagKey = "cart.items.max",
    defaultValue = 20
)

val priceMultiplier = flagsClient.resolveDoubleValue(
    flagKey = "pricing.multiplier",
    defaultValue = 1.0
)
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Structured flags" level="h4" %}}
{{< code-block lang="kotlin" >}}
import org.json.JSONObject

val config = flagsClient.resolveStructureValue(
    flagKey = "ui.config",
    defaultValue = JSONObject().apply {
        put("color", "#00A3FF")
        put("fontSize", 14)
    }
)
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Flag evaluation details" level="h4" %}}
{{< code-block lang="kotlin" >}}
val details = flagsClient.resolve(
    flagKey = "paywall.layout",
    defaultValue = "control"
)

print(details.value)      // Evaluated value (for example: "A", "B", or "control")
print(details.variant)    // Variant name, if applicable
print(details.reason)     // Description of why this value was chosen
print(details.errorCode)  // The error that occurred during evaluation, if any
{{< /code-block >}}
{{% /collapse-content %}}

### API comparison

This table highlights key differences between the OpenFeature and `FlagsClient` APIs to help you choose the integration that fits your requirements.

| Feature | **OpenFeature** | **FlagsClient** |
|---------|----------------|-----------------|
| **API Standard** | OpenFeature (vendor-neutral) | Datadog-specific |
| **Evaluation Context** | Global/static | Per client instance |
| **Structured Flags** | `Value.Structure` | `JSONObject` |
| **Type Safety** | OpenFeature `Value` types | Kotlin-native types |
| **Vendor Lock-in** | Low (vendor-neutral) | Higher (Datadog-specific) |
| **State Management** | Flow-based observation | Manual listener registration |

## Testing

You can test against a dedicated Datadog test environment with the real Datadog provider, or swap it for an in-memory `FeatureProvider` to control flag values directly in test code. This section shows the in-memory approach, which keeps tests hermetic and offline. The upstream OpenFeature Kotlin SDK does not ship an [`InMemoryProvider`][3], so tests use a small custom `FeatureProvider`. The example below replaces `OpenFeatureAPI`'s provider — if your production code uses the Datadog `FlagsClient` wrapper directly, your test should assert through the same `OpenFeatureAPI` client the wrapper uses, not `FlagsClient`.

Add `kotlinx-coroutines-test` to your test configuration (the SDK's `initialize` is a `suspend` function):

{{< code-block lang="groovy" filename="build.gradle" >}}
dependencies {
    testImplementation 'org.jetbrains.kotlinx:kotlinx-coroutines-test:1.8.1'
}
{{< /code-block >}}

{{< code-block lang="kotlin" >}}
import dev.openfeature.kotlin.sdk.*
import dev.openfeature.kotlin.sdk.events.OpenFeatureProviderEvents
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.test.runTest
import org.junit.Before
import org.junit.Test
import kotlin.test.assertTrue

class FakeProvider(private val flags: Map<String, Any>) : FeatureProvider {
    override val hooks = emptyList<Hook<*>>()
    override val metadata = object : ProviderMetadata { override val name = "fake" }
    private val events = MutableSharedFlow<OpenFeatureProviderEvents>(replay = 1)

    override suspend fun initialize(initialContext: EvaluationContext?) {
        // No-op. The SDK emits ProviderReady after initialize returns.
    }
    override fun shutdown() {}
    override suspend fun onContextSet(old: EvaluationContext?, new: EvaluationContext) {}

    override fun getBooleanEvaluation(key: String, defaultValue: Boolean, context: EvaluationContext?) =
        ProviderEvaluation(value = (flags[key] as? Boolean) ?: defaultValue)
    override fun getStringEvaluation(key: String, defaultValue: String, context: EvaluationContext?) =
        ProviderEvaluation(value = (flags[key] as? String) ?: defaultValue)
    override fun getIntegerEvaluation(key: String, defaultValue: Int, context: EvaluationContext?) =
        ProviderEvaluation(value = (flags[key] as? Int) ?: defaultValue)
    override fun getDoubleEvaluation(key: String, defaultValue: Double, context: EvaluationContext?) =
        ProviderEvaluation(value = (flags[key] as? Double) ?: defaultValue)
    override fun getObjectEvaluation(key: String, defaultValue: Value, context: EvaluationContext?) =
        ProviderEvaluation(value = (flags[key] as? Value) ?: defaultValue)

    override fun observe(): Flow<OpenFeatureProviderEvents> = events
}

class CheckoutFlagsTest {
    private lateinit var client: Client

    @Before
    fun setUp() = runTest {
        OpenFeatureAPI.setProviderAndWait(
            FakeProvider(mapOf("new-checkout-flow" to true))
        )
        client = OpenFeatureAPI.getClient()
    }

    @Test
    fun newCheckoutEnabled() {
        assertTrue(client.getBooleanValue("new-checkout-flow", false))
    }
}
{{< /code-block >}}

`OpenFeatureAPI` is a process-wide singleton, so reset it between test classes if tests share a JVM. Wrap `setProviderAndWait` in `runTest { ... }` — it cannot be called from a plain `@Before` method because it is `suspend`.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/
[2]: /account_management/api-app-keys/#client-tokens
[3]: https://github.com/open-feature/kotlin-sdk/pull/226

[4]: /feature_flags/concepts/opt_out/

[5]: /feature_flags/guide/prevent_response_tampering/

[6]: /feature_flags/guide/prevent_response_tampering/#verification-failures

[7]: /feature_flags/guide/prevent_response_tampering/#device-clock

[8]: /feature_flags/guide/prevent_response_tampering/#limit-the-age-of-stale-flags

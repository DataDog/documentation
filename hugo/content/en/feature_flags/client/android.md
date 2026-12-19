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

// 4. Create and set up the OpenFeature provider.
//    setProvider returns immediately. To wait until flags are loaded, call the
//    suspend function setProviderAndWait from a coroutine instead.
val provider = FlagsClient.Builder().build().asOpenFeatureProvider()
OpenFeatureAPI.setProvider(provider)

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

<div class="alert alert-info">The OpenFeature provider wraps a Datadog <code>FlagsClient</code> internally. This is an implementation detail—once set up, you interact exclusively through the standard OpenFeature API.</div>

<div class="alert alert-warning">The OpenFeature Kotlin SDK uses a single global provider and evaluation context. If you need multiple independent evaluation contexts in the same app (for example, for different users in a multi-user app), see <a href="#direct-flagsclient-integration-advanced">Direct FlagsClient Integration</a>.</div>

## Set the evaluation context

Define who or what the flag evaluation applies to using an `ImmutableContext`. The evaluation context includes user or session information used to determine which flag variations should be returned. Set this before evaluating flags to help ensure proper targeting.

<div class="alert alert-warning">Datadog Feature Flags requires evaluation context attributes to be flat primitive values: strings, numbers, and Booleans. Do not pass nested objects or arrays; they are not supported and can cause exposure data to be dropped. For other limits, see <a href="/feature_flags/concepts/evaluation_context/#attribute-limits">Attribute limits</a>.</div>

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

## Record exposures in your own data store

Use `ExposureHook` from `dd-sdk-android-flags-openfeature` to record exposures in your own data store or analytics pipeline. It calls your code after each flag evaluation with the same exposure decision that the provider uses for Datadog. To stop sending exposures to Datadog, set `trackExposures(false)` in the `FlagsConfiguration` that you pass to `Flags.enable()`. See [Record Feature Flag Exposures in Your Own Data Store][5] for minimum SDK requirements and other details.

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

## Record the exposure at a later evaluation

Some applications assign a variant before the subject experiences it. For example, an application chooses which version of a notification to show, and the subject sees that version when they open the notification. To record the exposure at the later evaluation only, create a second client with exposures and evaluation telemetry turned off. Keep the default client for all other evaluations:

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.model.EvaluationContext

val flagsClient = FlagsClient.Builder().build()
val noExposuresClient = FlagsClient.Builder("no-exposures")
    .trackExposures(false)
    .trackEvaluations(false)
    .build()

val context = EvaluationContext(targetingKey = "user-123")
flagsClient.setEvaluationContext(context)
noExposuresClient.setEvaluationContext(context)

// When preparing the notification: the variant, with no exposure or evaluation telemetry.
val planned = noExposuresClient.resolveStringValue(flagKey = "notification-copy", defaultValue = "control")

// When the subject opens the notification: the same variant, and the exposure.
val seen = flagsClient.resolveStringValue(flagKey = "notification-copy", defaultValue = "control")
{{< /code-block >}}

`trackExposures(false)`
: Evaluations through the client are not exposures. They send no exposure events and are not recorded for deduplication. With the OpenFeature provider, `ExposureHook` reports them with `isExposure` set to `false`. A later evaluation of the same flag and subject through another client still sends the exposure.

`trackEvaluations(false)`
: Evaluations through the client send no evaluation telemetry and add no feature flag evaluations to RUM.

Both options default to `true` and apply only to the client that you build with them. They can only narrow the global `trackExposures()`, `trackEvaluations()`, and `rumIntegrationEnabled()` settings, and never turn tracking back on. Neither option changes flag values or assignment.

- The example uses `FlagsClient` directly because the OpenFeature Kotlin SDK uses a single global provider. See [Direct FlagsClient integration](#direct-flagsclient-integration-advanced).
- Each client fetches its own assignments. Set the same evaluation context on both clients so that they return the same variant. If assignments change between the two fetches, the clients can return different variants.
- Experiment results count only recorded exposures. If a subject experiences a variant without an evaluation through the default client, the subject is missing from the results. Use the second client only for evaluations that come before an evaluation that records the exposure.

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

`flagSelection(tags, keyPatterns)`
: Loads only the flags that match a set of tags or key patterns. See [Load a subset of flags](#load-a-subset-of-flags).

### Custom endpoints

Custom endpoints apply to every provider and `FlagsClient`. Set them on `FlagsConfiguration.Builder` before you call `Flags.enable()`:

{{< code-block lang="kotlin" >}}
val config = FlagsConfiguration.Builder()
    .useCustomFlagEndpoint("https://your-proxy.example.com/flags")
    .useCustomExposureEndpoint("https://your-proxy.example.com/exposure")
    .useCustomEvaluationEndpoint("https://your-proxy.example.com/evaluations")
    .build()

Flags.enable(config)
{{< /code-block >}}

`FlagsClient.Builder` does not accept custom endpoints, so you can't set them for a single provider.

### Load a subset of flags

In `dd-sdk-android-flags` 3.17.0 and later, use `flagSelection` to load only the flags your application needs instead of every flag in the environment. Loading a subset reduces the size of the flag configuration that the SDK downloads and caches, which helps when an environment contains flags for many applications.

Call `flagSelection(tags, keyPatterns)` on `FlagsConfiguration.Builder` and pass the configuration to `Flags.enable()`. The selection is fixed when `Flags.enable()` runs and applies to every provider and `FlagsClient`. If a later launch of your app uses a different selection, the SDK does not load flags cached under the previous selection, and each client starts without cached flags until it fetches flags for the new selection.

`flagSelection` accepts two lists. Pass `null` for a list you don't use:

`tags`
: Flag tags to match, such as `app:checkout-android`. A flag matches if it has any of the listed tags. Tags match exactly and are case-sensitive.

`keyPatterns`
: Patterns to match against the whole flag key. `*` matches any sequence of characters, including none, anywhere in the pattern. Every other character, including `?`, `[`, `]`, `{`, and `}`, matches only itself. For example, `checkout-*` matches `checkout-banner` but not `new-checkout-banner`, and `*-checkout-*` matches `new-checkout-banner`.

A flag loads if it matches any listed tag **or** any key pattern. In the following example, the SDK loads every flag tagged `app:checkout-android` and every flag whose key starts with `checkout-`:

{{< tabs >}}
{{% tab "Kotlin" %}}

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.Flags
import com.datadog.android.flags.FlagsConfiguration

val config = FlagsConfiguration.Builder()
    .flagSelection(
        tags = listOf("app:checkout-android"),
        keyPatterns = listOf("checkout-*")
    )
    .build()

Flags.enable(config)
{{< /code-block >}}

{{% /tab %}}
{{% tab "Java" %}}

{{< code-block lang="java" >}}
import com.datadog.android.flags.Flags;
import com.datadog.android.flags.FlagsConfiguration;
import java.util.Collections;

FlagsConfiguration config = new FlagsConfiguration.Builder()
    .flagSelection(
        Collections.singletonList("app:checkout-android"),
        Collections.singletonList("checkout-*")
    )
    .build();

Flags.enable(config);
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-info">To control which flags your application loads, add tags to your flags specifically for selection, such as <code>app:checkout-android</code>, instead of reusing tags that serve another purpose.</div>

#### Limits and validation

Before sending the selection, the SDK trims leading and trailing whitespace from each value, removes empty values and duplicates, and sorts each list. After this processing, the selection must meet these limits:

- `tags` contains at most 31 values.
- `keyPatterns` contains at most 31 values.
- Each tag is at most 200 bytes (UTF-8).
- Each key pattern is at most 200 bytes (UTF-8).

A selection cannot include a tag longer than 200 bytes, so keep the tags you add to flags for selection at 200 bytes or less.

If both lists are `null` or empty after this processing, the SDK sends no selection and loads the full flag configuration without logging an error.

If the selection is malformed, for example because a list contains a `null` value, or exceeds a limit, the SDK does not send it in the flag configuration request, logs an error, and loads the full flag configuration.

Because the SDK checks these limits first, selections that fail them never reach Datadog. Datadog can still ignore a selection that passes these checks, for example when the selection is too large. In that case, Datadog returns the full flag configuration with a `DD-Flag-Selection-Ignored` header that gives one of the following reasons, and the SDK logs an error:

| Reason | Meaning |
| --- | --- |
| `too_many_values` | A list contains more than 31 values, or the selection is too large. |
| `invalid_tag` | A tag is longer than 200 bytes. |
| `invalid_key_pattern` | A key pattern is longer than 200 bytes. |
| `malformed_selection` | The selection could not be parsed. |
| `tag_load_failed` | Flag tags could not be loaded for this request. The full configuration is returned so that evaluation can continue. |

If the header contains any other value, the SDK logs the reason as `unknown`.

The SDK logs these errors:

| Message | Cause |
| --- | --- |
| `` flagSelection was not sent (<REASON>: <DETAIL>). Loading the full flag configuration. `` | The selection is malformed or exceeds a limit. |
| `` flagSelection was ignored by the server (<REASON>). Loaded the full flag configuration. `` | Datadog ignored the selection. See the reasons in the previous table. |

The SDK writes these errors to Logcat with the `Datadog` tag. To print them, call `Datadog.setVerbosity(Log.ERROR)`, or a lower level such as `Log.WARN` or `Log.DEBUG`, before you call `Flags.enable()`.

If you route flag configuration requests through a proxy with [`useCustomFlagEndpoint`](#custom-endpoints), your proxy must return the `DD-Flag-Selection-Ignored` response header to the app unchanged. If your proxy drops the header, the full configuration still loads, but the SDK cannot report that the selection was ignored. For more information about proxies, see [Proxy Feature Flag SDK Traffic][6].

#### Evaluate flags outside the selection

Flags outside the selection are not loaded. Evaluating one of these flags returns the default value you supply, with the error code `FLAG_NOT_FOUND`:

{{< code-block lang="kotlin" >}}
val client = OpenFeatureAPI.getClient()
// "search-ranking" has no app:checkout-android tag and does not match checkout-*
val details = client.getBooleanDetails(
    key = "search-ranking",
    defaultValue = false
)

println(details.value)      // false (the supplied default)
println(details.errorCode)  // FLAG_NOT_FOUND
{{< /code-block >}}

If you use [`FlagsClient` directly](#direct-flagsclient-integration-advanced), `resolve()` also returns the default value you supply for these flags, with `ErrorCode.FLAG_NOT_FOUND`.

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
[5]: /feature_flags/guide/record_exposures_in_your_own_data_store/
[6]: /feature_flags/guide/proxy_sdk_traffic/

---
title: iOS and tvOS Feature Flags
description: Set up Datadog Feature Flags for iOS and tvOS applications.
aliases:
  - /feature_flags/setup/ios/
further_reading:
- link: "/feature_flags/client/"
  tag: "Documentation"
  text: "Client-Side Feature Flags"
- link: "/real_user_monitoring/ios/"
  tag: "Documentation"
  text: "iOS and tvOS Monitoring"
- link: "/feature_flags/guide/proxy_sdk_traffic/"
  tag: "Guide"
  text: "Proxy Feature Flag SDK Traffic"
---

## Overview

This page describes how to instrument your iOS or tvOS application with the Datadog Feature Flags SDK. Datadog feature flags provide a unified way to remotely control feature availability in your app, experiment safely, and deliver new experiences with confidence.

This guide explains how to install and enable the SDK, create and use a `FlagsClient`, and configure advanced options.

## Installation

Declare `DatadogFlags` as a dependency in your project. The recommended installation method is Swift Package Manager (SPM).

{{< tabs >}}
{{% tab "Swift Package Manager (SPM)" %}}
To install the Datadog Feature Flags SDK using Apple's Swift Package Manager, add the following as a dependency to your `Package.swift` file:

{{< code-block lang="swift" filename="Package.swift" >}}
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.0.0"))
{{< /code-block >}}

In your project, link the following libraries:

{{< code-block lang="swift" >}}
DatadogCore
DatadogFlags
{{< /code-block >}}
{{% /tab %}}

{{% tab "CocoaPods" %}}
To install the Datadog Feature Flags SDK using [CocoaPods][1], declare following pods in your `Podfile`:

{{< code-block lang="swift" >}}
DatadogCore
DatadogFlags
{{< /code-block >}}

[1]: https://cocoapods.org/
{{% /tab %}}

{{% tab "Carthage" %}}
To install the Datadog Feature Flags SDK using [Carthage][1], add `dd-sdk-ios` to your `Cartfile`:

{{< code-block lang="swift" >}}
github "DataDog/dd-sdk-ios"
{{< /code-block >}}

**Note**: Datadog does not provide prebuilt Carthage binaries. This means Carthage builds the SDK from source. To build and integrate the SDK, run:

{{< code-block lang="bash" >}}
carthage bootstrap --use-xcframeworks --no-use-binaries
{{< /code-block >}}

After building, add the following XCFrameworks to your Xcode project (in the {{< ui >}}Frameworks, Libraries, and Embedded Content{{< /ui >}} section):

{{< code-block lang="swift" >}}
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogFlags.xcframework
{{< /code-block >}}

[1]: https://github.com/Carthage/Carthage
{{% /tab %}}
{{< /tabs >}}

## Initialize the SDK

Initialize Datadog as early as possible in your app lifecycle—typically in `application(_:didFinishLaunchingWithOptions:)` (or with `@UIApplicationDelegateAdaptor` for SwiftUI apps). This ensures all feature flag evaluations and telemetry are captured correctly. To create a client token, see [Client tokens][2].

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .{{< region-param key="dd_datacenter_lowercase" code="true" >}},
        service: "<service name>"
    ),
    trackingConsent: .granted
)
```

## Enable flags

After initializing Datadog, enable `Flags` to attach it to the current Datadog iOS SDK instance and prepare for client creation and flags evaluation:

{{< code-block lang="swift" >}}
import DatadogFlags

Flags.enable()
{{< /code-block >}}

You can also pass a configuration object; see [Advanced configuration](#advanced-configuration).

## Create and retrieve a client

Create a client once, typically during app startup:

{{< code-block lang="swift" >}}
FlagsClient.create() // Creates the default client
{{< /code-block >}}

Retrieve the same client anywhere in your app:

{{< code-block lang="swift" >}}
let flagsClient = FlagsClient.shared() // Retrieves the "default" client
{{< /code-block >}}

You can also create and retrieve multiple clients by providing the `name` parameter:

{{< code-block lang="swift" >}}
FlagsClient.create(name: "checkout")
let flagsClient = FlagsClient.shared(named: "checkout")
{{< /code-block >}}

<div class="alert alert-info">If a client with the given name already exists, the existing instance is reused.</div>

## Set the evaluation context

Define who or what the flag evaluation applies to using a `FlagsEvaluationContext`. The evaluation context includes user or session information used to determine which flag variations should be returned. Call this method before evaluating flags to ensure proper targeting.

<div class="alert alert-warning">Datadog Feature Flags requires evaluation context attributes to be flat primitive values: strings, numbers, and Booleans. Do not pass nested objects or arrays; they are not supported and can cause exposure data to be dropped.</div>

{{< code-block lang="swift" >}}
flagsClient.setEvaluationContext(
    FlagsEvaluationContext(
        targetingKey: "user-123",
        attributes: [
            "email": .string("user@example.com"),
            "tier":  .string("premium")
        ]
    )
)
{{< /code-block >}}

This method fetches flag assignments from the server asynchronously. By providing an optional completion callback or using the async/await variant you can handle the result of context evaluation:

{{< code-block lang="swift" >}}
do {
    try await flagsClient.setEvaluationContext(evaluationContext)
    // Context set successfully
} catch {
    print("Failed to set context: \(error)")
}
{{< /code-block >}}

## Evaluate flags

After creating the `FlagsClient` and setting its evaluation context, you can start reading flag values throughout your app. Flag evaluation is _local and instantaneous_—the SDK uses locally cached data, so no network requests occur when evaluating flags. This makes evaluations safe to perform on the main thread.

Each flag is identified by a _key_ (a unique string) and can be evaluated with a _typed getter_ that returns a value of the expected type. If the flag doesn't exist or cannot be evaluated, the SDK returns the provided default value.

### Boolean flags

Use `getBooleanValue(key:defaultValue:)` for flags that represent on/off or true/false conditions. For example:

{{< code-block lang="swift" >}}
let isNewCheckoutEnabled = flagsClient.getBooleanValue(
    key: "checkout.new",
    defaultValue: false
)

if isNewCheckoutEnabled {
    showNewCheckoutFlow()
} else {
    showLegacyCheckout()
}
{{< /code-block >}}

### String flags

Use `getStringValue(key:defaultValue:)` for flags that select between multiple variants or configuration strings. For example:

{{< code-block lang="swift" >}}
let theme = flagsClient.getStringValue(
    key: "ui.theme",
    defaultValue: "light"
)

switch theme {
case "light":
    setLightTheme()
case "dark":
    setDarkTheme()
default:
    setLightTheme()
}
{{< /code-block >}}

### Integer and double flags

For numeric flags, use `getIntegerValue(key:defaultValue:)` or `getDoubleValue(key:defaultValue:)`. These are appropriate when a feature depends on a numeric parameter such as a limit, percentage, or multiplier:

{{< code-block lang="swift" >}}
let maxItems = flagsClient.getIntegerValue(
    key: "cart.items.max",
    defaultValue: 20
)

let priceMultiplier = flagsClient.getDoubleValue(
    key: "pricing.multiplier",
    defaultValue: 1.0
)
{{< /code-block >}}

### Object flags

For structured or JSON-like data, use `getObjectValue(key:defaultValue:)`. This method returns an `AnyValue`, which can represent primitives, arrays, or dictionaries. Object flags are useful for remote configuration scenarios where multiple properties need to be provided together. For example:

{{< code-block lang="swift" >}}
let config = flagsClient.getObjectValue(
    key: "ui.config",
    defaultValue: .dictionary([
        "color": .string("#00A3FF"),
        "fontSize": .integer(14)
    ])
)
{{< /code-block >}}

### Flag evaluation details

When you need more than just the flag value, use the `get<Type>Details` APIs. These methods return both the evaluated value and metadata explaining the evaluation:

* `getBooleanDetails(key:defaultValue:) -> FlagDetails<Bool>`
* `getStringDetails(key:defaultValue:) -> FlagDetails<String>`
* `getIntegerDetails(key:defaultValue:) -> FlagDetails<Int>`
* `getDoubleDetails(key:defaultValue:) -> FlagDetails<Double>`
* `getObjectDetails(key:defaultValue:) -> FlagDetails<AnyValue>`

For example:

{{< code-block lang="swift" >}}
let details = flagsClient.getStringDetails(
    key: "paywall.layout",
    defaultValue: "control"
)

print(details.value)    // Evaluated value (for example: "A", "B", or "control")
print(details.variant)  // Variant name, if applicable
print(details.reason)   // Description of why this value was chosen (for example: "TARGETING_MATCH" or "DEFAULT")
print(details.error)    // The error that occurred during evaluation, if any
{{< /code-block >}}

Flag details may help you debug evaluation behavior and understand why a user received a given value.

## Observe state changes

<div class="alert alert-info">State observation with <code>FlagsClient.state</code> is available in <code>dd-sdk-ios</code> 3.11.0 and later.</div>

Use `flagsClient.state` to check whether a `FlagsClient` is ready to evaluate flags and to react when its state changes. State changes occur when you call `setEvaluationContext` and the SDK fetches assignments for that context.

{{< code-block lang="swift" >}}
final class FeatureFlagStateObserver: FlagsStateListener {
    func flagsStateDidChange(_ newState: FlagsClientState) {
        switch newState {
        case .notReady:
            // The client has not loaded assignments yet.
            break
        case .reconciling:
            // The client is fetching assignments for a context change.
            break
        case .ready:
            // Assignments are loaded and available for evaluation.
            break
        case .stale:
            // Cached assignments are available, but the latest fetch failed.
            break
        case .error:
            // No assignments are available for evaluation.
            break
        }
    }
}

let observer = FeatureFlagStateObserver()
flagsClient.state.addListener(observer)

let currentState = flagsClient.state.currentState
{{< /code-block >}}

Keep a strong reference to the listener for as long as you want to receive updates. The listener receives the current state when it is registered, then receives future state changes.

## Use with OpenFeature

The examples above use Datadog's `FlagsClient` API directly. If you prefer the [OpenFeature](https://openfeature.dev/) standard API, Datadog ships an OpenFeature provider for iOS that wraps `FlagsClient` and exposes it through `OpenFeatureAPI.shared`. The same flag data is served through either surface; pick whichever API fits your app.

<div class="alert alert-info">The iOS OpenFeature bridge (<a href="https://github.com/DataDog/dd-openfeature-provider-swift"><code>dd-openfeature-provider-swift</code></a>) is available for use as a pre-1.0 package. Until it reaches 1.0, version updates may include breaking changes. Use this section to integrate through OpenFeature; use <code>FlagsClient</code> directly for the most stable iOS API surface.</div>

### Install the OpenFeature provider

Add `dd-openfeature-provider-swift` to your `Package.swift`:

{{< code-block lang="swift" filename="Package.swift" >}}
.package(url: "https://github.com/DataDog/dd-openfeature-provider-swift.git", .upToNextMajor(from: "0.2.0"))
{{< /code-block >}}

Link the `DatadogOpenFeatureProvider` product to your app target. The bridge depends on OpenFeature Swift SDK 0.3.0.

### Initialize OpenFeature

Initialize Datadog and enable Flags as shown in [Initialize the SDK](#initialize-the-sdk). Then create a `DatadogProvider` and register it with `OpenFeatureAPI.shared`:

```swift
import DatadogCore
import DatadogFlags
import DatadogOpenFeatureProvider
import OpenFeature

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .{{< region-param key="dd_datacenter_lowercase" code="true" >}},
        service: "<service name>"
    ),
    trackingConsent: .granted
)

let flagsConfiguration = Flags.Configuration(initializationTimeout: 2)
Flags.enable(with: flagsConfiguration)

let context = MutableContext(targetingKey: "user-123")
let provider = DatadogProvider()
await OpenFeatureAPI.shared.setProviderAndWait(provider: provider, initialContext: context)
```

`setProviderAndWait` is `async` and does not throw. After it returns, the provider is ready and flag evaluations use cached values.

### Set the evaluation context

The evaluation context identifies who or what the flag evaluation applies to. Pass it at provider registration, as shown above, or update it later:

{{< code-block lang="swift" >}}
let updatedContext = MutableContext(
    targetingKey: "user-123",
    structure: MutableStructure(attributes: [
        "email": Value.string("user@example.com"),
        "tier":  Value.string("premium")
    ])
)

await OpenFeatureAPI.shared.setEvaluationContextAndWait(evaluationContext: updatedContext)
{{< /code-block >}}

The `targetingKey` is the randomization subject for percentage rollouts — the same key always receives the same variant for a given flag.

### Evaluate flags

Retrieve the global OpenFeature client and call the typed getters:

{{< code-block lang="swift" >}}
let client = OpenFeatureAPI.shared.getClient()

let isNewCheckoutEnabled = client.getBooleanValue(key: "checkout.new", defaultValue: false)

let theme = client.getStringValue(key: "ui.theme", defaultValue: "light")

let maxItems = client.getIntegerValue(key: "cart.items.max", defaultValue: 20)

let priceMultiplier = client.getDoubleValue(key: "pricing.multiplier", defaultValue: 1.0)

let config = client.getObjectValue(
    key: "ui.config",
    defaultValue: Value.structure([
        "color": Value.string("#00A3FF"),
        "fontSize": Value.integer(14)
    ])
)
{{< /code-block >}}

Evaluations are synchronous and safe to perform on the main thread — they read from the SDK's local cache and do not make network requests. Note that `getIntegerValue` returns `Int64`; cast to `Int` at the call site if needed.

### Flag evaluation details

Use the `get<Type>Details` methods when you need the reason, variant, or any evaluation error in addition to the value:

{{< code-block lang="swift" >}}
let details = client.getStringDetails(key: "paywall.layout", defaultValue: "control")

print(details.value)    // Evaluated value
print(details.variant)  // Variant name, if applicable
print(details.reason)   // Reason (for example: "TARGETING_MATCH" or "DEFAULT")
print(details.errorCode) // Error code, if evaluation failed
{{< /code-block >}}

### Observe provider events

<div class="alert alert-info">Provider event observation for the Datadog OpenFeature provider is available in <code>dd-openfeature-provider-swift</code> 0.2.0 and later. Version 0.2.0 depends on <code>dd-sdk-ios</code> 3.13.0 or later.</div>

Use `OpenFeatureAPI.shared.observe()` to react to OpenFeature provider events. The Datadog OpenFeature provider emits `.ready`, `.stale`, and `.error` based on the underlying `FlagsClient` state. The OpenFeature SDK can also emit lifecycle events such as `.reconciling` and `.contextChanged` when the evaluation context changes.

{{< code-block lang="swift" >}}
import Combine
import OpenFeature

final class FeatureFlagEventObserver {
    private var cancellable: AnyCancellable?

    func startObserving() {
        cancellable = OpenFeatureAPI.shared.observe().sink { event in
            guard let event else {
                return
            }

            switch event {
            case .ready:
                // The provider is ready to evaluate flags.
                break
            case .stale:
                // Cached assignments are available, but they may be out of date.
                break
            case .error(_, _):
                // The provider cannot evaluate flags.
                break
            case .reconciling:
                // The provider is reconciling after a context change.
                break
            case .contextChanged:
                // The context change completed.
                break
            case .configurationChanged:
                // The provider configuration changed.
                break
            }
        }
    }
}
{{< /code-block >}}

## Control flag evaluation telemetry and experiment participation

Flag evaluation telemetry opt-out requires `dd-sdk-ios` version `3.21.0` or later. Experimentation opt-out requires version `3.22.0` or later. Both controls are independent and disabled by default. See [Flag Evaluation and Experimentation Opt-Out][3] for shared concepts.

### Control flag evaluation telemetry

In version `3.21.0` or later, enable telemetry opt-out when creating the client. Supply the user's preference as Boolean `true`:

{{< code-block lang="swift" >}}
import DatadogFlags

let flagsClient = FlagsClient.create(configuration: .init(
    enableEvaluationTelemetryOptOutParameter: true
))
let context = FlagsEvaluationContext(targetingKey: "user-123", attributes: [
    "dd_evaluation_telemetry_opt_out": .bool(true)
])
try await flagsClient.setEvaluationContext(context)
{{< /code-block >}}

The latest context update suppresses telemetry immediately, including during a pending or failed assignment refresh. The control also suppresses telemetry while the initial cached policy is unknown. It does not delete previously recorded events or RUM annotations.

### Configure the client

After initializing Datadog and enabling Flags, configure both controls when you first create the client. The following example requires version `3.22.0` or later. It suppresses flag evaluation telemetry and immediately excludes the user from experiment allocations:

{{< code-block lang="swift" >}}
import DatadogFlags

let flagsClient = FlagsClient.create(configuration: .init(
    enableEvaluationTelemetryOptOutParameter: true,
    experimentationOptOutMode: .immediate
))

let preferenceTimestamp = "2026-10-30T12:00:00Z" // Use the user's stored preference.
var context = FlagsEvaluationContext(targetingKey: "user-123", attributes: [
    "tier": .string("premium"),
    "dd_evaluation_telemetry_opt_out": .bool(true),
    "dd_experimentation_opt_out_at": .string(preferenceTimestamp)
])

try await flagsClient.setEvaluationContext(context)
{{< /code-block >}}

Run the asynchronous call from an async function and handle errors using the application's default experience. Configure an existing client at its original creation site; creating it again with the same name retains its original configuration.

When enabled, flag evaluation opt-out suppresses new evaluation events, aggregated counts, and automatic RUM flag annotations. Only Boolean `true` activates the context attribute. It does not change flag values or suppress experiment exposures, and it does not delete previously recorded telemetry.

Version `3.22.0` adds `FlagsError.invalidContext` and `FlagEvaluationError.invalidContext`. Update exhaustive error switches when upgrading.

### Choose an experimentation policy

| Mode | Behavior with a valid opt-out timestamp |
| --- | --- |
| `.disabled` | Ignore the timestamp. This is the default. |
| `.immediate` | Exclude all experiment allocations. Ordinary feature allocations remain available. |
| `.futureExperimentsOnly` | Exclude allocations activated at or after the timestamp, or without activation metadata. Earlier allocations remain eligible. |

Future-experiments-only mode checks allocation activation time, not previous enrollment. An older allocation can assign a user for the first time. Both enabled modes take effect immediately; a future timestamp does not schedule a preference change.

Store the timestamp when the user chooses to opt out. Reuse it across application restarts and clients that share the preference. Use a valid timestamp with a timezone, such as `2026-10-30T12:00:00Z`. Invalid timestamps in an enabled mode prevent assignment requests and cause evaluations to return the application default with an invalid-context error.

Enabled experimentation modes require backend support for the selected policy. During context changes, evaluations return application defaults until matching assignments are available. This also applies when the context has no opt-out timestamp.

### Update the preference

Update the context on the existing client instead of creating another client. Preserve the targeting key and other application attributes. To resume flag evaluation telemetry, set `dd_evaluation_telemetry_opt_out` to Boolean `false`. To permit experimentation again, remove `dd_experimentation_opt_out_at`.

{{< code-block lang="swift" >}}
var updatedAttributes = context.attributes
updatedAttributes["dd_evaluation_telemetry_opt_out"] = .bool(false)
updatedAttributes.removeValue(forKey: "dd_experimentation_opt_out_at")
context = FlagsEvaluationContext(
    targetingKey: context.targetingKey,
    attributes: updatedAttributes
)
try await flagsClient.setEvaluationContext(context)
{{< /code-block >}}

These controls do not replace an application consent system. Assignment requests and permitted experiment exposures can still contain user data.

## Advanced configuration

The `Flags.enable()` API accepts optional configuration with options listed below.

{{< code-block lang="swift" >}}
let config = Flags.Configuration(initializationTimeout: 2)
Flags.enable(with: config)
{{< /code-block >}}

`initializationTimeout`
: Maximum time, in seconds, to wait for the first evaluation context to become ready. The timeout covers loading cached data, fetching assignments, reading and decoding the response, and publishing the ready state. It does not change the HTTP client's timeout. The assignment operation continues after the timeout and can move the client to `ready` when it completes.

The timeout applies only to the first `setEvaluationContext` call. That call consumes the timeout even if the operation fails or never starts. Later calls have no initialization timer. The default is `5` seconds. Set it to `nil`, zero, a negative value, or a non-finite value to disable the timeout.

<div class="alert alert-info"><code>initializationTimeout</code> is available in <code>dd-sdk-ios</code> 3.17.0 and later.</div>

`trackExposures`
: When `true` (default), the SDK automatically records an _exposure event_ when a flag is evaluated. These events contain metadata about which flag was accessed, which variant was served, and under what context. They are sent to Datadog so you can later analyze feature adoption. If you only need local evaluation without telemetry, you can disable this option.

`rumIntegrationEnabled`
: When `true` (default), flag evaluations are tracked in RUM, which enables correlating them with user sessions. This enables analytics such as _“Do users in variant B experience more errors?”_. If your app does not use RUM, this flag has no effect and can be safely left at its default value.

`gracefulModeEnabled`
: Controls how the SDK handles incorrect use of the `FlagsClient` API—for example, creating a client before calling `Flags.enable()`, creating a duplicate client with the same name, or retrieving a client that hasn't been created yet.

  The exact behavior of Graceful Mode depends on your build configuration:

  * **Release builds**: The SDK always enforces Graceful Mode: any misuse is only logged internally if `Datadog.verbosityLevel` is configured.
  * **Debug builds** with `gracefulModeEnabled = true` (default): The SDK always logs warnings to the console.
  * **Debug builds** with `gracefulModeEnabled = false`: The SDK raises `fatalError` for incorrect API usage, enforcing a fail-fast approach that helps detect configuration mistakes early.

  You can adjust `gracefulModeEnabled` depending on your development or QA phase.

`customFlagsEndpoint`
: Configures a custom server URL for retrieving flag assignments.

`customExposureEndpoint`
: Configures a custom server URL for sending flags exposure data.

`customEvaluationEndpoint`
: Configures a custom server URL for sending flag evaluation telemetry.

`customFlagsHeaders`
: Sets additional HTTP headers to attach to requests made to `customFlagsEndpoint`. It can be useful for authentication or routing when using your own flags service.

## Limit the age of stale flags

Use `maxStaleAge` in `Flags.Configuration` to limit how long the client serves flags without a new response. It is not a response signing option, and it applies in all response signing modes, including `.off`. It applies to flags in memory and to flags that the client loads from its local cache. By default, there is no limit.

{{< code-block lang="swift" >}}
// Stop serving flags that are more than 24 hours old.
Flags.enable(with: .init(maxStaleAge: 24 * 60 * 60))
{{< /code-block >}}

`maxStaleAge` is a `TimeInterval?` in seconds. `nil` (default) and `.infinity` set no limit. If the value is 0 or less, the client logs one warning and sets no limit.

The age starts when the client receives the flags. For flags that the client receives while the app runs, the client also uses a monotonic clock. A change to the device clock cannot make their age longer. For flags from the local cache, the client uses the device clock and the stored receipt time. Cached flags that are older than the limit are not served.

When the age reaches `maxStaleAge`, the client state changes to `error`, and evaluations return default values. A failed refresh does not restore the old flags. If the response to a context update is already older than the limit, the update completes with `FlagsError.maxStaleAgeExceeded`. A new response changes the state to `ready`. The client applies the limit with a timer and with a check at each flag read.

Set `maxStaleAge` if a network component, such as a proxy, can block flag refreshes. See [Limit the age of stale flags][7].

## Verify flag responses with response signing

{{< callout url="https://www.datadoghq.com/support/" btn_hidden="true" header="Response signing is in Preview" >}}
Feature Flags response signing is in Preview. It works only with the Datadog staging flag endpoint. Production sites are not supported yet. To request access, contact <a href="https://www.datadoghq.com/support/">Datadog Support</a> or your account team.<br><br>The response signing SDK option is experimental. Its name and behavior can change before general availability.
{{< /callout >}}

Response signing protects flag assignments from response tampering and replay. The SDK verifies that each response comes from Datadog (origin attestation) and answers the current request. The signature uses a profile of RFC 9421 HTTP Message Signatures. For the threat model and trust model, see [Verify Flag Responses with Response Signing][4].

<!-- TODO: set the first SDK release version that includes response signing. -->
Response signing requires `dd-sdk-ios` version `X.Y.Z` or later.

Response signing works only with the Datadog staging flag endpoint. `DatadogSite` has no staging value, so set `customFlagsEndpoint` to the staging endpoint. Then set `experimentalResponseSigning` in the Flags configuration:

{{< code-block lang="swift" >}}
Flags.enable(with: .init(
    customFlagsEndpoint: URL(string: "https://preview.ff-cdn.datad0g.com/precompute-assignments"),
    experimentalResponseSigning: .init(mode: .required)
))
{{< /code-block >}}

`ResponseSigningConfiguration` has these properties:

`mode`
: `.off` (default): The SDK does not request or verify signatures. Requests and responses are the same as without this option.
: `.observe`: The SDK requests a signature and verifies it, but it also accepts responses that fail verification. Use this mode to test signing in your application before you enforce it.
: `.required`: The SDK requests a signature and uses only verified responses. If verification fails, the SDK rejects the response.

`expireVerifiedFlags`
: `false` (default) or `true`. Applies to `.required` mode only. If `true`, the client returns default values immediately when the signature of the last verified response expires. See [Signature expiry](#signature-expiry).

On an endpoint other than the staging endpoint:

- `.observe` has no effect. The SDK logs a warning, sends the ordinary request, and does not verify flags.
- `.required` fails closed. The SDK logs an error once, sends no assignment request, puts the client in its error state, and returns `FlagsError.responseSigningFailed(reason: .unsupportedSite)` on every fetch.

You do not need to configure keys or certificates. The SDK contains the Datadog staging root certificate, and Datadog rotates signing certificates automatically.

Response signing does not support a flag proxy. `customFlagsEndpoint` must be the staging endpoint. In `.required` mode, the SDK fails closed for a proxy or custom flag endpoint: it sends no flag request, and evaluations return default values. In `.observe` mode, response signing stays off for it. A network proxy that forwards requests and responses without change does not affect verification. A proxy that changes the response body or a covered header causes verification to fail. In `.observe` and `.required` modes, a redirect causes the request to fail.

### Confirm that response signing works

1. Use a network inspector, or route your test device or simulator through an HTTPS debugging proxy that you trust. The proxy must forward traffic without change. Do not use proxy features that rewrite requests or responses.
1. Find the flag assignment request.
1. Confirm that the request includes the `Accept-Signature`, `Content-Digest`, and `x-dd-feature-flags-signing` headers.
1. Confirm that the response includes the `Signature-Input`, `Signature`, and `x-datadog-feature-flags-signing-chain` headers.
1. Confirm that the client state is `ready` and that flag evaluations return assigned values.

The SDK writes response signing warnings and errors to the Xcode console. To see them, set `Datadog.verbosityLevel = .debug`.

### Verification failures

In `.required` mode, the client rejects a response that fails verification. It does not retry the request without signing.

- The evaluation context completion returns `FlagsError.responseSigningFailed(reason:)`. `reason` is a `Flags.ResponseSigningFailureReason` value, such as `.invalidSignature`. Its `rawValue` is the [reason code][5], such as `invalid-signature`. `responseSigningFailed` and `ResponseSigningFailureReason` are part of the experimental API.
- The SDK logs `Flag response signing failed (<code>): <what failed>. <fix hint>.` once for each reason code, as an error.
- If no verified assignments are available for the evaluation context, evaluations return the default value.
- If a refresh fails, also because of a verification failure, and verified assignments for the same evaluation context are available, the client continues to serve them in the `stale` state, not the `error` state.
- The client keeps verified assignments in memory only. It does not read or write flag data on disk in this mode. After an app restart, or after a change to the evaluation context, evaluations return default values until a new verified response arrives.
- Verification uses the device clock, raised to at least a floor in the SDK release and a stored high-water mark from earlier verified responses. The SDK rejects a signature if its issue time is more than 30 seconds after that time, or if its expiry time is at or before that time. After verification, the SDK treats the signature as expired if the device clock reads more than 30 seconds earlier than the device time at verification. See [Device clock][6].

In `.observe` mode, the client accepts otherwise valid responses and logs the same message as a warning, followed by `Flags are not verified.`

### Signature expiry

Each signature expires at most 5 minutes after Datadog issues it. It can expire sooner. In `.required` mode, `expireVerifiedFlags` sets what the client does when the signature of the last verified response expires:

- `expireVerifiedFlags: false` (default): The client continues to serve the last verified flags. Its state changes to `stale`. The SDK does not fetch again by itself. See [Fetch again before expiry](#fetch-again-before-expiry).
- `expireVerifiedFlags: true`: The client stops serving the verified flags at the expiry time. Its state changes to `error`, and evaluations return default values.

In both settings, a new verified response changes the state to `ready`.

{{< code-block lang="swift" >}}
// Return default values when the signature expires.
experimentalResponseSigning: .init(mode: .required, expireVerifiedFlags: true)
{{< /code-block >}}

<div class="alert alert-warning">With the default setting, a network attacker who blocks refreshes can keep the flags at their last verified values. The attacker cannot change the values. The guarantee is that Datadog verified the values once, not that they are fresh. If your application must use default values instead of old verified values, set <code>expireVerifiedFlags: true</code>, or limit the age of stale flags with <code>maxStaleAge</code>. See <a href="#limit-the-age-of-stale-flags">Limit the age of stale flags</a>.</div>

#### Fetch again before expiry

The SDK does not fetch flag assignments again when a signature expires. To get a new verified response, call `setEvaluationContext` on the `FlagsClient` with the current context. Each call starts a new fetch, also when the context does not change:

{{< code-block lang="swift" >}}
try await flagsClient.setEvaluationContext(evaluationContext)
{{< /code-block >}}

If you set `expireVerifiedFlags` to `true`, fetch again before the signature expires. Leave time for network latency. For example, fetch again every 2 minutes while the application is in use.

## Testing

The examples above use Datadog's `FlagsClient` API directly. If you use the [OpenFeature](https://openfeature.dev/) bridge or write tests around the OpenFeature API, substitute an in-memory provider for code-controlled flag values.

You can test against a dedicated Datadog test environment with the real `DatadogProvider`, or swap it for an in-memory `FeatureProvider` to control flag values directly in test code. This section shows the in-memory approach, which keeps tests hermetic and offline. The OpenFeature Swift SDK does not ship an `InMemoryProvider`, so tests use a small custom `FeatureProvider` instead.

{{< code-block lang="swift" >}}
import Combine
import OpenFeature
import XCTest
@testable import MyApp

// Minimal in-memory provider for tests. Copy into your test target.
final class InMemoryTestProvider: FeatureProvider {
    var hooks: [any Hook] = []
    var metadata: ProviderMetadata = Metadata(name: "in-memory-test")
    private let subject = CurrentValueSubject<ProviderEvent?, Never>(.ready)
    private let bools: [String: Bool]
    private let strings: [String: String]

    init(bools: [String: Bool] = [:], strings: [String: String] = [:]) {
        self.bools = bools
        self.strings = strings
    }

    func observe() -> AnyPublisher<ProviderEvent?, Never> { subject.eraseToAnyPublisher() }

    func initialize(initialContext: EvaluationContext?) async throws {}

    func onContextSet(oldContext: EvaluationContext?, newContext: EvaluationContext) async throws {}

    func getBooleanEvaluation(key: String, defaultValue: Bool, context: EvaluationContext?) throws -> ProviderEvaluation<Bool> {
        ProviderEvaluation(value: bools[key] ?? defaultValue, variant: bools[key] == nil ? "default" : "static", reason: Reason.staticReason.rawValue)
    }

    func getStringEvaluation(key: String, defaultValue: String, context: EvaluationContext?) throws -> ProviderEvaluation<String> {
        ProviderEvaluation(value: strings[key] ?? defaultValue, variant: strings[key] == nil ? "default" : "static", reason: Reason.staticReason.rawValue)
    }

    func getIntegerEvaluation(key: String, defaultValue: Int64, context: EvaluationContext?) throws -> ProviderEvaluation<Int64> {
        ProviderEvaluation(value: defaultValue, variant: "default", reason: Reason.staticReason.rawValue)
    }

    func getDoubleEvaluation(key: String, defaultValue: Double, context: EvaluationContext?) throws -> ProviderEvaluation<Double> {
        ProviderEvaluation(value: defaultValue, variant: "default", reason: Reason.staticReason.rawValue)
    }

    func getObjectEvaluation(key: String, defaultValue: Value, context: EvaluationContext?) throws -> ProviderEvaluation<Value> {
        ProviderEvaluation(value: defaultValue, variant: "default", reason: Reason.staticReason.rawValue)
    }

    private struct Metadata: ProviderMetadata { var name: String? }
}

final class CheckoutFlagTests: XCTestCase {
    override func tearDown() {
        OpenFeatureAPI.shared.clearProvider()
    }

    func testNewCheckoutEnabled() async throws {
        let provider = InMemoryTestProvider(bools: ["new-checkout-flow": true])
        await OpenFeatureAPI.shared.setProviderAndWait(provider: provider)

        let client = OpenFeatureAPI.shared.getClient()
        XCTAssertTrue(client.getBooleanValue(key: "new-checkout-flow", defaultValue: false))
    }
}
{{< /code-block >}}

`OpenFeatureAPI.shared` is a global singleton, so call `clearProvider()` in `tearDown` to prevent one test's flags from leaking into another. `setProviderAndWait(provider:)` is `async` and does not throw, so no `try` is required.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[2]: /account_management/api-app-keys/#client-tokens

[3]: /feature_flags/concepts/opt_out/

[4]: /feature_flags/guide/prevent_response_tampering/

[5]: /feature_flags/guide/prevent_response_tampering/#verification-failures

[6]: /feature_flags/guide/prevent_response_tampering/#device-clock

[7]: /feature_flags/guide/prevent_response_tampering/#limit-the-age-of-stale-flags

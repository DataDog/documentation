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

<div class="alert alert-warning">Datadog Feature Flags requires evaluation context attributes to be flat primitive values: strings, numbers, and Booleans. Do not pass nested objects or arrays. If the context contains one, the flag assignment request fails and flags return their default values. For other limits, see <a href="/feature_flags/concepts/evaluation_context/#attribute-limits">Attribute limits</a>.</div>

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

Install the provider with Swift Package Manager. Add `dd-openfeature-provider-swift` to your `Package.swift`:

{{< code-block lang="swift" filename="Package.swift" >}}
.package(url: "https://github.com/DataDog/dd-openfeature-provider-swift.git", "0.4.0"..<"0.5.0")
{{< /code-block >}}

Link the `DatadogOpenFeatureProvider` product to your app target. Provider 0.4.0 depends on OpenFeature Swift SDK `>= 0.7.1, < 0.8.0` and the Datadog SDK `>= 3.24.0, < 4.0.0`, and requires Xcode 26 or later. If your app also declares either SDK directly, its version requirement must overlap these ranges.

To install the provider with CocoaPods, stay on provider 0.3.0 and follow the [provider 0.3.0 installation guide][8].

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

let context = ImmutableContext(targetingKey: "user-123")
let provider = DatadogProvider()
await OpenFeatureAPI.shared.setProviderAndWait(provider: provider, initialContext: context)
```

`setProviderAndWait` is `async` and does not throw. After it returns, the provider is ready and flag evaluations use cached values.

### Set the evaluation context

The evaluation context identifies who or what the flag evaluation applies to. Pass it at provider registration, as shown above, or update it later:

{{< code-block lang="swift" >}}
let updatedContext = ImmutableContext(
    targetingKey: "user-123",
    structure: ImmutableStructure(attributes: [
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
            switch event {
            case .ready:
                // The provider is ready to evaluate flags.
                break
            case .stale:
                // Cached assignments are available, but they may be out of date.
                break
            case .error:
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

### Record exposures in your own data store

Use `ExposureHook` from `DatadogOpenFeatureProvider` to record exposures in your own data store or analytics pipeline. It calls your code after each flag evaluation with the same exposure decision that the provider uses for Datadog. To stop sending exposures to Datadog, set `trackExposures` to `false` in the `Flags.Configuration` that you pass to `Flags.enable(with:)`. See [Record Feature Flag Exposures in Your Own Data Store][7] for minimum SDK requirements and other details.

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

## Record the exposure at a later evaluation

Some applications assign a variant before the subject experiences it. For example, an application chooses which version of a notification to show, and the subject sees that version when they open the notification. To record the exposure at the later evaluation only, create a second client with exposures and evaluation telemetry turned off. Keep the default client for all other evaluations:

{{< code-block lang="swift" >}}
import DatadogFlags

let flagsClient = FlagsClient.create()
let noExposuresClient = FlagsClient.create(
    configuration: .init(trackExposures: false, trackEvaluations: false),
    name: "no-exposures"
)

let context = FlagsEvaluationContext(targetingKey: "user-123")
try await flagsClient.setEvaluationContext(context)
try await noExposuresClient.setEvaluationContext(context)

// When preparing the notification: the variant, with no exposure or evaluation telemetry.
let planned = noExposuresClient.getStringValue(key: "notification-copy", defaultValue: "control")

// When the subject opens the notification: the same variant, and the exposure.
let seen = flagsClient.getStringValue(key: "notification-copy", defaultValue: "control")
{{< /code-block >}}

`trackExposures`
: When `false`, evaluations through the client are not exposures. The client sends no exposure events and records nothing in its exposure cache, and the Datadog OpenFeature provider's `ExposureHook` receives no exposure for these evaluations. A later evaluation of the same flag and subject through another client still sends the exposure.

`trackEvaluations`
: When `false`, evaluations through the client send no evaluation events and add no feature flag evaluations to RUM.

Both options default to `true` and apply only to the client that you create with them. They can only narrow the `Flags.Configuration` settings `trackExposures`, `trackEvaluations`, and `rumIntegrationEnabled`, and never turn tracking back on. Neither option changes flag values or assignment.

- Each client fetches its own assignments. Set the same evaluation context on both clients so that they return the same variant. If assignments change between the two fetches, the clients can return different variants.
- If a client with the same name already exists, `create` returns that client with its original configuration and logs a warning.
- Experiment results count only recorded exposures. If a subject experiences a variant without an evaluation through the default client, the subject is missing from the results. Use the second client only for evaluations that come before an evaluation that records the exposure.

## Authorize assignment downloads

Use subject authorization to restrict assignment downloads to authenticated users or accounts. Follow [Subject Authorization][6] to register an OIDC provider and configure the environment.

In `dd-sdk-ios` version `3.23.0` or later, pass a JWT from your backend in the reserved `dd_assignment_token` attribute of `FlagsEvaluationContext`.

The token must be a nonempty string of printable ASCII characters without whitespace. Other values are omitted from assignment requests.

{{< code-block lang="swift" >}}
// Obtain this token from your authenticated backend session.
let assignmentToken = "<SUBJECT_JWT>"
let flagsClient = FlagsClient.shared()

do {
    try await flagsClient.setEvaluationContext(
        FlagsEvaluationContext(
            targetingKey: "user-123",
            attributes: [
                "country": .string("US"),
                "dd_assignment_token": .string(assignmentToken)
            ]
        )
    )
} catch FlagsError.assignmentAuthorizationFailed {
    print("Assignment authorization failed.")
} catch {
    print("Failed to set context: \(error)")
}
{{< /code-block >}}

The token's `sub` must match `targetingKey`, and its `environment_id` must identify the environment selected by `Datadog.Configuration.env`. The SDK sends the token in the `DD-Assignment-Token` request header. It does not parse JWT claims or refresh tokens automatically.

If an assignment request returns `401 ASSIGNMENT_AUTHORIZATION_FAILED`, `setEvaluationContext` throws `FlagsError.assignmentAuthorizationFailed`. See [Troubleshoot assignment downloads][5] for token and provider checks.

### Refresh tokens and change subjects

Obtain a replacement token from your backend before expiration. Call `setEvaluationContext` again with the complete context, including the targeting key and targeting attributes:

{{< code-block lang="swift" >}}
do {
    try await flagsClient.setEvaluationContext(
        FlagsEvaluationContext(
            targetingKey: "user-123",
            attributes: [
                "country": .string("US"),
                "dd_assignment_token": .string("<REPLACEMENT_SUBJECT_JWT>")
            ]
        )
    )
} catch FlagsError.assignmentAuthorizationFailed {
    print("Assignment authorization failed.")
} catch {
    print("Failed to set context: \(error)")
}
{{< /code-block >}}

For a different subject, update `targetingKey` and supply a token issued for that subject in the same context update. Omitting `dd_assignment_token`, or setting it to `.null` or an empty string, removes the credential. Removing a token does not disable authorization on the environment. Each token update triggers an assignment download. Token expiration or removal does not clear assignments already downloaded by the SDK.

### Token handling and proxies

The SDK excludes `dd_assignment_token` from targeting attributes, stored context, and Datadog telemetry. Keep tokens out of application logs and keep the signing private key on your backend.

If you use a [proxy][4], forward `DD-Assignment-Token` and set `customFlagsEndpoint` to the final HTTPS URL to avoid redirects. Set the credential through the evaluation context. The SDK ignores a custom `DD-Assignment-Token` header.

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

`flagSelection`
: Loads only the flags that match a set of tags or key patterns. See [Load a subset of flags](#load-a-subset-of-flags).

### Load a subset of flags

In `dd-sdk-ios` 3.22.0 and later, use `flagSelection` to load only the flags your application needs instead of every flag in the environment. Loading a subset reduces the size of the flag configuration that the SDK downloads and caches, which helps when an environment contains flags for many applications.

Set `flagSelection` on `Flags.Configuration` before you call `Flags.enable(with:)`. The selection is fixed when `Flags.enable(with:)` runs and applies to every `FlagsClient`. If a later launch of your app uses a different selection, the SDK does not load flags cached under the previous selection, and each client starts without cached flags until it fetches flags for the new selection.

`Flags.FlagSelection` accepts two lists. Each defaults to an empty list, so you can leave out the one you don't use:

`tags`
: Flag tags to match, such as `app:checkout-ios`. A flag matches if it has any of the listed tags. Tags match exactly and are case-sensitive.

`keyPatterns`
: Patterns to match against the whole flag key. `*` matches any sequence of characters, including none, anywhere in the pattern. Every other character, including `?`, `[`, `]`, `{`, and `}`, matches only itself. For example, `checkout-*` matches `checkout-banner` but not `new-checkout-banner`, and `*-checkout-*` matches `new-checkout-banner`.

A flag loads if it matches any listed tag **or** any key pattern. In the following example, the SDK loads every flag tagged `app:checkout-ios` and every flag whose key starts with `checkout-`:

{{< code-block lang="swift" >}}
import DatadogFlags

let config = Flags.Configuration(
    flagSelection: Flags.FlagSelection(
        tags: ["app:checkout-ios"],
        keyPatterns: ["checkout-*"]
    )
)
Flags.enable(with: config)
{{< /code-block >}}

<div class="alert alert-warning">Team tags can change when flag ownership changes, which changes the flags your application loads. Instead of selecting by team tags, add tags to your flags specifically for selection, such as <code>app:checkout-ios</code>.</div>

#### Limits and validation

Before sending the selection, the SDK trims leading and trailing whitespace from each value, removes empty values and duplicates, and sorts each list. After this processing, the selection must meet these limits:

- `tags` contains at most 31 values.
- `keyPatterns` contains at most 31 values.
- Each tag is at most 200 bytes (UTF-8).
- Each key pattern is at most 200 bytes (UTF-8).

A selection cannot include a tag longer than 200 bytes, so keep the tags you add to flags for selection at 200 bytes or less.

If both lists are empty after this processing, the SDK sends no selection and loads the full flag configuration without logging an error.

If the selection exceeds a limit, the SDK does not send it in the flag configuration request, logs an error, and loads the full flag configuration.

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
| `` `Flags.Configuration.flagSelection` was not sent (<REASON>: <DETAIL>). Loading the full flag configuration. `` | The selection exceeds a limit. |
| `` `Flags.Configuration.flagSelection` was ignored by the server (<REASON>). Loaded the full flag configuration. `` | Datadog ignored the selection. See the reasons in the previous table. |

To print these errors to the Xcode console, set `Datadog.verbosityLevel` to `.error`, `.warn`, or `.debug` before you call `Flags.enable(with:)`.

If you route flag configuration requests through a proxy with `customFlagsEndpoint`, see [Proxy Feature Flag SDK Traffic][4] for the header your proxy must pass through.

#### Evaluate flags outside the selection

Flags outside the selection are not loaded. Evaluating one of these flags with `FlagsClient` returns the default value you supply, with the error `.flagNotFound`:

{{< code-block lang="swift" >}}
let flagsClient = FlagsClient.shared()
// "search-ranking" has no app:checkout-ios tag and does not match checkout-*
let details = flagsClient.getBooleanDetails(key: "search-ranking", defaultValue: false)

print(details.value)                  // false (the supplied default)
print(details.error == .flagNotFound) // true
{{< /code-block >}}

The [OpenFeature provider](#use-with-openfeature) also returns the default value you supply for these flags.

## Testing

The examples above use Datadog's `FlagsClient` API directly. If you use the [OpenFeature](https://openfeature.dev/) bridge or write tests around the OpenFeature API, substitute an in-memory provider for code-controlled flag values.

You can test against a dedicated Datadog test environment with the real `DatadogProvider`, or swap it for an in-memory `FeatureProvider` to control flag values directly in test code. This section shows the in-memory approach with a small custom `FeatureProvider`, which keeps tests hermetic and offline.

{{< code-block lang="swift" >}}
import Combine
import OpenFeature
import XCTest
@testable import MyApp

// Minimal in-memory provider for tests. Copy into your test target.
final class InMemoryTestProvider: FeatureProvider {
    var hooks: [any Hook] = []
    var metadata: ProviderMetadata = Metadata(name: "in-memory-test")
    private let statusTracker = ProviderStatusTracker()
    private let bools: [String: Bool]
    private let strings: [String: String]

    init(bools: [String: Bool] = [:], strings: [String: String] = [:]) {
        self.bools = bools
        self.strings = strings
    }

    var status: ProviderStatus { statusTracker.status }

    func observe() -> AnyPublisher<ProviderEvent, Never> { statusTracker.observe() }

    func initialize(initialContext: EvaluationContext?) -> Future<Void, Never> {
        Future { promise in
            self.statusTracker.send(.ready(nil))
            promise(.success(()))
        }
    }

    func onContextSet(oldContext: EvaluationContext?, newContext: EvaluationContext) -> Future<Void, Never> {
        Future { promise in promise(.success(())) }
    }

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
[4]: /feature_flags/guide/proxy_sdk_traffic/
[5]: /feature_flags/concepts/subject_authorization/#troubleshoot-assignment-downloads
[6]: /feature_flags/concepts/subject_authorization/
[7]: /feature_flags/guide/record_exposures_in_your_own_data_store/
[8]: https://github.com/DataDog/dd-openfeature-provider-swift/blob/0.3.0/INSTALLATION.md

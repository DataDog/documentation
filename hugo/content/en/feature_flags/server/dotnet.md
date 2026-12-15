---
title: .NET Feature Flags
description: Set up Datadog Feature Flags for .NET applications.
further_reading:
- link: "/feature_flags/server/"
  tag: "Documentation"
  text: "Server-Side Feature Flags"
- link: "/tracing/trace_collection/dd_libraries/dotnet-core/"
  tag: "Documentation"
  text: ".NET Tracing"
- link: "/feature_flags/guide/server_flag_evaluation_metrics/"
  tag: "Guide"
  text: "Set Up Server-Side Flag Evaluation Metrics"
- link: "/feature_flags/guide/apm_trace_enrichment/"
  tag: "Guide"
  text: "Set Up APM Trace Enrichment for Feature Flags"
- link: "/feature_flags/concepts/flag_graphs/"
  tag: "Concept"
  text: "Feature Flag Graphs"
---

## Overview

The Datadog .NET SDK receives flag configuration directly from Datadog by default and evaluates flags locally. No Datadog Agent is required. The provider implements [OpenFeature][1].

## Getting started

Install the Datadog .NET tracer 3.57.0 or later with [automatic instrumentation][8]. Keep the native profiler enabled even if APM tracing is disabled. Installing the OpenFeature provider package alone does not load the tracer.

Create a Boolean flag named `my-flag`. Enable its **Server** distribution channel and enable it in the target environment.

Install the provider, which includes the OpenFeature SDK dependency:

```bash
dotnet add package Datadog.FeatureFlags.OpenFeature --version 2.3.2
```

Set the application API key and flag environment before startup:

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

If your organization uses a site other than `datadoghq.com`, set `DD_SITE`. For the selected site, use {{< region-param key="dd_site" code="true" >}}.

Register the provider and evaluate the flag:

```csharp
using Datadog.FeatureFlags.OpenFeature;
using OpenFeature;

await Api.Instance.SetProviderAsync(new DatadogProvider());
var client = Api.Instance.GetClient();
bool enabled = await client.GetBooleanValueAsync("my-flag", false);
Console.WriteLine(enabled);
```

No Feature Flags enablement or source setting is required for a new setup. Provider initialization starts configuration polling and waits up to 30 seconds for the first configuration. If the wait expires, polling continues and evaluations return default values until configuration arrives. For an existing Agent setup, follow [Migrate an existing Remote Configuration setup][11].

With agentless delivery, the SDK sends experiment exposures through a compatible local relay when available. Otherwise, it uses direct HTTPS intake with the application API key. The `feature_flag.evaluations` OTLP metric requires a separate [metrics setup][6]. Provider versions through 2.3.2 do not emit aggregated flag evaluation events.

## Use Agent delivery

To keep Agent delivery, configure a Datadog Agent with [Remote Configuration][2] and an API key. Set this application variable before startup:

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Keep automatic instrumentation loaded and register the provider as shown above. See [Server SDK Configuration Sources][9] for Agent requirements and migration instructions.

## Initialize the SDK

Register the Datadog OpenFeature provider with the OpenFeature API. The provider activates the selected configuration source in the Datadog .NET tracer.

### Blocking initialization

Use `SetProviderAsync` with `await` to wait for the initial flag configuration or the initialization timeout. The default timeout is 30 seconds. If the wait expires, polling continues and evaluations return default values until configuration arrives. Verify a known flag's evaluation details before relying on its configured value.

{{< code-block lang="csharp" >}}
using OpenFeature;
using Datadog.FeatureFlags.OpenFeature;

// Create and register the Datadog provider
var provider = new DatadogProvider();
await Api.Instance.SetProviderAsync(provider);

// Create an OpenFeature client
var client = Api.Instance.GetClient("my-service");

// Your application code here
{{< /code-block >}}

### Non-blocking initialization

Start `SetProviderAsync` without awaiting it to register the provider in the background. Flag evaluations return default values until the configuration is received.

{{< code-block lang="csharp" >}}
using OpenFeature;
using Datadog.FeatureFlags.OpenFeature;

// Create and register the Datadog provider
var provider = new DatadogProvider();
_ = Api.Instance.SetProviderAsync(provider);

// Create an OpenFeature client
var client = Api.Instance.GetClient("my-service");

// Your application code here
// Flag evaluations return defaults until configuration is received
{{< /code-block >}}

## Create a client

Create an OpenFeature client to evaluate flags. You can create multiple clients with different names for different parts of your application:

{{< code-block lang="csharp" >}}
// Create a client for your application
var client = Api.Instance.GetClient("my-service");
{{< /code-block >}}

## Set the evaluation context

Define an evaluation context that identifies the user or entity for flag targeting. The evaluation context includes attributes used to determine which flag variations should be returned:

<div class="alert alert-warning">Datadog Feature Flags requires evaluation context attributes to be flat primitive values: strings, numbers, and Booleans. Do not pass nested objects or arrays; they are not supported and can cause exposure data to be dropped.</div>

{{< code-block lang="csharp" >}}
using OpenFeature.Model;

var evalCtx = EvaluationContext.Builder()
    .SetTargetingKey("user-123")  // Targeting key (typically user ID)
    .Set("email", "user@example.com")
    .Set("country", "US")
    .Set("tier", "premium")
    .Set("age", 25)
    .Build();
{{< /code-block >}}

**Note:** In server-side applications, build the evaluation context once per request based on the current user, then pass the same context to all flag evaluations within that request. Only rebuild the context if user attributes change.

The targeting key is used for consistent traffic distribution (percentage rollouts). Additional attributes enable targeting rules, such as "enable for users in the US" or "enable for premium tier users" in the example above.

## Evaluate flags

After setting up the provider and creating a client, you can evaluate flags throughout your application. Flag evaluation is local and fast—the SDK uses locally cached configuration data, so no network requests occur during evaluation.

Each flag is identified by a key (a unique string) and can be evaluated with a typed method that returns a value of the expected type. If the flag doesn't exist or cannot be evaluated, the SDK returns the provided default value.

### Boolean flags

Use `GetBooleanValueAsync` for flags that represent on/off or true/false conditions:

{{< code-block lang="csharp" >}}
var enabled = await client.GetBooleanValueAsync("new-checkout-flow", false, evalCtx);

if (enabled)
{
    ShowNewCheckout();
}
else
{
    ShowLegacyCheckout();
}
{{< /code-block >}}

### String flags

Use `GetStringValueAsync` for flags that select between multiple variants or configuration strings:

{{< code-block lang="csharp" >}}
var theme = await client.GetStringValueAsync("ui-theme", "light", evalCtx);

switch (theme)
{
    case "dark":
        SetDarkTheme();
        break;
    case "light":
        SetLightTheme();
        break;
    default:
        SetLightTheme();
        break;
}
{{< /code-block >}}

### Numeric flags

For numeric flags, use `GetIntegerValueAsync` or `GetDoubleValueAsync`. These are appropriate when a feature depends on a numeric parameter such as a limit, percentage, or multiplier:

{{< code-block lang="csharp" >}}
var maxItems = await client.GetIntegerValueAsync("cart-max-items", 20, evalCtx);

var discountRate = await client.GetDoubleValueAsync("discount-rate", 0.0, evalCtx);
{{< /code-block >}}

### Object flags

For structured data, use `GetObjectValueAsync`. This returns a value that can be used to access complex configuration:

{{< code-block lang="csharp" >}}
using OpenFeature.Model;

var defaultConfig = new Value(new Structure(new Dictionary<string, Value>
{
    ["maxRetries"] = new Value(3),
    ["timeout"] = new Value(30)
}));

var config = await client.GetObjectValueAsync("feature-config", defaultConfig, evalCtx);

// Access configuration values
var maxRetries = config.AsStructure?["maxRetries"].AsInteger ?? 3;
var timeout = config.AsStructure?["timeout"].AsInteger ?? 30;
{{< /code-block >}}

### Flag evaluation details

When you need more than just the flag value, use the `*DetailsAsync` methods. These return both the evaluated value and metadata explaining the evaluation:

{{< code-block lang="csharp" >}}
var details = await client.GetBooleanDetailsAsync("new-feature", false, evalCtx);

Console.WriteLine($"Value: {details.Value}");
Console.WriteLine($"Variant: {details.Variant}");
Console.WriteLine($"Reason: {details.Reason}");
Console.WriteLine($"Error Type: {details.ErrorType}");
Console.WriteLine($"Error Message: {details.ErrorMessage}");
{{< /code-block >}}

Flag details help you debug evaluation behavior and understand why a user received a given value.

## Record exposures in your own data store

Use `ExposureHook` from `Datadog.FeatureFlags.OpenFeature` to record exposures in your own logs, data warehouse, or analytics pipeline. It calls your code after each flag evaluation with the same exposure decision that the provider uses for Datadog. To stop sending exposures to Datadog, set `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`. See [Record Feature Flag Exposures in Your Own Data Store][13] for minimum SDK requirements and other details.

## Waiting for provider initialization

With non-blocking registration, evaluations return default values until the first flag configuration is received. Event handlers can report provider life cycle changes:

{{< code-block lang="csharp" >}}
using OpenFeature;
using Datadog.FeatureFlags.OpenFeature;
using OpenFeature.Constant;

var taskCompletionSource = new TaskCompletionSource<bool>();

// Register event handler
Api.Instance.AddHandler(ProviderEventTypes.ProviderReady, (eventDetails) =>
{
    Console.WriteLine("Provider is ready");
    taskCompletionSource.SetResult(true);
});

Api.Instance.AddHandler(ProviderEventTypes.ProviderError, (eventDetails) =>
{
    Console.WriteLine($"Provider error: {eventDetails.Message}");
    taskCompletionSource.SetResult(false);
});

// Set provider
var provider = new DatadogProvider();
_ = Api.Instance.SetProviderAsync(provider);

// Wait for provider to be ready (with timeout)
var timeout = Task.Delay(TimeSpan.FromSeconds(30));
var completedTask = await Task.WhenAny(taskCompletionSource.Task, timeout);

if (completedTask == timeout)
{
    Console.WriteLine("Provider initialization timed out");
}

// Create client and evaluate flags
var client = Api.Instance.GetClient();
{{< /code-block >}}

Initialization can complete after its timeout while configuration polling continues. A provider-ready event alone does not prove that configuration arrived. Check a known flag's evaluation details and verify that it resolves without `ProviderNotReady`.

## Cleanup

When your application exits, shut down the OpenFeature API to clean up resources:

{{< code-block lang="csharp" >}}
await Api.Instance.ShutdownAsync();
{{< /code-block >}}

## Load a subset of flags

Use `FlagSelection` to load only the flags that match a set of tags or key patterns instead of every flag in the environment. Flag selection requires the Datadog .NET tracer 3.59.0 or later and `Datadog.FeatureFlags.OpenFeature` 2.3.3 or later. With an older tracer, the provider loads every flag and does not log a message. Flag selection applies only to agentless delivery. For the matching rules, limits, and the reasons Datadog can ignore a selection, see [Load a subset of flags][14].

Install provider 2.3.3 or later. Earlier provider versions do not include `DatadogProviderOptions` or `FlagSelection`:

```bash
dotnet add package Datadog.FeatureFlags.OpenFeature --version 2.3.3
```

Set `FlagSelection` on `DatadogProviderOptions` when you create the provider. `FlagSelection` has two optional lists, `Tags` and `KeyPatterns`. In the following example, the SDK loads every flag tagged `app:checkout-service` and every flag whose key starts with `checkout-`:

{{< code-block lang="csharp" >}}
using Datadog.FeatureFlags.OpenFeature;
using OpenFeature;

var provider = new DatadogProvider(new DatadogProviderOptions
{
    FlagSelection = new FlagSelection
    {
        Tags = new[] { "app:checkout-service" },
        KeyPatterns = new[] { "checkout-*" },
    },
});
await Api.Instance.SetProviderAsync(provider);
{{< /code-block >}}

No environment variable sets the selection. The provider copies the lists when you create it, so later changes to them have no effect. All Datadog providers in a process share one selection. The first provider you create sets the selection, even if you never register it. The selection stays until every `DatadogProvider` you created has been shut down or disposed. Replacing a provider with `SetProviderAsync` keeps the first selection, because the new provider is created before the old one shuts down. To use a different selection, shut down or dispose every `DatadogProvider` you created, then create a provider with the new selection.

The SDK logs the [flag selection messages][15] with `FlagSelection` as the option name. These messages appear in the tracer's log files, not in your application's `ILogger` output.

## Evaluation events and privacy

With tracer 3.56.0 or later and the `agentless` source, experiment exposures prefer a compatible local EVP relay. If no compatible route is available, the tracer can send exposures directly using the application's `DD_API_KEY` and `DD_SITE`. Remote Configuration retains Agent-backed delivery.

Provider versions through `Datadog.FeatureFlags.OpenFeature` 2.3.2 do not emit aggregated EVP flag evaluation events. Experiment exposures and the `feature_flag.evaluations` OTLP metric are separate signals. See [Server-Side Evaluation Events and Privacy][12] for evaluation-event support in other server SDKs.

## Testing

You can test against a dedicated Datadog test environment with the real `DatadogProvider`, or swap it for OpenFeature's `InMemoryProvider` to control flag values directly in test code. This section shows the in-memory approach, which keeps tests hermetic and offline. `InMemoryProvider` ships in the `OpenFeature` NuGet package (namespace `OpenFeature.Providers.Memory`), so no additional dependency is required beyond what is already installed for production.

`Api.Instance` is a singleton. Use xUnit's `IAsyncLifetime` to set the provider per test and tear it down in `DisposeAsync`, which avoids ordering-dependent tests. For faster suites that share setup, use `InMemoryProvider.UpdateFlagsAsync(...)` to mutate flag state between tests without re-registering the provider.

{{< code-block lang="csharp" >}}
using OpenFeature;
using OpenFeature.Model;
using OpenFeature.Providers.Memory;
using Xunit;

public class CheckoutFlagTests : IAsyncLifetime
{
    private FeatureClient _client = null!;

    public async Task InitializeAsync()
    {
        var flags = new Dictionary<string, Flag>
        {
            ["new-checkout-flow"] = new Flag<bool>(
                variants: new Dictionary<string, bool> { ["on"] = true, ["off"] = false },
                defaultVariant: "on"),
            ["ui-theme"] = new Flag<string>(
                variants: new Dictionary<string, string> { ["dark"] = "dark", ["light"] = "light" },
                defaultVariant: "light",
                contextEvaluator: ctx =>
                    ctx.GetValue("tier")?.AsString == "premium" ? "dark" : "light"),
        };

        await Api.Instance.SetProviderAsync(new InMemoryProvider(flags));
        _client = Api.Instance.GetClient("test");
    }

    public Task DisposeAsync() => Api.Instance.ShutdownAsync();

    [Fact]
    public async Task NewCheckoutEnabledByDefault()
    {
        Assert.True(await _client.GetBooleanValueAsync("new-checkout-flow", false));
    }

    [Fact]
    public async Task PremiumUserGetsDarkTheme()
    {
        var ctx = EvaluationContext.Builder()
            .SetTargetingKey("u1")
            .Set("tier", "premium")
            .Build();
        Assert.Equal("dark", await _client.GetStringValueAsync("ui-theme", "light", ctx));
    }
}
{{< /code-block >}}

The same pattern applies to NUnit (`[SetUp]`/`[TearDown]`) and MSTest (`[TestInitialize]`/`[TestCleanup]`). For ASP.NET Core integration tests, register the `InMemoryProvider` inside `WebApplicationFactory.ConfigureTestServices` before the application boots.

To avoid coupling tests to SDK internals, prefer swapping in `InMemoryProvider` over mocking the Datadog provider with Moq or similar libraries.

## Troubleshooting

### Agentless delivery not working

- Verify that tracer 3.57.0 or later is loaded and the OpenFeature provider is initialized.
- Check `DD_API_KEY`, `DD_SITE`, and `DD_ENV` in the application process.
- Confirm `DD_FEATURE_FLAGS_ENABLED` is not `false`. Leave `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE` unset for a new setup, or explicitly set it to `agentless`. Remove the legacy `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` setting when migrating.
- Allow outbound HTTPS to `ufc-server.ff-cdn.<DD_SITE>`.
- Enable `DD_TRACE_DEBUG=true` and check tracer logs for authentication, timeout, or malformed configuration errors.

Before the first valid configuration, evaluations return caller defaults. After successful initialization, transient delivery failures retain the last valid configuration.

### Remote Configuration not working

Verify the following to ensure that Remote Configuration is working:
- Datadog Agent is version 7.55 or later. See [Server SDK Configuration Sources][9].
- Remote Configuration is enabled on the Agent
- `DD_SERVICE` and `DD_ENV` environment variables are set
- The SDK can communicate with the Agent
- The Agent was available when the application started. If problems continue after the Agent becomes available, restart the application. See [Agent availability][10].

### Async evaluation errors

The .NET OpenFeature SDK uses async methods for all flag evaluations. Ensure you're using `await` or properly handling the returned `Task`:

{{< code-block lang="csharp" >}}
// Correct: Using await
var enabled = await client.GetBooleanValueAsync("flag-key", false, context);

// Incorrect: Not awaiting (will not work as expected)
var enabled = client.GetBooleanValueAsync("flag-key", false, context);
{{< /code-block >}}

[1]: https://openfeature.dev/
[2]: /agent/remote_config/
[3]: https://www.nuget.org/packages/Datadog.Trace
[4]: https://www.nuget.org/packages/Datadog.FeatureFlags.OpenFeature
[5]: /account_management/api-app-keys/#api-keys
[6]: /feature_flags/guide/server_flag_evaluation_metrics/
[7]: /feature_flags/concepts/flag_graphs/
[8]: /tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core/
[9]: /feature_flags/concepts/configuration_sources/
[10]: /feature_flags/concepts/configuration_sources/#agent-availability

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[11]: /feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[12]: /feature_flags/guide/server_evaluation_events/
[13]: /feature_flags/guide/record_exposures_in_your_own_data_store/
[14]: /feature_flags/concepts/configuration_sources/#load-a-subset-of-flags
[15]: /feature_flags/concepts/configuration_sources/#log-messages

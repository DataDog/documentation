---
title: JavaScript Feature Flags
description: Set up Datadog Feature Flags for browser JavaScript applications.
further_reading:
- link: "/feature_flags/client/"
  tag: "Documentation"
  text: "Client-Side Feature Flags"
- link: "https://openfeature.dev/docs/reference/sdks/client/web/"
  tag: "OpenFeature"
  text: "OpenFeature Web SDK"
- link: "/real_user_monitoring/application_monitoring/browser/"
  tag: "Documentation"
  text: "Browser Monitoring"
- link: "/feature_flags/browser_developer_extension/"
  tag: "Documentation"
  text: "Browser Developer Extension"
- link: "/feature_flags/guide/proxy_sdk_traffic/"
  tag: "Guide"
  text: "Proxy Feature Flag SDK Traffic"
- link: "/feature_flags/implementation_patterns/browser_rules_based_evaluation/"
  tag: "Documentation"
  text: "Browser Rules-Based Evaluation"
---

## Overview

This page describes how to instrument your browser JavaScript application with the Datadog Feature Flags SDK. Datadog feature flags provide a unified way to remotely control feature availability in your app, experiment safely, and deliver new experiences with confidence.

The Datadog Feature Flags SDK for JavaScript is built on [OpenFeature][1], an open standard for feature flag management. This guide explains how to install the SDK, configure the Datadog provider, and evaluate flags in your application.

## Installation

Install the Datadog OpenFeature provider and the OpenFeature Web SDK using your preferred package manager:

{{< tabs >}}
{{% tab "npm" %}}
{{< code-block lang="bash" >}}
npm install @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}

{{% tab "yarn" %}}
{{< code-block lang="bash" >}}
yarn add @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}

{{% tab "pnpm" %}}
{{< code-block lang="bash" >}}
pnpm add @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

## Choose a provider

**Use `DatadogProvider` for most applications.** It fetches precomputed assignments, retrieves updated assignments when the evaluation context changes, and manages built-in telemetry. The setup and examples on this page use this provider.

`DatadogCoreProvider` is an advanced, OpenFeature-compatible alternative for application-controlled configuration delivery and refreshes. It also supports local rules evaluation across context changes without fetching new assignments. It does not fetch configuration or install tracking hooks. See [Advanced: application-managed configuration](#advanced-application-managed-configuration).

For repeated context changes during a session, follow [Load rules once, evaluate across changing contexts][6] with `DatadogCoreProvider`. The initial rules fetch and later refreshes count toward [Monthly Flag Configuration Requests (MFCR)][5]; local context changes do not.

`DatadogProvider` supports custom Fetch behavior and initial precomputed fallback data; these use cases alone do not require the advanced provider.

## Initialize the provider

Create a `DatadogProvider` instance with your Datadog credentials. For live Browser Feature Flags configuration, `applicationId`, `clientToken`, `site`, and `env` are required. To create a client token, see [Client tokens][2].

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Browser Feature Flags are not supported for the selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>{{< /site-region >}}

```javascript
import { DatadogProvider, withTimeout } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  // Required
  // applicationId is a unique identifier to distinguish multiple frontend applications.
  // This should match the app ID you provide to your RUM SDK.
  applicationId: '<APPLICATION_ID>',
  // Required
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  flagConfigurationFetch: withTimeout(globalThis.fetch, 5_000),
});
```

## Set the evaluation context

Define who or what the flag evaluation applies to using an evaluation context. The evaluation context includes user or session information used to determine which flag variations should be returned. Reference these attributes in your targeting rules to control who sees each variant.

<div class="alert alert-warning">Datadog Feature Flags requires evaluation context attributes to be flat primitive values: strings, numbers, and Booleans. Do not pass nested objects or arrays; they are not supported and can cause exposure data to be dropped.</div>

{{< code-block lang="javascript" >}}
const evaluationContext = {
  targetingKey: 'user-123',
  user_id: '123',
  user_role: 'admin',
  email: 'user@example.com',
};

await OpenFeature.setProviderAndWait(provider, evaluationContext);
{{< /code-block >}}

<div class="alert alert-info">The <code>targetingKey</code> is used as the randomization subject for percentage-based targeting. When a flag targets a percentage of subjects (for example, 50%), the <code>targetingKey</code> determines which "bucket" a user falls into. Users with the same <code>targetingKey</code> always receive the same variant for a given flag.</div>

Most applications run several asynchronous tasks at startup, such as fetching data from another service or loading configuration. This example shows only feature flag initialization. As a best practice, start all of your startup promises together and await them as a group (for example, with `Promise.all`) right before the results are needed, rather than awaiting each one sequentially. This keeps total startup time close to the slowest task instead of the sum of all of them.

## Evaluate flags

After the provider is initialized, you can evaluate flags anywhere in your application. Flag evaluation is _local and instantaneous_—the SDK uses locally cached data, so no network requests occur when evaluating flags.

### Get a client

Retrieve the OpenFeature client to evaluate flags:

{{< code-block lang="javascript" >}}
const client = OpenFeature.getClient();
{{< /code-block >}}

### Boolean flags

Use `getBooleanValue(key, defaultValue)` for flags that represent on/off or true/false conditions:

{{< code-block lang="javascript" >}}
const isNewCheckoutEnabled = client.getBooleanValue('checkout_new', false);

if (isNewCheckoutEnabled) {
  showNewCheckoutFlow();
} else {
  showLegacyCheckout();
}
{{< /code-block >}}

### String flags

Use `getStringValue(key, defaultValue)` for flags that select between multiple variants or configuration strings:

{{< code-block lang="javascript" >}}
const theme = client.getStringValue('ui_theme', 'light');

switch (theme) {
  case 'dark':
    setDarkTheme();
    break;
  case 'light':
  default:
    setLightTheme();
}
{{< /code-block >}}

### Number flags

Use `getNumberValue(key, defaultValue)` for numeric flags such as limits, percentages, or multipliers:

{{< code-block lang="javascript" >}}
const maxItems = client.getNumberValue('cart_items_max', 20);
const priceMultiplier = client.getNumberValue('pricing_multiplier', 1.0);
{{< /code-block >}}

### Object flags

Use `getObjectValue(key, defaultValue)` for structured configuration data:

{{< code-block lang="javascript" >}}
const config = client.getObjectValue('promo_banner_config', {
  color: '#00A3FF',
  message: 'Welcome!',
});
{{< /code-block >}}

### Flag evaluation details

When you need more than just the flag value, use the detail methods. These return both the evaluated value and metadata explaining the evaluation:

{{< code-block lang="javascript" >}}
const details = client.getBooleanDetails('checkout_new', false);

console.log(details.value);       // Evaluated value (true or false)
console.log(details.variant);     // Variant name, if applicable
console.log(details.reason);      // Why this value was chosen
console.log(details.errorCode);   // Error code, if evaluation failed
{{< /code-block >}}

## Complete example

Here's a complete example showing how to set up and use Datadog Feature Flags in a JavaScript application:

```javascript
import { DatadogProvider, withTimeout } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

// Initialize the Datadog provider
const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  flagConfigurationFetch: withTimeout(globalThis.fetch, 5_000),
});

// Set the evaluation context
const evaluationContext = {
  targetingKey: 'user-123',
  user_id: '123',
  user_role: 'admin',
};

await OpenFeature.setProviderAndWait(provider, evaluationContext);

// Get the client and evaluate flags
const client = OpenFeature.getClient();
const showNewFeature = client.getBooleanValue('new_feature', false);

if (showNewFeature) {
  console.log('New feature is enabled!');
}
```

## Update the evaluation context

To update the evaluation context after initialization (for example, when a user logs in), use `OpenFeature.setContext()`:

{{< code-block lang="javascript" >}}
await OpenFeature.setContext({
  targetingKey: user.id,
  user_id: user.id,
  email: user.email,
  plan: user.plan,
});
{{< /code-block >}}

## Configure browser provider options

The web provider also supports these optional settings:

| Option | Default | Use |
| --- | --- | --- |
| `trackExposures` | `true` | Send exposure events to the exposures intake. Available in version 2.3.0 and later. Replaces the deprecated `enableExposureLogging` option. To record exposures in your own data store, see [Record Feature Flag Exposures in Your Own Data Store][7]. |
| `enableFlagEvaluationTracking` | `true` | Send aggregated flag evaluation telemetry. |
| `enableRumFeatureFlagTracking` | `true` | Add flag evaluations to RUM events when Browser RUM is available. Enabling this option can increase RUM-billed event counts. |
| `enableEvaluationTelemetryOptOutParameter` | `false` | In version `2.2.0` or later, honor the Boolean `dd_evaluation_telemetry_opt_out` context attribute. See [Flag evaluation opt-out](#flag-evaluation-opt-out). |
| `experimentationOptOutMode` | `ExperimentationOptOutMode.Disabled` | In version `2.2.0` or later, select how to honor the `dd_experimentation_opt_out_at` context timestamp. See [Experimentation opt-out](#experimentation-opt-out). |
| `flagEvaluationTrackingInterval` | `10000` ms | Flush interval for flag evaluation telemetry. |
| `initialFlagsConfiguration` | unset | Supply context-matching precomputed data as a fallback if fetching fails. See [Supply initial precomputed fallback data](#supply-initial-precomputed-fallback-data). |
| `flaggingProxy` | unset | Fetch flags through a proxy instead of `site`. |
| `customHeaders` | unset | Add headers to flag-fetch requests. |
| `overwriteRequestHeaders` | `false` | Replace default request headers with `customHeaders`. |
| `flagConfigurationFetch` | `globalThis.fetch` | Provide a Fetch-compatible implementation for flag configuration requests. |
| `flagSelection` | unset | Load only the flags that match a set of tags or key patterns. See [Load a subset of flags](#load-a-subset-of-flags). |

### Supply initial precomputed fallback data

Use `initialFlagsConfiguration` to supply precomputed assignments, such as configuration delivered by your application at startup. In browser SDK 2.0.0, `DatadogProvider` still attempts a configuration fetch during initialization. If fetching fails and the supplied configuration matches the effective evaluation context, the provider uses it and reports `STALE` status. If the context does not match, the provider checks its persistent cache instead; without a matching fallback, initialization fails.

For a portable precomputed configuration string, parse it and restore its associated context:

```javascript
import {
  configurationFromString,
  DatadogProvider,
  getPrecomputedContext,
} from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const configuration = configurationFromString('<PRECOMPUTED_CONFIGURATION_WIRE>');
const context = getPrecomputedContext(configuration);
if (context === undefined) {
  throw new Error('Expected a precomputed configuration with an evaluation context');
}

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  initialFlagsConfiguration: configuration,
});

await OpenFeature.setProviderAndWait(provider, context);
```

Supply precomputed assignments generated for the same evaluation context that the provider uses. Include any RUM user attributes that the provider adds. Subsequent context changes still attempt to fetch assignments; initial data does not become a rules-based configuration.

This option does **not** skip the initialization request. To initialize entirely from supplied configuration, use [application-managed configuration](#advanced-application-managed-configuration).

### Set a timeout and retries for flag configuration requests

The browser provider does not add a timeout or retries by default. In npm installations of `@datadog/openfeature-browser` 1.4.0 and later, use `withTimeout` and `withRetry` to limit each request attempt and retry transient failures. These helpers are not available in the CDN bundle.

<div class="alert alert-info">The <code>flagConfigurationFetch</code> option applies only to flag configuration requests. It does not affect exposure, aggregated flag evaluation, or RUM telemetry requests.</div>

{{< code-block lang="javascript" >}}
import { DatadogProvider, withRetry, withTimeout } from '@datadog/openfeature-browser';

const provider = new DatadogProvider({
  // Other provider options...
  flagConfigurationFetch: withRetry(withTimeout(globalThis.fetch, 5_000), 1),
});
{{< /code-block >}}

`withTimeout(fetch, timeoutMs)`
: Sets the timeout in milliseconds for each request attempt, including the complete response-body download. Set the timeout to `0` to disable the timer. Accepted values are non-negative integers up to `2_147_483_647`.

`withRetry(fetch, retryCount)`
: Sets the number of retries after the initial request. Set the retry count to `0` to disable retries. Accepted values are integers from `0` to `10`. Retries cover Fetch `TypeError` failures, timeout errors, HTTP 408, and HTTP 5xx responses. Caller cancellation and HTTP 429 responses are not retried. Retries use randomized exponential backoff capped at 30 seconds. For HTTP 503, a valid `Retry-After` value up to 30 seconds is a minimum delay before the backoff. A response that requests a longer delay is not retried. Browsers report network, CORS, and CSP failures as `TypeError`, so the wrapper cannot separate these causes.

In the example, `withTimeout` is inside `withRetry`. Therefore, each attempt has its own five-second timeout, and `1` allows one retry after the initial request.

### Load a subset of flags

In `@datadog/openfeature-browser` 2.2.0 and later, use `flagSelection` to load only the flags your application needs instead of every flag in the environment. Loading a subset reduces the size of the flag configuration that the SDK downloads and caches, which helps when an environment contains flags for many applications.

Pass `flagSelection` to the provider when you create it. The selection is fixed for the provider's lifetime. To load a different set of flags, create a new provider.

`flagSelection` accepts two optional lists:

`tags`
: Flag tags to match, such as `app:checkout-web`. A flag matches if it has any of the listed tags. Tags match exactly and are case-sensitive.

`keyPatterns`
: Patterns to match against the whole flag key. `*` matches any sequence of characters, including none, anywhere in the pattern. Every other character, including `?`, `[`, `]`, `{`, and `}`, matches only itself. For example, `checkout-*` matches `checkout-banner` but not `new-checkout-banner`, and `*-checkout-*` matches `new-checkout-banner`.

A flag loads if it matches any listed tag **or** any key pattern. In the following example, the SDK loads every flag tagged `app:checkout-web` and every flag whose key starts with `checkout-`:

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  flagSelection: {
    tags: ['app:checkout-web'],
    keyPatterns: ['checkout-*'],
  },
});
```

<div class="alert alert-warning">Team tags can change when flag ownership changes, which changes the flags your application loads. Instead of selecting by team tags, add tags to your flags specifically for selection, such as <code>app:checkout-web</code>.</div>

#### Limits and validation

Before sending the selection, the SDK trims leading and trailing whitespace from each value, removes empty values and duplicates, and sorts each list. After this processing, the selection must meet these limits:

- `tags` contains at most 31 values.
- `keyPatterns` contains at most 31 values.
- Each tag is at most 200 bytes (UTF-8).
- Each key pattern is at most 200 bytes (UTF-8).

A selection cannot include a tag longer than 200 bytes, so keep the tags you add to flags for selection at 200 bytes or less.

If both lists are empty after this processing, the SDK sends no selection and loads the full flag configuration without logging an error.

If the flag selection is malformed or exceeds a limit, the SDK does not send it in the flag configuration request, logs an error to the browser console, and loads the full flag configuration.

Because the SDK checks these limits first, selections that fail them never reach Datadog. Datadog can still ignore a selection that passes these checks, for example when the selection is too long to send in one request. In that case, Datadog returns the full flag configuration with a `DD-Flag-Selection-Ignored` header that gives one of the following reasons, and the SDK logs an error to the browser console:

| Reason | Meaning |
| --- | --- |
| `too_many_values` | A list contains more than 31 values, or the selection is too long to send in one request. |
| `invalid_tag` | A tag is longer than 200 bytes. |
| `invalid_key_pattern` | A key pattern is longer than 200 bytes. |
| `malformed_selection` | The selection could not be parsed. |
| `tag_load_failed` | Flag tags could not be loaded for this request. The full configuration is returned so that evaluation can continue. |

The SDK logs these errors to the browser console:

| Message | Cause |
| --- | --- |
| `Datadog Browser SDK: flagSelection was not sent (<REASON>: <DETAIL>). Loading the full flag configuration.` | The selection is malformed or exceeds a limit. |
| `Datadog Browser SDK: flagSelection was ignored by the server (<REASON>). Loaded the full flag configuration.` | Datadog ignored the selection. See the reasons in the previous table. |

If you route flag configuration requests through a proxy, see [Proxy Feature Flag SDK Traffic][8] for the header your proxy must pass through.

#### Evaluate flags outside the selection

Flags outside the selection are not loaded. Evaluating one of these flags returns the default value you supply, with the error code `FLAG_NOT_FOUND`:

{{< code-block lang="javascript" >}}
const client = OpenFeature.getClient();
// 'search-ranking' has no app:checkout-web tag and does not match checkout-*
const details = client.getBooleanDetails('search-ranking', false);

console.log(details.value);     // false (the supplied default)
console.log(details.errorCode); // 'FLAG_NOT_FOUND'
{{< /code-block >}}

#### Initial configuration is not filtered

`flagSelection` does not filter configuration that you supply with `initialFlagsConfiguration`. The SDK uses that configuration as provided. For details, see the [Supply initial precomputed fallback data](#supply-initial-precomputed-fallback-data) section.

#### Rules-based configuration

`fetchRulesConfiguration()` from `@datadog/openfeature-browser/rules-based` accepts the same `flagSelection` option, with the same matching rules and limits. The request URL, including the encoded selection, must be at most 8,192 bytes. If it would be longer, the SDK does not send the selection, logs a `too_many_values` error to the browser console, and loads the full configuration. See [Browser Rules-Based Evaluation][4].

The SDK sends the selection as `selected_flag_tags` and `selected_flag_key_patterns` query parameters, with one parameter for each value. If you route this request through a proxy or a custom `fetch` implementation, forward all of these parameters unchanged. If you cache the response, include these parameters in the cache key so that requests with different selections do not share a cached response.

## Record exposures in your own data store

Use `ExposureHook` to record exposures in your own logs, data warehouse, or analytics pipeline. It calls your code after each flag evaluation with the same exposure decision that the provider uses for Datadog. To stop sending exposures to Datadog, set `trackExposures: false`. This requires `@datadog/openfeature-browser` 2.3.0 or later. See [Record Feature Flag Exposures in Your Own Data Store][7].

## Control flag evaluation telemetry and experiment participation

In `@datadog/openfeature-browser` version `2.2.0` or later, use separate controls to manage flag evaluation telemetry and experiment participation for each subject. Both controls are disabled by default. For shared behavior and policy selection across client SDKs, see [Flag Evaluation and Experimentation Opt-Out][9].

### Flag evaluation opt-out

Set `enableEvaluationTelemetryOptOutParameter` to `true` when you create the provider. Then set `dd_evaluation_telemetry_opt_out` to Boolean `true` in the subject's evaluation context:

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  enableEvaluationTelemetryOptOutParameter: true,
});

await OpenFeature.setProviderAndWait(provider, {
  targetingKey: 'user-123',
  dd_evaluation_telemetry_opt_out: true,
});
```

Setting the attribute to `true` suppresses new flag evaluation events, aggregated evaluation counts, and automatic RUM flag annotations for the subject. Only Boolean `true` activates suppression. A missing attribute, `false`, or another type, such as the string `'true'`, does not activate suppression.

The control does not change flag results or experiment participation. It does not suppress experiment exposures, customer hooks, or unrelated application telemetry. It does not remove queued events or existing RUM annotations.

The attribute remains in assignment requests and exposure attributes. Targeting rules can use it, which can change assignments. Changing it follows the normal context refresh process and can produce another exposure under the existing deduplication rules.

To resume flag evaluation telemetry, preserve the other context attributes and set the value to `false`:

```javascript
await OpenFeature.setContext({
  ...OpenFeature.getContext(),
  dd_evaluation_telemetry_opt_out: false,
});
```

Flag evaluation opt-out is not a general consent system. Assignment requests and exposures can still contain subject data.

### Experimentation opt-out

Set `experimentationOptOutMode` when you create the provider. Your application records and stores the subject's preference timestamp in `dd_experimentation_opt_out_at`.

| Mode | Behavior when a valid timestamp is present |
| --- | --- |
| `ExperimentationOptOutMode.Disabled` | Ignore the attribute. This is the default. |
| `ExperimentationOptOutMode.Immediate` | Exclude the subject from all allocations that log experiment exposures, including holdouts. |
| `ExperimentationOptOutMode.FutureExperimentsOnly` | Allow exposure-logging allocations activated strictly before the timestamp. Skip allocations activated at or after it, or without activation metadata. Holdouts use the same policy. |

An allocation defines how targeting rules assign flag variants. Exclusion applies to control variants and 100% experiment allocations as well as other experiment variants. Evaluation continues through ordinary feature allocations in their existing order. If none match, the SDK returns the application default. Skipped allocations do not log exposures.

```javascript
import { DatadogProvider, ExperimentationOptOutMode } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  experimentationOptOutMode: ExperimentationOptOutMode.Immediate,
});

await OpenFeature.setProviderAndWait(provider, {
  targetingKey: 'user-123',
  // Use the subject's stored preference timestamp.
  dd_experimentation_opt_out_at: '2026-10-19T12:00:00Z',
});
```

Use `ExperimentationOptOutMode.FutureExperimentsOnly` to exclude experiments based on their activation time. This mode checks allocation activation time, not the subject's enrollment history. An older allocation can still assign the subject for the first time.

Supply a valid timestamp in the format `YYYY-MM-DDTHH:mm:ss[.fraction]`, followed by `Z` or a numeric offset such as `-04:00`. For example, `2026-10-19T12:00:00Z` and `2026-10-19T08:00:00-04:00` represent the same instant. Comparisons retain nanosecond precision; fractional digits beyond nanoseconds are truncated. Empty strings, Boolean values, `null`, invalid dates, and timestamps without a timezone are invalid.

With an enabled mode, an invalid timestamp prevents assignment requests. Flag evaluations return the application default with `INVALID_CONTEXT`.

Both enabled modes apply immediately. A future timestamp does not schedule a preference change. In `Immediate` mode, any valid timestamp excludes the subject immediately. In `FutureExperimentsOnly` mode, a future cutoff still permits experiments activated before that cutoff.

To update the preference, call `OpenFeature.setContext()` with the stored timestamp and the subject's other attributes. Keep `targetingKey` unchanged. To permit experimentation again, remove the attribute:

```javascript
const context = { ...OpenFeature.getContext() };
delete context.dd_experimentation_opt_out_at;
await OpenFeature.setContext(context);
```

With either enabled mode, context changes withhold previous assignments until matching assignments arrive. This also applies to subjects without an opt-out timestamp. Evaluations return the application default with `PROVIDER_NOT_READY` while waiting, including after a failed refresh. The provider rejects responses that do not confirm the requested opt-out policy.

Experimentation opt-out does not suppress flag evaluation telemetry. Enable flag evaluation opt-out separately if both controls are needed. Immediate withdrawal can change a subject's experience during an experiment; account for this when interpreting experiment results.

### Opt-out with application-managed configuration

`DatadogCoreProvider` accepts both controls and applies experimentation exclusion locally to rules-based configuration. Datadog evaluation and RUM tracking hooks honor its flag evaluation telemetry policy; exposure hooks remain enabled.

For precomputed configuration, pass the same `experimentationOptOutMode` to `fetchPrecomputedConfiguration` and the provider. Pass the same context, including opt-out attributes, to the fetch function and OpenFeature. Your application must fetch replacement assignments when the context changes. Precomputed experimentation opt-out requires backend support for the selected mode.

See [Browser Rules-Based Evaluation][4] for configuration and tracking-hook setup.

## Advanced: application-managed configuration

Use `DatadogCoreProvider` from `@datadog/openfeature-browser/rules-based` in SDK 2.0.0 and later only when your application needs to own configuration delivery or evaluate rules locally across context changes. Your application supplies and refreshes configuration with `setConfiguration()` and explicitly registers and manages any tracking hooks.

For setup, configuration formats, and optional tracking, see [Browser Rules-Based Evaluation][4]. Keep `DatadogProvider` for the managed setup described on this page.

## Override flags in your browser

To browse your organization's flags and override them locally while you develop, compose the `DatadogDevtools` wrapper into your provider stack and use the **Feature Flags** tab in the [Datadog Browser SDK developer extension][3].

## Limit the age of stale flags

Use the `maxStaleAge` provider option to limit how long the provider serves flags without a new response. It is not a response signing option, and it applies in all response signing modes, including `'off'`. It applies to flags in memory and to flags from the persistent cache. By default, there is no limit.

{{< code-block lang="javascript" >}}
const provider = new DatadogProvider({
  clientToken: '<CLIENT_TOKEN>',
  env: '<ENV_NAME>',
  // Stop serving flags that are more than 1 hour old.
  maxStaleAge: 60 * 60 * 1000,
})
{{< /code-block >}}

`maxStaleAge` is a time in milliseconds. A value that is not a finite number greater than 0 causes the error `Invalid maxStaleAge` when you create the provider.

The age starts when the provider fetches the flags. The provider measures it with the device clock and with `performance.now()`, so a device clock that is set back cannot make the age longer.

When the flags are older than `maxStaleAge`, the provider changes to `ERROR` and emits one `PROVIDER_ERROR` event. Evaluations return the default value with reason `ERROR`, error code `GENERAL`, and the message `The flags are older than maxStaleAge.` The evaluation details and the event do not contain `responseSigningFailureReason`. New flags change the status to `READY` and emit `PROVIDER_READY`. The provider does not use cached flags that are already older than `maxStaleAge`.

Set `maxStaleAge` if a network component, such as a proxy, can block flag refreshes. See [Limit the age of stale flags][14].

## Verify flag responses with response signing

{{< callout url="https://www.datadoghq.com/support/" btn_hidden="true" header="Response signing is in Preview" >}}
Feature Flags response signing is in Preview. It works only with the Datadog staging flag endpoint. Production sites are not supported yet. To request access, contact <a href="https://www.datadoghq.com/support/">Datadog Support</a> or your account team.<br><br>The response signing SDK option is experimental. Its name and behavior can change before general availability.
{{< /callout >}}

Response signing protects flag assignments from response tampering and replay. The SDK verifies that each response comes from Datadog (origin attestation) and answers the current request. The signature uses a profile of RFC 9421 HTTP Message Signatures. For the threat model and trust model, see [Verify Flag Responses with Response Signing][10].

<!-- TODO: set the first SDK release version that includes response signing. -->
Response signing requires `@datadog/openfeature-browser` version `X.Y.Z` or later.

Response signing works only on the Datadog staging site, `datad0g.com`. To enable it, set `site` to `datad0g.com` and set `experimentalResponseSigning` when you create the provider:

{{< code-block lang="javascript" >}}
const provider = new DatadogProvider({
  clientToken: '<CLIENT_TOKEN>',
  site: 'datad0g.com',
  env: '<ENV_NAME>',
  experimentalResponseSigning: { mode: 'required' },
})
{{< /code-block >}}

`experimentalResponseSigning` accepts these options:

`mode`
: `'off'` (default): The SDK does not request or verify signatures. Requests and responses are the same as without this option.
: `'observe'`: The SDK requests a signature and verifies it, but it also accepts responses that fail verification. Use this mode to test signing in your application before you enforce it.
: `'required'`: The SDK requests a signature and uses only verified responses. If verification fails, the SDK rejects the response.

`expireVerifiedFlags`
: `false` (default) or `true`. Applies to `'required'` mode only. If `true`, the provider returns default values immediately when the signature of the last verified response expires. See [Signature expiry](#signature-expiry).

On a site other than `datad0g.com`, including the default site:

- `'observe'` has no effect. The SDK logs one warning, sends the ordinary request without signing headers, and does not verify flags.
- `'required'` fails closed. The SDK logs one error, sends no assignment request, and enters its error state. Every fetch fails with `Flag response signing failed (unsupported-site): ...`, and evaluations return the default value.

You do not need to configure keys or certificates. The SDK contains the Datadog staging root certificate, and Datadog rotates signing certificates automatically.

In the browser, signing does not protect against a user who can change the page or its scripts. See [Limits of response signing][12].

Response signing does not support `flaggingProxy` or a custom flag endpoint. The SDK must send flag assignment requests to the Datadog staging flag endpoint. In `'required'` mode, the SDK fails closed for a proxy or custom flag endpoint: it sends no flag request, and evaluations return default values. In `'observe'` mode, response signing stays off for it. A network proxy that forwards requests and responses without change does not affect verification. A proxy that changes the response body or a covered header causes verification to fail. A signed request rejects redirects. If you set a custom `flagConfigurationFetch`, it must send the request without change and return the exact response bytes and headers.

In `'required'` mode, initialization waits for a verified response. The provider has no default initialization timeout, so a slow response delays the provider for as long as the request takes.

### Cross-origin headers

The browser reads only the response headers that the server exposes with CORS. The Datadog flag endpoint sends the necessary CORS headers. A cross-origin request with response signing needs these headers:

- `Access-Control-Allow-Headers` must contain `Accept-Signature`, `Content-Digest`, and `x-dd-feature-flags-signing`.
- `Access-Control-Expose-Headers` must contain `Signature-Input`, `Signature`, `x-datadog-feature-flags-content-digest`, `x-datadog-feature-flags-signing-certificate`, `x-datadog-feature-flags-signing-chain`, `x-datadog-feature-flags-signing-skipped`, and `DD-Flag-Selection-Ignored`.

If a header is not exposed, the SDK cannot read it. The response then fails with `missing-proof` or `invalid-proof`.

### Serve the verifier files with the CDN bundle

In `'observe'` and `'required'` modes, the SDK loads the verifier code as a separate script file. If you install the SDK from npm, your bundler includes this file. If you use the CDN bundle, do these steps:

1. Serve the `chunks/` directory in the same directory as `datadog-openfeature-browser.js`.
1. Serve each SDK release from its own versioned directory. The chunk filenames contain a content hash, so a cached main file can request chunk files of its own release only.
1. If your page has a Content Security Policy without `strict-dynamic`, allow scripts from the chunk location.

The chunk loads without Subresource Integrity. An `integrity` attribute on the main script does not cover the verifier code.

If the verifier does not load within 5 seconds, `'required'` mode sends no assignment request and reports the reason `verifier-unavailable`. `'observe'` mode sends the request without signing. The SDK tries to load the verifier again on the next fetch.

### Confirm that response signing works

1. Open your browser developer tools and select the **Network** tab.
1. Find the flag assignment request.
1. Confirm that the request includes the `Accept-Signature`, `Content-Digest`, and `x-dd-feature-flags-signing` headers.
1. Confirm that the response includes the `Signature-Input`, `Signature`, and `x-datadog-feature-flags-signing-chain` headers.
1. Confirm that flag evaluations return assigned values, not reason `ERROR`.

At runtime, `DatadogProvider.responseSigningVersion` returns `1` in SDK versions that support response signing.

### Verification failures

In `'required'` mode, the provider rejects a response that fails verification. It does not retry the request without signing.

- When a signing failure makes initialization or a context change fail, the OpenFeature SDK emits one `PROVIDER_ERROR` event. The event message contains the verification failure message, `Flag response signing failed (<code>): <what failed>. <fix hint>.`, where `<code>` is a [reason code][11]. OpenFeature can add a prefix to the message. This event has no error code and no metadata, because the OpenFeature SDK copies only the message. Do not filter signing failures on `errorCode`.
- If no verified assignments are available for the evaluation context, evaluations return the default value with reason `ERROR`, error code `GENERAL`, and the same message. The evaluation details also contain the reason code in `flagMetadata.responseSigningFailureReason`.
- To get the reason code, read `responseSigningFailureReason`, not the message. The message text can change. The type `ResponseSigningFailureReason`, exported from `@datadog/openfeature-browser`, lists the codes.
- If a refresh fails, also because of a verification failure, and verified assignments for the same evaluation context are available, the client continues to serve them in the `STALE` state, not the `ERROR` state.
- If the verifier code does not load, the provider sends no flag request and reports the reason `verifier-unavailable`. See [Serve the verifier files with the CDN bundle](#serve-the-verifier-files-with-the-cdn-bundle).
- The provider keeps verified assignments in memory only. It does not use the persistent cache or `initialFlagsConfiguration` in this mode. After a page reload, evaluations return default values until the first verified response arrives.
- Verification uses the device clock, raised to at least a floor in the SDK release and a stored high-water mark from earlier verified responses. The SDK rejects a signature if its issue time is more than 30 seconds after that time, or if its expiry time is at or before that time. After verification, the SDK treats the signature as expired if the device clock reads more than 30 seconds earlier than the device time at verification. See [Device clock][13].

Error messages do not contain the client token, the evaluation context, the response, or certificate data.

In `'observe'` mode, verification failures do not emit provider errors or change evaluation reasons. When verification fails, the SDK writes a warning to the browser console the first time it sees each reason code. The warning ends with `Flags are not verified.` On an unsupported site, the SDK writes one different warning.

### Signature expiry

Each signature expires at most 5 minutes after Datadog issues it. It can expire sooner. In `'required'` mode, `expireVerifiedFlags` sets what the provider does when the signature of the last verified response expires:

- `expireVerifiedFlags: false` (default): The provider continues to serve the last verified flags. Its status changes from `READY` to `STALE`, and it emits one `PROVIDER_STALE` event. The SDK does not fetch again by itself. See [Fetch again before expiry](#fetch-again-before-expiry).
- `expireVerifiedFlags: true`: The provider stops serving the verified flags at the expiry time. Its status changes to `ERROR`, it emits one `PROVIDER_ERROR` event with error code `GENERAL` and `metadata.responseSigningFailureReason` set to `expired-proof`. Evaluations return default values with reason `ERROR` and the same code in `flagMetadata.responseSigningFailureReason`.

In both settings, a new verified response changes the status to `READY` and emits `PROVIDER_READY`. The provider detects expiry with a timer at the expiry time and with a check at each flag evaluation.

{{< code-block lang="javascript" >}}
// Return default values when the signature expires.
experimentalResponseSigning: { mode: 'required', expireVerifiedFlags: true }
{{< /code-block >}}

<div class="alert alert-warning">With the default setting, a network attacker who blocks refreshes can keep the flags at their last verified values. The attacker cannot change the values. The guarantee is that Datadog verified the values once, not that they are fresh. If your application must use default values instead of old verified values, set <code>expireVerifiedFlags: true</code>, or limit the age of stale flags with <code>maxStaleAge</code>. See <a href="#limit-the-age-of-stale-flags">Limit the age of stale flags</a>.</div>

#### Fetch again before expiry

The SDK does not fetch flag assignments again when a signature expires. To get a new verified response, call `OpenFeature.setContext()` with the current context. This call starts a new fetch, also when the context does not change:

{{< code-block lang="javascript" >}}
await OpenFeature.setContext(OpenFeature.getContext());
{{< /code-block >}}

If you set `expireVerifiedFlags` to `true`, fetch again before the signature expires. Leave time for network latency. For example, fetch again every 2 minutes while the application is in use.

## Testing

You can test against a dedicated Datadog test environment with the real `DatadogProvider`, or swap it for OpenFeature's `InMemoryProvider` to control flag values directly in test code. This section shows the in-memory approach, which keeps tests hermetic and offline. `InMemoryProvider` is exported directly from `@openfeature/web-sdk`, so no additional dependency is required.

Unlike the server-side SDK, the Web SDK evaluates flags synchronously after initialization. Still `await` `setProviderAndWait` once in `beforeEach` to ensure the provider is ready.

{{< code-block lang="javascript" >}}
import { beforeEach, afterAll, expect, test } from 'vitest';
import { OpenFeature, TypedInMemoryProvider } from '@openfeature/web-sdk';

const flags = {
  new_checkout_button: {
    variants: { on: true, off: false },
    defaultVariant: 'on',
    disabled: false,
  },
  ui_theme: {
    variants: { dark: 'dark', light: 'light' },
    defaultVariant: 'light',
    disabled: false,
  },
};

beforeEach(async () => {
  await OpenFeature.setProviderAndWait(new TypedInMemoryProvider(flags));
});

afterAll(async () => {
  await OpenFeature.close();
});

test('new checkout button is enabled by default', () => {
  const client = OpenFeature.getClient();
  expect(client.getBooleanValue('new_checkout_button', false)).toBe(true);
});

test('missing flag returns default', () => {
  const client = OpenFeature.getClient();
  expect(client.getBooleanValue('does-not-exist', false)).toBe(false);
});
{{< /code-block >}}

The Web SDK flag shape requires `variants`, `defaultVariant`, and `disabled`. Omitting any of these fails TypeScript compilation; at runtime, evaluating an unknown flag key returns the supplied default. Prefer `TypedInMemoryProvider` over the deprecated `InMemoryProvider` for type-checked flag configurations. The same test pattern works with Jest + jsdom; swap the `vitest` imports for `@jest/globals` and add `jest-environment-jsdom` to your project.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/
[2]: /account_management/api-app-keys/#client-tokens
[3]: /feature_flags/browser_developer_extension/
[4]: /feature_flags/implementation_patterns/browser_rules_based_evaluation/
[5]: /feature_flags/concepts/monthly_flag_configuration_requests/
[6]: /feature_flags/implementation_patterns/browser_rules_based_evaluation/#getting-started
[7]: /feature_flags/guide/record_exposures_in_your_own_data_store/
[8]: /feature_flags/guide/proxy_sdk_traffic/

[9]: /feature_flags/concepts/opt_out/

[10]: /feature_flags/guide/prevent_response_tampering/

[11]: /feature_flags/guide/prevent_response_tampering/#verification-failures

[12]: /feature_flags/guide/prevent_response_tampering/#limits-of-response-signing

[13]: /feature_flags/guide/prevent_response_tampering/#device-clock

[14]: /feature_flags/guide/prevent_response_tampering/#limit-the-age-of-stale-flags

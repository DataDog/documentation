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

Include all targeting attributes available at startup in the evaluation context you pass when you register the provider. The provider uses this context for its first flag configuration request. Use `OpenFeature.setContext()` to [update the evaluation context](#update-the-evaluation-context) when it changes after initialization.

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
| `recordExposures` | `true` | Record evaluations through this provider as exposures. Set to `false` to evaluate without recording an exposure. See [Record the exposure at a later evaluation](#record-the-exposure-at-a-later-evaluation). |
| `trackEvaluations` | `true` | Send flag evaluation events and RUM feature flag evaluations for this provider. Set to `false` to turn off both for this provider. See [Record the exposure at a later evaluation](#record-the-exposure-at-a-later-evaluation). |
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

## Record the exposure at a later evaluation

Some applications assign a variant before the subject experiences it. For example, an application chooses which version of a notification to show, and the subject sees that version when they open the notification. To record the exposure at the later evaluation only, register a second provider under its own OpenFeature domain with exposures and evaluation telemetry turned off. Keep the default provider for all other evaluations:

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const options = {
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
};
const context = { targetingKey: 'user-123' };

await OpenFeature.setProviderAndWait(new DatadogProvider(options), context);
await OpenFeature.setProviderAndWait(
  'no-exposures',
  new DatadogProvider({ ...options, recordExposures: false, trackEvaluations: false }),
  context
);

// When preparing the notification: the variant, with no exposure or evaluation telemetry.
const planned = OpenFeature.getClient('no-exposures').getStringValue('notification-copy', 'control');

// When the subject opens the notification: the same variant, and the exposure.
const seen = OpenFeature.getClient().getStringValue('notification-copy', 'control');
```

| Provider option | When set to `false` |
| --- | --- |
| `recordExposures` | Evaluations through the provider are not exposures. The provider sends nothing to the exposures intake, doesn't read or write the exposure cache, and `ExposureHook` reports `isExposure()` as `false`. A later evaluation of the same flag through another provider still records the exposure. |
| `trackEvaluations` | The provider sends no flag evaluation events and adds no feature flag evaluations to RUM. |

Both options default to `true` and apply only to the provider that you create with them, including through the shared hooks from `createDatadogExposureLoggingHook`, `createDatadogEvaluationLoggingHook`, and `createDatadogRumTrackingHook`. They can only narrow the other tracking options, and never turn tracking back on. Neither option changes flag values or assignment.

- `recordExposures: false` differs from `trackExposures: false`. With `trackExposures: false`, the provider keeps recording exposures and stops only sending them to Datadog.
- Each provider fetches its own assignments. Pass the same evaluation context to both providers so that they return the same variant. If assignments change between the two fetches, the providers can return different variants.
- Experiment results count only recorded exposures. If a subject experiences a variant without an evaluation through the default provider, the subject is missing from the results. Use the second provider only for evaluations that come before an evaluation that records the exposure.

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

Setting the attribute to `true` suppresses new flag evaluation events and client-side aggregated evaluation-event counts for the subject. It does not suppress RUM Feature Flag Tracking, which does not include subject identifiers or evaluation-context data. Only Boolean `true` activates suppression. A missing attribute, `false`, or another type, such as the string `'true'`, does not activate suppression.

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

## Authorize assignment downloads

Use subject authorization to restrict assignment downloads to authenticated users or accounts. Follow [Subject Authorization][11] to register an OIDC provider and configure the environment.

In `@datadog/openfeature-browser` version `2.4.0` or later, pass a backend-issued JWT in the reserved `dd_assignment_token` evaluation context field.

The token must be a nonempty string of printable ASCII characters without whitespace. Other values are omitted from assignment requests.

Register the provider in a dedicated OpenFeature domain so other providers do not share the token-bearing context. Use that domain for context updates and flag evaluations:

{{< code-block lang="javascript" >}}
const domain = 'authorized-feature-flags';
const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
});

// Obtain this token from your authenticated backend session.
const assignmentToken = '<SUBJECT_JWT>';

await OpenFeature.setProviderAndWait(domain, provider, {
  targetingKey: 'user-123',
  country: 'US',
  dd_assignment_token: assignmentToken,
});

const client = OpenFeature.getClient(domain);
const enabled = client.getBooleanValue('checkout_new', false);
{{< /code-block >}}

The token's `sub` must match `targetingKey`, and its `environment_id` must identify the environment selected by `env`. The SDK forwards the token in the reserved `DD-Assignment-Token` header. It does not parse JWT claims or refresh tokens automatically.

### Refresh tokens and change subjects

Obtain a replacement token from your backend before expiration. Supply it with the complete context, including the targeting key and targeting attributes:

{{< code-block lang="javascript" >}}
await OpenFeature.setContext(domain, {
  targetingKey: 'user-123',
  country: 'US',
  dd_assignment_token: '<REPLACEMENT_SUBJECT_JWT>',
});
{{< /code-block >}}

For a different subject, update `targetingKey` and supply a token issued for that subject in the same context update. Omitting `dd_assignment_token`, or setting it to `null` or an empty string, removes the credential. Removing a token does not disable authorization on the environment.

Each token update triggers an assignment download. Avoid unnecessary token-only updates: a refreshed response can reset exposure deduplication and cause another exposure on the next flag evaluation.

Token expiration or removal does not clear assignments already downloaded by the SDK.

### Token handling and proxies

The SDK excludes `dd_assignment_token` from Datadog targeting attributes, telemetry, and assignment-cache data. Keep tokens out of application logs.

**Note**: Use a dedicated OpenFeature domain to avoid sharing the token with other providers. Application hooks, including global hooks, can still read it. Do not log or forward `dd_assignment_token` from hooks.

If you use a [proxy][8], forward `DD-Assignment-Token`, allow it in CORS preflight responses, and include CORS headers on error responses. Otherwise, the browser can block the request or prevent the SDK from recognizing an authorization rejection. Set the credential through the evaluation context; custom headers and RUM attributes cannot supply it.

## Advanced: application-managed configuration

Use `DatadogCoreProvider` from `@datadog/openfeature-browser/rules-based` in SDK 2.0.0 and later only when your application needs to own configuration delivery or evaluate rules locally across context changes. Your application supplies and refreshes configuration with `setConfiguration()` and explicitly registers and manages any tracking hooks.

For setup, configuration formats, and optional tracking, see [Browser Rules-Based Evaluation][4]. Keep `DatadogProvider` for the managed setup described on this page.

## Override flags in your browser

To browse your organization's flags and override them locally while you develop, compose the `DatadogDevtools` wrapper into your provider stack and use the **Feature Flags** tab in the [Datadog Browser SDK developer extension][3].

## Limit the age of flags

Two optional provider settings limit how long the provider uses flags without a new response from Datadog. Both are in milliseconds, and both are off by default. They apply in all response signing modes, including `'off'`, and to flags from the persistent cache and `initialFlagsConfiguration`.

| Setting | After the limit | Provider status | Evaluation reason |
| --- | --- | --- | --- |
| `staleAfter` | The provider still serves the flags. | `STALE` | `STALE` |
| `expireAfter` | The provider returns default values. | `ERROR` | `ERROR`, with error code `GENERAL` |

{{< code-block lang="javascript" >}}
const provider = new DatadogProvider({
  clientToken: '<CLIENT_TOKEN>',
  env: '<ENV_NAME>',
  staleAfter: 60 * 60 * 1000, // 1 hour: serve with reason STALE
  expireAfter: 24 * 60 * 60 * 1000, // 24 hours: return default values
})
{{< /code-block >}}

- Set `expireAfter` if a network component, such as a proxy, can block flag refreshes. Without a limit, this component can keep old flag values in use for as long as it blocks refreshes. `staleAfter` only tells your application that the flags are old.
- The age counts from when the provider sent the request for the flags. After a page reload, the provider waits only for the rest of each limit.
- A negative value is the same as `0`. `staleAfter: 0` marks every served value `STALE`, and `expireAfter: 0` serves no flags. `Infinity` sets no limit.
- If `staleAfter` is not less than `expireAfter`, the provider logs a warning, and the flags expire without a stale period.
- When the flags reach `staleAfter`, the provider changes to `STALE` and emits one `PROVIDER_STALE` event. A new response that is younger than `staleAfter` changes the status to `READY`.
- When the flags reach `expireAfter`, the provider changes to `ERROR` and emits `PROVIDER_ERROR`. Evaluations return default values with the message `The flags are older than expireAfter`. The provider does not use cached flags that are already older than `expireAfter`.
- The provider fetches flags only at initialization and when the evaluation context changes. To keep flags in use, call `OpenFeature.setContext()` more often than `expireAfter`.

## Verify flag responses with response signing

Response signing lets the SDK verify that each flag assignment response comes from Datadog and was not changed or replayed. It is in Preview. To enable it and to handle verification failures, see [Verify Flag Responses with Response Signing][10].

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
[11]: /feature_flags/concepts/subject_authorization/

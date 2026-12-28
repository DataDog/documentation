---
title: Record Feature Flag Exposures in Your Own Data Store
description: Use the Datadog ExposureHook to record feature flag exposures in your own logs, data warehouse, or analytics pipeline, and optionally stop sending exposures to Datadog.
further_reading:
- link: "/feature_flags/concepts/experiments/"
  tag: "Documentation"
  text: "Feature Flags and Experiments"
- link: "/experiments/concepts/exposure_sql/"
  tag: "Documentation"
  text: "Exposure SQL Models"
- link: "/experiments/holdouts/#analyze-holdouts-with-your-own-exposure-data"
  tag: "Documentation"
  text: "Analyze holdouts with your own exposure data"
---

## Overview

The Datadog Feature Flags SDKs send _exposures_ to Datadog: records of which subject received which variant of a flag, and when. You can also record these exposures in your own system, such as your logs, a data warehouse, or an analytics pipeline. You can do this instead of sending exposures to Datadog, or in addition to it.

Each supported SDK includes an `ExposureHook`, an [OpenFeature hook][1] that calls your code after every flag evaluation. The hook tells you whether the evaluation is an exposure, and whether it is new. It uses the same decision that the SDK uses when it sends exposures to Datadog, so your records match what Datadog records.

## Supported SDKs

| SDK | Minimum version |
| --- | --- |
| [.NET][12] | `Datadog.FeatureFlags.OpenFeature` 2.3.3, with the Datadog .NET tracer 3.59.0 |
| [Android][14] | `dd-sdk-android-flags` and `dd-sdk-android-flags-openfeature` 3.17.0 |
| [Browser][4] (JavaScript, React, Angular) | `@datadog/openfeature-browser` 2.3.0 |
| [Flutter][13] (Dart) | `datadog_flags` 1.2.0 or `datadog_flags_flutter` 1.2.0, with `openfeature_dart_client_sdk` 0.0.1 |
| [Go][3] | `dd-trace-go` 2.12.0 |
| [iOS][19] (Swift) | `dd-sdk-ios` 3.24.0 and `DatadogOpenFeatureProvider` 0.4.0, with OpenFeature Swift SDK 0.7.1, through Swift Package Manager with Xcode 26 |
| [Java][2] | `dd-java-agent` and `dd-openfeature` 1.68.0 |
| [Node.js][9] | `dd-trace` 6.24.0 (6.x) or 5.135.0 (5.x) |
| [PHP][18] | `dd-trace-php` 2.1.1, with `open-feature/sdk` 2.1 |
| [Python][11] | `ddtrace` 4.18.0 |
| [Ruby][10] | `datadog` 2.49.0, with `openfeature-sdk` 0.5.1 |

## How the SDK identifies exposures

An evaluation is an exposure when it succeeds and selects an allocation that logs exposures, such as an experiment or a holdout. A failed evaluation is not an exposure, including an evaluation that a later hook marks as failed.

The SDK deduplicates exposures for each flag and subject. It records an exposure again only when the subject's allocation, variant, or split changes. A repeated evaluation with the same result is a _cache hit_.

## Record exposures with ExposureHook

Create an `ExposureHook` with a callback and register it with OpenFeature. The callback runs for every completed evaluation, including evaluations that error, evaluations that are not exposures, and repeats. Use `shouldSend()` to keep only new exposures. In PHP, the hook reports every exposure, including repeats, and you deduplicate the records yourself. See the PHP tab.

The callback runs on the evaluation thread, inside your request. Do not write to your data store or do other blocking I/O in the callback. Copy the values you need to a background queue, and write them to your data store from that queue. An error in the callback does not affect the flag evaluation.

{{< tabs >}}
{{% tab ".NET" %}}

{{< code-block lang="csharp" >}}
using System.Collections.Concurrent;
using Datadog.FeatureFlags.OpenFeature;
using OpenFeature;

var exposures = new BlockingCollection<ExposureRecord>(10_000);

Api.Instance.AddHooks(new ExposureHook(evaluation =>
{
    if (!evaluation.ShouldSend)
    {
        return;
    }
    // ExposureRecord is your application's own type.
    // TryAdd drops the record when the queue is full, so the evaluation continues without waiting.
    exposures.TryAdd(new ExposureRecord(
        DateTimeOffset.UtcNow,
        evaluation.TargetingKey,
        evaluation.FlagKey,
        evaluation.AllocationKey,
        evaluation.Variant,
        evaluation.Features));
}));
// A background thread takes records from `exposures` and writes them to your data store.
{{< /code-block >}}

Evaluate flags through an OpenFeature client. A direct call to a `Resolve...ValueAsync` method of the provider runs no hooks, so the SDK records no exposure. To pass callback errors to your logging, give the hook an `ILogger` as its second argument.

To receive evaluations from the provider's experimental synchronous methods, add the hook with `Api.Instance.AddHooks`.

{{% /tab %}}
{{% tab "Android" %}}

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.openfeature.ExposureHook
import dev.openfeature.kotlin.sdk.OpenFeatureAPI
import java.util.concurrent.ArrayBlockingQueue

val exposures = ArrayBlockingQueue<ExposureRecord>(10_000)

OpenFeatureAPI.addHooks(
    listOf(
        ExposureHook { evaluation ->
            if (evaluation.shouldSend()) {
                // ExposureRecord is your application's own type.
                // offer() drops the record when the queue is full, so the evaluation continues without waiting.
                exposures.offer(
                    ExposureRecord(
                        timestamp = System.currentTimeMillis(),
                        subject = evaluation.targetingKey,
                        flag = evaluation.flagKey,
                        allocation = evaluation.allocationKey,
                        variant = evaluation.variant,
                        features = evaluation.features
                    )
                )
            }
        }
    )
)
// A background worker takes records from `exposures` and writes them to your data store.
{{< /code-block >}}

Evaluate flags through an OpenFeature client. A direct call to a `get...Evaluation` method of the provider records no exposure.

The SDK keeps its exposure cache in memory. The cache resets when the app restarts, and when the tracking consent changes from `NOT_GRANTED` to `PENDING` or `GRANTED`. After a reset, the next evaluation of each flag for each subject is a new exposure.

{{% /tab %}}
{{% tab "Browser" %}}

{{< code-block lang="javascript" >}}
import { ExposureHook } from '@datadog/openfeature-browser'
import { OpenFeature } from '@openfeature/web-sdk'

const MAX_QUEUED_EXPOSURES = 10_000
const exposures = []

OpenFeature.addHooks(
  new ExposureHook((evaluation) => {
    if (!evaluation.shouldSend()) return
    // The queue is full. Drop the record instead of letting memory grow.
    if (exposures.length >= MAX_QUEUED_EXPOSURES) return
    exposures.push({
      timestamp: new Date().toISOString(),
      subject: evaluation.targetingKey,
      flag: evaluation.flagKey,
      allocation: evaluation.allocation,
      variant: evaluation.variant,
      features: evaluation.getFeatures(),
    })
  })
)
// Send the records in `exposures` to your own endpoint in batches, outside the callback.
{{< /code-block >}}

The browser SDK keeps its exposure cache across page loads. When a page reload gives a subject the same result, the evaluation is a cache hit.

{{% /tab %}}
{{% tab "Flutter" %}}

{{< code-block lang="dart" >}}
import 'package:datadog_flags/datadog_flags.dart';
import 'package:openfeature_dart_client_sdk/openfeature_dart_client_sdk.dart';

const maxQueuedExposures = 10000;
final exposures = <Map<String, Object?>>[];

OpenFeatureAPI.instance.addHooks([
  ExposureHook((evaluation) {
    if (!evaluation.shouldSend) return;
    // The queue is full. Drop the record instead of letting memory grow.
    if (exposures.length >= maxQueuedExposures) return;
    exposures.add({
      'timestamp': DateTime.now().toUtc().toIso8601String(),
      'subject': evaluation.targetingKey,
      'flag': evaluation.flagKey,
      'allocation': evaluation.allocationKey,
      'variant': evaluation.variant,
      'features': evaluation.features,
    });
  }),
]);
// Send the records in `exposures` to your own endpoint in batches, outside the callback.
{{< /code-block >}}

With `datadog_flags_flutter`, import `package:datadog_flags_flutter/datadog_flags_flutter.dart`, which exports `ExposureHook`.

The SDK keeps its exposure cache in memory. After the app restarts, the first evaluation of each assignment is a new exposure.

The SDK catches exceptions from the callback and writes them to the Dart developer log under the name `datadog_flags`.

{{% /tab %}}
{{% tab "Go" %}}

{{< code-block lang="go" >}}
import ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"

exposures := make(chan ExposureRecord, 10000)

client.AddHooks(ddopenfeature.NewExposureHook(func(e ddopenfeature.ExposureEvaluation) {
    if !e.ShouldSend() {
        return
    }
    allocation, _ := e.AllocationKey()
    // ExposureRecord is your application's own type.
    record := ExposureRecord{
        Timestamp:  time.Now(),
        Subject:    e.Context.TargetingKey(),
        Flag:       e.Details.FlagKey,
        Allocation: allocation,
        Variant:    e.Details.Variant,
        Features:   e.Features(),
    }
    select {
    case exposures <- record:
    default:
        // The queue is full. Drop the record instead of blocking the evaluation.
    }
}))
// A background goroutine reads from `exposures` and writes the records to your data store.
{{< /code-block >}}

Create the hook once and reuse it. The callback can run concurrently, so make it safe to call from more than one goroutine.

Do not change `e.Details.Value`. For object flags, the value can share data with the provider. Copy it before you change it or process it in the background.

{{% /tab %}}
{{% tab "iOS" %}}

{{< code-block lang="swift" >}}
import DatadogOpenFeatureProvider
import OpenFeature

// Register the hook before the first evaluation.
OpenFeatureAPI.shared.addHooks(hooks: ExposureHook { evaluation in
    guard evaluation.shouldSend else {
        return
    }
    // ExposureRecord is your application's own type.
    // exposureQueue is your application's own thread-safe, bounded queue.
    exposureQueue.enqueue(
        ExposureRecord(
            timestamp: Date(),
            subject: evaluation.targetingKey,
            flag: evaluation.flagKey,
            allocation: evaluation.allocationKey,
            variant: evaluation.variant,
            features: evaluation.features
        )
    )
})
// A background queue takes records from `exposureQueue` and writes them to your data store.
{{< /code-block >}}

Register the hook on `OpenFeatureAPI.shared` or on a client before the first evaluation. The SDK records exposures with or without a hook, so a hook that you register later reports repeats of earlier exposures as cache hits. The hook reports evaluations of `DatadogProvider`, and it skips other providers with one warning.

The callback runs in the hook's `finally` stage, on the thread that evaluated the flag, including the main thread. Several threads can call it at the same time, so make it thread-safe.

`targetingKey` is the subject that the Datadog SDK evaluated, as in the Datadog exposure. Before the first evaluation context is set, or while a context change is in progress, it can differ from the targeting key of the OpenFeature context.

Each `FlagsClient` keeps its exposure cache in memory, for up to 5,000 subject and flag pairs. After the app restarts, the first evaluation of a flag is a new exposure.

`ExposureHook` requires Swift Package Manager, because CocoaPods offers `dd-sdk-ios` up to version 3.20.0.

{{% /tab %}}
{{% tab "Java" %}}

{{< code-block lang="java" >}}
import com.datadog.openfeature.ExposureHook;
import dev.openfeature.sdk.OpenFeatureAPI;

BlockingQueue<ExposureRecord> exposures = new LinkedBlockingQueue<>(10_000);

OpenFeatureAPI.getInstance().addHooks(new ExposureHook(evaluation -> {
    if (!evaluation.shouldSend()) {
        return;
    }
    // ExposureRecord is your application's own type.
    exposures.offer(new ExposureRecord(
        Instant.now(),
        evaluation.getTargetingKey(),
        evaluation.getFlagKey(),
        evaluation.getAllocationKey(),
        evaluation.getVariant(),
        evaluation.getFeatures()));
}));
// A background thread takes records from `exposures` and writes them to your data store.
{{< /code-block >}}

<div class="alert alert-info">The example requires version 1.69.0 or later. In version 1.68.x, import <code>datadog.trace.api.openfeature.ExposureHook</code>, read the flag key, variant, and targeting key from <code>getDetails()</code> and <code>getContext()</code>, and read the allocation key with <code>getDetails().getFlagMetadata().getString("allocationKey")</code>.</div>

Evaluate flags through an OpenFeature client. If you call the Datadog provider directly, the SDK records no exposure.

{{% /tab %}}
{{% tab "Node.js" %}}

{{< code-block lang="javascript" >}}
const tracer = require('dd-trace').init()
const { OpenFeature } = require('@openfeature/server-sdk')
const { ExposureHook } = require('dd-trace/openfeature/exposure-hook')

const MAX_QUEUED_EXPOSURES = 10_000
const exposures = []

OpenFeature.addHooks(
  new ExposureHook((evaluation) => {
    if (!evaluation.shouldSend()) return
    // The queue is full. Drop the record instead of letting memory grow.
    if (exposures.length >= MAX_QUEUED_EXPOSURES) return
    exposures.push({
      timestamp: new Date().toISOString(),
      subject: evaluation.targetingKey,
      flag: evaluation.flagKey,
      allocation: evaluation.allocation,
      variant: evaluation.variant,
      features: evaluation.getFeatures(),
    })
  })
)

await OpenFeature.setProviderAndWait(tracer.openfeature)
// A background task writes the records in `exposures` to your data store.
{{< /code-block >}}

{{% /tab %}}
{{% tab "PHP" %}}

{{< code-block lang="php" >}}
use DDTrace\OpenFeature\ExposureEvaluation;
use DDTrace\OpenFeature\ExposureHook;
use OpenFeature\OpenFeatureAPI;

$maxQueuedExposures = 10_000;
$exposures = new ArrayObject();

OpenFeatureAPI::getInstance()->addHooks(new ExposureHook(
    function (ExposureEvaluation $evaluation) use ($exposures, $maxQueuedExposures): void {
        if (!$evaluation->isExposure()) {
            return;
        }
        // The buffer is full. Drop the record instead of letting memory grow.
        if (count($exposures) >= $maxQueuedExposures) {
            return;
        }
        $exposures->append([
            'timestamp' => microtime(true),
            'subject' => $evaluation->getTargetingKey(),
            'flag' => $evaluation->getFlagKey(),
            'allocation' => $evaluation->getAllocationKey(),
            'variant' => $evaluation->getVariant(),
            'split_serial_id' => $evaluation->getSplitSerialId(),
            'features' => $evaluation->getFeatures(),
        ]);
    }
));
// After the response is sent, deduplicate the records in `$exposures` and write them to your data store.
{{< /code-block >}}

The PHP hook reports every exposure, including repeats: `isExposure()` is `true` for every successful evaluation of an allocation that logs exposures. Deduplicate the records yourself. For each flag and subject, record an exposure only when the allocation, variant, or split serial ID differs from the last record. Include the split serial ID in the comparison because it changes when the exposure context changes, such as when a covered experiment in a holdout ships, even if the variant stays the same.

The callback receives only the flag that you evaluate through the OpenFeature client. Datadog can also receive exposures for that flag's prerequisite flags, so your records can have fewer exposures than Datadog has.

Evaluate flags through an OpenFeature client. If you call the Datadog provider's `resolve*` methods directly, no hooks run and the SDK records no exposure.

With `open-feature/sdk` 2.4.0 or later, the provider also writes the split features to the flag metadata, under keys that start with `__dd_feature.`.

{{% /tab %}}
{{% tab "Python" %}}

{{< code-block lang="python" >}}
import queue
import time

from openfeature import api

from ddtrace.openfeature import DataDogProvider
from ddtrace.openfeature import ExposureHook

exposures = queue.Queue(maxsize=10_000)

def record(evaluation):
    if not evaluation.should_send:
        return
    try:
        exposures.put_nowait({
            "timestamp": time.time(),
            "subject": evaluation.targeting_key,
            "flag": evaluation.flag_key,
            "allocation": evaluation.allocation_key,
            "variant": evaluation.variant,
            "features": dict(evaluation.features),
        })
    except queue.Full:
        # Drop the record instead of blocking the evaluation.
        pass

api.set_provider(DataDogProvider())
api.add_hooks([ExposureHook(record)])
# A background thread takes records from `exposures` and writes them to your data store.
{{< /code-block >}}

Evaluate flags through an OpenFeature client. If you call the Datadog provider directly, no hooks run and the SDK records no exposure.

{{% /tab %}}
{{% tab "Ruby" %}}

{{< code-block lang="ruby" >}}
require 'datadog'
require 'open_feature/sdk'
require 'datadog/open_feature/provider'

exposure_hook = Datadog::OpenFeature::ExposureHook.new do |evaluation|
  next unless evaluation.should_send?

  # ExposureQueue is your application's own queue.
  ExposureQueue.push(
    timestamp: Time.now.utc,
    subject: evaluation.targeting_key,
    flag: evaluation.flag_key,
    allocation: evaluation.allocation_key,
    variant: evaluation.variant,
    features: evaluation.features,
  )
end

OpenFeature::SDK.configure do |config|
  config.set_provider(Datadog::OpenFeature::Provider.new)
  config.hooks << exposure_hook
end
# A background thread takes records from ExposureQueue and writes them to your data store.
{{< /code-block >}}

Register the hook on the OpenFeature API, a client, or a single evaluation. Evaluate flags through an OpenFeature client. A direct call to a `fetch_*_value` method of the provider runs no hooks, so the SDK records no exposure.

{{% /tab %}}
{{< /tabs >}}

### What the callback receives

Each evaluation that the callback receives has these members:

Is exposure
: `true` when the evaluation succeeded and selected an allocation that logs exposures. Repeats are included.

Is cache hit
: `true` when the subject already received the same allocation, variant, and split for this flag.

Should send
: `true` for a new or changed exposure: an exposure that is not a cache hit. These are the exposures that the SDK sends to Datadog.

Split features
: The split features attached to the selected split, such as the [holdout fields](#holdout-fields). Empty when the split has none.

Evaluation
: The flag key, variant, allocation key, and evaluation context, including the targeting key.

Evaluation details
: The OpenFeature evaluation details, including the flag metadata. Available in the SDKs that list a member in the following table.

The following table lists the member names for each SDK:

| SDK | Is exposure | Is cache hit | Should send | Split features | Evaluation | Evaluation details |
| --- | --- | --- | --- | --- | --- | --- |
| .NET | `IsExposure` | `IsCacheHit` | `ShouldSend` | `Features` | `FlagKey`, `Variant`, `AllocationKey`, `TargetingKey`, and `Context` | Not available |
| Android | `isExposure` | `isCacheHit` | `shouldSend()` | `features` | `flagKey`, `variant`, `allocationKey`, `targetingKey`, and `evaluationContext` | Not available |
| Browser | `isExposure()` | `isCacheHit()` | `shouldSend()` | `getFeatures()` | `flagKey`, `variant`, `allocation`, `targetingKey`, and `context` | `details` |
| Flutter | `isExposure` | `isCacheHit` | `shouldSend` | `features` | `flagKey`, `variant`, `allocationKey`, `targetingKey`, and `evaluationContext` | Not available |
| Go | `IsExposure()` | `IsCacheHit()` | `ShouldSend()` | `Features()` | `Details.FlagKey`, `Details.Variant`, `AllocationKey()`, and `Context` | `Details` |
| iOS | `isExposure` | `isCacheHit` | `shouldSend` | `features` | `flagKey`, `variant`, `allocationKey`, `targetingKey`, and `evaluationContext` | Not available |
| Java | `isExposure()` | `isCacheHit()` | `shouldSend()` | `getFeatures()` | `getFlagKey()`, `getVariant()`, `getAllocationKey()`, `getTargetingKey()`, and `getContext()` | `getDetails()` |
| Node.js | `isExposure()` | `isCacheHit()` | `shouldSend()` | `getFeatures()` | `flagKey`, `variant`, `allocation`, `targetingKey`, and `context` | `details` |
| PHP | `isExposure()` | Not available | Not available | `getFeatures()` | `getFlagKey()`, `getVariant()`, `getAllocationKey()`, `getSplitSerialId()`, `getTargetingKey()`, and `getEvaluationContext()` | Not available |
| Python | `is_exposure` | `is_cache_hit` | `should_send` | `features` | `flag_key`, `variant`, `allocation_key`, `targeting_key`, and `evaluation_context` | `details` |
| Ruby | `exposure?` | `cache_hit?` | `should_send?` | `features` | `flag_key`, `variant`, `allocation_key`, `targeting_key`, and `evaluation_context` | `evaluation_details` |

In Java, `getFlagKey()`, `getVariant()`, `getAllocationKey()`, and `getTargetingKey()` require version 1.69.0 or later.

If you use `isExposure()` instead of `shouldSend()`, deduplicate the records yourself.

## Split features

Split features are values that Datadog attaches to a split of a flag. The hook returns them as a read-only map. Values are strings, numbers, or Booleans.

The same values are also in the evaluation's flag metadata, under keys that start with `__dd_feature.` followed by the feature key, such as `__dd_feature.holdout.key`. A hook that uses only the OpenFeature API can read them there. Read them in the `finally` stage of the hook and skip evaluations that have an error code.

<div class="alert alert-warning">The <code>__dd_feature.&lt;key&gt;</code> entries are the only flag metadata intended for your code. Other flag metadata keys that start with <code>__dd_</code> are internal to the SDK and can change without notice.</div>

### Holdout fields

When a flag is part of a [holdout][5], the selected split carries these split features:

| Feature | Value |
| --- | --- |
| `holdout.key` | The holdout key. |
| `holdout.assignment_group` | `status_quo` or `all_shipped`. |
| `holdout.should_include_in_holdout_analysis` | `true` when the exposure counts in the primary holdout analysis. `false` before a [covered experiment][5] ships a non-control variant. |

## Fields to record

To analyze exposures in Datadog Experiments with an [Exposure SQL Model][6], record at least these fields for each exposure:

| Field | Source |
| --- | --- |
| Timestamp | The time of the evaluation. |
| Subject | The targeting key of the evaluation context. |
| Flag key | The evaluation details. |
| Allocation key | Java: `getAllocationKey()`, or the `allocationKey` flag metadata key in 1.68.x. Go: `AllocationKey()`. Node.js and browser: `allocation`. Ruby and Python: `allocation_key`. .NET: `AllocationKey`. Android, Flutter, and iOS: `allocationKey`. PHP: `getAllocationKey()`. |
| Variant | The evaluation details. |
| `holdout.key`, `holdout.assignment_group`, `holdout.should_include_in_holdout_analysis` | The split features, for flags in a holdout. |

To map these columns for a holdout, see [Analyze holdouts with your own exposure data][7].

## Stop sending data to Datadog

You can stop sending exposures to Datadog and still record them yourself. The exposure cache and `ExposureHook` keep working, and `shouldSend()` gives the same results.

### Server SDKs

Set this environment variable on your application before it starts:

{{< code-block lang="bash" >}}
DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false
{{< /code-block >}}

This setting applies to the Java, Go, Node.js, PHP, Ruby, Python, and .NET SDKs. In PHP, the hook receives the same evaluations with either setting. In Ruby, you can also set `c.feature_flags.exposures_datadog_logging_enabled = false` in a `Datadog.configure` block.

This setting stops only the exposures sent to Datadog. It does not stop the aggregated flag evaluation events. To stop those events too, set:

{{< code-block lang="bash" >}}
DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false
{{< /code-block >}}

The Java, Go, and Ruby providers also accept an option that stops a single provider from recording exposures, so `ExposureHook` receives none of its exposures. See the [Java][15], [Go][16], and [Ruby][17] SDK pages.

### Android SDK

Set `trackExposures(false)` in the `FlagsConfiguration` that you pass to `Flags.enable()`:

{{< code-block lang="kotlin" >}}
val config = FlagsConfiguration.Builder()
    .trackExposures(false)
    .build()
Flags.enable(config)
{{< /code-block >}}

`FlagsClient.Builder` also has `trackExposures(false)`. It turns off exposures for that client: its evaluations are not exposures, so `ExposureHook` reports `isExposure` as `false` for them.

### Browser SDK

Set `trackExposures` to `false` when you create the provider:

{{< code-block lang="javascript" >}}
const provider = new DatadogProvider({
  // ...
  trackExposures: false,
})
{{< /code-block >}}

`trackExposures` replaces the deprecated `enableExposureLogging` option. When both are set, `trackExposures` takes precedence. To also stop the aggregated flag evaluation telemetry, set `enableFlagEvaluationTracking` to `false`.

### Flutter SDK

Set `trackExposures` to `false` in the configuration that you pass to `DatadogProvider.fromConfiguration()`:

{{< code-block lang="dart" >}}
final provider = DatadogProvider.fromConfiguration(
  DatadogFlagsConfiguration(
    datadogConfig: datadogConfig,
    trackExposures: false,
  ),
);
{{< /code-block >}}

To also stop the aggregated flag evaluation telemetry, set `trackEvaluations` to `false`.

### iOS SDK

Set `trackExposures` to `false` in the `Flags.Configuration` that you pass to `Flags.enable(with:)`:

{{< code-block lang="swift" >}}
Flags.enable(with: Flags.Configuration(trackExposures: false))
{{< /code-block >}}

This setting stops the exposures sent to Datadog. `ExposureHook` keeps working, and `isExposure` and `shouldSend` give the same results.

Passing a `FlagsClient.Configuration` with `trackExposures: false` to `DatadogProvider(configuration:)` gives the hook no exposures: `isExposure` and `shouldSend` are `false` for all its evaluations. To record exposures in your own data store only, use the SDK-wide `Flags.Configuration` setting.

## Limitations

- **OpenFeature MultiProvider**:
  - Java: Use OpenFeature SDK 1.23.0 or later. With an earlier SDK, a Datadog provider inside a `MultiProvider` sends no exposures to Datadog, and `shouldSend()` is `true` for every exposure.
  - Go and browser: Under a `MultiProvider`, the SDK records no exposures and does not call the `ExposureHook` callback. Flag evaluation is not affected. Register the Datadog provider directly with OpenFeature. In the browser, you can also wrap it in `DatadogDevtools`, the provider wrapper for the [Datadog Browser SDK developer extension][8].
- **Ruby**:
  - Under a composed provider, such as `OpenFeature::MetaProvider`, the SDK records no exposures. `ExposureHook` skips the callback and logs one warning. Register the Datadog provider directly with OpenFeature.
  - With an `openfeature-sdk` release earlier than 0.5.1, flags evaluate and no hooks run. The SDK records no exposures and does not call the `ExposureHook` callback.
- **.NET**:
  - Inside an OpenFeature `MultiProvider`, the provider's hooks run before your client's `after` hooks. When one of those hooks fails the evaluation, the SDK has already recorded the exposure and queued it for Datadog, and `ExposureHook` reports the evaluation as failed. With a strategy that can return another provider's result, such as `ComparisonStrategy`, the SDK can record an exposure for a value that your application does not receive.
  - If you wrap `DatadogProvider` in your own provider, return its `GetProviderHooks()` from your wrapper and pass its `FlagMetadata` through unchanged. Otherwise, the SDK sends no exposures, and the `ExposureHook` exposure decisions are unreliable.
- **Android**: Under a composed provider, such as `MultiProvider`, the SDK records no exposures. Register the Datadog provider directly with OpenFeature.
- **Flutter**: `ExposureHook` handles evaluations from `DatadogProvider`, or from a provider that wraps it and returns its `hooks` and `metadata`. It skips evaluations from other providers and logs a warning. Register `DatadogProvider` directly with OpenFeature.
- **PHP**: Under an OpenFeature `MultiProvider`, the SDK records no exposures and sends none to Datadog. `ExposureHook` skips the callback and logs one warning. Register the Datadog provider directly with OpenFeature.
- **Java agent version**: Split features require `dd-java-agent` 1.68.0 or later. With an earlier agent, `getFeatures()` is empty.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/docs/reference/concepts/hooks
[2]: /feature_flags/server/java/
[3]: /feature_flags/server/go/
[4]: /feature_flags/client/javascript/
[5]: /experiments/holdouts/
[6]: /experiments/concepts/exposure_sql/
[7]: /experiments/holdouts/#analyze-holdouts-with-your-own-exposure-data
[8]: /feature_flags/browser_developer_extension/
[9]: /feature_flags/server/nodejs/
[10]: /feature_flags/server/ruby/
[11]: /feature_flags/server/python/
[12]: /feature_flags/server/dotnet/
[13]: /feature_flags/client/flutter/
[14]: /feature_flags/client/android/
[15]: /feature_flags/server/java/#configure-evaluation-telemetry-and-exposures
[16]: /feature_flags/server/go/#configure-evaluation-telemetry-and-exposures
[17]: /feature_flags/server/ruby/#configure-evaluation-telemetry-and-exposures
[18]: /feature_flags/server/php/
[19]: /feature_flags/client/ios/

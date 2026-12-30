---
description: Datadog ExposureHook을 사용하여 자체 로그, 데이터 웨어하우스 또는 분석 파이프라인에 기능 플래그 노출을 기록하고,
  필요한 경우 Datadog으로 노출 전송을 중단하세요.
further_reading:
- link: /feature_flags/concepts/experiments/
  tag: 설명서
  text: Feature Flags 및 실험
- link: /experiments/concepts/exposure_sql/
  tag: 설명서
  text: 노출 SQL 모델
- link: /experiments/holdouts/#analyze-holdouts-with-your-own-exposure-data
  tag: 설명서
  text: 자체 노출 데이터로 홀드아웃 분석
title: 자체 데이터 저장소에 Feature Flag 노출 기록
---
## 개요 {#overview}

Datadog Feature Flags SDK는 어떤 주체가 어떤 플래그 변형을 언제 받았는지 기록한 _노출_을 Datadog으로 전송합니다. 이러한 노출을 로그, 데이터 웨어하우스 또는 분석 파이프라인과 같은 자체 시스템에 기록할 수도 있습니다. 노출을 Datadog으로 전송하는 대신 또는 전송과 함께 이 작업을 수행할 수 있습니다.

지원되는 각 SDK에는 모든 플래그 평가 후 코드를 호출하는 [OpenFeature 훅][1]인 `ExposureHook`가 포함되어 있습니다. 이 훅은 평가가 노출인지, 그리고 새로운 노출인지 여부를 알려줍니다. SDK가 Datadog으로 노출을 전송할 때 사용하는 것과 동일한 판단을 사용하므로 기록이 Datadog의 기록과 일치합니다.

## 지원되는 SDK {#supported-sdks}

| SDK | 최소 버전 |
| --- | --- |
| [.NET][12] | `Datadog.FeatureFlags.OpenFeature` 2.3.3, Datadog .NET 트레이서 3.59.0 포함 |
| [Android][14] | `dd-sdk-android-flags` 및 `dd-sdk-android-flags-openfeature` 3.17.0 |
| [Browser][4] (JavaScript, React, Angular) | `@datadog/openfeature-browser` 2.3.0 |
| [Flutter][13] (Dart) | `datadog_flags` 1.2.0 또는 `datadog_flags_flutter` 1.2.0, `openfeature_dart_client_sdk` 0.0.1 포함 |
| [Go][3] | `dd-trace-go` 2.12.0 |
| [Java][2] | `dd-java-agent` 및 `dd-openfeature` 1.68.0 |
| [Node.js][9] | `dd-trace` 6.24.0 (6.x) 또는 5.135.0 (5.x) |
| [Python][11] | `ddtrace` 4.18.0 |
| [Ruby][10] | `datadog` 2.49.0, `openfeature-sdk` 0.5.1 포함 |

## SDK가 노출을 식별하는 방법 {#how-the-sdk-identifies-exposures}

평가가 성공하고 실험이나 홀드아웃처럼 노출 로그를 남기는 할당을 선택하면 노출로 간주됩니다. 실패한 평가는 노출이 아니며, 이후 훅에서 실패로 표시된 평가도 포함됩니다.

SDK는 각 플래그 및 주체에 대한 노출을 중복 제거합니다. 주체의 할당, 변형 또는 분할이 변경될 때만 노출을 다시 기록합니다. 동일한 결과를 반환하는 반복 평가는 _캐시 적중_입니다.

## ExposureHook으로 노출 기록 {#record-exposures-with-exposurehook}

콜백이 포함된 `ExposureHook`을 생성하고 OpenFeature에 등록하세요. 콜백은 오류가 발생한 평가, 노출이 아닌 평가, 반복 평가를 포함하여 완료된 모든 평가에 대해 실행됩니다. 새로운 노출만 유지하려면 `shouldSend()`을 사용하세요.

콜백은 요청 내부의 평가 스레드에서 실행됩니다. 콜백 내에서 데이터 저장소에 쓰거나 다른 차단 I/O 작업을 수행하지 마세요. 필요한 값을 백그라운드 큐에 복사하고 해당 큐에서 데이터 저장소에 기록하세요. 콜백의 오류는 플래그 평가에 영향을 주지 않습니다.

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

OpenFeature 클라이언트를 통해 플래그를 평가하세요. 공급자의 `Resolve...ValueAsync` 메서드를 직접 호출하면 훅이 실행되지 않으므로 SDK는 노출을 기록하지 않습니다. 콜백 오류를 로깅에 전달하려면 훅의 두 번째 인수로 `ILogger`를 제공하세요.

공급자의 실험적 동기식 메서드에서 평가를 받으려면 `Api.Instance.AddHooks`을 사용하여 훅을 추가하세요.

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

OpenFeature 클라이언트를 통해 플래그를 평가하세요. 공급자의 `get...Evaluation` 메서드를 직접 호출하면 노출이 기록되지 않습니다.

SDK는 노출 캐시를 메모리에 보관합니다. 앱이 다시 시작되거나 추적 동의가 `NOT_GRANTED`에서 `PENDING` 또는 `GRANTED`로 변경될 때 캐시가 재설정됩니다. 재설정 후 각 주체에 대한 각 플래그의 다음 평가는 새로운 노출이 됩니다.

{{% /tab %}}
{{% tab "브라우저" %}}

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

브라우저 SDK는 페이지가 다시 로드되어도 노출 캐시를 유지합니다. 페이지를 새로 고쳐도 주체에게 동일한 결과가 나오면 해당 평가는 캐시 적중입니다.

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

`datadog_flags_flutter`을 사용할 때는 `ExposureHook`을 내보내는 `package:datadog_flags_flutter/datadog_flags_flutter.dart`을 가져옵니다.

SDK는 노출 캐시를 메모리에 보관합니다. 앱이 다시 시작된 후 각 할당의 첫 번째 평가는 새로운 노출입니다.

SDK는 콜백에서 예외를 포착하여 `datadog_flags`라는 이름으로 Dart 개발자 로그에 기록합니다.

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

훅을 한 번 생성하고 재사용하세요. 콜백은 동시에 실행될 수 있으므로 둘 이상의 고루틴에서 안전하게 호출할 수 있도록 하세요.

`e.Details.Value`를 변경하지 마세요. 객체 플래그의 경우 값은 공급자와 데이터를 공유할 수 있습니다. 변경하거나 백그라운드에서 처리하기 전에 복사하세요.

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

<div class="alert alert-info">이 예제를 사용하려면 버전 1.69.0 이상이 필요합니다. 버전 1.68.x에서는 다음을 가져오고 <code>datadog.trace.api.openfeature.ExposureHook</code>, 다음에서 플래그 키, 변형 및 타겟팅 키를 읽고 <code>getDetails()</code> 및 <code>getContext()</code>, 다음을 사용해 할당 키를 읽습니다. <code>getDetails().getFlagMetadata().getString("allocationKey")</code>대신 사용합니다.</div>

OpenFeature 클라이언트를 통해 플래그를 평가하세요. Datadog 공급자를 직접 호출하면 SDK는 노출을 기록하지 않습니다.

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

OpenFeature 클라이언트를 통해 플래그를 평가하세요. Datadog 공급자를 직접 호출하면 훅이 실행되지 않으며 SDK는 노출을 기록하지 않습니다.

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

OpenFeature API, 클라이언트 또는 단일 평가에 훅을 등록하세요. OpenFeature 클라이언트를 통해 플래그를 평가하세요. 공급자의 `fetch_*_value` 메서드를 직접 호출하면 훅이 실행되지 않으므로 SDK는 노출을 기록하지 않습니다.

{{% /tab %}}
{{< /tabs >}}

### 콜백이 수신하는 항목 {#what-the-callback-receives}

콜백이 수신하는 각 평가에는 다음 멤버가 포함됩니다.

노출 여부
: `true` 평가가 성공하고 노출을 기록하는 할당이 선택된 경우입니다. 반복이 포함됩니다.

캐시 적중 여부
: `true` 주체가 이미 이 플래그에 대해 동일한 할당, 변형 및 분할을 받은 경우입니다.

전송 여부
: `true` 새 노출 또는 변경된 노출: 즉, 캐시 적중이 아닌 노출인 경우입니다. 이들은 SDK가 Datadog으로 전송하는 노출입니다.

분할 기능
: [홀드아웃 필드](#holdout-fields)와 같이 선택된 분할에 연결된 분할 기능입니다. 분할에 해당 기능이 없는 경우 비어 있습니다.

평가
: 플래그 키, 변형, 할당 키 및 타겟팅 키가 포함된 평가 컨텍스트입니다.

평가 세부 정보
: 플래그 메타데이터를 포함한 OpenFeature 평가 세부 정보입니다. 다음 표에 멤버가 나열된 SDK에서 사용할 수 있습니다.

다음 표에는 각 SDK의 멤버 이름이 나열되어 있습니다.

| SDK | 노출 여부 | 캐시 적중 여부 | 전송 여부 | 분할 기능 | 평가 | 평가 세부 정보 |
| --- | --- | --- | --- | --- | --- | --- |
| .NET | `IsExposure` | `IsCacheHit` | `ShouldSend` | `Features` | `FlagKey`, `Variant`, `AllocationKey`, `TargetingKey` 및 `Context` | 사용 불가 |
| Android | `isExposure` | `isCacheHit` | `shouldSend()` | `features` | `flagKey`, `variant`, `allocationKey`, `targetingKey` 및 `evaluationContext` | 사용 불가 |
| Browser | `isExposure()` | `isCacheHit()` | `shouldSend()` | `getFeatures()` | `flagKey`, `variant`, `allocation`, `targetingKey` 및 `context` | `details` |
| Flutter | `isExposure` | `isCacheHit` | `shouldSend` | `features` | `flagKey`, `variant`, `allocationKey`, `targetingKey` 및 `evaluationContext` | 사용 불가 |
| Go | `IsExposure()` | `IsCacheHit()` | `ShouldSend()` | `Features()` | `Details.FlagKey`, `Details.Variant`, `AllocationKey()` 및 `Context` | `Details` |
| Java | `isExposure()` | `isCacheHit()` | `shouldSend()` | `getFeatures()` | `getFlagKey()`, `getVariant()`, `getAllocationKey()`, `getTargetingKey()` 및 `getContext()` | `getDetails()` |
| Node.js | `isExposure()` | `isCacheHit()` | `shouldSend()` | `getFeatures()` | `flagKey`, `variant`, `allocation`, `targetingKey` 및 `context` | `details` |
| Python | `is_exposure` | `is_cache_hit` | `should_send` | `features` | `flag_key`, `variant`, `allocation_key`, `targeting_key` 및 `evaluation_context` | `details` |
| Ruby | `exposure?` | `cache_hit?` | `should_send?` | `features` | `flag_key`, `variant`, `allocation_key`, `targeting_key` 및 `evaluation_context` | `evaluation_details` |

Java에서 `getFlagKey()`, `getVariant()`, `getAllocationKey()` 및 `getTargetingKey()`는 버전 1.69.0 이상이 필요합니다.

`shouldSend()` 대신 `isExposure()`을 사용하는 경우 레코드의 중복을 직접 제거하세요.

## 분할 기능 {#split-features}

분할 기능은 Datadog이 플래그의 분할에 첨부하는 값입니다. 훅은 이를 읽기 전용 맵으로 반환합니다. 값은 문자열, 숫자 또는 불리언입니다.

동일한 값은 `__dd_feature.holdout.key`과 같이 `__dd_feature.` 뒤에 기능 키가 오는 키 아래의 평가 플래그 메타데이터에도 있습니다. OpenFeature API만 사용하는 훅은 거기서 읽을 수 있습니다. 훅의 `finally` 스테이지에서 이를 읽고 오류 코드가 있는 평가는 건너뛰세요.

<div class="alert alert-warning">해당 <code>__dd_feature.&lt;key&gt;</code> 항목은 사용자 코드용으로 의도된 유일한 플래그 메타데이터입니다. 다음으로 시작하는 다른 플래그 메타데이터 키는 <code>__dd_</code> SDK 내부용이며 예고 없이 변경될 수 있습니다.</div>

### 홀드아웃 필드 {#holdout-fields}

플래그가 [holdout][5]의 일부인 경우, 선택된 분할에는 다음 분할 기능이 포함됩니다:

| 기능 | 값 |
| --- | --- |
| `holdout.key` | 홀드아웃 키. |
| `holdout.assignment_group` | `status_quo` 또는 `all_shipped`. |
| `holdout.should_include_in_holdout_analysis` | `true` 기본 홀드아웃 분석에서 노출이 집계되는 경우. `false` [covered experiment][5]가 대조군이 아닌 변형을 출시하기 전. |

## 기록할 필드 {#fields-to-record}

[Exposure SQL Model][6]을 사용하여 Datadog Experiments에서 노출을 분석하려면 각 노출에 대해 최소한 다음 필드를 기록하세요.

| 필드 | 소스 |
| --- | --- |
| 타임스탬프 | 평가 시간. |
| 주체 | 평가 컨텍스트의 타겟팅 키. |
| 플래그 키 | 평가 세부 정보. |
| 할당 키 | Java: `getAllocationKey()` 또는 1.68.x 버전에서는 `allocationKey` 플래그 메타데이터 키. Go: `AllocationKey()`. Node.js 및 브라우저: `allocation`. Ruby 및 Python: `allocation_key`. .NET: `AllocationKey`. Android 및 Flutter: `allocationKey`. |
| 변형 | 평가 세부 정보. |
| `holdout.key`, `holdout.assignment_group`, `holdout.should_include_in_holdout_analysis` | 홀드아웃에 있는 플래그의 분할 기능. |

홀드아웃에 대해 이러한 열을 매핑하려면 [자체 노출 데이터로 홀드아웃 분석][7]을 참조하세요.

## Datadog으로 데이터 전송 중지 {#stop-sending-data-to-datadog}

Datadog으로 노출 전송을 중단하더라도 직접 기록할 수 있습니다. 노출 캐시와 `ExposureHook` 모두 계속 작동하며 `shouldSend()`의 결과도 동일합니다.

### 서버 SDK {#server-sdks}

애플리케이션이 시작되기 전에 이 환경 변수를 설정하세요.

{{< code-block lang="bash" >}}
DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false
{{< /code-block >}}

이 설정은 Java, Go, Node.js, Ruby, Python 및 .NET SDK에 적용됩니다. Ruby에서는 `Datadog.configure` 블록 내에서 `c.feature_flags.exposures_datadog_logging_enabled = false` 설정도 가능합니다.

이 설정은 Datadog으로 전송되는 노출만 중단합니다. 집계된 플래그 평가 이벤트는 중단하지 않습니다. 해당 이벤트도 중단하려면 다음과 같이 설정하세요.

{{< code-block lang="bash" >}}
DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false
{{< /code-block >}}

Java, Go 및 Ruby 공급자는 개별 공급자의 노출 기록을 중지하는 옵션도 지원하므로 `ExposureHook`에는 해당 공급자의 노출이 전혀 전달되지 않습니다. [Java][15], [Go][16] 및 [Ruby][17] SDK 페이지를 참조하세요.

### Android SDK {#android-sdk}

`Flags.enable()`에 전달하는 `FlagsConfiguration`에서 `trackExposures(false)` 값을 설정하세요.

{{< code-block lang="kotlin" >}}
val config = FlagsConfiguration.Builder()
    .trackExposures(false)
    .build()
Flags.enable(config)
{{< /code-block >}}

`FlagsClient.Builder`에는 `trackExposures(false)`도 있습니다. 해당 클라이언트에 대한 노출을 끕니다. 해당 평가는 노출이 아니므로, 해당 평가에 대해 `ExposureHook`에서 보고하는 `isExposure` 값은 `false`입니다.

### Browser SDK {#browser-sdk}

공급자를 생성할 때 `trackExposures` 값을 `false`로 설정하세요.

{{< code-block lang="javascript" >}}
const provider = new DatadogProvider({
  // ...
  trackExposures: false,
})
{{< /code-block >}}

지원이 중단된 `enableExposureLogging` 옵션은 `trackExposures`로 대체됩니다. 둘 다 설정된 경우 우선하는 것은 `trackExposures`입니다. 집계된 플래그 평가 텔레메트리도 중단하려면 `enableFlagEvaluationTracking` 값을 `false`로 설정하세요.

### Flutter SDK {#flutter-sdk}

`DatadogProvider.fromConfiguration()`에 전달하는 구성에서 `trackExposures` 값을 `false`로 설정하세요.

{{< code-block lang="dart" >}}
final provider = DatadogProvider.fromConfiguration(
  DatadogFlagsConfiguration(
    datadogConfig: datadogConfig,
    trackExposures: false,
  ),
);
{{< /code-block >}}

집계된 플래그 평가 텔레메트리도 중단하려면 `trackEvaluations` 값을 `false`로 설정하세요.

## 제한 사항 {#limitations}

- **OpenFeature MultiProvider**:
  - Java: OpenFeature SDK 1.23.0 이상을 사용하세요. 이전 SDK를 사용하는 경우 `MultiProvider` 내부의 Datadog 공급자는 Datadog으로 노출을 전송하지 않으며, 모든 노출에서 `shouldSend()` 값은 `true`입니다.
  - Go 및 브라우저: `MultiProvider` 하에서는 SDK가 노출을 기록하지 않으며 `ExposureHook` 콜백을 호출하지 않습니다. 플래그 평가에는 영향을 주지 않습니다. Datadog 공급자를 OpenFeature에 직접 등록하세요. 브라우저에서는 [Datadog Browser SDK 개발자 확장][8]용 공급자 래퍼인 `DatadogDevtools`로 래핑할 수도 있습니다.
- **Ruby**:
  - `OpenFeature::MetaProvider`과 같은 복합 공급자 하에서는 SDK가 노출을 기록하지 않습니다. `ExposureHook`는 콜백을 건너뛰고 경고 하나를 로그에 기록합니다. Datadog 공급자를 OpenFeature에 직접 등록하세요.
  - 0.5.1 이전의 `openfeature-sdk` 릴리스에서는 플래그가 평가되지만 후크는 실행되지 않습니다. SDK는 노출을 기록하지 않으며 `ExposureHook` 콜백을 호출하지 않습니다.
- **.NET**:
  - OpenFeature `MultiProvider` 내부에서는 공급자의 후크가 클라이언트의 `after` 후크보다 먼저 실행됩니다. 해당 후크 중 하나로 인해 평가가 실패하면 SDK는 이미 노출을 기록하여 Datadog으로 전송할 대기열에 추가한 상태이며, `ExposureHook`는 평가가 실패했음을 보고합니다. `ComparisonStrategy`처럼 다른 공급자의 결과를 반환할 수 있는 전략을 사용하면, SDK는 애플리케이션이 수신하지 않는 값에 대해서도 노출을 기록할 수 있습니다.
  - `DatadogProvider`을 자체 공급자로 래핑하는 경우, 래퍼에서 해당 `GetProviderHooks()`을 반환하고 해당 `FlagMetadata`을 변경하지 않고 전달하세요. 그렇지 않으면 SDK는 노출을 전송하지 않으며 `ExposureHook` 노출 결정은 신뢰할 수 없게 됩니다.
- **Android**: `MultiProvider` 같은 복합 공급자에서는 SDK가 노출을 기록하지 않습니다. Datadog 공급자를 OpenFeature에 직접 등록하세요.
- **Flutter**: `ExposureHook`은 `DatadogProvider`에서 수행한 평가 또는 이를 래핑하고 `hooks` 및 `metadata`을 반환하는 공급자에서 수행한 평가를 처리합니다. 다른 공급자의 평가를 건너뛰고 경고를 로그에 기록합니다. `DatadogProvider`을 OpenFeature에 직접 등록합니다.
- **Java Agent 버전**: Split 기능을 사용하려면 `dd-java-agent` 1.68.0 이상이 필요합니다. 이전 버전의 Agent를 사용하면 `getFeatures()`은 비어 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/docs/reference/concepts/hooks
[2]: /ko/feature_flags/server/java/
[3]: /ko/feature_flags/server/go/
[4]: /ko/feature_flags/client/javascript/
[5]: /ko/experiments/holdouts/
[6]: /ko/experiments/concepts/exposure_sql/
[7]: /ko/experiments/holdouts/#analyze-holdouts-with-your-own-exposure-data
[8]: /ko/feature_flags/browser_developer_extension/
[9]: /ko/feature_flags/server/nodejs/
[10]: /ko/feature_flags/server/ruby/
[11]: /ko/feature_flags/server/python/
[12]: /ko/feature_flags/server/dotnet/
[13]: /ko/feature_flags/client/flutter/
[14]: /ko/feature_flags/client/android/
[15]: /ko/feature_flags/server/java/#configure-evaluation-telemetry-and-exposures
[16]: /ko/feature_flags/server/go/#configure-evaluation-telemetry-and-exposures
[17]: /ko/feature_flags/server/ruby/#configure-evaluation-telemetry-and-exposures
---
description: Datadog ExposureHook を使用して、独自のログ、データウェアハウス、または分析パイプラインにフィーチャーフラグのエクスポージャーを記録し、必要に応じて
  Datadog へのエクスポージャーの送信を停止します。
further_reading:
- link: /feature_flags/concepts/experiments/
  tag: ドキュメント
  text: フィーチャーフラグと実験
- link: /experiments/concepts/exposure_sql/
  tag: ドキュメント
  text: エクスポージャー SQL モデル
- link: /experiments/holdouts/#analyze-holdouts-with-your-own-exposure-data
  tag: ドキュメント
  text: 独自のエクスポージャーデータを使用してホールドアウトを分析する
title: 独自のデータストアにフィーチャーフラグのエクスポージャーを記録する
---
## 概要 {#overview}

Datadog Feature Flags SDK は、_エクスポージャー_を Datadog に送信します。これは、どのサブジェクトがどのフラグのバリアントをいつ受け取ったかを示す記録です。これらのエクスポージャーは、独自のログ、データウェアハウス、分析パイプラインなどのシステムにも記録できます。これは、Datadog にエクスポージャーを送信する代わりに行うことも、Datadog への送信に加えて行うこともできます。

サポートされている各 SDK には `ExposureHook` が含まれます。これは、フラグを評価するたびにコードを呼び出す [OpenFeature フック][1] です。このフックは、評価がエクスポージャーかどうか、および新しいエクスポージャーかどうかを通知します。このフックは、SDK が Datadog にエクスポージャーを送信するときと同じ判定を使用するため、独自の記録は Datadog の記録と一致します。

## サポートされているSDK {#supported-sdks}

| SDK | 最低バージョン |
| --- | --- |
| [.NET][12] | `Datadog.FeatureFlags.OpenFeature` 2.3.3、Datadog .NET tracer 3.59.0 と併用 |
| [Android][14] | `dd-sdk-android-flags` および `dd-sdk-android-flags-openfeature` 3.17.0 |
| [Browser][4]（JavaScript、React、Angular） | `@datadog/openfeature-browser` 2.3.0 |
| [Flutter][13] (Dart) | `datadog_flags` 1.2.0 または `datadog_flags_flutter` 1.2.0、`openfeature_dart_client_sdk` 0.0.1 と併用 |
| [Go][3] | `dd-trace-go` 2.12.0 |
| [Java][2] | `dd-java-agent` および `dd-openfeature` 1.68.0 |
| [Node.js][9] | `dd-trace` 6.24.0 (6.x) または 5.135.0 (5.x) |
| [Python][11] | `ddtrace` 4.18.0 |
| [Ruby][10] | `datadog` 2.49.0、`openfeature-sdk` 0.5.1 と併用 |

## SDKがエクスポージャーを識別する方法{#how-the-sdk-identifies-exposures}

評価が成功し、実験やホールドアウトのようにエクスポージャーをログに記録する割り当てが選択された場合、それはエクスポージャーとなります。後続のフックで失敗と判定された評価を含め、失敗した評価はエクスポージャーではありません。

SDKは、フラグとサブジェクトの組み合わせごとにエクスポージャーの重複を排除します。サブジェクトの割り当て、バリアント、または分割が変更された場合にのみ、エクスポージャーが再度記録されます。同じ結果を返す評価を繰り返した場合は、_キャッシュヒット_となります。

## ExposureHook でエクスポージャーを記録する{#record-exposures-with-exposurehook}

`ExposureHook` をコールバック付きで作成し、OpenFeature に登録します。コールバックは、エラーが発生した評価、エクスポージャーではない評価、繰り返し評価を含め、完了したすべての評価に対して実行されます。`shouldSend()` を使用して、新しいエクスポージャーのみを保持します。

コールバックは、リクエスト内の評価スレッドで実行されます。コールバック内でデータストアへの書き込みや、その他のブロッキング I/O を行わないでください。必要な値をバックグラウンドキューにコピーし、そのキューからデータストアに書き込みます。コールバック内のエラーは、フラグ評価には影響しません。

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

OpenFeature クライアントを通じてフラグを評価します。プロバイダーの `Resolve...ValueAsync` メソッドを直接呼び出すとフックが実行されないため、SDK はエクスポージャーを記録しません。コールバックのエラーをログに記録するには、フックの第 2 引数に `ILogger` を指定します。

プロバイダーの実験的な同期メソッドによる評価を受け取るには、`Api.Instance.AddHooks` を使用してフックを追加します。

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

OpenFeature クライアントを通じてフラグを評価します。プロバイダーの `get...Evaluation` メソッドを直接呼び出しても、エクスポージャーは記録されません。

SDKはエクスポージャーキャッシュをメモリ内に保持します。キャッシュはアプリの再起動時、およびトラッキングの同意が `NOT_GRANTED` から `PENDING` または `GRANTED` に変更された時にリセットされます。リセット後、各サブジェクトに対する各フラグの次の評価が新しいエクスポージャーになります。

{{% /tab %}}
{{% tab "ブラウザ" %}}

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

ブラウザSDKは、ページの読み込みをまたいでエクスポージャーキャッシュを保持します。ページを再読み込みした際にサブジェクトが同じ結果を受け取った場合、その評価はキャッシュヒットになります。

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

`datadog_flags_flutter` を使用する場合は、`ExposureHook` をエクスポートする `package:datadog_flags_flutter/datadog_flags_flutter.dart` をインポートします。

SDKはエクスポージャーキャッシュをメモリ内に保持します。アプリの再起動後、各割り当ての最初の評価は新しいエクスポージャーとなります。

SDK はコールバックで発生した例外をキャッチし、`datadog_flags` という名前で Dart の開発者ログに書き込みます。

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

フックを一度作成し、再利用します。コールバックは並行して実行される可能性があるため、複数のゴルーチンから安全に呼び出せるように実装します。

`e.Details.Value` は変更しないでください。オブジェクトフラグの場合、その値はプロバイダーとデータを共有する可能性があります。変更する前やバックグラウンドで処理する前に、その値をコピーします。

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

<div class="alert alert-info">この例では、バージョン 1.69.0 以降が必要です。バージョン 1.68.x では、インポートし <code>datadog.trace.api.openfeature.ExposureHook</code>、フラグキー、バリアント、ターゲティングキーを次から読み取り <code>getDetails()</code> および <code>getContext()</code>、割り当てキーは次を使用して読み取ります。 <code>getDetails().getFlagMetadata().getString("allocationKey")</code>.</div>

OpenFeature クライアントを通じてフラグを評価します。Datadog プロバイダーを直接呼び出した場合、SDK はエクスポージャーを記録しません。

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

OpenFeature クライアントを通じてフラグを評価します。Datadog プロバイダーを直接呼び出した場合、フックは実行されず、SDK はエクスポージャーを記録しません。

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

OpenFeature API、クライアント、または単一の評価にフックを登録します。OpenFeature クライアントを通じてフラグを評価します。プロバイダーの `fetch_*_value` メソッドを直接呼び出すとフックが実行されないため、SDK はエクスポージャーを記録しません。

{{% /tab %}}
{{< /tabs >}}

### コールバックが受け取るもの {#what-the-callback-receives}

コールバックが受け取る各評価には、以下のメンバーが含まれます。

エクスポージャーか
評価が成功し、エクスポージャーをログに記録する割り当てが選択された場合は : `true`。繰り返しの評価も含まれます。

キャッシュヒットか
サブジェクトがこのフラグについて同じ割り当て、バリアント、スプリットをすでに受け取っている場合は : `true`。

送信するかどうか
新規または変更されたエクスポージャー: キャッシュヒットではないエクスポージャーの場合は : `true`。これらは、SDK が Datadog に送信するエクスポージャーです。

スプリット機能
: 選択したスプリットに付随するスプリット機能（[ホールドアウトフィールド](#holdout-fields)など）。スプリットに機能がない場合は空になります。

評価
: フラグキー、バリアント、割り当てキー、およびターゲティングキーを含む評価コンテキスト。

評価の詳細
: フラグメタデータを含む OpenFeature の評価の詳細。以下の表に記載されているメンバーを持つ SDK で利用可能です。

以下の表は、各 SDK のメンバー名の一覧です。

| SDK | エクスポージャーか | キャッシュヒットか | 送信すべきか | スプリット機能 | 評価 | 評価の詳細 |
| --- | --- | --- | --- | --- | --- | --- |
| .NET | `IsExposure` | `IsCacheHit` | `ShouldSend` | `Features` | `FlagKey`、`Variant`、`AllocationKey`、`TargetingKey`、および`Context` | 利用不可 |
| Android | `isExposure` | `isCacheHit` | `shouldSend()` | `features` | `flagKey`、`variant`、`allocationKey`、`targetingKey`、および`evaluationContext` | 利用不可 |
| Browser | `isExposure()` | `isCacheHit()` | `shouldSend()` | `getFeatures()` | `flagKey`、`variant`、`allocation`、`targetingKey`、および`context` | `details` |
| Flutter | `isExposure` | `isCacheHit` | `shouldSend` | `features` | `flagKey`、`variant`、`allocationKey`、`targetingKey`、および`evaluationContext` | 利用不可 |
| Go | `IsExposure()` | `IsCacheHit()` | `ShouldSend()` | `Features()` | `Details.FlagKey`、`Details.Variant`、`AllocationKey()`、および`Context` | `Details` |
| Java | `isExposure()` | `isCacheHit()` | `shouldSend()` | `getFeatures()` | `getFlagKey()`、`getVariant()`、`getAllocationKey()`、`getTargetingKey()`、および`getContext()` | `getDetails()` |
| Node.js | `isExposure()` | `isCacheHit()` | `shouldSend()` | `getFeatures()` | `flagKey`、`variant`、`allocation`、`targetingKey`、および`context` | `details` |
| Python | `is_exposure` | `is_cache_hit` | `should_send` | `features` | `flag_key`、`variant`、`allocation_key`、`targeting_key`、および`evaluation_context` | `details` |
| Ruby | `exposure?` | `cache_hit?` | `should_send?` | `features` | `flag_key`、`variant`、`allocation_key`、`targeting_key`、および`evaluation_context` | `evaluation_details` |

Javaでは、`getFlagKey()`、`getVariant()`、`getAllocationKey()`、および`getTargetingKey()`にはバージョン1.69.0以降が必要です。

`shouldSend()`の代わりに `isExposure()`を使用する場合は、レコードの重複を排除します。

## スプリット機能 {#split-features}

スプリット機能とは、Datadog がフラグのスプリットに付加する値です。フックはそれらを読み取り専用のマップとして返します。値は文字列、数値、またはブール値です。

同じ値は評価のフラグメタデータにも含まれており、`__dd_feature.`で始まり、その後に機能キーが続くキー(`__dd_feature.holdout.key`など)の下に格納されています。OpenFeature APIのみを使用するフックであれば、そこから読み取ることができます。フックの `finally` ステージでそれらを読み取り、エラーコードがある評価をスキップします。

<div class="alert alert-warning">この <code>__dd_feature.&lt;key&gt;</code> エントリは、コードで使用することを目的とした唯一のフラグメタデータです。で始まるその他のフラグメタデータキーは、 <code>__dd_</code> SDK内部で使用されるものであり、予告なく変更される可能性があります。</div>

### ホールドアウトのフィールド {#holdout-fields}

フラグが[ホールドアウト][5]の一部である場合、選択されたスプリットには次のスプリット機能が含まれます。

| 機能 | 値 |
| --- | --- |
| `holdout.key` | ホールドアウトキー。|
| `holdout.assignment_group` | `status_quo`または`all_shipped`。|
| `holdout.should_include_in_holdout_analysis` | `true`（主要なホールドアウト分析でエクスポージャーがカウントされる場合）。`false`[対象となる実験][5]が非コントロールバリアントをリリースする前。|

## 記録するフィールド {#fields-to-record}

[Exposure SQL Model][6] を使用して Datadog Experiments のエクスポージャーを分析するには、各エクスポージャーについて少なくとも以下のフィールドを記録します。

| フィールド | ソース |
| --- | --- |
| タイムスタンプ | 評価の時刻。|
| サブジェクト | 評価コンテキストのターゲティングキー。|
| フラグキー | 評価の詳細。|
| アロケーションキー | Java: `getAllocationKey()`、または 1.68.x における `allocationKey` フラグメタデータキー。Go: `AllocationKey()`。Node.js およびブラウザ: `allocation`。Ruby および Python: `allocation_key`。.NET: `AllocationKey`.Android および Flutter: `allocationKey`。|
| バリアント | 評価の詳細。 |
| `holdout.key`、`holdout.assignment_group`、`holdout.should_include_in_holdout_analysis` | ホールドアウト内のフラグのスプリット機能。|

ホールドアウトに対してこれらの列をマッピングするには、[独自のエクスポージャーデータを使用したホールドアウトの分析][7]を参照してください。

## Datadog へのデータ送信の停止{#stop-sending-data-to-datadog}

Datadogへのエクスポージャーの送信を停止しても、引き続き自分で記録することができます。エクスポージャーキャッシュと`ExposureHook`は引き続き機能し、`shouldSend()`は同じ結果を返します。

### サーバー SDK {#server-sdks}

アプリケーションの起動前に、この環境変数を設定します。

{{< code-block lang="bash" >}}
DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false
{{< /code-block >}}

この設定は、Java、Go、Node.js、Ruby、Python、および.NET SDKに適用されます。Rubyでは、`Datadog.configure`ブロック内で`c.feature_flags.exposures_datadog_logging_enabled = false`を設定することもできます。

この設定は、Datadogに送信されるエクスポージャーのみを停止します。集計されたフラグ評価イベントは停止されません。それらのイベントも停止するには、以下を設定します。

{{< code-block lang="bash" >}}
DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false
{{< /code-block >}}

Java、Go、およびRubyのプロバイダーは、単一のプロバイダーによるエクスポージャーの記録を停止するオプションも受け入れるため、`ExposureHook`はエクスポージャーを一切受け取りません。[Java][15]、[Go][16]、[Ruby][17] の SDK ページを参照します。

### Android SDK {#android-sdk}

`Flags.enable()`に渡す`FlagsConfiguration`で`trackExposures(false)`を設定します。

{{< code-block lang="kotlin" >}}
val config = FlagsConfiguration.Builder()
    .trackExposures(false)
    .build()
Flags.enable(config)
{{< /code-block >}}

`FlagsClient.Builder`には`trackExposures(false)`もあります。これにより、そのクライアントのエクスポージャーが無効になり、評価はエクスポージャーとして扱われないため、`ExposureHook`はそれらに対して `isExposure` を `false` として報告します。

### Browser SDK {#browser-sdk}

プロバイダーを作成する際に、`trackExposures`を`false`に設定します。

{{< code-block lang="javascript" >}}
const provider = new DatadogProvider({
  // ...
  trackExposures: false,
})
{{< /code-block >}}

`trackExposures`は、非推奨となった`enableExposureLogging`オプションに代わるものです。両方が設定されている場合は、`trackExposures`が優先されます。集計されたフラグ評価テレメトリも停止するには、`enableFlagEvaluationTracking`を`false`に設定します。

### Flutter SDK {#flutter-sdk}

`DatadogProvider.fromConfiguration()`に渡す設定で、`trackExposures`を`false`に設定します。

{{< code-block lang="dart" >}}
final provider = DatadogProvider.fromConfiguration(
  DatadogFlagsConfiguration(
    datadogConfig: datadogConfig,
    trackExposures: false,
  ),
);
{{< /code-block >}}

集計されたフラグ評価テレメトリも停止するには、`trackEvaluations`を`false`に設定します。

## 制限事項 {#limitations}

- **OpenFeature MultiProvider**:
  - Java: OpenFeature SDK 1.23.0 以降を使用します。以前のSDKを使用している場合、`MultiProvider`内のDatadogプロバイダーはDatadogにエクスポージャーを送信せず、すべてのエクスポージャーに対して`shouldSend()`が`true`となります。
  - Goおよびブラウザ: `MultiProvider`の下では、SDKはエクスポージャーを記録せず、`ExposureHook`コールバックを呼び出しません。フラグの評価には影響しません。Datadog プロバイダーを OpenFeature に直接登録します。ブラウザでは、[Datadog Browser SDK developer extension][8]のプロバイダーラッパーである`DatadogDevtools`でラップすることもできます。
- **Ruby**:
  - 合成プロバイダー（`OpenFeature::MetaProvider`など）の下では、SDKはエクスポージャーを記録しません。`ExposureHook`はコールバックをスキップし、警告を1件ログに記録します。Datadog プロバイダーを OpenFeature に直接登録します。
  - 0.5.1より前の`openfeature-sdk`リリースでは、フラグは評価されますが、フックは実行されません。SDK はエクスポージャーを記録せず、`ExposureHook` コールバックを呼び出しません。
- **.NET**:
  - OpenFeature `MultiProvider` 内では、プロバイダーのフックがクライアントの `after` フックより先に実行されます。それらのフックのいずれかによって評価が失敗した場合、SDK はすでにエクスポージャーを記録して Datadog への送信用にキューに入れており、`ExposureHook` は評価が失敗したと報告します。`ComparisonStrategy` のように他のプロバイダーの結果を返すことができる戦略を使用すると、SDK はアプリケーションが受け取らない値に対してもエクスポージャーを記録する可能性があります。
  - `DatadogProvider` を独自のプロバイダーでラップする場合は、ラッパーからその `GetProviderHooks()` を返し、その `FlagMetadata` を変更せずに渡します。そうしないと、SDK はエクスポージャーを送信せず、`ExposureHook` のエクスポージャー判定は信頼できなくなります。
- **Android**: `MultiProvider` などの合成プロバイダーを使用すると、SDK はエクスポージャーを記録しません。Datadog プロバイダーを OpenFeature に直接登録します。
- **Flutter**: `ExposureHook` は、`DatadogProvider` からの評価、または  をラップしてその `hooks` と `metadata` を返すプロバイダーからの評価を処理します。他のプロバイダーからの評価をスキップし、警告をログに記録します。`DatadogProvider` を OpenFeature に直接登録します。
- **Java エージェントのバージョン**: Split 機能には `dd-java-agent` 1.68.0 以降が必要です。それより前のエージェントでは、`getFeatures()` は空になります。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/docs/reference/concepts/hooks
[2]: /ja/feature_flags/server/java/
[3]: /ja/feature_flags/server/go/
[4]: /ja/feature_flags/client/javascript/
[5]: /ja/experiments/holdouts/
[6]: /ja/experiments/concepts/exposure_sql/
[7]: /ja/experiments/holdouts/#analyze-holdouts-with-your-own-exposure-data
[8]: /ja/feature_flags/browser_developer_extension/
[9]: /ja/feature_flags/server/nodejs/
[10]: /ja/feature_flags/server/ruby/
[11]: /ja/feature_flags/server/python/
[12]: /ja/feature_flags/server/dotnet/
[13]: /ja/feature_flags/client/flutter/
[14]: /ja/feature_flags/client/android/
[15]: /ja/feature_flags/server/java/#configure-evaluation-telemetry-and-exposures
[16]: /ja/feature_flags/server/go/#configure-evaluation-telemetry-and-exposures
[17]: /ja/feature_flags/server/ruby/#configure-evaluation-telemetry-and-exposures
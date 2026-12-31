## ネットワーク確立時間 {% #time-to-network-settled %}

ネットワーク確立時間 (TNS) は自動的に計算されます。これは、ビューの開始から、ビュー開始後 100ms 以内に開始されたすべてのリソースの完了までの時間を測定します。

100ms のしきい値をカスタマイズするには、`TimeBasedInitialResourceIdentifier` を使用して `setInitialResourceIdentifier()` を設定します。

```kotlin
import com.datadog.android.rum.RumConfiguration
import com.datadog.android.rum.metric.networksettled.TimeBasedInitialResourceIdentifier

val rumConfig = RumConfiguration.Builder(applicationId)
   .setInitialResourceIdentifier(TimeBasedInitialResourceIdentifier(500)) // Set threshold to 0.5s
   .build()
```

「初期」リソースとしてカウントするリソースをより詳細に制御するには、独自の `InitialResourceIdentifier` を実装します。

## 次のビューへのインタラクション {% #interaction-to-next-view %}

次のビューへのインタラクション (INV) は自動的に計算されます。これは、ビュー開始前の 3 秒以内に発生した最後のタップ、クリック、またはスワイプ操作を使用します。

3 秒のしきい値をカスタマイズするには、`TimeBasedInteractionIdentifier` を使用して `setLastInteractionIdentifier()` を設定します。

```kotlin
import com.datadog.android.rum.RumConfiguration
import com.datadog.android.rum.metric.interactiontonextview.TimeBasedInteractionIdentifier

val rumConfig = RumConfiguration.Builder(applicationId)
   .setLastInteractionIdentifier(TimeBasedInteractionIdentifier(5000)) // Set threshold to 5s
   .build()
```

「最後のインタラクション」としてカウントするインタラクションをより詳細に制御するには、独自の `LastInteractionIdentifier` を実装します。

## ビューの読み込み時間 {% #view-loading-time %}

ビューの読み込みが完了して表示されたら、`GlobalRumMonitor` を通じて `addViewLoadingTime(override=)` を呼び出し、SDK に読み込み完了を通知します: 

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
@OptIn(ExperimentalRumApi::class)
fun onViewLoaded() {
   GlobalRumMonitor.get().addViewLoadingTime(override = false)
}
```

{% /tab %}
{% tab label="Java" %}

```java
@OptIn(markerClass = ExperimentalRumApi.class)
public void onViewLoaded() {
   GlobalRumMonitor.get().addViewLoadingTime(override);
}
```

{% /tab %}
{% /tabs %}

`override` を使用して、現在のビューについて以前に計算された読み込み時間を置き換えます。この API は試験的なものであり、変更される可能性があります。

## カスタムタイミング {% #custom-timings %}

ヒーロー画像の表示など、アプリの特定の処理にかかる時間を測定するには、`addTiming` を使用します: 

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
fun onHeroImageLoaded() {
      GlobalRumMonitor.get().addTiming("hero_image")
}
```

{% /tab %}
{% tab label="Java" %}

```java
public void onHeroImageLoaded() {
   GlobalRumMonitor.get().addTiming("hero_image");
}
```

{% /tab %}
{% /tabs %}

## 長時間タスクの自動追跡 {% #automatically-track-long-tasks %}

メインスレッドで実行される長時間かかる操作は、アプリケーションの視覚的なパフォーマンスや応答性に影響を与える可能性があります。これらの操作を追跡するには、タスクが長すぎると見なされる期間のしきい値を定義します。

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .trackLongTasks(durationThreshold)
  .build()
```

たとえば、デフォルトの `100 ms` 期間を置き換えるには、設定でカスタムしきい値を設定します。

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .trackLongTasks(250L) // track tasks longer than 250ms as long tasks
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
  // …
  .trackLongTasks(durationThreshold)
  .build();
```

たとえば、デフォルトの `100 ms` 期間を置き換えるには、設定でカスタムしきい値を設定します。

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
  // …
  .trackLongTasks(250L) // track tasks longer than 250ms as long tasks
  .build();
```

{% /tab %}
{% /tabs %}

## パフォーマンスタイミングの理解 {% #understanding-performance-timings %}

すべてのビューのタイミングは、ビューの開始を基準にして測定されます。ビューが開始される正確な瞬間は、ビューの追跡に使用されるインストルメンテーションの種類によって異なります。詳細については、[ビューのインストルメンテーションとアプリのライフサイクル](/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#views-instrumentation-versus-app-life-cycle) を参照します。

## トラブルシューティング {% #troubleshooting %}

デフォルトの `TimeBasedInitialResourceIdentifier` および `TimeBasedInteractionIdentifier` を使用する場合、特定のケースで TNS および INV のタイミングが欠落することがあります: 

- `@view.interaction_to_next_view_time` (INV) は、前のビューでタップ、クリック、スワイプのいずれのアクションも追跡されなかった場合、または直前の該当するアクションから現在のビューの開始までの間隔が 3 秒を超える場合、セッションの最初のビューには設定されません。
- `@view.network_settled_time`(TNS) は、ビュー中にリソースが追跡されなかった場合、またはビュー開始後の最初の 100ms 以内に開始されたリソースがなかった場合は利用できません。

TNS と INV の精度を最大化するには、デフォルトの述語のしきい値をアプリの動作に合わせて調整するか、ニーズに合わせてカスタム述語を実装することを検討します。

## モバイルバイタル {% #mobile-vitals %}

以下のテレメトリは、[Android Vitals](https://developer.android.com/topic/performance/vitals)などのフレームワークに着想を得た、アプリケーションのパフォーマンスに関する洞察を提供します。モバイルバイタルは、「悪い」「普通」「良い」の3段階で評価されます。[{% ui %}Digital Experience{% /ui %}](デジタルエクスペリエンス) > [{% ui %}Performance Summary{% /ui %}](パフォーマンス概要) に移動し、アプリケーションを選択して表示します。

| 測定 | 説明 |
| --- | --- |
| リフレッシュレート | 滑らかで [カクつきのない](https://developer.android.com/topic/performance/vitals/render#common-jank)ユーザーエクスペリエンスを実現するために、アプリケーションは 60Hz 未満でフレームをレンダリングする必要があります。RUM は、`@view.refresh_rate_average` および `@view.refresh_rate_min` ビュー属性を使用して、アプリケーションの [メインスレッドのディスプレイリフレッシュレート](https://developer.android.com/guide/topics/media/frame-rate) を追跡します。**注:** リフレッシュレートは 0～60fps の範囲で正規化されます。例えば、120fps のレンダリングが可能なデバイスでアプリケーションが 100fps で動作している場合、Datadog は {% ui %}Mobile Vitals{% /ui %} で 50fps と報告します。|
| 低速レンダリング | 低速レンダリングでは、上記と同じリフレッシュレート属性を使用して、レンダリングに 16ms を超える時間がかかるビューや、60Hz のリフレッシュレートに間に合わないビューを監視できます。|
| フリーズしたフレーム | レンダリングに 700ms を超える時間がかかるフレームは、アプリケーション上で動きが止まり、応答しないように見えます。これらは [フリーズしたフレーム](https://developer.android.com/topic/performance/vitals/frozen) として分類されます。RUM は、完了までに 100ms を超える時間がかかるタスクについて、その所要時間を含む `long task` イベントを追跡し、エンドユーザーにどのビューがフリーズしているように見えるかを監視できるようにします。|
| アプリケーションが応答していません | アプリケーションの UI スレッドが 5 秒を超えてブロックされると、`Application Not Responding` ([ANR](https://developer.android.com/topic/performance/vitals/anr)) エラーが発生します。RUM は ANR の発生を追跡し、ANR が発生した際にメインスレッドをブロックしているスタックトレース全体をキャプチャします。|
| バージョン別のクラッシュフリーセッション | [アプリケーションのクラッシュ](https://developer.android.com/topic/performance/vitals/crash) は、通常は未処理の例外やシグナルによってアプリケーションが予期せず終了した場合に報告されます。RUM は完全なクラッシュレポートを追跡し、[Error Tracking](/real_user_monitoring/setup/enable_rum/track_errors/?platform=android) を使用して経時的な傾向を表示します。|
| 1 秒あたりの CPU ティック数 | CPU 使用率が高いと、ユーザーのデバイスの [バッテリー寿命](https://developer.android.com/topic/performance/power) に影響します。RUM は、各ビューの 1 秒あたりの CPU ティック数と、セッション中の CPU 使用率を追跡します。推奨範囲は、良好な状態が <40、中程度の状態が <60 です。|
| メモリ使用率 | メモリ使用量が多いと [OutOfMemoryError](https://developer.android.com/reference/java/lang/OutOfMemoryError) が発生し、アプリケーションがクラッシュする原因となります。RUM は、セッション全体を通して、各ビューでアプリケーションが使用した物理メモリ量をバイト単位で追跡します。推奨範囲は、良好な状態が <200MB、中程度の状態が <400MB です。|

## パフォーマンス時系列 {% #performance-timeseries %}

{% callout url="https://www.datadoghq.com/product-preview/rum-timeseries/" header="プレビューへの参加" btn_hidden=false %}
パフォーマンス時系列はプレビュー版であり、収集はデフォルトでオフになっています。Datadog で時系列を表示するには、プレビューに参加し、[収集を有効にする](#enable-collection) セクションで説明されているように SDK で収集を有効にします。
{% /callout %}

パフォーマンス時系列は、iOS および Android SDK で利用可能です。

標準的なモバイルバイタルは、ビューの存続期間中に平均化されたメモリ使用量を報告します。パフォーマンス時系列は、セッションの期間中 1 秒ごとにメモリと CPU の使用量をキャプチャし、その結果をセッション、ビュー、および操作の [サイドパネル](/real_user_monitoring/investigate_problems/explore_retained_data/events/#performance-timeseries) にあるインタラクティブなグラフに表示します。

{% img src="real_user_monitoring/mobile_vitals/timeseries-panel.png" alt="セッション全体のメモリと CPU の推移を示すインタラクティブなグラフが表示された、RUM サイドパネルのパフォーマンス時系列セクション" style="width:100%;" /%}

収集が有効になると、すべてのセッションで時系列がキャプチャされます。

2 つの系列が収集されます: 

- **CPU 使用率**: アプリケーションが消費する、全コアを合計したデバイスの CPU 総容量に対する割合です。この値の上限は 100% で、100% はすべてのコアが完全に使用されていることを意味します。例えば、8 コアのデバイスで 2 コアを完全に使用しているアプリの CPU 使用率は 25% と報告されます。これは、ビューに対して報告される 1 秒あたりの CPU ティックとは異なります。
- **メモリ**: SDK がビューのメモリバイタルとしてすでに収集している値と同じです。[ビューメモリの収集](/real_user_monitoring/setup/data_collected/?platform=android#view-memory-collection)を参照します。

### 収集の有効化{% #enable-collection %}

パフォーマンス時系列には、Android SDK 3.16.0 以降が必要です。

時系列収集は実験的な API を使用しているため、明示的にオプトインする必要があります。RUM を有効にする前に、RUM の設定に時系列の設定を追加します: 

```kotlin
import com.datadog.android.Datadog
import com.datadog.android.core.configuration.Configuration
import com.datadog.android.privacy.TrackingConsent
import com.datadog.android.rum.ExperimentalRumApi
import com.datadog.android.rum.Rum
import com.datadog.android.rum.RumConfiguration
import com.datadog.android.rum.timeseries.TimeseriesConfiguration
import com.datadog.android.rum.timeseries.TimeseriesType

val configuration = Configuration.Builder(
    clientToken = "<CLIENT_TOKEN>",
    env = "<ENV_NAME>"
).build()
Datadog.initialize(context, configuration, TrackingConsent.GRANTED)

@OptIn(ExperimentalRumApi::class)
val rumConfig = RumConfiguration.Builder("<RUM_APPLICATION_ID>")
    .setTimeseriesConfiguration(TimeseriesConfiguration.DEFAULT) // CPU + memory
    // or, to collect CPU only:
    // .setTimeseriesConfiguration(TimeseriesConfiguration(setOf(TimeseriesType.CPU)))
    .build()
Rum.enable(rumConfig)
```

時系列収集を無効にするには、空の型セットを渡します。

[[RUM Explorer](/real_user_monitoring/investigate_problems/explore_retained_data/)] で時系列データを含むセッションを見つけるには、`@session.has_timeseries:true` でフィルタリングします。

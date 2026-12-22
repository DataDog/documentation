## ビューの読み込み時間 {% #view-loading-time %}

ビューの読み込みが完了したことを SDK(ソフトウェア開発キット) に通知するには、ビューが完全に読み込まれて表示されたときに `GlobalRumMonitor.get()` を通じて `addViewLoadingTime` を呼び出します。

```kotlin
@OptIn(ExperimentalRumApi::class)
fun onViewLoaded() {
    GlobalRumMonitor.get().addViewLoadingTime(overwrite = false)
}
```

現在のビューに対して以前に計算された読み込み時間を置き換えるには、`overwrite`を`true`に設定します。このメソッドは、ビューごとに 1 回だけ呼び出します。この API は `@ExperimentalRumApi` とマークされており、変更される可能性があります。

## カスタムタイミング {% #custom-timings %}

ヒーロー画像の表示など、アプリの特定の部分にかかる時間を測定するには、`addTiming` を使用します: 

```kotlin
fun onHeroImageLoaded() {
    GlobalRumMonitor.get().addTiming("hero_image")
}
```

RUM(リアルユーザーモニタリング) Explorer でカスタムタイミングから[メジャーを作成][1]するには、`@view.custom_timings.<timing_name>` 属性を使用します。

## 長時間タスクの自動追跡 {% #automatically-track-long-tasks %}

メインスレッドで実行される長時間の処理は、アプリケーションの視覚的なパフォーマンスや応答性に影響を与える可能性があります。これらの処理を追跡するには、タスクが長すぎると見なされる実行時間のしきい値を設定します。

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .trackLongTasks(durationThreshold)
  .build()
```

例えば、デフォルトの`100 ms`という実行時間を変更するには、設定でカスタムしきい値を指定します。

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .trackLongTasks(250L) // track tasks longer than 250ms as long tasks
  .build()
```

## モバイルバイタル {% #mobile-vitals %}

基盤となる Android および iOS SDK は、リフレッシュレート、CPU 使用率、メモリ使用率などのモバイルバイタルを収集します。各プラットフォームで収集されるバイタルについては、[Android](/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#mobile-vitals) および [iOS](/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=ios#mobile-vitals) のモバイルバイタルを参照します。

モバイルバイタルの収集頻度を変更するには、`setVitalsUpdateFrequency` を使用します: 

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .setVitalsUpdateFrequency(VitalsUpdateFrequency.AVERAGE)
  .build()
```

使用可能な値は、`FREQUENT`、`AVERAGE`、`RARE`、および`NEVER`です。

[1]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures

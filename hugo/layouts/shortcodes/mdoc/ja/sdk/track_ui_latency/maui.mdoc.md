Time to Network Settled および Interaction to Next View は、.NET MAUI SDK では利用できません。

## ビューの読み込み時間の設定 {% #set-the-view-loading-time %}

SDK は、ビューが操作可能になるまでにかかった時間を記録できます。ビューの準備が完全に整ったタイミングを把握しているページコードから、`AddViewLoadingTime` を呼び出します。

```csharp
// Record the view's loading time once
DdRum.AddViewLoadingTime(overwrite: false);
```

同じビューで以前に記録された値を置き換えるには、`overwrite: true` を渡します。

## 独自のパフォーマンスタイミングの追加 {% #add-your-own-performance-timing %}

RUM (リアルユーザーモニタリング) のデフォルト属性に加えて、`AddTiming` API を使用すると、アプリケーションがどの処理に時間を費やしているかを測定できます。タイミングの測定値は、現在の RUM ビューの開始時点からの相対値です。例えば、ヒーロー画像が表示されるまでにかかる時間を測定できます。

```csharp
void OnHeroImageLoaded()
{
    DdRum.AddTiming("hero_image");
}
```

タイミングの送信後は、例えば `@view.custom_timings.hero_image` のように、`@view.custom_timings.<timing_name>` として参照できます。RUM 分析やダッシュボードでグラフ化する前に、[メジャーを作成](/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures)する必要があります。

## Mobile vitals {% #mobile-vitals %}

.NET MAUI アプリはネイティブの Android または iOS ランタイム上で実行されるため、RUM は基盤となるプラットフォームの Mobile Vitals を報告します。Mobile Vitals は、「悪い」「普通」「良い」の 3 段階で評価されます。[{% ui %}Digital Experience{% /ui %}](デジタルエクスペリエンス) > [{% ui %}Performance Summary{% /ui %}](パフォーマンスサマリー) に移動し、アプリケーションを選択して表示します。アプリが実行されているプラットフォームに対応するタブを選択します。

{% tabs %}
{% tab label="Android" %}

| 測定値 | 説明 |
| --- | --- |
| リフレッシュレート | 滑らかで [カクつきのない](https://developer.android.com/topic/performance/vitals/render#common-jank)ユーザーエクスペリエンスを実現するために、アプリケーションは 60 Hz 未満でフレームをレンダリングする必要があります。RUM は、`@view.refresh_rate_average` および `@view.refresh_rate_min` ビュー属性を使用して、アプリケーションの [メインスレッドの表示リフレッシュレート](https://developer.android.com/guide/topics/media/frame-rate)を追跡します。|
| 低速レンダリング | 低速レンダリングでは、上記と同じリフレッシュレート属性を使用して、レンダリングに 16 ms を超える時間がかかるか、リフレッシュレートが 60 Hz を下回るビューを監視できます。|
| フリーズしたフレーム | レンダリングに 700 ms を超える時間がかかるフレームは、アプリケーション上では動きが止まり、応答しないように見えます。これらは[フリーズしたフレーム](https://developer.android.com/topic/performance/vitals/frozen)として分類されます。|
| アプリケーションが応答しない状態 | アプリケーションの UI スレッドが 5 秒を超えてブロックされると、`Application Not Responding` ([ANR](https://developer.android.com/topic/performance/vitals/anr)) エラーが発生します。|
| バージョン別のクラッシュフリーセッション | [アプリケーションのクラッシュ](https://developer.android.com/topic/performance/vitals/crash)は、通常、未処理の例外やシグナルによって引き起こされるアプリケーションの予期しない終了が原因で報告されます。|
| 1 秒あたりの CPU ティック数 | CPU 使用率が高いと、ユーザーのデバイスの [バッテリー駆動時間](https://developer.android.com/topic/performance/power)に影響します。推奨範囲は、「良い」が <40、「普通」が <60 です。|
| メモリ使用率 | メモリ使用量が多いと [OutOfMemoryError](https://developer.android.com/reference/java/lang/OutOfMemoryError) が発生し、アプリケーションがクラッシュする原因となります。推奨範囲は、「良い」が <200 MB、「普通」が <400 MB です。|

{% /tab %}
{% tab label="iOS" %}

| 測定値 | 説明 |
| --- | --- |
| リフレッシュレート | 滑らかでカクつきのないユーザーエクスペリエンスを実現するために、アプリケーションは 60 Hz 未満でフレームをレンダリングする必要があります。RUM は、`@view.refresh_rate_average` および `@view.refresh_rate_min` ビュー属性を使用して、アプリケーションのメインスレッドの表示リフレッシュレートを追跡します。|
| 低速レンダリング | 上記と同じリフレッシュレート属性を使用して、レンダリングに 16 ms を超える時間がかかるか、リフレッシュレートが 60 Hz を下回るビューを監視できます。|
| フリーズしたフレーム | レンダリングに 700 ms を超える時間がかかるフレームは、アプリケーション上では動きが止まり、応答しないように見えます。|
| バージョン別のクラッシュフリーセッション | [アプリケーションのクラッシュ](https://developer.apple.com/documentation/xcode/diagnosing-issues-using-crash-reports-and-device-logs)は、通常、未処理の例外やシグナルによって引き起こされるアプリケーションの予期しない終了が原因で報告されます。|
| ハング率 | Apple の定義によると、アプリケーションのハング率は「アプリが 1 時間あたりに応答しなくなる秒数で、250 ms を超えて応答しなかった期間のみを集計したもの」です。|
| 1 秒あたりの CPU ティック数 | CPU 使用率が高いと、ユーザーのデバイスの [バッテリー駆動時間](https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use/)に影響します。推奨範囲は、「良い」が <40、「普通」が <60 です。|
| メモリ使用率 | メモリ使用量が多いとウォッチドッグによる終了が発生し、ユーザーエクスペリエンスが低下する可能性があります。推奨範囲は、「良い」が <200 MB、「普通」が <400 MB です。 |

{% /tab %}
{% /tabs %}

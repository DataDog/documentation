## ネットワークが安定するまでの時間 {% #time-to-network-settled %}

ネットワークが安定するまでの時間 (TNS) は自動的に計算されます。これは、ビューの開始から、ビューの開始後 100 ms 以内に開始されたすべてのリソースが完了するまでの時間を測定します。

100 ms のしきい値をカスタマイズするには、`TimeBasedTNSResourcePredicate` を使用して `networkSettledResourcePredicate` を設定します。

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    networkSettledResourcePredicate: TimeBasedTNSResourcePredicate(
        threshold: 0.5 // Set threshold to 0.5s
    )
  )
)
```

「初期」リソースとしてカウントするリソースをより詳細に制御するには、独自の `NetworkSettledResourcePredicate` を実装します。

## 次のビューへのインタラクション {% #interaction-to-next-view %}

次のビューへのインタラクション (INV) は自動的に計算されます。これは、ビューの開始前 3 秒以内に行われた最後のタップ、クリック、またはスワイプ操作を使用します。

3 秒のしきい値をカスタマイズするには、`TimeBasedINVActionPredicate` を使用して `nextViewActionPredicate` を設定します。

```swift
RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    nextViewActionPredicate: TimeBasedINVActionPredicate(
        maxTimeToNextView: 5 // Set threshold to 5s
    )
  )
)
```

「最後のインタラクション」としてカウントするインタラクションをより詳細に制御するには、独自の `NextViewActionPredicate` を実装します。

## ビュー読み込み時間 {% #view-loading-time %}

ビューが完全に読み込まれて表示されたら、`RUMMonitor.shared()` を通じて `addViewLoadingTime(overwrite:)` を呼び出し、SDK にビューの読み込みが完了したことを通知します。

{% tabs %}
{% tab label="Swift" %}

```swift
@_spi(Experimental) import DatadogRUM

RUMMonitor.shared().addViewLoadingTime(overwrite: false)
```

{% /tab %}
{% tab label="Objective-C" %}

```objectivec
[[DDRUMMonitor shared] addViewLoadingTimeWithOverwrite:false];
```

{% /tab %}
{% /tabs %}

`overwrite` を使用して、現在のビューに対して以前に計算された読み込み時間を置き換えます。この API は試験的なものであり、変更される可能性があります。Swift では、`@_spi(Experimental) import DatadogRUM` のインポートが必要です。

## カスタムタイミング {% #custom-timings %}

ヒーロー画像の表示など、アプリの特定の処理にかかる時間を測定するには、`addTiming(name:)` を使用します。

{% tabs %}
{% tab label="Swift" %}

```swift
RUMMonitor.shared().addTiming(name: "hero_image")
```

{% /tab %}
{% tab label="Objective-C" %}

```objectivec
[[DDRUMMonitor shared] addTimingWithName:@"hero_image"];
```

{% /tab %}
{% /tabs %}

RUM エクスプローラーでカスタムタイミングから [メジャーを作成](/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures)するには、`@view.custom_timings.<timing_name>` 属性を使用します。

## パフォーマンスタイミングの理解 {% #understanding-performance-timings %}

すべてのビューのタイミングは、ビューの開始を基準として測定されます。ビューが開始される正確なタイミングは、ビューの追跡に使用される計測の種類によって異なります。詳細については、[ビューの計測とアプリのライフサイクル](/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#views-instrumentation-versus-app-life-cycle)を参照します。

## トラブルシューティング {% #troubleshooting %}

デフォルトの `TimeBasedTNSResourcePredicate` および `TimeBasedINVActionPredicate` を使用する場合、特定のケースで TNS および INV のタイミングが欠落することがあります。

- `@view.interaction_to_next_view_time` (INV) は、前のビューでタップ、クリック、またはスワイプのアクションが追跡されなかった場合、またはそのような最後のアクションから現在のビューの開始までの間隔が 3 秒を超える場合、ビューに対して設定されません。
- `@view.network_settled_time`(TNS) は、ビュー中にリソースが追跡されなかった場合、またはビューの最初の 100 ms 以内にリソースが開始されなかった場合は使用できません。

TNS と INV の精度を最大化するには、デフォルトの述語の時間しきい値を調整してアプリの動作に合わせるか、ニーズに合わせてカスタム述語を実装することを検討します。

## モバイルバイタル {% #mobile-vitals %}

以下のテレメトリは、[Apple の MetricKit](https://developer.apple.com/documentation/metrickit) などのフレームワークに着想を得ており、アプリケーションのパフォーマンスに関する洞察を提供します。モバイルバイタルは、悪い、普通、良いの3段階で評価されます。[{% ui %}Digital Experience{% /ui %}](デジタルエクスペリエンス) > [{% ui %}Performance Summary{% /ui %}](パフォーマンス概要) に移動し、アプリケーションを選択して表示します。

| 測定 | 説明 |
| --- | --- |
| リフレッシュレート | スムーズでカクつきのないユーザー体験を実現するために、アプリケーションは 60 Hz 未満でフレームをレンダリングする必要があります。RUM は、`@view.refresh_rate_average` および `@view.refresh_rate_min` ビュー属性を使用して、アプリケーションのメインスレッドの表示リフレッシュレートを追跡します。**注:** リフレッシュレートは 0〜60 fps の範囲で正規化されます。|
| 低速レンダリング | 低速レンダリングでは、上記のリフレッシュレート属性を使用して、レンダリングに 16 ms を超える時間がかかる、または 60 Hz を下回るビューを監視できます。|
| フリーズしたフレーム | レンダリングに 700 ms を超える時間がかかるフレームは、アプリケーション内で画面が固まり、応答しない状態に見えます。RUM は、完了までに 100 ms を超える時間がかかるタスクの所要時間を `long task` イベントで追跡し、どのビューがエンドユーザーにはフリーズしているように見えるかを監視できるようにします。|
| バージョン別のクラッシュフリーセッション | [アプリケーションのクラッシュ](https://developer.apple.com/documentation/xcode/diagnosing-issues-using-crash-reports-and-device-logs)は、アプリケーションが予期せず終了した場合に報告され、通常は未処理の例外やシグナルが原因で発生します。RUM は完全なクラッシュレポートを追跡し、[Error Tracking](/error_tracking/frontend/mobile/ios/) を使用して経時的な傾向を表示します。|
| ハング率 | Apple の定義によると、アプリケーションのハング率とは「アプリが 1 時間あたりに応答しなかった秒数で、250 ms を超える応答不能期間のみをカウントしたもの」を指します。Datadog でアプリケーションのハング率を計算するには、[アプリのハングレポート](/error_tracking/frontend/mobile/ios/?tab=cocoapods#step-5---add-app-hang-reporting)を有効にし、[専用セクション](/error_tracking/frontend/mobile/ios/?tab=cocoapods#compute-the-hang-rate-of-your-application)に従います。|
| 1 秒あたりの CPU ティック数| CPU 使用率が高いと、ユーザーのデバイスの [バッテリー寿命](https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use/)に影響します。RUM は、各ビューの 1 秒あたりの CPU ティック数と、セッション全体を通じた CPU 使用率を追跡します。推奨範囲は、良好な状態で <40、中程度の状態で <60 です。|
| メモリ使用率| メモリ使用量が多いと[ウォッチドッグによる終了](/error_tracking/frontend/mobile/ios/?tab=cocoapods#add-watchdog-terminations-reporting)につながり、ユーザーエクスペリエンスが低下します。RUM は、セッション全体を通じて、各ビューでアプリケーションが使用した物理メモリ量をバイト単位で追跡します。推奨範囲は、良好な状態で <200MB、中程度の状態で <400MB です。|

**注**: macOS では、リフレッシュレートと低速レンダリングは収集されません。CPU、メモリ、長時間タスク (フリーズしたフレーム)、クラッシュ、およびアプリのハングが収集されます。マウスクリックのアクションハンドラー内で実行される長時間タスクは報告されません。

## パフォーマンス時系列{% #performance-timeseries %}

{% callout url="https://www.datadoghq.com/product-preview/rum-timeseries/" header="プレビューへの参加" btn_hidden=false %}
パフォーマンス時系列はプレビュー版であり、収集はデフォルトでオフになっています。Datadog で時系列を表示するには、プレビューに参加し、[収集の有効化](#enable-collection)セクションの説明に従って SDK で収集を有効にします。
{% /callout %}

パフォーマンス時系列は、iOS および Android SDK で利用可能です。

標準のモバイルバイタルは、ビューの存続期間全体の平均メモリ使用率を報告します。パフォーマンス時系列は、セッション全体を通じてメモリ使用率と CPU 使用率を毎秒記録し、その結果をセッション、ビュー、および操作の [サイドパネル](/real_user_monitoring/investigate_problems/explore_retained_data/events/#performance-timeseries)にあるインタラクティブなグラフに表示します。

{% img src="real_user_monitoring/mobile_vitals/timeseries-panel.png" alt="セッション全体にわたるインタラクティブなメモリと CPU のグラフを示す、RUM サイドパネルの [Performance Timeseries](パフォーマンス時系列) セクション" style="width:100%;" /%}

収集が有効になると、すべてのセッションの時系列がキャプチャされます。

2 つの系列が収集されます: 

- **CPU 使用率**: アプリケーションが消費する、デバイスの全 CPU 容量 (全コア合計) の割合です。値は 100% が上限であり、これはすべてのコアが完全に使用されていることを意味します。例えば、8 コアデバイスで 2 コアを完全に使用しているアプリは 25% と報告されます。これは、ビューに対して報告される 1 秒あたりの CPU ティック数とは異なります。
- **メモリ**: SDK がビューメモリのバイタル情報としてすでに収集している値と同じです。[ビューメモリの収集](/real_user_monitoring/setup/data_collected/?platform=ios#view-memory-collection)を参照します。

### 収集の有効化 {% #enable-collection %}

パフォーマンス時系列には、iOS SDK 3.21.0 以降が必要です。

時系列収集は実験的な API を使用しているため、明示的にオプトインする必要があります。RUM を有効にする前に、RUM 設定で時系列設定を行います。

```swift
import DatadogCore
@_spi(Experimental) import DatadogRUM

Datadog.initialize(
    with: Datadog.Configuration(clientToken: "<CLIENT_TOKEN>", env: "<ENV_NAME>"),
    trackingConsent: .granted
)

var rumConfig = RUM.Configuration(applicationID: "<RUM_APPLICATION_ID>")
rumConfig.timeseries = .default // CPU + memory
// or, to collect CPU only:
// rumConfig.timeseries = RUM.Configuration.Timeseries(collectTypes: [.cpu])
RUM.enable(with: rumConfig)
```

**注**: watchOS では、メモリのみが収集されます。

時系列収集を無効にするには、空の型セットを渡します。

[RUM Explorer](/real_user_monitoring/investigate_problems/explore_retained_data/) で時系列データを含むセッションを見つけるには、`@session.has_timeseries:true` でフィルタリングします。

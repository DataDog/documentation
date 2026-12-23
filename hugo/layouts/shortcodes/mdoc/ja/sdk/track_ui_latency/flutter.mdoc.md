## ネットワーク確立時間 {% #time-to-network-settled %}

ネットワーク確立時間 (TNS) は自動的に計算されます。これは、ビューの開始から、ビューの開始後 0.1 秒以内に開始されたすべてのリソースが完了するまでの時間を測定します。

しきい値をカスタマイズするには、`DatadogRumConfiguration` で `initialResourceThreshold` (秒単位) を設定します。

```dart
final rumConfiguration = DatadogRumConfiguration(
  applicationId: '<APPLICATION_ID>',
  initialResourceThreshold: 0.5, // Set threshold to 0.5s
);
```

## 次のビューへのインタラクション {% #interaction-to-next-view %}

次のビューへのインタラクション (INV) は、Flutter SDK バージョン 2.11.0 以降で自動的に計算されます。これは、現在のビューが開始される前の 3 秒以内に発生した、前のビューでの最後のタップまたはスワイプ操作を使用します。

## ビューの読み込み時間 {% #view-loading-time %}

ビューが完全に読み込まれ、表示の準備が整ったら、`DatadogSdk.instance.rum` で `addViewLoadingTime` を呼び出して SDK に通知します。

```dart
DatadogSdk.instance.rum?.addViewLoadingTime();
```

現在のビューに対して以前に計算された読み込み時間を置き換えるには、`override: true` を渡します。この API は試験的なものであり、変更される可能性があります。

## カスタムタイミング {% #custom-timings %}

ヒーロー画像の表示など、アプリの特定の処理にかかる時間を測定するには、`addTiming` を使用します。

```dart
void _onHeroImageLoaded() {
    DatadogSdk.instance.rum?.addTiming("hero_image");
}
```

RUM Explorer でカスタムタイミングから [測定を作成する](/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures)には、`@view.custom_timings.<timing_name>` 属性を使用します。

## モバイルバイタル {% #mobile-vitals %}

以下のテレメトリは、アプリケーションのパフォーマンスに関する洞察を提供します。モバイルバイタルは、「悪い」「普通」「良い」の3段階で評価されます。{% ui %}[Digital Experience](デジタルエクスペリエンス){% /ui %} > {% ui %}[Performance Summary](パフォーマンスの概要){% /ui %} に移動し、アプリケーションを選択して確認します。

| 測定項目 | 説明 |
| --- | --- |
| リフレッシュレート | スムーズで [カクつきのない](https://docs.flutter.dev/perf/ui-performance)ユーザーエクスペリエンスを実現するには、アプリケーションは 60 Hz 未満でフレームをレンダリングする必要があります。RUM は、`@view.refresh_rate_average` および `@view.refresh_rate_min` ビュー属性を使用して、アプリケーションの [メインスレッドの表示リフレッシュレート](https://docs.flutter.dev/tools/devtools/performance)を追跡します。**注:** リフレッシュレートは 0〜60 fps の範囲で正規化されます。|
| 低速レンダリング | 低速レンダリングでは、上記と同じリフレッシュレート属性を使用して、レンダリングに 16 ms を超える時間がかかる、またはリフレッシュレートが 60 Hz を下回るビューを監視できます。|
| フリーズしたフレーム | レンダリングに 700 ms を超える時間がかかるフレームは、アプリケーション内で動かなくなり、応答しないように見えます。RUM は、完了までに 100 ms を超える時間がかかるタスクについて、`long task` イベントとその所要時間を追跡し、どのビューがエンドユーザーにフリーズしているように見えるかを監視できるようにします。|
| アプリケーションの応答なし | Android では、アプリケーションの UI スレッドが 5 秒を超えてブロックされると、`Application Not Responding` ([ANR](https://developer.android.com/topic/performance/vitals/anr)) エラーが発生します。RUM は ANR の発生を追跡し、ANR が発生した際にメインスレッドをブロックしているスタックトレース全体をキャプチャします。|
| バージョン別のクラッシュフリーセッション | [アプリケーションのクラッシュ](https://docs.flutter.dev/reference/crash-reporting)は、通常、未処理の例外やシグナルが原因でアプリケーションが予期せず終了したときに報告されます。RUM は完全なクラッシュレポートを追跡し、[Error Tracking](/real_user_monitoring/setup/enable_rum/track_errors/?platform=flutter) を使用して経時的な傾向を表示します。|
| 1 秒あたりの CPU ティック数 | CPU 使用率が高いと、ユーザーのデバイスのバッテリー寿命に影響します。RUM は、各ビューの 1 秒あたりの CPU ティック数と、セッション全体での CPU 使用率を追跡します。推奨範囲は、良好な状態で <40、中程度の状態で <60 です。|
| メモリ使用量 | メモリ使用量が多いと[メモリ不足によるクラッシュ](https://docs.flutter.dev/perf/best-practices#build-and-display-frames-in-16ms)が発生し、ユーザーエクスペリエンスが低下する可能性があります。RUMは、セッション全体を通じて、各ビューでアプリケーションが使用した物理メモリ量をバイト単位で追跡します。推奨範囲は、良好な状態で <200 MB、中程度の状態で <400 MB です。|
| ウィジェットのビルド時間 | これは、UI スレッドでフレームをビルドするのにかかる時間です。スムーズなアニメーションを実現するには、60 FPS の場合は 16 ms、120 FPS の場合は 8 ms を超えないようにする必要があります。この値が高い場合は、このビューのビルドメソッドの最適化を検討する必要があります。Flutter ドキュメントの [ビルドコストの制御](https://docs.flutter.dev/perf/best-practices#control-build-cost)を参照します。|
| ラスタ時間 | これは、ラスタスレッドでフレームをラスタライズするのにかかる時間です。スムーズなアニメーションを実現するには、60 FPS の場合は 16 ms、120 FPS の場合は 8 ms を超えないようにする必要があります。この値が高い場合は、ビューのレンダリングが複雑である可能性があります。Flutter ドキュメントの [GPU グラフでの問題の特定](https://docs.flutter.dev/perf/ui-performance#identifying-problems-in-the-gpu-graph)を参照します。|

### Flutter 固有のパフォーマンスメトリクスの有効化 {% #enable-flutter-specific-performance-metrics %}

ウィジェットのビルド時間とラスタ時間は、`DatadogRumConfiguration` で `reportFlutterPerformance: true` を設定した場合にのみ収集されます。

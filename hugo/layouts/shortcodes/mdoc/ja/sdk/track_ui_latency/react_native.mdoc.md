## ネットワーク確立時間 {% #time-to-network-settled %}

ネットワーク確立時間 (TNS) は自動的に計算されます。これは、ビューの開始から、その開始後のしきい値以内に読み込みが始まったすべてのリソースの読み込みが完了するまでの時間を測定します。

しきい値 (デフォルトは 0.1 秒) をカスタマイズするには、SDK の初期化時に `initialResourceThreshold` を設定します。

```javascript
DdSdkReactNative.initialize({
    ...
    initialResourceThreshold: 0.5, // Set threshold to 0.5s
})
```

## ビュー読み込み時間 {% #view-loading-time %}

ビューの読み込みが完了したことを SDK に通知するには、ビューが完全に読み込まれ、表示する準備が整った時点で、`DdRum` に対して `addViewLoadingTime` を呼び出します。

```javascript
DdRum.addViewLoadingTime(true);
```

`overwrite` パラメータを使用して、現在のビューについて以前に計算された読み込み時間を置き換えます。この API (アプリケーションプログラミングインターフェイス) は実験的なものです。

## カスタムタイミング {% #custom-timings %}

アプリの特定の処理にかかる時間を測定するには、カスタムタイミングを追加します。

```javascript
DdRum.addTiming('<timing-name>');
```

Interaction to Next View は、React Native SDK ではまだ利用できません。

## モバイルバイタル {% #mobile-vitals %}

以下のテレメトリは、アプリケーションのパフォーマンスに関する洞察を提供します。モバイルバイタルは、不良、中程度、良好の 3 段階に分類されます。[{% ui %}Digital Experience{% /ui %}](デジタルエクスペリエンス) > [{% ui %}Performance Summary{% /ui %}](パフォーマンス概要) に移動し、アプリケーションを選択して表示します。

| 測定項目 | 説明 |
| --- | --- |
| リフレッシュレート | スムーズで [カクつきのない](http://jankfree.org/)ユーザーエクスペリエンスを実現するには、アプリケーションは 60 Hz 未満でフレームをレンダリングする必要があります。RUM (リアルユーザーモニタリング) は、`@view.refresh_rate_average` と `@view.refresh_rate_min` のビュー属性を使用して、アプリケーションの [メインスレッドの表示リフレッシュレート](https://reactnative.dev/docs/performance#what-you-need-to-know-about-frames)を追跡します。**注:**  リフレッシュレートは 0～60 fps の範囲で正規化されます。|
| JS (JavaScript) リフレッシュレート | RUM は、`@view.js_refresh_rate.average`、`@view.js_refresh_rate.min`、`@view.js_refresh_rate.max` のビュー属性を使用して、アプリケーションの JavaScript スレッドの表示リフレッシュレートを追跡します。|
| 低速レンダリング | 低速レンダリングでは、平均フレームレートが 55 fps 未満のビューを監視できます。|
| フリーズしたフレーム | レンダリングに 700 ms を超える時間がかかるフレームは、アプリケーションで固まって応答しないように見えます。これらは[フリーズしたフレーム](https://firebase.google.com/docs/perf-mon/screen-traces?platform=ios#frozen-frames)として分類されます。RUM は、完了までに 100 ms を超える時間がかかるタスクについて、所要時間を含む `long task` イベントを追跡します。|
| アプリケーションの応答なし | アプリケーションの UI (ユーザーインターフェイス) スレッドが 5 秒を超えてブロックされると、`Application Not Responding` (ANR) エラーが発生します。RUM は ANR の発生を追跡し、ANR が発生した際にメインスレッドをブロックしているスタックトレース全体をキャプチャします。|
| バージョン別のクラッシュフリーセッション | [アプリケーションのクラッシュ](https://docs.microsoft.com/en-us/appcenter/sdk/crashes/react-native)は、通常、未処理の例外やシグナルによってアプリケーションが予期せず終了した場合に報告されます。RUM は完全なクラッシュレポートを追跡し、Error Tracking を使用して経時的な傾向を表示します。|
| 1 秒あたりの CPU (中央処理装置) ティック数 | CPU 使用率が高いと、ユーザーのデバイスの [バッテリー寿命](https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use/)に影響します。RUM は、各ビューの 1 秒あたりの CPU ティック数と、セッション中の CPU 使用率を追跡します。推奨範囲は、良好が <40、中程度が <60 です。|
| メモリ使用率 | メモリ使用量が多いと[メモリ不足によるクラッシュ](https://docs.sentry.io/platforms/apple/guides/ios/configuration/out-of-memory/)が発生し、ユーザーエクスペリエンスが低下する可能性があります。RUM は、セッションを通じて、アプリケーションが使用する物理メモリ量をビューごとにバイト単位で追跡します。推奨範囲は、良好が <200MB、中程度が <400MB です。 |

Unity SDK では、View loading time、Time to Network Settled、Interaction to Next View、およびカスタムタイミングはまだ利用できません。

## モバイルバイタル{% #mobile-vitals %}

以下のテレメトリは、アプリケーションのパフォーマンスに関する洞察を提供します。モバイルバイタルは、悪い、普通、良いの3段階に分類されます。[{% ui %}Digital Experience{% /ui %}](デジタルエクスペリエンス) > [{% ui %}Performance Summary{% /ui %}](パフォーマンスの概要) に移動し、アプリケーションを選択して表示します。

| 測定| 説明|
| --- | --- |
| リフレッシュレート| スムーズでカクつきのないユーザーエクスペリエンスを実現するために、アプリケーションは 60Hz 未満でフレームをレンダリングする必要があります。RUM は、`@view.refresh_rate_average`および `@view.refresh_rate_min`のビュー属性を使用して、アプリケーションのメインスレッドの表示リフレッシュレートを追跡します。**注:** リフレッシュレートは 0〜60fps の範囲で正規化されます。|
| 低速レンダリング| 低速レンダリングでは、上記と同じリフレッシュレート属性を使用して、レンダリングに 16ms または 60Hz を超える時間がかかるビューを監視できます。|
| バージョン別のクラッシュフリーセッション| 通常、未処理の例外やシグナルによってアプリケーションが予期せず終了すると、[アプリケーションのクラッシュ](https://developer.apple.com/documentation/xcode/diagnosing-issues-using-crash-reports-and-device-logs)として報告されます。RUM は完全なクラッシュレポートを追跡し、[Error Tracking](/real_user_monitoring/setup/enable_rum/track_errors/?platform=unity) を使用して経時的な傾向を表示します。|
| ハング率| Apple の定義によると、アプリケーションのハング率は「アプリが 1 時間あたりに応答しなくなる秒数で、250 ms を超える応答不能期間のみを集計したもの」です。Datadog でアプリケーションのハング率を計算するには、[[Datadog's Settings](/real_user_monitoring/setup/install/?platform=unity)](Datadog の設定) で [{% ui %}Track Non-Fatal App Hangs{% /ui %}](致命的でないアプリのハングを追跡) を有効にします。|
| 1 秒あたりの CPU ティック数| CPU 使用率が高いと、ユーザーのデバイスの [バッテリー寿命](https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use/)に影響します。RUM は、各ビューの 1 秒あたりの CPU ティック数と、セッション中の CPU 使用率を追跡します。推奨範囲は、良い場合は <40、普通の場合は <60 です。|
| メモリ使用率| メモリ使用量が多いと[ウォッチドッグによる終了](/error_tracking/frontend/mobile/ios/?tab=cocoapods#add-watchdog-terminations-reporting)につながり、ユーザーエクスペリエンスが低下します。RUMは、セッションを通じて、各ビューでアプリケーションが使用した物理メモリ量をバイト単位で追跡します。推奨範囲は、良い場合は <200MB、普通の場合は <400MB です。|

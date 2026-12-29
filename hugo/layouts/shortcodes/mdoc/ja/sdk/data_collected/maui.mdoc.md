<!--
This partial contains data collected information for the .NET MAUI SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## 概要 {% #overview %}

Datadog .NET MAUI SDK for RUM は、関連するテレメトリと属性を持つイベントを生成します。テレメトリは、イベントに関連する測定に使用できる定量化可能な値です。属性は、RUM Explorer でテレメトリ値を分割(グループ化)するために使用する、定量化できない値です。

ほとんどの .NET MAUI Monitoring データは、ネイティブの Datadog iOS および Android SDK for RUM によって収集され、同じ期間保持されます。

* iOS のイベント固有のテレメトリと属性については、[RUM iOS の収集データ][1] を参照してください。
* Android のイベント固有のテレメトリと属性については、[RUM Android の収集データ][2] を参照してください。

## .NET MAUI レイヤーによって収集されるデータ {% #whats-collected-by-the-net-maui-layer %}

これらのイベントは、ネイティブの iOS または Android SDK に転送される前に、.NET MAUI SDK で生成されます。これらのイベントは、上記の iOS および Android と同じイベントスキーマを使用しますが、MAUI 固有の注意点は次のとおりです: 

| イベント | トリガー | 注記 |
|---|---|---|
| **ビュー** | Shell ルートの変更、`Navigation.PushAsync`、モーダルを含む MAUI ページのナビゲーション(`Application.PageAppearing`)| `view.name`は、解決された Shell ルート(例: `MainPage/DetailPage`)、または Shell 以外のナビゲーションの場合はページのクラス名です。[ビューの命名優先順位][3] を参照してください。|
| **アクション** | `Button`、`ImageButton`、`Switch`、`CheckBox`、`Picker`、`TapGestureRecognizer`/`SwipeGestureRecognizer` | `action.target.name` のタップは、`AutomationId` → `StyleId`(`x:Name`) → コントロールの種類名の順に解決されます。[アクションターゲットの命名優先順位][4] を参照してください。|
| **リソース** | すべての `HttpClient` リクエスト(`DiagnosticListener` 経由で追跡し、サードパーティのライブラリが発行したリクエストも含む)| プラットフォームレイヤーではなく .NET レイヤーで収集されるため、マネージドコードが発行したリクエストは、ネイティブの HTTP スタックを経由しない場合でも確認できます。|
| **エラー** | 未処理の C# 例外(`AppDomain.UnhandledException`)、監視されていないタスクの例外(`TaskScheduler.UnobservedTaskException`)、および  の場合に発生したネイティブの iOS/Android クラッシュ(オプション)`NativeCrashReportEnabled = true` | C# エラーにはマネージドスタックトレースが含まれ、ネイティブクラッシュにはプラットフォームのスタックトレースが含まれます。[クラッシュレポートとエラー追跡][5] を参照してください。|

## 自動データ収集の無効化 {% #disabling-automatic-data-collection %}

Datadog で、[ [**Digital Experience**](デジタルエクスペリエンス) > [**Performance Monitoring**](パフォーマンスモニタリング) > [**Application List**](アプリケーション一覧) ][6] に移動して、アプリケーションの設定にアクセスします。クライアントの IP アドレスや位置情報データの収集を停止するには、対応する設定のチェックを外します。

コード内で個別の MAUI トラッカーをカスタマイズまたは無効にするには、[Track Navigation][7]、[Track User Interactions][8]、[Track Network Requests][9] を参照します。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=ios#event-specific-attributes-ios
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=android#event-specific-attributes-android
[3]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=maui#view-naming-priority
[4]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=maui#action-target-naming-priority
[5]: /ja/real_user_monitoring/application_monitoring/maui/error_tracking/
[6]: https://app.datadoghq.com/rum/list
[7]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=maui
[8]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=maui
[9]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=maui

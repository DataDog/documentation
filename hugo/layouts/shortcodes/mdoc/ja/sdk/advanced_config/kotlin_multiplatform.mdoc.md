<!--
This partial contains advanced configuration instructions for the Kotlin Multiplatform SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

まだ SDK をセットアップしていない場合は、[Kotlin Multiplatform のセットアップ手順][1]を参照します。

## 初期化パラメータ {% #initialization-parameters %}

ライブラリを初期化するために Datadog 構成を作成する際は、`Configuration.Builder` で以下のメソッドを使用できます。

`useSite(DatadogSite)`
: データの送信先を EU、US1、US3、US5、US1_FED、US2_FED、AP1、AP2 の各サイトに切り替えます。

`setBatchSize([SMALL|MEDIUM|LARGE])`
: Datadog に送信されるリクエストの個別のバッチサイズを定義します。

`setUploadFrequency([FREQUENT|AVERAGE|RARE])`
: Datadog エンドポイントへのリクエスト頻度を定義します (リクエストが利用可能な場合)。

`setBatchProcessingLevel(LOW|MEDIUM|HIGH)`
: 各アップロードサイクルで送信されるバッチ数を定義します。

`trackCrashes(Boolean)`
: JVM/iOS のクラッシュを追跡するかどうかを制御できます。デフォルト値は `true` です。

RUM 機能を有効にするために RUM 構成を作成する際は、`RumConfiguration.Builder` で以下のメソッドを使用できます。

### 共通の構成メソッド {% #common-configuration-methods %}

`trackLongTasks(durationThreshold)`
: メインスレッドで `durationThreshold` を超える時間がかかるタスクを、Datadog でロングタスクとして追跡できるようにします。詳細については、[ロングタスクの自動追跡][2]を参照します。

`setVitalsUpdateFrequency([FREQUENT|AVERAGE|RARE|NEVER])`
: モバイルバイタルの収集に使用する優先頻度を設定します。

`setSessionSampleRate(<sampleRate>)`
: RUM セッションのサンプリングレートを設定します。(0 を指定すると、RUM イベントは送信されません。100 を指定すると、すべてのセッションが保持されます。)詳細については、[セッションの管理][3]を参照します。

`setSessionListener(RumSessionListener)`
: 新しい RUM セッションが開始されたときに通知を受け取るリスナーを設定します。

`setTelemetrySampleRate`
: Datadog が利用する SDK 内部テレメトリのサンプリングレートです。これは `0` から `100` の間の値である必要があります。デフォルトでは、これは `20` に設定されています。

`setViewEventMapper`
: RUM ViewEvent の ViewEventMapper を設定します。このインターフェース実装を使用して、シリアル化の前に ViewEvent 属性を変更できます。

`setResourceEventMapper`
: RUM ResourceEvent の EventMapper を設定します。このインターフェース実装を使用して、シリアル化の前に ResourceEvent 属性を変更できます。

`setActionEventMapper`
: RUM ActionEvent の EventMapper を設定します。このインターフェース実装を使用して、シリアル化の前に ActionEvent 属性を変更できます。

`setErrorEventMapper`
: RUM ErrorEvent の EventMapper を設定します。このインターフェース実装を使用して、シリアル化の前に ErrorEvent 属性を変更できます。

`setLongTaskEventMapper`
: RUM LongTaskEvent の EventMapper を設定します。このインターフェース実装を使用して、シリアル化の前に LongTaskEvent 属性を変更できます。

`trackBackgroundEvents`
: フォアグラウンドでアクティビティが発生していないときに RUM イベントの追跡を有効/無効にします。デフォルトでは、バックグラウンドイベントは追跡されません。この機能を有効にすると、追跡されるセッション数が増加し、その結果、請求額が増加する可能性があります。[バックグラウンドイベントの追跡][4]を参照します。

`trackFrustrations`
: フラストレーションシグナルの追跡を有効/無効にします。

### Android 設定メソッド {% #android-configuration-methods %}

これらのメソッドには、Android ソースセットからのみアクセスできます。

`trackNonFatalAnrs(Boolean)`
: 致命的ではない ANR の追跡を有効にします。これは Android API 29 以下ではデフォルトで有効になっており、Android API 30 以上ではデフォルトで無効になっています。

`trackUserInteractions(Array<ViewAttributesProvider>)`
: ユーザーインタラクション (タップ、スクロール、スワイプなど) の追跡を有効にします。このパラメータを使用すると、ユーザーが操作したウィジェットに基づいて、RUM アクションイベントにカスタム属性を追加することもできます。[ユーザーインタラクションの追跡][7]を参照します。

`useViewTrackingStrategy(strategy)`
: ビューの追跡に使用する戦略を定義します。詳細については、[ビューの自動追跡][5]を参照します。

### iOS 設定メソッド {% #ios-configuration-methods %}

`trackUiKitViews(UIKitRUMViewsPredicate)`
: `UIViewController` を RUM ビューとして自動的に追跡できるようにします。詳細については、[ビューの自動追跡][5]を参照します。

`trackUiKitActions(UIKitRUMActionsPredicate)`
: `UITouch` イベントを RUM アクションとして自動的に追跡できるようにします。述語の実装は、指定されたインタラクションを受け入れる場合は RUM アクションパラメータを返し、無視する場合は `null` を返す必要があります。デフォルトでは、すべてのタッチが受け入れられます。[ユーザーインタラクションの追跡][7]を参照します。

`setAppHangThreshold(Long)`
: 指定されたしきい値 (ms 単位) でアプリのハング監視を有効にします。詳細については、[アプリのハング報告の追加][6]を参照します。

## RUM データの拡充 {% #enrich-rum-data %}

カスタム属性、ユーザー情報、アカウント情報、機能フラグなどを RUM イベントに追加するには、[RUM データの拡充][8]を参照します。

[1]: /ja/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[2]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=kotlin_multiplatform#automatically-track-long-tasks
[3]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=kotlin_multiplatform
[4]: /ja/real_user_monitoring/setup/enable_rum/track_background_events/?platform=kotlin_multiplatform
[5]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=kotlin_multiplatform#automatically-track-views
[6]: /ja/error_tracking/frontend/mobile/ios/#step-5---add-app-hang-reporting
[7]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=kotlin_multiplatform#automatically-track-user-interactions
[8]: /ja/real_user_monitoring/enrich_rum_data/

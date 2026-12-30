<!--
This partial contains advanced configuration instructions for the Android SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

まだ SDK をセットアップしていない場合は、[Android のセットアップ手順][1]を参照してください。

## 初期化パラメータ {% #initialization-parameters %}

ライブラリを初期化するために Datadog 構成を作成する際は、`Configuration.Builder` で以下のメソッドを使用できます。

`setFirstPartyHosts()`
: トレーシングが有効で、`first-party` として分類された RUM リソースを持つホストを定義します。各エントリには、通常のホスト名(例: `"example.com"`)または単一の `*` を含むワイルドカードパターン(例: `"*.example.com"`)を指定できます。ワイルドカードは登録可能なドメインのサブドメインを対象とする必要があるため、`"*.com"` のようなパターンは破棄されます。**注:**: Datadog 構成でカスタムトレーシングヘッダータイプを定義し、`GlobalTracer` に登録されたトレーサーを使用している場合は、使用中の SDK にも同じトレーシングヘッダータイプが設定されていることを確認してください。

`useSite(DatadogSite)`
: データの送信先を EU1、US1、US3、US5、US1_FED、US2_FED、AP1、AP2 の各サイトに切り替えます。

`setRemoteConfigurationId(String)`
: RUM アプリケーションのリモート構成 ID を設定し、アプリケーションの新しいバージョンをデプロイすることなく、Datadog からサポートされている SDK の設定を更新できるようにします。[RUM リモート構成][10]を参照してください。

`setFirstPartyHostsWithHeaderType`
: ファーストパーティホストのリストを設定し、分散トレーシングに使用する HTTP ヘッダーのタイプを指定します。各エントリには、通常のホスト名(例: `"example.com"`)または単一の `*` を含むワイルドカードパターン(例: `"*.example.com"`)を指定できます。ワイルドカードは登録可能なドメインのサブドメインを対象とする必要があるため、`"*.com"` のようなパターンは破棄されます。

`setBatchSize([SMALL|MEDIUM|LARGE])`
: Datadog に送信するリクエストの個別のバッチサイズを定義します。

`setUploadFrequency([FREQUENT|AVERAGE|RARE])`
: Datadog エンドポイントへのリクエストの送信頻度を定義します(送信するリクエストがある場合)。

`setBatchProcessingLevel(LOW|MEDIUM|HIGH)`
: 各アップロードサイクルで送信されるバッチ数を定義します。

`setAdditionalConfiguration`
: SDK で使用できる追加の構成値を指定できます。

`setProxy`
: 追跡データを Datadog のインテークにアップロードするためのカスタムプロキシを有効にします。

`setEncryption(Encryption)`
: デバイス上にローカル保存されるデータに適用される暗号化関数を設定します。

`setPersistenceStrategyFactory`
: カスタム永続化戦略を使用できるようにします。

`setCrashReportsEnabled(Boolean)`
: JVM クラッシュを追跡するかどうかを制御できます。デフォルト値は `true` です。

`setBackpressureStrategy(BackPressureStrategy)`
: 大量のデータを処理し、内部キューがいっぱいになったときに SDK が使用する戦略を定義します。

RUM 構成を作成する際に `RumConfiguration.Builder` で以下のメソッドを使用して、RUM 機能を有効にできます: 

`trackUserInteractions(Array<ViewAttributesProvider>)`
: ユーザーインタラクション(タップ、スクロール、スワイプなど)の追跡を有効にします。このパラメータを使用すると、ユーザーが操作したウィジェットに基づいて、RUM アクションイベントにカスタム属性を追加することもできます。[ユーザーインタラクションの追跡][8]を参照してください。

`disableUserInteractionTracking`
: ユーザーインタラクションの自動追跡を無効にします。

`useViewTrackingStrategy(strategy)`
: ビューを追跡するために使用される戦略を定義します。詳細については、[ビューの自動追跡][2]を参照してください。

`trackLongTasks(durationThreshold)`
: メインスレッドで `durationThreshold` より長くかかるタスクを、Datadog のロングタスクとして追跡できるようにします。詳細については、[ロングタスクの自動追跡][3]を参照してください。

`trackNonFatalAnrs(Boolean)`
: 致命的ではない ANR の追跡を有効にします。これは Android API 29 以下ではデフォルトで有効になっており、Android API 30 以上ではデフォルトで無効になっています。

`setVitalsUpdateFrequency([FREQUENT|AVERAGE|RARE|NEVER])`
: モバイルバイタルを収集する希望の頻度を設定します。

`setSessionSampleRate(<sampleRate>)`
: RUM セッションのサンプルレートを設定します。(値が 0 の場合、RUM イベントは送信されません。値が 100 の場合、すべてのセッションが保持されます。)詳細については、[セッションの管理][4]を参照してください。

`setSessionListener(RumSessionListener)`
: 新しい RUM セッションが開始されたときに通知を受け取るリスナーを設定します。

`setTelemetrySampleRate`
: Datadog が利用する SDK 内部テレメトリのサンプリングレートです。この値は `0` から `100` の範囲内である必要があります。デフォルトでは、`20` に設定されています。

`setViewEventMapper`
: RUM ViewEvent の ViewEventMapper を設定します。このインターフェース実装を使用して、シリアル化の前に ViewEvent 属性を変更できます。

`setResourceEventMapper`
: RUM ResourceEvent の EventMapper を設定します。このインターフェース実装を使用して、シリアル化の前に ResourceEvent 属性を変更できます。

`setActionEventMapper`
: RUM ActionEvent の EventMapper を設定します。このインターフェース実装を使用して、シリアル化の前に ActionEvent 属性を変更できます。

`setErrorEventMapper`
: RUM ErrorEvent の EventMapper を設定します。このインターフェース実装を使用して、シリアル化の前に ErrorEvent 属性を変更できます。

`setInitialResourceIdentifier`
: [Time-to-Network-Settled][5] (TNS)のビュータイミング計算に使用する初期ネットワークリソースのカスタム識別子を設定します。

`setLastInteractionIdentifier`
: [Interaction-to-Next-View][6] (INV)のタイミング計算に使用する、前のビューでの最後のインタラクションのカスタム識別子を設定します。

`setLongTaskEventMapper`
: RUM LongTaskEvent の EventMapper を設定します。このインターフェース実装を使用して、シリアル化の前に LongTaskEvent 属性を変更できます。

`trackBackgroundEvents`
: フォアグラウンドでアクティビティが発生していないときの RUM イベントの追跡を有効/無効にします。デフォルトでは、バックグラウンドイベントは追跡されません。この機能を有効にすると、追跡されるセッション数が増え、請求額も増加する可能性があります。[バックグラウンドイベントの追跡][7]を参照してください。

`trackFrustrations`
: フラストレーションシグナルの追跡を有効/無効にします。

`useCustomEndpoint`
: RUM の送信先にカスタムサーバーを指定します。

`trackAnonymousUser`
: 有効にすると、SDK はアプリを再起動しても保持される、一意で個人を特定できない匿名ユーザー ID を生成します。この ID は各 RUM セッションに付与され、個人データを収集することなく、同じユーザーやデバイスからのセッションを関連付けることができます。デフォルトでは、`true` に設定されています。

`collectAccessibility`
: アクセシビリティ設定を収集し、RUM ビューイベントに含めるかどうかを決定します。デフォルトでは、`false` に設定されています。

## RUM データを拡充する{% #enrich-rum-data %}

カスタム属性、ユーザー情報、アカウント情報、フィーチャーフラグなどを RUM イベントに追加するには、[RUM データの拡充][9]を参照してください。

[1]: /ja/real_user_monitoring/setup/install/?platform=android
[2]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#automatically-track-views
[3]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#automatically-track-long-tasks
[4]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=android
[5]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#time-to-network-settled
[6]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#interaction-to-next-view
[7]: /ja/real_user_monitoring/setup/enable_rum/track_background_events/?platform=android
[8]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=android#automatically-track-user-interactions
[9]: /ja/real_user_monitoring/enrich_rum_data/
[10]: /ja/real_user_monitoring/remote_configuration/

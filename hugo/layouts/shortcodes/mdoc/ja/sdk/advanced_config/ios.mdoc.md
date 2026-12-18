<!--
This partial contains advanced configuration instructions for the iOS SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

RUM iOS SDK をまだ設定していない場合は、[アプリ内セットアップ手順][2]に従うか、[RUM iOS セットアップドキュメント][1]を参照します。

## 初期化パラメータ {% #initialization-parameters %}

**注:**: macOS で利用不可とマークされたオプションは、SDK の macOS ビルドには存在しないため、macOS 用にビルドするコードで使用するとビルドエラーが発生します。回避策については、[macOS サポート][15]を参照します。

ライブラリを初期化するための Datadog 設定を作成する際、`Datadog.Configuration` で以下のプロパティを使用できます。

`backgroundTasksEnabled`
: このフラグは、バックグラウンドアップロードに `UIApplication` のメソッド `beginBackgroundTask(expirationHandler:)` と `endBackgroundTask:` を使用するかどうかを決定します。このフラグを有効にすると、アプリがバックグラウンドで動作する時間が 30 秒増加する可能性があります。タスクは通常、アップロードするものがない場合や、インターネット接続がない、バッテリー残量が少ないといったアップロードの妨げとなる問題が発生した場合に停止されます。デフォルトでは、このフラグは `false` に設定されています。macOS では利用できません。

`batchProcessingLevel`
: バッチ処理レベルは、1 回の読み取り/アップロードサイクル内で遅延なく連続して処理されるバッチの最大数を定義します。デフォルト値は `.medium` です。

`batchSize`
: Datadog にアップロードされるバッチデータの推奨サイズを設定します。この値は、RUM iOS SDK によって実行されるリクエストのサイズと数に影響します (バッチが小さいほどリクエスト数は増えますが、各リクエストのサイズは小さくなります)。利用可能な値には: `.small`、`.medium`、`.large` があります。

`bundle`
: 現在の実行可能ファイルを含むバンドルオブジェクト。

`clientToken`
: RUM クライアントトークン (RUM、Logging、APM をサポート) または通常のクライアントトークン (Logging と APM をサポート) のいずれか。

`encryption`
: `DataEncryption` プロトコルに準拠するオブジェクトを提供することで、ディスク上のデータ永続化に使用するデータ暗号化を設定します。

`env`
: Datadog に送信される環境名。これは、イベントを異なる環境 (`staging` や `production` など) でフィルタリングするために使用できます。

`proxyConfiguration`
: Datadog のインテークへ追跡データをアップロードするためのカスタムプロキシを有効にする際に使用できるプロキシ設定属性です。

`remoteConfiguration`
: (オプション) `id` とオプションの `customURL` を含むリモート設定で、Datadog からサポートされている SDK 設定を管理するために使用されます。SDK バージョン 3.17.0 から利用可能です。詳細については、[リモート設定][10]を参照します。

`serverDateProvider`
: カスタム NTP (Network Time Protocol) 同期インターフェースです。デフォルトでは、Datadog SDK は [NTP Pool Project][8] によって提供される専用の NTP プールと同期します。異なるプールを使用したり、操作を行わない `ServerDateProvider` 実装を設定したりすると、SDK インスタンスと Datadog サーバー間で同期のずれが生じます。これは、RUM セッションや分散トレースにおいて大幅な時間のずれを引き起こす可能性があります。

`service`
: Datadog に送信されるデータに関連付けられたサービス名です。デフォルト値はアプリケーションバンドル識別子です。

`site`
: データが送信される Datadog サーバーのエンドポイントです。デフォルト値は `.us1` です。

`uploadFrequency`
: Datadog へのデータアップロードの希望頻度です。利用可能な値には、: `.frequent`、`.average`、`.rare` が含まれます。

### RUM 設定{% #rum-configuration %}

RUM を有効にする際、`RUM.Configuration` で以下のプロパティを使用できます。

`actionEventMapper`
: アクションのデータスクラビングコールバックを設定します。これは、アクションイベントが Datadog に送信される前に、それらを変更または破棄するために使用できます。詳細については、[RUM イベントの変更または破棄][3]を参照します。

`appHangThreshold`
: アプリのハングを報告するためのしきい値を設定します。このオプションの最小許容値は `0.1` 秒です。レポートを無効にするには、この値を `nil` に設定します。詳細については、[アプリのハングレポートを追加][7]を参照します。

`appKitViewsPredicate`
: (macOS のみ) `NSViewControllers` を RUM ビューとして追跡できるようにします。`DefaultAppKitRUMViewsPredicate` を設定してデフォルトの実装を使用するか、アプリに合わせてカスタマイズした[独自の `AppKitRUMViewsPredicate`][12]を実装できます。デフォルトでは、これは `nil` に設定されています。

`applicationID`
: RUM アプリケーション識別子です。

`collectAccessibility`
: アクセシビリティ設定を収集し、RUM ビューイベントに含めるかどうかを決定します。デフォルトでは、これは `false` に設定されています。macOS では、一部のアクセシビリティ属性のみが収集されます。[ビューのアクセシビリティ属性][16]を参照します。

`customEndpoint`
: RUM データを送信するためのカスタムサーバー URL です。

`errorEventMapper`
: エラー用のデータスクラビングコールバックです。これは、エラーイベントが Datadog に送信される前に、それらを変更または破棄するために使用できます。詳細については、[RUM イベントの変更または破棄][3]を参照します。

`featureFlags`
: 特定の SDK の動作を有効または無効にします。例えば、`[.trackScrollAndSwipeActions: false]` とすると、スクロールおよびスワイプアクションの追跡が無効になります。

`longTaskEventMapper`
: ロングタスク用のデータスクラビングコールバックです。これは、ロングタスクイベントが Datadog に送信される前に、それらを変更または破棄するために使用できます。詳細については、[RUM イベントの変更または破棄][3]を参照します。

`longTaskThreshold`
: RUM ロングタスク追跡のしきい値 (秒単位) です。デフォルトでは、これは `0.1` 秒に設定されています。

`macOSActionsPredicate`
: (macOS のみ) ユーザーのクリックとメニュー項目の選択を RUM アクションとして追跡できるようにします。`DefaultMacOSRUMActionsPredicate` を設定してデフォルトの実装を使用するか、アプリに合わせてカスタマイズした[独自の `MacOSRUMActionsPredicate`][13]を実装できます。デフォルトでは、これは `nil` に設定されています。

`networkSettledResourcePredicate`
: Time-to-Network-Settled (TNS) ビューのタイミング計算のために「初期」リソースを分類するために使用される述語です。

`nextViewActionPredicate`
: Interaction-to-Next-View (INV) のタイミング計算のために「最後」のアクションを分類するために使用される述語です。

`onSessionStart`
: (オプション) RUM がセッションを開始したときに呼び出されるメソッドです。

`resourceEventMapper`
: リソースのデータスクラビングコールバックです。これは、リソースイベントが Datadog に送信される前に、それらを変更または破棄するために使用できます。詳細については、[RUM イベントの変更または破棄][3]を参照します。

`sessionSampleRate`
: RUM セッションのサンプリングレートです。`sessionSampleRate` の値は `0.0` 以上 `100.0` 以下である必要があります。`0.0` の値はセッションが送信されないことを意味し、`100.0` はすべてのセッションが Datadog に送信されることを意味します。デフォルト値は `100.0` です。詳細については、[セッションの管理][9]を参照します。

`swiftUIActionsPredicate`
: SwiftUI のインタラクションの RUM アクションとしての追跡を有効にします。`DefaultSwiftUIRUMActionsPredicate` を設定してデフォルトの実装を使用するか、アプリに合わせてカスタマイズした[独自の `SwiftUIRUMActionsPredicate`][4]を実装できます。macOS では利用できません。

`swiftUIViewsPredicate`
: SwiftUI のビューの RUM ビューとしての追跡を有効にします。`DefaultSwiftUIRUMViewsPredicate` を設定してデフォルトの実装を使用するか、アプリに合わせてカスタマイズした[独自の `SwiftUIRUMViewsPredicate`][5]を実装できます。

`telemetrySampleRate`
:  Datadog が SDK(ソフトウェア開発キット) の監視に使用する、SDK の内部テレメトリのサンプリングレートこれは `0` から `100` の間の値である必要があります。デフォルトでは、これは `20` に設定されています。

`trackAnonymousUser`
:  有効にすると、SDK はアプリの起動をまたいで保持される、一意で個人情報を含まない匿名ユーザー ID(識別子) を生成します。この ID は各 RUM(リアルユーザーモニタリング) セッションに付与されるため、個人データを収集せずに、同じユーザーやデバイスから発生したセッションを関連付けられます。デフォルトでは、これは `true` に設定されています。

`trackBackgroundEvents`
:  アクティブなビューがない場合に RUM イベントを追跡するかどうかを決定します。デフォルトでは、これは `false` に設定されています。macOS では、アクティブなビューがない間に追跡された一部のイベントが最初のビューの開始後に `NoActiveView` ビューに保持されるため、この機能は利用できません。[バックグラウンドイベントの追跡][14] を参照してください。

`trackFrustrations`
:  ユーザーのフラストレーションの自動追跡を有効にするかどうかを決定します。デフォルトでは、これは `true` に設定されています。

`trackMemoryWarnings`
:  メモリ警告の自動追跡を有効にするかどうかを決定します。デフォルトでは、これは `true` に設定されています。macOS では利用できません。

`trackSlowFrames`
:  SDK がビューの低速フレームを追跡するかどうかを決定します。デフォルトでは、これは `true` に設定されています。macOS では利用できません。

`trackWatchdogTerminations`
:  SDK が Watchdog によって実行されたアプリケーションの終了を追跡するかどうかを決定します。デフォルト設定は `false` です。macOS では利用できません。

`uiKitActionsPredicate`
:  ユーザー操作(タップ)を RUM アクションとして追跡できるようにします。`DefaultUIKitRUMActionsPredicate` を設定して `predicate` のデフォルト実装を使用するか、アプリに合わせてカスタマイズした[独自の `UIKitRUMActionsPredicate`][4] を実装できます。macOS では利用できません。

`uiKitViewsPredicate`
: `UIViewControllers` を RUM ビューとして追跡できるようにします。`DefaultUIKitRUMViewsPredicate` を設定して `predicate` のデフォルト実装を使用するか、アプリに合わせてカスタマイズした[独自の `UIKitRUMViewsPredicate`][5] を実装できます。macOS では利用できません。

`urlSessionTracking`
: `URLSession` タスク(ネットワークリクエスト)を RUM リソースとして追跡できるようにします。`firstPartyHostsTracing` パラメータは、`first-party` リソースとして分類され(RUM が有効な場合)、トレース情報が注入される(トレース機能が有効な場合)ホストを定義します。`resourceAttributesProvider` パラメータは、RUM iOS SDK が収集した各リソースに対して呼び出され、インターセプトされたリソースのカスタム属性を提供するクロージャを定義します。このクロージャはタスク情報とともに呼び出され、カスタムリソース属性を返すか、属性を付加しない場合は `nil` を返すことができます。`disallowList` パラメータは、[追跡から除外する URL(Uniform Resource Locator) パターン][6]を定義します。`trackResourceHeaders` パラメータは、リソースからキャプチャする HTTP(ハイパーテキスト転送プロトコル) ヘッダーを設定します。デフォルトでは `.disabled` に設定されています。デフォルトのヘッダーセットをキャプチャするには、`.defaults` を使用します。

`viewEventMapper`
: ビューのデータスクラビングコールバックこれは、ビューイベントを Datadog に送信する前に変更するために使用できます。詳細については、[RUM イベントの変更または破棄][3] を参照してください。

`vitalsUpdateFrequency`
: モバイルバイタルの希望収集頻度利用可能な値には、`.frequent` (100 ms ごと)、`.average` (500 ms ごと)、および `.rare` (1 s ごと)が含まれます。バイタル監視を無効にするには、`nil` に設定します。

##  RUM データをエンリッチする {% #enrich-rum-data %}

カスタム属性、ユーザー情報、アカウント情報、およびその他のコンテキストを RUM イベントに追加するには、[RUM データをエンリッチする][11] を参照してください。

[1]: /ja/real_user_monitoring/setup/install/?platform=ios
[2]: https://app.datadoghq.com/rum/application/create
[3]: /ja/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=ios
[4]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#automatically-track-user-interactions
[5]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#automatically-track-views
[6]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios#exclude-urls-from-rum-resource-tracking
[7]: /ja/error_tracking/frontend/mobile/ios/#step-5---add-app-hang-reporting
[8]: https://www.ntppool.org/en/
[9]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=ios
[10]: /ja/real_user_monitoring/remote_configuration/
[11]: /ja/real_user_monitoring/enrich_rum_data/
[12]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#appkit
[13]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#appkit
[14]: /ja/real_user_monitoring/setup/enable_rum/track_background_events/?platform=ios
[15]: /ja/real_user_monitoring/setup/install/?platform=ios#macos-support
[16]: /ja/real_user_monitoring/setup/data_collected/?platform=ios#view-accessibility-attributes

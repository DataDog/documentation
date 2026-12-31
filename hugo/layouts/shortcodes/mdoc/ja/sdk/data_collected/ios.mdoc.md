<!--
This partial contains data collected information for the iOS SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## 概要 {% #overview %}

RUM iOS SDK は、テレメトリと属性に関連付けられたイベントを生成します。テレメトリは、イベントに関連する測定に使用できる定量化可能な値です。属性は、分析においてテレメトリ値をスライス(グループ化)するために使用される、定量化できない値です。

すべての RUM イベントには、[デフォルト属性](#default-attributes-ios) がすべて含まれ、たとえばデバイスタイプ(`device.type`)や、名前(`usr.name`)と国(`geo.country`)などのユーザー情報があります。

[特定のイベントタイプに固有の属性](#event-specific-attributes-ios)が他にもあります。たとえば、`view.loading_time`テレメトリはビューイベントに関連付けられ、`resource.method`属性はリソースイベントに関連付けられます。

| イベントタイプ | 保持期間   | 説明                         |
|------------|-----------|-------------------------------------|
| セッション    | 30 日間   | セッションは、モバイルアプリケーションにおける実際のユーザーのアクティビティを表します。ユーザーがアプリケーションを起動するとセッションが開始され、ユーザーがアクティブである限りセッションは継続します。ユーザーの操作中、セッションの一部として生成されたすべての RUM イベントは、同じ `session.id` 属性を共有します。**注:** 15 分間操作がないと、セッションはリセットされます。OS によってアプリケーションが強制終了された場合、アプリケーションがバックグラウンドにある間にセッションをリセットできます。|
| ビュー       | 30 日間   | ビューは、モバイルアプリケーション上の固有の画面(または画面セグメント)を表します。`UIViewController`クラスの`viewDidAppear(animated:)`および`viewDidDisappear(animated:)`コールバックに通知が届くと、ビューが開始または停止します。個々の`UIViewControllers`は、別個のビューとして分類されます。ユーザーがビューに留まっている間、RUM イベント属性(エラー、リソース、アクション)は、固有の `view.id` を持つビューに関連付けられます。                          |
| リソース   | 15 日間   | リソースは、モバイルアプリケーションにおけるファーストパーティホスト、API、およびサードパーティプロバイダーへのネットワークリクエストを表します。ユーザーセッション中に生成されたすべてのリクエストは、固有の `resource.id` を持つビューに関連付けられます。                                                                      |
| エラー      | 30 日間   | エラーは、モバイルアプリケーションから発生した例外またはクラッシュを表し、そのエラーが生成されたビューに関連付けられます。                                                                                                                                                                                        |
| アクション     | 30 日間   | アクションは、モバイルアプリケーションにおけるユーザーのアクティビティ(アプリケーションの起動、タップ、スワイプ、戻るなど)を表します。各アクションには一意の `action.id` が付与され、そのアクションが生成されたビューに関連付けられます。アクションの追跡中は、その後 `100 ms` 以内に発生した他のアクションは、[カスタムアクション][1]でない限り送信されません。                                                                                                                                                |
| 長時間タスク | 15 日間 | 長時間タスクイベントは、指定された時間のしきい値を超えてメインスレッドをブロックするアプリケーション内のタスクに対して生成されます。|

次の図は、RUM イベントの階層を示しています。

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="RUM イベント階層" style="width:50%;" /%}

## デフォルト属性 {% #default-attributes-ios %}

デフォルトでは、RUM はすべてのイベントの共通属性と、以下にリストされているイベント固有の属性を収集します。また、アプリケーションの監視やビジネス分析のニーズに合わせて、デフォルトのイベントに[追加のイベント][2]を組み合わせてユーザーセッションデータを充実させることもできます。

### 共通コア属性 {% #common-core-attributes %}

| 属性名   | 型    | 説明                                                                        |
|------------------|---------|------------------------------------------------------------------------------------|
| `date`           | 整数 | イベントの開始時刻(エポックからのミリ秒単位)。                                              |
| `type`           | 文字列  | イベントのタイプ（例: `view` または `resource`）。                        |
| `service`        | 文字列  | ユーザーセッションを関連付けるために使用される、このアプリケーションの[統合サービス名][7]。|
| `application.id` | 文字列  | Datadog アプリケーション ID。                                                        |
| `application.name` | 文字列  | Datadog アプリケーション名。                                                       |

### デバイス {% #device %}

以下のデバイス関連属性は、Datadog によって収集されるすべてのイベントに自動的に付与されます。

| 属性名                       | 型   | 説明                                                                                              |
|--------------------------------------|--------|----------------------------------------------------------------------------------------------------------|
| `device.architecture`                | 文字列 | エラーを報告しているデバイスの CPU アーキテクチャ。                                         |
| `device.battery_level`                | 数値 | デバイスの現在のバッテリー残量(0.0〜1.0)。                                                   |
| `device.brand`                       | 文字列 | デバイスによって報告されるデバイスブランド(System User-Agent)。                                         |
| `device.brightness_level`             | 数値 | 現在の画面の明るさレベル(0.0 から 1.0)。                                                       |
| `device.locale`                      | 文字列 | 言語と地域を組み合わせた言語タグとしてのユーザーのロケール(例: 'en-US')。                       |
| `device.locales`                     | 配列(文字列) | IETF 言語タグとしての、ユーザーが優先するシステム言語の順序付きリスト。                    |
| `device.model`                       | 文字列 | デバイスによって報告されるデバイスモデル(System User-Agent)。                                         |
| `device.name`                        | 文字列 | デバイスによって報告されるデバイス名(System User-Agent)。                                          |
| `device.power_saving_mode`             | ブール値 | デバイスが省電力モードかどうか。                                                            |
| `device.time_zone`                    | 文字列 | デバイスの現在のタイムゾーン識別子。                                                              |
| `device.type`                        | 文字列 | デバイスによって報告されるデバイスタイプ(System User-Agent)。                                          |

**注**: macOS では、`device.type` は `desktop`、`device.brand` は `Apple`、`device.model` は Mac モデル識別子(例: `MacBookPro18,3`)となります。`device.battery_level` および `device.brightness_level` は macOS では収集されず、`device.power_saving_mode` は常に `false` となります。

### 接続性 {% #connectivity %}

以下のネットワーク関連属性は、Datadog によって収集されるリソースイベントおよびエラーイベントに自動的に付加されます。

| 属性名                           | 型   | 説明                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `connectivity.status`                | 文字列 | デバイスのネットワーク到達可能性のステータス(`connected`、`not_connected`、`maybe`)。                          |
| `connectivity.interfaces`            | 文字列 | 利用可能なネットワークインターフェースのリスト(例: `bluetooth`、`cellular`、`ethernet`、または `wifi`)。|
| `connectivity.cellular.technology`   | 文字列 | セルラー接続に使用される無線技術の種類。                                             |
| `connectivity.cellular.carrier_name` | 文字列 | SIM の通信事業者名。                                                                             |

**注**: `connectivity.cellular` 属性は macOS では収集されません。

### オペレーティングシステム {% #operating-system %}

Datadog によって収集されるすべてのイベントには、以下の OS 関連属性が自動的に付与されます。

| 属性名     | 型   | 説明                                                               |
|--------------------|--------|---------------------------------------------------------------------------|
| `os.build`         | 文字列 | OS のビルド番号。                                                     |
| `os.name`          | 文字列 | デバイスによって報告される OS 名(System User-Agent)。               |
| `os.version`       | 文字列 | デバイスから報告された OS バージョン (System User-Agent)。            |
| `os.version_major` | 文字列 | デバイスから報告された OS のメジャーバージョン (System User-Agent)。      |

**注**: macOS では、`os.name` は `macOS` です。

### 位置情報 {% #geolocation %}

以下の属性は、IP アドレスの位置情報に関連しています。Datadog は、取り込み接続時のクライアント IP アドレスから、サーバー側でこれらの属性を解決します。SDK は、デバイスの GPS や OS の位置情報にはアクセスしません。

**注**: モバイルネットワークでは、IP アドレスから特定される位置は、デバイスの物理的な場所ではなく、通信事業者のゲートウェイの位置になります。

**注:** 位置情報属性の収集を停止する場合は、[アプリケーションの詳細][4]で設定を変更します。

| 属性名                     | 型   | 説明                                                                                                                               |
|------------------------------------|--------|-------------------------------------------------------------------------------------------------------------------------------------------|
| `geo.country`                      | 文字列 | 国名                                                                                                                       |
| `geo.country_iso_code`             | 文字列 | 国の ISO コード (例: 米国の場合は `US`、フランスの場合は `FR`)。                                                 |
| `geo.country_subdivision`          | 文字列 | 国の第 1 レベルの行政区画名 (例: 米国の `California`、フランスの `Sarthe` 県)。|
| `geo.continent_code`               | 文字列 | 大陸の ISO コード (`EU`、`AS`、`NA`、`AF`、`AN`、`SA`、`OC`)。                                                                    |
| `geo.continent`                    | 文字列 | 大陸名 (`Europe`、`Australia`、`North America`、`Africa`、`Antarctica`、`South America`、`Oceania`)。                       |
| `geo.city`                         | 文字列 | 都市名 (例: `San Francisco`、`Paris`、または `New York`)。                                                                                      |

### グローバルユーザー属性 {% #global-user-attributes %}

[ユーザー情報の追跡][3]をグローバルに有効にすると、ユーザー属性を収集し、すべての RUM イベントに適用できます。

| 属性名 | 型   | 説明             |
|----------------|--------|-------------------------|
| `usr.id`      | 文字列 | ユーザーの識別子。|
| `usr.name`     | 文字列 | ユーザーの名前。      |
| `usr.email`    | 文字列 | ユーザーのメールアドレス。     |

### アカウント属性 {% #account-attributes %}

[アカウント情報の追跡][3]をグローバルに有効にすると、組織、ワークスペース、テナントなどのアカウントをすべての RUM イベントに関連付けることができます。

| 属性名 | 型   | 説明                                                 |
|----------------|--------|-------------------------------------------------------------|
| `account.id`   | 文字列 | アカウントの識別子。                                 |
| `account.name` | 文字列 | RUM UI でデフォルトで表示されるアカウント名。   |

## イベント固有の属性 {% #event-specific-attributes-ios %}

### セッション属性 {% #session-attributes %}

| 属性                    | 型        | 説明                                         |
|---------------------------|-------------|-----------------------------------------------------|
| `session.action.count`    | 数値      | このセッションで収集されたすべてのアクションの数。   |
| `session.error.count`     | 数値      | このセッションで収集されたすべてのエラーの数。    |
| `session.long_task.count` | 数値      | このセッションで収集されたすべてのロングタスクの数。|
| `session.has_replay` | ブール値 | ユーザーエクスペリエンスを視覚的に再生するための Session Replay の録画がキャプチャされ、セッションに添付されているかどうかを示します。|
| `session.id`                 | 文字列 | セッションの一意の ID。                                                 |
| `session.initial_view.url`   | 文字列 | セッションの最初のビューの URL。                                    |
| `session.initial_view.name` | 文字列 | セッションの初期ビューの名前。                                   |
| `session.ip`                 | 文字列 | インテークの TCP 接続から抽出されたセッションの IP アドレス。この属性の収集を停止する場合は、[アプリケーションの詳細][5]で設定を変更します。|
| `session.is_active`          | ブール値 | セッションが現在アクティブかどうかを示します。ユーザーがアプリケーションから移動するかブラウザウィンドウを閉じるとセッションは終了し、操作が 4 時間続いた場合、または操作が 15 分間なかった場合にも期限切れになります。                              |
| `session.last_view.url`      | 文字列 | セッションの最後のビューの URL。                                       |
| `session.last_view.name`     | 文字列 | セッションの最後のビューの名前。                                      |
| `session.resource.count`  | 数値 | このセッションで収集されたすべてのリソースの数。 |
| `session.time_spent`      | 数値 (ns) | セッションに費やされた時間。                           |
| `session.type`               | 文字列 | セッションのタイプ (`user`)。                                             |
| `session.useragent`          | 文字列 | デバイス情報を解釈するためのシステムユーザーエージェント情報。                           |
| `session.view.count`      | 数値 | このセッションで収集されたすべてのビューの数。     |

### ビュー属性 {% #view-attributes %}

RUM のアクション、エラー、リソース、およびロングタスクのイベントには、収集時にアクティブな RUM ビューイベントに関する情報が含まれています。

| 属性 | 型 | 説明 |
|-----------------------|-------------|------------------------------------------------------------------------------|
| `view.action.count`   | 数値 | このビューで収集されたすべてのアクションの数。                               |
| `view.error.count`    | 数値 | このビューで収集されたすべてのエラーの数。                                |
| `view.is_active`      | ブール値 | このイベントに対応するビューがアクティブと見なされるかどうかを示します。|
| `view.id`      | 文字列 | イベントに対応する初期ビューの一意の ID。 |
| `view.loading_time` | 数値 (ns) | addViewLoadingTime(overwrite:) 呼び出しによって設定される、ビューの読み込みにかかった時間。|
| `view.long_task.count`        | 数値      | このビューで収集されたすべてのロングタスクの数。                    |
| `view.interaction_to_next_view_time` | 数値 (ns) | 前のビューでの最後のユーザー操作から、この (現在の) ビューの開始までの時間。|
| `view.memory_average` | 数値 (バイト) | このビューが画面に表示されている間に正常に取得された、プロセス全体のメモリ使用量のサンプルの正確な算術平均。|
| `view.memory_max` | 数値 (バイト) | このビューが画面に表示されている間に正常に取得された、プロセス全体のメモリ使用量のサンプルの最大値。|
| `view.name`    | 文字列 | イベントに対応するビューのカスタマイズ可能な名前。      |
| `view.network_settled_time` | 数値 (ns) | ビューの開始時にビューが完全に初期化されるまでにかかった時間。|
| `view.resource.count` | 数値      | このビューで収集されたすべてのリソースの数。                             |
| `view.time_spent`     | 数値 (ns) | このビューに費やされた時間。                                                    |
| `view.url`     | 文字列 | イベントに対応する `UIViewController` クラスの URL。|

#### ビューのメモリ収集 {% #view-memory-collection %}

iOS SDK は、プロセスの `task_vm_info` 構造体から `phys_footprint` 値を読み取ります。この値は、アプリの物理メモリフットプリントを測定します。

各ビューは、正常に取得できたサンプルの正確な逐次平均と最大値を追跡します。計算はビューの開始時にリセットされるため、以前のビューから引き継がれた移動平均ではなく、そのビュー中に収集されたサンプルのみが反映されます。

デフォルトでは、SDK は 500 ms ごと (`.average`) にメモリをサンプリングします。[`vitalsUpdateFrequency`][8]を使用して頻度を変更するか (100 ms ごとにする場合は `.frequent`、1 s ごとにする場合は `.rare`)、`nil` に設定してバイタルの収集を無効にします。SDK(ソフトウェア開発キット) が `task_vm_info` を読み取れない場合、エラーを報告せずにそのサンプルをスキップします。

### アクセシビリティ属性の表示 {% #view-accessibility-attributes %}

アクセシビリティ属性の収集は、デフォルトで無効になっています。有効にするには、`RUMConfiguration` で `collectAccessibility` を `true` に設定します。

```swift
var config = RUM.Configuration(applicationID: "<APPLICATION_ID>")
config.collectAccessibility = true
RUM.enable(with: config)
```

収集が有効になった後、各ビューについて以下の属性が収集されます。プラットフォームでサポートされていない属性は、イベントから省略されます。

| 属性 | タイプ | 説明 |
|---|---|---|
| `view.accessibility.text_size` | 文字列 | ユーザーが希望するテキストサイズのカテゴリ (例: `UICTContentSizeCategoryM`)。|
| `view.accessibility.screen_reader_enabled` | ブール値 | VoiceOver がアクティブかどうか。|
| `view.accessibility.bold_text_enabled` | ブール値 | システム全体の太字テキスト設定が有効かどうか。|
| `view.accessibility.reduce_transparency_enabled` | ブール値 | システム全体の透明度を下げる設定が有効かどうか。|
| `view.accessibility.reduce_motion_enabled` | ブール値 | システム全体の視差効果を減らす設定が有効かどうか。|
| `view.accessibility.button_shapes_enabled` | ブール値 | ボタンの形状が有効かどうか。|
| `view.accessibility.invert_colors_enabled` | ブール値 | 色の反転が有効かどうか。|
| `view.accessibility.increase_contrast_enabled` | ブール値 | システム全体のコントラストを上げる設定が有効かどうか。|
| `view.accessibility.assistive_switch_enabled` | ブール値 | Switch Control がアクティブかどうか。|
| `view.accessibility.assistive_touch_enabled` | ブール値 | AssistiveTouch がアクティブかどうか。|
| `view.accessibility.video_autoplay_enabled` | ブール値 | ビデオの自動再生が有効かどうか。|
| `view.accessibility.closed_captioning_enabled` | ブール値 | メディア再生でクローズドキャプションが有効かどうか。|
| `view.accessibility.mono_audio_enabled` | ブール値 | モノラルオーディオが有効かどうか。|
| `view.accessibility.shake_to_undo_enabled` | ブール値 | Shake to Undo ジェスチャーが有効かどうか。|
| `view.accessibility.reduced_animations_enabled` | ブール値 | ユーザーがアニメーションの抑制またはクロスフェードによる切り替えを希望しているかどうか。|
| `view.accessibility.should_differentiate_without_color` | ブール値 | システムが色だけに頼らずインターフェイス要素を区別するかどうか。|
| `view.accessibility.grayscale_enabled` | ブール値 | グレースケール表示モードが有効かどうか。|
| `view.accessibility.single_app_mode_enabled` | ブール値 | Guided Access によってデバイスが単一のアプリにロックされているかどうか。|
| `view.accessibility.on_off_switch_labels_enabled` | ブール値 | オン/オフスイッチのラベルが有効かどうか。|
| `view.accessibility.speak_screen_enabled` | ブール値 | Speak Screen 機能が有効かどうか。|
| `view.accessibility.speak_selection_enabled` | ブール値 | Speak Selection 機能が有効かどうか。|
| `view.accessibility.rtl_enabled` | ブール値 | 右から左へのレイアウト方向がアクティブかどうか。|

**注**: macOS では、`increase_contrast_enabled`、`should_differentiate_without_color`、`reduce_transparency_enabled`、`reduce_motion_enabled`、`invert_colors_enabled`、`screen_reader_enabled`、`assistive_switch_enabled`、および `rtl_enabled` のみが収集されます。その他のアクセシビリティ属性は送信されません。

### リソース属性 {% #resource-attributes %}

| 属性                         | タイプ           | 説明                                                                                     |
|--------------------------------|----------------|-------------------------------------------------------------------------------------------------|
| `resource.connect.duration`    | 数値 (ns)    | サーバーへの接続を確立するのにかかった時間 (connectEnd - connectStart)。                 |
| `resource.dns.duration`        | 数値 (ns)    | 最後のリクエストの DNS(ドメインネームシステム) 名を解決するのにかかった時間 (domainLookupEnd - domainLookupStart)。    |
| `resource.download.duration`   | 数値 (ns)    | 応答のダウンロードにかかった時間 (responseEnd - responseStart)。                              |
| `resource.duration`            | 数値         | リソースの読み込みにかかった合計時間。                                                        |
| `resource.first_byte.duration` | 数値 (ns)    | 応答の最初のバイトを受信するまで待機した時間 (responseStart - requestStart)。|
| `resource.id`              | 文字列 | リソースの一意の識別子。                                                      |
| `resource.method`          | 文字列 | HTTP(ハイパーテキスト転送プロトコル) メソッド (例: `POST`、`GET`、`PATCH`、または `DELETE`)。                      |
| `resource.provider.name`   | 文字列 | リソースプロバイダー名。デフォルトは `unknown` です。                                       |
| `resource.provider.domain` | 文字列 | リソースプロバイダーのドメイン。                                                           |
| `resource.provider.type`   | 文字列 | リソースプロバイダーのタイプ (例: `first-party`、`cdn`、`ad`、または `analytics`)。       |
| `resource.redirect.duration`   | 数値 (ns)    | 後続の HTTP リクエストに費やされた時間 (redirectEnd - redirectStart)。                           |
| `resource.size`                | 数値 (バイト) | リソースサイズ。                                                                       |
| `resource.ssl.duration`        | 数値 (ns)    | TLS(トランスポート層セキュリティ) ハンドシェイクに費やされた時間。                                                              |
| `resource.status_code`     | 数値 | レスポンスステータスコード。                                                               |
| `resource.type`            | 文字列 | 収集されるリソースのタイプ (例: `xhr`、`image`、`font`、`css`、または `js`)。|
| `resource.url`             | 文字列 | リソース URL。                                                                       |

### エラー属性 {% #error-attributes %}

フロントエンドエラーは、リアルユーザーモニタリング (RUM) で収集されます。エラーメッセージとスタックトレースは、利用可能な場合に含まれます。

| 属性        | タイプ   | 説明                                                                      |
|------------------|--------|----------------------------------------------------------------------------------|
| `error.source`   | 文字列 | エラーの発生元 (例: `webview`、`logger`、または `network`)。|
| `error.type`     | 文字列 | エラータイプ (場合によってはエラーコード)。                                   |
| `error.message`  | 文字列 | イベントを説明する、簡潔で人が理解できる 1 行のメッセージ。               |
| `error.stack`    | 文字列 | スタックトレースまたはエラーに関する補足情報。                   |
| `error.issue_id` | 文字列 | スタックトレースまたはエラーに関する補足情報。|
| `error.category` | 文字列 | エラーの種類を大まかに分類したもの。可能な値は`App Hang`、`Exception`、`Watchdog Termination`、`Memory Warning`、または`Network`です。|
| `error.file` | 文字列 | Error Tracking で検出された問題が発生したファイル。|
| `error.is_crash` | ブール値 | エラーによってアプリケーションがクラッシュしたかどうかを示します。|
| `freeze.duration` | int64 | メインスレッドがフリーズした時間 (ナノ秒単位)。これは App Hangs でのみサポートされています。|

### ネットワークエラー {% #network-errors %}

ネットワークエラーには、失敗した HTTP リクエストに関する情報が含まれます。以下のファセットも収集されます。

| 属性                        | タイプ   | 説明                                                                       |
|----------------------------------|--------|-----------------------------------------------------------------------------------|
| `error.resource.status_code`     | 数値 | レスポンスステータスコード。                                                        |
| `error.resource.method`          | 文字列 | HTTP メソッド (例: `POST` または `GET`)。                                     |
| `error.resource.url`             | 文字列 | リソース URL。                                                                |
| `error.resource.provider.name`   | 文字列 | リソースプロバイダー名。デフォルトは `unknown` です。                                |
| `error.resource.provider.domain` | 文字列 | リソースプロバイダーのドメイン。                                                    |
| `error.resource.provider.type`   | 文字列 | リソースプロバイダーのタイプ (例: `first-party`、`cdn`、`ad`、または `analytics`)。|

### アクション属性 {% #action-attributes %}

| 属性                  | タイプ        | 説明                                   |
|-------------------------|-------------|-----------------------------------------------|
| `action.error.count`    | 数値      | このアクションによって発生したすべてのエラーの数。   |
| `action.id`          | 文字列 | ユーザーアクションの UUID(汎用一意識別子)。                                                       |
| `action.loading_time`   | 数値 (ns) | アクションの読み込み時間。              |
| `action.long_task.count`        | number      | このアクションに対して収集されたすべての長時間タスクの数。|
| `action.name`        | string | ユーザーアクションの名前。                                                       |
| `action.resource.count` | number      | このアクションによって発行されたすべてのリソースの数。|
| `action.target.name` | string | ユーザーが操作した要素。自動的に収集されたアクションのみ。|
| `action.type`        | string | ユーザーアクションのタイプ (例: `tap` または `application_start`)。                          |

## データストレージ {% #data-storage %}

データは Datadog にアップロードされる前に、[アプリケーションサンドボックス][6]のキャッシュディレクトリ (`Library/Caches`) にクリアテキストで保存され、このディレクトリはデバイスにインストールされている他のアプリから読み取れません。

[1]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#manually-track-actions-and-send-custom-events
[2]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=ios
[3]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=ios
[4]: /ja/data_security/real_user_monitoring/#geolocation
[5]: /ja/data_security/real_user_monitoring/#ip-address
[6]: https://support.apple.com/guide/security/security-of-runtime-process-sec15bfe098e/web
[7]: /ja/getting_started/tagging/unified_service_tagging/
[8]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios#rum-configuration

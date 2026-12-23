<!--
This partial contains data collected information for the iOS SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## 概要 {% #overview %}

RUM iOS SDK は、テレメトリと属性に関連付けられたイベントを生成します。テレメトリは、イベントに関連する測定に使用できる定量化可能な値です。属性は、分析においてテレメトリ値をスライス (グループ化) するために使用される、定量化できない値です。

すべての RUM イベントには、デバイスタイプ (`device.type`) や、名前 (`usr.name`) と国 (`geo.country`) などのユーザー情報をはじめとする、すべての [デフォルト属性](#default-attributes-ios)が含まれます。

[特定のイベントタイプに固有の追加の属性](#event-specific-attributes-ios)があります。たとえば、`view.loading_time` テレメトリはビューイベントに関連付けられ、`resource.method` 属性はリソースイベントに関連付けられます。

| イベントタイプ | 保持期間 | 説明                         |
|------------|-----------|-------------------------------------|
| セッション    | 30 日間   | セッションは、モバイルアプリケーション上での実際のユーザーの活動を表します。ユーザーがアプリケーションを起動するとセッションが開始され、ユーザーがアクティブである限りセッションは継続します。ユーザーの操作中、セッションの一部として生成されたすべての RUM イベントは、同じ `session.id` 属性を共有します。**注:** 15 分間操作がないと、セッションはリセットされます。OS によってアプリケーションが終了された場合、アプリケーションがバックグラウンドにある間にセッションをリセットできます。|
| ビュー       | 30 日間   | ビューは、モバイルアプリケーション上の固有の画面 (または画面セグメント) を表します。ビューは、`UIViewController` クラスの `viewDidAppear(animated:)` および `viewDidDisappear(animated:)` コールバックが通知されると開始および停止します。個々の`UIViewControllers`は、別個のビューとして分類されます。ユーザーがビューに留まっている間、RUM イベントの属性 (エラー、リソース、アクション) は、一意の `view.id` を持つビューに関連付けられます。                          |
| リソース   | 15 日間   | リソースは、モバイルアプリケーションにおけるファーストパーティホスト、API、およびサードパーティプロバイダーへのネットワークリクエストを表します。ユーザーセッション中に生成されたすべてのリクエストは、一意の `resource.id` を持つビューに関連付けられます。                                                                      |
| エラー      | 30 日間   | エラーは、モバイルアプリケーションが出力した例外またはクラッシュを表し、発生したビューに関連付けられます。                                                                                                                                                                                        |
| アクション     | 30 日間   | アクションは、モバイルアプリケーションにおけるユーザーのアクティビティ (アプリケーションの起動、タップ、スワイプ、戻るなど) を表します。各アクションには一意の `action.id` が付与され、アクションが生成されたビューに関連付けられます。アクションが追跡されている間、その後の `100 ms` 以内に発生した他のアクションは、[カスタムアクション][1]でない限り送信されません。                                                                                                                                                |
| 長時間タスク | 15 日間 | 長時間タスクイベントは、指定された継続時間のしきい値を超えてメインスレッドをブロックするアプリケーション内のタスクに対して生成されます。|

次の図は、RUM イベントの階層を示しています。

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="RUM イベント階層" style="width:50%;" /%}

## デフォルト属性 {% #default-attributes-ios %}

デフォルトでは、RUM はすべてのイベントに共通の属性と、以下にリストされているイベント固有の属性を収集します。また、アプリケーションの監視やビジネス分析のニーズに合わせて、デフォルトのイベントに[追加のイベント][2]を組み合わせてユーザーセッションデータを充実させることもできます。

### 共通コア属性 {% #common-core-attributes %}

| 属性名   | 型    | 説明                                                                        |
|------------------|---------|------------------------------------------------------------------------------------|
| `date`           | 整数 | エポックからのミリ秒単位でのイベント開始時刻。                                              |
| `type`           | 文字列  | イベントのタイプ（例：`view`または`resource`）。                        |
| `service`        | 文字列  | ユーザーセッションを関連付けるために使用される、このアプリケーションの[統合サービス名][7]。|
| `application.id` | 文字列  | Datadog アプリケーション ID。                                                        |
| `application.name` | 文字列  | Datadog アプリケーション名。                                                       |

### デバイス {% #device %}

Datadogによって収集されるすべてのイベントには、以下のデバイス関連属性が自動的に付与されます。

| 属性名                       | 型   | 説明                                                                                              |
|--------------------------------------|--------|----------------------------------------------------------------------------------------------------------|
| `device.architecture`                | 文字列 | エラーを報告しているデバイスの CPU アーキテクチャ。                                         |
| `device.battery_level`                | 数値 | デバイスの現在のバッテリー残量 (0.0〜1.0)。                                                   |
| `device.brand`                       | 文字列 | デバイスによって報告されるデバイスブランド (System User-Agent)。                                         |
| `device.brightness_level`             | 数値 | 現在の画面の明るさレベル (0.0〜1.0)。                                                       |
| `device.locale`                      | 文字列 | 言語と地域を組み合わせた言語タグとしてのユーザーのロケール (例: 'en-US')。                       |
| `device.locales`                     | 配列 (文字列) | IETF 言語タグとしての、ユーザーが優先するシステム言語の順序付きリスト。                    |
| `device.model`                       | 文字列 | デバイスによって報告されるデバイスモデル (System User-Agent)。                                         |
| `device.name`                        | 文字列 | デバイスによって報告されるデバイス名 (System User-Agent)。                                          |
| `device.power_saving_mode`             | ブール値 | デバイスが省電力モードかどうか。                                                            |
| `device.time_zone`                    | 文字列 | デバイスの現在のタイムゾーン識別子。                                                              |
| `device.type`                        | 文字列 | デバイスによって報告されるデバイスタイプ (System User-Agent)。                                          |

**注**: macOS では、`device.type` は `desktop`、`device.brand` は `Apple`、`device.model` は Mac モデル識別子 (例: `MacBookPro18,3`) となります。`device.battery_level` および `device.brightness_level` は macOS では収集されず、`device.power_saving_mode` は常に `false` となります。

### 接続性 {% #connectivity %}

以下のネットワーク関連属性は、Datadogによって収集されるリソースイベントおよびエラーイベントに自動的に付加されます。

| 属性名                           | 型   | 説明                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `connectivity.status`                | 文字列 | デバイスのネットワーク到達可能性のステータス（`connected`、`not_connected`、`maybe`）。                          |
| `connectivity.interfaces`            | 文字列 | 利用可能なネットワークインターフェースのリスト（例: `bluetooth`、`cellular`、`ethernet`、または`wifi`）。|
| `connectivity.cellular.technology`   | 文字列 | セルラー接続に使用される無線技術のタイプ。                                             |
| `connectivity.cellular.carrier_name` | 文字列 | SIM キャリアの名前。                                                                             |

**注**: `connectivity.cellular` 属性は macOS では収集されません。

### オペレーティングシステム {% #operating-system %}

Datadog によって収集されるすべてのイベントには、以下の OS 関連属性が自動的に付与されます。

| 属性名     | 型   | 説明                                                               |
|--------------------|--------|---------------------------------------------------------------------------|
| `os.build`         | 文字列 | OS のビルド番号。                                                     |
| `os.name`          | 文字列 | デバイスによって報告される OS 名 (System User-Agent)。               |
| `os.version`       | string | デバイスから報告される OS バージョン (System User-Agent)。            |
| `os.version_major` | string | デバイスから報告される OS のメジャーバージョン (System User-Agent)。      |

**注**: macOS では、`os.name` は `macOS` です。

### 位置情報 {% #geolocation %}

以下の属性は、IP アドレスの位置情報に関連しています。Datadog は、インテーク接続時のクライアント IP アドレスから、サーバー側でこれらの属性を解決します。SDK は、デバイスの GPS や OS の位置情報にはアクセスしません。

**注**: モバイルネットワークでは、IP アドレスはデバイスの物理的な場所ではなく、通信事業者のゲートウェイに解決されます。

**注:** 位置情報属性の収集を停止する場合は、[アプリケーションの詳細][4]で設定を変更します。

| 属性名                     | 型   | 説明                                                                                                                               |
|------------------------------------|--------|-------------------------------------------------------------------------------------------------------------------------------------------|
| `geo.country`                      | string | 国名                                                                                                                       |
| `geo.country_iso_code`             | string | 国の ISO コード (例: 米国の場合は `US`、フランスの場合は `FR`)。                                                 |
| `geo.country_subdivision`          | string | 国の第1行政区画の名前 (例: 米国の `California`、フランスの `Sarthe` 県)。|
| `geo.continent_code`               | string | 大陸の ISO コード (`EU`、`AS`、`NA`、`AF`、`AN`、`SA`、`OC`)。                                                                    |
| `geo.continent`                    | string | 大陸名 (`Europe`、`Australia`、`North America`、`Africa`、`Antarctica`、`South America`、`Oceania`)。                       |
| `geo.city`                         | string | 都市名 (例: `San Francisco`、`Paris`、または `New York`)。                                                                                      |

### グローバルユーザー属性 {% #global-user-attributes %}

[ユーザー情報の追跡][3]をグローバルに有効にすると、ユーザー属性を収集し、すべての RUM(リアルユーザーモニタリング)イベントに適用できます。

| 属性名 | 型   | 説明             |
|----------------|--------|-------------------------|
| `usr.id`      | string | ユーザーの識別子。|
| `usr.name`     | string | ユーザーの名前。      |
| `usr.email`    | string | ユーザーのメールアドレス。     |

## イベント固有の属性 {% #event-specific-attributes-ios %}

### セッション属性 {% #session-attributes %}

| 属性                    | 型        | 説明                                         |
|---------------------------|-------------|-----------------------------------------------------|
| `session.action.count`    | number      | このセッションで収集されたすべてのアクションの数。   |
| `session.error.count`     | number      | このセッションで収集されたすべてのエラーの数。    |
| `session.long_task.count` | number      | このセッションで収集されたすべてのロングタスクの数。|
| `session.has_replay` | Boolean | セッションに、ユーザーエクスペリエンスを視覚的に再生するための Session Replay 記録が添付されているかどうかを示します。|
| `session.id`                 | string | セッションの一意の ID。                                                 |
| `session.initial_view.url`   | string | セッションの最初のビューの URL。                                    |
| `session.initial_view.name` | string | セッションの最初のビューの名前。                                   |
| `session.ip`                 | string | インテークの TCP(伝送制御プロトコル)接続から抽出されたセッションの IP アドレス。この属性の収集を停止する場合は、[アプリケーションの詳細][5]で設定を変更します。|
| `session.is_active`          | Boolean | セッションが現在アクティブかどうかを示します。ユーザーがアプリケーションから離れるかブラウザウィンドウを閉じるとセッションは終了し、4 h のアクティビティまたは 15 min の非アクティビティ後に期限切れになります。                              |
| `session.last_view.url`      | string | セッションの最後のビューのURL。                                       |
| `session.last_view.name`     | string | セッションの最後のビューの名前。                                      |
| `session.resource.count`  | number      | このセッションで収集されたすべてのリソースの数。 |
| `session.time_spent`      | number (ns) | セッションに費やされた時間。                           |
| `session.type`               | string | セッションのタイプ (`user`)。                                             |
| `session.useragent`          | string | デバイス情報を解釈するためのシステムユーザーエージェント情報。                           |
| `session.view.count`      | number      | このセッションで収集されたすべてのビューの数。     |

### ビュー属性 {% #view-attributes %}

RUM のアクション、エラー、リソース、およびロングタスクのイベントには、収集時点でアクティブな RUM ビューイベントに関する情報が含まれています。

| 属性 | 型 | 説明 |
|-----------------------|-------------|------------------------------------------------------------------------------|
| `view.action.count`   | number      | このビューで収集されたすべてのアクションの数。                               |
| `view.error.count`    | number      | このビューで収集されたすべてのエラーの数。                                |
| `view.is_active`      | Boolean     | このイベントに対応するビューがアクティブと見なされるかどうかを示します。|
| `view.id`      | string | イベントに対応する初期ビューの一意の ID。 |
| `view.loading_time` | number (ns) | addViewLoadingTime(overwrite:) の呼び出しによって設定された、ビューの読み込みにかかった時間。|
| `view.long_task.count`        | number      | このビューで収集されたすべてのロングタスクの数。                    |
| `view.interaction_to_next_view_time` | number (ns) | 前のビューでの最後のユーザー操作から、この (現在の) ビューの開始までの時間。|
| `view.memory_average` | number (bytes) | このビューが画面に表示されている間に正常に取得された、プロセス全体のメモリサンプルの正確な算術平均。|
| `view.memory_max` | number (bytes) | このビューが画面に表示されている間に正常に取得された、プロセス全体のメモリサンプルの最大値。|
| `view.name`    | string | イベントに対応するビューのカスタマイズ可能な名前。      |
| `view.network_settled_time` | number (ns) | ビューの開始時に、そのビューが完全に起動するまでにかかった時間。|
| `view.resource.count` | number      | このビューに対して収集されたすべてのリソースの数。                             |
| `view.time_spent`     | number (ns) | このビューに費やされた時間。                                                    |
| `view.url`     | string | イベントに対応する `UIViewController` クラスの URL。|

#### ビューのメモリ収集 {% #view-memory-collection %}

iOS SDK は、プロセスの `task_vm_info` 構造体から `phys_footprint` 値を読み取ります。この値は、アプリの物理メモリフットプリントを測定します。

各ビューは、正常に取得されたサンプルの正確な逐次平均と最大値を追跡します。計算はビューの開始時にリセットされるため、以前のビューから持ち越された移動平均ではなく、そのビュー中に収集されたサンプルのみが反映されます。

デフォルトでは、SDK は 500 ms ごとにメモリをサンプリングします (`.average`)。[`vitalsUpdateFrequency`][8]を使用して頻度を変更するか (`.frequent` に設定すると 100 ms ごと、`.rare` に設定すると 1 s ごと)、`nil` に設定してバイタル情報の収集を無効にします。SDK が `task_vm_info` を読み取れない場合、エラーを報告せずにそのサンプルをスキップします。

### ビューのアクセシビリティ属性 {% #view-accessibility-attributes %}

アクセシビリティ属性の収集はデフォルトで無効になっています。有効にするには、`RUMConfiguration` で `collectAccessibility` を `true` に設定します:

```swift
var config = RUM.Configuration(applicationID: "<APPLICATION_ID>")
config.collectAccessibility = true
RUM.enable(with: config)
```

収集が有効になった後、各ビューについて以下の属性が収集されます。プラットフォームでサポートされていない属性は、イベントから除外されます。

| 属性 | 型 | 説明 |
|---|---|---|
| `view.accessibility.text_size` | 文字列 | ユーザーが希望するテキストサイズのカテゴリ (例: `UICTContentSizeCategoryM`)。|
| `view.accessibility.screen_reader_enabled` | ブール値 | VoiceOver がアクティブかどうか。|
| `view.accessibility.bold_text_enabled` | ブール値 | システム全体の太字設定が有効かどうか。|
| `view.accessibility.reduce_transparency_enabled` | ブール値 | システム全体の透明度を下げる設定が有効かどうか。|
| `view.accessibility.reduce_motion_enabled` | ブール値 | システム全体の視差効果を減らす設定が有効かどうか。|
| `view.accessibility.button_shapes_enabled` | ブール値 | ボタンの形状を表示する設定が有効かどうか。|
| `view.accessibility.invert_colors_enabled` | ブール値 | 色の反転が有効かどうか。|
| `view.accessibility.increase_contrast_enabled` | ブール値 | システム全体のコントラストを上げる設定が有効かどうか。|
| `view.accessibility.assistive_switch_enabled` | ブール値 | Switch Control がアクティブかどうか。|
| `view.accessibility.assistive_touch_enabled` | ブール値 | AssistiveTouch がアクティブかどうか。|
| `view.accessibility.video_autoplay_enabled` | ブール値 | ビデオの自動再生が有効かどうか。|
| `view.accessibility.closed_captioning_enabled` | ブール値 | メディア再生でクローズドキャプションが有効かどうか。|
| `view.accessibility.mono_audio_enabled` | ブール値 | モノラルオーディオが有効かどうか。|
| `view.accessibility.shake_to_undo_enabled` | ブール値 | Shake to Undo ジェスチャが有効かどうか。|
| `view.accessibility.reduced_animations_enabled` | ブール値 | ユーザーがアニメーションの低減またはクロスフェードトランジションを好むかどうか。|
| `view.accessibility.should_differentiate_without_color` | ブール値 | システムが色だけに頼らずにインターフェイス要素を区別するかどうか。|
| `view.accessibility.grayscale_enabled` | ブール値 | グレースケール表示モードが有効かどうか。|
| `view.accessibility.single_app_mode_enabled` | ブール値 | Guided Access によってデバイスが単一のアプリにロックされているかどうか。|
| `view.accessibility.on_off_switch_labels_enabled` | ブール値 | オン/オフスイッチのラベルが有効かどうか。|
| `view.accessibility.speak_screen_enabled` | ブール値 | Speak Screen 機能が有効かどうか。|
| `view.accessibility.speak_selection_enabled` | ブール値 | Speak Selection 機能が有効かどうか。|
| `view.accessibility.rtl_enabled` | ブール値 | 右から左へのレイアウト方向が有効かどうか。|

**注**: macOS では、`increase_contrast_enabled`、`should_differentiate_without_color`、`reduce_transparency_enabled`、`reduce_motion_enabled`、`invert_colors_enabled`、`screen_reader_enabled`、`assistive_switch_enabled`、および `rtl_enabled` のみが収集されます。その他のアクセシビリティ属性は送信されません。

### リソース属性 {% #resource-attributes %}

| 属性                         | タイプ           | 説明                                                                                     |
|--------------------------------|----------------|-------------------------------------------------------------------------------------------------|
| `resource.connect.duration`    | 数値 (ns)    | サーバーへの接続の確立に費やした時間 (connectEnd - connectStart)。                 |
| `resource.dns.duration`        | 数値 (ns)    | 最後のリクエストの DNS (ドメインネームシステム) 名の解決に費やした時間 (domainLookupEnd - domainLookupStart)。    |
| `resource.download.duration`   | 数値 (ns)    | レスポンスのダウンロードに費やした時間 (responseEnd - responseStart)。                              |
| `resource.duration`            | 数値         | リソースの読み込みに費やした合計時間。                                                        |
| `resource.first_byte.duration` | 数値 (ns)    | レスポンスの最初のバイトを受信するまで待機した時間 (responseStart - requestStart)。|
| `resource.id`              | 文字列 | リソースの一意の識別子。                                                      |
| `resource.method`          | 文字列 | HTTP (ハイパーテキスト転送プロトコル) メソッド (例: `POST`、`GET`、`PATCH`、または `DELETE`)。                      |
| `resource.provider.name`   | 文字列 | リソースプロバイダー名。デフォルトは`unknown`です。                                       |
| `resource.provider.domain` | 文字列 | リソースプロバイダードメイン。                                                           |
| `resource.provider.type`   | 文字列 | リソースプロバイダータイプ (例: `first-party`、`cdn`、`ad`、または `analytics`)。       |
| `resource.redirect.duration`   | 数値 (ns)    | 後続の HTTP リクエストに費やした時間 (redirectEnd - redirectStart)。                           |
| `resource.size`                | 数値 (バイト) | リソースサイズ。                                                                       |
| `resource.ssl.duration`        | 数値 (ns)    | TLS (トランスポート層セキュリティ) ハンドシェイクに費やした時間。                                                              |
| `resource.status_code`     | 数値 | レスポンスステータスコード。                                                               |
| `resource.type`            | 文字列 | 収集されるリソースのタイプ (例: `xhr`、`image`、`font`、`css`、または `js`)。|
| `resource.url`             | 文字列 | リソース URL。                                                                       |

### エラー属性 {% #error-attributes %}

フロントエンドのエラーは、Real User Monitoring (RUM) で収集されます。エラーメッセージとスタックトレースは、利用可能な場合に含まれます。

| 属性        | タイプ   | 説明                                                                      |
|------------------|--------|----------------------------------------------------------------------------------|
| `error.source`   | 文字列 | エラーの発生元 (例: `webview`、`logger`、または `network`)。|
| `error.type`     | 文字列 | エラータイプ (場合によってはエラーコード)。                                   |
| `error.message`  | 文字列 | イベントを説明する、簡潔で人が理解できる 1 行のメッセージ。               |
| `error.stack`    | 文字列 | スタックトレースまたはエラーに関する補足情報。                   |
| `error.issue_id` | 文字列 | スタックトレースまたはエラーに関する補足情報。|
| `error.category` | 文字列 | エラータイプの大まかな分類。指定可能な値は、`App Hang`、`Exception`、`Watchdog Termination`、`Memory Warning`、または `Network` です。|
| `error.file` | 文字列 | Error Tracking で検出された問題が発生したファイル。|
| `error.is_crash` | ブール値 | エラーが原因でアプリケーションがクラッシュしたかどうかを示します。|
| `freeze.duration` | int64 | メインスレッドがフリーズしていた時間 (ns)。これは App Hangs でのみサポートされています。|

### ネットワークエラー {% #network-errors %}

ネットワークエラーには、失敗した HTTP リクエストに関する情報が含まれます。以下のファセットも収集されます。

| 属性                        | タイプ   | 説明                                                                       |
|----------------------------------|--------|-----------------------------------------------------------------------------------|
| `error.resource.status_code`     | 数値 | レスポンスステータスコード。                                                        |
| `error.resource.method`          | 文字列 | HTTP メソッド (例: `POST` または `GET`)。                                     |
| `error.resource.url`             | 文字列 | リソース URL。                                                                |
| `error.resource.provider.name`   | 文字列 | リソースプロバイダー名。デフォルトは`unknown`です。                                |
| `error.resource.provider.domain` | 文字列 | リソースプロバイダードメイン。                                                    |
| `error.resource.provider.type`   | 文字列 | リソースプロバイダータイプ (例: `first-party`、`cdn`、`ad`、または `analytics`)。|

### アクション属性 {% #action-attributes %}

| 属性                  | タイプ        | 説明                                   |
|-------------------------|-------------|-----------------------------------------------|
| `action.error.count`    | 数値 | このアクションによって発行されたすべてのエラーの数。   |
| `action.id`          | 文字列 | ユーザーアクションの UUID (汎用一意識別子)。                                                       |
| `action.loading_time`   | 数値 (ns) | アクションの読み込み時間。              |
| `action.long_task.count`        | 数値 | このアクションに対して収集されたすべての長時間タスクの数。|
| `action.name`        | 文字列 | ユーザーアクションの名前。                                                       |
| `action.resource.count` | 数値 | このアクションによって発行されたすべてのリソースの数。|
| `action.target.name` | 文字列 | ユーザーが操作した要素。自動的に収集されたアクションのみ。|
| `action.type`        | 文字列 | ユーザーアクションのタイプ (例: `tap` または `application_start`)。                          |

## データストレージ {% #data-storage %}

データが Datadog にアップロードされる前に、データは[アプリケーションサンドボックス][6]のキャッシュディレクトリ (`Library/Caches`) に平文で保存されます。このディレクトリは、デバイスにインストールされている他のアプリから読み取ることはできません。

[1]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#manually-track-actions-and-send-custom-events
[2]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=ios
[3]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=ios
[4]: /ja/data_security/real_user_monitoring/#geolocation
[5]: /ja/data_security/real_user_monitoring/#ip-address
[6]: https://support.apple.com/guide/security/security-of-runtime-process-sec15bfe098e/web
[7]: /ja/getting_started/tagging/unified_service_tagging/
[8]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios#rum-configuration

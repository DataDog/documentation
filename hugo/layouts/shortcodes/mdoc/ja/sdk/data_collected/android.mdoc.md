<!--
This partial contains data collected information for the Android SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## 概要 {% #overview %}

RUM Android SDK は、関連付けられた属性を持つイベントを生成します。これらの属性には、定量化可能な値を持ち、イベントに関連する測定に使用できるものと、定量化できない値を持ち、分析でテレメトリ値を分割(グループ化)するために使用されるものがあります。

すべての RUM イベントには、デバイスタイプ(`device.type`)やユーザーの名前(`usr.name`)と国(`geo.country`)など、すべての [デフォルト属性](#default-attributes-android)が含まれます。

さらに、[特定のイベントタイプに固有の属性](#event-specific-attributes-android)があります。たとえば、`view.time_spent` 属性は「view」イベントに、`resource.method` 属性は「resource」イベントに関連付けられています。

| イベントタイプ     | 保持期間 | 説明     |
|----------------|-----------|-------------------|
| セッション  | 30日間   | セッションは、モバイルアプリケーションにおける実際のユーザーの活動を表します。これはユーザーがアプリケーションを起動したときに開始され、ユーザーがアクティブである限りセッションは維持されます。ユーザーの操作中、セッションの一部として生成されたすべての RUM イベントは、同じ `session.id` 属性を共有します。**注:** 15 分間操作がないと、セッションはリセットされます。OSによってアプリケーションが終了された場合、アプリケーションがバックグラウンドにある間にセッションをリセットできます。|
| ビュー     | 30 日間   | ビューは、モバイルアプリケーション上の固有の画面(または画面セグメント)を表します。ビューは、`ActivityLifecycleCallbacks` インターフェースを通じて `onActivityResumed` および `onActivityPaused` コールバックが呼び出されたときに開始および停止します。表示されるたびに、個別のビューとして分類されます。ユーザーがビューに留まっている間、RUM イベントの属性(エラー、リソース、アクション)は、固有の `view.id` とともにそのビューに関連付けられます。                    |
| リソース  | 15 日間   | リソースは、モバイルアプリケーション内のファーストパーティホスト、API、サードパーティプロバイダーへのネットワークリクエストを表します。ユーザーセッション中に生成されたすべてのリクエストは、固有の `resource.id` を持つビューに関連付けられます。                                                                                          |
| エラー     | 30日間   | エラーは、モバイルアプリケーションによって出力された例外またはクラッシュを表し、それが生成されたビューに関連付けられます。                                                                                                                                            |
| アクション    | 30 日間   | アクションは、モバイルアプリケーションにおけるユーザーの操作(アプリケーションの起動、タップ、スワイプ、戻る操作など)を表します。各アクションには、それが生成されるビューにも付与される一意の `action.id` が付与されます。アクションが追跡されると、その後 `100 ms` 以内に発生した他のアクションは、[カスタムアクション][1] でない限り送信されません。                                                                                                                                            |
| 長時間タスク | 15日間 | 長時間タスクイベントは、指定された時間のしきい値を超えてメインスレッドをブロックするアプリケーション内のタスクに対して生成されます。|

次の図は、RUM イベント階層を示しています。

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="RUM イベント階層" style="width:50%;" /%}

## デフォルト属性 {% #default-attributes-android %}

RUM は、すべてのイベントの共通属性と、以下にリストされている各イベント固有の属性を [自動的に][2] 収集します。また、[追加イベント][3] を追跡したり、アプリケーションの監視やビジネス分析のニーズに合わせてデフォルトのイベントに [カスタム属性を追加][4] したりすることで、ユーザーセッションデータを充実させることもできます。

### 共通コア属性 {% #common-core-attributes %}

| 属性名   | 型   | 説明                 |
|------------------|--------|-----------------------------|
| `application.id` | string | Datadog アプリケーション ID。 |
| `application.name` | string | Datadog アプリケーション名。|
| `date` | integer  | エポックからのミリ秒単位でのイベントの開始時刻。|
| `service` | string | ユーザーセッションを関連付けるために使用される、このアプリケーションの [統合サービス名][5]。|
| `type`     | string | イベントのタイプ（例: `view` や `resource`）。            |

### デバイス {% #device %}

以下のデバイス関連属性は、Datadog によって収集されるすべてのイベントに自動的に付与されます。

| 属性名                           | 型   | 説明                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `device.architecture` | string | エラーを報告しているデバイスの CPU アーキテクチャ。|
| `device.brand`  | string | デバイスが報告するデバイスのブランド(System User-Agent)。 |
| `device.model`   | string | デバイスが報告するデバイスのモデル(System User-Agent)。   |
| `device.name` | string | デバイスが報告するデバイス名(System User-Agent)。 |
| `device.type`       | string | デバイスが報告するデバイスタイプ(System User-Agent)。     |

### 接続性 {% #connectivity %}

Datadog によって収集されるリソースイベントおよびエラーイベントには、以下のネットワーク関連属性が自動的に付与されます。

| 属性名                           | 型   | 説明                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `connectivity.cellular.carrier_name` | string | SIM 通信事業者の名前。|
| `connectivity.cellular.technology` | string | セルラー接続に使用される無線技術のタイプ。|
| `connectivity.interfaces` | string | 利用可能なネットワークインターフェースのリスト(例: `bluetooth`、`cellular`、`ethernet`、または `wifi`)。|
| `connectivity.status` | string | デバイスのネットワーク到達可能性のステータス(`connected`、`not connected`、または `maybe`)。|

### オペレーティングシステム {% #operating-system %}

Datadog によって収集されるすべてのイベントには、以下の OS 関連属性が自動的に付与されます。

| 属性名                           | 型   | 説明                                     |
|------------------------------------------|--------|-------------------------------------------------|
| `os.name`       | string | デバイスが報告する OS 名(System User-Agent)。      |
| `os.version`  | string | デバイスが報告する OS バージョン(System User-Agent)。 |
| `os.version_major`   | string | デバイスが報告する OS のメジャーバージョン(System User-Agent)。  |

### 地理位置情報 {% #geolocation %}

以下の属性は、IP アドレスの地理位置情報に関連しています。Datadog は、インテーク接続時のクライアント IP アドレスから、これらの属性をサーバー側で解決します。SDK は、デバイスの GPS や OS の位置情報にはアクセスしません。

**注**: モバイルネットワークでは、IP アドレスから特定されるのはデバイスの物理的な場所ではなく、通信事業者のゲートウェイです。

**注:** 位置情報属性の収集を停止するには、[アプリケーション詳細][6] で設定を変更します。

| 属性名                              | 型   | 説明                                                                                                                          |
|:--------------------------------------------|:-------|:-------------------------------------------------------------------------------------------------------------------------------------|
| `geo.country`         | string | 国の名前。                                                                                                                |
| `geo.country_iso_code`     | string | 国の ISO コード(例: 米国の場合は `US`、フランスの場合は `FR`)。                                                 |
| `geo.country_subdivision`     | string | 国の第 1 レベルの行政区画名(例: 米国の `California`、フランスの `Sarthe` 県)。|
| `geo.continent_code`       | string | 大陸の ISO コード (`EU`、`AS`、`NA`、`AF`、`AN`、`SA`、または `OC`)。                                                                |
| `geo.continent`       | string | 大陸の名前 (`Europe`、`Australia`、`North America`、`Africa`、`Antarctica`、`South America`、または `Oceania`)。                   |
| `geo.city`            | string | 都市の名前 (例: `San Francisco`、`Paris`、または `New York`)。                                                                                  |

### グローバルユーザー属性 {% #global-user-attributes %}

[ユーザー情報の追跡][7] をグローバルに有効にすると、ユーザー属性を収集し、すべての RUM イベントに適用できます。

| 属性名   | 型   | 説明                 |
|------------------|--------|-----------------------------|
| `usr.email` | string | ユーザーのメールアドレス。|
| `usr.id`     | string | ユーザーの識別子。|
| `usr.name` | string | ユーザーの名前。|

### アカウント属性 {% #account-attributes %}

[アカウント情報の追跡][7] をグローバルに有効にすると、組織、ワークスペース、テナントなどのアカウントをすべての RUM イベントに関連付けることができます。

| 属性名 | 型   | 説明                                                 |
|----------------|--------|-------------------------------------------------------------|
| `account.id`   | string | アカウントの識別子。                                 |
| `account.name` | string | デフォルトで RUM UI に表示されるアカウントの名前。   |

## イベント固有の属性 {% #event-specific-attributes-android %}

テレメトリとは、イベントに関連する測定に使用できる定量化可能な値です。属性とは、分析においてテレメトリ値を切り分ける (グループ化する) ために使用される、定量化できない値です。

### セッション属性 {% #session-attributes %}

| 属性  | 型   | 説明                |
|------------|--------|----------------------------|
| `session.action.count`      | number      | このセッションで収集されたすべてのアクションの数です。|
| `session.error.count`      | number      | このセッションで収集されたすべてのエラーの数です。 |
| `session.has_replay` | Boolean | ユーザー体験を視覚的に再生するためにキャプチャされた Session Replay の記録が、セッションに添付されているかどうかを示します。|
| `session.id` | string | セッションの一意の ID です。|
| `session.ip` | string | インテークの TCP 接続から抽出されたセッションの IP アドレスです。この属性の収集を停止する場合は、[アプリケーションの詳細][8] で設定を変更します。|
| `session.is_active` | Boolean | セッションが現在アクティブかどうかを示します。セッションは、ユーザーがアプリケーションから離れるかアプリケーションを閉じると終了し、アクティビティが 4 時間続いた場合、または操作がない状態が 15 分続いた場合にも終了します。|
| `session.initial_view.name` | string | セッションの最初のビューの名前です。|
| `session.initial_view.url` | string | セッションの最初のビューの URL です。|
| `session.last_view.url` | string | セッションの最後のビューの URL です。|
| `session.last_view.name` | string | セッションの最後のビューの名前です。|
| `session.long_task.count`      | number      | このセッションで収集されたすべてのロングタスクの数です。 |
| `session.resource.count`         | number      | このセッションで収集されたすべてのリソースの数です。|
| `session.type` | string | セッションのタイプ (`user`) です。|
| `session.time_spent` | number (ns) | セッションに費やされた時間です。|
| `session.view.count`        | number      | このセッションで収集されたすべてのビューの数です。|
| `session.useragent` | string | デバイス情報を解釈するためのシステムユーザーエージェント情報です。|

### ビュー属性 {% #view-attributes %}

RUM のアクション、エラー、リソース、およびロングタスクのイベントには、収集時点でアクティブな RUM ビューイベントに関する情報が含まれています。

| 属性                              | 型        | 説明                                                                                          |
|----------------------------------------|-------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `view.action.count`      | number      | このビューで収集されたすべてのアクションの数です。                                       |
| `view.error.count`            | number      | このビューで収集されたすべてのエラーの数です。                                   |
| `view.id`                      | string | イベントに対応する初期ビューの一意の ID です。                                                                     |
| `view.interaction_to_next_view_time` | number (ns) | 前のビューでの最後のユーザー操作から、この (現在の) ビューの開始までの時間です。|
| `view.is_active`      |    Boolean   | このイベントに対応するビューがアクティブと見なされるかどうかを示します。           |
| `view.loading_time` | number (ns) | ビューの読み込みにかかった時間で、`addViewLoadingTime(override:)` 呼び出しによって設定されます。|
| `view.long_task.count`        | number      | このビューで収集されたすべてのロングタスクの数です。                               |
| `view.memory_average` | number (bytes) | このビューがフォアグラウンドにある間に正常に収集された、プロセス全体の常駐メモリのサンプルの正確な算術平均です。|
| `view.memory_max` | number (bytes) | このビューがフォアグラウンドにある間に正常に収集された、プロセス全体の常駐メモリのサンプルの最大値です。|
| `view.name` | string | イベントに対応するビューのカスタマイズ可能な名前です。|
| `view.network_settled_time` | number (ns) | ビューの開始時に開始された関連するすべてのネットワーク呼び出しを含め、ビューの読み込みが完全に完了するまでにかかった時間です。|
| `view.resource.count`         | number      | このビューで収集されたすべてのリソースの数です。                                |
| `view.time_spent`                             | number (ns) | このビューに費やされた時間です。                                   |
| `view.url`                     | string | イベントに対応するクラスの正規名です。                                                          |

#### ビューのメモリ収集 {% #view-memory-collection %}

Android SDK は `/proc/self/status` から `VmRSS` の値を読み取ります。この値は、アプリケーションプロセス全体の常駐メモリを測定します。これには、ネイティブメモリ、Java 仮想マシン (JVM) または Android ランタイム (ART) のヒープ、および常駐共有ページが含まれます。

各ビューは、成功したサンプルの正確な累積平均と最大値を追跡します。計算はビューの開始時にリセットされるため、以前のビューから持ち越された移動平均ではなく、そのビュー中に収集されたサンプルのみが反映されます。

デフォルトでは、SDK はビューがフォアグラウンドにある間、500 ms (`VitalsUpdateFrequency.AVERAGE`) ごとにメモリをサンプリングします。[`RumConfiguration.setVitalsUpdateFrequency`][11] を使用して頻度を変更するか、`VitalsUpdateFrequency.NEVER` で収集を無効にします。SDK が `/proc/self/status` を読み取れない場合、エラーを報告せずにそのサンプルをスキップします。

### ビューのアクセシビリティ属性 {% #view-accessibility-attributes %}

アクセシビリティ属性の収集はデフォルトで無効になっています。有効にするには、`RumConfiguration.Builder` で `collectAccessibility(true)` を呼び出します。

```kotlin
val rumConfig = RumConfiguration.Builder("<APPLICATION_ID>")
    .collectAccessibility(true)
    .build()
```

収集が有効になると、各ビューについて以下の属性が収集されます。プラットフォームでサポートされていない属性は、イベントから除外されます。

| 属性 | 型 | 説明 |
|---|---|---|
| `view.accessibility.text_size` | number | デフォルト (`1.0`) に対する倍率としての、ユーザーが設定したテキストサイズ。`1.0` より大きい値はテキストサイズを大きくし、`1.0` より小さい値は小さくします。|
| `view.accessibility.screen_reader_enabled` | Boolean | TalkBack が有効かどうか。|
| `view.accessibility.invert_colors_enabled` | Boolean | 色の反転が有効かどうか。|
| `view.accessibility.assistive_switch_enabled` | Boolean | Switch Access が有効かどうか。|
| `view.accessibility.closed_captioning_enabled` | Boolean | メディア再生のクローズドキャプションが有効かどうか。|
| `view.accessibility.mono_audio_enabled` | ブール値 | モノラルオーディオが有効かどうか。|
| `view.accessibility.reduced_animations_enabled` | ブール値 | ユーザーがアニメーションの削減を希望しているかどうか（システムのアニメーターの継続時間スケールは`0`）。|
| `view.accessibility.single_app_mode_enabled` | ブール値 | [Screen Pinning](画面の固定) により、デバイスが単一のアプリにロックされているかどうか。|
| `view.accessibility.speak_selection_enabled` | ブール値 | [Select to Speak](選択して読み上げ) が有効かどうか。|
| `view.accessibility.rtl_enabled` | ブール値 | 右から左へのレイアウト方向が有効かどうか。|

### リソース属性 {% #resource-attributes %}

| 属性                              | 型           | 説明                                                                                                                               |
|----------------------------------------|----------------|-------------------------------------------------------------------------------------------------------------------------------------------|
| `resource.connect.duration`    | 数値 (ns)    | サーバーへの接続の確立にかかった時間 (connectEnd - connectStart)。                                                           |
| `resource.dns.duration`        | 数値 (ns)    | 最後のリクエストの DNS(ドメインネームシステム) 名の解決にかかった時間 (domainLookupEnd - domainLookupStart)。                                              |
| `resource.download.duration`   | 数値 (ns)    | レスポンスのダウンロードにかかった時間 (responseEnd - responseStart)。                                                                        |
| `resource.duration`            | 数値 (ns)        | リソースの読み込みにかかった合計時間。                                                                                                  |
| `resource.first_byte.duration` | 数値 (ns)    | レスポンスの最初のバイトを受信するまでの待機時間 (responseStart - requestStart)。                                          |
| `resource.id`                | 文字列 |  リソースの一意の識別子。     |
| `resource.method`                | 文字列 | HTTP メソッド (例: `POST`、`GET`、`PATCH`、または `DELETE`)。          |
| `resource.provider.domain`      | 文字列 | リソースプロバイダーのドメイン。                                           |
| `resource.provider.name`      | 文字列 | リソースプロバイダーの名前。デフォルトは `unknown` です。                    |
| `resource.provider.type`  | 文字列 | リソースプロバイダーのタイプ (例: `first-party`、`cdn`、`ad`、または `analytics`)。             |
| `resource.redirect.duration`   | 数値 (ns)    | 後続の HTTP リクエストにかかった時間 (redirectEnd - redirectStart)。                                                                     |
| `resource.size`                | 数値 (バイト) | リソースサイズ。                                                                                                                           |
| `resource.ssl.duration`        | 数値 (ns)    | TLSハンドシェイクに要した時間。最後のリクエストが HTTPS 経由でない場合、この属性は表示されません (connectEnd - secureConnectionStart)。|
| `resource.status_code`             | 数値 | レスポンスステータスコード。                                                              |
| `resource.type`                | 文字列 | 収集されるリソースのタイプ (例: `xhr`、`image`、`font`、`css`、または `js`)。         |
| `resource.url`              | 文字列 | リソース URL。                                            |

### エラー属性 {% #error-attributes %}

フロントエンドエラーは、Real User Monitoring (RUM) で収集されます。エラーメッセージとスタックトレースは、利用可能な場合に含まれます。

| 属性       | 型   | 説明                                                       |
|-----------------|--------|-------------------------------------------------------------------|
| `error.source`  | 文字列 | エラーの発生元 (例: `webview`、`logger`、または `network`)。    |
| `error.type`    | 文字列 | エラーの種類 (場合によってはエラーコード)。                  |
| `error.message` | 文字列 | イベントを説明する、簡潔で読みやすい 1 行のメッセージ。|
| `error.stack`   | 文字列 | スタックトレースまたはエラーに関する補足情報。    |
| `error.issue_id`   | 文字列 | エラーイシューの一意識別子。    |
| `error.category` | 文字列 | エラーの種類の大まかな分類。指定可能な値は `ANR` または `Exception` | です。
| `error.file` | 文字列 | Error Tracking イシューでエラーが発生したファイル。|
| `error.is_crash` | ブール値 | エラーがアプリケーションのクラッシュを引き起こしたかどうかを示します。|

### ネットワークエラー {% #network-errors %}

ネットワークエラーには、失敗した HTTP リクエストに関する情報が含まれます。以下のファセットも収集されます。

| 属性                      | 型   | 説明                                                                             |
|--------------------------------|--------|-----------------------------------------------------------------------------------------|
| `error.resource.status_code`             | 数値 | レスポンスのステータスコード。                                                              |
| `error.resource.method`                | 文字列 | HTTP メソッド (例: `POST`または `GET`)。          |
| `error.resource.url`                     | 文字列 | リソースの URL。                                                                      |
| `error.resource.provider.name`      | 文字列 | リソースプロバイダー名。デフォルトは `unknown` です。                                           |
| `error.resource.provider.domain`      | 文字列 | リソースプロバイダーのドメイン。                                           |
| `error.resource.provider.type`      | 文字列 | リソースプロバイダーのタイプ (例: `first-party`、`cdn`、`ad`、または `analytics`)。                                           |

### アクションのタイミング属性 {% #action-timing-attributes %}

| 属性    | 型   | 説明              |
|--------------|--------|--------------------------|
| `action.loading_time` | 数値 (ns) | アクションの読み込み時間。|
| `action.long_task.count`        | 数値      | このアクションに対して収集されたすべてのロングタスクの数。|
| `action.resource.count`         | 数値      | このアクションに対して収集されたすべてのリソースの数。|
| `action.error.count`      | 数値      | このアクションに対して収集されたすべてのエラーの数。|

### アクション属性 {% #action-attributes %}

| 属性    | 型   | 説明              |
|--------------|--------|--------------------------|
| `action.id` | 文字列 | ユーザーアクションの UUID(汎用一意識別子)。|
| `action.type` | 文字列 | ユーザーアクションのタイプ (例: `tap`または `application_start`)。|
| `action.name` | 文字列 | ユーザーアクションの名前。|
| `action.target.name` | 文字列 | ユーザーが操作した要素。自動的に収集されたアクションに対してのみ適用されます。|

## データストレージ {% #data-storage %}

データが Datadog にアップロードされる前は、アプリケーションのキャッシュディレクトリにプレーンテキストで保存されます。このキャッシュフォルダーは [Android の Application Sandbox][9] によって保護されているため、ほとんどのデバイスでは、このデータを他のアプリケーションが読み取ることはできません。ただし、モバイルデバイスがルート化されている場合、または誰かが Linux カーネルを改ざんした場合、保存されたデータが読み取り可能になる可能性があります。

## データアップロード {% #data-upload %}

RUM Android SDK を使用すると、ユーザーの帯域幅への影響を考慮しながら、必要なデータを Datadog に送信できます。Datadog SDK は、イベントを次のようにバッチ処理してアップロードします。

- *イベントが収集されると*、Datadog SDK は未圧縮のイベントをバッチファイルに追加します (タグ・長さ・値 (TLV) エンコーディング形式を使用)
- *アップロード時* (バッチが「クローズ」されたとみなされる場合)、Datadog SDK は以下の処理を行います。
  - バッチを読み取り、イベントを抽出します
  - RUM 内の冗長な View イベントを破棄します (他のトラックでは最適化されません)
  - 各トラック固有のペイロードを構築します
  - ペイロードを圧縮して送信します

## Direct Boot モードのサポート {% #direct-boot-mode-support %}

**注:** アプリケーションが [Direct Boot モード][10] をサポートしている場合、デバイスのロックが解除される前のデータはキャプチャされません。これは、その時点まで認証情報で暗号化されたストレージが利用できないためです。

[1]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=android#manually-track-actions-and-send-custom-events
[2]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#automatically-track-views
[3]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=android
[4]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=android#add-global-attributes
[5]: /ja/getting_started/tagging/unified_service_tagging/
[6]: /ja/data_security/real_user_monitoring/#geolocation
[7]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=android
[8]: /ja/data_security/real_user_monitoring/#ip-address
[9]: https://source.android.com/security/app-sandbox
[10]: https://developer.android.com/training/articles/direct-boot
[11]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters

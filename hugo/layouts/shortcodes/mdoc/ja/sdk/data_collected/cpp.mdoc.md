<!--
This partial contains data collected information for the C++ SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## 概要 {% #overview %}

RUM C++ SDK は、関連付けられた属性を持つイベントを生成します。定量化可能な属性はイベントに関連する測定に使用でき、定量化できない属性は分析時にテレメトリを分類 (グループ化) するために使用できます。

すべての RUM イベントには、デバイスタイプ (`device.type`) や、名前 (`usr.name`)、国 (`geo.country`) などのユーザー情報を含む、[デフォルト属性](#default-attributes-cpp)がすべて含まれています。[イベント固有の属性](#event-specific-attributes-cpp)もあります。[カスタム属性を追加][1]することで、セッションデータをさらに充実させることができます。

## イベント {% #events %}

| イベントタイプ | 保持期間 | 説明 |
|------------|-----------|-------------|
| セッション    | 30 日間   | セッションは、アプリケーションにおける継続的な使用期間を表します。セッションは `StartView()` への最初の呼び出しで始まり、アプリケーションが使用されている限りアクティブなままになります。セッション中に生成されたすべての RUM イベントは、同じ `session.id` を共有します。**注:**  セッションは 15 分間操作がないとリセットされ、4 時間の継続的なアクティビティの後に期限切れになります。|
| ビュー       | 30 日間   | ビューは、`StartView()` および `StopView()` を使用して手動で追跡される論理的な画面またはシーンに対応します。ビューがアクティブな間に生成されたすべてのイベント (エラー、リソース、アクション) は、一意の `view.id` によってそのビューに関連付けられます。|
| リソース   | 15 日間   | リソースは、`StartResource()` および `StopResource()` を使用して手動で追跡されるネットワークリクエストを表します。リソースはアクティブなビューに関連付けられます。|
| エラー      | 30 日間   | エラーは、アプリケーション内の例外または問題を表し、`AddError()` で報告されるか、クラッシュとして自動的にキャプチャされます。エラーはアクティブなビューに関連付けられます。|
| アクション     | 30 日間   | アクションは、重要なアプリケーションイベントまたはユーザーイベントを表し、瞬間的なイベントには `AddAction()` を、継続的なイベントには `StartAction()` および `StopAction()` を使用して追跡されます。アクションはアクティブなビューに関連付けられます。|

次の図は、RUM イベント階層を示しています。

{% img src="real_user_monitoring/data_collected/event-hierarchy.png" alt="RUM イベント階層" style="width:50%;" /%}

## デフォルト属性 {% #default-attributes-cpp %}

デフォルトでは、RUM はすべてのイベントの共通属性と、以下にリストされているイベント固有の属性を収集します。[カスタム属性を追加][1]することで、セッションデータをさらに充実させることができます。

### 共通コア属性 {% #common-core-attributes %}

| 属性名     | 型    | 説明 |
|--------------------|---------|-------------|
| `application.id`   | string  | RUM アプリケーション ID。 |
| `application.name` | string  | RUM アプリケーション名。|
| `date`             | integer | エポックからの経過時間をミリ秒で表したイベント開始時刻。|
| `service`          | string  | このアプリケーションの[統合サービス名][2]。|
| `env`              | string  | 環境タグ (例: `production` または `staging`)。|
| `version`          | string  | `SetVersion()` で設定されたアプリケーションバージョン。|
| `type`             | string  | イベントのタイプ (例: `view` または `error`)。|

### オペレーティングシステム {% #operating-system %}

以下の OS (オペレーティングシステム) 関連属性は、Datadog によって収集されるすべてのイベントに自動的に付与されます。

| 属性名      | 型   | 説明 |
|---------------------|--------|-------------|
| `os.name`           | string | システムによって報告される OS 名 (例: `Windows`、`macOS`、または `Linux`)。|
| `os.version`        | string | OS バージョン文字列 (例: `10.0.22631`、`14.2.1`)。|
| `os.version_major`  | string | メジャーバージョンコンポーネント (例: `10`、`14`、`22`)。|
| `os.build`          | string | OS ビルド識別子 (例: `22631.6491`、`23C71`)。利用できない場合は省略されます。|

### デバイス {% #device %}

Datadog によって収集されるすべてのイベントには、以下のデバイス関連属性が自動的に付与されます。

| 属性名        | 型   | 説明 |
|-----------------------|--------|-------------|
| `device.type`         | string | デバイスタイプ (例: `desktop`)。|
| `device.name`         | string | デバイス名 (例: `MacBookPro`、`Latitude 7420`)。|
| `device.model`        | string | デバイスモデル識別子 (例: `MacBookPro16,1`)。|
| `device.brand`        | string | デバイスのブランドまたはメーカー (例: `Apple`、`Dell Inc.`)。|
| `device.architecture` | string | CPU (中央処理装置) アーキテクチャ (例: `x86_64`、`arm64`)。|
| `device.locale`       | string | 言語タグとしてのシステムロケール (例: `en-US`、`fr-FR`)。|
| `device.time_zone`    | string | IANA (Internet Assigned Numbers Authority) タイムゾーン識別子 (例: `America/New_York`、`Europe/Berlin`)。|

### 地理位置情報 {% #geolocation %}

以下の属性は、IP (インターネットプロトコル) アドレスの地理位置情報に関連しています。Datadog は、取り込み接続時のクライアント IP アドレスから、これらの属性をサーバー側で解決します。SDK は、デバイスの GPS (全地球測位システム) や OS が提供する位置情報にアクセスしません。

**注:**  地理位置情報属性の収集を停止するには、[アプリケーション詳細][4]で設定を変更します。

| 属性名             | 型   | 説明 |
|----------------------------|--------|-------------|
| `geo.country`              | string | 国名。|
| `geo.country_iso_code`     | string | 国の ISO (国際標準化機構) コード (例: 米国の場合は `US`、フランスの場合は `FR`)。|
| `geo.country_subdivision`  | string | 国の第一行政区画名 (例: 米国の場合は `California`)。|
| `geo.continent_code`       | string | 大陸の ISO コード (`EU`、`AS`、`NA`、`AF`、`AN`、`SA`、`OC`)。|
| `geo.continent`            | string | 大陸の名前 (`Europe`、`Australia`、`North America`、`Africa`、`Antarctica`、`South America`、`Oceania`)。|
| `geo.city`                 | string | 都市の名前 (例: `San Francisco`、`Paris`、または `New York`)。|

### グローバルユーザー属性 {% #global-user-attributes %}

[ユーザー情報の追跡][5]をグローバルに有効にすると、ユーザー属性を収集し、すべての RUM イベントに適用できます。

| 属性名 | 型   | 説明 |
|----------------|--------|-------------|
| `usr.id`       | string | ユーザーの識別子。|
| `usr.name`     | string | ユーザーの名前。|
| `usr.email`    | string | ユーザーのメールアドレス。|

### アカウント属性 {% #account-attributes %}

[アカウント情報の追跡][5] をグローバルに有効にすると、アカウント (組織、ワークスペース、テナントなど) を現在のセッションに関連付けることができます。

| 属性名 | 型   | 説明 |
|----------------|--------|-------------|
| `account.id`   | 文字列 | アカウントの識別子。|
| `account.name` | 文字列 | アカウントの名前。|

## イベント固有の属性 {% #event-specific-attributes-cpp %}

### セッション {% #session %}

| 属性              | 型        | 説明 |
|------------------------|-------------|-------------|
| `session.id`           | 文字列      | セッションの一意の ID。|
| `session.type`         | 文字列      | セッションのタイプ (`user`)。|
| `session.is_active`    | ブール値     | セッションがアクティブかどうかを示します。セッションは、非アクティブ状態が 15 分間続くか、アクティビティが 4 時間継続すると終了します。|
| `session.ip`           | 文字列      | インテークの TCP 接続から抽出されたセッションの IP アドレス。この属性の収集を停止するには、[アプリケーションの詳細][6] で設定を変更します。|
| `session.time_spent`   | 数値 (ns) | セッションに費やされた時間。|
| `session.view.count`   | 数値      | このセッションで収集されたすべてのビューの数。|
| `session.action.count` | 数値      | このセッションで収集されたすべてのアクションの数。|
| `session.error.count`  | 数値      | このセッションで収集されたすべてのエラーの数。|
| `session.resource.count` | 数値    | このセッションで収集されたすべてのリソースの数。|
| `session.initial_view.name` | 文字列 | セッションの最初のビューの名前。|
| `session.initial_view.url`  | 文字列 | セッションの最初のビューの URL。|
| `session.last_view.name`    | 文字列 | セッションの最後のビューの名前。|
| `session.last_view.url`     | 文字列 | セッションの最後のビューの URL。|

### ビュー {% #view %}

| 属性名          | 型        | 説明 |
|-------------------------|-------------|-------------|
| `view.id`               | 文字列      | ビューの一意の識別子。|
| `view.name`             | 文字列      | `StartView()` に提供された名前。|
| `view.url`              | 文字列      | ネイティブアプリケーションにおける `view.name` と同じ。|
| `view.time_spent`       | 数値 (ns) | ビューに費やされた時間。|
| `view.is_active`        | ブール値     | ビューがアクティブかどうかを示します。|
| `view.error.count`      | 数値      | このビューの間に発生したエラーの数。|
| `view.action.count`     | 数値      | このビューの間に生成されたアクションの数。|
| `view.resource.count`   | 数値      | このビューの間に追跡されたリソースの数。|

### リソース {% #resource %}

| 属性名           | 型        | 説明 |
|--------------------------|-------------|-------------|
| `resource.id`            | 文字列      | リソースの一意の識別子。|
| `resource.type`          | 文字列      | 収集されるリソースの種類 (例: `native`、`image`、`fetch`、`xhr`、`css`、または `js`)。|
| `resource.method`        | 文字列      | HTTP メソッド (例: `GET`、`POST`、`PUT`、または `DELETE`)。|
| `resource.url`           | 文字列      | リソースの URL。|
| `resource.status_code`   | 数値      | HTTP レスポンスステータスコード。|
| `resource.duration`      | 数値 (ns) | リソースの読み込みにかかった時間。|
| `resource.size`          | 数値 (バイト) | レスポンスボディのサイズ (バイト単位)。|

### エラー {% #error %}

フロントエンドのエラーは、リアルユーザーモニタリング (RUM) で収集されます。エラーメッセージとスタックトレースは、利用可能な場合に含まれます。

| 属性名   | 型    | 説明 |
|------------------|---------|-------------|
| `error.source`   | 文字列  | エラーの発生元 (例: `source`、`network`、または `custom`)。|
| `error.type`     | 文字列  | `AddError()` に提供されたエラーの型または種類を示す文字列。|
| `error.message`  | 文字列  | イベントを説明する、人が理解できる簡潔な 1 行のメッセージ。|
| `error.stack`    | 文字列  | スタックトレースまたはエラーに関する補足情報。|
| `error.category` | 文字列  | エラーの種類の大まかな分類。指定可能な値: `Exception`、`Network`。|
| `error.is_crash` | ブール値 | `true` エラーが原因でアプリケーションがクラッシュしたかどうかを示します。|

#### ネットワークエラー {% #network-errors %}

ネットワークエラーには、失敗した HTTP リクエストに関する情報が含まれます。以下のファセットも収集されます。

| 属性                       | 型   | 説明 |
|---------------------------------|--------|-------------|
| `error.resource.status_code`    | 数値 | レスポンスのステータスコード。|
| `error.resource.method`         | 文字列 | HTTP メソッド (例: `POST` または `GET`)。|
| `error.resource.url`            | 文字列 | リソースの URL。|

### アクション {% #action %}

| 属性名          | 型        | 説明 |
|-------------------------|-------------|-------------|
| `action.id`             | 文字列      | アクションの一意の識別子。|
| `action.type`           | 文字列      | アクションのタイプ (例: `tap`、`click`、`scroll`、`swipe`、または `custom`)。|
| `action.target.name`    | 文字列      | `AddAction()` または `StartAction()` に指定された名前。|
| `action.loading_time`   | 数値 (ns) | アクションの継続時間。|
| `action.error.count`    | 数値      | このアクションがアクティブな間に発生したエラーの数。|
| `action.resource.count` | 数値      | このアクションがアクティブな間に追跡されたリソースの数。|

## データストレージ {% #data-storage %}

SDK は、イベントを Datadog にアップロードする前にディスクに保存します。イベントはアプリケーションの再起動後も保持されるため、予期しないシャットダウンの前に収集されたデータは、次回の起動時に送信されます。SDK はディスク使用量を自動的に管理し、制限に達すると最も古いイベントから削除します。`CoreConfig` で `SetApplicationStoragePath()` を使用して、保存先を設定できます。詳細については、[イベントの保存先][3] を参照してください。

[1]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=cpp
[2]: /ja/getting_started/tagging/unified_service_tagging/
[3]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp#application-storage-path
[4]: /ja/data_security/real_user_monitoring/#geolocation
[5]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=cpp
[6]: /ja/data_security/real_user_monitoring/#ip-address

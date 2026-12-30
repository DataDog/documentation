<!--
This partial contains data collected information for the Electron SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## 概要 {% #overview %}

Electron SDK は、2 つのソースからデータを収集します。

- **レンダラープロセス**は、Browser SDK によって監視されます。ビュー、アクション、リソース、エラー、およびその他のレンダラーイベントは、[ブラウザで収集されるデータ][1]のリファレンスに準拠します。
- **メインプロセス**は、RUM イベントを生成する Electron SDK と、トレースを生成する `dd-trace-js` によって監視されます。

すべてのイベントには属性があります。[共有属性](#shared-attributes)のセクションを参照してください。定量化可能な属性はイベントに関連する測定に使用でき、定量化不可能な属性は分析(グループ化)でテレメトリをフィルタリングおよびグループ化するために使用できます。[グローバルコンテキストを追加][2]することで、データをさらに充実させることができます。

## メインプロセスの RUM イベント {% #main-process-rum-events %}

| イベントタイプ | 保持期間 | 説明 |
|------------|-----------|-------------|
| セッション    | 30 日間   | セッションは、アプリケーションにおける継続的な使用期間を表します。メインプロセスおよびレンダラープロセスからセッション中に生成されたすべての RUM イベントは、同じ `session.id` を共有します。|
| エラー      | 30 日間   | エラーは、未捕捉の Node.js エラーやネイティブクラッシュなど、メインプロセスにおける例外や問題を指します。|
| リソース   | 15 日間   | リソースは、メインプロセスによって行われたネットワークリクエストを表します。|
| バイタル      | 15 日間   | バイタルは、メインプロセスで記録された[カスタム継続時間バイタル][dc-events-1]または[操作][dc-events-2]ステップを表します。|

メインプロセスのイベントはビューに紐付けられません。

[dc-events-1]: /real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=electron#custom-duration-vitals
[dc-events-2]: /real_user_monitoring/track_critical_operations/

## 実行コンテキスト {% #execution-context %}

実行コンテキストとは、アプリケーションのオペレーティングシステムプロセスなど、コード実行の単位です。イベントには、それを生成したプロセスを識別するために以下の属性が含まれます。

| 属性名             | 型   | 説明 |
|----------------------------|--------|-------------|
| `execution_context.id`     | 文字列 | 実行コンテキストの一意の識別子(UUID(汎用一意識別子))。|
| `execution_context.type`   | 文字列 | 実行コンテキストのタイプ: `main-process` または `renderer-process`。|
| `execution_context.name`   | 文字列 | 実行コンテキストの名前。以下の表を参照してください。|

メインプロセスの名前は `Main Process` です。レンダラープロセスの名前は、ページが読み込まれた後、そのウィンドウの URL から派生します: 

| ウィンドウ URL                                         | 名前 |
|----------------------------------------------------|------|
| 外部ホスト(例: `https://example.com`) | オリジンとパス。クエリ、フラグメント、および認証情報は削除されます。|
| `localhost` または `app://`  |  のようなカスタムプロトコル パス、クエリ、およびハッシュ。|
| `file://`                                          | ファイル名と、それに続くクエリおよびハッシュ。|

名前は 200 文字に切り詰められます。`execution_context.name` は[`beforeSendRum`][3]で変更できます。

RUM エクスプローラーでプロセスごとにイベントをフィルタリングするには、`execution_context.type` ファセットを使用します。例えば、`@execution_context.type:main-process` はメインプロセスによって生成されたイベントのみを表示します。

## メインプロセスのトレース {% #main-process-traces %}

Electron SDK は `dd-trace-js` を使用および設定するため、トレースに追加の設定は不要です。SDK は、以下のメインプロセスの活動に対してトレースを生成します。

- ネットワークリクエスト
- コマンド実行

保持するトレース数を制御するには、[トレースのサンプリングルール][4]を参照します。

## 共有属性 {% #shared-attributes %}

以下の属性は、メインプロセスおよびレンダラープロセスからのイベントに付加されます。

### 共通コア属性 {% #common-core-attributes %}

| 属性名     | タイプ    | 説明 |
|--------------------|---------|-------------|
| `application.id`   | 文字列  | RUM アプリケーション ID。 |
| `date`             | 整数 | エポックからの経過ミリ秒で表したイベントの開始時刻。|
| `service`          | 文字列  | このアプリケーションの[統合サービス名][5]。メインプロセスのイベントは、Electron SDK の `init` で設定された `service` を報告します。レンダラープロセスのイベントは、Browser SDK の `init` で設定された `service` を報告します。|
| `env`              | 文字列  | 環境タグ(例: `production` または `staging`)。`env` 初期化パラメータで設定されます。|
| `version`          | 文字列  | アプリケーションのバージョン。メインプロセスのイベントは、Electron SDK の `init` で設定された `version` を報告します。レンダラープロセスのイベントは、Browser SDK の `init` で設定された `version` を報告します。|
| `type`             | 文字列  | イベントのタイプ(例: `session`、`error`、`resource`)。|

初期化パラメータについては、[初期化パラメータ][6]を参照します。アップロードしたソースマップと一致する `service` および `version` の値を選択する方法については、[ソースマップの準備][9]を参照します。

### オペレーティングシステム {% #operating-system %}

Datadog は、SDK がアップロード時に送信するユーザーエージェントから、以下の属性を導出します。SDK は、オペレーティングシステム、そのバージョン、および CPU アーキテクチャからこのユーザーエージェントを構築します。

| 属性名     | 型   | 説明 |
|--------------------|--------|-------------|
| `os.name`          | 文字列 | ユーザーエージェントで報告される OS(オペレーティングシステム)名。|
| `os.version`       | 文字列 | ユーザーエージェントで報告される OS バージョン。Linux のユーザーエージェントには OS バージョンは含まれません。|
| `os.version_major` | 文字列 | ユーザーエージェントで報告される OS メジャーバージョン。|

### デバイス {% #device %}

Datadog は、同じユーザーエージェントから以下の属性を導出します。

| 属性名 | 型   | 説明 |
|----------------|--------|-------------|
| `device.type`  | 文字列 | ユーザーエージェントで報告されるデバイスタイプ。|

### 地理情報 {% #geolocation %}

Datadog は、クライアントの IP アドレスから地理情報属性(`geo.country`、`geo.city` など)を特定します。収集を停止するには、[アプリケーションの詳細][7]で設定を変更します。

### ユーザーおよびアカウント属性 {% #user-and-account-attributes %}

メインプロセスおよびレンダラープロセスからのイベントには、設定したユーザー(`usr.id`、`usr.name`、`usr.email`)およびアカウント(`account.id`、`account.name`)情報が含まれます。[ユーザーおよびアカウント情報][8]を参照してください。

### グローバルコンテキスト{% #global-context %}

グローバルコンテキストで設定された属性は、イベントの `context` フィールドで送信されます。レンダラープロセスは、Browser SDK で設定された独自のグローバルコンテキストを保持します。両者はレンダラーイベントでマージされ、キーが両方に存在する場合はレンダラーの値が優先されます。[グローバルコンテキスト][2]を参照してください。

## データストレージ{% #data-storage %}

SDK は、Datadog にアップロードする前にイベントをディスクに保存します。イベントはアプリケーションの再起動後も保持されるため、予期しないシャットダウンの前に収集されたデータは、次回の起動時に送信されます。

[トラッキングへの同意][10] によって、SDK が何を保持し、何を送信するかが決定されます。同意が `'pending'` の間、SDK はエンドユーザーが決定するまでデータをディスクに保持します。次回の起動までに決定がなされない場合、SDK は同意が保留されている間に保持したデータを削除します。同意が `'not-granted'` の場合、SDK は新しいデータを保存しません。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=electron
[3]: /ja/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=electron
[4]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=electron#trace-sampling-rules
[5]: /ja/getting_started/tagging/unified_service_tagging/
[6]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#initialization-parameters
[7]: /ja/data_security/real_user_monitoring/#geolocation
[8]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=electron
[9]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=electron#prepare-your-source-maps
[10]: /ja/real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent

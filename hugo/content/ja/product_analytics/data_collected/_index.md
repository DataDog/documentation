---
description: Product Analytics が収集するイベントタイプ、測定値、属性(セッション、ビュー、アクションなど)について学びます。
further_reading:
- link: /real_user_monitoring/setup/data_collected/?platform=browser
  tag: ドキュメント
  text: 収集される RUM ブラウザデータ
- link: /real_user_monitoring/setup/data_collected/?platform=ios
  tag: ドキュメント
  text: 収集される RUM iOS データ
- link: /real_user_monitoring/setup/data_collected/?platform=android
  tag: ドキュメント
  text: 収集される RUM Android データ
- link: /product_analytics/data_collected/server_side_events/
  tag: ドキュメント
  text: サーバーサイドイベントの追跡
- link: https://learn.datadoghq.com/courses/getting-started-product-analytics
  tag: ラーニングセンター
  text: Product Analytics の利用開始方法
- link: https://learn.datadoghq.com/courses/define-user-behavior-with-labeled-actions-in-product-analytics
  tag: ラーニングセンター
  text: Product Analytics のラベル付きアクションでユーザー行動を定義する
title: Product Analytics で収集されるデータ
---
## 概要 {#overview}

Product Analytics は、ユーザーのアクティビティデータをイベントとして収集します。各イベントには 2 種類のデータがあります: 

- **テレメトリ**: アクティビティの追跡や比較に使用される定量的な値(例: `view.time_spent`)。
- **属性**: 分析で測定値のフィルタリングや内訳の表示に使用される記述的な値(例: `device.type`や `geo.country`)。

すべてのイベントには [デフォルト属性](#default-attributes)が含まれます。各イベントタイプには、[固有のテレメトリと属性](#event-specific-attributes)もあります。

セッションをまたいで個々のユーザーを識別するために、Product Analytics は `usr.id` 属性と `usr.email` 属性を使用します。認証されていないユーザーやログインしない訪問者に対しては、RUM SDK がアクティビティを追跡するために自動的に `usr.anonymous_id` を割り当てます。詳細については、[認証されていないユーザーの追跡][4]を参照します。

<div class="alert alert-info">Product Analytics は、Real User Monitoring (RUM)と同じ SDK および構成を使用してデータを収集します。RUM とは異なり、Product Analytics は Errors、Resources、Long Tasks、Vitals のイベントを収集しません。RUM イベントタイプと属性の完全なリストについては、<a href="/real_user_monitoring/setup/data_collected/?platform=browser">ブラウザ</a>、<a href="/real_user_monitoring/setup/data_collected/?platform=ios">iOS</a>、<a href="/real_user_monitoring/setup/data_collected/?platform=android">Android</a>のデータ収集ページを参照します。</div>

| イベントタイプ | 保持期間 | 説明 |
|------------|-----------|-------------|
| セッション | 15 か月 | セッションは、実際のユーザーがアプリケーション内でたどる一連の行動を表します。セッションはユーザーがアプリケーションを開いたときに開始され、ユーザーがアクティブである限り開いたままになります。セッション中に生成されたすべてのイベントは、同じ`session.id`属性を共有します。**注:**セッションは、15 分間アクティビティがないとリセットされます。|
| ビュー | 15 か月 | ビューは、ユーザーがセッション内でアクセスする一意のページまたは画面を表します。ブラウザでは、ユーザーがページにアクセスするたびにビューが作成されます。モバイルでは、ビューは画面または画面セグメントに対応します。ユーザーがビューを表示している間に生成されたすべてのイベントは、同じ `view.id` 属性を共有します。|
| アクション | 15 か月 | アクションは、クリック、タップ、スワイプ、スクロールなど、アプリケーション内でのユーザーのアクティビティを表します。アクションは SDK によって自動的に収集されます。各アクションは、一意の `action.id` を介して、生成されたビューに関連付けられます。|
| ラベル付きアクション | 15 か月 | ラベル付きアクションとは、[Action Management][1] を使用して自動キャプチャされたアクションに付けるカスタム名です。ラベル付きアクションを使用すると、コードを記述することなく、特定のユーザーインタラクションを整理および分析できます。|

## デフォルト属性 {#default-attributes}

以下の属性は、デフォルトですべてのイベントに付加されます。

### 全般 {#general}

| <span style="display:inline-block; min-width:310px">属性</span> | 型 | 説明 |
|-----------|------|-------------|
| `date` | 数値 | イベントのタイムスタンプ。|
| `type` | 文字列 | イベントのタイプ(例: `view`または `action`)。|
| `service` | 文字列 | ユーザーセッションを関連付けるために使用される、このアプリケーションの統合サービス名。|
| `application.id` | 文字列 | RUM アプリケーション ID。 |
| `application.name` | 文字列 | RUM アプリケーション名。|

### デバイス {#device}

| <span style="display:inline-block; min-width:310px">属性</span> | 型 | 説明 |
|-----------|------|-------------|
| `device.brand` | 文字列 | デバイスによって報告されたデバイスブランド。|
| `device.model` | 文字列 | デバイスによって報告されたデバイスモデル。|
| `device.name` | 文字列 | デバイスによって報告されたデバイス名。|
| `device.type` | 文字列 | デバイスによって報告されたデバイスタイプ(例: `Mobile`、`Tablet`、または `Desktop`)。|

### オペレーティングシステム {#operating-system}

| <span style="display:inline-block; min-width:310px">属性</span> | 型 | 説明 |
|-----------|------|-------------|
| `os.name` | 文字列 | デバイスによって報告された OS 名。|
| `os.version` | 文字列 | デバイスによって報告された OS バージョン。|
| `os.version_major` | 文字列 | デバイスによって報告された OS メジャーバージョン。|

### 地理情報 {#geolocation}

以下の属性は、セッションの IP アドレスから導出されます。

**注:**位置情報属性の収集を停止するには、[Application Management][2] で設定を変更します。

| <span style="display:inline-block; min-width:310px">属性</span> | 型 | 説明 |
|-----------|------|-------------|
| `geo.country` | 文字列 | 国の名前。|
| `geo.country_iso_code` | 文字列 | 国の ISO コード(例: `US`や `FR`)。|
| `geo.country_subdivision` | 文字列 | 国の第一行政区画の名前(例: `California`や `Sarthe`)。|
| `geo.continent_code` | 文字列 | 2 文字の大陸コード(例: ヨーロッパは `EU`、北米は `NA`)。|
| `geo.continent` | 文字列 | 大陸の名前。|
| `geo.city` | 文字列 | 都市の名前(例: `San Francisco`や `Paris`)。|

### ユーザー属性 {#user-attributes}

[ユーザー情報の追跡][3]をグローバルに有効にすると、ユーザー属性を収集してすべてのイベントに適用できます。

| <span style="display:inline-block; min-width:310px">属性</span> | 型 | 説明 |
|-----------|------|-------------|
| `usr.id` | 文字列 | ユーザーの識別子。|
| `usr.name` | 文字列 | ユーザーの名前。|
| `usr.email` | 文字列 | ユーザーのメールアドレス。|
| `usr.anonymous_id` | 文字列 | 認証されていないユーザーに割り当てられる、ランダムに生成された UUID。最大 1 年間保持されます。[認証されていないユーザーの追跡][4]を参照します。|

## イベント固有の属性 {#event-specific-attributes}

以下の属性は、各イベントタイプに固有のものです。

### セッション属性 {#session-attributes}

| <span style="display:inline-block; min-width:310px">属性</span> | 型 | 説明 |
|-----------|------|-------------|
| `session.id` | 文字列 | セッションの一意の ID。|
| `session.type` | 文字列 | セッションのタイプ。Product Analyticsの場合、値は`user`です。|
| `session.is_active` | ブール値 | セッションがアクティブかどうかを示します。セッションは、15 分間アクティビティがない場合、または開始から最大 4 時間が経過した場合に終了します。|
| `session.time_spent` | 数値(ナノ秒) | セッションに費やされた時間。|
| `session.view.count` | 数値 | このセッションで収集されたすべてのビューの数。|
| `session.action.count` | 数値 | このセッションで収集されたすべてのアクションの数。|
| `session.initial_view.url` | 文字列 | セッションの最初のビューの URL です。|
| `session.initial_view.name` | 文字列 | セッションの最初のビューの名前です。|
| `session.last_view.url` | 文字列 | セッションの最後のビューの URL です。|
| `session.last_view.name` | 文字列 | セッションの最後のビューの名前です。|
| `session.ip` | 文字列 | セッションの IP アドレスです。この属性の収集を停止するには、[Application Management][2](アプリケーション管理) で設定を変更します。|
| `session.useragent` | 文字列 | デバイスの種類とバージョンを特定するために使用されるブラウザまたはデバイスの識別子です。|
| `session.has_replay` | ブール値 | セッションに Session Replay の録画が添付されているかどうかを示します。|
| `session.referrer` | 文字列 | ユーザーがリンクをたどってセッションを開始した、前の Web ページの URL です。ブラウザアプリケーションでのみ利用可能です。|

#### 最初と最後のビューの属性 {#initial-and-last-view-attributes}

**注:** `url_*` 属性はブラウザアプリケーションでのみ利用可能です。

| <span style="display:inline-block; min-width:310px">属性</span> | 型 | 説明 |
|-----------|------|-------------|
| `session.initial_view.id` | 文字列 | セッションの最初のビューの ID。|
| `session.initial_view.url_host` | 文字列 | 最初のビューの URL のホスト部分。|
| `session.initial_view.url_path` | 文字列 | 最初のビューの URL のパス部分。|
| `session.initial_view.url_query` | オブジェクト | キーと値の属性に分解された、最初のビューの URL のクエリ文字列部分(例: `session.initial_view.url_query.utm_term`)。|
| `session.initial_view.url_hash` | 文字列 | 最初のビューの URL のハッシュ(フラグメント)部分。|
| `session.initial_view.url_port` | 文字列 | 最初のビューの URL のポート部分。|
| `session.initial_view.url_scheme` | 文字列 | 最初のビューの URL のスキーム部分。|
| `session.last_view.id` | 文字列 | セッションの最後のビューの ID。|
| `session.last_view.url_host` | 文字列 | 最後のビューの URL のホスト部分。|
| `session.last_view.url_path` | 文字列 | 最後のビューの URL のパス部分。|
| `session.last_view.url_query` | オブジェクト | キーと値の属性に分解された、最後のビューの URL のクエリ文字列部分。|
| `session.last_view.url_hash` | 文字列 | 最後のビューの URL のハッシュ(フラグメント)部分。|
| `session.last_view.url_port` | 文字列 | 最後のビューの URL のポート部分。|
| `session.last_view.url_scheme` | 文字列 | 最後のビューの URL のスキーム部分。|

### ビュー属性 {#view-attributes}

| <span style="display:inline-block; min-width:310px">属性</span> | 型 | 説明 |
|-----------|------|-------------|
| `view.id` | 文字列 | ビューの一意の ID。|
| `view.url` | 文字列 | イベントに対応するページの URL または画面の正規名。|
| `view.name` | 文字列 | ビューのカスタマイズ可能な名前。|
| `view.is_active` | ブール値 | ビューがアクティブかどうかを示します。|
| `view.time_spent` | 数値(ナノ秒) | このビューに費やされた時間です。|
| `view.action.count` | 数値 | このビューに対して収集されたすべてのアクションの数です。|
| `view.loading_time` | 数値(ナノ秒) | ビューの準備が完了し、ネットワークリクエストや DOM の変更が発生しなくなるまでの時間です。|
| `view.interaction_to_next_view_time` | 数値(ナノ秒) | 前のビューでの最後のユーザー操作から、このビューの開始までの時間です。|
| `view.network_settled_time` | 数値(ナノ秒) | ビューの開始時に発生した関連するすべてのネットワーク呼び出しを含め、ビューが完全に読み込まれるまでにかかった時間です。iOS および Android アプリケーションでのみ利用可能です。|

#### UTM (Urchin Tracking Module) 属性 {#utm-attributes}

**注:** UTM 属性はブラウザアプリケーションでのみ利用可能です。

| <span style="display:inline-block; min-width:310px">属性</span> | 型 | 説明 |
|-----------|------|-------------|
| `view.url_query.utm_source` | 文字列 | トラフィックの発生元を追跡する URL 内のパラメータです。|
| `view.url_query.utm_medium` | 文字列 | トラフィックの流入元チャネルを追跡する URL 内のパラメータです。|
| `view.url_query.utm_campaign` | 文字列 | そのビューに関連付けられた特定のマーケティングキャンペーンを識別する URL 内のパラメータです。|
| `view.url_query.utm_content` | 文字列 | マーケティングキャンペーン内でユーザーがクリックした特定の要素を識別する URL 内のパラメータです。|
| `view.url_query.utm_term` | 文字列 | ユーザーが検索し、特定のキャンペーンのトリガーとなったキーワードを追跡する URL 内のパラメータです。|

### アクション属性 {#action-attributes}

| <span style="display:inline-block; min-width:310px">属性</span> | 型 | 説明 |
|-----------|------|-------------|
| `action.id` | 文字列 | ユーザーアクションの一意の ID です。|
| `action.type` | 文字列 | ユーザーアクションのタイプです(例: `click`、`tap`、または `application_start`)。|
| `action.name` | 文字列 | ユーザーアクションの名前です(例: `Click on #checkout`)。|
| `action.target.name` | 文字列 | ユーザーが操作した要素。自動的に収集されたアクションでのみ利用可能です。|
| `action.loading_time` | 数値(ナノ秒) | アクションの読み込み時間。|
| `action.error.count` | 数値 | このアクション中に発生したすべてのエラーの数。|
| `action.resource.count` | 数値 | このアクション中に読み込まれたすべてのリソースの数。|
| `action.long_task.count` | 数値 | このアクション中に発生したすべての長時間タスクの数。|

**注:** Product Analytics はエラー、リソース、または長時間タスクのイベントを保持しませんが、SDK は各アクションでそれらをカウントします。

### フラストレーションシグナル {#frustration-signals}

**注:** フラストレーションシグナルはブラウザアプリケーションでのみ利用可能です。

#### 測定値 {#measurements}

| <span style="display:inline-block; min-width:310px">属性</span> | 型 | 説明 |
|-----------|------|-------------|
| `session.frustration.count` | 数値 | 1 つのセッションに関連付けられたすべてのフラストレーションシグナルの数。|
| `view.frustration.count` | 数値 | 1 つのビューに関連付けられたすべてのフラストレーションシグナルの数。|

#### 属性 {#attributes}

| <span style="display:inline-block; min-width:310px">属性</span> | 型 | 説明 |
|-----------|------|-------------|
| `action.frustration.type:dead_click` | 文字列 | RUM (Real User Monitoring) Browser SDK によって検出されたデッドクリック。|
| `action.frustration.type:rage_click` | 文字列 | RUM Browser SDK によって検出されたレイジクリック。|
| `action.frustration.type:error_click` | 文字列 | RUM Browser SDK によって検出されたエラークリック。|

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/product_analytics/guide/action_management/
[2]: https://app.datadoghq.com/rum/list
[3]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-user-information
[4]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#track-unauthenticated-users
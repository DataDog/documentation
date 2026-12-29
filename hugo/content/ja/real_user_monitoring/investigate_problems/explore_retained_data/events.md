---
aliases:
- /ja/real_user_monitoring/explorer/events/
description: サイドパネルで、コンテキスト、ウォーターフォール、パフォーマンス時系列、パフォーマンスデータなど、個々の RUM イベントに関する詳細情報を表示します。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: ドキュメント
  text: イベントを検索する
- link: /real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#performance-timeseries
  tag: ドキュメント
  text: モバイルバイタルとパフォーマンス時系列
title: イベントサイドパネル
---
## 概要 {#overview}

Real User Monitoring (RUM) Explorer は、個々のイベントをサイドパネルに表示します。[RUM Explorer][1] でイベントサイドパネルを開くには、{{< ui >}}List{{< /ui >}} 可視化タイプのテーブル行をクリックします。

サイドパネルのヘッダーを使用して、ユーザーに関するコンテキスト情報 (環境、国) や、ビューパスや読み込みタイプなどのイベント固有の詳細を表示します。Synthetic テスト実行の場合は、テスト ID をクリックして結果を表示します。

上部の分布可視化により、現在のビューが中央値に近いか、外れ値であるかを把握できます。ドロップダウンを使用して切り替えます {{< tooltip text="Loading Time" tooltip="ページの準備が完了し、ネットワークリクエストも DOM の変更も発生していない状態になるまでの時間。モバイルアプリの読み込み時間は別の指標で、手動で報告されます。<a href='/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#all-performance-telemetry'>詳細はこちら</a>" >}}、または以下のような Web およびモバイルのバイタル {{< tooltip text="Time To First Byte" tooltip="ビューの最初のバイトが受信されるまでの経過時間。<a href='/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#all-performance-telemetry'>詳細はこちら</a>" >}},{{< tooltip text="FCP" tooltip="First Contentful Paint: ブラウザがテキスト、画像、または SVG を最初にレンダリングするまでの時間。<a href='/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals'>詳細はこちら</a>" >}},{{< tooltip text="LCP" tooltip="Largest Contentful Paint: ビューポート内の最大の DOM オブジェクトがレンダリングされるまでの時間。<a href='/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals'>詳細はこちら</a>" >}},{{< tooltip text="CLS" tooltip="Cumulative Layout Shift: 動的に読み込まれるコンテンツによる予期しないページ移動を定量化します。<a href='/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals'>詳細はこちら</a>" >}},{{< tooltip text="INP" tooltip="Interaction to Next Paint: ユーザーの操作から次の描画までの最長時間。<a href='/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals'>詳細はこちら</a>" >}}、リフレッシュレート、およびメモリ平均。時間範囲を調整して、日、週、または月単位でデータを表示します。

{{< img src="real_user_monitoring/explorer/events/side-panel-overview-2.png" alt="分布の可視化、ウォーターフォールタイムライン、およびフィルタオプションを表示する RUM Explorer サイドパネル" width="100%" >}}

いずれかのタブをクリックして対応する詳細を表示し、イベントの特定の側面を調査します。完全な一覧については、[追加のタブ](#additional-tabs) を参照します。

## ユーザーセッション間を移動する{#navigate-between-user-sessions}

RUM SDK で `@usr.id` が設定されており、Explorer を特定の `@usr.id` 値でフィルタリングすると、セッションサイドパネルに {{< ui >}}Previous{{< /ui >}} ボタンと {{< ui >}}Next{{< /ui >}} ボタンが表示されます。これらのボタンを使用すると、Explorerリストに戻らずに、そのユーザーのセッション間を移動できます。

[retention filters][5] によって保持されたセッションのみがナビゲーションに表示されます。保持されていないセッションはスキップされます。例えば、ユーザーが3つのセッションを持ち、1番目と3番目のみが保持された場合、ボタンはそれら2つの間を直接移動し、その間にセッションが発生したことは示されません。

`@usr.id`の設定については、[Advanced Configuration][6]を参照してください。

{{< img src="real_user_monitoring/explorer/events/rum-explorer-session-continuity.png" alt="RUM Explorer のセッションサイドパネル。[Previous] (前へ) と [Next] (次へ) のナビゲーションボタンが強調表示され、セッションの開始画面と終了理由を示すツールチップが表示されています。" style="width:100%;" >}}

## Waterfall タブ{#waterfall-tab}

{{< ui >}}Waterfall{{< /ui >}}タブには、このビューに関連付けられたイベントのインタラクティブなタイムラインが表示されます。オーバーレイには、[Core Web Vitals][3] やモバイルのタイミングなど、主要なパフォーマンスマーカーが合格または不合格のインジケーターと共に表示されます。

{{< img src="real_user_monitoring/explorer/events/events_side_panel-3.mp4" alt="Waterfall タブでのウォーターフォールタイムラインの操作" video="true" width="80%" >}}

### ウォーターフォールのフィルタリング{#filtering-the-waterfall}

ウォーターフォールに表示するイベントを制御します。

- **クリティカルパス別**: {{< ui >}}Critical Events{{< /ui >}} トグルをクリックすると、主要なパフォーマンスタイミングに直接影響を与えるイベントのみが表示されます。
- **属性別**: ウォーターフォールの上部にあるフィルターボタンを使用します。フィルターをクリックすると、リソース URL、アクション名、エラーメッセージなどの追加オプションにアクセスできます。
- **時間範囲別**: ミニマップの時間セレクターをドラッグするか、左側のサイドバーを展開してタイミングをクリックすると、その時点より前のイベントに絞り込めます。

左側のサイドバーには、[addTiming API][4] からのカスタムタイミングを含む主要なタイミングが表示されます。

### イベントの調査{#inspecting-events}

ウォーターフォール内のイベントにカーソルを合わせると、そのタイムスタンプ、継続時間、および処理の内訳（スクリプト、スタイル／レイアウト、その他の処理）を確認できます。Core Web Vital にカーソルを合わせると、その定義、しきい値、および p75 との比較が表示されます。

{{< img src="real_user_monitoring/explorer/events/specific-times-1.png" alt="パフォーマンスの詳細、しきい値インジケーター、p75 パフォーマンスとの比較を表示する読み込み時間のポップオーバー" width="100%" >}}

### 接続されたテレメトリ{#connected-telemetry}

ウォーターフォールのイベントをクリックすると、関連データにアクセスできます。

- {{< ui >}}Resources{{< /ui >}}: 接続されたバックエンドトレースを表示します。
- {{< ui >}}Long Animation Frames{{< /ui >}}: パフォーマンス分析のために、関連付けられたプロファイルにアクセスします。

## パフォーマンス時系列{#performance-timeseries}

{{< callout url="https://www.datadoghq.com/product-preview/rum-timeseries/" btn_hidden="false" header="プレビューへの参加">}}
パフォーマンス時系列はプレビュー版であり、収集はデフォルトでオフになっています。有効にするには、プレビューに参加します。Datadogは、参加するお客様にセットアップ手順を送信します。
{{< /callout >}}

{{< img src="real_user_monitoring/mobile_vitals/timeseries-panel.png" alt="セッション全体にわたるインタラクティブなメモリと CPU のグラフを表示する、RUM サイドパネルのパフォーマンス時系列セクション" style="width:100%;" >}}

iOS および Android の SDK で収集されたセッションについては、{{< ui >}}Performance Timeseries{{< /ui >}} セクションに、セッション全体を通して 1 秒ごとに記録されたアプリケーションのリソース使用量を示す {{< ui >}}Memory & CPU{{< /ui >}} グラフが表示されます。これは、セッション、ビュー、および操作のサイドパネルで利用できます。

グラフはセッション全体をカバーしています。ビューまたは操作から開くと、そのビューまたは操作の開始位置と終了位置がマーカーで示されるため、その前後に実行されたすべての処理と照らし合わせてリソース使用量を読み取ることができます。アプリケーションがバックグラウンドにあった期間は網掛けで表示されます。

各系列が何を測定しているかについては、[Mobile Vitals][7] を参照します。

## その他のタブ {#additional-tabs}

他のタブを使用して、関連データを調査します。

{{< ui >}}Replay{{< /ui >}}
: ユーザーセッションの視覚的なリプレイを視聴します。

{{< ui >}}Errors{{< /ui >}}
: イベントに関連付けられたエラーを表示します。

{{< ui >}}Resources{{< /ui >}}
: イベント中に読み込まれたすべてのリソースを調査します。

{{< ui >}}Traces{{< /ui >}}
: イベントに関連付けられたバックエンドトレースを確認します。

{{< ui >}}Feature Flags{{< /ui >}}
: イベント中に評価されたフィーチャーフラグを表示します。

{{< ui >}}Actions{{< /ui >}}
: セッション中にキャプチャされたユーザーアクションを確認します。

{{< ui >}}Logs{{< /ui >}}
: イベントに関連付けられたログにアクセスします。

{{< ui >}}Attributes{{< /ui >}}
: 収集されたコンテキスト属性を表示します。[Global Context API][2] を使用してカスタム属性を追加します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/explorer
[2]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[3]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals
[4]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#track-additional-performance-timings
[5]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[6]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=browser
[7]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#performance-timeseries
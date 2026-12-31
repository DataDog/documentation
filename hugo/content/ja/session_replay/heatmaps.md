---
aliases:
- /ja/real_user_monitoring/session_replay/heatmaps
- /ja/real_user_monitoring/heatmaps
- /ja/product_analytics/session_replay/heatmaps
- /ja/product_analytics/heatmaps
description: ヒートマップは、ユーザーがウェブサイトのどこをクリックしたかを示す可視化の一種です。
further_reading:
- link: /session_replay/
  tag: ドキュメント
  text: Session Replay for Browsers 向けドキュメント
- link: /session_replay/?platform=android
  tag: ドキュメント
  text: Session Replay for Mobile 向けドキュメント
- link: https://www.datadoghq.com/blog/session-replay-custom-heatmap-backgrounds/
  tag: ブログ
  text: Session Replay でカスタムヒートマップをキャプチャして分析する
- link: https://www.datadoghq.com/blog/visualize-behavior-datadog-scrollmaps/
  tag: ブログ
  text: Datadog Heatmaps の Scrollmaps を使用して、ページでのユーザー操作を可視化する
- link: https://www.datadoghq.com/blog/product-analytics-visual-labeling/
  tag: ブログ
  text: Product Analytics のビジュアルラベリングを使用して、ウェブアプリでのユーザーアクションを定義する
title: ヒートマップ
---
{{< img src="real_user_monitoring/session_replay/heatmaps/heatmaps-landing.png" alt="ヒートマップ機能の概要です。" style="width:100%;">}}

ヒートマップは、Session Replay データに重ねて表示されるユーザーの操作を可視化したものです。ヒートマップには 3 つの異なるタイプがあります。

- {{< ui >}}Click maps{{< /ui >}}: ユーザーの操作 (クリック) を表示し、ユーザーがページをどのように操作しているかを把握します。
- {{< ui >}}Top Elements{{< /ui >}}: 特定のページで操作回数が最も多い要素を最大 10 個、ランキング形式で表示します。
- {{< ui >}}Scroll maps{{< /ui >}}: ユーザーがページをどこまでスクロールしたか、ページの平均的なフォールドがどこにあるかを表示します。平均的なフォールドとは、ユーザーがスクロールせずにデバイス上で見ることができるページ上の最も低いポイントのことです。

ヒートマップを使用して複雑なデータを一目で確認し、ユーザーエクスペリエンスの最適化に関する洞察を得ることができます。

<div class="alert alert-info">ヒートマップは Browser Session Replay でのみサポートされています。</div>

## 前提条件 {#prerequisites}

ヒートマップを使い始めるには: 

1. Browser SDK のバージョンを確認します: 
   - クリックマップを使用するには、SDK の最新バージョン (v4.40.0 以降) が必要です。
   - スクロールマップを使用するには、v4.50.0 以降が必要です。
2. [Session Replay][1] を有効にします。
3. アクションの追跡を有効にするには、SDK の初期化時に `trackUserInteractions: true` を設定します (クリックマップには必須です)。

## はじめに {#getting-started}

{{< tabs >}}
{{% tab "RUM" %}}

[{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}} > {{< ui >}}Session Replay{{< /ui >}} > {{< ui >}}Heatmaps{{< /ui >}}][1]に移動します。アプリケーションとビューを選択します。

[Real User Monitoringランディングページ][2]で、アプリケーションセレクターからアプリケーションを選択し、ビューを選択します。期間セレクターの左側で、表示するヒートマップの種類を [Top elements](トップ要素)、[Click map](クリックマップ)、[Scroll map](スクロールマップ) から選択できます。

{{< img src="real_user_monitoring/session_replay/heatmaps/heatmaps-different-views.png" alt="ヒートマップページでは、アプリケーション、マップタイプ、デバイスタイプ、アクション名、詳細フィルターなど、さまざまな方法で異なるビューを表示できます。" style="width:100%;">}}

[1]: https://app.datadoghq.com/rum/heatmap/
[2]: https://app.datadoghq.com/rum/performance-monitoring

{{% /tab %}}
{{% tab "Product Analytics" %}}

[{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Product Analytics{{< /ui >}} > {{< ui >}}Heatmaps{{< /ui >}}][1]に移動します。アプリケーションとビューを選択します。

このページでは、特定のビューに表示するヒートマップの種類 ([Top elements]、[Click map]、[Scroll map]) を選択できます。

{{< img src="product_analytics/heatmaps/pa-heatmaps-page.png" alt="各ビューで異なる種類のヒートマップ ([Top Elements]、[Click Map]、[Scroll Map]) を選択できます。" style="width:100%;">}}

ビュー名をクリックすると、関連するヒートマップの詳細が表示されます。

{{< img src="product_analytics/heatmaps/pa-heatmaps-annotated.png" alt="ヒートマップページでは、アプリケーション、マップタイプ、デバイスタイプ、アクション名、詳細フィルターなど、さまざまな方法で異なるビューを表示できます。" style="width:100%;">}}

[1]: https://app.datadoghq.com/product-analytics/heatmap

{{% /tab %}}
{{< /tabs >}}

以下の追加のビューオプションがあります。

- 表示するビューを切り替えるには、上部の {{< ui >}}View Name{{< /ui >}} と {{< ui >}}Application{{< /ui >}} のセレクターを使用します。
- デバイスビューを変更するには、{{< ui >}}Device type{{< /ui >}} のセレクターを使用します。
- アクション名でフィルタリングするには、{{< ui >}}Filter actions by{{< /ui >}}ドロップダウンを使用します。
- 特定の地域など、より詳細なフィルターを追加するには、{{< ui >}}Add Filter{{< /ui >}}ボタンをクリックします。

## Top Elements {#top-elements}

Top Elements ヒートマップは、特定のビューで操作回数の多い要素とその順位を表示して、クリックアクションを集計します。マップ上のランキングは、サイドにあるアクション名に対応しています。

{{< img src="real_user_monitoring/session_replay/heatmaps/heatmaps-top-elements.png" alt="ページ上でクリックされたトップ要素のランキング。" style="width:100%;">}}

パネル内のアクション名にカーソルを合わせると、マップ上の対応するアクションがハイライトされます。

## クリックマップ {#click-maps}

クリックマップは、セッションからのユーザーのクリックアクションを集計し、マップ上にブロブとして視覚化することで、特定のビューで最もインタラクションの多いアクションを表示します。

{{< img src="real_user_monitoring/session_replay/heatmaps/heatmaps-clickmaps.png" alt="ウェブサイトにオーバーレイ表示されたクリックマップデータ。" style="width:100%;">}}

左側には、ページ上で発生したすべてのアクションが頻度順にリスト表示されています。アクションをクリックすると、そのインタラクションについて、たとえば次のような詳細を確認できます。

- ユーザーがそのアクションを実行した回数と、特定のページにおけるトップアクションの全体的な分析の中で、そのアクションがどの位置にあるか。
- そのアクションでフラストレーションシグナルが発生した場合（例えば、ユーザーがそのボタンを苛立って何度もクリックした場合など）、関連するフラストレーションシグナルも確認できます。

このビューから、{{< ui >}}Start a Funnel{{< /ui >}}ボタンをクリックしてユーザーの離脱を特定することもできます。

{{< img src="real_user_monitoring/session_replay/heatmaps/heatmaps-clickmap-actions.png" alt="アクションの例と、そのアクションについて取得できる情報を示しています。" style="width:50%;">}}

## スクロールマップ{#scroll-maps}

スクロールマップは、特定のページにおける集計されたスクロールアクティビティを表示します。スクロールマップを使用して、ページの平均的なフォールド位置や、特定の深さまで何人のユーザーがスクロールしたかを確認できます。スクロールマップ上の青いフローティングバーをドラッグして、評価したい深さに合わせることができます。

{{< img src="real_user_monitoring/session_replay/heatmaps/heatmaps-scrollmap.png" alt="サンプルECアプリケーションの寝具ページのスクロールマップ" style="width:100%;">}}

スクロールマップの左側にあるパネルでは、ユーザーが特定のパーセンタイルを超えてスクロールしたビューのリストへのリンクなど、クエリ結果への直接リンクを含む高レベルのインサイトを提供します。インサイトパネルの下には、ページのミニマップと、スクロールを続けるユーザーが最も大きく減少する位置を特定するのに役立つ、詳細なスクロールデータを表示する分布グラフがあります。

{{< img src="real_user_monitoring/session_replay/heatmaps/heatmaps-minimap.png" alt="スクロールデータインサイトのクエリのスクリーンショット" style="width:50%;">}}

## スクリーンショット{#screenshots}

スクリーンショットとは、特定の時点におけるビューの状態です。スクリーンショットを変更すると、選択したスクリーンショットに応じて異なる結果が表示されます。スクリーンショットを保存して、組織内の全員が同じビュー状態を分析できるようにすることもできます。

### スクリーンショットの変更{#changing-screenshots}

ヒートマップビューから、{{< ui >}}Change Screenshot{{< /ui >}}ボタンをクリックします。3 つのオプションを含むドロップダウンが表示されます。

{{< img src="real_user_monitoring/session_replay/heatmaps/heatmaps-change-screenshot-button.png" alt="[Existing screenshots](既存のスクリーンショット)、[Take new screenshot](新しいスクリーンショットを撮影)、[Grab from replay](リプレイから取得) の 3 つのオプションが表示された [Change Screenshot](スクリーンショットの変更) ドロップダウン。" style="width:100%;">}}

{{< ui >}}Existing screenshots{{< /ui >}}

あなたやチームメイトが以前に保存したスクリーンショットから選択します。これにより、組織内の全員が同じビュー状態を分析できるようになります。

{{< ui >}}Take new screenshot{{< /ui >}}

ライブアプリケーションから直接スクリーンショットをキャプチャします。開いているモーダル、ホバーメニュー、特定のスクロール位置など、必要な状態が記録されたリプレイに存在しない場合にこのオプションを使用します。

**前提条件**: このオプションを使用する前に、[Datadog Test Recorder][6] Chrome 拡張機能をインストールします。この拡張機能は、Datadog 内の埋め込みブラウザでライブアプリケーションを読み込むため、キャプチャしたいページや UI の状態に移動できます。

1. [{{< ui >}}Take new screenshot{{< /ui >}}] をクリックします。


1. 埋め込みブラウザでキャプチャしたいページに移動します。
1. ページをスクロールして操作し、表示したいコンテンツを表示します。
1. マスキングレベルを選択して、ヒートマップのスクリーンショットに機密データが表示されないようにします。コードで設定された個別の要素レベルのプライバシー設定が引き続き優先されます。詳細については、[Privacy options][5] を参照してください。

   {{< img src="real_user_monitoring/session_replay/heatmaps/heatmaps-take-new-screenshot.png" alt="ナビゲーション手順とマスキングレベルセレクターが表示されている [Take new screenshot](新しいスクリーンショットを撮影) パネル。" style="width:100%;">}}

1. [{{< ui >}}Take Screenshot{{< /ui >}}] をクリックします。スクリーンショットのプレビューが開きます。
1. プレビューを確認し、[{{< ui >}}Confirm{{< /ui >}}] をクリックしてスクリーンショットをヒートマップに適用します。

{{< ui >}}Grab from replay{{< /ui >}}

記録された Session Replay からスクリーンショットを選択します。

1. [{{< ui >}}Grab from replay{{< /ui >}}] をクリックします。

   {{< img src="real_user_monitoring/session_replay/heatmaps/heatmaps-grab-from-replay-selected.png" alt="[Grab from replay](リプレイから取得) が選択された [Change Screenshot](スクリーンショットを変更) ドロップダウン。" style="width:100%;">}}

1. 右側のアクションイベントをクリックして、ヒートマップに使用する別のスナップショットを選択します。

   {{< img src="real_user_monitoring/session_replay/heatmaps/heatmaps-list-all-events-1.png" alt="Session Replay のアクションイベントリスト。" style="width:100%;">}}

1. セッションに [目的のスクリーンショットにつながるアクションが含まれていない](#the-view-that-i-selected-is-not-showing-the-initial-content)場合は、[{{< ui >}}Choose Another Replay{{< /ui >}}] をクリックしてリプレイリストに戻ります。
1. [{{< ui >}}Take Screenshot{{< /ui >}}] をクリックして、一時停止した時点のスクリーンショットをヒートマップに適用します。

### スクリーンショットの保存{#saving-screenshots}

{{< ui >}}Grab from replay{{< /ui >}}または{{< ui >}}Take new screenshot{{< /ui >}}を使用して撮影されたスクリーンショットは自動的に保存され、組織内でヒートマップを開くすべてのユーザーのデフォルトビューになります。最近のリプレイから自動選択されたスクリーンショットも保存するには、現在のスクリーンショットで [{{< ui >}}Save{{< /ui >}}] をクリックします。

{{< img src="real_user_monitoring/session_replay/heatmaps/heatmaps-save-screenshot-1.png" alt="[Save](保存) をクリックして、自動選択されたスクリーンショットを適用します。" style="width:100%;">}}

同じビューに対して複数のスクリーンショットを保存し(例: デフォルトビュー、ナビゲーションメニューを開いた状態、モーダルを開いた状態)、チームメイトが保存したスクリーンショットを切り替えることができます。

現在保存されているスクリーンショットを削除し、最近のリプレイから自動選択されたものに戻すには、現在のスクリーンショットの [{{< ui >}}Unpin{{< /ui >}}] をクリックします。

{{< img src="real_user_monitoring/session_replay/heatmaps/heatmaps-unpin-screenshot-1.png" alt="[unpin](ピン留めを解除) をクリックして、現在ピン留めされているスクリーンショットのピン留めを解除します。" style="width:100%;">}}

### リプレイ保持期間を超えたヒートマップの分析 {#analyzing-heatmaps-beyond-replay-retention}

Product Analytics では、クリックデータは、背景として使用される Session Replay よりも長く保持されます。[データ保持](#data-retention)を参照してください。リプレイ保持期間より前の期間のヒートマップを表示するには、次の操作を行います。

1. 最近のリプレイの背景でヒートマップがレンダリングされるように、日付範囲を過去 30 日以内の期間に設定します。
1. 現在のスクリーンショットの [{{< ui >}}Save{{< /ui >}}] をクリックしてピン留めします。
1. 日付範囲を分析したい期間に戻します。

古いクリックデータがピン留めされたスクリーンショット上に表示されます。{{< ui >}}Take new screenshot{{< /ui >}}を使用して、ライブアプリケーションから特定の状態をキャプチャすることもできます。

**注記**: 背景は、分析対象の期間の様子ではなく、最近のアプリケーションの様子を反映しています。その間にページレイアウトが変更された場合、クリックが誤った要素の上に表示されることがあります。

## データ保持 {#data-retention}

ヒートマップは 2 つのデータ(**オーバーレイ** - クリックとスクロール、および **背景スクリーンショット**)を組み合わせたもので、Datadog はそれぞれを異なる期間保持します。

| データ | ソース | 保持期間 |
| ---- | ------ | --------- |
| **RUM のオーバーレイ(クリックとスクロール)**| RUM アクションイベント | 30 日間 |
| **Product Analytics のオーバーレイ(クリックとスクロール)**| Product Analytics のクリックデータ | 15 か月間 |
| **両方の背景スクリーンショット**| Session Replay | デフォルトで 30 日間 |

ヒートマップを表示するには、両方のデータが必要です。クリックデータは存在するものの、背景として使用できるリプレイが残っていない期間を選択した場合、Analytics Explorer でそれらのアクションをクエリできるにもかかわらず、ヒートマップには [No Replay Data](リプレイデータがありません) と表示されます。

Product Analytics で 30 日を超える期間にわたってビューを分析する予定がある場合は、リプレイが利用可能なうちにそのビューのスクリーンショットを保存します。スクリーンショットを保存すると、対応するリプレイの保持期間が 15 か月に延長されるため、Datadog が Product Analytics のクリックデータを保持している限り、ヒートマップはレンダリングされ続けます。[リプレイ保持期間を超えたヒートマップの分析](#analyzing-heatmaps-beyond-replay-retention)を参照してください。

RUM では、アクションイベントは 30 日後に期限切れとなるため、その期間を過ぎるとヒートマップは利用できません。

他のデータタイプに適用される保持期間については、[データ保持期間][7]を参照してください。個々のリプレイの保持期間を延長する方法については、[データ保持期間の延長][8]を参照してください。

## 次のステップ{#next-steps}

ヒートマップを分析した後の次のステップは、関連データを調査してユーザーのアクションを理解することです。関連する [Session Replay][1] を視聴してユーザーのアクションをセッション全体の中で確認するか、[RUM][3] または [Product Analytics][4] の Analytics Explorer に移動してユーザーデータを分析します。

## トラブルシューティング{#troubleshooting}

### 特定のビューのヒートマップを表示していますが、予期しないページが表示されます。{#i-am-looking-at-a-heatmap-for-a-given-view-but-its-showing-me-an-unexpected-page}

ヒートマップはビュー名に基づいています。アプリケーションの設定によっては、複数のページが同じビュー名にまとめられたり、ページごとに固有のビュー名が付けられたりすることがあります。

### 選択したビューに初期コンテンツが表示されません。{#the-view-that-i-selected-is-not-showing-the-initial-content}

ヒートマップはセッションリプレイデータを使用して生成されます。Datadog のインテリジェントなアルゴリズムが、最近のリプレイの中から、ページの初期状態に最も一致するものを選択します。場合によっては、このリプレイが使用したいものとは異なる可能性があります。ヒートマップのスナップショットを切り替えるには、[{{< ui >}}Change Snapshot{{< /ui >}}] ボタンを使用してリプレイ内のさまざまな状態を順に確認し、目的のものを見つけます。表示しているリプレイに目的のスナップショットがない場合は、[{{< ui >}}Choose Another Replay{{< /ui >}}] ボタンを使用して同じビューの別のリプレイを選択できます。

{{< img src="real_user_monitoring/session_replay/heatmaps/heatmaps-change-the-snapshot.mp4" alt="[Change Snapshot](スナップショットを変更) ボタンをクリックして別の背景を選択" video=true >}}

### ヒートマップの横にあるアクションリストに、ヒートマップに表示されていない要素を示すアイコンが表示されています。{#on-the-action-list-on-the-side-of-my-heatmap-i-see-an-icon-showing-an-element-that-is-not-visible-in-the-heatmap}

アイコンのツールチップには、要素が表示されていないと記載されています。これは、その要素がページ上の一般的なアクションであるものの、ヒートマップのスナップショットには表示されていないことを意味します。その要素を確認するには、右上隅にある [{{< ui >}}Change Snapshot{{< /ui >}}] をクリックして、その要素が存在するヒートマップのスナップショットに切り替えることができます。

{{< img src="real_user_monitoring/session_replay/heatmaps/heatmaps-hidden-elements.png" alt="ヒートマップのアクションリスト内の非表示要素。" style="width:100%;">}}

### ヒートマップの作成を試みた後、[No Replay Data] という状態が表示されます。{#after-attempting-to-create-a-heatmap-i-see-a-no-replay-data-state-appear}

[No Replay Data] という状態は、Datadog がヒートマップの背景として使用できる Session Replay を見つけられなかったことを意味します。一般的な原因:

- 選択した期間が、Session Replay の保持期間(デフォルトでは 30 日間)よりも前になっています。クリックデータは存在する可能性がありますが、背景として使用できるリプレイが残っていません。[リプレイ保持期間を超えたヒートマップの分析](#analyzing-heatmaps-beyond-replay-retention)を参照してください。
- 現在の検索フィルターに一致するリプレイがありません。
- 最近 [Browser SDK][2] での記録を開始したため、リプレイがまだ利用できません。これには数分かかる場合があります。

### ヒートマップの作成を試みた後、[Not enough data to generate a heatmap](ヒートマップを生成するのに十分なデータがありません) という状態が表示されます。{#after-attempting-to-create-a-heatmap-i-see-a-not-enough-data-to-generate-a-heatmap-state-appear}

これは、Datadog が現在選択されているリプレイとユーザーアクションを一致させることができなかったことを意味します。これには、以下のようなさまざまな理由が考えられます。

- アプリケーションが最新の SDK バージョン (>= 4.20.0) を使用していません。
- ページが最近大幅に変更されました。

### ページ上のすべてのユーザー情報は空です。{#all-of-the-user-information-on-the-page-is-empty}

ユーザー情報はデフォルトでは収集されません。ヒートマップは、セッションデータ内で利用可能なユーザー情報を使用して、行動に関する関連性の高いインサイトを表示します。

## 関連資料 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/session_replay/
[2]: https://github.com/DataDog/browser-sdk/blob/main/packages/rum/package.json
[3]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[4]: /ja/product_analytics/charts/analytics_explorer/
[5]: /ja/session_replay/privacy_options?platform=browser#privacy-options
[6]: https://chromewebstore.google.com/detail/datadog-test-recorder/kkbncfpddhdmkfmalecgnphegacgejoa
[7]: /ja/data_security/data_retention_periods/
[8]: /ja/session_replay/#extend-data-retention
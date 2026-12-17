
## Core Web Vitals {% #event-timings-and-core-web-vitals %}

{% alert level="danger" %}
Datadog の Core Web Vitals テレメトリは、[@datadog/browser-rum](https://github.com/DataDog/browser-sdk) パッケージの v2.2.0 以降で利用できます。
{% /alert %}

Browser SDK は、すべてのビューについて [Core Web Vitals](https://web.dev/vitals/) (Largest Contentful Paint、Interaction to Next Paint、Cumulative Layout Shift) を自動的に収集します。セットアップは不要です。これらは、読み込みパフォーマンス、操作への応答性、視覚的な安定性に着目してサイトのユーザーエクスペリエンスを監視するための 3 つの KPI (重要業績評価指標) です。各 KPI には、良好なユーザーエクスペリエンスに相当する値の範囲についての指針があります。Datadog は、これらの KPI の 75 パーセンタイルを監視することを推奨しています。

- LCP (Largest Contentful Paint) と FCP (First Contentful Paint) は、開始時に非表示のページ (バックグラウンドタブで開かれたページなど) では収集されません。各指標が報告されるタイミングと値が欠落している場合のトラブルシューティング方法については、[各 Core Web Vital が収集されるタイミング](#when-each-core-web-vital-is-collected)を参照します。
- 実際のユーザーのページビューから収集したテレメトリは、[Synthetic browser test](/synthetics/browser_tests/) のような固定された管理環境で読み込まれたページについて算出したテレメトリとは異なる場合があります。Synthetic Monitoring では、Largest Contentful Paint と Cumulative Layout Shift を、実際のテレメトリではなくラボ環境のテレメトリとして表示します。

| データポイント | フォーカス | 説明 | 目標値 |
|---|---|---|---|
| [Largest Contentful Paint](https://web.dev/lcp/) | 読み込みパフォーマンス | ビューポート内 (画面に見える範囲) で最大の DOM オブジェクトが描画される、ページ読み込み中の時点。| <2.5s |
| [Interaction To Next Paint](https://web.dev/inp/) | 操作への応答性 | ユーザーがページを操作してから次の描画までの最長時間。RUM SDK v5.1.0 が必要です。 | <200ms |
| [Cumulative Layout Shift](https://web.dev/cls/) | 視覚的な安定性 | 動的に読み込まれるコンテンツ (サードパーティの広告など) による予期しないページの移動を定量化し、0 は移動が発生していないことを示します。| <0.1 |

### Core Web Vitals の対象要素 {% #core-web-vitals-target-elements %}

Core Web Vitals の KPI が高くなる原因となった要素を特定することは、根本原因を理解してパフォーマンスを改善するための第一歩です。RUM は、各 Core Web Vital インスタンスに関連付けられた要素を報告します: 

- Largest Contentful Paint については、RUM は最大コンテンツの描画に対応する要素の CSS Selector を報告します。
- Interaction to Next Paint については、RUM は次の描画までの時間が最も長い操作に関連付けられた要素の CSS セレクターを報告します。
- First Input Delay については、RUM はユーザーが最初に操作した要素の CSS セレクターを報告します。
- Cumulative Layout Shift については、RUM は CLS (Cumulative Layout Shift) に寄与した要素のうち、最も大きく移動した要素の CSS セレクターを報告します。

### 各 Core Web Vital が収集されるタイミング {% #when-each-core-web-vital-is-collected %}

RUM Browser SDK は、指標ごとに異なる条件で各 Core Web Vital を報告します。ビューイベントに指標の値が含まれていない場合、SDK がその値を取得しなかった可能性が高いです。

- **Largest Contentful Paint**: 初回ビューでのみ報告されます。`largest-contentful-paint` PerformanceObserver エントリーが、ページが非表示になる前、かつユーザーが最初に操作する前に発生した場合に取得されます。ページが開始時に非表示の場合、LCP エントリーが届く前にユーザーが操作した場合、または 10 分の上限を過ぎた場合は報告されません。元の定義については、[LCP: メトリクスと API の違い](https://web.dev/articles/lcp#differences-metric-api)を参照します。
- **Interaction to Next Paint**: SPA (シングルページアプリケーション) のルート変更を含む、すべてのビューで報告されます。ビューの継続中に少なくとも 1 回のユーザー操作が必要です ([web.dev の INP (Interaction to Next Paint)](https://web.dev/articles/inp)を参照)。ユーザーが一度も操作しなかった場合、INP の値は出力されません。`event` PerformanceObserver エントリータイプと `PerformanceEventTiming.interactionId`をブラウザがサポートしている必要があります。サポートされていない場合、INP の値は出力されません。
- **Cumulative Layout Shift**: SPA のルート変更を含む、すべてのビューで報告されます。[`layout-shift` PerformanceObserver エントリータイプ](https://web.dev/articles/cls)をブラウザがサポートしている必要があります。SDK は内部で `WeakRef` にも依存しており、どちらかが欠けている場合、CLS の値は出力されません。
- **First Contentful Paint**: 初回ビューでのみ報告されます ([web.dev の FCP](https://web.dev/articles/fcp)を参照)。ページが非表示になる前にエントリが発火したときにキャプチャされます。SDK はビューごとに 10 分の上限を適用します。

**注**: SPA のルート変更を含むすべてのビューで CLS と INP を報告するのは意図的な仕様です。これは、これらの指標を初回のページ読み込み以降にも拡張する Chrome の [Soft Navigations API experiment](https://developer.chrome.com/docs/web-platform/soft-navigations) に沿ったものです。LCP と FCP は標準のページ読み込みの定義を使用し、初回ビューでのみ報告されます。

値はページがバックグラウンドに移る時点まで取得され、後でページが非表示になっても破棄されません。ビュー開始時に非表示のページ (バックグラウンドタブで開かれたページなど) からは、LCP も FCP も出力されません。

### 欠落した Core Web Vitals のトラブルシューティング {% #troubleshooting-missing-core-web-vitals %}

[[RUM Explorer]](/real_user_monitoring/investigate_problems/explore_retained_data/) でビューに Core Web Vital がない場合は、以下を確認します: 

| 症状 | 考えられる原因 |
|---|---|
| ビューに INP がない | このビュー中にユーザーがページを操作していない、ブラウザが INP をサポートしていない、または操作が行われる前にビューが終了した。|
| ビューに LCP または FCP がない | ページがバックグラウンドタブまたは非表示のウィンドウで開かれた、エントリーが発生するまでに 10 分を超えた、または SPA のルート変更によるビューである (LCP と FCP は初回ビューでのみ報告されます)。|
| ビューに CLS がない | ブラウザが `layout-shift` PerformanceObserver エントリータイプをサポートしていないか、`WeakRef` がありません。|
| 期待されるしきい値を下回る指標 | 読み込まれた `@datadog/browser-rum` のバージョンが [Core Web Vitals](#event-timings-and-core-web-vitals) の要件を満たしているか確認します。|

SDK が指標を収集していることを確認するには、以下を行います: 

1. ブラウザの開発者ツールを開いて `window.DD_RUM.getInternalContext()` を実行し、SDK が読み込まれていることを確認します。
2. [{% ui %}Network{% /ui %}](ネットワーク) タブで、Datadog のインテークに送信されるビューイベントを探します。
3. [[RUM Explorer](/real_user_monitoring/investigate_problems/explore_retained_data/)] で該当するビューイベントを開き、想定する `@view.*` 属性が含まれていることを確認します。

### サブパートによる Core Web Vitals の診断 {% #diagnose-core-web-vitals-with-subparts %}

Largest Contentful Paint と Interaction to Next Paint はサブパートに分かれ、それぞれが指標の特定の段階を切り分けます。サブパートのデータを使い、LCP または INP の遅延に最も大きく影響する段階を特定します。

#### Largest Contentful Paint のサブパート {% #largest-contentful-paint-subparts %}

{% alert level="info" %}
これらの属性には、Browser SDK v6.32.0 以降が必要です。
{% /alert %}

LCP は 4 つのフェーズに分けられます。Time to First Byte は、`view.first_byte` として個別に収集されます。残りの 3 つのサブパートは、`view.performance.lcp.sub_parts` にまとめて収集されます: 

| フェーズ | 属性 | 説明 |
|---|---|---|
| Time to First Byte | `view.first_byte` | サーバー応答時間、CDN のレイテンシ、リダイレクト時間を含む、ブラウザーが HTML レスポンスの最初のバイトを受信するまでの時間。|
| リソース読み込み遅延 | `view.performance.lcp.sub_parts.load_delay` | TTFB から LCP リソースの読み込み開始までの時間。優先度ヒント、プリロード、レンダリングブロックリソースを反映します。`0` LCP要素がリソースを必要としない場合。|
| リソース読み込み時間 | `view.performance.lcp.sub_parts.load_time` | 画像形式、圧縮、ネットワーク状態の影響を受ける、LCP リソースの読み込みにかかる時間。`0` LCP要素がリソースを必要としない場合。|
| レンダリング遅延 | `view.performance.lcp.sub_parts.render_delay` | LCP リソースの読み込み完了から LCP 要素が描画されるまでの時間。値が高い場合は、長時間実行されるタスクや、レンダリングをブロックする JavaScript または CSS が原因であることを示します。|

#### Interaction to Next Paint のサブパート {% #interaction-to-next-paint-subparts %}

{% alert level="info" %}
これらの属性には、Browser SDK v6.33.0 以降が必要です。
{% /alert %}

INP は 3 つのフェーズに分けられ、`view.performance.inp.sub_parts` にまとめて収集されます: 

| フェーズ | 属性 | 説明 |
|---|---|---|
| 入力遅延 | `view.performance.inp.sub_parts.input_delay` | ユーザー入力からイベントハンドラーの実行が開始されるまでの時間です。値が高い場合は、メインスレッドの競合や長いタスクが発生していることを示します。|
| 処理時間 | `view.performance.inp.sub_parts.processing_duration` | イベントハンドラーの実行にかかる時間。値が高い場合は、ハンドラーが複雑な処理や同期処理を行っていることを示します。|
| 表示遅延 | `view.performance.inp.sub_parts.presentation_delay` | ブラウザーが次のフレームをレンダリングするまでにかかった時間。値が高い場合は、負荷の高いスタイル、レイアウト、ペイント、または合成操作が行われていることを示します。|

## ビューの読み込み時間 {% #view-loading-time %}

SDK は、ネットワークリクエストと DOM の変更を監視することで、`view.loading_time` を自動的に計算します。

### 読み込み時間の計算方法 {% #how-loading-time-is-calculated %}

シングルページアプリケーション (SPA) の場合、RUM Browser SDK は `loading_type` 属性を使用して `initial_load` ナビゲーションと `route_change` ナビゲーションを区別します。Web ページ上のインタラクションによってページ全体が更新されることなく別の URL に遷移した場合、RUM SDK は `loading_type:route_change` を使用して新しいビューイベントを開始します。RUM は [History API](https://developer.mozilla.org/en-US/docs/Web/API/History) を使用して URL の変更を追跡します。`loading_time` KPI は、`initial_load` ナビゲーションと `route_change` ナビゲーションの両方で機能します: 

- **初期読み込み**: 読み込み時間は、_次のいずれか長い方_と等しくなります: 
  - `navigationStart`と`loadEventEnd`の差、または
  - `navigationStart`とページのアクティビティがなくなった最初の時点との差。詳細は [ページアクティビティの計算方法](#how-page-activity-is-calculated) を参照します。
- **SPA ルート変更**: 読み込み時間は、URL の変更とページのアクティビティがなくなった最初の時点との差と等しくなります。詳細は [ページアクティビティの計算方法](#how-page-activity-is-calculated) を参照します。

### 読み込み時間を手動で設定する {% #manually-set-the-loading-time %}

自動計算がビューの読み込み完了時間を正確に反映しない場合は、`setViewLoadingTime` を使用して手動で設定します。ビューが完全に読み込まれ、ユーザーに表示されたら、これを呼び出します。読み込み時間は、現在のビューが開始されてからの経過時間として計算されます: 

```javascript
window.DD_RUM.setViewLoadingTime()
```

各呼び出しは以前に設定された値を置き換え (最後の呼び出しが優先されます)、そのビューの自動検出を停止します。読み込み時間が送信されると、`@view.loading_time` としてアクセス可能になり、RUM UI に表示されます。

### ページアクティビティの計算方法{% #how-page-activity-is-calculated %}

RUM Browser SDK はページアクティビティを追跡し、インターフェースが再び安定するまでの時間を推定します。ページにアクティビティがあるとみなされるのは、次の場合です: 

- `xhr` または `fetch` のリクエストが処理中の場合。
- ブラウザーがパフォーマンスリソースタイミングエントリ (JS、CSS などの読み込み終了) を発行する場合。
- ブラウザーが DOM の変更を発行する場合。

ページアクティビティは、100 ms の間アクティビティがない場合に終了したとみなされます。**注**: SDK の初期化後に発生したアクティビティのみが考慮されます。

**注意点**: 最後のリクエストまたは DOM の変更から 100 ms という基準では、以下のシナリオでアクティビティを正確に判断できない場合があります: 

- アプリケーションが、定期的に、またはクリックのたびに API へリクエストを送信して分析データを収集している場合。
- アプリケーションが "[comet](https://en.wikipedia.org/wiki/Comet_(programming))" 技術 (ストリーミングやロングポーリングなど) を使用しており、リクエストが無期限に保留される場合。

これらのケースでアクティビティ判断の精度を向上させるには、ページアクティビティの計算時に RUM Browser SDK が除外するリソースのリストである `excludedActivityUrls` を SDK の初期化時に設定します: 

```javascript
window.DD_RUM.init({
    ...
    excludedActivityUrls: [
        // Exclude exact URLs
        'https://third-party-analytics-provider.com/endpoint',

        // Exclude any URL ending with /comet
        /\/comet$/,

        // Exclude any URLs for which the function return true
        (url) => url === 'https://third-party-analytics-provider.com/endpoint',
    ]
})
```

また、要素 (またはその祖先要素) に属性 `data-dd-excluded-activity-mutations` を付加することで、特定の DOM の変更を無視することもできます。これは、読み込みスピナー、プログレスバー、ライブクロックなど、絶えず更新されるものの、実際の UI の不安定さを示さない要素に役立ちます。

```html
<div id="loading-spinner" data-dd-excluded-activity-mutations>
  <svg> ... </svg>
</div>
```

### ハッシュ SPA ナビゲーション{% #hash-spa-navigation %}

RUM SDK は、ハッシュ (`#`) ナビゲーションに依存するフレームワークを自動的に監視します。SDK は `HashChangeEvent` を監視し、新しいビューを作成します。現在のビューコンテキストに影響を与えない HTML アンカータグからのイベントは無視されます。

## カスタムバイタルとタイミング{% #custom-vitals-and-timings %}

### カスタムバイタルでコンポーネントレベルのパフォーマンスを測定する{% #measure-component-level-performance-with-custom-vitals %}

`customVital` API を使用して、コンポーネントレベルでアプリケーションのパフォーマンスを測定します。例えば、ページの一部がレンダリングされるまでにかかる時間や、コンポーネントがユーザーの操作に応答するまでにかかる時間を測定できます。**注**: カスタムバイタル名に使用できるのは、英字、数字、または `- _ . @ $` の文字のみです。

`startDurationVital` を呼び出して所要時間の測定を開始し、`stopDurationVital` で測定を停止します: 

```javascript
window.DD_RUM.startDurationVital("dropdownRendering")
window.DD_RUM.stopDurationVital("dropdownRendering")
```

`stopDurationVital` メソッドを呼び出すと、カスタムバイタルの所要時間が Datadog に送信され、`@vital.name:dropdownRendering` を使用してクエリできるようになります。例えば `@vital.duration:>10` を使用して、所要時間でフィルタリングすることもできます。

`startDurationVital` によって返される参照を使用し、`description` 文字列を指定することで、複数のページにわたる同じカスタムバイタルのインスタンスを区別できます。例えば、`login` ページで `dropdownRendering` の所要時間を追跡するには: 

```javascript
const reference = window.DD_RUM.startDurationVital("dropdownRendering", { description: "login" })
window.DD_RUM.stopDurationVital(reference)
```

このコードは `@vital.description` でグループ化されるため、異なるページ間で同じコンポーネントのレンダリング動作を追跡できます。`context` プロパティを使用して、カスタムバイタルにコンテキストを追加することもできます: 

```javascript
window.DD_RUM.startDurationVital("dropdownRendering", {context: { clientId: "xxx" }})
window.DD_RUM.stopDurationVital("dropdownRendering")
```

1 回の呼び出しで所要時間を報告するには、`addDurationVital` を使用します: 

```javascript
window.DD_RUM.addDurationVital("dropdownRendering", {startTime: 1707755888000, duration: 10000})
```

**注**: `startTime` パラメーターには、1970-01-01 からの経過時間をミリ秒で表した UNIX タイムスタンプを指定します。

### 追加のパフォーマンスタイミングを追跡する{% #track-additional-performance-timings %}

RUM のデフォルトのパフォーマンスタイミングに加え、アプリケーションがどこで時間を費やしているかをより柔軟に測定できます。`addTiming` API を使用すると、追加のパフォーマンスタイミングを記録できます。現在のビューの開始時点からの相対的なタイムスタンプ(ヒーロー画像が表示されるタイミングなど)を追加するには、`addTiming` を使用します: 

```javascript
window.DD_RUM.addTiming('hero_image')
```

例として、HTML `onload` ハンドラーを使用する場合: 

```html
<html>
  <body>
    <img onload="window.DD_RUM.addTiming('hero_image')" src="/path/to/img.png" />
  </body>
</html>
```

または、ユーザーが最初にスクロールしたとき: 

```javascript
document.addEventListener("scroll", function handler() {
    // Remove the event listener so that it only triggers once
    document.removeEventListener("scroll", handler);
    window.DD_RUM.addTiming('first_scroll');
});
```

タイミングが送信されると、`@view.custom_timings.<timing_name>` として ns 単位で参照できます。例えば、`@view.custom_timings.first_scroll` です。RUM Explorer またはダッシュボードで可視化を作成する前に、[メジャーを作成](/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures)する必要があります。

シングルページアプリケーションの場合、`addTiming` API は現在の RUM ビューの開始時点を基準とするタイミングを記録します。例えば、ユーザーがアプリケーションにアクセスし(初期読み込み)、5 秒後に別のページに移動し(ルート変更)、最初のアクセスから 8 秒後に `addTiming` を実行した場合、タイミングは `8-5 = 3` 秒になります。

非同期セットアップを使用している場合は、2 番目のパラメーターとして独自のタイミング(UNIX エポックタイムスタンプ)を指定できます: 

```javascript
document.addEventListener("scroll", function handler() {
    // Remove the event listener so that it only triggers once
    document.removeEventListener("scroll", handler);

    const timing = Date.now()
    window.DD_RUM.onReady(function() {
      window.DD_RUM.addTiming('first_scroll', timing);
    });
});
```

## すべてのパフォーマンステレメトリ {% #all-performance-telemetry %}

| 属性 | 型 | 説明 |
|---|---|---|
| `view.time_spent` | 数値 (ns) | 現在のビューで費やされた時間。|
| `view.first_byte` | 数値 (ns) | ビューの最初のバイトが受信されるまでの経過時間。|
| `view.largest_contentful_paint` | 数値 (ns) | ビューポート内の最大の DOM オブジェクトがレンダリングされ、画面に表示されるページ読み込みタイムライン上の時点。|
| `view.largest_contentful_paint_target_selector` | 文字列 (CSS セレクター) | 最大コンテンツフルペイントに対応する要素の CSS セレクター。|
| `view.first_input_delay` | 数値 (ns) | ユーザーがページを最初に操作してからブラウザーが応答するまでの経過時間。|
| `view.first_input_delay_target_selector` | 文字列 (CSS セレクター) | ユーザーが最初に操作した要素の CSS セレクター。|
| `view.interaction_to_next_paint` | 数値 (ns) | ユーザーがページを操作してから次の描画までの最長時間。|
| `view.interaction_to_next_paint_target_selector` | 文字列 (CSS セレクター) | 操作から次の描画までの時間が最も長かった要素の CSS セレクター。|
| `view.cumulative_layout_shift` | 数値 | 動的に読み込まれたコンテンツ(サードパーティの広告など)による予期しないページのレイアウトのずれを数値化し、0 はずれが発生していないことを示します。|
| `view.cumulative_layout_shift_target_selector` | 文字列 (CSS セレクター) | ページの CLS(累積レイアウトシフト)に寄与した、最も大きく位置がずれた要素の CSS セレクター。|
| `view.loading_time` | 数値 (ns) | ページの準備が整い、ネットワークリクエストや DOM の変更が発生しなくなるまでの時間。詳細については、[ビューの読み込み時間](#view-loading-time)を参照してください。|
| `view.first_contentful_paint` | 数値 (ns) | ブラウザーがテキスト、画像(背景画像を含む)、白以外のキャンバス、または SVG を最初にレンダリングした時点。ブラウザーのレンダリングに関する詳細については、[w3c の定義](https://www.w3.org/TR/paint-timing/#sec-terminology)を参照してください。|
| `view.dom_interactive` | 数値 (ns) | パーサーがメインドキュメントの処理を完了した時点。詳細については、[MDNドキュメント](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceTiming/domInteractive)を参照してください。|
| `view.dom_content_loaded` | 数値 (ns) | レンダリングをブロックしないスタイルシート、画像、サブフレームの読み込み完了を待たずに、初期 HTML ドキュメントが完全に読み込まれ、解析されたときに発生するイベント。詳細については、[MDNドキュメント](https://developer.mozilla.org/en-US/docs/Web/API/Document/DOMContentLoaded_event)を参照してください。|
| `view.dom_complete` | 数値 (ns) | ページおよびすべてのサブリソースの準備が整った状態。ユーザーには、読み込みスピナーが停止した状態に見えます。詳細については、[MDNドキュメント](https://developer.mozilla.org/en-US/docs/Web/API/Window/DOMContentLoaded_event)を参照してください。|
| `view.load_event` | 数値 (ns) | ページが完全に読み込まれたときに発生するイベント。通常、追加のアプリケーションロジックのトリガーとなります。詳細については、[MDNドキュメント](https://developer.mozilla.org/en-US/docs/Web/API/Window/load_event)を参照してください。|
| `view.error.count` | 数値 | このビューで収集されたすべてのエラーの数。|
| `view.long_task.count` | 数値 | このビューで収集されたすべての長時間タスクの数。|
| `view.resource.count` | 数値 | このビューで収集されたすべてのリソースの数。|
| `view.action.count` | 数値 | このビューで収集されたすべてのアクションの数。 |

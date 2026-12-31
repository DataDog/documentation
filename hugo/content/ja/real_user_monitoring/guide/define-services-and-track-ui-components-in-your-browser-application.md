---
description: サービスを定義し、UIコンポーネントを追跡することで、大規模なブラウザアプリケーションを整理し、チームの担当範囲の明確化とトラブルシューティングの効率化を図ります。
disable_toc: false
further_reading:
- link: /real_user_monitoring/application_monitoring/browser/
  tag: ドキュメント
  text: RUM Browser Monitoring
title: ブラウザアプリケーションでサービスを定義し、UIコンポーネントを追跡する
---
## 概要 {#overview}

RUM はブラウザアプリケーションからイベントをキャプチャし、それらを調査することで、ページの低速化やコードエラーのトラブルシューティング、またはアプリケーションの使用状況の分析を可能にします。キャプチャされたすべてのイベントは、クエリ、ダッシュボード作成、アラート設定のために [RUM Explorer][1] で利用できます。

ブラウザアプリケーションが大規模な場合、複数の Web 開発チームによって構築されている可能性が高いでしょう。各チームには、エラーや低速化のトラブルシューティング、または使用状況の分析を行う際に注力する担当領域があります。

このガイドでは、RUM でアプリケーションを定義する方法を説明します。さらに、Web 開発チームが担当領域の健全性と利用状況を把握する必要がある、大規模アプリケーションにおける一般的なユースケースも説明します。

## RUM アプリケーションの作成 {#create-a-rum-application}

ブラウザアプリケーションの追跡と分析の最初のステップは、[RUM アプリケーションを作成する][2]ことです。RUM アプリケーションは、特定のドメインで利用でき、顧客が Web サイトとして認識する画面を表示するブラウザアプリケーションに対応します。

## ブラウザアプリケーション内のページの追跡 {#track-pages-in-your-browser-application}

ブラウザアプリケーションがシングルページアプリケーションであれ、サーバーサイドレンダリングを使用するものであれ、Browser RUM SDK はルート変更を自動的に追跡し、ルート変更ごとにビューイベントを作成します。

- ビューには、`@view.url` で利用できる **URL** があり、例として `https://www.yourwebsite.com/about` があります。
- ビューには、`@view.url_path` で利用できる **パス** があり、例として `/about` があります。

例えば、ルート変更によるページビューの自動キャプチャだけでは十分な可視性が得られない場合は、ページに別の名前を指定することができます。これを行うには、[ビューを手動で追跡][3]し、それぞれに `@view.name` で利用できる名前(「About Us」など)を割り当てます。

## ページのレンダリングライフサイクル中のタイミングの追跡 {#track-timings-during-the-rendering-lifecycle-of-your-pages}

Browser SDK は、業界標準の各種タイミング、Core Web Vitals、ページの読み込み時間[など][4]を自動的に追跡します。

さらに、画像やコンポーネントなど、ページ上の特定のアイテムがレンダリングされるまでにかかる時間を追跡することも可能です。コード内でタイミングをキャプチャし、その値をビューイベントに貼り付けることで、より多くのタイミングを追跡できます。その方法の詳細については、[独自のパフォーマンスタイミングの追加][5]に関するドキュメントを参照します。

タイミングがキャプチャされると、自動収集された他のタイミングと同様に利用可能になります。タイミングを使用して、以下の操作を実行できます。

- RUM Explorer で、コードのバージョン間における時間の分布を分析します
- [ビューウォーターフォール][6]で、値が高くなっている可能性のある箇所を調査します

## Web ページ内のコンポーネントの追跡 {#track-components-in-web-pages}

ブラウザアプリケーションで、1 つのアプリケーション内の複数ページや複数のアプリケーションで共通して使われる UI コンポーネントを使用している場合、カスタムインスツルメンテーションを使用して、ページをまたいだこれらのコンポーネントの使用状況やレンダリング時間を追跡できます。

[カスタムバイタルを生成][7]して、ページ間でのコンポーネントのライフサイクルを追跡します。`/myorders` ページと `/search` ページの両方で、以下の検索ボックスコンポーネントを使用していると仮定します。

{{< img src="real_user_monitoring/guide/define-applications-services-components-rum/rum-guide-autofill.jpg" alt="カスタムバイタルを生成してページ間でのコンポーネントのライフサイクルを追跡" style="width:30%;">}}

検索コンポーネントのライフサイクルでは、以下の各マイルストーンでカスタムバイタルを送信することで、それぞれを追跡できます。

- `search_component_render`: 検索コンポーネントがレンダリングされます
- `search_component_input`: 検索コンポーネントがユーザーのキーボード入力を受け取ります
- `search_component_suggestions_display`: 検索コンポーネントが候補を表示します

カスタムバイタルは、以下の属性を自動的に保持します。

- 使用された RUM アプリケーション
- `@view`: レンダリングされたページ
- `@geo`: 位置情報（有効な場合）
- `@session`: ユーザーのセッション識別子

例えば、カスタムインスツルメンテーションを使用すると、カスタムバイタルに以下の属性を割り当てることができます。

- それが属するチーム
- レンダリングにかかった時間
- 推奨アイテムなどの追加コンテキスト

```javascript
window.DD_RUM.startDurationVital('search_component_render', {
    context: {
        'team': 'Team A',
        'suggested_items': ['tomato', 'strawberries']
    }
})
// ... component renders ...
window.DD_RUM.stopDurationVital('search_component_render')
```

レンダリングにかかった時間は自動的に計算され、`@vital.duration`で利用可能です。

RUM Explorer で、以下を分析できます。

- コンポーネントが最も多く使用されているページ
- コンポーネントが最も多く使用されているブラウザアプリケーション
- コンポーネントの完全なレンダリングにかかる時間のP75パーセンタイル

## チームの担当範囲の追跡 {#track-team-ownership}

[ビューに基づく担当範囲][11]を使用すると、サービス名に基づいて RUM ビューにチームを自動的に割り当てることができ、チームは {{< ui >}}RUM Applications Overview{{< /ui >}} ページで直接、担当領域をフィルタリングして監視できるようになります。

### チームが一連のページを担当 {#teams-own-a-set-of-pages}

Web 開発チームが以下の例のような一連のページを担当していると仮定します。

{{< img src="real_user_monitoring/guide/define-applications-services-components-rum/rum-guide-track-team-ownership-2.png" alt="Web 開発チームが担当しうる一連のページの例" style="width:90%;">}}

RUM アプリケーション内で、以下の手順を実行して、チームが担当する一連のページごとにサービスを作成します。

1. 設定オプション `trackViewsManually` を `true` に設定して、手動ビュー追跡を有効にします。
2. Web サイトの各ページについて、[デフォルトの RUM ビュー名を上書きする手順][8]に従って、ビュー名とサービスを割り当てます。
   - `"purchase"`は、`/checkout`、`/payment`、`/confirmOrder`で利用できるページのサービスです。
   - `"catalog"`は、`/beds`、`/chairs/123`、`/search`で利用できるページのサービスです。
3. [各サービスのソースマップをアップロード][9]すると、Error Tracking でミニファイ前のスタックトレースを表示できます。

RUM で `service` 属性を使用して、特定のチームの担当範囲におけるパフォーマンスや導入状況に関するインサイトを取得します: 

1. {{< ui >}}RUM Application Overview{{< /ui >}} ページで、`service` を使ってすべてのグラフを絞り込み、チームの担当範囲の全体像を把握します。
2. RUM Explorer で実行するどのクエリでも、`service` 属性を使用してフィルタリングできます: 
   -  サービス別のエラー
   -  サービス別のページビュー

{{< img src="real_user_monitoring/guide/define-applications-services-components-rum/rum-guide-rum-applications-overview-page-5.png" alt="Shopist のカートページでユーザー名ごとにグループ化されたアクションの検索クエリ" style="width:90%;">}}

### チームが UI コンポーネントを担当 {#teams-own-ui-components}

{{< img src="real_user_monitoring/guide/define-applications-services-components-rum/rum-guide-team-owns-ui-components-2.png" alt="カスタムバイタルによるコンポーネントの追跡" style="width:90%;">}}

コンポーネントは、[前述][10]のカスタムバイタルを使用して追跡されます: 

1. カスタムバイタルの定義内にチーム属性を追加します。
2. コンポーネントのライフサイクル中の読み込み時間やその他の所要時間を、カスタムバイタルの属性として追跡します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[2]: /ja/real_user_monitoring/setup/install/?platform=browser
[3]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser#manually-track-views
[4]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#all-performance-telemetry
[5]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#track-additional-performance-timings
[6]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[7]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#measure-component-level-performance-with-custom-vitals
[8]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser#manually-track-views
[9]: /ja/real_user_monitoring/guide/upload-javascript-source-maps/?tabs=webpackjs#upload-your-source-maps
[10]: #track-components-in-web-pages
[11]: /ja/real_user_monitoring/enrich_rum_data/define_view_owners/
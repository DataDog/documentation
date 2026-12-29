---
description: RUM イベントタイプと、セッション、ビュー、アクション、リソース、エラーを含むそれらの階層関係について学びます。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: RUM エクスプローラーについて学ぶ
- link: /real_user_monitoring/
  tag: ドキュメント
  text: RUM データを可視化する方法を学ぶ
title: RUM イベント階層の理解
---
## 概要 {#overview}

このガイドでは、RUM が収集する [データの種類][1] について説明し、各イベントタイプの階層について解説します。

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-session-hierarchy-overview-3.png" alt="複数のビューを含む単一のセッションを表示する、RUM イベント階層の図。" style="width:40%;">}}

## セッション {#sessions}
すべての RUM データは、イベント階層の最上位にあるユーザーセッションまたはシンセティックセッションに関連付けられています。セッションは単一のユーザーのアクティビティを表し、ユーザーがトリガーしたすべてのもの(例: 閲覧したページ、ビュー、クリック、スクロール、エラー)を含みます。セッションはアクティビティが継続している場合、最大 4 時間続きますが、[15 分間の非アクティブ状態][2] が続くと期限切れになります。セッションはユーザーのすべてのアクティビティを網羅するため、そのユーザーに関連付けられたすべての [属性][3] もそのセッションに関連付けられます。たとえば、`action count` のようなデフォルト属性でクエリを実行してから、[ユーザー属性][4] のようなカスタム属性を追加できます。

#### 検索例: ユーザーの全セッションをリスト表示する {#sample-search-list-all-sessions-from-a-user}

特定のユーザーの全セッションをリスト表示するには、イベントタイプのドロップダウンから {{< ui >}}Sessions{{< /ui >}} を選択し、セッションタイプとユーザーを指定して検索します。

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-sample-search-all-session-user-3.png" alt="ユーザー「Chantal Loya」の全セッションをリスト表示する検索例。" style="width:90%;">}}

各セッションは、一意の `session.id` と自動的に関連付けられます。

## ビュー {#views}
セッション内では、ユーザーがアプリケーションのページ(Browser RUM)または画面や画面セグメント(Mobile RUM)に移動するたびに、ビューイベントが作成されます。

各ビューでは、URL 内のテキストなどのビュー固有の属性や、特定のページの読み込み時間などの時間指標を含むデータが自動的に収集されます。特定のビューをクエリする場合、デバイス、オペレーティングシステム、ユーザー情報などのデフォルトレベルの属性を追加できます。ただし、イベント固有の属性はビュー固有である必要があります。ビューイベントのみを表示するには、下の画像に示すようにイベントセレクターを調整します。

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-switch-views-1.png" alt="RUM ビュー。" style="width:90%;">}}

`session.id` と同様に、各ビューには一意の `view.id` が自動的に関連付けられます。

### アクション、エラー、リソース、ロングタスク {#actions-errors-resources-and-long-tasks}

ビュー内で、SDK はすべて同じ階層レベルに属する、より詳細なイベントを作成します。ただし、各イベントは一意であり、独自の属性とプロパティを持っています。

### アクション{#actions}

アクションは、ページ上でのユーザーの操作を表します。ブラウザでは、すべてのクリックアクションが自動的に収集されます。モバイルでは、すべてのタップ、スワイプ、スクロールが収集されます。これらのデフォルトのアクションに加え、フォームの完了やビジネストランザクションなどの [カスタムアクション][5] を送信することもできます。

#### 検索例: エラーにつながったアクションのトップリスト {#sample-search-top-list-of-actions-leading-to-an-error}

この例では、ユーザーによる [Add to cart](カートに追加) ボタンのクリックのうち、エラーにつながったすべてのアクションを検索するクエリを示します。

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-actions-all-add-to-cart-2.png" alt="エラーにつながったすべての [Add to Cart] アクションの検索例。" style="width:90%;">}}

### エラー{#errors}

RUM を使用して、ユーザーセッション中に発生する [フロントエンドエラー][6] を収集できます。デフォルトでは、ブラウザ SDK は未処理の例外やコンソールエラーに対してエラーイベントを作成します。さらに、RUM `addError` API([ブラウザ][7] および [モバイル][8])を通じてカスタムエラーを収集できます。モバイルアプリでは、エラーがセッション終了（クラッシュとも呼ばれます）につながったかどうかも確認できます。

エラーは、RUM と Error Tracking の両方で表示できます。Error Tracking は、スタックトレースを含むソースエラー、カスタムエラー、レポートエラー、コンソールエラーを処理します。

#### 検索例: アプリケーション内のページで発生したすべてのクラッシュのリスト {#sample-search-list-of-all-crashes-that-occurred-on-a-page-in-the-application}

この例では、特定のアプリケーションの「カート」ページで発生したすべてのクラッシュを表示するために、エラーイベント内を検索するクエリを表示しています。

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-sample-search-errors.png" alt="ページで発生したすべてのクラッシュの検索例。" style="width:90%;">}}

### リソース{#resources}
リソースはビューから収集され、XHR、JS の読み込み、画像、フォントなど、アプリケーションからネットワークプロバイダーへの外部リクエストが含まれます。ビューから収集されるため、アプリケーションで読み込まれたすべてのリソースをクエリすることも、単一のビューで発生したリソースのみに絞り込むこともできます。

#### 検索例: `/demo` ビューで読み込まれたすべての画像を画像サイズで絞り込んだリスト {#sample-search-a-list-of-all-images-loaded-on-the-demo-view-filtered-by-image-size}

この例では、イベントタイプのドロップダウンから {{< ui >}}Resources{{< /ui >}} を選択し、`/demo` ビューで読み込まれた 1000 kB 以上の画像を検索するクエリを指定すると、結果が一覧表示されます。

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-resources-1.png" alt="ホームページビューで読み込まれた 1000 kB 以上のすべての画像の検索例。" style="width:90%;">}}

### ロングタスク {#long-tasks}
ロングタスクとは、指定された時間、UI(ユーザーインターフェース)スレッドをブロックするタスクのことです。例えばモバイルでは、画面が 300 ms を超えてブロックされた場合、フリーズしたフレームがロングタスクに該当することがあります。

#### 検索例: 500 ms を超えて継続した、フレームのフリーズを伴うすべてのロングタスク {#sample-search-all-frozen-frame-long-tasks-that-lasted-more-than-500-ms}

この例では、イベントタイプのドロップダウンから {{< ui >}}Long tasks{{< /ui >}} を選択し、継続時間を指定します。

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-long-tasks-1.png" alt="500 ms を超えて継続した、フレームのフリーズを伴うすべてのロングタスクの検索例。" style="width:90%;">}}

### バイタル {#vitals}

バイタルとは、アプリケーションのパフォーマンスをコンポーネントレベルで測定するために作成するカスタムバイタルです。例えば、ページの一部がレンダリングされるまでにかかる時間や、コンポーネントがユーザーの操作に応答するまでにかかる時間を測定できます。

#### 検索例: カスタムバイタル「checkout loading time」が 1000 ms を超えたすべてのセッションのリスト {#sample-search-a-list-of-all-sessions-where-the-custom-vital-checkout-loading-time-lasted-more-than-1000ms}

この例では、イベントタイプのドロップダウンから {{< ui >}}Vitals{{< /ui >}} を選択し、checkout loading time を指定します。

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-events-vitals-1.png" alt="カスタムバイタル `checkout-loading-time` の継続時間が 1000 ms を超えたすべてのセッションの検索例。" style="width:90%;">}}

## トラブルシューティング {#troubleshooting}

### クエリを作成してもデータが表示されない {#no-data-appears-after-writing-a-query}

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-no-data-appears-4.png" alt="クエリを作成してもデータが表示されない場合の例です。" style="width:90%;">}}

クエリを作成してもデータが表示されない場合は、イベントセレクターが検索バーの内容と一致していることを確認してください。上の例では、イベントセレクターは {{< ui >}}sessions{{< /ui >}} 内を検索するように設定されていますが、検索バーには {{< ui >}}action{{< /ui >}} 属性しか含まれていません。アクション関連のデータを表示するには、ビューセレクターをアクションに切り替えます。それでもデータが表示されない場合は、時間枠セレクターを確認し、データが表示されるはずの期間が選択されていることを確認してください。

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-data-now-appears-1.png" alt="ビューセレクターと時間枠セレクターを使用してクエリを更新する例です。" style="width:90%;">}}

### 別のイベントタイプ内にネストされたイベントタイプをクエリする{#querying-an-event-type-that-is-nested-in-a-different-event-type}

特定のアクションをクエリする場合、親イベントタイプは使用できますが、同レベルまたはそれ以下のレベルのイベントタイプは使用できません。例えば、アクションはビューの下にネストされており、アクションとエラーは階層チェーン内の同じレベルにあります。つまり、特定のページで発生したすべてのアクションとエラーをクエリすることはできますが、特定のエラータイプを持つすべてのアクションをクエリすることはできません。

#### サンプル検索: `/` で発生したアクションの上位 10 件 {#sample-search-the-top-10-actions-that-occurred-on}

この例では、アクションイベントタイプ内のすべてのビュー名を対象に、トップリストビューを使用して検索し、ホームページを表す `/` で発生したアクションの上位 10 件を確認します。

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-top-ten-actions-1.png" alt="ホームページで発生したアクションの上位 10 件のサンプル検索です。" style="width:90%;">}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /ja/account_management/billing/rum/#when-does-a-session-expire
[3]: /ja/real_user_monitoring/setup/data_collected/?platform=browser#event-specific-attributes
[4]: /ja/real_user_monitoring/setup/data_collected/?platform=browser#default-attributes
[5]: /ja/real_user_monitoring/guide/send-rum-custom-actions/?tab=npm
[6]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[7]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser#manual-error-reporting
[8]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=ios#manually-report-errors
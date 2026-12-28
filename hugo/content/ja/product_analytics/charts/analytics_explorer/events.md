---
aliases:
- /ja/product_analytics/analytics_explorer/events
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: ドキュメント
  text: イベントを検索する
title: イベントサイドパネル
---
## 概要 {#overview}

Product Analytics Explorer は、個々のイベントをサイドパネル形式で表示します: 

{{< img src="real_user_monitoring/explorer/events/performance_side_panel.png" alt="[Performance](パフォーマンス) タブのアプリケーションパフォーマンスグラフと Core Web Vitals" width="80%" >}}

一般的なコンテキスト情報は上部に表示されます。ウォーターフォールまでスクロールして、イベントの内容を確認します。

ユーザーとそのアプリケーションに関するコンテキスト (OS (オペレーティングシステム)、国、コードバージョンなど) は、イベントが生成される際にキャプチャされます。コンテキストはイベント自体も指しており、イベントタイプ固有の情報が含まれます。例えば、イベントサイドパネルにはビューパスが表示されますが、{{< ui >}}Errors{{< /ui >}} サイドパネルにはエラーメッセージが表示されます。

## イベントサイドパネル {#event-side-panel}

[Analytics Explorer][1] でイベントサイドパネルを開くには、{{< ui >}}List{{< /ui >}} 可視化タイプのテーブル行をクリックします。または、{{< ui >}}Show related events{{< /ui >}} をクリックした後に表示されるサイドパネルのリスト内の項目をクリックします。

イベントサイドパネルには、Product Analytics イベントに関するすべての情報が表示されます。ウォーターフォールには、関連するビューとアクションが表示されます。

## 属性 {#attributes}

Product Analytics は、デフォルトでコンテキスト情報を収集します。[Global Context API][2] を使用して、追加のコンテキスト属性を追加することもできます。

{{< img src="real_user_monitoring/explorer/events/attributes.png" alt="属性タブ" width="80%" >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/product-analytics/explorer
[2]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
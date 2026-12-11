---
algolia:
  tags:
  - addaction
aliases:
- /ja/real_user_monitoring/guide/send-custom-user-actions/
beta: true
description: ユーザーインタラクションのコレクションを拡張するためのカスタムアクションの送信方法を学びます。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: RUM Explorer での RUM データの可視化
- link: https://learn.datadoghq.com/courses/custom-data-rum-javascript
  tag: ラーニングセンター
  text: JavaScript Web アプリケーション向け RUM によるカスタムデータの収集
private: true
title: RUM カスタムアクションの送信
---
## 概要 {#overview}

Real User Monitoring は、Web アプリケーション上の[アクションを自動的に収集します][1]。フォームの入力完了やビジネストランザクションなど、追加のイベントやタイミングを収集できます。

カスタム RUM アクションを使用すると、関連するすべてのコンテキストを付加して、重要なイベントを監視できます。例えば、Datadog Browser SDK を使用すると、E コマースサイトでユーザーがチェックアウトボタンをクリックした際に、ユーザーのチェックアウト情報 (カート内のアイテム数、アイテムリスト、カート内アイテムの合計金額など) を収集できます。

## コードの計測 {#instrument-your-code}

`addAction` API を使用して RUM アクションを作成します。アクションに名前を付け、JavaScript オブジェクトの形式でコンテキスト属性を付加します。

次の例では、ユーザーがチェックアウトボタンをクリックしたときに、ユーザーのカートに関する詳細を含む `checkout` アクションを作成します。

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
import { datadogRum } from '@datadog/browser-rum';

function onCheckoutButtonClick(cart) {
    datadogRum.addAction('checkout', {
        'value': cart.value, // for example, 42.12
        'items': cart.items, // for example, ['tomato', 'strawberries']
    })
}
```

{{% /tab %}}
{{% tab "CDN async" %}}

API 呼び出しを `onReady` コールバックでラップします:

```javascript
function onCheckoutButtonClick(cart) {
    window.DD_RUM.onReady(function() {
        window.DD_RUM.addAction('checkout', {
            'value': cart.value, // for example, 42.12
            'items': cart.items, // for example, ['tomato', 'strawberries']
        })
    })
}
```

{{% /tab %}}
{{% tab "CDN sync" %}}

API 呼び出しの前に `window.DD_RUM` を確認します:

```javascript
window.DD_RUM && window.DD_RUM.addAction('<NAME>', '<JSON_OBJECT>');

function onCheckoutButtonClick(cart) {
    window.DD_RUM && window.DD_RUM.addAction('checkout', {
        'value': cart.value, // for example, 42.12
        'items': cart.items, // for example, ['tomato', 'strawberries']
    })
}
```

{{% /tab %}}
{{< /tabs >}}

現在のページビュー情報、geoIP データ、ブラウザ情報などのすべての RUM コンテキストは、[Global Context API][2] で提供される追加属性とともに自動的に付加されます。

## 属性に基づくファセットとメジャーの作成 {#create-facets-and-measures-on-attributes}

カスタムアクションを作成するコードをデプロイすると、それらのアクションが [RUM Explorer][3] の [{{< ui >}}Actions{{< /ui >}}] タブに表示されます。

カスタムアクションでフィルタリングするには、`Action Target Name` 属性を使用します: `@action.target.name:<ACTION_NAME>`。

以下の例では、次のフィルタを使用しています: `@action.target.name:checkout`。

{{< img src="real_user_monitoring/guide/send-custom-user-actions/facet-from-user-action-3.mp4" alt="カスタム RUM アクション用ファセットの作成" video=true style="width:100%;">}}

アクションをクリックすると、メタデータを含むサイドパネルが表示されます。アクション属性は {{< ui >}}Custom Attributes{{< /ui >}} セクションにあり、属性をクリックすると、その属性のファセットやメジャーを作成できます。

一意性の高い値 (ID) にはファセットを、タイミングやレイテンシなどの定量的な値にはメジャーを使用します。たとえば、カート内のアイテムにはファセットを作成し、カートの合計金額にはメジャーを作成します。

## RUM Explorer での属性の使用 {#use-attributes-in-the-rum-explorer}

[RUM Explorer][3] でアクション属性をファセットやメジャーと組み合わせて使用すると、ダッシュボードウィジェット、モニター、高度なクエリを作成できます。

次の例は、過去 2 日間の国別の平均カート金額を表示しています。[{{< ui >}}Export{{< /ui >}}] ボタンをクリックして、検索クエリをダッシュボードウィジェットまたはモニターにエクスポートします。

{{< img src="real_user_monitoring/guide/send-custom-user-actions/custom-action-analytics-2.png" alt="RUM Explorer での RUM アクションの使用" style="width:100%;">}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=browser&tab=useraction#action-attributes
[2]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[3]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
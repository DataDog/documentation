---
aliases:
- /ja/product_analytics/guide/action_management/
description: Action Management を使用して、Web アプリケーションやモバイルアプリケーションから自動キャプチャされたアクションにラベルを付けます。
further_reading:
- link: https://learn.datadoghq.com/courses/define-user-behavior-with-labeled-actions-in-product-analytics
  tag: ラーニングセンター
  text: Product Analytics のラベル付きアクションでユーザー行動を定義する
- link: https://www.datadoghq.com/blog/rum-product-analytics-bridging-teams
  tag: ブログ
  text: 'パフォーマンスからインパクトへ: 共有コンテキストを通じてフロントエンドチームをつなぐ'
- link: https://www.datadoghq.com/blog/product-analytics-faster-decisions
  tag: ブログ
  text: Datadog Product Analytics で、より迅速かつ優れたプロダクトの意思決定を行う
- link: https://www.datadoghq.com/blog/product-data-best-practices
  tag: ブログ
  text: プロダクトデータが実際に伝えていること
- link: https://www.datadoghq.com/blog/product-analytics-visual-labeling/
  tag: ブログ
  text: Product Analytics のビジュアルラベリングを使用して、Web アプリ上のユーザーアクションを定義する
title: Action Management
---
## 概要 {#overview}
Action Management は、Web アプリケーションやモバイルアプリケーションから自動キャプチャされたアクションにラベルを付けるためのノーコード手法です。プロダクトやビジネスのステークホルダーは、コードを変更することなくイベントを作成したり、名前を変更したりできます。

ラベル付きアクションを使用して、以下のことを行います: 
- CSS セレクターをターゲットにすることで、まだ計測されていない要素を追跡します。
- 複数の自動キャプチャされたアクションが 1 つの意味のあるユーザーアクションを表す場合、それらを 1 つの名前にまとめます。
- 自動キャプチャされたアクションの名前を、チームのビジネス用語に合わせて変更します。

ラベル付きアクションを作成すると、Datadog はその名前を記録済みデータ内の一致するすべてのインタラクションに遡及的に適用します。これには、今後の新しいインタラクションだけでなく、過去のインタラクションも含まれます。

ラベル付きアクションはすべての Product Analytics チャートで機能し、データセットに対する信頼と分析の効率を高めるのに役立ちます。

2 つのラベル付け方法が利用可能です。
- [**ビジュアルラベリング**](#visual-labeling): Web ページ上のアクションにラベルを付けるためのポイント＆クリックインターフェースです。Datadog test recorder Chrome extension が必要です。
- [**手動ラベリング**](#manual-labeling): Web アプリケーションとモバイルアプリケーションのアクションに、ブラウザ拡張機能なしでラベルを付けます。

## ビジュアルラベリング {#visual-labeling}

ビジュアルラベリングには [Datadog test recorder Chrome extension][1] が必要です。Chrome ウェブストアから拡張機能を追加できない場合は、拡張機能のインストールに関する [手動の手順][2] を参照するか、代わりに [手動ラベリング](#manual-labeling)を使用します。

1. Datadog の [[Actions][3]](アクション) ページに移動し、アプリケーションを選択します。
2. {{< ui >}}Visual Labeler{{< /ui >}}を選択します。すでにラベル付きアクションが設定されている要素には、青いドットが付いています。これらのラベル付きアクションの名前を自動的に表示するには、メニューのチェックボックスを選択します。

   {{< img src="product_analytics/action_management/pana-visual-labeler-toolbar.png" alt="「サイトのナビゲート」モードと「アクションのラベル付け」モード、およびページ上の5つのラベル付きアクションの名前を表示するためのチェックボックスが表示されているビジュアルラベラーツールバー。" style="width:90%;">}}

3. ラベルを付けたいアクションの場所に移動するには、{{< ui >}}Navigate Site{{< /ui >}}モードを使用します。
4. アクションにラベルを付ける準備ができたら、{{< ui >}}Label Actions{{< /ui >}}モードに切り替えます。

### ラベル付きアクションを作成する{#create-a-labeled-action}

1. ラベルを付けたい要素をクリックします。Datadog は、過去 7 日間にユーザーがその要素を操作した回数を表示します。
2. 任意: 追加の要素をクリックすると、1 つのラベルでそれらすべてをまとめて追跡できます。ラベル付きアクションから要素を削除するには、その横にあるゴミ箱アイコンを選択します。
3. Datadog は、要素に基づいてラベル付きアクションの名前を提案します。必要に応じて名前を編集します。
4. デフォルトでは、Datadog は現在のページ上の要素に対するクリックのみを追跡します。要素の CSS セレクターの一致をすべてのページで追跡するには、ラベルの詳細を開き、{{< ui >}}Target all pages{{< /ui >}}チェックボックスを選択します。
5. 任意: ラベルが一致する要素を変更または絞り込む場合は、CSS セレクターを直接編集します。
6. {{< ui >}}Save labeled action{{< /ui >}}をクリックします。

{{< img src="product_analytics/action_management/pana-create-labeled-action-2.png" alt="[New Chart CTA Click from Home] という名前のラベル付きアクション、main navigation という名前の追跡対象要素、[Target all pages](すべてのページを対象にする) チェックボックス、要素の CSS セレクター、[Save labeled action](ラベル付きアクションを保存) ボタンが表示されたラベル付きアクションパネル。" style="width:60%;">}}

### 既存のラベル付きアクションを更新する{#update-an-existing-labeled-action}

1. すでにラベル付きアクションが関連付けられている（青いドットでマークされた）要素をクリックします。
2. {{< ui >}}Edit{{< /ui >}}を選択します。
3. 必要に応じて、追跡対象要素の追加や削除を行い、名前や CSS セレクターを更新します。
4. {{< ui >}}Save labeled action{{< /ui >}}をクリックします。

アクションを定義すると、[[Actions][3]] ページのラベル付きアクション一覧に表示され、任意の Product Analytics チャートで使用できるようになります。

## 手動ラベリング {#manual-labeling}

手動ラベリングは Web アプリケーションとモバイルアプリケーションの両方で利用でき、Chrome 拡張機能は不要です。

1. Datadog の [[Actions][3]] ページに移動し、アプリケーションを選択します。
2. {{< ui >}}Add Labeled Action{{< /ui >}}を選択し、{{< ui >}}Create manually{{< /ui >}}を選択します。
3. ラベル名、説明 (任意)、タグ (任意) を追加します。
4. {{< ui >}}Definition{{< /ui >}}の下で、追跡するイベントを 1 つ以上定義します: 
   - {{< ui >}}Action Type{{< /ui >}}: `click`または `custom`イベント。`click`イベントの場合、クリックを追跡するためのカスタム CSS セレクターを指定するか、CSS ビルダーを使用してイベントにラベルを付けることで、より細かく制御できます。
   - {{< ui >}}Action Name{{< /ui >}}: ドロップダウンを使用してアクションを選択します。
   - {{< ui >}}Page Location{{< /ui >}}: ドロップダウンを使用して、1 つまたは複数のページをターゲットにします。
   {{< ui >}}Add New Definition{{< /ui >}}を選択して定義を追加します。
5. [**Save**](保存) を選択します。

アクションを定義すると、[[Actions][3]] ページのラベル付きアクション一覧に表示され、任意の Product Analytics チャートで使用できるようになります。

## アクションを取得 {#retrieve-your-actions}
アクションを定義すると、[[Actions][3]] ページでそのアクションを見つけることができます。

{{< img src="product_analytics/action_management/pana-action-list-2.png" alt="ラベル付きアクションの一覧。" style="width:90%;">}}

## 既知の制限事項 {#known-limitations}
- ビジュアルラベリングは、Web ページでのみ利用可能です。モバイルアプリケーションには手動ラベリングを使用します。
- ホバーしないと表示されないアクションにはラベルを付けられません。この制限がお客様のユースケースに影響する場合は、今後の改善に役立てるため、カスタマーサクセスマネージャーに具体例を共有してください。
- ラベル付きアクションを削除すると、そのアクションが使用されているダッシュボードからも削除されます。

[1]: https://chromewebstore.google.com/detail/datadog-test-recorder/kkbncfpddhdmkfmalecgnphegacgejoa
[2]: https://docs.datadoghq.com/ja/synthetics/guide/manually-adding-chrome-extension/
[3]: https://app.datadoghq.com/product-analytics/data-management

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
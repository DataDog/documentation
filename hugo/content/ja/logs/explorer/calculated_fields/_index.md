---
disable_toc: false
further_reading:
- link: /logs/explorer/calculated_fields/formulas
  tag: ドキュメント
  text: 計算フィールドの数式
- link: /logs/explorer/calculated_fields/extractions
  tag: ドキュメント
  text: Grok 解析による抽出
- link: /logs/explorer/
  tag: ドキュメント
  text: Log Explorer
- link: https://learn.datadoghq.com/courses/enhance-log-querying
  tag: ラーニングセンター
  text: 参照テーブル、サブクエリ、計算フィールドを使用してログのクエリと分析を強化する
- link: https://www.datadoghq.com/blog/ai-powered-log-parsing
  tag: ブログ
  text: AI(人工知能) を活用したログ解析で調査を加速する
- link: https://www.datadoghq.com/blog/calculated-fields-log-management-datadog/
  tag: ブログ
  text: 計算フィールドを使用してクエリ時にログを変換およびエンリッチする
- link: https://www.datadoghq.com/blog/tap-to-parse-logs/
  tag: ブログ
  text: Datadog の Tap to Parse を使用して、ログからより迅速に答えを見つける
title: 計算フィールド
---
<div class="alert alert-info">構文、演算子、関数については、<a href="/logs/explorer/calculated_fields/formulas">数式</a></div>を参照します。

## 概要 {#overview}

計算フィールドを使用すると、**クエリ時**にログデータを変換およびエンリッチできます。これは他の[ログ属性][1]と同様に機能し、検索、集計、視覚化、さらには追加の計算フィールドの定義にも使用できます。

計算フィールドには、**抽出**と**数式**の 2 種類があります。どちらも以下のプロパティを共有しています。

- これらは**一時的**であり、Log Explorerセッションを超えて保持されることはありません。
- これらは**ユーザー単位**であり、自分のみに表示されます。
- これらは、すでにインデックス化されたログに適用できるため、**遡及分析**に最適です。
- クエリ、集計、またはその他の計算フィールドで使用する場合は、`#`プレフィックスを付けて参照する必要があります。
- 一度に最大**5**つの計算フィールドを定義できます。

## 計算フィールドを使用するタイミング {#when-to-use-calculated-fields}

計算フィールドは、次のようなシナリオで使用します。

- 短期的な調査や分析のために一時的なフィールドが必要な場合。
- インデックス化されたログを遡及的に分析する必要がある場合（パイプラインの変更は、更新後に取り込まれたログにのみ影響します）。
- ログパイプラインを迅速に変更するための権限や専門知識がない場合。
- 迅速な調査やリスクの低い実験に役立つ、自分だけに表示される計算フィールドが必要な場合。

計算フィールドが長期的に有用だと判断した場合は、[ログパイプライン][2]を更新し、チームが自動処理を利用できるようにします。

## 計算フィールドの作成 {#create-a-calculated-field}

計算フィールドは、Log Explorer の {{< ui >}}Add{{< /ui >}} メニューから、または特定のログイベントや属性から作成できます。

### [Add](追加) メニューから {#from-the-add-menu}

1. [Log Explorer][5] に移動します。
1. 検索バーの横にある {{< ui >}}Add{{< /ui >}} ボタンをクリックします。
1. {{< ui >}}Calculated field{{< /ui >}} を選択します。

これは、ログの構造と内容をすでに把握しており、数式や解析ルールをすばやく定義したい場合に便利です。

### 特定のログイベントまたは属性から {#from-a-specific-log-event-or-attribute}

1. [Log Explorer][5] に移動します。
1. ログイベントをクリックしてサイドパネルを開きます。
1. JSON(JavaScript Object Notation) 属性を選択してコンテキストメニューを開きます。
1. {{< ui >}}Create calculated from...{{< /ui >}}を選択します。

{{< img src="/logs/explorer/calculated_fields/add_calculated_field_side_panel.png" alt="Log Explorer のログサイドパネルから計算フィールドを作成する" style="width:70%;" >}}

このアプローチは、解析ルールを構築するための具体的なログサンプルを提供するため、抽出に役立ちます。

## 計算フィールドの種類 {#types-of-calculated-fields}

### 数式 {#formula}

数式フィールドは、計算フィールドの数式を使用して、既存の属性から新しい値を計算します。次のことができます。
- テキスト値を操作します。
- 数値属性に対して算術演算を実行します。
- 条件付きロジックを評価します。

例: 

```
#latency_gap = @client_latency - @server_latency
```

サポートされている構文、演算子、関数の完全なリストについては、[Formulas][3]を参照してください。

### 抽出 {#extraction}

抽出では、Grok パターンまたは正規表現パターンを使用して、生のログメッセージや属性から値を取得します。Tap to Parse を使用してどちらのパターンも自動生成できます。また、独自の Grok パターンや正規表現を手動で定義することもできます。抽出を使用して、次のことを行います。
- 生のログメッセージから値をキャプチャします。
- パイプラインを編集することなく、すでにインデックス化されたログから属性を遡及的に抽出します。
- サンプルログに対してテストします。

例えば、メッセージの最初の 3 つの単語を個別のフィールドに抽出できます。

```
%{word:first} %{word:second} %{word:third}
```

抽出ルールは、セッション内のすべてのログに対してグローバルに評価されます。詳細および構文の例については、[Extractions][4]を参照してください。

## 計算フィールドの使用 {#using-calculated-fields}

計算フィールドを作成すると、Log Explorerが即座に更新され、新しいデータが表示されるとともに、そのデータを操作するためのツールが提供されます。計算フィールドはログ属性のように機能し、検索、集計、視覚化、または他の計算フィールドの定義に使用できます。計算フィールドを参照する場合は、常に`#`プレフィックスを使用します。

- **ヘッダー行**: 検索バーの下に新しい行が表示され、すべてのアクティブな計算フィールドが表示されます。カーソルを合わせると完全な定義が表示されます。また、クイックアクションを使用して、フィールドの編集、そのフィールドによる絞り込みやグループ化を行うことができます。
- **リストの視覚化**: [List][6](リスト) ビューでは、計算フィールドの列が自動的に追加されます。
- **ログサイドパネル**: ログを確認すると、計算フィールドは専用のセクションにグループ化されます。

{{< img src="logs/explorer/calculated_fields/calculated_field.png" alt="Log Explorer で結果の絞り込みに使用される request_duration という計算フィールド" style="width:100%;" >}}


## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/logs/log_configuration/attributes_naming_convention/
[2]: /ja/logs/log_configuration/pipelines/?tab=source
[3]: /ja/logs/explorer/calculated_fields/formulas/
[4]: /ja/logs/explorer/calculated_fields/extractions
[5]: https://app.datadoghq.com/logs
[6]: /ja/logs/explorer/visualize/#lists
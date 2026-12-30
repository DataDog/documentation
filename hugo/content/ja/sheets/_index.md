---
description: テーブル、ピボットテーブル、ルックアップ、計算列、柔軟なスプレッドシートを備えた使い慣れたスプレッドシートインターフェースで、Datadog
  のデータを分析できます。
further_reading:
- link: /sheets/functions_operators
  tag: ドキュメント
  text: 関数と演算子
- link: https://www.datadoghq.com/blog/flexible-sheets-cloud-cost-management/
  tag: ブログ
  text: Datadog Sheets の柔軟なスプレッドシートでクラウドコストを分析
- link: https://www.datadoghq.com/blog/datadog-forms-sheets-developer-feedback/
  tag: ブログ
  text: Datadog Forms と Datadog Sheets を使用して、開発者のフィードバックを運用上の洞察に変える
- link: https://www.datadoghq.com/blog/advanced-analysis-tools/
  tag: ブログ
  text: Datadog での高度な分析のために、Sheets、DDSQL Editor、Notebooks を使用してデータを探索
title: Sheets
---
## 概要 {#overview}

Sheets は、Datadog のデータを入力できるスプレッドシートツールであり、専門的な技術知識がなくても複雑な分析を実行し、レポートを作成できます。チームは、ルックアップ、ピボットテーブル、計算といった使い慣れたスプレッドシート機能を Datadog のデータに使用できるため、データをエクスポートして、古くなったデータを別のツールで扱う必要はありません。

Sheets を使用すると、ログ、リアルユーザーモニタリング、クラウドコストモニタリングのデータを、使い慣れたスプレッドシートインターフェースで操作、変換、分析できます。以下のタブを含めることができます。

- [{{< ui >}}Table{{< /ui >}}](#table): Datadog のデータソースからライブデータをクエリし、計算列、ルックアップ、フィルターを使用してデータを拡充します。
- [{{< ui >}}Pivot{{< /ui >}}](#pivot): カスタムディメンションと計算を使用して、テーブルからデータを要約および集計します。
- [{{< ui >}}Sheet{{< /ui >}}](#sheet): テーブルから直接データを参照する数式を記述して、モデルやレポートの作成、または運用状況の追跡を行うことができる、白紙から自由に使えるスプレッドシートです。

## テーブル {#table}

まず、Sheets で新しいクエリを作成するか、Logs、RUM、Metrics、Cloud Cost などのエクスプローラーページからクエリを転送して、データのテーブルを作成します。

### Sheets に新しいテーブルを追加 {#add-a-new-table-in-sheets}

{{< img src="/sheets/create_table.png" alt="`status:error` のログクエリを表示する、Sheets からテーブルを作成するためのモーダル。" style="width:90%;" >}}

1. [Datadog Sheets のページ][1]で、{{< ui >}}New Spreadsheet{{< /ui >}}をクリックします。
1. {{< ui >}}Add Data{{< /ui >}}をクリックします。<br/>
**注**: ご希望のデータソースが利用できない場合は、[こちら][19]からリクエストしてください。
1. データソースを選択し、フィルタリングパラメータを追加してクエリの構築を開始します。
1. 表示する列を選択し、結果のテーブルをプレビューします。
1. {{< ui >}}Create Table{{< /ui >}} をクリックします。

### クエリをスプレッドシートに転送 {#transfer-your-query-to-a-spreadsheet}

1. サポートされている製品のページ([Log Explorer][2] など)で、分析したいデータのクエリを作成します。たとえば、`status:error` を持つログだけが表示されるようにログビューをフィルタリングします。
1. {{< ui >}}Open in Sheets{{< /ui >}} をクリックします。テーブルを作成できる製品ページの一覧については、[サポートされているデータソース](#supported-data-sources)セクションを参照してください。
1. {{< ui >}}New Spreadsheet{{< /ui >}} を作成するか、このデータテーブルを {{< ui >}}Existing Spreadsheet{{< /ui >}} に追加できます。
1. {{< ui >}}Save and Open{{< /ui >}} をクリックします。

### 計算列 {#calculated-columns}

計算列を使用して、数式の追加、ログメッセージの解析、正規表現を使ったデータの抽出、またはデータへのビジネスロジックの追加を行うことができます。計算列は、後で作成するピボットテーブルで使用できます。

テーブルの右端の列のヘッダーにあるプラスアイコンをクリックして、{{< ui >}}Add calculated column{{< /ui >}} します。関数を入力して、その関数の構文と説明を表示します。サポートされている関数の全リストについては、[関数と演算子][3]のドキュメントを参照してください。

{{< img src="/sheets/calculated_columns.png" alt="プラスアイコンで追加された計算列と、IFS 関数の例" style="width:90%;" >}}

### ルックアップ {#lookup}

Lookup は、既存のデータを充実させ、テーブルにさらなるコンテキストを追加します。ページ上部の {{< ui >}}Add Lookup{{< /ui >}} をクリックして、[参照テーブル][4]、ログ、RUM データなど、別のテーブルやデータソースから列を追加します。Lookup は、Excel や Google Sheets の左結合や VLOOKUP のようなもので、共通の列でレコードを照合し、追加のデータ列を返して既存の Sheets のテーブルを充実させます。

{{< img src="/sheets/lookup.png" alt="参照テーブルから取得したユーザーのチームメタデータを追加する Lookup の例" style="width:90%;" >}}

例えば、ユーザーのメールアドレスを含む RUM データのテーブルがあり、これらのユーザーがどのチームに所属しているかを知りたいとします。テーブル内のユーザーのメールアドレス列と参照テーブル内の勤務先メールアドレス列を比較する Lookup を追加できます。Lookup は参照テーブルからチームを取得し、新しい列としてスプレッドシートに追加します。

## ピボット {#pivot}

スプレッドシートにデータテーブルを追加した後、ピボットテーブルを使用して生データを分析し、コンテキストを追加します。ピボットテーブルを使用して、大量のデータを要約し、カスタマイズされたテーブルに整理します。これにより、データを分析してパターンや傾向を見つけたり、比較を行ったりすることができます。例えば、100 行のテーブルがある場合でも、ピボットテーブルを使用すれば、そのデータをメソッドや地域ごとに集計した要約テーブルにまとめられます。ピボットテーブルを作成するには:
1. データテーブルが既にあるスプレッドシートから、{{< ui >}}Add Pivot Table{{< /ui >}}をクリックします。
1. {{< ui >}}Rows{{< /ui >}}および{{< ui >}}Columns{{< /ui >}}セクションで、ログのステータスなど、分析したいディメンションを選択します。
1. {{< ui >}}Calculations{{< /ui >}}セクションで、合計、平均、カウント、最小値、最大値など、計算に使用したいディメンションを選択します。

{{< img src="/sheets/example_pivot_table.png" alt="ピボットテーブル設定パネルの例" style="width:90%;" >}}

### 視覚化 {#visualizations}

ピボットテーブルを作成した後、{{< ui >}}Show Graphs{{< /ui >}}をクリックして最大 6 つのウィジェットを追加し、データをグラフ化できます。サポートされているウィジェットの種類には、{{< ui >}}Top List{{< /ui >}}、{{< ui >}}Treemap{{< /ui >}}、{{< ui >}}Pie Chart{{< /ui >}}があります。ウィジェットのタイトルにカーソルを合わせると、ウィジェットの削除、複製、展開、エクスポート、位置変更ができます。ウィジェットを編集するには、鉛筆アイコンをクリックします。編集オプションでは、ウィジェットの種類、グラフ化するピボット計算(複数ある場合)、行と列、行または列ごとにグラフ化するグループの数を指定できます。

## シート{#sheet}

シートは、充実した数式エンジンを備えた、白紙のキャンバスのように柔軟に使えるスプレッドシートです。財務モデル、運用トラッカー、計画テンプレート、またはクエリベースのワークフローに適合しない自由形式の計算を作成するために使用します。

シートを追加するには、スプレッドシートの下部にある{{< ui >}}\+{{< /ui >}}タブをクリックし、{{< ui >}}Add Sheet{{< /ui >}}を選択します。

{{< img src="/sheets/flexible_spreadsheet.png" alt="プロバイダー別の 2025 年のクラウド支出モデルを示す柔軟なシートで、SUMIFS と VLOOKUP の数式が Cloud cost と Currency conversion table のタブを参照しています。" style="width:90%;" >}}

### セル参照 {#cell-references}

セルは、列を文字、行を数字で表す標準的な A1 表記を使用して参照されます。例えば、`A1`は最初のセル、`B3`は B 列の 3 行目、`A1:C5`は A 列から C 列、1 行目から 5 行目にわたる範囲です。

| 参照タイプ | 構文 | 説明 |
| -------------- | ------ | ----------- |
| 相対セル参照 | `A1` | 数式を別のセルにコピーすると参照先が変わります |
| 絶対セル参照 | `$A$1` | 常に同じセルを参照します |
| 絶対列参照、相対行参照 | `$A1` | 列の参照は固定され、行の参照は変わります |
| 相対列参照、絶対行参照 | `A$1` | 行の参照は固定され、列の参照は変わります |
| 範囲 | `A1:C5` | A1 から C5 までのすべてのセル |

### シート間参照 {#cross-sheet-references}

同じスプレッドシート内の他のタブにあるデータを、数式で直接参照できます。シート名の後に感嘆符を付け、その後にセルまたは範囲を指定します。

```
='My Table'!A1
='Summary'!B2:B20
```

**テーブル**タブの特定の列を名前で参照するには、`#`表記を使用します。

```
='Error Logs'#"duration_ms"
='Table 1'#"status"
```

例えば、`=SUM('Error Logs'#"duration_ms")` は Error Logs テーブルの `duration_ms` 列にあるすべての値を合計します。

### 数式{#formulas}

シートの数式は、[Functions and Operators][3](関数と演算子) ページに記載されているすべての関数に加え、シートでのみ利用可能な追加のルックアップ、統計、財務、その他の関数をサポートしています。全リストについては、[シート関数][21]セクションを参照してください。

#### 例{#examples}

**シート内のテーブル列の集計**

Error Logs という名前のテーブルタブの `duration_ms` 列にあるすべての値を合計します。

```
=SUM('Error Logs'#"duration_ms")
```

そのテーブルで `status = "error"` を持つ行の数を数えます。

```
=COUNTIF('Error Logs'#"status","error")
```

**フォールバック付きの安全なルックアップ**

参照テーブルからユーザーのチームを検索し、見つからない場合は「unknown」を返します。

```
=IFNA(VLOOKUP(A2,'User Directory'!A:B,2,0),"unknown")
```

**インシデント発生からの日数**

A2 のタイムスタンプを基に、インシデントが開かれてからの経過時間を計算します。

```
=DATEDIF(A2,TODAY(),"D")&" days ago"
```

**テーブルからの p95 レイテンシ**

接続されたテーブルから応答時間の 95 パーセンタイルを取得します。

```
=PERCENTILE('APM Data'#"duration",0.95)
```

**値を重大度レベルに分類する**

```
=IFS(A2>500,"critical",A2>200,"warn",A2>0,"ok",TRUE,"no data")
```

**月々のローン返済額**

年利 6%、返済期間 3 年、借入額 $50,000 のローンの月々の返済額を計算します。

```
=PMT(0.06/12,36,-50000)
```

### エラー値{#error-values}

| <span style="min-width:80px;display:block">エラー</span> | 原因| 対処方法|
| -------------------- | ----- | ------------- |
| `#DIV/0!` | 0 による除算 | `=IFERROR(A1/B1,0)` |
| `#VALUE!` | 引数の型が不正。例: 数学関数にテキストを渡した場合 | 入力の型を確認します |
| `#NUM!` | 無効な数値。例: `SQRT(-1)` | 入力を `IF` | で検証します
| `#N/A` | 値が見つからない。例: `VLOOKUP` | `=IFNA(VLOOKUP(...),"not found")` | の失敗
| `#REF!` | 存在しなくなったセルへの参照 | 数式を更新します |
| `#NAME?` | 認識できない関数名 | スペルを確認します |
| `#ERROR!` | 数式を解析できない | 構文を確認します |

### セルの書式設定 {#cell-formatting}

セルは、プレーンテキスト、数値、パーセンテージ、通貨 (USD または EUR)、または日時として書式設定できます。書式設定は値の表示方法に影響しますが、計算に使用される基になる値には影響しません。

### 制限 {#limits}

シートには、行数と列数に関して以下の制限があります。

| ディメンション | デフォルト | 最大 |
| --------- | ------- | ------- |
| 行 | 1,000 | 2,000 |
| 列 | 26 | 52 |

## サポートされているデータソース {#supported-data-sources}

{{< callout url="https://www.datadoghq.com/product-preview/additional-advanced-querying-data-sources/" header="Advanced Data Sources">}}
まだ利用できないデータソースにクエリを実行したい場合は、このフォームからリクエストを送信します。
{{< /callout >}}

以下のデータソースから取得したデータを使用してテーブルを作成し、分析します。

| データソース          | 製品ページ       |
| -------------------- | -----------        |
| APM Spans            | [APM Explorer][18] |
| Audit Trail          | [Audit Trail][15] |
| CI Pipelines         | [CI Visibility][17] |
| Cloud Cost           | [Cloud Cost Analytics][5] |
| Database Queries     | [Database Monitoring][16] |
| Events               | [Event Management][14] |
| Infrastructure       | [Host List][6] |
| Agent Observability    | [Agent Observability][13] |
| Logs                 | [Logs Explorer][2] |
| Metrics              | [Metrics Explorer][7] |
| Product Analytics    | [Product Analytics Events][20] |
| Real User Monitoring | [RUM Explorer][8]  |
| Reference Tables     | [Reference Tables][9] |
| Security Findings    | [Cloud Security][12] |
| Security Signals     | [Security][11] |

## スプレッドシートの設定 {#configuring-a-spreadsheet}

### 権限 {#permissions}

デフォルトでは、すべてのユーザーがスプレッドシートへのフルアクセス権を持っています。

特定のスプレッドシートを編集できる [ロール][10] を制限するには、詳細なアクセス制御を使用します。
1. スプレッドシートを表示中に、右上の歯車アイコンをクリックします。設定メニューが開きます。
1. [{{< ui >}}Permissions{{< /ui >}}] を選択します。
1. [{{< ui >}}Restrict Access{{< /ui >}}] をクリックします。ダイアログボックスが更新され、組織のメンバーにデフォルトで {{< ui >}}Viewer{{< /ui >}} アクセス権があることが表示されます。
1. ドロップダウンを使用して、スプレッドシートを編集できるロール、チーム、またはユーザーを 1 つ以上選択します。
2. [{{< ui >}}Add{{< /ui >}}] をクリックします。ダイアログボックスが更新され、選択したロールに {{< ui >}}Editor{{< /ui >}} 権限があることが示されます。
1. [{{< ui >}}Save{{< /ui >}}] をクリックします。

**注:** スプレッドシートへの編集アクセス権を維持するには、保存する前に、自身がメンバーであるロールを少なくとも 1 つ含める必要があります。

制限されたスプレッドシートへの一般的なアクセス権を復元するには、編集権限が必要です。次の手順を実行します。
1. スプレッドシートを表示している状態で、右上の歯車アイコンをクリックします。設定メニューが開きます。
1. [{{< ui >}}Permissions{{< /ui >}}] を選択します。
1. [{{< ui >}}Restore Full Access{{< /ui >}}] をクリックします。
1. [{{< ui >}}Save{{< /ui >}}] をクリックします。


## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://app.datadoghq.com/sheets
[2]: https://app.datadoghq.com/logs
[3]: /ja/sheets/functions_operators
[4]: https://docs.datadoghq.com/ja/integrations/guide/reference-tables/?tab=manualupload
[5]: https://app.datadoghq.com/cost
[6]: https://app.datadoghq.com/infrastructure/
[7]: https://app.datadoghq.com/metric/explorer
[8]: https://app.datadoghq.com/rum/sessions
[9]: https://app.datadoghq.com/reference-tables
[10]: /ja/account_management/rbac/
[11]: https://app.datadoghq.com/security
[12]: https://app.datadoghq.com/security/compliance
[13]: https://app.datadoghq.com/llm/applications
[14]: https://app.datadoghq.com/event/explorer
[15]: https://app.datadoghq.com/audit-trail
[16]: https://app.datadoghq.com/databases/queries
[17]: https://app.datadoghq.com/ci/pipelines
[18]: https://app.datadoghq.com/apm/traces
[19]: https://www.datadoghq.com/product-preview/additional-advanced-querying-data-sources/
[20]: https://app.datadoghq.com/product-analytics/events
[21]: /ja/sheets/functions_operators#functions
---
aliases:
- /ja/logs/migration/query_translation/
description: Splunk SPL クエリを Datadog 構文に翻訳し、Splunk のアラートとダッシュボードを Datadog のモニターとダッシュボードに変換します。
further_reading:
- link: /logs/explorer/search_syntax/
  tag: ドキュメント
  text: ログ検索構文
- link: /ddsql_editor/
  tag: ドキュメント
  text: '[DDSQL Editor](DDSQL エディター)'
- link: /monitors/types/log/
  tag: ドキュメント
  text: ログモニター
- link: /dashboards/
  tag: ドキュメント
  text: ダッシュボード
- link: https://www.datadoghq.com/blog/migrate-queries-alerts-dashboards-to-datadog/
  tag: ブログ
  text: Splunk のクエリ、アラート、ダッシュボードの Datadog への移行
title: 移行ツール
---
## 概要 {#overview}

移行ツールは、Splunk Processing Language (SPL) を Datadog の [ログ検索構文][1] に翻訳し、Splunk のアセットを Datadog の同等のアセットに変換します。移行ツールには以下が含まれます。

| ツール | ユースケース |
|------|-----------|
| [[Translate][2]](翻訳) | 1 つの SPL クエリを翻訳し、その説明とともに同等の Datadog クエリを確認します。|
| [[Import][3]](インポート) | Splunk のアラートとダッシュボードの CSV エクスポートをインポートし、それらのクエリをログ検索構文に翻訳します。結果を確認し、対応する Datadog のモニターとダッシュボードを作成します。|

移行ツールは、ソースプラットフォームとして Splunk のみをサポートしています。これらは大規模言語モデルではなく、翻訳ライブラリを使用して決定論的にクエリを解析および変換します。各クエリは、[Log Explorer](ログエクスプローラー)、ログモニター、ダッシュボードウィジェットで使用できるように、可能な場合は [ログ検索構文][1] に翻訳されます。ログ検索構文で表現できない分析的に複雑なクエリには、代わりに[DDSQL][4]が使用されます。

## 権限 {#permissions}

Splunkアセットをインポートするには、`logs_read_config`権限が必要です。翻訳されたリソースを公開するには、作成するアセットに対する権限も必要です。モニターの場合は`monitors_write`、ダッシュボードの場合は`dashboards_write`が必要です。[Datadogのロール権限][5]を参照してください。

## 単一クエリの翻訳 {#translate-a-single-query}

[Translate] ページを SPL のサンドボックスとして使用します。これは、アセットのインベントリを移行するためではなく、翻訳の動作を確認するために設計されています。

1. [[Logs > Translate][2]](ログ > 翻訳) に移動します。
2. SPL クエリをクエリボックスに貼り付けるか、用意された例のいずれかを選択します。
3. {{< ui >}}Translate{{< /ui >}} をクリックします。

このページには以下が表示されます。

- **翻訳されたクエリ**: {{< ui >}}Translation preview{{< /ui >}} チャートの上の検索バーに表示される、ログ検索構文または DDSQL 形式の Datadog クエリです。
- {{< ui >}}Translation preview{{< /ui >}}: 指定した期間に、翻訳されたクエリに一致するデータです。{{< ui >}}View in Log Explorer{{< /ui >}} をクリックして、[Log Explorer][6] で続行します。
- {{< ui >}}Translated SPL{{< /ui >}}: インデックスの削除やサポートされていないコマンドなど、変換ツールが変更した箇所や変換できなかった箇所に注釈を付けた元の SPL です。
- {{< ui >}}How did we translate?{{< /ui >}}: SPL コマンドと Datadog クエリの各部分との対応関係の説明です。

翻訳されたクエリに基づいてモニターを作成するには、{{< ui >}}Create Monitor{{< /ui >}} をクリックします。

## アセットの一括移行 {#migrate-assets-in-bulk}

[Import] ページでは、多数の Splunk アセットを一度に移行できます。Splunk インベントリを CSV ファイルとしてアップロードすると、ツールがファイルをグループ化し、名前付きインポートを作成します。各アセットのクエリを Datadog 構文に翻訳し、対応する Datadog モニターまたはダッシュボードを作成します。各結果を確認してから公開し、Datadog にアセットを作成します。以下のリソースタイプがサポートされています。

| Splunk リソース | 対応する Datadog リソース | メモ |
|-----------------|--------------------|-------|
| アラート (保存された検索) | [モニター][7] | 可能な場合はログモニターに変換されます。それ以外の場合は、DDSQL クエリを使用した分析モニターに変換されます。|
| ダッシュボード | [ダッシュボード][8] | Studio (JSON) ダッシュボードと Classic (XML) ダッシュボードの両方がサポートされています。各パネルは個別のウィジェットに変換されます。|
| 検索マクロ | なし | 翻訳前に、ツールはアラートとダッシュボード内の各マクロ参照を、そのマクロの SPL 定義に置き換えます。マクロは Datadog アセットとして公開されません。|

### Splunk からのアセットのエクスポート {#export-your-assets-from-splunk}

各リソースタイプを Splunk から個別の CSV ファイルとしてエクスポートします。

1. Splunk にサインインし、[Search](検索) アプリを開きます。
2. エクスポートするリソースタイプのクエリを実行します: 

   アラート: 
   ```
   | rest /services/saved/searches splunk_server=local
   | table
     title
     eai:acl.owner
     eai:acl.app
     search
     triggered_alert_count
     alert_condition
     alert_threshold
     alert_comparator
     alert_type
     actions
     action.email.to
     action.email.message.alert
     action.slack.param.channel
     action.slackparam.message
     description
   ```

   ダッシュボード: 
   ```
   | rest /servicesNS/admin/search/data/ui/views
   | spath input=eai:data path=dashboard.definition output=definition
   | spath input=eai:data path=dashboard output=dashboard_xml
   | where isnotnull(definition) OR (isnull(definition) AND isnotnull(dashboard_xml))
   | eval result=if(isnotnull(definition), definition, 'eai:data')
   | eval type=if(isnotnull(definition), "studio", "legacy")
   | eval title=if(type=="studio", json_extract(result, "title"), null())
   | eval description=if(type=="studio", json_extract(result, "description"), null())
   | spath input=result path=dashboard.label output=xml_title
   | spath input=result path=dashboard.description output=xml_description
   | eval title=coalesce(title, xml_title)
   | eval description=coalesce(description, xml_description)
   | fields type,title,description,result
   ```

   マクロ: 
   ```
   | rest /servicesNS/-/-/admin/macros count=0 splunk_server=local
   | table definition author disabled title args updated eai:appName validation
   ```

3. 結果に移行したいアセットが含まれていることを確認します。
4. 結果の上にあるエクスポートボタンをクリックし、CSV 形式を選択してファイルをダウンロードします。
5. リソースタイプごとに繰り返します。アラートまたはダッシュボードで検索マクロを使用している場合は、マクロのクエリをエクスポートします。

Splunk UI のスクリーンショットを含む同じ手順は、インポートウィザードの {{< ui >}}How to export your assets from Splunk?{{< /ui >}} でも確認できます。

### Datadog へのアセットのインポート {#import-your-assets-into-datadog}

1. [[Logs > Import][3]](ログ > インポート) に移動し、{{< ui >}}Get Started{{< /ui >}} をクリックします。
2. {{< ui >}}Select source{{< /ui >}} で、{{< ui >}}Splunk Processing Language (SPL){{< /ui >}} を選択します。
3. {{< ui >}}Upload your assets from Splunk{{< /ui >}} で、アラートとダッシュボードの CSV ファイルを追加します。必要な数のファイルをアップロードします。ただし、このステップではマクロファイルを含めないでください。
4. {{< ui >}}Macros file{{< /ui >}} で、マクロの CSV ファイルがある場合はアップロードします。
5. {{< ui >}}Name your import{{< /ui >}} で、後で識別できる名前をインポートに付けます。
6. {{< ui >}}Import{{< /ui >}} をクリックします。

インポートが作成されるとすぐに変換が開始され、バックグラウンドで実行されます。ページを閉じて、後で戻ることもできます。

### 確認と公開 {#review-and-publish}

インポートを開くと、含まれているすべてのリソースと、その変換状態を確認できます。

| ステータス | 意味 |
|--------|---------|
| [In Progress](進行中) | リソースは翻訳中です。|
| [Translated](翻訳済み) | 対応する Datadog リソースを確認して公開できる状態です。|
| [Published](公開済み) | リソースは Datadog に存在します。インポートからそのリソースにリンクしています。|
| [Skipped](スキップ) | リソースを翻訳できませんでした。|

リソースをクリックすると、元の SPL、翻訳されたクエリ、翻訳の説明が表示されます。翻訳されたクエリが、Splunk の元のクエリと同じ結果を返すとは限りません。モニターまたはダッシュボードを公開する前に、各翻訳結果を確認してください。

ダッシュボードには各ウィジェットのステータスが表示され、単一のダッシュボードとして公開されます。ダッシュボードを開き、翻訳されたウィジェットとエラーが発生したウィジェットを確認します。

[Skipped] ステータスのモニターとダッシュボードは公開できず、翻訳結果は公開前に Datadog で編集できません。スキップされたリソース、またはエラーが発生したダッシュボードウィジェットを修正するには、ソース側で修正して再度インポートします: 

1. Splunk でアセットを修正して再度エクスポートするか、エクスポートした CSV を直接編集します。インデックスや属性の名前を Datadog のものに合わせるといった小さな修正では、CSV を直接編集するほうが速いことがよくあります。
2. (任意) 元のインポートを削除して、その名前を再利用します。[[Import][3]] ページで、インポートにカーソルを合わせ、ゴミ箱アイコンをクリックしてから {{< ui >}}Delete current migration{{< /ui >}} をクリックします。
3. 修正したファイルを新しいインポートとしてアップロードします。

## 翻訳のギャップ {#translation-gaps}

翻訳は SPL を Datadog ログ検索構文に変換しますが、同一の結果を保証するものではありません。これらのギャップが、ほとんどの相違の原因となっています。

プラットフォームごとに異なるログの形式
: パイプライン、プロセッサ、およびログ転送エージェントは、両プラットフォーム間で異なります。その結果、ログで使用可能な属性が異なります。翻訳ツールは、[標準属性][9]をマッピングする場合を除き、属性名をそのまま保持します。Datadog のパイプラインが Splunk クエリで必要な属性を生成しない場合、翻訳されたクエリは結果を返しません。これを修正するには、その属性を生成する[プロセッサ][10]を Datadog のパイプラインに追加します。例えば、Grok パーサーを使用してメッセージから抽出するか、リマッパーを使用して既存の属性の名前を変更します。

インデックスの不一致
: Splunk のインデックス名が Datadog の[ログインデックス][11]と 1 対 1 で対応することはほとんどありません。解決できないインデックスフィルターは、クエリエラーの原因となります。翻訳ツールは、Datadog に相当するものがないインデックス用語を除外し、警告としてフラグを立てます。警告を確認し、代わりにタグや属性を使用してクエリの範囲を絞り込みます。

サンプルデータの不足
: 一致するデータがほとんどないインデックスに対してクエリを実行すると、プレビューは空になります。プレビューが空だと、翻訳の確認が困難になります。翻訳を評価する前に、関連するログが Datadog に存在することを確認します。

SPL コマンドがサポート対象外
: Migration Tools は、幅広い SPL コマンドをサポートしています。コマンドに相当する Datadog の機能がない場合、翻訳ツールはクエリを可能な限り変換し、サポートされていないコマンドにフラグを立てます。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/logs/explorer/search_syntax/
[2]: https://app.datadoghq.com/logs/query-translator/translator
[3]: https://app.datadoghq.com/logs/batch-migration
[4]: /ja/ddsql_editor/
[5]: /ja/account_management/rbac/permissions/
[6]: /ja/logs/explorer/
[7]: /ja/monitors/types/log/
[8]: /ja/dashboards/
[9]: /ja/standard-attributes/
[10]: /ja/logs/log_configuration/processors/
[11]: /ja/logs/log_configuration/indexes/
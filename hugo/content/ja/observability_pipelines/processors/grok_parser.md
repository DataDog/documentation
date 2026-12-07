---
description: Grok Parser プロセッサを使用して、カスタムログや標準外のログを構造化するための解析ルールを生成する方法を学びます。
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/otel-ai-observability-pipelines-clickhouse/
  tag: ブログ
  text: Observability Pipelines を使用して、AI アプリから ClickHouse および Datadog へ OTel データをルーティングする
- link: https://www.datadoghq.com/blog/observability-pipelines-mssp
  tag: ブログ
  text: Datadog Observability Pipelines を使用して、MSSP 向けのログ収集と集約を簡素化する
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Grok Parser プロセッサ
---
{{< product-availability >}}

{{< callout url="#" btn_hidden="true" header="プレビューへの参加" >}}
ルールごとのフィルターと AI 生成の解析ルールはプレビュー版です。アクセスをリクエストするには、アカウントマネージャーにお問い合わせください。
{{< /callout >}}

## 概要 {#overview}

カスタムアプリケーションのログや標準外のログは、構造化された形式に解析するのが難しい場合があります。この問題を解決するには、Grok Parser プロセッサを使用して AI で解析ルールを生成するか、ベンダー固有の形式 (Apache、Airflow、MySQL など) にライブラリルールを適用するか、独自の解析ルールを作成します。次に、サンプルデータでルールをテストして構文を検証し、解析されたログ出力をプレビューします。

**注記**: 
- 解析するフィールドごとに、個別の Grok Parser を作成する必要があります。
- ログは最初に一致したルールでのみ解析されるため、[ルールの順序が重要です](#order-of-custom-rules)。
- Worker のバージョンが 2.17 より古い場合、プロセッサでログを解析するには、ログに `source` または `ddsource` フィールドと `message` フィールドが含まれている必要があります。

## セットアップ {#setup}

Grok Parser プロセッサは、次の処理を行います。

1. プロセッサレベルのフィルタークエリを使用して、どのログをパーサーに送信するかを決定します。
1. ログの解析対象となる指定フィールドを特定します。
1. ルールレベルのフィルタークエリを使用して、ログに一致する最初の解析ルールを適用します。
1. 指定されたログフィールドをルールの出力で上書きし、そのログをパイプラインの次のステップに送信します。

{{< img src="observability_pipelines/processors/grok_parser_setup.png" alt="フィルタークエリと解析対象フィールドの設定が表示されている Grok Parser プロセッサパネル。" style="width:50%;" >}}

Grok Parser プロセッサを設定するには: 

1. プロセッサレベルのフィルタークエリを定義します。このフィルタークエリに一致するログのみがパーサーに送信されます。プロセッサによって解析されたかどうかにかかわらず、すべてのログがパイプラインの次のステップに送信されます。クエリの作成方法については、[Logs Search Syntax][3] を参照してください。
1. 解析対象のログフィールドを入力します。例えば、`logmessage`と入力した場合、`logmessage`属性の内容が解析されます。フィールドが指定されていない場合、デフォルトのフィールドとして`message`が使用されます。
1. {{< ui >}}Enable Library Rules{{< /ui >}}をオフに切り替えると、すべてのライブラリ解析ルールが無効になります。
   <br>**注記**: 
   - ライブラリルールを無効にするには、事前にカスタム解析ルールを作成する必要があります。
   - ライブラリルールはデフォルトで適用されます。カスタム解析ルールを使用している場合にのみ、ライブラリルールを無効にします。
1. {{< ui >}}View Library Rules{{< /ui >}}をクリックすると、インテグレーション用のプリセットルールをプレビューできます。すぐに使える解析ルールを、お使いのログサンプルでテストできます。詳細については、[ライブラリルール](#library-rules)を参照してください。

### AI 生成またはカスタム解析ルールの作成 {#create-an-ai-generated-or-custom-parsing-rule}

AI 支援またはカスタムの解析ルールを設定するには、Grok Parser プロセッサの {{< ui >}}Create Parsing Rules{{< /ui >}} をクリックします。

1. 解析ルールの名前を入力します。
1. このルールを適用するログを定義するためのフィルタークエリを入力します。Grok Parser は、ログがルールごとのフィルタークエリに一致する場合にのみルールを実行するため、ログ形式ごとに異なる解析ルールを適用できます。クエリの作成方法については、[Logs Search Syntax][3] を参照してください。
1. 解析するログサンプルを入力します。サンプルは Live Capture からコピーするか、別のソースから貼り付けることができます。
1. (プレビュー) {{< ui >}}Generate New Rule{{< /ui >}} をクリックすると、サンプルログに基づいて AI が新しい解析ルールを生成します。それ以外の場合は、[ルールを手動で作成する](#manually-write-rules)を参照して、独自のルールを作成します。
    1. {{< ui >}}Preview Changes{{< /ui >}}パネルで解析されたログを確認します。
    1. {{< ui >}}Generate New Rule{{< /ui >}} をクリックして AI ルールジェネレーターを再実行するか、ログが正しく解析されるようにルールを手動で更新します。解析ルールの作成に関する詳細については、[解析][1] を参照してください。
    <br>**注記**: 
        - AI ルールジェネレーターを再実行すると、新しいルールが作成されます。不要な場合は、以前に AI で作成されたルールを手動で削除する必要があります。
        - AI ルールジェネレーターは、サンプルごとに最大 3 回まで実行できます。
    1. ステップ 4 を繰り返して、追加のサンプルログに基づいたルールを作成します。ルールの順序によってどのルールでログを解析するかが決まる仕組みについては、[カスタムルールの順序](#order-of-custom-rules)を参照してください。
1. ルールを追加した後、{{< ui >}}reference a library rule{{< /ui >}}ドロップダウンメニューからライブラリルールを選択して、ライブラリルールを追加できます。複数のライブラリルールを追加できます。詳細については、[ライブラリルール](#library-rules)を参照してください。
1. ヘルパールールを追加する場合は、{{< ui >}}Advanced Settings{{< /ui >}}をクリックします。詳細については、[共通パターンを再利用するためのヘルパールールの使用][2]を参照してください。
1. {{< ui >}}Create Rule{{< /ui >}}をクリックします。

{{< img src="observability_pipelines/processors/grok_parser_create_rule.png" alt="Grok Parser プロセッサの [Create Parsing Rule](解析ルールの作成) モーダル。" style="width:50%;" >}}

ログがパーサーに送信されたものの、どのルールでも解析されなかった場合、Worker は「`The parser failed to apply rule`」というエラーを含むログを生成します。

#### カスタムルールの順序{#order-of-custom-rules}

Grok Parser プロセッサに複数のカスタムルールがある場合、ログは、そのログがクエリに一致する最初のルールによって解析され、その後パイプラインの次のステップに送信されます。プロセッサは、そのログを後続のルールと照合しようとはしません。したがって、ログが複数のルールに一致する可能性がある場合は、ルールの順序が重要になります。ルールを並べ替えるには、ドラッグ＆ドロップで目的の順序に移動します。

##### 例{#example}

以下の解析ルールを持つパーサーを検討します。

1. Rule Example 1
1. Rule Example 2
1. Rule Example 3

パーサーに送信されたログが 3 つのルールのクエリすべてに一致する場合、そのログは Rule Example 1 _のみ_で解析されます。Rule Example 1 が Rule Example 2 と Rule Example 3 より前にリストされているためです。

{{< img src="observability_pipelines/processors/grok_parser_rule_order.png" alt="Grok Parser プロセッサで順にリストされた 3 つの解析ルール。" style="width:50%;" >}}

#### ルールを手動で作成する{#manually-write-rules}

解析ルールを手動で作成するには、{{< ui >}}Create Parsing Rule{{< /ui >}}モーダルで以下を行います。

1. {{< ui >}}write rules manually{{< /ui >}}をクリックします。
1. ログを解析するためのルールを入力します。Datadog Grok パターンを使用した解析ルールの記述に関する詳細については、[解析][1] を参照してください。**注**: `url`、`useragent`、および `csv` フィルターは使用できません。
1. {{< ui >}}Preview Changes{{< /ui >}}パネルで解析されたログを確認し、ログが期待どおりに解析されるまでルールを更新します。
1. 別のルールを手動で記述するには、{{< ui >}}Add rule{{< /ui >}}をクリックします。

### ライブラリルール{#library-rules}

ログがパーサーに送信されると、`source`または`ddsource`フィールドが存在する場合、ライブラリルールが自動的にログに適用されます。例えば、ログに `source:mysql` が含まれている場合、パーサーはそのログに MySQL のライブラリルールを適用します。Grok Parser プロセッサで {{< ui >}}View Library Rules{{< /ui >}} をクリックすると、利用可能なすべてのライブラリルールを閲覧できます。ライブラリルールの一覧を検索し、任意のルールをクリックすると、そのルールがログにどのように適用されるかをプレビューできます。

カスタムルールを作成する際に、ライブラリルールを追加することもできます。詳細については、[AI支援による解析ルールまたはカスタム解析ルールの作成](#create-an-ai-assisted-or-custom-parsing-rule)を参照してください。

## ヘルス指標 {#health-metrics}

すべてのプロセッサから出力される[コンポーネント指標][4]および[プロセッサバッファ指標][5]については、[パイプライン使用状況指標][6]のドキュメントを参照してください。Parse プロセッサの指標を基準にフィルタリングまたはグループ化するには、タグ `component_type:parse` を使用します。

[1]: /ja/logs/log_configuration/parsing/
[2]: /ja/logs/log_configuration/parsing/?tab=matchers#using-helper-rules-to-reuse-common-patterns
[3]: /ja/observability_pipelines/search_syntax/logs/
[4]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[5]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#processor-buffer-metrics
[6]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
---
further_reading:
- link: /security/code_security/
  tag: ドキュメント
  text: Code Security の詳細はこちら
- link: /tests/explorer/
  tag: ドキュメント
  text: Test Optimization の詳細はこちら
title: Code Insights
type: documentation
---
## 概要 {#overview}

**Code Insights** は、[Code Security][2] によって報告された、コードベースに関連するコードおよびライブラリの脆弱性について通知します。

この拡張機能は、コード内の脆弱性を色付きの波線で示します。詳細を確認するには、その行にカーソルを合わせます。

{{< img src="/ide_plugins/vscode/code-insights-inline-hover.mp4" alt="インラインコードインサイトへのカーソル合わせ" style="width:100%" video=true >}}

Datadog サイドバーの [**Code Insights**] ビューには、リポジトリで見つかったすべての問題が一覧表示されます。項目を選択して、詳細なインサイトを表示します。リンクを使用して、関連するソースコードまたは Datadog のインサイトを開きます。

Code Insights は、種類、ファイル、優先度、またはサービスごとにグループ化できます。個別の Code Insights を無視したり、フィルターを設定して関心のあるものだけを表示したりすることもできます。

{{< img src="/ide_plugins/vscode/code-insights-2.png" alt="Code Insights ビュー" style="width:100%;" >}}

アクティブなエディターで開いているファイル固有のインサイトについては、IDE のファイルエクスプローラーにある [**File Insights**](ファイルインサイト) ビューを確認します。このビューには、[Code Security][4] によってファイル内で検出された問題も一覧表示されます。

{{< img src="/ide_plugins/vscode/file_insights_view.mp4" alt="[File Insights] ビュー" style="width:100%" video=true >}}

Code Insights には、[Test Optimization][3] によって検出された不安定なテストも表示されます。このインサイトタイプは限定的なサポートとなっています。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: /ja/security/code_security/
[3]: /ja/tests/explorer/
[4]: /ja/ide_plugins/vscode/code_security/
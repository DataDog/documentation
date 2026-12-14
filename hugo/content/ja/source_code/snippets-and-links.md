---
aliases:
- /ja/source_code/features/
description: Datadog 製品全体にわたるスタックトレース、プロファイル、テスト実行、コード検出結果から、インラインコードスニペットやソースコードへのリンクを表示します。
further_reading:
- link: /tracing/error_tracking/
  tag: ドキュメント
  text: Error Tracking for Backend Services について学ぶ
- link: /logs/error_tracking/
  tag: ドキュメント
  text: Error Tracking for Logs について学ぶ
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: ドキュメント
  text: Error Tracking for RUM について学ぶ
- link: /profiler/
  tag: ドキュメント
  text: Continuous Profiler について学ぶ
- link: /serverless/aws_lambda/configuration/?tab=datadogcli#link-errors-to-your-source-code
  tag: ドキュメント
  text: Serverless Monitoring について学ぶ
- link: /tests/developer_workflows/
  tag: ドキュメント
  text: Test Optimization について学ぶ
- link: /security/code_security/
  tag: ドキュメント
  text: Code Security について学ぶ
- link: /security/application_security/
  tag: ドキュメント
  text: Application Security Monitoring について学ぶ
- link: /dynamic_instrumentation/
  tag: ドキュメント
  text: Dynamic Instrumentation について学ぶ
- link: https://www.datadoghq.com/blog/live-debugging/
  tag: ブログ
  text: Datadog Live Debugging で本番環境のバグを効率的に修正する
title: コードスニペットとコンテキストリンク
---
コードスニペットとコンテキストリンクを使用すると、Datadog で表示されている内容と、その背後にあるソースコードを関連付けることができます。

- **コードスニペット**は、関連するコード行を Datadog 内でインライン表示するため、ページを離れることなくコードを確認できます。
- **コンテキストリンク**を使用すると、Datadog 内のスタックフレーム、フレイムグラフ、テスト実行、またはコード検出結果から、リポジトリ内のファイル、Git blame、またはコミットへ移動できます。

例えば、[Error Tracking][9] では、スタックトレース内のコードスニペットをプレビューしたり、フレーム上の {{< ui >}}View{{< /ui >}} をクリックしてリポジトリ内のファイルを開いたりできます。

コードスニペットとコンテキストリンクを使用するには、Git リポジトリを [ソースコード管理プロバイダーのインテグレーション][10] に接続します。ほとんどの製品では、データに Git 情報を添付する必要もあります。例えば、APM ベースの製品では [サービスマッピング][11] を使用し、RUM では Git メタデータと共にアップロードされたソースマップを使用します。

## 製品別のコードスニペットとコンテキストリンクの表示 {#view-code-snippets-and-context-links-by-product}

製品を選択して、コードスニペットとコンテキストリンクを表示する方法を確認します。

{{< tabs >}}
{{% tab "App and API Protection Monitoring" %}}

[App and API Protection Monitoring][102] では、セキュリティシグナルに関連付けられたスタックトレース内のエラーから、そのソースリポジトリへのリンクを確認できます。

1. [{{< ui >}}Security{{< /ui >}} > {{< ui >}}App and API Protection{{< /ui >}}][101] に移動し、セキュリティシグナルを選択します。
2. {{< ui >}}Related Signals{{< /ui >}}タブの{{< ui >}}Traces{{< /ui >}}セクションまでスクロールし、関連付けられたスタックトレースをクリックします。
3. ソースコード管理統合を使用している場合は、スタックフレーム上の{{< ui >}}Connect to preview{{< /ui >}}をクリックします。スタックトレース内で直接インラインコードスニペットを確認できます。それ以外の場合は、フレームの右側にある{{< ui >}}View{{< /ui >}}ボタンをクリックするか、{{< ui >}}View file{{< /ui >}}、{{< ui >}}View Git blame{{< /ui >}}、または{{< ui >}}View commit{{< /ui >}}を選択して、ソースコード管理ツールにリダイレクトすることができます。

{{< img src="source_code_integration/asm-signal-trace-blur.png" alt="App and API Protection Monitoring から GitHub へのリンク" style="width:100%;">}}

[101]: https://app.datadoghq.com/security/appsec
[102]: /ja/security/application_security/

{{% /tab %}}
{{% tab "Code Security" %}}

[Code Security][102] では、失敗した静的解析およびソフトウェア構成解析スキャンから、そのソースリポジトリへのリンクを確認できます。

1. [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Code Security{{< /ui >}}][101] に移動し、リポジトリを選択します。
2. {{< ui >}}Code Vulnerabilities{{< /ui >}}または{{< ui >}}Code Quality{{< /ui >}}ビューで、コードの脆弱性または違反をクリックします。{{< ui >}}Details{{< /ui >}}セクションで、ソースコード管理統合を使用している場合は、{{< ui >}}Connect to preview{{< /ui >}}をクリックします。脆弱性や違反を引き起こしたコードの正確な行を強調表示するインラインコードスニペットを確認できます。それ以外の場合は、フレームの右側にある{{< ui >}}View{{< /ui >}}ボタンをクリックするか、{{< ui >}}View file{{< /ui >}}、{{< ui >}}View Git blame{{< /ui >}}、または{{< ui >}}View commit{{< /ui >}}を選択して、ソースコード管理ツールにリダイレクトすることができます。

{{< img src="source_code_integration/code-analysis-scan.png" alt="Code Security のコード脆弱性ビューから GitHub へのリンク" style="width:100%;">}}

詳細については、[Code Security ドキュメント][102]を参照してください。

[101]: https://app.datadoghq.com/ci/code-analysis
[102]: /ja/security/code_security/

{{% /tab %}}
{{% tab "Continuous Profiler" %}}

[Continuous Profiler][1] のフレイムグラフで、ソースコードのプレビューを直接確認できます。

1. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Profiles{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][2] に移動します。
2. 調査するサービスを選択します。
3. フレイムグラフ内のメソッドにカーソルを合わせます。
4. `Opt` (macOS の場合)または `Ctrl` (その他のオペレーティングシステムの場合)を押してツールチップを固定し、その内容を操作できるようにします。
5. プロンプトが表示されたら、{{< ui >}}Connect to preview{{< /ui >}}をクリックします。リポジトリに対して初めてこれを行う場合、Datadog アプリケーションを {{< ui >}}Authorize{{< /ui >}} するために、ソースコード管理プロバイダーにリダイレクトされることがあります。
6. 承認後、ツールチップにソースコードのプレビューが表示されます。
7. ツールチップ内のファイルリンクをクリックして、リポジトリ内のソースコードファイル全体を開きます。

{{< img src="source_code_integration/profiler-source-code-preview-2.png" alt="Continuous Profiler でのソースコードプレビュー" style="width:100%;">}}

[1]: /ja/profiler/
[2]: https://app.datadoghq.com/profiling/explorer
{{% /tab %}}
{{% tab "Dynamic Instrumentation" %}}

[Dynamic Instrumentation][102] では、インストルメンテーション(動的ログ、メトリクス、スパン、またはスパンタグ)の作成や編集時に、ソースコードファイル全体を確認できます。

### 新しいインストルメンテーションの作成 {#create-new-instrumentation}

1. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Dynamic Instrumentation{{< /ui >}}][101] に移動します。
2. {{< ui >}}Create New Instrumentation{{< /ui >}}を選択し、インストルメント化するサービスを選びます。
3. ソースコードのファイル名またはメソッドを検索して選択します。

### インストルメンテーションの表示または編集 {#view-or-edit-instrumentation}

1. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Dynamic Instrumentation{{< /ui >}}][101] に移動します。
2. リストから既存のインストルメンテーションを選択し、{{< ui >}}View Events{{< /ui >}}をクリックします。
3. インストルメンテーションカードを選択して、ソースコード内の場所を表示します。

{{< img src="source_code_integration/dynamic-instrumentation-create-new.png" alt="新しいインストルメンテーションの作成中に Dynamic Instrumentation で表示されるソースコードファイル" style="width:100%;">}}

詳細については、[Dynamic Instrumentation ドキュメント][102]を参照してください。

[101]: https://app.datadoghq.com/dynamic-instrumentation/events
[102]: /ja/dynamic_instrumentation/

{{% /tab %}}
{{% tab "Error Tracking" %}}
[Error Tracking][1] では、スタックフレームからソースリポジトリへのリンクを確認できます。

1. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Error Tracking{{< /ui >}}][2] に移動します。
2. イシューをクリックします。右側に{{< ui >}}Issue Details{{< /ui >}}パネルが表示されます。
3. {{< ui >}}Latest Event{{< /ui >}}の下で、ソースコード管理統合を使用している場合は、スタックフレーム上の{{< ui >}}Connect to preview{{< /ui >}}をクリックします。スタックトレース内で直接インラインコードスニペットを確認できます。それ以外の場合は、フレームの右側にある{{< ui >}}View{{< /ui >}}ボタンをクリックするか、{{< ui >}}View file{{< /ui >}}、{{< ui >}}View Git blame{{< /ui >}}、または{{< ui >}}View commit{{< /ui >}}を選択して、ソースコード管理ツールにリダイレクトすることができます。

{{< img src="source_code_integration/error-tracking-panel-full.png" alt="Error Tracking のエラースタックトレースの右側にある、3 つのオプション(ファイルの表示、blame の表示、コミットの表示)を備えたリポジトリ表示ボタンと、スタックトレース内のインラインコードスニペット" style="width:100%;">}}

[1]: /ja/tracing/error_tracking/
[2]: https://app.datadoghq.com/apm/error-tracking

{{% /tab %}}
{{% tab "RUM" %}}

[Error Tracking for RUM][1] では、スタックフレームからソースリポジトリへのリンクを確認できます。

ソースコード統合は、Git メタデータを含むソースマップまたはデバッグシンボルがアップロードされている場合、以下の RUM プラットフォームでサポートされています。

- **Browser**: [`datadog-ci sourcemaps upload`][4] コマンドを使用して、Git 情報を含む [JavaScript ソースマップ][3] をアップロードする必要があります
- **React Native**: [ソースマップおよびデバッグシンボル][5] を Git 情報とともにアップロードする必要があります。
- **Android**: [Proguard マッピングファイル][6] を Git 情報とともにアップロードする必要があります。
- **Electron**: [ソースマップ][7] を Git 情報とともにアップロードする必要があります。

**注**: iOS RUM エラーでは、ソースコード統合はサポートされていません。

1. [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Error Tracking{{< /ui >}}][2] に移動します。
2. イシューをクリックします。右側に {{< ui >}}Issue Details{{< /ui >}} パネルが表示されます。
3. ソースコード管理連携を使用している場合は、{{< ui >}}Latest Available Errors{{< /ui >}} またはエラーサンプルの下にあるスタックフレームの {{< ui >}}Connect to preview{{< /ui >}} をクリックします。スタックトレース内で直接インラインコードスニペットを確認できます。それ以外の場合は、フレームの右側にある {{< ui >}}View{{< /ui >}} ボタンをクリックするか、{{< ui >}}View file{{< /ui >}}、{{< ui >}}View Git blame{{< /ui >}}、または {{< ui >}}View commit{{< /ui >}} を選択すると、ソースコード管理ツールに移動できます。

{{< img src="source_code_integration/error-tracking-panel-full.png" alt="Error Tracking の RUM エラースタックトレースの右側に表示される、ファイル、blame、コミットの表示オプションを備えたリポジトリ表示ボタンとインラインコードスニペット" style="width:100%;">}}

[1]: /ja/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[2]: https://app.datadoghq.com/rum/error-tracking
[3]: /ja/real_user_monitoring/guide/upload-javascript-source-maps/
[4]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/sourcemaps#link-errors-with-your-source-code
[5]: /ja/real_user_monitoring/application_monitoring/react_native/error_tracking/#get-deobfuscated-stack-traces
[6]: /ja/error_tracking/frontend/mobile/android/
[7]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=electron#upload-source-maps

{{% /tab %}}
{{% tab "Serverless Monitoring" %}}

[Serverless Monitoring][102] では、Lambda 関数に関連付けられたスタックトレース内のエラーから、そのソースリポジトリへのリンクを確認できます。

1. [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Serverless{{< /ui >}}][101] に移動し、{{< ui >}}AWS{{< /ui >}} タブをクリックします。
2. Lambda 関数をクリックし、関連するスタックトレースがある呼び出しの {{< ui >}}Open Trace{{< /ui >}} ボタンをクリックします。
3. ソースコード管理連携を使用している場合は、スタックフレームの {{< ui >}}Connect to preview{{< /ui >}} をクリックします。スタックトレース内で直接インラインコードスニペットを確認できます。それ以外の場合は、フレームの右側にある {{< ui >}}View{{< /ui >}} ボタンをクリックするか、{{< ui >}}View file{{< /ui >}}、{{< ui >}}View Git blame{{< /ui >}}、または {{< ui >}}View commit{{< /ui >}} を選択すると、ソースコード管理ツールに移動できます。

{{< img src="source_code_integration/serverless-aws-function-errors.mp4" alt="Serverless Monitoring から GitHub へのリンク" video="true" >}}

[101]: https://app.datadoghq.com/functions?cloud=aws&entity_view=lambda_functions
[102]: /ja/serverless/

{{% /tab %}}
{{% tab "Test Optimization" %}}

[Test Optimization][103] では、失敗したテスト実行からソースリポジトリへのリンクを確認できます。

1. [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][101] に移動し、失敗したテスト実行を選択します。
2. ソースコード管理連携を使用している場合は、スタックフレームの {{< ui >}}Connect to preview{{< /ui >}} をクリックします。スタックトレース内で直接インラインコードスニペットを確認できます。それ以外の場合は、フレームの右側にある {{< ui >}}View{{< /ui >}} ボタンをクリックするか、{{< ui >}}View file{{< /ui >}}、{{< ui >}}View Git blame{{< /ui >}}、または {{< ui >}}View commit{{< /ui >}} を選択すると、ソースコード管理ツールに移動できます。

{{< img src="source_code_integration/test_run_blurred.png" alt="CI Visibility Explorer から GitHub へのリンク" style="width:100%;">}}

詳細については、[Enhancing Developer Workflows with Datadog][102] を参照してください。

[101]: https://app.datadoghq.com/ci/test-runs
[102]: /ja/tests/developer_workflows/#open-tests-in-github-and-your-ide
[103]: /ja/tests/

{{% /tab %}}
{{< /tabs >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[9]: /ja/error_tracking/
[10]: /ja/source_code/source-code-management/
[11]: /ja/source_code/service-mapping/
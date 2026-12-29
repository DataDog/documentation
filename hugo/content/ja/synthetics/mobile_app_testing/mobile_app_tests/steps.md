---
aliases:
- /ja/mobile_testing/mobile_app_tests/steps
- /ja/mobile_app_testing/mobile_app_tests/steps
- /ja/synthetics/mobile_app_testing/mobile_app_tests/webview/
description: モバイルテストのレコーディングで、ステップを自動的に記録および手動で設定する方法を学びます。
further_reading:
- link: /synthetics/mobile_app_testing/
  tag: ドキュメント
  text: Synthetic モバイルテストについて学ぶ
- link: /synthetics/mobile_app_testing/mobile_app_tests/advanced_options
  tag: ドキュメント
  text: モバイルテストの高度なオプションについて学ぶ
title: モバイルアプリのテストステップ
---
## 概要 {#overview}

ステップは、テストで実行したい個別に記録された操作やアサーションを表します。ステップを定義するには、{{< ui >}}Start Recording{{< /ui >}} をクリックして通常どおりデバイスを操作するか、{{< ui >}}Assertion{{< /ui >}} または {{< ui >}}Interaction{{< /ui >}} をクリックして手動でステップを作成します。

## デバイスを起動する {#launch-a-device}

レコーディングを開始してステップを追加するには、ドロップダウンメニューからモバイルアプリテストを開始するデバイスを選択し、{{< ui >}}Launch Device{{< /ui >}} をクリックします。

{{< img src="mobile_app_testing/launch_device.png" alt="モバイルテストを実行するデバイスの選択" style="width:60%" >}}

テストの待ち時間を短縮するには、利用可能なデバイスが最も多い {{< ui >}}Show only available devices. Available devices load faster{{< /ui >}} を選択します。

### 通知 {#notifications}

{{< ui >}}Launch a device to start recording{{< /ui >}} モーダル内の緑色の {{< ui >}}Device Connection Notification{{< /ui >}} ボタンをクリックすると、デバイスの準備ができたときや、操作がないためにデバイスがタイムアウトしそうなときに通知を受け取れます。

## 自動的に記録されたステップ {#automatically-recorded-steps}

{{< ui >}}Start Recording{{< /ui >}} をクリックすると、Datadog はデバイスに対する操作を自動的に記録し、左側のステップリストに表示します。

レコーディングを停止するには、{{< ui >}}Stop Recording{{< /ui >}} をクリックします。

### WebView 内のステップを記録する {#record-steps-inside-webviews}

一部のモバイルアプリは、アプリ内の購入手続き画面、ログインページ、ヘルプセンターなどの Web コンテンツを WebView に埋め込んでいます。WebView モードを使用すると、ネイティブ UI 要素に加えて、これらの WebView 内の要素に対する操作やアサーションを記録できます。

iOS 16.4 以降を実行しているデバイスでは、アプリが WebView に `isInspectable = true` を設定している場合にのみ、レコーダーは WebView を安定して検出できます。詳細については、Apple の[アプリ内コンテンツの検査を有効にする方法][14]に関するドキュメントを参照してください。

WebView でステップを記録するには: 

1. WebView ページを含むアプリのテストの記録を開始します。
2. レコーダーが WebView を検出すると、トグルが表示されます。{{< ui >}}Webview mode{{< /ui >}} をクリックします。
3. ブラウザテストの場合と同じ方法でステップを記録します。
4. WebView のステップの記録が完了したら、{{< ui >}}Native mode{{< /ui >}} をクリックします。

WebView モードで記録されたステップには、ステップリストで {{< ui >}}WebView{{< /ui >}} タグが表示されます。

{{< img src="mobile_app_testing/test_steps/webview.mp4" alt="ユーザーが WebView を開き、WebView モードに切り替えて、その中でステップを記録するモバイルアプリの記録" video=true >}}

## 手動で追加されたステップ {#manually-added-steps}

デバイスを直接操作してステップを自動的に作成するだけでなく、手動でステップを作成することもできます ([要素インスペクター](#element-inspector)、[アサーション](#assertion)、[インタラクション](#interaction) を使用)。また、以前に記録されたステップをクリックしてステップを更新したり、ステップリスト内で上下にドラッグして [ステップを並べ替え](#manage-step-order) たりすることもできます。

### 要素インスペクター {#element-inspector}

要素インスペクターを使用すると、要素階層を視覚化し、属性をコピーし、要素を対象にして XML を使用したインタラクションステップを生成できます。

この機能を使用するには、テストレコーダーに移動してデバイスを起動し、{{< ui >}}Element Inspector{{< /ui >}} ボタンをクリックします。要素インスペクターを使用して、次のことを行います。

- **要素ツリーを視覚化する**: アプリケーション内の要素の完全な階層を表示し、明確で構造化された概要を確認します。
- **属性をコピーする**: 要素名や XPATH 値などの属性をインスペクターから直接コピーします。
- **要素を対象にする**: 要素ツリー内で要素を選択し、_タップ_ や _スクロール_ などのステップを生成します。

{{< img src="mobile_app_testing/element_inspector_3.mp4" alt="モバイルアプリテストにおける要素インスペクターを示す動画" style="width:60%; height:300px;" video="true" >}}

### アサーション {#assertion}

アサーションを使用すると、テストフローの特定のセクション内に表示される（または表示されない）コンテンツを検証できます。


{{< img src="mobile_app_testing/assertions.png" alt="モバイルテストにおけるアサーションのオプション" style="width:60%;" >}}


ステップを作成するには、アサーションタイプを選択します。

{{< tabs >}}
{{% tab "アクティブな画面上の要素をテストする" %}}

#### 要素のコンテンツをテストする {#test-an-elements-content}

このアサーションステップを作成すると、モバイルアプリテストでページ要素を選択し、特定の値が含まれているかどうかを確認できます。

{{% /tab %}}
{{% tab "アクティブな画面のコンテンツをテストする" %}}

#### アクティブな画面上に特定のテキストが存在することを確認する {#test-that-some-text-is-present-on-the-active-screen}

このアサーションステップを作成すると、モバイルアプリテストで、`Value` フィールドに指定したテキストが現在記録中のページに存在することを確認できます。

#### アクティブな画面上に特定のテキストが存在しないことを確認する {#test-that-some-text-is-not-present-on-the-active-screen}

このアサーションステップを作成すると、モバイルアプリテストで、`Value` フィールドに指定したテキストが現在記録中のページに **存在しない** ことを確認できます。

{{% /tab %}}
{{< /tabs >}}

### インタラクション {#interaction}

デバイスのアサーションに基づいてステップを自動的に記録するだけでなく、{{< ui >}}Interaction{{< /ui >}} をクリックして手動でステップを作成することもできます。

{{< img src="mobile_app_testing/test_steps/mobile_app_interaction_2.png" alt="インタラクションステップを追加するアクションタイプの選択" style="width:60%;" >}}

#### ダブルタップ {#double-tap}

モバイルアプリケーションで要素をダブルタップして操作すると、ステップが記録されます。

{{< img src="mobile_app_testing/test_steps/double_tap_2.mp4" alt="モバイルテストでのダブルタップステップの記録" style="width:60%" video=true >}}

#### デバイスを回転 {#rotate-device}

ステップに名前を追加し、{{< ui >}}Portrait{{< /ui >}} または {{< ui >}}Landscape{{< /ui >}} モードを選択します。

{{< img src="mobile_app_testing/rotate_device.png" alt="モバイルテストでのデバイス回転ステップの記録" style="width:60%" >}}

#### スクロール{#scroll}

モバイルアプリテストでは、操作が必要な要素まで自動的にスクロールします。ほとんどの場合、手動でスクロールステップを追加する必要はありません。無限スクロールなど、追加の操作をトリガーする必要がある場合は、スクロールステップを使用します。

モバイルアプリテストで垂直方向および水平方向にスクロールさせるピクセル数を指定します。

{{< img src="mobile_app_testing/scroll_step.png" alt="モバイルテスト記録でのスクロールステップ" style="width:60%;" >}}

デフォルトでは、{{< ui >}}Scroll{{< /ui >}} ステップはページ全体をスクロールします。特定の要素 (特定の `<div>` など) でスクロールする必要がある場合は、{{< ui >}}Starting Element{{< /ui >}} をクリックし、モバイルアプリテストでスクロールさせたい要素を選択します。

#### 要素までスクロール{#scroll-to-element}

このアクションを使用すると、特定の要素まで水平方向または垂直方向にスクロールできます。

{{< img src="mobile_app_testing/test_steps/scroll_to_element_3.mp4" alt="モバイルテストでの要素までのスクロールの記録" style="width:60%" video=true >}}

#### タップ{#tap}

モバイルアプリケーション上の要素をタップして操作すると、ステップが記録されます。

{{< img src="mobile_app_testing/test_steps/tap_2.mp4" alt="モバイルテストでのタップステップの記録" video=true >}}

#### テキストを入力{#type-text}

モバイルアプリケーション上のテキスト入力フィールドを操作し、名前を追加して値を設定すると、ステップが記録されます。

{{< img src="mobile_app_testing/test_steps/type_text_2.mp4" alt="モバイルテストでのテキスト入力ステップの記録" video=true >}}

手動で追加したステップで使用可能なすべての変数を表示するには、`{{` を入力フィールドに入力します。

{{< img src="mobile_app_testing/injecting_variable.png" alt="モバイルテストで変数を使用するためのテキスト入力ステップ" style="width:25%" >}}

自動的に記録されたステップで変数を使用するには、ステップ名を追加し、記録中に入力する変数の値を指定します。

#### 戻るを押す{#press-back}

モバイルアプリケーションの下にある {{< ui >}}Back{{< /ui >}} ボタンを操作すると、ステップが記録されます。Android でのみ利用可能です。

{{< img src="mobile_app_testing/test_steps/press_back_2.mp4" alt="モバイルテストで「戻るを押す」ステップを記録する" video=true >}}

#### 要素から変数を抽出する{#extract-variable-from-element}

このアクションを使用すると、要素の値を抽出して変数として保存できます。

{{< img src="/mobile_app_testing/test_steps/extract_variable_from_element_2.mp4" alt="モバイルテストで要素から変数を抽出する方法の記録" style="width:60%" video=true >}}

#### ディープリンクを開く{#open-deep-link}

ステップに名前を追加し、ディープリンクURIを入力します。

{{< img src="mobile_app_testing/open_deep_link.png" alt="モバイルテストでの [Open Deep Link](ディープリンクを開く) ステップの記録" style="width:60%" >}}

#### アプリケーションを再起動する{#restart-application}

このアクションを使用すると、アプリケーションを再起動できます。
このアクションはアプリケーションを再インストールするのではなく、アプリケーションを一度閉じてから再度起動します。

{{< img src="mobile_app_testing/test_steps/restart_application_2.mp4" alt="アプリケーションを再起動する方法の記録" style="width:60%" video=true >}}

#### 待機{#wait}

ページやページ要素の読み込みに 60 秒を超える時間がかかることがわかっている場合は、最大 300 秒の待機ステップを追加できます。

{{< img src="mobile_app_testing/wait_step.png" alt="モバイルテストでの [Wait](待機) ステップの記録" style="width:60%;" >}}

デフォルトでは、モバイルアプリのテストは、ステップまたは次のステップを実行する前に、60 秒のタイムアウトでページが完全に読み込まれるのを待機します。この追加時間は、モバイルアプリテストの記録の **すべての実行**に追加されます。

#### Wi-Fi の切り替え{#toggle-wi-fi}

このアクションを使用すると、テスト内で Wi-Fi を有効または無効にして、インターネット接続の有無にかかわらずアプリケーションがどのように動作するかを監視できます。

{{< img src="mobile_app_testing/test_steps/toggle_wifi.png" alt="Wi-Fi の切り替えインタラクションステップ" style="width:60%" >}}

#### HTTP リクエスト{#http-requests}

モバイルアプリテストの一環として、HTTP リクエストの実行、[アサーション](#add-assertions)の追加、[変数の抽出](#extract-a-variable-from-the-response)を行うことができます。[制限付きネットワーク][8]を使用している場合は、Synthetic Monitoring Mobile テストで HTTP ステップを実行できるように、必要な IP アドレス範囲が許可リストに追加されていることを確認してください。

**注**: Synthetic Monitoring Mobile テストから HTTP ステップをコピーし、Synthetic Monitoring Browser テストで再利用できます。ただし、ブラウザテストからモバイルテストへのステップのコピーはサポートされていません。

{{< img src="mobile_app_testing/test_steps/http_interaction.png" alt="モバイルアプリテストのインタラクション HTTP テストの実行" style="width:70%;" >}}

HTTP リクエストを定義するには: 

1. テストする URL を入力します。
2. 必要に応じて、以下を指定します{{< ui >}}Advanced Options{{< /ui >}}: 
   
   {{< tabs >}}

   {{% tab "リクエストオプション" %}}

   * {{< ui >}}Follow redirects{{< /ui >}}: このオプションを選択すると、HTTP テストでリクエストを実行する際に最大 10 回までリダイレクトを追跡できます。
   * {{< ui >}}Ignore server certificate error{{< /ui >}}: このオプションを選択すると、SSL 証明書の検証時にエラーが発生した場合でも、HTTP テストで接続を継続できます。
   * {{< ui >}}Request headers{{< /ui >}}: HTTP リクエストに追加するヘッダーを定義します。デフォルトのヘッダー (例: `user-agent` ヘッダー) を上書きすることもできます。
   * {{< ui >}}Cookies{{< /ui >}}: HTTP リクエストに追加する Cookie を定義します。`<COOKIE_NAME1>=<COOKIE_VALUE1>; <COOKIE_NAME2>=<COOKIE_VALUE2>`の形式を使用して、複数の Cookie を設定します。

   {{% /tab %}}

   {{% tab "認証" %}}

   * {{< ui >}}Client certificate{{< /ui >}}: クライアント証明書と関連する秘密鍵をアップロードして、mTLS 経由で認証します。
   * {{< ui >}}HTTP Basic Auth{{< /ui >}}: HTTP 基本認証の資格情報を追加します。
   * {{< ui >}}Digest Auth{{< /ui >}}: ダイジェスト認証の資格情報を追加します。
   * {{< ui >}}AWS Signature{{< /ui >}}: AWS Access Key ID と Secret Access Key を追加します。
   * {{< ui >}}NTLM{{< /ui >}}: NTLM 認証の資格情報を追加します。NTLMv2 と NTLMv1 の両方をサポートします。
   * {{< ui >}}OAuth 2.0{{< /ui >}}: 付与タイプ ({{< ui >}}Client credentials{{< /ui >}} または {{< ui >}}Resource owner password{{< /ui >}}) を選択します。

   {{% /tab %}}

   {{% tab "クエリパラメータ" %}}

   * {{< ui >}}Encode parameters{{< /ui >}}: エンコードが必要なクエリパラメータの名前と値を追加します。

   {{% /tab %}}

   {{% tab "リクエストボディ" %}}

   * {{< ui >}}Body type{{< /ui >}}: HTTP リクエストに追加するリクエストボディのタイプ (`text/plain`、`application/json`、`text/xml`、`text/html`、`application/x-www-form-urlencoded`、`GraphQL`、または `None`) を選択します。
   * {{< ui >}}Request body{{< /ui >}}: HTTP リクエストボディの内容を追加します。リクエストボディの最大サイズは 50 KB です。

   {{% /tab %}}

   {{% tab "プロキシ" %}}

   * {{< ui >}}Proxy URL{{< /ui >}}: HTTP リクエストの経由先となるプロキシの URL (`http://<YOUR_USER>:<YOUR_PWD>@<YOUR_IP>:<YOUR_PORT>`) を指定します。
   * {{< ui >}}Proxy Header{{< /ui >}}: プロキシへの HTTP リクエストに含めるヘッダーを追加します。

   {{% /tab %}}
  
   {{% tab "プライバシー" %}}

   * {{< ui >}}Do not save response body{{< /ui >}}: 実行時にレスポンスボディが保存されないようにするには、このオプションを選択します。これにより、テスト結果に機密データが表示されないようにできますが、失敗時のトラブルシューティングが困難になる可能性があります。セキュリティに関する推奨事項の詳細については、[Synthetic Monitoring Data Security][1]を参照してください。

[1]: /ja/data_security/synthetics
   {{% /tab %}}

   {{< /tabs >}}
   </br>
3. {{< ui >}}Send{{< /ui >}}をクリックして、リクエスト構成を試します。レスポンスプレビューが表示されます。

{{< img src="mobile_app_testing/test_steps/http_mobile_request.png" alt="HTTP リクエストを実行する" style="width:80%;" >}}

##### アサーションを追加{#add-assertions}

アサーションは、期待されるテスト結果を定義します。{{< ui >}}Send{{< /ui >}}をクリックすると、テストレスポンスに基づいて、`status code`、`response time`、および`header` `content-type`に対する基本的なアサーションが追加されます。モバイルアプリテストの HTTP ステップでは、アサーションはオプションです。

| タイプ            | 演算子                                                                                                               | 値のタイプ                                               |
|-----------------|------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------|
| `body`          | `contains`、`does not contain`、`is`、`is not`、<br> `matches`、`does not match`、<br> [`jsonpath`][11]、[`xpath`][12] | _文字列_ <br> _[正規表現][13]_ <br> _文字列_、_[正規表現][13]_ |
| `header`        | `contains`、`does not contain`、`is`、`is not`、<br> `matches`、`does not match`                                       | _文字列_ <br> _[正規表現][13]_                              |
| `response time` | `is less than`                                                                                                         | _整数 (ms)_                                           |
| `status code`   | `is`、`is not`                                                                                                         | _整数_                                                |

HTTP リクエストでは、次の `content-encoding` ヘッダーを使用してボディを解凍できます: `br`、`deflate`、`gzip`、および `identity`。

- テストにレスポンスボディに対するアサーションが含まれていない場合、ボディのペイロードは破棄され、Synthetics Worker によって設定されたタイムアウト制限内に、そのリクエストのレスポンス時間が返されます。

- テストにレスポンスボディに対するアサーションが含まれており、タイムアウト制限に達した場合、`Assertions on the body/response cannot be run beyond this limit` エラーが表示されます。

{{< img src="synthetics/browser_tests/assertions.png" alt="ブラウザテストの成功または失敗を判断するアサーションの定義対象" style="width:80%;" >}}

{{< ui >}}New Assertion{{< /ui >}}をクリックするか、レスポンスプレビューを直接クリックすることで、ステップごとに最大 20 個のアサーションを作成できます。

##### レスポンスから変数を抽出する{#extract-a-variable-from-the-response}

必要に応じて、HTTP リクエストのレスポンスヘッダーまたはレスポンスボディを解析して、レスポンスから変数を抽出します。変数の値は、HTTP リクエストステップが実行されるたびに更新されます。作成した変数は、ブラウザテストの[以降のステップ](#use-variables)で使用できます。

変数の解析を開始するには、{{< ui >}}Extract a variable from response content{{< /ui >}}をクリックします。

1. **変数名**を入力します。変数名には、英大文字、数字、アンダースコアのみを使用でき、3 文字以上である必要があります。
2. 変数をレスポンスヘッダーから抽出するか、レスポンスボディから抽出するかを決定します。

   * **レスポンスヘッダー**から値を抽出します: HTTP リクエストの完全なレスポンスヘッダーを変数値として使用するか、[`regex`][13]で解析します。
   * **レスポンス本文**から値を抽出: HTTP リクエストのレスポンス本文全体を変数の値として使用するか、[`regex`][13]、[`JSONPath`][11]、または [`XPath`][12] で解析します。

{{< img src="synthetics/browser_tests/extracted_variable.png" alt="レスポンスから抽出された変数" style="width:80%;" >}}

</br>

テストステップの追加設定の詳細については、[モバイルアプリテストステップの高度なオプション][4]を参照してください。

### サブテスト{#subtests}

モバイルアプリテストを他のモバイルアプリテスト内で実行し、既存のワークフローを最大2レベルのネストまで再利用できます。

既存のモバイルアプリテストをサブテストとして使用するには、{{< ui >}}Subtest{{< /ui >}}をクリックし、ドロップダウンメニューからモバイルアプリテストを選択して、{{< ui >}}Add Subtest{{< /ui >}}をクリックします。

{{< img src="mobile_app_testing/example_subtest.png" alt="サブテストとして追加するモバイルテストの選択" style="width:60%" >}}

親テストでサブテストの変数を上書きするには、親テストレベルで作成された変数が、サブテストに存在する変数と同じ名前であることを確認してください。変数は常に、最初に割り当てられた値を使用します。

サブテストの高度なオプションの詳細については、[モバイルアプリテストステップの高度なオプション][5]を参照してください。

サブテストを独立して実行することに意味がない場合は、一時停止することができます。テストは引き続き親テストの一部として呼び出されますが、個別には実行されません。詳細については、[テストスイート全体でのブラウザテストジャーニーの再利用][6]を参照してください。

#### ステップのプレビュー {#step-preview}

モバイルテストにサブテストを追加する際、{{< ui >}}steps{{< /ui >}}ドロップダウンをクリックすると、サブテスト内の各ステップのプレビューが表示されます: 

{{< img src="mobile_app_testing/test_steps/subtest_mobile_preview_steps.png" alt="サブテストの追加と、既存のサブテストの選択またはステップからの抽出" style="width:60%" >}}

モバイルテストにサブテストを追加した後、そのサブテストをクリックすると、サブテスト内の各ステップの別のプレビューが表示されます: 

{{< img src="mobile_app_testing/test_steps/subtest_preview_steps_click.png" alt="サブテストの選択時に表示されるステップのプレビュー" style="width:60%" >}}

## 変数 {#variables}

{{% synthetics-variables %}}

**注**: サブテストを別のテストにインポートすると、サブテストで定義された変数はすべてメインテストに継承されます。
これらの変数を上書きするには、サブテスト内の変数と同じ名前の変数を親テストで作成します。

### グローバル変数の使用 {#use-global-variables}

[{{< ui >}}Settings{{< /ui >}}で定義されたグローバル変数][4]は、モバイルアプリテストの詳細の{{< ui >}}Advanced Options{{< /ui >}}や、ローカル変数を定義するためのテスト記録で使用できます。利用可能な変数の一覧を表示するには、目的のフィールドに`{{`と入力します。

記録を開始する前に、ユーザーのジャーニーで使用する変数を必ず定義してください。

記録中に、利用可能な変数をテストステップに直接挿入できます。

## ステップの順序の管理 {#manage-step-order}

個々のステップをドラッグ＆ドロップして手動で並べ替える代わりに、記録中の特定の段階でテストステップにカーソルを設定し、追加のステップを挿入できます。

1. 記録された 2 つのテストステップの間にカーソルを合わせ、{{< ui >}}Add Steps here{{< /ui >}}をクリックします。テストステップの上に青い線が表示されます。
2. 追加の[テストステップ](#automatically-recorded-steps)を記録するか、[手動でステップ](#manually-added-steps)を追加します。
3. テストステップの上へのステップの追加が完了したら、{{< ui >}}Clear{{< /ui >}}をクリックして終了します。

{{< img src="mobile_app_testing/test_steps/manage_step_order_2.mp4" alt="テストステップへのカーソル設定による、そのステップの前へのステップの追加" video=true >}}

## レコーディングの編集 {#edit-a-recording}

保存済みのモバイルレコーディングを編集するには、次の操作を行います: 

- [Synthetic Monitoring > Tests.][7]に移動します。
- 以前に保存したモバイルテストをクリックします。
- 左側のパネルにあるビデオアイコンをクリックし、[edit recording](レコーディングを編集)をクリックします。
- 削除またはリプレイするステップを1つまたは複数選択し、{{< ui >}}Save & Quit{{< /ui >}}をクリックします。

{{< img src="mobile_app_testing/test_steps/edit_recording_2.png" alt="モバイルレコーディングの編集と複数選択機能の使用" width="70%" >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/mobile_app_testing/mobile_app_tests/#variables
[2]: /ja/synthetics/settings/#global-variables
[3]: /ja/synthetics/guide/browser-tests-totp/
[4]: /ja/mobile_app_testing/mobile_app_tests/advanced_options
[5]: /ja/mobile_app_testing/mobile_app_tests/advanced_options#subtests
[6]: /ja/synthetics/guide/reusing-browser-test-journeys/
[7]: https://app.datadoghq.com/synthetics/tests
[8]: /ja/synthetics/mobile_app_testing/mobile_app_tests/restricted_networks/
[11]: https://restfulapi.net/json-jsonpath/
[12]: https://www.w3schools.com/xml/xpath_syntax.asp
[13]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions
[14]: https://developer.apple.com/documentation/safari-developer-tools/enabling-inspecting-content-in-your-apps
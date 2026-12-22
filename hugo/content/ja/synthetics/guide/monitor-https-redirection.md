---
further_reading:
- link: /synthetics/api_tests/http_tests
  tag: ドキュメント
  text: HTTP テストの作成
title: HTTP リクエストの HTTPS へのリダイレクトの監視
---
## 概要 {#overview}

HTTP トラフィックが HTTPS にリダイレクトされていることを監視することは、ユーザーと API エンドポイントやアプリケーションとの接続が暗号化されていることを確認するうえで不可欠です。

### HTTPS リダイレクトの監視 {#monitor-your-https-redirection}

設定に応じて、生成された {{< ui >}}Response Preview{{< /ui >}} タブの [Headers](ヘッダー) で `location` として、または {{< ui >}}Body{{< /ui >}} で `"https:"===window.location.protocol` として HTTPS へのリダイレクトを確認できます。

HTTP トラフィックの HTTPS へのリダイレクトを監視するには、次の手順を実行します。

1. HTTP テストを作成し、[リクエストを定義][1]します。
2. {{< ui >}}Test URL{{< /ui >}} をクリックします。レスポンスプレビューで {{< ui >}}Request Preview{{< /ui >}} と {{< ui >}}Response Preview{{< /ui >}} が生成されます。
3. HTTPS へのリダイレクトに関するアサーションを追加します。
    - レスポンスプレビューで `location` ヘッダーをクリックし、`location` ヘッダーに関するアサーションを定義します。例えば、{{< ui >}}Headers{{< /ui >}} の下では、`http://datadoghq.com` の `location` ヘッダーは `https://datadoghq.com` となります。
    
    {{< img src="synthetics/guide/monitor-https-redirections/location-header-https.png" alt="レスポンスプレビューの Location ヘッダー" style="width:100%;" >}}
    - Alternatively, define an assertion on the response body by clicking {{< ui >}}\+ New Assertion{{< /ui >}}. Select {{< ui >}}body{{< /ui >}} {{< ui >}}contains{{< /ui >}} and paste `"https:"===window.location.protocol` in the text field. 
    {{< img src="synthetics/guide/monitor-https-redirections/https-assertion.png" alt="アサーションの定義" style="width:100%;" >}}

テスト作成ワークフローの残りの手順を完了し、HTTP テストを保存します。

通知を定義すると、HTTP トラフィックが HTTPS に正しくリダイレクトされない場合に Datadog からアラートを受け取ることができます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/getting_started/synthetics/api_test/#define-request
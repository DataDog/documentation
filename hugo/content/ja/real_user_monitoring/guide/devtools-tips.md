---
description: Datadog Browser SDK を使用して RUM(リアルユーザーモニタリング)とロギングのインストルメンテーションの問題をトラブルシューティングする際に、ブラウザ開発者ツールを使用するためのデバッグのヒント
further_reading:
- link: /real_user_monitoring/application_monitoring/browser
  tag: ドキュメント
  text: RUM ブラウザモニタリング
- link: /logs/log_collection/javascript
  tag: ドキュメント
  text: ブラウザログ収集
title: ブラウザ開発者ツールを使用する際のヒント
---
## 概要 {#overviews}

このガイドでは、Datadog Browser SDK でインストルメント化されたアプリケーションのデバッグに、最新のブラウザに搭載されているブラウザ開発者ツール (DevTools) を使用する際のヒントを紹介します。

## DevTools コンソールでファイルと行番号が一致することを確認する {#ensure-file-and-line-numbers-match-in-the-devtools-console}

Browser SDK は、アプリケーションの動作に関するデータを収集するために、コンソール関数 (`console.error` だけでなく、`.log`、`.info`、`.warn` も) をインストルメント化します。
これにより、以下に示すように、DevTools コンソールに誤ったファイルと行番号が表示される場合があります。
{{< img src="real_user_monitoring/guide/devtools-tips/issue_console.png" alt="console.error ステートメントのファイルと行番号が正しく表示されない DevTools コンソール">}}

上の図では、`console.error` 関数がインストルメント化されています。このステートメントが呼び出された実際のファイルと行番号である `VM505:1` ではなく、コンソールには `datadog-rum.js:1` と表示されることに注意してください。

### ブラウザの除外リストにスクリプトを追加して正しいファイルと行番号を表示する {#adding-scripts-to-your-browser-ignore-list-to-display-the-correct-file-and-line-number}

ほとんどのブラウザでは、開発者がスクリプトを選択して除外リストに追加できます。正しいファイルと行番号を表示するには、`datadog-rum*.js` と `datadog-logs*.js` をブラウザの除外リストに追加します。

以下に、Google Chrome でこの機能がある場所を示します。
{{< img src="real_user_monitoring/guide/devtools-tips/script_ignore_list.png" alt="Google Chrome でスクリプトを除外リストに追加する方法">}}

[{{< ui >}}Console{{< /ui >}}] タブで、コンソールステートメントの出力を展開します。除外する各スクリプトを右クリックし、[{{< ui >}}add script to ignore list{{< /ui >}}] を選択します。\
**注記**: 除外リストは [{{< ui >}}Developer Tools{{< /ui >}}] > [{{< ui >}}Settings{{< /ui >}}] > [{{< ui >}}Ignore List{{< /ui >}}] で管理できます。

この方法は、[CDN (同期/非同期) インストール方法][3]を使用する場合に有効です。NPM パッケージ方式を使用している場合は、`sourcemaps` が有効になっていることを確認します。そうしないと、SDK コードがアプリケーションコードとバンドルされ、DevTools が SDK を無視できなくなる可能性があります。

除外リストを使用するもう一つの利点は、ネットワークパネルで確認できます。
{{< img src="real_user_monitoring/guide/devtools-tips/network_initiator.png" alt="スクリプトを除外リストに追加した後に正しく表示されるネットワークイニシエーター">}}

Browser SDK をリクエストのイニシエーターとして表示する代わりに、アプリケーションの正しいファイルと行番号が表示されます。

## ネットワークタブのノイズを除去する {#remove-noise-in-the-network-tab}

Browser SDK は、アプリケーションの動作を記録するためにいくつかのネットワークリクエストを送信します。これにより、ネットワークタブに多数の行が表示され、アプリケーションによって開始されたリクエストを特定することが困難になります。ほとんどのブラウザでは、Browser SDK からのリクエストをフィルタリングできます。

以下は、Google Chrome におけるこの機能の例です。
{{< img src="real_user_monitoring/guide/devtools-tips/network_ignore_intake.png" alt="Browser SDK のリクエストをフィルタリングするネットワークパネル">}}

[{{< ui >}}Network{{< /ui >}}] タブで、`-url:intake-datadoghq.com` という形式のフィルターを追加します (パターンを[データセンターのインテーク][1]または[プロキシ][2]の URL と一致するように更新します)。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/getting_started/site
[2]: /ja/real_user_monitoring/guide/proxy-rum-data
[3]: /ja/real_user_monitoring/setup/install/?platform=browser
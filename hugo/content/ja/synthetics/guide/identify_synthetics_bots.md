---
aliases:
- /ja/synthetics/identify_synthetics_bots
description: Synthetic 受信リクエストの特定
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: ブログ
  text: Datadog Synthetic Monitoring の紹介
- link: /synthetics/
  tag: ドキュメント
  text: Synthetic Monitoring について
- link: /synthetics/browser_tests/
  tag: ドキュメント
  text: ブラウザテストを設定する
- link: /synthetics/api_tests/
  tag: ドキュメント
  text: API テストを設定する
title: Synthetic ボットの特定
---
## 概要 {#overview}

適切な識別情報がないと、システムの特定の部分がロボットから利用できない場合があります。Datadog ロボットからの分析データの収集を回避したい場合もあるでしょう。

Datadog の Synthetic Monitoring ロボットを検出するには、以下の方法を組み合わせてみてください。

## IP アドレス {#ip-addresses}

Datadog で管理されている各場所に対応する **Synthetic Monitoring の IP 範囲**を使用してください:

```
https://ip-ranges.{{< region-param key="dd_site" >}}/synthetics.json
```

リストされている IP はクラスレスドメイン間ルーティング (CIDR) 表記を使用しており、使用前に IPv4 アドレス範囲への変換が必要になる場合があります。新しい管理場所の IP の場合を除き、リストされている IP が変更されることはほとんどありません。

リストされている IP が変更されたときにアラートを受け取りたい場合は、上記のエンドポイントで `$.synthetics['prefixes_ipv4_by_location']['aws:ap-northeast-1'].length` などの JSONPath アサーションを使用して API テストを作成してください。

## デフォルトのヘッダー {#default-headers}

Synthetic テストで生成されたリクエストにアタッチされている **デフォルトのヘッダー**を使用して、Datadog ロボットを特定します。

### `user-agent`{#user-agent}

デフォルトでは、Synthetic テストによって実行されるすべてのリクエストに `user-agent` ヘッダーが追加されます。テストに追加されたカスタムの `user-agent` は、デフォルトのものを上書きします。

{{< tabs >}}
{{% tab "シングルおよびマルチステップ API テスト" %}}

シングルおよびマルチステップ API テストの場合、デフォルトの `user-agent` ヘッダーは `Datadog/Synthetics` です。

{{% /tab %}}
{{% tab "ブラウザテスト" %}}

ブラウザテストの場合、デフォルトの `user-agent` ヘッダーの値は、テストを実行するブラウザやデバイスによって異なります。デフォルトの `user-agent` の値は常に `DatadogSynthetics` で終わるため、Synthetic テストを識別できます。

{{% /tab %}}
{{< /tabs >}}

### APM ヘッダー {#apm-headers}

`x-datadog-origin: synthetics` など、[**その他の APM に特有のヘッダー**][1]も、Synthetic API テストおよびブラウザテストによって生成されたリクエストに追加されます。

## リクエストのカスタマイズ {#customize-requests}

{{< ui >}}Advanced options{{< /ui >}} で API およびブラウザテストの設定を利用し、**カスタムヘッダー**、**Cookie**、**リクエストボディ**などの識別子をテストのリクエストに追加できます。

## ブラウザ変数 {#browser-variables}

Datadog ロボットがアプリケーションをレンダリングする際、`window._DATADOG_SYNTHETICS_BROWSER` 変数は `true` に設定されます。分析データからロボットの動作を除外するには、分析ツールのコードを次のテスト条件で囲んでください。

```javascript
if (window._DATADOG_SYNTHETICS_BROWSER === undefined) {
  initializeAnalytics()
}
```

Firefox で Synthetic ボットを特定するためにブラウザ変数を使用する場合、Datadog はコードの実行前にブラウザ変数が設定されていることを保証することができません。

## Cookie {#cookies}

ブラウザに適用される Cookie には、`datadog-synthetics-public-id` および `datadog-synthetics-result-id` が含まれます。

これらの Cookie は、Firefox のすべてのステップで使用できます。Microsoft Edge および Google Chrome の場合、これらの Cookie は開始 URL に対してのみ設定されます。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/synthetics/apm/#how-are-traces-linked-to-tests
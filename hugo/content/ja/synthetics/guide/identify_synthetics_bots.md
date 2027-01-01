---
aliases:
- /ja/synthetics/identify_synthetics_bots
description: 受信する Synthetic リクエストの識別
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: ブログ
  text: Datadog Synthetic Monitoring の紹介
- link: /synthetics/
  tag: ドキュメント
  text: Synthetic Monitoring について学ぶ
- link: /synthetics/browser_tests/
  tag: ドキュメント
  text: ブラウザテストを構成する
- link: /synthetics/api_tests/
  tag: ドキュメント
  text: API テストを構成する
title: Synthetic ボットを識別する
---
## 概要 {#overview}

適切な識別情報がない場合、ロボットがシステムの一部にアクセスできないことがあります。Datadog のロボットから分析データを収集しないようにしたい場合もあります。

Datadog の Synthetic Monitoring ロボットを検出するには、以下の方法を組み合わせて試します。

## IP アドレス {#ip-addresses}

Datadog が管理する各ロケーションに対応する **Synthetic Monitoring の IP 範囲**を使用します。

```
https://ip-ranges.{{< region-param key="dd_site" >}}/synthetics.json
```

一覧に記載された IP はクラスレスドメイン間ルーティング (CIDR) 表記を使用しており、使用前に IPv4 アドレス範囲への変換が必要になる場合があります。新しい管理対象ロケーションの IP を除き、一覧に記載された IP が変更されることはほとんどありません。

一覧に記載された IP が変更された際にアラートを受け取りたい場合は、上記のエンドポイントに対して `$.synthetics['prefixes_ipv4_by_location']['aws:ap-northeast-1'].length` のような JSONPath アサーションを使用した API テストを作成します。

## デフォルトヘッダー {#default-headers}

Synthetic テストによって生成されたリクエストに付加される **デフォルトヘッダー**を使用して、Datadog のロボットを識別します。

### `user-agent`{#user-agent}

デフォルトでは、Synthetic テストによって実行されるすべてのリクエストに `user-agent` ヘッダーが追加されます。テストに追加されたカスタム `user-agent` は、デフォルトのものを上書きします。

{{< tabs >}}
{{% tab "シングルステップおよびマルチステップ API テスト" %}}

シングルステップおよびマルチステップ API テストの場合、デフォルトの `user-agent` ヘッダーは `Datadog/Synthetics` です。

{{% /tab %}}
{{% tab "ブラウザテスト" %}}

ブラウザテストの場合、デフォルトの `user-agent` ヘッダーの値は、テストを実行するブラウザやデバイスによって異なります。デフォルトの `user-agent` 値は、Synthetic テストを識別できるように常に `DatadogSynthetics` で終わります。

{{% /tab %}}
{{< /tabs >}}

### APM ヘッダー {#apm-headers}

`x-datadog-origin: synthetics` などの [**その他の APM 固有ヘッダー**][1] も、Synthetic API テストおよびブラウザテストによって生成されるリクエストに追加されます。

## リクエストのカスタマイズ {#customize-requests}

API およびブラウザテストの設定を {{< ui >}}Advanced options{{< /ui >}} で活用し、**カスタムヘッダー**、**Cookie**、**リクエストボディ**などの特定の識別子をテストのリクエストに追加できます。

## ブラウザ変数 {#browser-variables}

Datadog ロボットがアプリケーションをレンダリングする際、`window._DATADOG_SYNTHETICS_BROWSER` 変数は `true` に設定されます。分析データからロボットの動作を除外するには、分析ツールのコードを以下の条件式で囲みます。

```javascript
if (window._DATADOG_SYNTHETICS_BROWSER === undefined) {
  initializeAnalytics()
}
```

Firefox で Synthetic ボットを識別するためにブラウザ変数を使用する場合、コードが実行される前にブラウザ変数が設定されることを Datadog は保証できません。

## Cookie {#cookies}

ブラウザに適用される Cookie には、`datadog-synthetics-public-id` と `datadog-synthetics-result-id` が含まれます。

Microsoft Edge および Google Chrome の場合、これらの Cookie は開始 URL に対してのみ設定されます。SOCKS プロキシなどの一部のネットワーク設定では、これらが設定されない場合があります。Firefox では、これらの Cookie はサーバーに送信されません。

サーバーがこれらの Cookie を読み取れない場合は、デフォルトヘッダーを使用して Synthetic テストを識別します。詳細については、[デフォルトヘッダー][2] セクションを参照してください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/synthetics/apm/#how-are-traces-linked-to-tests
[2]: #default-headers
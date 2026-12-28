---
description: ブラウザからリプレイ URL にアクセスすることで、Session Replay をサードパーティの顧客体験ツールや分析ツールと統合できます。
further_reading:
- link: /session_replay/
  tag: ドキュメント
  text: Session Replay について学ぶ
title: Session Replay をサードパーティツールに接続
---
## 概要 {#overview}

Session Replay は、ユーザー分析データを補完する視覚的なインサイトを提供します。顧客体験やウェブサイト分析などのサードパーティツールを使用している場合、それらを Session Replay に接続できます。このガイドでは、セッションが行われているブラウザから直接、統合に使用する Session Replay の URL にアクセスする方法を説明します。

## ユースケース {#use-cases}

以下のようなユーザー体験指標をより包括的に把握するために、サードパーティツールを Session Replay と接続したい場合があります。

- フォームのアンケート結果
- 顧客体験ツール
- データ分析

## Session Replay リンクの取得 {#get-the-session-replay-link}

現在のユーザーセッションの録画 URL を取得するには、RUM(リアルユーザーモニタリング) のセットアップに使用したインストール方法に応じて、以下のスニペットを使用します。

**注**: ユーザーセッションの録画 URL を取得する際、`subdomain` の値の指定は任意ですが、カスタムサブドメイン経由で Datadog にアクセスしており、返される URL にカスタムドメインを表示したい場合は指定する必要があります。

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
    ...,
    // optional, only needed if using a custom domain name
    subdomain: ''
    ...
});

const url = datadogRum.getSessionReplayLink();
```

{{% /tab %}}

{{% tab "CDN async" %}}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        ...,
        // optional, only needed if using a custom domain name
        subdomain: ''
        ...
    })
    const url = DD_RUM.getSessionReplayLink();
})

```

{{% /tab %}}

{{% tab "CDN sync" %}}

```javascript
window.DD_RUM &&
    window.DD_RUM.init({
        ...,
         // optional, only needed if using a custom domain name
        subdomain: ''
        ...
    });
const url = DD_RUM && DD_RUM.getSessionReplayLink();
```

{{% /tab %}}

{{< /tabs >}}

## サードパーティツールへのリンク送信 {#send-link-to-a-third-party-tool}

上記のスニペットでリンクを取得したら、サードパーティツールで利用できるオプションに応じて、いくつかの方法でデータを渡せます。

- 非表示のフォームフィールドとして。
- JSON フィールドとして。
- URL パラメータを通じて。
- JavaScript で選択したインテグレーションに直接渡す。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
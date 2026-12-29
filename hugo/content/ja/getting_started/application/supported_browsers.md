---
algolia:
  tags:
  - supported browsers
  - browser support
  - browser versions
description: Datadog ウェブアプリがサポートするデスクトップブラウザの最小バージョンを確認します。
further_reading:
- link: /getting_started/application/
  tag: ドキュメント
  text: Datadog の利用開始方法
- link: /getting_started/site/
  tag: ドキュメント
  text: Datadog サイトの利用開始方法
title: サポートされているブラウザ
---
## 概要 {#overview}

Datadog ウェブアプリは、主要なデスクトップブラウザの最近のバージョンをサポートしています。サポートされている最小バージョンは、`app.datadoghq.com`などのすべての [Datadog サイト][1]に適用されます。Datadog は、ブラウザの新しいバージョンのリリースに合わせて、このリストを定期的に更新します。

**注**: このページは Datadog ウェブアプリのみを対象としています。監視対象のアプリケーションで RUM Browser SDK がサポートするブラウザについては、[RUM Browser SDK のブラウザサポート][2]を参照します。

## サポートされている最小バージョン {#minimum-supported-versions}

| ブラウザ         | 最小バージョン |
|-----------------|-----------------|
| Google Chrome   | 109             |
| Microsoft Edge  | 109             |
| Mozilla Firefox | 115             |
| Apple Safari    | 17              |

Datadog は、記載された最小バージョンより古いブラウザや、このリストにないブラウザをサポートしていません。Datadog ウェブアプリはモダンな CSS および JavaScript の機能を使用しているため、サポートされていないブラウザではページが期待どおりに表示または動作しない可能性があります。最適なエクスペリエンスを得るために、ブラウザを最新の状態に保ってください。

## モバイルブラウザ {#mobile-browsers}

Datadog ウェブアプリはモバイルブラウザをサポートしていません。モバイルデバイスで Datadog を使用するには、[Datadog モバイルアプリ][3]を使用します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/getting_started/site/
[2]: /ja/real_user_monitoring/guide/browser-sdk-upgrade/#es2020-browser-baseline
[3]: /ja/mobile/
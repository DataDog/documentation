---
description: ブラウザ RUM(リアルユーザー監視) SDK を使用して、Capacitor で構築されたクロスプラットフォームアプリケーションを監視する方法を学びます。
further_reading:
- link: /real_user_monitoring/
  tag: ドキュメント
  text: リアルユーザー監視について学ぶ
title: ブラウザ SDK を使用した Capacitor アプリケーションの監視
---
## 概要 {#overview}

[Capacitor][1] は、JavaScript、HTML、CSS を使用して、iOS と Android でネイティブに動作し、プログレッシブウェブアプリケーションとしても動作する Web Native アプリケーションを構築するためのオープンソースのネイティブランタイムです。

Datadog Browser SDK をインストールおよび設定することで、Capacitor で構築したアプリケーションの監視を開始できます。この設定により、アプリケーションの JavaScript 部分を監視できます(ネイティブ部分は対象外です)。

**注**: **iOS** ターゲット向けに Capacitor でラップされたアプリケーションは、ローカルアセットを配信するためのデフォルトのスキームとして `capacitor://` を使用します。

## インストール {#installation}

Capacitor アプリをサポートするために Datadog Browser SDK をインストールするには、以下を行います。

1. CDN(コンテンツ配信ネットワーク) の同期方式、CDN の非同期方式、または npm の手順に従って、[RUM Browser Monitoring][3] をセットアップしてインストールします。
2. RUM の初期化設定で、`sessionPersistence` パラメータを `"local-storage"` に設定します。

   **注**: この設定により、Datadog はブラウザの Cookie に依存せずに RUM データを収集できます。

   ```javascript
   datadogRum.init({
     applicationId: '<DATADOG_APPLICATION_ID>',
     clientToken: '<DATADOG_CLIENT_TOKEN>',
     site: '<DATADOG_SITE>',
     ...
     sessionPersistence: "local-storage"
   });
   ```

3. SDK を正しく設定すると、データが [RUM Explorer][3] に表示されます。

## トラブルシューティング {#troubleshooting}

### アプリケーションの JavaScript 部分は監視できるが、ネイティブ部分は監視できない {#i-only-have-visibility-on-the-javascript-portion-of-my-application-but-not-the-native-part}

これは想定どおりの動作です。Capacitor アプリケーションのネイティブ部分は、プラグインを使用している場合もカスタムコードを使用している場合も、監視されません。通常、プラグインはアプリケーションの JavaScript 側から追跡できるレスポンスステータスを転送します。ただし、プラグインがクラッシュした場合や、ネイティブコードの問題によりアプリケーション全体がクラッシュした場合は、Datadog に報告されません。

### ローカルアセットとリモートアセットの両方を対象とするハイブリッド Capacitor アプリケーションを追跡できない理由{#why-cant-i-track-hybrid-capacitor-applications-that-target-both-local-and-remote-assets}

同一オリジンポリシーにより、ローカル(`capacitor://`)とリモート(`http(s)://`)の両方からページを読み込むアプリケーションを同じセッションで追跡することはできません。

つまり、Capacitor を使用してランディングページを埋め込み、その後ユーザーをインターネット上でホストされている Web サイトにリダイレクトするアプリケーションでは、そのユーザーに対して **2** つのセッションが作成される場合があります:

- アプリケーションの(埋め込み)ランディング部分用に 1 つ
- アプリケーションのリモート部分用に 1 つ

## 参考資料 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://capacitorjs.com/
[2]: /ja/real_user_monitoring/setup/install/?platform=browser
[3]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
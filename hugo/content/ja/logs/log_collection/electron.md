---
description: Electron アプリケーションのレンダラープロセスからログを収集します。
further_reading:
- link: https://github.com/DataDog/electron-sdk
  tag: ソースコード
  text: electron-sdk のソースコード
- link: /real_user_monitoring/application_monitoring/electron/
  tag: ドキュメント
  text: Electron モニタリング
- link: logs/explorer
  tag: ドキュメント
  text: ログの調査方法を学ぶ
title: Electron ログ収集
---
## 概要 {#overview}

Electron アプリケーションのレンダラープロセスから Datadog にログを送信します。レンダラーは Browser Logs SDK を使用し、メインプロセスの [Electron SDK][1] がそれらのログをアップロードします。

<div class="alert alert-info">ログ収集はレンダラープロセスでのみ利用可能です。メインプロセスではサポートされていません。</div>

## セットアップ {#setup}

1. [Electron のセットアップ手順][2] に従って、メインプロセスで Electron SDK をセットアップします。ログは、[`allowedRendererHosts`][3] にリストされているレンダラーに対してのみ、メインプロセスを経由します。

2. レンダラーバンドルに `@datadog/browser-logs` をインストールします:

   {{< tabs >}}
   {{% tab "npm" %}}

   ```shell
   npm install @datadog/browser-logs
   ```

   {{% /tab %}}
   {{% tab "Yarn" %}}

   ```shell
   yarn add @datadog/browser-logs
   ```

   {{% /tab %}}
   {{< /tabs >}}

3. ログを収集する各レンダラーページで Browser Logs SDK を初期化します:

   ```typescript
   import { datadogLogs } from '@datadog/browser-logs';

   datadogLogs.init({
     clientToken: '<CLIENT_TOKEN>',
     site: '<DATADOG_SITE>',
     service: '<SERVICE_NAME>',
     forwardErrorsToLogs: true,
   });
   ```

   Browser Logs SDK は Electron SDK を検出してログをメインプロセスに送信し、メインプロセスがそのログをアップロードします。

4. Browser Logs SDK のロガー API(アプリケーションプログラミングインターフェース) を使用してログを送信します。ロガー、レベル、コンテキスト、その他のオプションについては、[ブラウザログ収集][4] を参照してください。

## サンプリング {#sampling}

メインプロセスの `init` 呼び出しで `logsSampleRate` を使用して、レンダラーログのサンプリングを設定します。デフォルトは `100` で、各ログに個別に適用されます:

```typescript
await init({
  // ...
  logsSampleRate: 25, // forwards 25% of renderer logs
});
```

`logsSampleRate` は RUM(リアルユーザーモニタリング) の `sessionSampleRate` とは別です。メインプロセスを通じてログを送信するレンダラーの場合、Browser Logs SDK は独自の `sessionSampleRate` を無視します。メインプロセスの `init` 呼び出しにおける `logsSampleRate` のみが適用されます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/electron-sdk
[2]: /ja/real_user_monitoring/setup/install/?platform=electron
[3]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[4]: /ja/logs/log_collection/javascript/
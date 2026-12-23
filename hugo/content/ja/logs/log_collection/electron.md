---
description: Electron アプリケーションのメインプロセスおよびレンダラープロセスからログを収集します。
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

Electron アプリケーションのメインプロセスおよびレンダラープロセスから Datadog にログを送信します。メインプロセスは [Electron SDK][1] のロガーを使用し、レンダラープロセスは Browser Logs SDK を使用します。Electron SDK は、メインプロセスのログをアップロードし、許可されたレンダラーからのログを中継します。

## セットアップ {#setup}

[Electron のセットアップ手順][2] に従って、メインプロセスで Electron SDK をセットアップします。

### メインプロセスからのログ送信 {#send-logs-from-the-main-process}

`init()` が `true` を返した後に、Electron SDK のロガーを使用します。SDK は、`init()` が `false` を返すかリジェクトされた場合も含め、初期化が成功する前のログ呼び出しを破棄します。メインプロセスのコンソールに警告が 1 回出力されます。

```typescript
import { logger } from '@datadog/electron-sdk';

logger.info('Workspace opened', { workspace_id: 'workspace-123' });
logger.error('Sync failed', { operation: 'sync' }, new Error('Connection lost'));
```

ロガーは `ok`、`debug`、`info`、`notice`、`warn`、`error`、`critical`、`alert`、および `emerg` を提供します。スタックトレースを含めるには、3 番目の引数としてエラーを渡します。レベルを動的に設定するには、`logger.log(message, context, status, error)` を使用します。

メインプロセスのログは、追跡対象の RUM(リアルユーザーモニタリング) セッション外で収集されたログも含め、[Log Explorer](ログエクスプローラー) に `source:electron` とともに表示されます。

### レンダラープロセスからのログ送信 {#send-logs-from-renderer-processes}

レンダラーのログは、[`allowedRendererHosts`][3] に一致するホストに対してのみ、メインプロセスを経由します。リストに含まれないレンダラーは、Browser Logs SDK をスタンドアロンで使用するように設定すれば、Datadog に直接ログを送信します。それらのログには、サンプリングや `beforeSend` など、Browser Logs SDK の設定が適用されます。

1. レンダラーバンドルに `@datadog/browser-logs` をインストールします:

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

2. ログを収集する各レンダラーページで Browser Logs SDK を初期化します:

   ```typescript
   import { datadogLogs } from '@datadog/browser-logs';

   datadogLogs.init({
     clientToken: '<CLIENT_TOKEN>',
     site: '<DATADOG_SITE>',
     service: '<SERVICE_NAME>',
     forwardErrorsToLogs: true,
   });
   ```

   許可されたレンダラーでは、Browser Logs SDK が Electron SDK を検出し、そのログをアップロードのためにメインプロセスへ送信します。これらのログは、[Log Explorer] に `source:browser` とともに表示されます。

3. Browser Logs SDK のロガー API(アプリケーションプログラミングインターフェース) を使用してログを送信します。ロガー、レベル、コンテキスト、その他のオプションについては、[ブラウザログ収集][4]を参照してください。

## サンプリング {#sampling}

メインプロセスのログ、およびメインプロセスを経由するレンダラーのログをサンプリングするには、メインプロセスの `init` 呼び出しで `logsSampleRate` を設定します。デフォルトは `100` で、各ログに個別に適用されます:

```typescript
await init({
  // ...
  logsSampleRate: 25, // Samples 25% of logs.
});
```

`logsSampleRate` は RUM の `sessionSampleRate` とは別です。ログをメインプロセス経由で送信するレンダラーの場合、Browser Logs SDK は独自の `sessionSampleRate` を無視します。メインプロセスの `init` 呼び出しにおける `logsSampleRate` のみが適用されます。

## ログのフィルタリングとスクラブ {#filter-and-scrub-logs}

SDK がログを Datadog に送信する前にログを変更または破棄するには、メインプロセスの `init()` 呼び出しで `beforeSendLog` を使用します。SDK は、サンプリングおよび同意チェックを通過した各ログをエンリッチした後、メインプロセスで同期的にコールバックを実行します。ログと、そのログの `source` を含むオブジェクト (`'main'` または `'renderer'`) を受け取ります。ログを破棄するには `false` を返します。それ以外の場合、SDK はログを保持します。

次の例では、レンダラーの内部ログを破棄し、トークンをマスキングします。

```typescript
await init({
  // ...
  beforeSendLog: (log, { source }) => {
    if (source === 'renderer' && log.internal === true) return false;
    delete log.access_token;
    if (typeof log.message === 'string') {
      log.message = log.message.replace(/token=[^&\s]+/g, 'token=[REDACTED]');
    }
    return true;
  },
});
```

- `message`、`error.message`、`error.stack`、`error.causes[].message`、`error.causes[].stack`、`http.url`、`view.name`、`view.url`、`view.referrer`、および `execution_context.name` を編集できます。サポートされている文字列フィールドをクリアするには、空の文字列を使用します。
- 最上位のカスタム属性を追加、編集、または削除できます。`delete` を使用して、`account`、`error`、`execution_context`、`http`、`logger`、`session`、`user_action`、`usr`、および `view` にネストされたカスタムプロパティを削除します。
- SDK フィールド内の配列については、SDK は配列の要素とその順序を保持します。既存のアイテムからカスタムプロパティを削除できます。`error.causes` では、メッセージとスタックのみを編集できます。`error.wasm_modules` 内のすべてのアイテムプロパティは保護されています。
- SDK は、タイムスタンプ、重大度、サービス、バージョン、ソース、タグ、ユーザーおよびアカウントの識別情報、ならびにアプリケーション、セッション、ビュー、実行コンテキスト、トレースの ID などの相関 ID に対する編集を無視します。

コールバックが例外をスローした場合、SDK はそのエラーをメインプロセスのコンソールに出力します。エラーが発生する前に行われたサポートされている編集内容は、ログに保持されます。

メインプロセスを経由するレンダラーログの場合、設定されていれば [Browser Logs `beforeSend` コールバック][5] が `beforeSendLog` の前に実行されます。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/electron-sdk
[2]: /ja/real_user_monitoring/setup/install/?platform=electron
[3]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[4]: /ja/logs/log_collection/javascript/
[5]: /ja/logs/log_collection/javascript/#scrub-sensitive-data-from-your-browser-logs
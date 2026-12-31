---
algolia:
  tags:
  - browser logs
aliases:
- /ja/logs/log_collection/web_browser
title: ブラウザログ収集
---
Browser Logs SDK を使用して、Web ブラウザのページから Datadog にログを送信します。

Browser Logs SDK を使用すると、Web ブラウザのページから Datadog に直接ログを送信し、次の機能を利用できます: 

- SDK をロガーとして使用します。すべてが JSON ドキュメントとして Datadog に転送されます。
- 送信する各ログに `context` と追加のカスタム属性を追加します。
- すべてのフロントエンドエラーを自動的にラップして転送します。
- フロントエンドエラーを転送します。
- 実際のクライアント IP アドレスとユーザーエージェントを記録します。
- 自動一括送信によるネットワーク使用の最適化。
- Worker および Service Worker 環境での使用

**注記**: 

- **RUM SDK からの独立**: Browser Logs SDK は RUM SDK なしで使用できます。
- **Worker 環境**: Browser Logs SDK は、同じセットアップ方法を使用して Worker および Service Worker 環境で動作します。ただし、Worker 環境から送信されたログには、セッション情報が自動的に含まれません。
- **WebAssembly エラー**: ブラウザログ内の WASM フレームをシンボル化するには、[Browser SDK WASM プラグインを設定](#webassembly-errors)し、[モジュールのデバッグシンボルをアップロード][14]します。

## セットアップ {#setup}

### ステップ 1 - クライアントトークンの作成 {#step-1-create-a-client-token}

Datadog で、[{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}New Client Tokens{{< /ui >}}][1] に移動します。

**サポートされている環境**: Browser Logs SDK は、すべての最新のデスクトップおよびモバイルブラウザと、Worker および Service Worker 環境をサポートしています。[ブラウザサポート][4]の表をご覧ください。

<div class="alert alert-info">セキュリティ上の理由から、<a href="https://docs.datadoghq.com/account_management/api-app-keys/#api-keys">API キー</a>は JavaScript コード内でクライアント側に公開されるため、ブラウザログ SDK の構成には使用できません。Web ブラウザからログを収集するには、<a href="https://docs.datadoghq.com/account_management/api-app-keys/#client-tokens">クライアントトークン</a>を使用する必要があります。</div> 

### ステップ 2 - Logs Browser SDK のインストール {#step-2-install-the-logs-browser-sdk}

Browser SDK のインストール方法を選択します。

{{< tabs >}}
{{% tab "NPM" %}}

最新の Web アプリケーションでは、Datadog は Node Package Manager (npm) を使用したインストールを推奨します。Browser SDK は、他のフロントエンド JavaScript コードと一緒にパッケージ化されます。ページ読み込みパフォーマンスへの影響はありません。ただし、SDK の初期化前に発生したエラーやコンソールログは、SDK でキャプチャできない場合があります。Datadog は、Browser Logs SDK と同じバージョンを使用することを推奨します。 

`package.json` ファイルに [`@datadog/browser-logs`][13] を追加します。たとえば、npm CLI を使用する場合です。 

[13]: https://www.npmjs.com/package/@datadog/browser-logs

{{% /tab %}}
{{% tab "CDN async" %}}

パフォーマンス目標がある Web アプリケーションでは、CDN async を使用してインストールします。Browser SDK は Datadog の CDN から非同期に読み込まれるため、ページの読み込みパフォーマンスに影響を与えません。ただし、SDK の初期化前に発生したエラーやコンソールログは、SDK でキャプチャできない場合があります。 

生成されたコードスニペットを、アプリケーションで監視するすべての HTML ページの head タグに追加します。

{{< site-region region="us" >}}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n;d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/us1/v7/datadog-logs.js','DD_LOGS')
</script>
```

{{< /site-region >}}
{{< site-region region="eu" >}}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n;d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/eu1/v7/datadog-logs.js','DD_LOGS')
</script>
```

{{< /site-region >}}
{{< site-region region="ap1" >}}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n;d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/ap1/v7/datadog-logs.js','DD_LOGS')
</script>
```

{{< /site-region >}}
{{< site-region region="ap2" >}}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n;d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/ap2/v7/datadog-logs.js','DD_LOGS')
</script>
```

{{< /site-region >}}
{{< site-region region="us3" >}}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n;d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/us3/v7/datadog-logs.js','DD_LOGS')
</script>
```

{{< /site-region >}}
{{< site-region region="us5" >}}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n;d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/us5/v7/datadog-logs.js','DD_LOGS')
</script>
```

{{< /site-region >}}
{{< site-region region="uk1" >}}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n;d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/uk1/v7/datadog-logs.js','DD_LOGS')
</script>
```

{{< /site-region >}}
{{< site-region region="gov,gov2" >}}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n;d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/datadog-logs-v7.js','DD_LOGS')
</script>
```

{{< /site-region >}}

{{% /tab %}}
{{% tab "CDN sync" %}}

すべてのイベントを収集するには、CDN sync を使用してインストールする必要があります。Browser SDK は Datadog の CDN から同期的に読み込まれるため、SDK が最初に読み込まれ、すべてのエラー、リソース、ユーザーアクションが収集されます。この方法は、ページの読み込みパフォーマンスに影響を与える可能性があります。 

生成されたコードスニペットを、アプリケーションで監視するすべての HTML ページの head タグ (他の script タグより前) に追加します。script タグをより前に配置して同期的に読み込むことで、Datadog RUM がすべてのパフォーマンスデータとエラーを収集できるようになります。

{{< site-region region="us" >}}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-logs.js"
    type="text/javascript"
    crossorigin>
</script>
```

{{< /site-region >}}
{{< site-region region="eu" >}}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/eu1/v7/datadog-logs.js"
    type="text/javascript"
    crossorigin>
</script>
```

{{< /site-region >}}
{{< site-region region="ap1" >}}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/ap1/v7/datadog-logs.js"
    type="text/javascript"
    crossorigin>
</script>
```

{{< /site-region >}}
{{< site-region region="ap2" >}}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/ap2/v7/datadog-logs.js"
    type="text/javascript"
    crossorigin>
</script>
```

{{< /site-region >}}
{{< site-region region="us3" >}}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/us3/v7/datadog-logs.js"
    type="text/javascript"
    crossorigin>
</script>
```

{{< /site-region >}}
{{< site-region region="us5" >}}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/us5/v7/datadog-logs.js"
    type="text/javascript"
    crossorigin>
</script>
```

{{< /site-region >}}
{{< site-region region="uk1" >}}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/uk1/v7/datadog-logs.js"
    type="text/javascript"
    crossorigin>
</script>
```

{{< /site-region >}}
{{< site-region region="gov,gov2" >}}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/datadog-logs-v7.js"
    type="text/javascript"
    crossorigin>
</script>
```

{{< /site-region >}}

{{% /tab %}}
{{< /tabs >}}

### ステップ 3 - Logs Browser SDK の初期化 {#step-3-initialize-the-logs-browser-sdk}

SDK は、アプリのライフサイクルのできるだけ早い段階で初期化する必要があります。これにより、すべてのログが正しくキャプチャされます。

初期化スニペットで、クライアントトークンとサイトを設定します。[初期化パラメータ][4] の全リストを参照します。

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
import { datadogLogs } from '@datadog/browser-logs';

datadogLogs.init({
  clientToken: '<CLIENT_TOKEN>',
  // `site` refers to the Datadog site parameter of your organization
  // see https://docs.datadoghq.com/getting_started/site/
  site: '<DATADOG_SITE>',
  forwardErrorsToLogs: true,
  sessionSampleRate: 100,
});

```

{{% /tab %}}
{{% tab "CDN async" %}}

```javascript
<script>
  window.DD_LOGS.onReady(function() {
    window.DD_LOGS.init({
      clientToken: '<CLIENT_TOKEN>',
      // `site` refers to the Datadog site parameter of your organization
      // see https://docs.datadoghq.com/getting_started/site/
      site: '<DATADOG_SITE>',
      forwardErrorsToLogs: true,
      sessionSampleRate: 100,
    });
  })
</script>
```

{{% /tab %}}
{{% tab "CDN sync" %}}

```javascript
<script>
    window.DD_LOGS && window.DD_LOGS.init({
      clientToken: '<CLIENT_TOKEN>',
      // `site` refers to the Datadog site parameter of your organization
      // see https://docs.datadoghq.com/getting_started/site/
      site: '<DATADOG_SITE>',
      forwardErrorsToLogs: true,
      sessionSampleRate: 100,
    });
</script>
```

{{% /tab %}}
{{< /tabs >}}

#### トラッキング同意の設定 (GDPR コンプライアンス) {#configure-tracking-consent-gdpr-compliance}

GDPR、CCPA、および同様の規制を遵守するため、RUM Browser SDK では[初期化時にトラッキング同意値を指定][5]できます。

#### コンテンツセキュリティポリシー (CSP) の設定 {#configure-content-security-policy-csp}

サイトで Datadog Content Security Policy (CSP) インテグレーションを使用している場合、追加のセットアップ手順について [CSP ドキュメント][6] を参照します。

### ステップ 4 - データの可視化 {#step-4-visualize-your-data}

Logs の基本的なセットアップが完了したため、アプリケーションはブラウザログを収集しており、リアルタイムで問題の監視とデバッグを開始できます。

[Log Explorer][7] でログを可視化します。

## 使用方法 {#usage}

### カスタムログ {#custom-logs}

Datadog ブラウザログ SDK を初期化した後、次の API を使用してカスタムログエントリを Datadog に直接送信します: 

```typescript
logger.debug | info | warn | error (message: string, messageContext?: Context, error?: Error)
```

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
import { datadogLogs } from '@datadog/browser-logs'

datadogLogs.logger.info('Button clicked', { name: 'buttonName', id: 123 })
```

{{% /tab %}}
{{% tab "CDN async" %}}

```javascript
window.DD_LOGS.onReady(function () {
  window.DD_LOGS.logger.info('Button clicked', { name: 'buttonName', id: 123 })
})
```

**注**: 初期の API 呼び出しは、`window.DD_LOGS.onReady()` コールバックでラップする必要があります。これにより、SDK が正しく読み込まれた後にのみコードが実行されます。

{{% /tab %}}
{{% tab "CDN sync" %}}

```javascript
window.DD_LOGS && window.DD_LOGS.logger.info('Button clicked', { name: 'buttonName', id: 123 })
```

**注**: `window.DD_LOGS` のチェックにより、SDK の読み込みに失敗した場合の問題を防ぎます。

{{% /tab %}}
{{< /tabs >}}

#### 結果{#results}

NPM、CDN async、CDN sync のいずれを使用しても、結果は同じです: 

```json
{
  "status": "info",
  "session_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
  "name": "buttonName",
  "id": 123,
  "message": "Button clicked",
  "date": 1234567890000,
  "origin": "logger",
  "http": {
    "useragent": "Mozilla/5.0 ...",
  },
  "view": {
    "url": "https://...",
    "referrer": "https://...",
  },
  "network": {
    "client": {
      "geoip": {...}
      "ip": "xxx.xxx.xxx.xxx"
    }
  }
}
```

Logs SDK はデフォルトで次の情報を追加します (RUM SDK が
存在する場合は、さらにフィールドが追加されます): 

- `date`
- `view.url`
- `view.referrer`
- `session_id` (セッションが使用されている場合のみ)

Datadog バックエンドは、次のようなフィールドを追加します: 

- `http.useragent`
- `network.client.ip`

### エラー追跡{#error-tracking}

Datadog ブラウザログ SDK では、オプションの `error` パラメータを使用して手動でエラーを追跡できます (SDK v4.36.0 以降で利用可能)。[JavaScript Error][8] のインスタンスが渡されると、SDK はそのエラーから関連情報 (種類、メッセージ、スタックトレース) を抽出します。

```typescript
logger.{debug|info|warn|error}(message: string, messageContext?: Context, error?: Error)
```

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
import { datadogLogs } from '@datadog/browser-logs'

try {
  ...
  throw new Error('Wrong behavior')
  ...
} catch (ex) {
  datadogLogs.logger.error('Error occurred', {}, ex)
}
```

{{% /tab %}}
{{% tab "CDN async" %}}

```javascript
try {
  ...
  throw new Error('Wrong behavior')
  ...
} catch (ex) {
  window.DD_LOGS.onReady(function () {
    window.DD_LOGS.logger.error('Error occurred', {}, ex)
  })
}
```

**注**: 初期の API 呼び出しは、`window.DD_LOGS.onReady()` コールバックでラップする必要があります。これにより、SDK が正しく読み込まれた後にのみコードが実行されます。

{{% /tab %}}
{{% tab "CDN sync" %}}

```javascript
try {
  ...
  throw new Error('Wrong behavior')
  ...
} catch (ex) {
    window.DD_LOGS && window.DD_LOGS.logger.error('Error occurred', {}, ex)
}
```

**注**: `window.DD_LOGS` のチェックにより、SDK の読み込みに失敗した場合の問題を防ぎます。

{{% /tab %}}
{{< /tabs >}}

#### 結果{#results-1}

NPM、CDN async、CDN sync のいずれを使用しても、結果は同じです: 

```json
{
  "status": "error",
  "session_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
  "message": "Error occurred",
  "date": 1234567890000,
  "origin": "logger",
  "error" : {
    "message": "Wrong behavior",
    "kind" : "Error",
    "stack" : "Error: Wrong behavior at <anonymous> @ <anonymous>:1:1"
  },
  ...
}
```

#### WebAssembly エラー {#webassembly-errors}

WebAssembly (WASM) のスタックフレームをシンボル化するには、Browser SDK WASM プラグインをインストールします。プラグインと Browser Logs SDK には同じバージョンを使用します: 

```shell
npm install --save-exact \
  @datadog/browser-logs@<VERSION> \
  @datadog/browser-plugin-wasm@<VERSION>
```

Browser Logs を初期化する際にプラグインを登録します: 

```javascript
import { datadogLogs } from '@datadog/browser-logs';
import { makeWasmPlugin } from '@datadog/browser-plugin-wasm';

datadogLogs.init({
  // ...
  forwardErrorsToLogs: true,
  plugins: [makeWasmPlugin()],
});
```

WASM モジュールを読み込む前に、Browser Logs を初期化します。このプラグインは、ブラウザの `WebAssembly` API で作成されたモジュールを監視し、WASM スタックフレームを含むエラーにその URL とビルド ID を追加します。

未処理の WASM エラーを自動的に転送するには、`forwardErrorsToLogs` を `true` に設定します。処理済みの WASM エラーをログに記録する場合は、[エラー追跡](#error-tracking)に示すように、その `Error` オブジェクトを `logger.error()` の第 3 引数として渡します。

次に、[WebAssembly シンボルをアップロード][14]して、エラーをシンボル化します。

### 汎用ロガー関数{#generic-logger-function}

Datadog ブラウザログ SDK は、利便性のためにロガーに簡易関数(`.debug`、`.info`、`.warn`、`.error`)を追加します。`status` パラメータを指定できる汎用ロガー関数も利用できます: 

```typescript
log(message: string, messageContext?: Context, status? = 'debug' | 'info' | 'warn' | 'error', error?: Error)
```

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
import { datadogLogs } from '@datadog/browser-logs';

datadogLogs.logger.log(<MESSAGE>,<JSON_ATTRIBUTES>,<STATUS>,<ERROR>);
```

{{% /tab %}}
{{% tab "CDN async" %}}

```javascript
window.DD_LOGS.onReady(function() {
  window.DD_LOGS.logger.log(<MESSAGE>,<JSON_ATTRIBUTES>,<STATUS>,<ERROR>);
})
```

**注**: 初期 API 呼び出しは、`window.DD_LOGS.onReady()` コールバックでラップする必要があります。これにより、SDK が適切に読み込まれた後にのみコードが実行されるようになります。

{{% /tab %}}
{{% tab "CDN sync" %}}

```javascript
window.DD_LOGS && window.DD_LOGS.logger.log(<MESSAGE>,<JSON_ATTRIBUTES>,<STATUS>,<ERROR>);
```

**注**: `window.DD_LOGS` チェックは、SDK の読み込みに失敗した際の問題を防ぎます。

{{% /tab %}}
{{< /tabs >}}

#### プレースホルダー {#placeholders}

上記の例のプレースホルダーについては、以下で説明します。

| プレースホルダー         | 説明                                                                             |
| ------------------- | --------------------------------------------------------------------------------------- |
| `<MESSAGE>`         | Datadog によって完全にインデックス化されるログのメッセージ。                              |
| `<JSON_ATTRIBUTES>` | `<MESSAGE>` に付けられたすべての属性を含む有効な JSON オブジェクト。        |
| `<STATUS>`          | ログのステータス。指定できるステータス値は `debug`、`info`、`warn`、または `error` です。|
| `<ERROR>`           | [JavaScript Error][8] オブジェクトのインスタンス。                                        |

## 高度な使用方法 {#advanced-usage}

### ブラウザログから機密データをスクラブする {#scrub-sensitive-data-from-your-browser-logs}

ブラウザログにマスキングが必要な機密情報が含まれている場合は、Browser Log Collector を初期化する際に `beforeSend` コールバックを使用して、機密情報を除去するように Browser SDK を設定します。

`beforeSend` コールバック関数は、`log` イベントと `context` の 2 つの引数を指定して呼び出せます。この関数を使用すると、Browser SDK が収集した各ログに Datadog への送信前にアクセスし、コンテキストを使用してログのプロパティを調整できます。コンテキストにはイベントに関連する追加情報が含まれていますが、必ずしもイベントに含まれているとは限りません。通常、この情報を使用してイベントの情報を[補強][11]したり、イベントを[破棄][12]したりできます。

```javascript
function beforeSend(log, context)
```

`context` に指定できる値は次のとおりです。

| 値 | データ型 | ユースケース |
|-------|---------|------------|
| `isAborted` | ブール値 | ネットワークログイベントの場合、このプロパティは失敗したリクエストがアプリケーションによって中止されたかどうかを示します。その場合、意図的に中止された可能性があるため、このイベントを送信したくない場合があります。|
| `handlingStack` | 文字列 | ログイベントが処理された場所のスタックトレース。これは、ログの送信元である[マイクロフロントエンド][16]を特定するために使用できます。|

Web アプリケーションの URL からメールアドレスをマスキングするには: 

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
import { datadogLogs } from '@datadog/browser-logs'

datadogLogs.init({
    ...,
    beforeSend: (log) => {
        // remove email from view url
        log.view.url = log.view.url.replace(/email=[^&]*/, "email=REDACTED")
    },
    ...
});
```

{{% /tab %}}
{{% tab "CDN async" %}}

```javascript
window.DD_LOGS.onReady(function() {
    window.DD_LOGS.init({
        ...,
        beforeSend: (log) => {
            // remove email from view url
            log.view.url = log.view.url.replace(/email=[^&]*/, "email=REDACTED")
        },
        ...
    })
})
```

**注**: 初期 API 呼び出しは、`window.DD_LOGS.onReady()` コールバックでラップする必要があります。これにより、SDK が適切に読み込まれた後にのみコードが実行されるようになります。

{{% /tab %}}
{{% tab "CDN sync" %}}

```javascript
window.DD_LOGS &&
    window.DD_LOGS.init({
        ...,
        beforeSend: (log) => {
            // remove email from view url
            log.view.url = log.view.url.replace(/email=[^&]*/, "email=REDACTED")
        },
        ...
    });
```

**注**: `window.DD_LOGS` チェックは、SDK の読み込みに失敗した際の問題を防ぎます。

{{% /tab %}}
{{< /tabs >}}

以下のプロパティは SDK によって自動的に収集され、機密データが含まれている可能性があります: 

| 属性       | 型   | 説明                                                                                      |
| --------------- | ------ | ------------------------------------------------------------------------------------------------ |
| `view.url`      | 文字列 | アクティブな Web ページの URL。                                                                 |
| `view.referrer` | 文字列 | 現在リクエストされているページへのリンクをたどった元の Web ページの URL。|
| `message`       | 文字列 | ログの内容。                                                                         |
| `error.stack`   | 文字列 | スタックトレースまたはエラーに関する補足情報。                                   |
| `http.url`      | 文字列 | HTTP URL。                                                                                   |

### 特定のログを破棄する{#discard-specific-logs}

`beforeSend` コールバック関数を使用すると、Datadog に送信される前にログを破棄することもできます。

ステータスが 404 のネットワークエラーを破棄するには: 

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
import { datadogLogs } from '@datadog/browser-logs'

datadogLogs.init({
    ...,
    beforeSend: (log) => {
        // discard 404 network errors
        if (log.http && log.http.status_code === 404) {
          return false
        }
    },
    ...
});
```

{{% /tab %}}
{{% tab "CDN async" %}}

```javascript
window.DD_LOGS.onReady(function() {
    window.DD_LOGS.init({
        ...,
        beforeSend: (log) => {
          // discard 404 network errors
          if (log.http && log.http.status_code === 404) {
            return false
          }
        },
        ...
    })
})
```

**注**: 初期 API 呼び出しは、`window.DD_LOGS.onReady()` コールバックでラップする必要があります。これにより、SDK が適切に読み込まれた後にのみコードが実行されるようになります。

{{% /tab %}}
{{% tab "CDN sync" %}}

```javascript
window.DD_LOGS &&
    window.DD_LOGS.init({
        ...,
        beforeSend: (log) => {
          // discard 404 network errors
          if (log.http && log.http.status_code === 404) {
            return false
          }
        },
        ...
    });
```

**注**: `window.DD_LOGS` チェックは、SDK の読み込みに失敗した際の問題を防ぎます。

{{% /tab %}}
{{< /tabs >}}

### 複数のロガーを定義する{#define-multiple-loggers}

Datadog ブラウザログ SDK にはデフォルトのロガーが含まれていますが、別のロガーを定義することもできます。

#### 新しいロガーを作成する{#create-a-new-logger}

Datadog ブラウザログ SDK の初期化後、API `createLogger` を使用して新しいロガーを定義します: 

```typescript
createLogger (name: string, conf?: {
    level?: 'debug' | 'info' | 'warn' | 'error',
    handler?: 'http' | 'console' | 'silent',
    context?: Context
})
```

**注**: これらのパラメータは、[setLevel](#filter-by-status)、[setHandler](#change-the-destination)、および [setContext](#overwrite-context) API で設定できます。

#### カスタムロガーを取得する{#get-a-custom-logger}

ロガーの作成後、API を使用して JavaScript コードの任意の場所からアクセスします: 

```typescript
getLogger(name: string)
```

{{< tabs >}}
{{% tab "NPM" %}}

例えば、他のすべてのロガーとともに定義された `signupLogger` があるとします: 

```javascript
import { datadogLogs } from '@datadog/browser-logs'

datadogLogs.createLogger('signupLogger', {
  level: 'info',
  handler: 'http',
  context: { env: 'staging' }
})
```

その後、コードの別の部分で次のように使用できます: 

```javascript
import { datadogLogs } from '@datadog/browser-logs'

const signupLogger = datadogLogs.getLogger('signupLogger')
signupLogger.info('Test sign up completed')
```

{{% /tab %}}
{{% tab "CDN async" %}}

例えば、他のすべてのロガーとともに定義された `signupLogger` があるとします: 

```javascript
window.DD_LOGS.onReady(function () {
  const signupLogger = window.DD_LOGS.createLogger('signupLogger', {
    level: 'info',
    handler: 'http',
    context: { env: 'staging' }
  })
})
```

その後、コードの別の部分で次のように使用できます: 

```javascript
window.DD_LOGS.onReady(function () {
  const signupLogger = window.DD_LOGS.getLogger('signupLogger')
  signupLogger.info('Test sign up completed')
})
```

**注**: 初期 API 呼び出しは、`window.DD_LOGS.onReady()` コールバックでラップする必要があります。これにより、SDK が適切に読み込まれた後にのみコードが実行されるようになります。

{{% /tab %}}
{{% tab "CDN sync" %}}

例えば、他のすべてのロガーとともに定義された `signupLogger` があるとします: 

```javascript
if (window.DD_LOGS) {
  const signupLogger = window.DD_LOGS.createLogger('signupLogger', {
    level: 'info',
    handler: 'http',
    context: { env: 'staging' }
  })
}
```

その後、コードの別の部分で次のように使用できます: 

```javascript
if (window.DD_LOGS) {
  const signupLogger = window.DD_LOGS.getLogger('signupLogger')
  signupLogger.info('Test sign up completed')
}
```

**注**: `window.DD_LOGS` チェックは、SDK の読み込みに失敗した際の問題を防ぎます。

{{% /tab %}}
{{< /tabs >}}

### コンテキストを上書き{#overwrite-context}

#### グローバルコンテキスト{#global-context}

Datadog ブラウザログ SDK の初期化後、次の操作ができます: 

- `setGlobalContext (context: object)` APIを使用して、すべてのロガーのコンテキスト全体を設定します。
- `setGlobalContextProperty (key: string, value: any)` APIを使用して、すべてのロガーにコンテキストを追加します。
- `getGlobalContext ()` APIを使用して、グローバルコンテキスト全体を取得します。
- `removeGlobalContextProperty (key: string)` APIを使用して、コンテキストプロパティを削除します。
- `clearGlobalContext ()` APIを使用して、既存のすべてのコンテキストプロパティをクリアします。

> Log Browser SDK v4.17.0 では、いくつかの API 名が更新されました: 
>
`getLoggerGlobalContext` の代わりに > - `getGlobalContext`
`setLoggerGlobalContext` の代わりに > - `setGlobalContext`
`addLoggerGlobalContext` の代わりに > - `setGlobalContextProperty`
`removeLoggerGlobalContext` の代わりに > - `removeGlobalContextProperty`

{{< tabs >}}
{{% tab "NPM" %}}

NPM の場合は、以下を使用します: 

```javascript
import { datadogLogs } from '@datadog/browser-logs'

datadogLogs.setGlobalContext({ env: 'staging' })

datadogLogs.setGlobalContextProperty('referrer', document.referrer)

datadogLogs.getGlobalContext() // => {env: 'staging', referrer: ...}

datadogLogs.removeGlobalContextProperty('referrer')

datadogLogs.getGlobalContext() // => {env: 'staging'}

datadogLogs.clearGlobalContext()

datadogLogs.getGlobalContext() // => {}
```

{{% /tab %}}
{{% tab "CDN async" %}}

CDN async の場合は、以下を使用します: 

```javascript
window.DD_LOGS.onReady(function () {
  window.DD_LOGS.setGlobalContext({ env: 'staging' })
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.setGlobalContextProperty('referrer', document.referrer)
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.getGlobalContext() // => {env: 'staging', referrer: ...}
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.removeGlobalContextProperty('referrer')
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.getGlobalContext() // => {env: 'staging'}
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.clearGlobalContext()
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.getGlobalContext() // => {}
})
```

**注**: 初期 API 呼び出しは、`window.DD_LOGS.onReady()` コールバックでラップする必要があります。これにより、SDK が適切に読み込まれた後にのみコードが実行されるようになります。

{{% /tab %}}
{{% tab "CDN sync" %}}

CDN sync の場合は、以下を使用します: 

```javascript
window.DD_LOGS && window.DD_LOGS.setGlobalContext({ env: 'staging' })

window.DD_LOGS && window.DD_LOGS.setGlobalContextProperty('referrer', document.referrer)

window.DD_LOGS && window.DD_LOGS.getGlobalContext() // => {env: 'staging', referrer: ...}

window.DD_LOGS && window.DD_LOGS.removeGlobalContextProperty('referrer')

window.DD_LOGS && window.DD_LOGS.getGlobalContext() // => {env: 'staging'}

window.DD_LOGS && window.DD_LOGS.clearGlobalContext()

window.DD_LOGS && window.DD_LOGS.getGlobalContext() // => {}
```

**注**: `window.DD_LOGS` チェックは、SDK の読み込みに失敗した際の問題を防ぎます。

{{% /tab %}}
{{< /tabs >}}

#### ユーザーコンテキスト {#user-context}

Datadog logs SDK には、生成されたログに `User` を関連付けるための便利な関数が用意されています。

- `setUser (newUser: User)` APIを使用して、すべてのロガーのユーザーを設定します。
- `setUserProperty (key: string, value: any)` API を使用して、すべてのロガーにユーザープロパティを追加または変更します。
- `getUser ()` API を使用して、現在保存されているユーザーを取得します。
- `removeUserProperty (key: string)` API を使用して、ユーザープロパティを削除します。
- `clearUser ()` API を使用して、既存のユーザープロパティをすべてクリアします。

**注**: ユーザーコンテキストは、グローバルコンテキストの前に適用されます。したがって、グローバルコンテキストに含まれる各ユーザープロパティは、ログ生成時にユーザーコンテキスト内の対応するプロパティを上書きします。

{{< tabs >}}
{{% tab "NPM" %}}

NPM の場合は、以下を使用します:

```javascript
import { datadogLogs } from '@datadog/browser-logs'

datadogLogs.setUser({ id: '1234', name: 'John Doe', email: 'john@doe.com' })
datadogLogs.setUserProperty('type', 'customer')
datadogLogs.getUser() // => {id: '1234', name: 'John Doe', email: 'john@doe.com', type: 'customer'}

datadogLogs.removeUserProperty('type')
datadogLogs.getUser() // => {id: '1234', name: 'John Doe', email: 'john@doe.com'}

datadogLogs.clearUser()
datadogLogs.getUser() // => {}
```

{{% /tab %}}
{{% tab "CDN async" %}}

CDN async の場合は、以下を使用します:

```javascript
window.DD_LOGS.onReady(function () {
  window.DD_LOGS.setUser({ id: '1234', name: 'John Doe', email: 'john@doe.com' })
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.setUserProperty('type', 'customer')
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.getUser() // => {id: '1234', name: 'John Doe', email: 'john@doe.com', type: 'customer'}
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.removeUserProperty('type')
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.getUser() // => {id: '1234', name: 'John Doe', email: 'john@doe.com'}
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.clearUser()
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.getUser() // => {}
})
```

**注**: 初期の API 呼び出しは、`window.DD_LOGS.onReady()` コールバックでラップする必要があります。これにより、SDK が適切に読み込まれた後にのみコードが実行されるようになります。

{{% /tab %}}
{{% tab "CDN sync" %}}

CDN sync の場合は、以下を使用します:

```javascript
window.DD_LOGS && window.DD_LOGS.setUser({ id: '1234', name: 'John Doe', email: 'john@doe.com' })

window.DD_LOGS && window.DD_LOGS.setUserProperty('type', 'customer')

window.DD_LOGS && window.DD_LOGS.getUser() // => {id: '1234', name: 'John Doe', email: 'john@doe.com', type: 'customer'}

window.DD_LOGS && window.DD_LOGS.removeUserProperty('type')

window.DD_LOGS && window.DD_LOGS.getUser() // => {id: '1234', name: 'John Doe', email: 'john@doe.com'}

window.DD_LOGS && window.DD_LOGS.clearUser()

window.DD_LOGS && window.DD_LOGS.getUser() // => {}
```

**注**: `window.DD_LOGS` チェックは、SDK の読み込みに失敗した際の問題を防ぎます。

{{% /tab %}}
{{< /tabs >}}

#### アカウントコンテキスト {#account-context}

Datadog ログ SDK には、生成されたログに `Account` を関連付けるための便利な機能が用意されています。

- `setAccount (newAccount: Account)` API を使用して、すべてのロガーのアカウントを設定します。
- `setAccountProperty (key: string, value: any)` API を使用して、すべてのロガーにアカウントプロパティを追加または変更します。
- `getAccount ()` API を使用して、現在保存されているアカウントを取得します。
- `removeAccountProperty (key: string)` API を使用して、アカウントプロパティを削除します。
- `clearAccount ()` API を使用して、既存のアカウントプロパティをすべてクリアします。

**注**: アカウントコンテキストは、グローバルコンテキストの前に適用されます。したがって、グローバルコンテキストに含まれる各アカウントプロパティは、ログ生成時にアカウントコンテキスト内の対応するプロパティを上書きします。

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
import { datadogLogs } from '@datadog/browser-logs'

datadogLogs.setAccount({ id: '1234', name: 'My Company Name' })
datadogLogs.setAccountProperty('type', 'premium')
datadogLogs.getAccount() // => {id: '1234', name: 'My Company Name', type: 'premium'}

datadogLogs.removeAccountProperty('type')
datadogLogs.getAccount() // => {id: '1234', name: 'My Company Name'}

datadogLogs.clearAccount()
datadogLogs.getAccount() // => {}
```

{{% /tab %}}
{{% tab "CDN async" %}}

```javascript
window.DD_LOGS.onReady(function () {
  window.DD_LOGS.setAccount({ id: '1234', name: 'My Company Name' })
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.setAccountProperty('type', 'premium')
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.getAccount() // => {id: '1234', name: 'My Company Name', type: 'premium'}
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.removeAccountProperty('type')
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.getAccount() // => {id: '1234', name: 'My Company Name'}
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.clearAccount()
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.getAccount() // => {}
})
```

**注**: 初期の API 呼び出しは、`window.DD_LOGS.onReady()` コールバックでラップする必要があります。これにより、SDK が適切に読み込まれた後にのみコードが実行されるようになります。

{{% /tab %}}
{{% tab "CDN sync" %}}

```javascript
window.DD_LOGS && window.DD_LOGS.setAccount({ id: '1234', name: 'My Company Name' })

window.DD_LOGS && window.DD_LOGS.setAccountProperty('type', 'premium')

window.DD_LOGS && window.DD_LOGS.getAccount() // => {id: '1234', name: 'My Company Name', type: 'premium'}

window.DD_LOGS && window.DD_LOGS.removeAccountProperty('type')

window.DD_LOGS && window.DD_LOGS.getAccount() // => {id: '1234', name: 'My Company Name'}

window.DD_LOGS && window.DD_LOGS.clearAccount()

window.DD_LOGS && window.DD_LOGS.getAccount() // => {}
```

**注**: `window.DD_LOGS` チェックは、SDK の読み込みに失敗した際の問題を防ぎます。

{{% /tab %}}
{{< /tabs >}}

#### コンテキストのライフサイクル {#contexts-life-cycle}

デフォルトでは、コンテキストは現在のページのメモリに保存されるため、次のことはできません:

- ページの完全なリロード後もコンテキストを保持する
- 同じセッションの異なるタブやウィンドウ間でコンテキストを共有する

セッションのすべてのイベントに追加するには、すべてのページにアタッチする必要があります。

ブラウザ SDK の v4.49.0 で `storeContextsAcrossPages` 設定オプションが導入されたことにより、これらのコンテキストを [`localStorage`][9] に保存できるようになり、以下の動作が可能になります:

- コンテキストは完全なリロード後も保持される
- コンテキストは同じオリジンで開かれたタブ間で同期される

ただし、この機能にはいくつかの **制限** があります:

- `localStorage` に保存されたデータはユーザーセッションを超えて保持されるため、これらのコンテキストに個人を特定できる情報(PII)を設定することは推奨されない
- この機能は、`localStorage` のデータが同一オリジン内 (login.site.com ≠ app.site.com) でのみ共有されるため、`trackSessionAcrossSubdomains` オプションと互換性がない
- `localStorage` はオリジンごとに 5 MiB に制限されているため、アプリケーション固有のデータ、Datadog コンテキスト、および `localStorage` に保存されるその他のサードパーティデータは、問題を回避するためにこの制限内に収める必要がある

#### ロガーコンテキスト {#logger-context}

ロガーを作成した後、以下のことが可能です:

- `setContext (context: object)` API を使用して、ロガーのコンテキスト全体を設定します。
- `setContextProperty (key: string, value: any)` API を使用して、ロガーのコンテキストプロパティを設定します:

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
import { datadogLogs } from '@datadog/browser-logs'

datadogLogs.setContext("{'env': 'staging'}")

datadogLogs.setContextProperty('referrer', document.referrer)
```

{{% /tab %}}
{{% tab "CDN async" %}}

```javascript
window.DD_LOGS.onReady(function () {
  window.DD_LOGS.setContext("{'env': 'staging'}")
})

window.DD_LOGS.onReady(function () {
  window.DD_LOGS.setContextProperty('referrer', document.referrer)
})
```

**注**: 初期の API 呼び出しは、`window.DD_LOGS.onReady()` コールバックでラップする必要があります。これにより、SDK が適切に読み込まれた後にのみコードが実行されるようになります。

{{% /tab %}}
{{% tab "CDN sync" %}}

```javascript
window.DD_LOGS && window.DD_LOGS.setContext("{'env': 'staging'}")

window.DD_LOGS && window.DD_LOGS.setContextProperty('referrer', document.referrer)
```

**注**: `window.DD_LOGS` チェックは、SDK の読み込みに失敗した際の問題を防ぎます。

{{% /tab %}}
{{< /tabs >}}

### マイクロフロントエンドへの帰属 {#micro-frontend-attribution}

[Browser Logs SDK version 7.16.0][15] 以降では、ログは各マイクロフロントエンドの `service` および `version` に帰属します。シェルアプリケーションで Logs SDK を 1 回初期化します。

各マイクロフロントエンドの Datadog ビルドプラグインでソースコードコンテキストを設定します。例えば、`@datadog/webpack-plugin` をインストールし、webpack 設定に追加します:

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
    plugins: [
        datadogWebpackPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'checkout',
                    version: '1.0.0',
                },
            },
        }),
    ],
};
```

RUM(リアルユーザーモニタリング) SDK は不要です。一致するバンドルに対応するログにはそのバンドルのサービスとバージョンが使用され、その他のログにはシェルのデフォルト値が適用されます。

### ステータスでフィルタリング {#filter-by-status}

Datadog ブラウザログ SDK の初期化後、API を使用してロガーの最小ログレベルを設定します:

```typescript
setLevel (level?: 'debug' | 'info' | 'warn' | 'error')
```

指定されたレベル以上のステータスを持つログのみが送信されます。

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
import { datadogLogs } from '@datadog/browser-logs'

datadogLogs.logger.setLevel('<LEVEL>')
```

{{% /tab %}}
{{% tab "CDN async" %}}

```javascript
window.DD_LOGS.onReady(function () {
  window.DD_LOGS.logger.setLevel('<LEVEL>')
})
```

**注**: 初期の API 呼び出しは、`window.DD_LOGS.onReady()` コールバックでラップする必要があります。これにより、SDK が適切に読み込まれた後にのみコードが実行されるようになります。

{{% /tab %}}
{{% tab "CDN sync" %}}

```javascript
window.DD_LOGS && window.DD_LOGS.logger.setLevel('<LEVEL>')
```

**注**: `window.DD_LOGS` チェックは、SDK の読み込みに失敗した際の問題を防ぎます。

{{% /tab %}}
{{< /tabs >}}

### 送信先の変更 {#change-the-destination}

デフォルトでは、Datadog ブラウザログ SDK によって作成されたロガーは、Datadog にログを送信します。Datadog ブラウザログ SDK の初期化後、ロガーを次のように構成できます:

- `console` と Datadog にログを送信する (`http`)
- `console` にのみログを送信する
- ログを一切送信しない (`silent`)

```typescript
setHandler (handler?: 'http' | 'console' | 'silent' | Array<handler>)
```

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
import { datadogLogs } from '@datadog/browser-logs'

datadogLogs.logger.setHandler('<HANDLER>')
datadogLogs.logger.setHandler(['<HANDLER1>', '<HANDLER2>'])
```

{{% /tab %}}

{{% tab "CDN async" %}}

```javascript
window.DD_LOGS.onReady(function () {
  window.DD_LOGS.logger.setHandler('<HANDLER>')
  window.DD_LOGS.logger.setHandler(['<HANDLER1>', '<HANDLER2>'])
})
```

**注**: 初期の API 呼び出しは、`window.DD_LOGS.onReady()` コールバックでラップする必要があります。これにより、SDK が適切に読み込まれた後にのみコードが実行されるようになります。

{{% /tab %}}
{{% tab "CDN sync" %}}

CDN sync の場合は、以下を使用します:

```javascript
window.DD_LOGS && window.DD_LOGS.logger.setHandler('<HANDLER>')
window.DD_LOGS && window.DD_LOGS.logger.setHandler(['<HANDLER1>', '<HANDLER2>'])
```

**注**: `window.DD_LOGS` チェックは、SDK の読み込みに失敗した際の問題を防ぎます。

{{% /tab %}}
{{< /tabs >}}

### ユーザーのトラッキング同意 {#user-tracking-consent}

GDPR(一般データ保護規則)、CCPA(カリフォルニア州消費者プライバシー法)、および同様の規制に準拠するため、Logs Browser SDK では初期化時にトラッキング同意の値を指定できます。

`trackingConsent` 初期化パラメータには、以下のいずれかの値を指定できます:

1. `"granted"`: Logs Browser SDK がデータの収集を開始し、Datadog に送信します。
2. `"not-granted"`: Logs Browser SDK はデータを収集しません。

Logs Browser SDK の初期化後にトラッキング同意の値を変更するには、`setTrackingConsent()` API 呼び出しを使用します。Logs Browser SDK は、新しい値に応じて動作を変更します:

- `"granted"` から `"not-granted"` に変更すると、Logs セッションが停止し、Datadog へのデータ送信が停止します。
- `"not-granted"` から `"granted"` に変更すると、以前のセッションがアクティブでない場合は新しい Logs セッションが作成され、データ収集が再開されます。

この状態は、タブ間で同期されず、ページ遷移後も保持されません。Logs Browser SDK の初期化時、または `setTrackingConsent()` を使用して、ユーザーの判断を指定する必要があります。

`init()`の前に`setTrackingConsent()`が使用された場合、提供された値が初期化パラメータよりも優先されます。

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
import { datadogLogs } from '@datadog/browser-logs';

datadogLogs.init({
    ...,
    trackingConsent: 'not-granted'
});

acceptCookieBannerButton.addEventListener('click', function() {
    datadogLogs.setTrackingConsent('granted');
});
```

{{% /tab %}}
{{% tab "CDN async" %}}

```javascript
window.DD_LOGS.onReady(function() {
    window.DD_LOGS.init({
        ...,
        trackingConsent: 'not-granted'
    });
});

acceptCookieBannerButton.addEventListener('click', () => {
    window.DD_LOGS.onReady(function() {
        window.DD_LOGS.setTrackingConsent('granted');
    });
});
```

{{% /tab %}}
{{% tab "CDN sync" %}}

```javascript
window.DD_LOGS && window.DD_LOGS.init({
  ...,
  trackingConsent: 'not-granted'
});

acceptCookieBannerButton.addEventListener('click', () => {
    window.DD_LOGS && window.DD_LOGS.setTrackingConsent('granted');
});
```

{{% /tab %}}
{{< /tabs >}}

### 内部コンテキストへのアクセス{#access-internal-context}

Datadog browser logs SDK が初期化された後、SDK の内部コンテキストにアクセスできます。これにより、`session_id`にアクセスできるようになります。

```typescript
getInternalContext (startTime?: 'number' | undefined)
```

オプションで`startTime`パラメータを使用して、特定の時点のコンテキストを取得できます。パラメータを省略した場合は、現在のコンテキストが返されます。

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
import { datadogLogs } from '@datadog/browser-logs'

datadogLogs.getInternalContext() // { session_id: "xxxx-xxxx-xxxx-xxxx" }
```

{{% /tab %}}

{{% tab "CDN async" %}}

```javascript
window.DD_LOGS.onReady(function () {
  window.DD_LOGS.getInternalContext() // { session_id: "xxxx-xxxx-xxxx-xxxx" }
})
```

{{% /tab %}}
{{% tab "CDN sync" %}}

```javascript
window.DD_LOGS && window.DD_LOGS.getInternalContext() // { session_id: "xxxx-xxxx-xxxx-xxxx" }
```

{{% /tab %}}
{{< /tabs >}}

<!-- Note: all URLs should be absolute -->

[1]: https://app.datadoghq.com/organization-settings/client-tokens
[4]: https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-logs.LogsInitConfiguration.html
[5]: /ja/logs/log_collection/javascript/#user-tracking-consent
[6]: /ja/integrations/content_security_policy_logs/#use-csp-with-real-user-monitoring-and-session-replay
[7]: /ja/logs/explorer/
[8]: <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error>
[9]: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
[11]: /ja/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser#modify-rum-events
[12]: /ja/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser#drop-rum-events
[14]: /ja/real_user_monitoring/guide/upload-webassembly-symbols/
[15]: https://github.com/DataDog/browser-sdk/releases/tag/v7.16.0
[16]: /ja/logs/log_collection/javascript/#micro-frontend-attribution
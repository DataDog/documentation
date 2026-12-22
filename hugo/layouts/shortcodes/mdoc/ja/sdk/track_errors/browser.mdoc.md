Browser SDK は、エラーメッセージやスタックトレース(利用可能な場合)を含むフロントエンドエラーを収集します。Error Tracking 製品でこれらのエラーをトリアージおよび管理する方法については、[Browser Error Tracking][1] を参照します。

Browser SDK がエラーを収集すると: 

* エラーは RUM の [Error event][2] としてキャプチャされます。
* Error イベントを含むセッションを対象とする [Retention Filters][3] は、現在のセッションを保持します。
* [RUM metrics][4] の `rum.measure.error`、`rum.measure.session.error`、および `rum.measure.view.error_free` は、セッションが保持されるかどうかにかかわらず更新されます。
* エラーは [Error Tracking][5] でキャプチャされます。

[Error Tracking rules][6] は _Error イベント_には適用されず、RUM は Error Tracking の [無視および除外された問題][7] に一致する Error イベントを引き続き記録します。エラーが Error イベントとして記録されないようにするには、Datadog に送信される前に [`beforeSend` コールバックを使用して][8]破棄します。

## エラーの自動報告 {% #automated-error-reporting %}

RUM を有効にすると、Browser SDK は未処理の JavaScript エラー、未処理の Promise 拒否、および報告されたエラー(CSP 違反や非推奨機能の使用など)を自動的にキャプチャします。

### エラーソース{% #error-sources %}

フロントエンドエラーは、いくつかの異なるソースから発生します。

- **agent**: SDK の実行から
- **console**: `console.error()` API 呼び出しから
- **custom**: [`addError` API](#manual-error-reporting) で送信
- **report**: `ReportingObserver` APIから
- **source**: ソースコード内の未処理の例外または未処理の Promise 拒否から

エラーに対して収集される属性については、[収集されるデータ][9] を参照します。

### WebAssembly エラー追跡の構成{% #configure-webassembly-error-tracking %}

WebAssembly (WASM) エラーを追跡するには、Browser SDK WASM プラグインをインストールします。プラグインと RUM Browser SDK には同じバージョンを使用します: 

```shell
npm install --save-exact \
  @datadog/browser-rum@<VERSION> \
  @datadog/browser-plugin-wasm@<VERSION>
```

RUMを初期化する際にプラグインを登録します。

```javascript
import { makeWasmPlugin } from '@datadog/browser-plugin-wasm';
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
  // ...
  plugins: [makeWasmPlugin()],
});
```

WASM モジュールを読み込む前に RUM を初期化します。このプラグインは、ブラウザの `WebAssembly` API で作成されたモジュールを監視し、WASM スタックフレームを含むエラーにその URL とビルド ID を追加します。これにより、アプリケーションが複数のモジュールを読み込む際に、Datadog が正しいビルド ID を選択できるようになります。

未処理のエラーは自動的に収集されます。処理済みの WASM エラーを報告するには、`Error` オブジェクトを [`addError()`](#manual-error-reporting) に渡します。

次に、[WebAssembly シンボルをアップロード][10]して、エラーをシンボル化します。

## 手動エラー報告{% #manual-error-reporting %}

Browser SDK で自動的に追跡されない、処理済みの例外、処理済みの Promise 拒否、その他のエラーを `addError()` API で監視します。

```javascript
addError(
    error: unknown,
    context?: Context
);
```

**注**: [Error Tracking][5] は、ソースが `custom`、`source`、`report`、または `console` に設定され、スタックトレースを含むエラーを処理します。その他のソース（`network` など）で送信されたエラーや、ブラウザ拡張機能から送信されたエラーは、Error Tracking では処理されません。

{% tabs %}
{% tab label="npm" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

// Send a custom error with context
const error = new Error('Something wrong occurred.');

datadogRum.addError(error, {
    pageStatus: 'beta',
});

// Send a network error
fetch('<SOME_URL>').catch(function(error) {
    datadogRum.addError(error);
})

// Send a handled exception error
try {
    //Some code logic
} catch (error) {
    datadogRum.addError(error);
}
```

{% /tab %}
{% tab label="CDN 非同期" %}

```javascript
// Send a custom error with context
const error = new Error('Something wrong occurred.');

window.DD_RUM.onReady(function() {
    window.DD_RUM.addError(error, {
        pageStatus: 'beta',
    });
});

// Send a network error
fetch('<SOME_URL>').catch(function(error) {
    window.DD_RUM.onReady(function() {
        window.DD_RUM.addError(error);
    });
})

// Send a handled exception error
try {
    //Some code logic
} catch (error) {
    window.DD_RUM.onReady(function() {
        window.DD_RUM.addError(error);
    })
}
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
// Send a custom error with context
const error = new Error('Something wrong occurred.');

window.DD_RUM && window.DD_RUM.addError(error, {
    pageStatus: 'beta',
});

// Send a network error
fetch('<SOME_URL>').catch(function(error) {
    window.DD_RUM && window.DD_RUM.addError(error);
})

// Send a handled exception error
try {
    //Some code logic
} catch (error) {
    window.DD_RUM && window.DD_RUM.addError(error);
}
```

{% /tab %}
{% /tabs %}

### React エラー境界の計測{% #react-error-boundaries-instrumentation %}

RUM Browser SDK `addError()` API を使用して、React [エラー境界][11]を計測し、React のレンダリングエラーを監視できます。

収集されたレンダリングエラーにはコンポーネントスタックが含まれており、[ソースマップをアップロード](#upload-debug-symbols-to-get-deobfuscated-stack-traces)した後は、他のエラーのスタックトレースと同様に難読化が解除されます。

監視のために React エラー境界を計測するには、以下を使用します。

{% tabs %}
{% tab label="npm" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

class ErrorBoundary extends React.Component {
  ...

  componentDidCatch(error, info) {
    const renderingError = new Error(error.message);
    renderingError.name = `ReactRenderingError`;
    renderingError.stack = info.componentStack;
    renderingError.cause = error;

    datadogRum.addError(renderingError);
  }

  ...
}
```

{% /tab %}
{% tab label="CDN 非同期" %}

```javascript
class ErrorBoundary extends React.Component {
  ...

  componentDidCatch(error, info) {
    const renderingError = new Error(error.message);
    renderingError.name = `ReactRenderingError`;
    renderingError.stack = info.componentStack;
    renderingError.cause = error;

    DD_RUM.onReady(function() {
       DD_RUM.addError(renderingError);
    });
  }

  ...
}
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
class ErrorBoundary extends React.Component {
  ...

  componentDidCatch(error, info) {
    const renderingError = new Error(error.message);
    renderingError.name = `ReactRenderingError`;
    renderingError.stack = info.componentStack;
    renderingError.cause = error;

     window.DD_RUM &&
       window.DD_RUM.addError(renderingError);

  }

  ...
}
```

{% /tab %}
{% /tabs %}

## dd_context を使用したローカルエラーコンテキストの添付{% #attach-local-error-context-with-dd-context %}

エラーをキャプチャする際、エラーの発生時に追加のコンテキストを提供できます。`addError()` API を通じて追加情報を渡す代わりに、`dd_context` プロパティをエラーインスタンスに直接アタッチします。RUM Browser SDK は、このプロパティを自動的に検出し、最終的なエラーイベントコンテキストにマージします。

```javascript
const error = new Error('Something went wrong')
error.dd_context = { component: 'Menu', param: 123, }
throw error
```

## デバッグシンボルをアップロードして難読化が解除されたスタックトレースを取得{% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

JavaScript ソースコードがミニファイされている場合は、ソースマップを Datadog にアップロードしてスタックトレースの難読化を解除してください。特定のエラーについて、関連するスタックトレースの各フレームのファイルパス、行番号、コードスニペットにアクセスできます。

1. JavaScript バンドラーを設定して、`sourcesContent` 属性に関連するソースコードを含むソースマップを生成します。各ソースマップと関連するミニファイ済みファイルの合計サイズは、**800 MB** を超えないようにしてください。
2. 以下のいずれかの方法でソースマップをアップロードします: 

   {% tabs %}
   {% tab label="ビルドプラグイン(推奨)" %}

   [Datadog ビルドプラグイン][12] (webpack、Vite、Rollup、esbuild、または Rspack)を使用して、ビルド中にデバッグ ID を注入し、ソースマップをアップロードします。例えば、webpack の場合: 

   ```javascript
   // webpack.config.js
   const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

   module.exports = {
     plugins: [
       datadogWebpackPlugin({
         auth: {
           apiKey: process.env.DATADOG_API_KEY,
           site: 'datadoghq.com',
         },
         sourcemaps: {
           debugId: true,
           upload: true,
         },
       }),
     ],
   };
   ```

   {% /tab %}
   {% tab label="Datadog CLI" %}

   1. `@datadog/datadog-ci` を `package.json` ファイルに追加します。
   2. [専用の Datadog API キーを作成][13]し、`DD_API_KEY` という名前の環境変数としてエクスポートします。US1 以外のサイトの場合は、`DD_SITE` に [Datadog サイト][14]を設定してエクスポートします。
   3. ビルド後、デバッグ ID を注入し、JavaScript バンドルと共にソースマップをアップロードします: 

      ```bash
      datadog-ci sourcemaps inject /path/to/dist
      datadog-ci sourcemaps upload /path/to/dist --debug-id
      ```

   {% /tab %}
   {% /tabs %}

3. [Explore RUM Debug Symbols][15] ページで、アップロードされたファイルを確認します。

また、サービスやバージョンごとにソースマップを照合したり、WebAssemblyデバッグシンボルをアップロードしたり、スタックフレームをソースコードにリンクしたりすることもできます。詳細については、[Upload JavaScript Source Maps][16] を参照します。

## トラブルシューティング {% #troubleshooting %}

### スクリプトエラー {% #script-error %}

セキュリティ上の理由から、ブラウザはクロスオリジンのスクリプトによって発生したエラーの詳細を非表示にします。この場合、[{% ui %}Error Details{% /ui %}](エラー詳細) タブには、最小限のメッセージ「Script error.」を伴うエラーが表示されます。

{% img src="real_user_monitoring/browser/script-error.png" alt="リアルユーザーモニタリングのスクリプトエラーの例" style="width:75%;" /%}

クロスオリジンスクリプトの詳細や詳細が非表示になる理由については、[CORS][17]および[グローバルイベントハンドラーに関するこの注記][18]を参照してください。このエラーが発生する可能性のある理由をいくつか挙げます。
- JavaScript ファイルが異なるホスト名でホストされている(例: `example.com` は `static.example.com` のアセットを含んでいる)。
- Web サイトに、CDN でホストされている JavaScript ライブラリが含まれている。
- Web サイトに、プロバイダーのサーバーでホストされているサードパーティの JavaScript ライブラリが含まれている。

以下の 2 つの手順に従って、クロスオリジンのスクリプトを可視化します: 
1. [`crossorigin="anonymous"`][19] を使用して JavaScript ライブラリを呼び出します。

    `crossorigin="anonymous"`を使用すると、スクリプトを取得するためのリクエストが安全に実行されます。Cookie や HTTP 認証を通じて機密データが転送されることはありません。

2. [`Access-Control-Allow-Origin`][20] HTTP レスポンスヘッダーを設定します: 

    - `Access-Control-Allow-Origin: *` すべてのオリジンによるリソースの取得を許可します。
    - `Access-Control-Allow-Origin: example.com` 許可する単一のオリジンを指定します。サーバーが複数のオリジンからのクライアントをサポートしている場合は、リクエストを行う特定のクライアントのオリジンを返す必要があります。

[1]: /ja/error_tracking/frontend/browser/
[2]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/search/#event-types
[3]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[4]: /ja/real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/
[5]: /ja/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[6]: /ja/error_tracking/manage_data_collection
[7]: /ja/error_tracking/issue_states#excluding-an-issue
[8]: /ja/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser
[9]: /ja/real_user_monitoring/setup/data_collected/?platform=browser#error-attributes
[10]: /ja/real_user_monitoring/guide/upload-webassembly-symbols/
[11]: https://legacy.reactjs.org/docs/error-boundaries.html
[12]: /ja/real_user_monitoring/setup/additional_plugins/?platform=browser#source-maps
[13]: https://app.datadoghq.com/organization-settings/api-keys
[14]: /ja/getting_started/site/
[15]: https://app.datadoghq.com/source-code/setup/rum
[16]: /ja/real_user_monitoring/guide/upload-javascript-source-maps/
[17]: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
[18]: https://developer.mozilla.org/en-US/docs/Web/API/GlobalEventHandlers/onerror#notes
[19]: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin
[20]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Allow-Origin

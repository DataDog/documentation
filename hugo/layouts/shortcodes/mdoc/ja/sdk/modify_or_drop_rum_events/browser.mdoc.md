<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: lib_src
    option_group_id: rum_browser_sdk_source_options
-->


## RUM(リアルユーザーモニタリング) イベントの変更 {% #modify-rum-events %}

`beforeSend` コールバック関数を使用すると、RUM Browser SDK によって収集されたすべてのイベントに、Datadog に送信される前にアクセスできます。[バージョン 2.13.0][2] 以降、`beforeSend` は RUM Browser SDK によって生成された `event` と、RUM イベントの作成をトリガーした `context` の 2 つの引数を取ります。

```javascript
function beforeSend(event, context)
```

考えられる `context` の値は次のとおりです。

| RUM イベントタイプ | コンテキスト |
|------------------|---------------------------|
| ビュー | [Location][3] |
| アクション | [Event][4] と処理スタック |
| リソース (XHR) | [XMLHttpRequest][5]、[PerformanceResourceTiming][6]、処理スタック |
| リソース (Fetch) | [Request][7]、[Response][8]、[PerformanceResourceTiming][6]、処理スタック |
| リソース (その他) | [PerformanceResourceTiming][6] |
| Error            | [Error][9]                     |
| Long Task        | [PerformanceLongTaskTiming][10] |

例えば、Web アプリケーションの URL に含まれるメールアドレスをマスキングするには、次のようにします。
<!-- NPM -->
   {% if equals($lib_src, "npm") %}
   ```javascript
   import { datadogRum } from '@datadog/browser-rum';

   datadogRum.init({
      ...,
      beforeSend: (event) => {
         // remove email from view url
         event.view.url = event.view.url.replace(/email=[^&]*/, "email=REDACTED")
      },
      ...
   });
   ```
   {% /if %}

   <!-- CDN async -->
   {% if equals($lib_src, "cdn_async") %}
   ```javascript
   window.DD_RUM.onReady(function() {
      window.DD_RUM.init({
         ...,
         beforeSend: (event) => {
               // remove email from view url
               event.view.url = event.view.url.replace(/email=[^&]*/, "email=REDACTED")
         },
         ...
      })
   })
   ```
   {% /if %}

   <!-- CDN sync -->
   {% if equals($lib_src, "cdn_sync") %}
   ```javascript
   window.DD_RUM &&
      window.DD_RUM.init({
         ...,
         beforeSend: (event) => {
               // remove email from view url
               event.view.url = event.view.url.replace(/email=[^&]*/, "email=REDACTED")
         },
         ...
      });
   ```
   {% /if %}

**注**: 他のイベントとは異なり、ビューイベントはライフサイクル中に発生する更新を反映するため、Datadog に複数回送信されます。新しいビューがアクティブな間でも、以前のビューイベントの更新が送信される可能性があります。Datadog は、ビューイベントの内容を変更する際に、この動作に注意することを推奨します。

```javascript
beforeSend: (event) => {
    // discouraged, as the current view name could be applied to both the active view and the previous views
    event.view.name = getCurrentViewName()

    // recommended
    event.view.name = getViewNameForUrl(event.view.url)
}
```

その他の例については、[RUM データのエンリッチと制御ガイド][11] を参照します。

## RUM イベントの破棄 {% #drop-rum-events %}

`beforeSend` API を使用すると、`false` を返すことで RUM イベントを破棄できます。
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
   ...,
   beforeSend: (event) => {
      if (shouldDiscard(event)) {
         return false
      }
      ...
   },
   ...
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        ...,
        beforeSend: (event) => {
            if (shouldDiscard(event)) {
                return false
            },
            ...
        },
        ...
    })
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM &&
    window.DD_RUM.init({
        ...,
        beforeSend: (event) => {
            if (shouldDiscard(event)) {
                return false
            }
            ...
        },
        ...
    });
```
{% /if %}

**注**: ビューイベントと WebSocket イベント (`vital.type:websocket`) は破棄できません。WebSocket イベントの場合、SDK は引き続きイベントを送信し、ブラウザのコンソールに警告を記録します。

## 変更可能な属性 {% #modifiable-attributes %}

以下のイベントプロパティを更新できます。

| 属性 | 型 | 説明 |
| ------------------------------ | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `view.url`                     | 文字列 | アクティブな Web ページの URL。                                                                                                                                                          |
| `view.referrer`                | 文字列 | 現在リクエストされているページへのリンクをたどった直前の Web ページの URL。                                                                                         |
| `view.name`                    | 文字列 | 現在のビューの名前。                                                                                                                                                            |
| `view.performance.lcp.resource_url` | 文字列 |   Largest Contentful Paint のリソース URL。                                                                                                                                |
| `service`                      | 文字列 | アプリケーションのサービス名。                                                                                                                                                   |
| `version`                      | 文字列 | アプリケーションのバージョン。例: 1.2.3、6c44da20、または 2020.02.13。 |
| `action.target.name`           | 文字列 | ユーザーが操作した要素。自動的に収集されたアクションのみ。                                                                                                     |
| `error.message`                | 文字列 | エラーを説明する、簡潔で読みやすい 1 行のメッセージ。                                                                                                                        |
| `error.stack`                 | 文字列 | スタックトレースまたはエラーに関する補足情報。                                                                                                                            |
| `error.resource.url`           | 文字列 | エラーをトリガーしたリソース URL。                                                                                                                                               |
| `resource.url`                 | 文字列 | リソース URL。                                                                                                                                                                        |
| `vital.websocket.url`          | 文字列 | WebSocket 接続の URL。`vital.type:websocket` を持つイベントのみ。[WebSocket URL 内の機密データをマスキングする][12] を参照します。                                                       |
| `vital.websocket.requested_protocols` | 配列 | WebSocket 接続を開く際に要求されるサブプロトコル。`vital.type:websocket` を持つイベントのみ。                                                                             |
| `vital.websocket.selected_protocol` | 文字列 | サーバーが WebSocket 接続用に選択したサブプロトコル。`vital.type:websocket` を持つイベントのみ。                                                                          |
| `vital.websocket.close_reason` | 文字列 | WebSocket 接続が閉じられた理由。`vital.type:websocket` を持つイベントのみ。                                                                                               |
| `long_task.scripts.source_url` | 文字列 | スクリプトのリソース URL                                                                                                                                                                   |
| `long_task.scripts.invoker`    | 文字列 | スクリプトがどのように呼び出されたかを示す意味のある名前                                                                                                                                    |
| `context`                      | オブジェクト | [Global Context API](/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes)、[View Context API](/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-view-attributes)、またはイベントを手動で生成する際 (例: `addError` と **`addAction`**) に追加された属性。|

`vital.websocket.*` プロパティには、Browser SDK v7.16.0 以降が必要です。

RUM Browser SDK は、上記に記載されていないイベントプロパティに加えられた変更を無視します。イベントプロパティの詳細については、[RUM Browser SDK GitHub リポジトリ][1] を参照します。

[1]: https://github.com/DataDog/browser-sdk/blob/main/packages/rum-core/src/rumEvent.types.ts
[2]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v2130
[3]: https://developer.mozilla.org/en-US/docs/Web/API/Location
[4]: https://developer.mozilla.org/en-US/docs/Web/API/Event
[5]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
[6]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming
[7]: https://developer.mozilla.org/en-US/docs/Web/API/Request
[8]: https://developer.mozilla.org/en-US/docs/Web/API/Response
[9]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error
[10]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceLongTaskTiming
[11]: /ja/real_user_monitoring/guide/enrich-and-control-rum-data
[12]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser#redact-sensitive-data-in-websocket-urls

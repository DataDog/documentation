<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: lib_src
    option_group_id: rum_browser_sdk_source_options
-->

## グローバル属性を追加する {% #add-global-attributes %}

グローバル属性（グローバルコンテキスト）は、アプリケーションから収集されたすべての RUM イベントに追加されます。

{% alert level="info" %}
カスタム属性は、ID、フラグ、短いラベルなど、用途を絞った少量の情報に使用することを目的としています。イベントサイズが大幅に増加し、パフォーマンスに影響する可能性があるため、完全な HTTP レスポンスペイロードなどの大きなオブジェクトは添付しないでください。
{% /alert %}

### グローバル属性を追加または更新する {% #add-or-update-a-global-attribute %}

RUM の初期化後、`setGlobalContextProperty(key: string, value: any)` API を使用して、アプリケーションから収集されたすべての RUM イベントに追加のコンテキストを追加します: 
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.setGlobalContextProperty('<CONTEXT_KEY>', <CONTEXT_VALUE>);

// Code example
datadogRum.setGlobalContextProperty('activity', {
    hasPaid: true,
    amount: 23.42
});
```

{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setGlobalContextProperty('<CONTEXT_KEY>', '<CONTEXT_VALUE>');
})

// Code example
window.DD_RUM.onReady(function() {
    window.DD_RUM.setGlobalContextProperty('activity', {
        hasPaid: true,
        amount: 23.42
    });
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM && window.DD_RUM.setGlobalContextProperty('<CONTEXT_KEY>', '<CONTEXT_VALUE>');

// Code example
window.DD_RUM && window.DD_RUM.setGlobalContextProperty('activity', {
    hasPaid: true,
    amount: 23.42
});
```
{% /if %}

### グローバル属性を削除する {% #remove-a-global-attribute %}

以前に定義されたグローバルコンテキストプロパティを削除できます。
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';
datadogRum.removeGlobalContextProperty('<CONTEXT_KEY>');

// Code example
datadogRum.removeGlobalContextProperty('codeVersion');
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.removeGlobalContextProperty('<CONTEXT_KEY>');
})

// Code example
window.DD_RUM.onReady(function() {
    window.DD_RUM.removeGlobalContextProperty('codeVersion');
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM &&
    window.DD_RUM.removeGlobalContextProperty('<CONTEXT_KEY>');

// Code example
window.DD_RUM &&
    window.DD_RUM.removeGlobalContextProperty('codeVersion');
```
{% /if %}

### すべてのグローバル属性を置き換える {% #replace-all-global-attributes %}

`setGlobalContext(context: Context)` API を使用して、すべての RUM イベントのデフォルトコンテキストを置き換えます。
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';
datadogRum.setGlobalContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });

// Code example
datadogRum.setGlobalContext({
    codeVersion: 34,
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setGlobalContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });
})

// Code example
window.DD_RUM.onReady(function() {
    window.DD_RUM.setGlobalContext({
        codeVersion: 34,
    })
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM &&
    window.DD_RUM.setGlobalContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });

// Code example
window.DD_RUM &&
    window.DD_RUM.setGlobalContext({
        codeVersion: 34,
    });
```
{% /if %}

### すべてのグローバル属性をクリアする {% #clear-all-global-attributes %}

`clearGlobalContext` を使用して、グローバルコンテキストをクリアできます。
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.clearGlobalContext();
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
  window.DD_RUM.clearGlobalContext();
});
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM && window.DD_RUM.clearGlobalContext();
```
{% /if %}

### グローバル属性を読み取る {% #read-global-attributes %}

RUM の初期化後、`getGlobalContext()` API を使用してグローバルコンテキストを読み取ります。
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

const context = datadogRum.getGlobalContext();
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
  const context = window.DD_RUM.getGlobalContext();
});
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
const context = window.DD_RUM && window.DD_RUM.getGlobalContext();
```
{% /if %}

**注**: 属性キー名にはスペースや特殊文字を使用しないでください。たとえば、`"Account Tier"` の代わりに `"account_tier"` を使用します。スペースや特殊文字を含むキーは、Datadog UI でファセットとして使用できません。

### コンテキストのライフサイクル {% #contexts-life-cycle %}

デフォルトでは、グローバルコンテキストとユーザーコンテキストは現在のページのメモリに保存されるため、次の状態にはなりません: 

- ページを完全にリロードした後も保持される
- 同じセッションの異なるタブやウィンドウ間で共有される

セッションのすべてのイベントに追加するには、すべてのページにアタッチする必要があります。

[バージョン 4.49.0][3] 以降、`storeContextsAcrossPages` 設定オプションを設定すると、これらのコンテキストを [`localStorage`][4] に保存でき、次の動作が可能になります: 

- 完全なリロード後もコンテキストが保持されます
- 同じオリジンで開かれたタブ間でコンテキストが同期されます

ただし、この機能にはいくつかの**制限**があります。

- これらのコンテキストに個人識別情報 (PII) を設定することは推奨されません。`localStorage` に保存されたデータはユーザーセッションの終了後も保持されるためです。
- この機能は、`localStorage` のデータが同じオリジン間でのみ共有されるため (login.site.com ≠ app.site.com)、`trackSessionAcrossSubdomains` オプションと互換性がありません。
- `localStorage` はオリジンごとに 5 MiB に制限されているため、アプリケーション固有のデータ、Datadog コンテキスト、およびローカルストレージに保存されるその他のサードパーティデータは、問題を避けるためにこの制限内に収める必要があります。

## ビュー属性を追加する {% #add-view-attributes %}

[バージョン 5.28.0][5] 以降、ビューイベントのコンテキストを変更できるようになりました。コンテキストは現在のビューにのみ追加でき、`startView`、`setViewContext`、および `setViewContextProperty` 関数を使用して、その子イベント（`action`、`error`、`timing` など）に反映されます。

### コンテキストを指定してビューを開始する {% #start-a-view-with-context %}

[`startView` オプション][6] を使用してビューを開始する際に、必要に応じてコンテキストを定義できます。

### ビュー属性を追加または更新する {% #add-or-update-a-view-attribute %}

`setViewContextProperty(key: string, value: any)` API を使用して、RUM ビューイベントおよび対応する子イベントのコンテキストを拡充または変更します。
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.setViewContextProperty('<CONTEXT_KEY>', '<CONTEXT_VALUE>');

// Code example
datadogRum.setViewContextProperty('activity', {
    hasPaid: true,
    amount: 23.42
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setViewContextProperty('<CONTEXT_KEY>', '<CONTEXT_VALUE>');
})

// Code example
window.DD_RUM.onReady(function() {
    window.DD_RUM.setViewContextProperty('activity', {
        hasPaid: true,
        amount: 23.42
    });
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM && window.DD_RUM.setViewContextProperty('<CONTEXT_KEY>', '<CONTEXT_VALUE>');

// Code example
window.DD_RUM && window.DD_RUM.setViewContextProperty('activity', {
    hasPaid: true,
    amount: 23.42
});
```
{% /if %}

### ビュー属性を置き換える {% #replace-view-attributes %}

`setViewContext(context: Context)` API を使用して、RUM ビューイベントおよび対応する子イベントのコンテキストを置き換えます。
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';
datadogRum.setViewContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });

// Code example
datadogRum.setViewContext({
    originalUrl: 'shopist.io/department/chairs',
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setViewContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });
})

// Code example
window.DD_RUM.onReady(function() {
    window.DD_RUM.setViewContext({
      originalUrl: 'shopist.io/department/chairs',
    })
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM &&
    window.DD_RUM.setViewContext({ '<CONTEXT_KEY>': '<CONTEXT_VALUE>' });

// Code example
window.DD_RUM &&
    window.DD_RUM.setViewContext({
        originalUrl: 'shopist.io/department/chairs',
    });
```
{% /if %}

## 個別のイベントに属性を追加する {% #add-attributes-to-individual-events %}

個別のイベントの属性については、各トラッキングページ（[ビュー][7]、[アクション][8]、[エラー][9]、[リソース][10]）で説明されています。

グローバル属性やビュー属性、または [機能フラグデータ][2] に加えて、`beforeSend` コールバックを使用して個々のイベントにコンテキスト属性を追加できます。例えば、リクエストが中断されたときに RUM リソースイベントにタグを付けます: 
<!-- NPM -->
   {% if equals($lib_src, "npm") %}
   ```javascript
   import { datadogRum } from '@datadog/browser-rum';

   datadogRum.init({
      ...,
      beforeSend: (event, context) => {
         if (event.type === 'resource' && context.isAborted) {
               event.context.aborted = true
         }
         return true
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
         beforeSend: (event, context) => {
               if (event.type === 'resource' && context.isAborted) {
                  event.context.aborted = true
               }
               return true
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
         beforeSend: (event, context) => {
               if (event.type === 'resource' && context.isAborted) {
                  event.context.aborted = true
               }
               return true
         },
         ...
      });
   ```   
   {% /if %}

RUM Browser SDK は、`event.context` の外側で追加された属性を無視します。

[2]: /ja/real_user_monitoring/enrich_rum_data/track_feature_flags/
[3]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v4490
[4]: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
[5]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v5280
[6]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser#define-the-view-service-version-and-context
[7]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser
[8]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=browser
[9]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[10]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser

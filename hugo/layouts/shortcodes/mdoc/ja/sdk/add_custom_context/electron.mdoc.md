## グローバル属性を追加{% #add-global-attributes %}

メインプロセスから、レンダラーのイベントを含む後続のすべての RUM(リアルユーザーモニタリング) イベントにカスタム属性を付与します。

```typescript
import {
  setGlobalContext,
  setGlobalContextProperty,
  removeGlobalContextProperty,
  clearGlobalContext,
  getGlobalContext,
} from '@datadog/electron-sdk';

setGlobalContext({ team: 'checkout', build: '1.2.3' });

// Update one attribute and leave the others untouched
setGlobalContextProperty('feature_flag', 'new-cart');
removeGlobalContextProperty('feature_flag');

// Read a copy of the current context
const context = getGlobalContext();

clearGlobalContext();
```

SDK(ソフトウェア開発キット) は各イベントの `context` フィールドで属性を送信します。`setGlobalContext` はコンテキスト全体を置き換えます。単一の属性を変更するには、`setGlobalContextProperty` を使用します。

レンダラーは独自のグローバルコンテキストを保持し、Browser SDK の `datadogRum.setGlobalContext` で設定します。SDK はレンダラーのイベントで両方のコンテキストをマージし、キーが競合した場合はレンダラーの値が優先されます。[Browser SDK のカスタムコンテキストの追加][1] を参照してください。

[1]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser

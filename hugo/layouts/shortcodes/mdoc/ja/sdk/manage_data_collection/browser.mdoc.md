トラッキングへの同意を設定するには、[Datadog SDK のインストール](/real_user_monitoring/setup/install/?platform=browser)にある **トラッキングへの同意の設定 (GDPR コンプライアンス)** のステップを参照します。

### 内部コンテキストへのアクセス {% #access-the-internal-context %}

RUM Browser SDK が初期化された後、SDK の内部コンテキストにアクセスできます。これには、セッション ID やアプリケーションの詳細など、SDK が内部で使用するコア識別子とメタデータが含まれます。

以下の属性を確認できます。

| 属性      | 説明                                                       |
| -------------- | ----------------------------------------------------------------- |
| application_id | アプリケーションの ID。                                           |
| session_id     | セッションの ID。                                               |
| user_action    | アクション ID を含むオブジェクト (アクションが見つからない場合は undefined)。|
| view           | 現在のビューイベントに関する詳細を含むオブジェクト。          |

詳細については、[RUM Browser Data Collected][1] を参照します。

例: 

```json
{
  application_id : "xxx",
  session_id : "xxx",
  user_action: { id: "xxx" },
  view : {
    id : "xxx",
    referrer : "",
    url: "http://localhost:8080/",
    name: "homepage"
  }
}
```

オプションで `startTime` パラメータを使用して、特定の時点のコンテキストを取得できます。パラメータを省略した場合は、現在のコンテキストが返されます。

```typescript
getInternalContext (startTime?: 'number' | undefined)
```

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum'

datadogRum.getInternalContext() // { session_id: "xxxx", application_id: "xxxx" ... }
```

{% /tab %}
{% tab label="CDN (コンテンツ配信ネットワーク) 非同期" %}

```javascript
window.DD_RUM.onReady(function () {
  window.DD_RUM.getInternalContext() // { session_id: "xxxx", application_id: "xxxx" ... }
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.getInternalContext() // { session_id: "xxxx", application_id: "xxxx" ... }
```

{% /tab %}
{% /tabs %}

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=browser

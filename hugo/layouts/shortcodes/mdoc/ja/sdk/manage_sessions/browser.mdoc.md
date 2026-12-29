## セッションのサンプルレートの設定 {% #configure-the-session-sample-rate %}

デフォルトでは、Browser SDK はセッションの 100% を収集します。SDK が Datadog に送信するセッション数を制御するには、RUM の初期化時に `sessionSampleRate` パラメーター(パーセンテージ)を設定します:

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
    applicationId: '<DATADOG_APPLICATION_ID>',
    clientToken: '<DATADOG_CLIENT_TOKEN>',
    site: '<DATADOG_SITE>',
    sessionSampleRate: 100,
});
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        clientToken: '<CLIENT_TOKEN>',
        applicationId: '<APPLICATION_ID>',
        site: '<DATADOG_SITE>',
        sessionSampleRate: 100,
    })
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM &&
    window.DD_RUM.init({
        clientToken: '<CLIENT_TOKEN>',
        applicationId: '<APPLICATION_ID>',
        site: '<DATADOG_SITE>',
        sessionSampleRate: 100,
    });
```

{% /tab %}
{% /tabs %}

セッションがサンプリング対象外となった場合、SDK はそのセッションのページビューや関連するテレメトリーを一切収集しません。

セッションのサンプルレートは調整できますが、Datadog では保持するデータ量の制御に[保持フィルター][1]の使用を推奨しています。

## セッション ID の取得 {% #retrieve-the-session-id %}

現在のセッション ID を取得するには、SDK の内部コンテキストから `session_id` を読み取ります:

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

const sessionId = datadogRum.getInternalContext()?.session_id;
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    const sessionId = window.DD_RUM.getInternalContext()?.session_id;
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
const sessionId = window.DD_RUM && window.DD_RUM.getInternalContext()?.session_id;
```

{% /tab %}
{% /tabs %}

内部コンテキストで利用可能なその他の属性については、[内部コンテキストへのアクセス][2]を参照します。

[1]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /ja/real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=browser#access-the-internal-context

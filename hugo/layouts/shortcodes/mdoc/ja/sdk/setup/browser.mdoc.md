<!--
This partial contains setup instructions for the Browser SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

このページでは、Datadog Browser SDK を使用して Web アプリケーションをインスツルメントする方法について説明します。Browser SDK は、[Real User Monitoring (RUM)][1]、[Error Tracking][2]、[Session Replay][3]、および [Product Analytics][4] をサポートしています。

Browser SDK は、すべての最新のデスクトップおよびモバイルブラウザをサポートしています。

アプリケーションで React、Next.js、Angular、Vue、Nuxt、Salesforce Lightning Web Components、または Shopify を使用している場合は、統合固有のセットアップについて [フレームワークとプラットフォームの統合](/real_user_monitoring/setup/additional_plugins/?platform=browser#framework-and-platform-integrations)を参照します。

## セットアップ {% #setup %}

{% collapse-content title="オプション 1: 手動によるクライアントサイドセットアップ" level="h4" %}

初期化と構成を完全に制御する必要がある場合は、フロントエンドコードに SDK を直接追加します。

{% stepper level="h4" %}

{% step title="依存関係の追加" %}
Browser SDK のインストール方法を選択します。

{% tabs %}
{% tab label="NPM" %}

最新の Web アプリケーションには、Node Package Manager (npm) レジストリ経由でのインストールが推奨されます。Browser SDK は、他のフロントエンド JavaScript コードと一緒にパッケージ化されます。ページ読み込みのパフォーマンスには影響しません。ただし、SDK が初期化される前に発生したエラー、リソース、ユーザーアクションは、SDK で捕捉できない場合があります。Datadog では、Browser Logs SDK と一致するバージョンを使用することを推奨しています。

例えば npm CLI を使用する場合は、[`@datadog/browser-rum`][5] を `package.json` ファイルに追加します。

```shell
npm install --save @datadog/browser-rum
```

{% /tab %}
{% tab label="CDN async" %}

パフォーマンス目標がある Web アプリケーションには、CDN async 経由でのインストールが推奨されます。Browser SDK は Datadog の CDN から非同期に読み込まれるため、SDK のダウンロードがページ読み込みのパフォーマンスに影響を与えることはありません。ただし、SDK が初期化される前に発生したエラー、リソース、ユーザーアクションは、SDK で捕捉できない場合があります。

生成されたコードスニペットを、アプリケーション内で監視するすべての HTML ページの head タグに追加します。

{% site-region region="us" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="eu" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/eu1/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="ap1" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/ap1/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="ap2" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/ap2/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="us3" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/us3/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="us5" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/us5/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="uk1" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/uk1/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="gov,gov2" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/datadog-rum-v7.js','DD_RUM')
</script>
```

{% /site-region %}

{% /tab %}
{% tab label="CDN sync" %}

すべてのイベントを収集するには、CDN sync 経由でのインストールが推奨されます。Browser SDK は Datadog の CDN から同期的に読み込まれるため、SDK が最初に読み込まれ、すべてのエラー、リソース、ユーザーアクションが確実に収集されます。この方法は、ページ読み込みのパフォーマンスに影響を与える可能性があります。

生成されたコードスニペットを、アプリケーション内で監視するすべての HTML ページの head タグ (他のすべての script タグの前) に追加します。script タグをページのより上部に配置し、同期的に読み込むことで、Datadog RUM がすべてのパフォーマンスデータとエラーを確実に収集できるようになります。

{% site-region region="us" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="eu" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/eu1/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="ap1" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/ap1/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="ap2" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/ap2/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="us3" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/us3/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="us5" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/us5/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="uk1" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/uk1/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="gov,gov2" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/datadog-rum-v7.js"
    type="text/javascript">
</script>
```

{% /site-region %}

{% /tab %}
{% /tabs %}
{% /step %}

{% step title="SDK の初期化" %}
SDK は、アプリのライフサイクルの可能な限り早い段階で初期化する必要があります。これにより、すべての測定値が正しくキャプチャされます。

初期化スニペットで、環境名、サービス名、クライアントトークンを設定します。[初期化パラメータ][6] の全リストを参照します。

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
   applicationId: '<APP_ID>',
   clientToken: '<CLIENT_TOKEN>',
   // `site` refers to the Datadog site parameter of your organization
   // see https://docs.datadoghq.com/getting_started/site/
   site: '<DATADOG_SITE>',
  //  service: 'my-web-application',
  //  env: 'production',
  //  version: '1.0.0',
   remoteConfiguration: {
     id: '<REMOTE_CONFIGURATION_ID>',
   },
});

```

{% alert level="info" %}
型は TypeScript >= 3.8.2 と互換性があります。それより前のバージョンの TypeScript を使用する場合は、JavaScript ソースをインポートし、グローバル変数を使用してコンパイルの問題を回避します。
{% /alert %}

```javascript
import '@datadog/browser-rum/bundle/datadog-rum'

window.DD_RUM.init({
  ...
})
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
<script>
  window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APP_ID>',
      // `site` refers to the Datadog site parameter of your organization
      // see https://docs.datadoghq.com/getting_started/site/
      site: '<DATADOG_SITE>',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      remoteConfiguration: {
        id: '<REMOTE_CONFIGURATION_ID>',
      },
    });
  })
</script>
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
<script>
    window.DD_RUM && window.DD_RUM.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APP_ID>',
      // `site` refers to the Datadog site parameter of your organization
      // see https://docs.datadoghq.com/getting_started/site/
      site: '<DATADOG_SITE>',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      remoteConfiguration: {
        id: '<REMOTE_CONFIGURATION_ID>',
      },
    });
</script>
```

{% /tab %}
{% /tabs %}

`remoteConfiguration.id` パラメータはオプションです。これにより、アプリケーションを再デプロイすることなく、Datadog から SDK の設定を管理できます。詳細については、[Remote Configuration][12] を参照します。

`sessionSampleRate` パラメータでセッションのサンプリングレートを調整できますが、Datadog では保持するデータ量を制御するために [保持フィルタ][13] を使用することを推奨しています。詳細については、[Manage Sessions][14] を参照します。

#### コンテンツセキュリティポリシー (CSP) の設定{% #configure-content-security-policy-csp %}

サイトで Datadog Content Security Policy (CSP) インテグレーションを使用している場合は、追加のセットアップ手順について [CSP ドキュメント][8] を参照します。
{% /step %}

{% step title="トラッキング同意の設定 (GDPR コンプライアンス)" %}
GDPR、CCPA、および同様の規制を遵守するため、RUM Browser SDK では初期化時にトラッキング同意の値を指定できます。詳細については、[データセキュリティ][7] を参照します。

`trackingConsent` 初期化パラメータには、次のいずれかの値を指定できます。

1. `"granted"` (デフォルト): RUM Browser SDK はデータの収集を開始し、Datadog に送信します。
2. `"not-granted"`: RUM Browser SDK はデータを収集しません。

RUM Browser SDK の初期化後にトラッキング同意値を変更するには、`setTrackingConsent()` API 呼び出しを使用します。RUM Browser SDK は、新しい値に応じて動作を変更します。

- `"granted"` から `"not-granted"` に変更されると、RUM セッションは停止され、データは Datadog に送信されなくなります。
- `"not-granted"` から `"granted"` に変更されると、アクティブなセッションがない場合は新しい RUM セッションが作成され、データ収集が再開されます。

この状態は、タブ間で同期されることも、ナビゲーション間で保持されることもありません。RUM Browser SDK の初期化時、または `setTrackingConsent()` を使用して、ユーザーの同意に関する決定を指定する必要があります。

`setTrackingConsent()` が `init()` より前に使用された場合、指定した値が初期化パラメータよりも優先されます。

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
    ...,
    trackingConsent: 'not-granted'
});

acceptCookieBannerButton.addEventListener('click', function() {
    datadogRum.setTrackingConsent('granted');
});
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        ...,
        trackingConsent: 'not-granted'
    });
});

acceptCookieBannerButton.addEventListener('click', () => {
    window.DD_RUM.onReady(function() {
        window.DD_RUM.setTrackingConsent('granted');
    });
});
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.init({
  ...,
  trackingConsent: 'not-granted'
});

acceptCookieBannerButton.addEventListener('click', () => {
    window.DD_RUM && window.DD_RUM.setTrackingConsent('granted');
});
```

{% /tab %}
{% /tabs %}
{% /step %}

{% step title="RUM を有効にしてデータの送信を開始する" %}
SDK を初期化した後、RUM はデータの収集を開始します。アプリケーションで RUM が追跡する対象を選択するには、[Datadog RUM モジュールの有効化][15] に進みます。
{% /step %}

{% /stepper %}

{% /collapse-content %}

{% collapse-content title="オプション 2: Agentic Onboarding" level="h4" %}

AI 支援ワークフローを使用して、最小限の手作業で SDK を自動的に構成およびデプロイします。

[Agentic Onboarding][9] ページを使用し、Pup CLI または Datadog MCP Server でブラウザアプリケーションをインスツルメントします。

{% /collapse-content %}

{% collapse-content title="オプション 3: サーバーサイドの自動インスツルメンテーション (RUM と Session Replay のみ)" level="h4" %}

フロントエンドコードを直接変更できない場合は、Web サーバーまたはプロキシを介して SDK を挿入します。

{% site-region region="gov,gov2" %}
{% alert level="danger" %}
選択したサイト ({% region-param key="dd_site_name" /%}) では、RUM Auto-Instrumentation は利用できません。代わりに [Client-Side instrumentation][10] を使用します。
{% /alert %}
{% /site-region %}

{% alert level="info" %}
サーバーサイド自動インスツルメンテーションは、RUM と Session Replay のみをサポートしています。Error Tracking または Product Analytics には、[クライアントサイドの手動セットアップ][10] を使用します。
{% /alert %}

RUM Auto-Instrumentation を使用すると、Web アプリの HTML に RUM JS を追加できます。これは、Web サーバーまたはプロキシを介して提供される HTML レスポンスに RUM Browser SDK を挿入することで機能します。自動インスツルメンテーションの設定後、UI から構成を管理できます。

RUM Auto-Instrumentation には、Datadog Agent バージョン 7.34+ が必要です。

#### 開始方法{% #getting-started %}

アプリケーションの RUM データの収集を開始するには、プラットフォームを選択します: 

{% alert level="info" %}
ここに記載されていない Web サーバーのサポートをリクエストするには、[こちらのフォーム][11] にご記入ください。
{% /alert %}

{% card-grid card_width=130 %}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/java" src="integrations_logos/java_servlet_large.svg" alt="Java Servlet" tooltip="Java Servlet" /%}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/nginx" src="integrations_logos/nginx_large.svg" alt="NGINX" tooltip="NGINX" /%}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/windows_iis" src="integrations_logos/windows_iis_large.svg" alt="Windows IIS" tooltip="Windows IIS" /%}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/apache" src="integrations_logos/apache_large.svg" alt="Apache HTTP Server" tooltip="Apache HTTP Server" /%}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/ibm" src="integrations_logos/ibm_http_large.svg" alt="IBM HTTP Server" tooltip="IBM HTTP Server" /%}
{% /card-grid %}

{% partial file="rum-browser-auto-instrumentation-limitations.mdoc.md" /%}

{% /collapse-content %}

[1]: /ja/real_user_monitoring/
[2]: /ja/error_tracking/frontend/browser
[3]: /ja/session_replay/
[4]: /ja/product_analytics/
[5]: https://www.npmjs.com/package/@datadog/browser-rum
[6]: https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html
[7]: /ja/data_security/real_user_monitoring/#browser-rum-use-of-cookies
[8]: /ja/integrations/content_security_policy_logs/
[9]: /ja/agentic_onboarding/
[10]: /ja/real_user_monitoring/setup/install/?platform=browser
[11]: https://www.datadoghq.com/private-beta/rum-sdk-auto-injection/
[12]: /ja/real_user_monitoring/remote_configuration/
[13]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[14]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=browser
[15]: /ja/real_user_monitoring/setup/enable_rum/?platform=browser

---
algolia:
  tags:
  - csp-report
  - csp
  - report-uri
  - report-to
  - reporting-endpoints
  - Content-Security-Policy
  - violated-directive
  - blocked-uri
  - script-src
  - worker-src
  - connect-src
aliases:
- /ja/real_user_monitoring/faq/content_security_policy
categories:
- log collection
- security
custom_kind: integration
dependencies:
- https://github.com/DataDog/documentation/blob/master/content/en/integrations/content_security_policy_logs.md
description: Datadog で CSP 違反を検知して集約する
doc_link: /integrations/content_security_policy_logs/
further_reading:
- link: /getting_started/tagging/unified_service_tagging/
  tag: ドキュメント
  text: Unified Service Tagging について学ぶ
- link: https://www.datadoghq.com/blog/content-security-policy-reporting-with-datadog/
  tag: ブログ
  text: Datadog で Content Security Policy 違反を監視する
has_logo: true
integration_id: content_security_policy_logs
integration_title: Content Security Policy
is_public: true
name: content_security_policy_logs
public_title: Datadog-Content Security Policy
short_description: CSP 違反を検知する
version: '1.0'
---
## 概要 {#overview}

Datadog Content Security Policy (CSP) インテグレーションは、Web ブラウザが CSP を解釈して違反を検知した際に、ログを Datadog に送信します。CSP インテグレーションを使用すると、CSP データを集約するための専用エンドポイントをホストまたは管理する必要がなくなります。

CSP の詳細については、[Content-Security-Policy][1] を参照してください。

## 前提条件 {#prerequisites}

CSP ヘッダーにディレクティブを追加する前に、[Datadog アカウントでクライアントトークンを生成][2]します。

<div class="alert alert-info">セキュリティ上の理由から、Web ブラウザからログを収集するにはクライアントトークンを使用する必要があります。Datadog API キーはクライアント側で公開されてしまうため、Datadog Browser Logs SDK の設定には使用できません。詳細については、<a href="https://docs.datadoghq.com/logs/log_collection/?tab=host#setup">クライアントトークンのドキュメント</a>を参照してください。</div>

## CSP 用の URL を準備する {#prepare-a-url-for-the-csp}

ブラウザがポリシー違反レポートを送信できる URL が必要です。URL は以下の形式である必要があります。

```
https://{{< region-param key=browser_sdk_endpoint_domain >}}/api/v2/logs?dd-api-key=<client-token>&dd-evp-origin=content-security-policy&ddsource=csp-report
```

必要に応じて、`ddtags` キー (サービス名、環境、サービスバージョン) を URL に追加し、[Unified Service Tagging][3] を設定します。
- `env`: アプリケーションの環境。
- `service`: アプリケーションのサービス名。
- `version`: アプリケーションのバージョン。

`ddtags` の値をフォーマットする際は、次のことを行う必要があります。
- キーと値をコロン (`:`) でグループ化する
- キーと値をカンマ (`,`) で連結する
- URLエンコーディングを使用する

例えば、キーと値のペアが `{"service": "billingService", "env": "production"}` の場合、URL エンコードされた文字列は次のようになります。

```
service%3AbillingService%2Cenv%3Aproduction
```

タグ付きの最終的な URL は次のようになります。

```
https://{{< region-param key=browser_sdk_endpoint_domain >}}/api/v2/logs?dd-api-key=<client-token>&dd-evp-origin=content-security-policy&ddsource=csp-report&ddtags=service%3AbillingService%2Cenv%3Aproduction
```

## URL を CSP に追加する {#add-the-url-to-the-csp}

URL は HTTP ヘッダーに埋め込む (推奨) か、`<meta>` HTML タグに埋め込むことができます。

### ポリシーを HTTP ヘッダーに埋め込む {#embed-the-policy-in-an-http-header}

Datadog では、Content Security Policy を HTTP ヘッダーに埋め込むことを推奨しています。`report-uri` ディレクティブまたは `reporting-endpoints` ディレクティブのいずれかを使用できます。`reporting-endpoints` ディレクティブはいずれ `report-uri` に取って代わりますが、まだすべてのブラウザでサポートされているわけではありません。

- `report-uri` ディレクティブを使用している場合: 
  ```bash
  Content-Security-Policy: ...; report-uri https://{{< region-param key=browser_sdk_endpoint_domain >}}/api/v2/logs?dd-api-key=<client-token>&dd-evp-origin=content-security-policy&ddsource=csp-report
  ```

- If you're using the `reporting-endpoints` directive:
  ```json
  Content-Security-Policy: ...; report-to browser-intake-datadoghq
  Reporting-Endpoints: browser-intake-datadoghq="https://{{< region-param key=browser_sdk_endpoint_domain >}}/api/v2/logs?dd-api-key=<client-token>&dd-evp-origin=content-security-policy&ddsource=csp-report"
  ```

### Policy embedded in a `<meta>` HTML tag 

You can also embed the URL in a `<meta>` HTML tag.

```html
<meta http-equiv="Content-Security-Policy"
    content="...; report-uri 'https://{{< region-param key=browser_sdk_endpoint_domain >}}/api/v2/logs?dd-api-key=<client-token>&dd-evp-origin=content-security-policy&ddsource=csp-report'">
```
## Violation reports examples 

Each browser interprets the report format differently:

{{< tabs >}}
{{% tab "Firefox" %}}

```json
{
  'csp-report': {
    'blocked-uri': 'https://evil.com/malicious.js',
    'document-uri': 'http://localhost:8000/',
    'original-policy': 'script-src http://good.com; report-uri http://127.0.0.1:8000/csp_reports',
    referrer: '',
    'violated-directive': 'script-src'
  }
}
```
{{% /tab %}}

{{% tab "Chrome" %}}

```json
{
  'csp-report': {
    'document-uri': 'http://localhost:8000/',
    referrer: '',
    'violated-directive': 'script-src-elem',
    'effective-directive': 'script-src-elem',
    'original-policy': 'trusted-types toto; script-src good.com; report-uri http://127.0.0.1:8000/csp_reports',
    disposition: 'enforce',
    'blocked-uri': 'https://evil.com/malicious.js',
    'status-code': 200,
    'script-sample': ''
  }
}
```
{{% /tab %}}

{{% tab "Safari" %}}

```json
{
  'csp-report': {
    'document-uri': 'http://localhost:8000/',
    referrer: '',
    'violated-directive': 'script-src good.com',
    'effective-directive': 'script-src',
    'original-policy': 'trusted-types toto; script-src good.com; report-uri http://127.0.0.1:8000/csp_reports',
    'blocked-uri': 'https://evil.com',
    'status-code': 200
  }
}
```
{{% /tab %}}
{{< /tabs >}}

## Real User Monitoring および Session Replay で CSP を使用する {#use-csp-with-real-user-monitoring-and-session-replay}

Web サイトで CSP を使用している場合は、ユースケースに応じて、既存の[ディレクティブ][15]に以下の URL を追加します。

### インテーク URL {#intake-urls}

[Real User Monitoring][4] または[ブラウザログ収集][5]の初期化に使用する `site` オプションに応じて、適切な `connect-src` エントリを追加します。

```txt
connect-src https://{{< region-param key="browser_sdk_endpoint_domain" >}}
```

### Web Worker {#web-worker}

Session Replay または RUM の[`compressIntakeRequests` 初期化パラメータ][4]を使用している場合は、以下の `worker-src` エントリを追加し、`blob:` URI スキームのワーカーを許可します。

```txt
worker-src blob:;
```

あるいは、[バージョン 4.47.0][8] 以降では、Datadog Browser SDK Worker JavaScript ファイルをセルフホストし、以下のいずれかの方法で [RUM Browser SDK][8] を初期化するための `workerUrl` オプションを指定できます。

* https://unpkg.com/@datadog/browser-worker からダウンロードし、Web アプリケーションのアセットと一緒に保存します。
* [`@datadog/browser-worker` NPM パッケージ][9]をインストールし、ビルドツールを使用してビルド済みアセットに含めます ([Webpack 4][10]、[Webpack 5][11]、[Vite][12]、[Rollup][13] のドキュメントを参照します)。

要件

* Worker のメジャーバージョンが、使用している Browser SDK のメジャーバージョンと一致していることを確認してください。
* ファイルを Web アプリケーションと同じオリジンでホストします。[ブラウザの制限][14]により、別のドメイン (サードパーティの CDN ホストなど) や異なるスキームでホストすることはできません。

### CDN バンドル URL {#cdn-bundle-url}

[Real User Monitoring][6] または[ブラウザログ収集][7]に CDN async または CDN sync のセットアップを使用している場合は、以下の `script-src` エントリも追加します。

```txt
script-src https://www.datadoghq-browser-agent.com
```

[1]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy
[2]: https://app.datadoghq.com/organization-settings/client-tokens
[3]: /ja/getting_started/tagging/unified_service_tagging
[4]: /ja/real_user_monitoring/setup/install/?platform=browser
[5]: /ja/logs/log_collection/javascript/#initialization-parameters
[6]: /ja/real_user_monitoring/setup/install/?platform=browser
[7]: /ja/logs/log_collection/javascript/#cdn-async
[8]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v4470
[9]: https://www.npmjs.com/package/@datadog/browser-worker
[10]: https://v4.webpack.js.org/loaders/file-loader/
[11]: https://webpack.js.org/guides/asset-modules/#url-assets
[12]: https://vitejs.dev/guide/assets.html#new-url-url-import-meta-url
[13]: https://github.com/rollup/plugins/tree/master/packages/url/#readme
[14]: https://developer.mozilla.org/en-US/docs/Web/API/Worker/Worker
[15]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy#directives
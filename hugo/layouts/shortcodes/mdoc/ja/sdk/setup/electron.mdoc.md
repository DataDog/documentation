<!--
This partial contains setup instructions for the Electron SDK.
-->

Electron SDK を使用して、[Real User Monitoring (RUM)][setup-overview-1] 用に Electron アプリケーションをインストルメント化します。

- Electron SDK はメインプロセスを監視します。これは `dd-trace-js` を使用してトレースを収集し、メインプロセスから Datadog にデータを送信します。
- Browser SDK はレンダラープロセスを監視します。これはイベントをメインプロセスに転送し、メインプロセスがそれを Datadog にアップロードします。

[setup-overview-1]: /real_user_monitoring/

## 前提条件 {% #prerequisites %}

開始する前に、以下が必要です。

- RUMが有効なDatadogアカウント
- Linux、macOS、または Windows 上の Electron 39 以降

## SDK のインストール {% #install-the-sdk %}

アプリケーションに `@datadog/electron-sdk` を追加します。

{% tabs %}
{% tab label="npm" %}

```shell
npm install @datadog/electron-sdk
```

{% /tab %}
{% tab label="Yarn" %}

```shell
yarn add @datadog/electron-sdk
```

{% /tab %}
{% /tabs %}

## メインプロセスでの SDK の初期化 {% #initialize-the-sdk-in-the-main-process %}

1. `electron` をインポートする前に `@datadog/electron-sdk/instrument` をインポートします。このインポートにより、SDK が必要とする Electron API がインストルメント化されます。
2. 設定を指定して起動ごとに 1 回 `init` を呼び出し、ブラウザウィンドウを作成する前に await します。

この例では、トップレベルの `await` をサポートする ES モジュールのメインプロセスを想定しています。そうでない場合は、コードを async 関数でラップします。

```typescript
// src/main.ts
import '@datadog/electron-sdk/instrument';
import { app, BrowserWindow } from 'electron';
import { init } from '@datadog/electron-sdk';

await init({
  clientToken: '<CLIENT_TOKEN>',
  applicationId: '<APPLICATION_ID>',
  site: '{% region-param key="dd_site" /%}',
  service: '<SERVICE_NAME>',
  env: '<ENV_NAME>', // optional
  version: '1.0.0', // optional
  allowedRendererHosts: ['*'], // restrict to specific hostnames in production
});

await app.whenReady();

const mainWindow = new BrowserWindow({ width: 1200, height: 800 });
```

プレースホルダーをアプリケーションの値に置き換え、メインプロセス経由でのレポートが許可されているレンダラーページのホスト名を `allowedRendererHosts` に設定します。サポートされている値については、[Allowed renderer hosts][setup-init-1] を参照します。

{% alert level="info" %}
`init` が完了する前に開かれたウィンドウは、リロードするまで追跡されません。これらのウィンドウは、セッションを維持するためのインタラクションを含め、データを送信しません。エンドユーザーがそのようなウィンドウのみを操作した場合、15 分間操作がないとセッションは期限切れになり、新しいセッションは開始されません。
{% /alert %}

エンドユーザーの同意を待つ場合も、`init` の呼び出しは遅らせません。代わりに、起動時に `trackingConsent: 'pending'` を指定して呼び出します。[Set tracking consent][setup-init-2] を参照します。

[setup-init-1]: /real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[setup-init-2]: #set-tracking-consent

## レンダラープロセスの設定 {% #set-up-renderer-processes %}

レンダラープロセスは Browser SDK によって監視されます。

1. レンダラープロセスによって読み込まれるページで、[Browser SDK setup][setup-renderer-1] に従って設定します。
2. メインプロセスの `init` 呼び出しで、メインプロセスを通じてレポートするレンダラーホストを `allowedRendererHosts` にリストします。ホストがリストされていないレンダラーは、メインプロセスを通じてレポートしません。

{% alert level="info" %}
サンプリング、セッションリプレイ、およびプロファイリングのオプションはメインプロセスの `init` 呼び出しで設定され、メインプロセスがセッションを管理します。`sessionPersistence` を含むこれらのオプションに対してレンダラーで設定された値は無視されます。
{% /alert %}

`allowedRendererHosts` の詳細については、[Allowed renderer hosts][setup-renderer-2] を参照します。

[setup-renderer-1]: /real_user_monitoring/setup/install/?platform=browser
[setup-renderer-2]: /real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts

## バンドラーの設定 {% #configure-your-bundler %}

SDK は Electron より前に読み込む必要があります。この順序が守られるように、メインプロセスのバンドラー設定に Datadog プラグインを追加します。

デフォルトでは、プラグインは SDK または `dd-trace-js` をビルド出力にコピーしません。アプリケーションパッケージャーには `@datadog/electron-sdk` とそのランタイム依存関係を含める必要があるため、アプリケーションのプロダクション `dependencies` に `@datadog/electron-sdk` を保持してください。

### Electron Forge {% #electron-forge %}

Forge の Vite および Webpack プラグインは、`.vite` または `.webpack` ディレクトリのみをパッケージ化します。Forge が本番環境の依存関係をパッケージ化できるように、`forge.config.ts` の `packagerConfig` に、ルートの `node_modules` ディレクトリも保持する `ignore` 関数を追加します。

{% tabs %}
{% tab label="Vite を使用した Forge" %}

```typescript
// forge.config.ts
packagerConfig: {
  ignore: (file) => {
    if (!file) return false;
    return !/^[/\\](?:\.vite|node_modules)(?:[/\\]|$)/.test(file);
  },
},
```

次に、メインプロセスの Vite 設定に Datadog Vite プラグインを追加します: 

```typescript
// vite.main.config.ts
import { defineConfig } from 'vite';
import { datadogVitePlugin } from '@datadog/electron-sdk/vite-plugin';

export default defineConfig({
  plugins: [datadogVitePlugin()],
});
```

{% /tab %}
{% tab label="Webpack を使用した Forge" %}

```typescript
// forge.config.ts
packagerConfig: {
  ignore: (file) => {
    if (!file) return false;
    return !/^[/\\](?:\.webpack|node_modules)(?:[/\\]|$)/.test(file);
  },
},
```

次に、メインプロセスの Webpack 設定に Datadog Webpack プラグインを追加します: 

```typescript
// webpack.main.config.ts
import { DatadogWebpackPlugin } from '@datadog/electron-sdk/webpack-plugin';

export const mainConfig = {
  plugins: [new DatadogWebpackPlugin()],
};
```

{% /tab %}
{% /tabs %}

Forge がサポートするパッケージマネージャーのレイアウトを使用します。例えば、ホイストされた `node_modules` ディレクトリを使用する pnpm や、`node-modules` リンカーを使用する Yarn 2 以降を使用します。[Electron Forge ドキュメント][setup-bundler-1] を参照します。

### その他のバンドラーおよびパッケージャー {% #other-bundlers-and-packagers %}

デフォルトでは、electron-builder および標準の Electron Forge は本番用の依存関係をパッケージ化します。メインプロセスのバンドラー設定に、お使いのバンドラー用のプラグインを追加します。

{% tabs %}
{% tab label="Vite" %}

electron-vite やスタンドアロンの Vite を使用する場合も、Vite プラグインを使用します。

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import { datadogVitePlugin } from '@datadog/electron-sdk/vite-plugin';

export default defineConfig({
  plugins: [datadogVitePlugin()],
});
```

{% /tab %}
{% tab label="Webpack" %}

```javascript
// webpack.config.js
const { DatadogWebpackPlugin } = require('@datadog/electron-sdk/webpack-plugin');

module.exports = {
  plugins: [new DatadogWebpackPlugin()],
};
```

{% /tab %}
{% tab label="esbuild" %}

```typescript
// esbuild.config.ts
import { datadogEsbuildPlugin } from '@datadog/electron-sdk/esbuild-plugin';

await esbuild.build({
  plugins: [datadogEsbuildPlugin()],
});
```

{% /tab %}
{% /tabs %}

パッケージャーが外部依存関係を含められない場合は、フォールバックとして `{ copyRuntimeDependencies: true }` をプラグインに渡します。その後、プラグインはベストエフォート方式で SDK、`dd-trace-js`、およびそれらのランタイム依存関係をビルド出力にコピーします。

[setup-bundler-1]: https://www.electronforge.io/cli#usage

## 追跡の同意の設定 {% #set-tracking-consent %}

GDPR(一般データ保護規則) や CCPA(カリフォルニア州消費者プライバシー法) への準拠など、エンドユーザーの同意後にのみデータを収集するには、起動時に判明している同意状態で SDK を初期化し、エンドユーザーが回答した時点で更新します: 

```typescript
import { init, setTrackingConsent } from '@datadog/electron-sdk';

await init({
  // ...
  trackingConsent: 'pending',
});

// After the end user answers the consent prompt:
setTrackingConsent(accepted ? 'granted' : 'not-granted');
```

SDK は次回の起動時に同意を復元しないため、起動のたびに渡します。メインプロセスで同意を設定します。設定可能な値とその効果については、[追跡の同意][setup-consent-1] を参照します。

[setup-consent-1]: /real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent

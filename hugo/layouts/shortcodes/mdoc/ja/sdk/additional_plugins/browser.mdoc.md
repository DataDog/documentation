Datadog ビルドプラグインは、JavaScript バンドラーと統合され、ビルドプロセス中の一般的な RUM タスクを自動化します。これらは、webpack、Vite、esbuild、Rollup、および Rspack で利用できます。

ビルドプラグインは、RUM Browser SDK を補完するものです。[RUM Browser Client-Side Setup][1] で説明されているように、引き続き SDK を設定する必要があります。

## インストール {% #installation %}

お使いのバンドラー用の Datadog ビルドプラグインパッケージをインストールします: 

{% tabs %}

{% tab label="Webpack" %}

```bash
npm install --save-dev @datadog/webpack-plugin
```

```javascript
// webpack.config.js
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      // configuration
    }),
  ],
};
```

{% /tab %}

{% tab label="Vite" %}

```bash
npm install --save-dev @datadog/vite-plugin
```

```javascript
// vite.config.js
import { datadogVitePlugin } from '@datadog/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    datadogVitePlugin({
      // configuration
    }),
  ],
});
```

{% /tab %}

{% tab label="esbuild" %}

```bash
npm install --save-dev @datadog/esbuild-plugin
```

```javascript
// esbuild.config.js
const { datadogEsbuildPlugin } = require('@datadog/esbuild-plugin');

require('esbuild').build({
  plugins: [
    datadogEsbuildPlugin({
      // configuration
    }),
  ],
});
```

{% /tab %}

{% tab label="Rollup" %}

```bash
npm install --save-dev @datadog/rollup-plugin
```

```javascript
// rollup.config.js
import { datadogRollupPlugin } from '@datadog/rollup-plugin';

export default {
  plugins: [
    datadogRollupPlugin({
      // configuration
    }),
  ],
};
```

{% /tab %}

{% tab label="Rspack" %}

```bash
npm install --save-dev @datadog/rspack-plugin
```

```javascript
// rspack.config.js
const { datadogRspackPlugin } = require('@datadog/rspack-plugin');

module.exports = {
  plugins: [
    datadogRspackPlugin({
      // configuration
    }),
  ],
};
```

{% /tab %}

{% /tabs %}

## 設定 {% #configuration %}

以下の共通設定オプションは、すべてのプラグインに適用されます: 

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `auth.apiKey` | 文字列 | はい (ソースマップのみ) | なし | Datadog API キー。`DATADOG_API_KEY` 環境変数でも設定できます。|
| `auth.site` | 文字列 | いいえ | `datadoghq.com` | Datadog サイト。`DATADOG_SITE` または `DD_SITE` 環境変数でも設定できます。|
| `logLevel` | 文字列 | いいえ | `warn` | ログの冗長性レベル。`debug`、`info`、`warn`、`error`、または `none` のいずれか。|

次の例は、設定構造の全体を示しています: 

```javascript
datadogWebpackPlugin({
  auth: {
    apiKey: process.env.DATADOG_API_KEY,
    site: 'datadoghq.com',
  },
  logLevel: 'warn',
  // Source map uploads by debug ID (see Source maps below)
  sourcemaps: { /* ... */ },
  // Source map uploads by service and version (see Source maps below)
  errorTracking: {
    sourcemaps: { /* ... */ },
  },
  // RUM build-time features (see individual plugin sections below)
  rum: {
    privacy: { /* ... */ },
    sourceCodeContext: { /* ... */ },
  },
})
```

`sourcemaps` と `errorTracking.sourcemaps` は同時に使用できないため、選択した照合方法に応じてどちらか一方を設定します。詳細は [ソースマップ](#source-maps) を参照します。

## 利用可能なプラグイン{% #available-plugins %}

### ソースマップ{% #source-maps %}

ソースマップビルドプラグインは、ビルド中に JavaScript ソースマップを Datadog に自動的にアップロードし、[Error Tracking][2] と [RUM][3] で難読化が解除されたスタックトレースを利用できるようにします。これにより、`datadog-ci sourcemaps upload` を手動で実行したり、ソースマップのアップロード用に CI/CD パイプラインを設定したりする必要がなくなります。

このプラグインはビルドプロセスにフックし、ビルド出力から対応する `.map` ソースマップファイルを持つすべての `.js` ファイルを検出し、git メタデータとともに Datadog にアップロードします。デバッグ ID、またはサービスとバージョンを使って、ソースマップをイベントに関連付けることができます。

#### ソースマップの前提条件{% #source-maps-prerequisites %}

- `auth.apiKey` または `DATADOG_API_KEY` 環境変数で設定した Datadog API キー。
- バンドラー設定でソースマップが有効になっていること。このプラグインはソースマップをアップロードしますが、生成は行いません。バンドラー固有のソースマップ生成設定については、[Upload JavaScript Source Maps][4] を参照します。
- デバッグ ID によるアップロードを行う場合は、ビルドプラグインでデバッグ ID の注入を有効にし、[RUM Browser SDK version 7.6.0][7] 以降、または [Browser Logs SDK version 7.10.0][8] 以降を使用します。これより前の SDK バージョンでは、デバッグ ID は送信されません。
- サービスとバージョンによるアップロードを行う場合は、プラグイン設定と一致する `service` および `version` パラメータを使用して RUM SDK を初期化します。
- Datadog ビルドプラグインがインストールされ、バンドラーに登録されていること。[インストール](#installation)を参照します。

#### ソースマップの設定{% #source-maps-configuration %}

以下の環境変数は、設定値よりも優先されます: 

- `DATADOG_SITE` または `DD_SITE`: インテーク URL の `auth.site` を上書きします。
- `DATADOG_SOURCEMAP_INTAKE_URL`: インテーク URL 全体を直接上書きします。

ソースマップアップロードの照合方法を、デバッグ ID またはサービスとバージョンのいずれかから選択します。これらのアップロード方法は相互に排他的です。

##### デバッグ ID (推奨){% #debug-id-recommended %}

デバッグ ID は、バンドル URL、サービス、またはバージョンに依存することなく、各 JavaScript バンドルをそのソースマップに関連付けます。新しい設定にはこの方法を使用してください。

デバッグ ID のサポートには、[Datadog Build Plugins version 3.3.0][6] 以降が必要です。

`sourcemaps` で以下のオプションを設定します: 

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `sourcemaps.debugId` | ブール値 | はい | なし | 各 JavaScript バンドルにデバッグ ID を注入するには、`true` に設定します。|
| `sourcemaps.upload` | ブール値 | はい (アップロードする場合) | `false` | ビルド中にソースマップをアップロードするには、`true` に設定します。省略した場合、プラグインはデバッグ ID の注入のみを行います。|
| `sourcemaps.bailOnError` | ブール値 | いいえ | `false` | `true` の場合、ソースマップのアップロードエラーが発生するとビルドが失敗します。|
| `sourcemaps.dryRun` | ブール値 | いいえ | `false` | `true` の場合、プラグインは Datadog にデータを送信せずにアップロードプロセスを実行します。これを使用して設定を確認します。|
| `sourcemaps.maxConcurrency` | 数値 | いいえ | `20` | ソースマップの同時アップロード最大数です。|

ビルド中にデバッグ ID を注入し、ソースマップをアップロードするには、`debugId` と `upload` を `true` に設定します: 

{% tabs %}

{% tab label="Webpack" %}

```javascript
// webpack.config.js
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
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

{% tab label="Vite" %}

```javascript
// vite.config.js
import { datadogVitePlugin } from '@datadog/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    datadogVitePlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
});
```

{% /tab %}

{% tab label="esbuild" %}

```javascript
// esbuild.config.js
const { datadogEsbuildPlugin } = require('@datadog/esbuild-plugin');

require('esbuild').build({
  plugins: [
    datadogEsbuildPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
});
```

{% /tab %}

{% tab label="Rollup" %}

```javascript
// rollup.config.js
import { datadogRollupPlugin } from '@datadog/rollup-plugin';

export default {
  plugins: [
    datadogRollupPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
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

{% tab label="Rspack" %}

```javascript
// rspack.config.js
const { datadogRspackPlugin } = require('@datadog/rspack-plugin');

module.exports = {
  plugins: [
    datadogRspackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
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

{% /tabs %}

##### サービスとバージョン {% #service-and-version %}

`errorTracking.sourcemaps` オブジェクトを設定し、サービスとバージョンを一致させてソースマップをアップロードします: 

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `errorTracking.sourcemaps.service` | 文字列 | はい | なし | サービス名。RUM SDK の `service` 初期化パラメータと一致する必要があります。|
| `errorTracking.sourcemaps.releaseVersion` | 文字列 | はい (`metadata.version` が設定されている場合を除く) | なし | リリースバージョン。RUM SDK の `version` 初期化パラメータと一致する必要があります。|
| `errorTracking.sourcemaps.minifiedPathPrefix` | 文字列 | はい | なし | 縮小された JavaScript ファイルが提供される URL またはルート相対パスのプレフィックス。例: `https://example.com/static/` または `/static/`。|
| `errorTracking.sourcemaps.bailOnError` | ブール値 | いいえ | `false` | `true` の場合、ソースマップのアップロードエラーが発生するとビルドが失敗します。|
| `errorTracking.sourcemaps.dryRun` | ブール値 | いいえ | `false` | `true` の場合、プラグインは Datadog にデータを送信せずにアップロードプロセスを実行します。これを使用して設定を確認します。|
| `errorTracking.sourcemaps.maxConcurrency` | 数値 | いいえ | `20` | 同時にアップロードできるソースマップの最大数。|

```javascript
// webpack.config.js
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      errorTracking: {
        sourcemaps: {
          service: 'my-application',
          releaseVersion: '1.0.0',
          minifiedPathPrefix: 'https://example.com/static/',
        },
      },
    }),
  ],
};
```

{% alert %}
この例では webpack を使用します。設定オブジェクトは、サポートされているすべてのバンドラーで同一です。インポートとプラグインの関数名のみが異なります。お使いのバンドラーのインストール手順については、[インストール](#installation)を参照します。
{% /alert %}

Error Tracking のスタックトレースにインラインソースコードも表示するには、サービスとバージョンを使ったソースマップアップロードを [ソースコードコンテキスト](#source-code-context) プラグインと組み合わせます。

### プライバシープラグイン{% #privacy-plugin %}

プライバシープラグインは、ビルド時に安全な静的文字列の許可リストを生成します。`mask-unless-allowlisted` プライバシーレベルが有効な場合、RUM Browser SDK はこの許可リストを使用して、これらの静的文字列のマスクを自動的に解除します。ユーザー入力や API から取得した顧客データなどの動的テキストは、デフォルトでマスクされたままになります。許可リストにより、`mask-unless-allowlisted` は `mask` プライバシーレベルと同様のプライバシー上の利点を得ながら、アクション名や Session Replay をより有用にする UI テキストを保持できます。

#### プライバシープラグインの仕組み{% #how-the-privacy-plugin-works %}

1. ビルド中、プラグインはコンパイルされたアプリケーションアーティファクト（バンドルやソースマップを含む）から静的文字列を抽出し、許可リストを生成します。許可リストには文字列リテラルのみが含まれ、実行時の値は一切含まれません。
2.  実行時、RUM Browser SDK は、アクション名や Session Replay で使用する前に、候補となるテキストを許可リストと照合します。一致するテキストは読み取り可能な状態に保たれ、不明なテキストは固定のマスキングプレースホルダーに置き換えられます。

例えば、静的な `Order value` ラベルは、`Click on Order value` のようなアクション名でも読み取れる状態を維持できます。実行時に計算される顧客固有の値 (`$142.75` など) は、許可リストに含まれていない限り、マスクされたままになります。

{% alert %}
要素レベルのプライバシーオーバーライド (`data-dd-privacy="mask"` など) は、ビルド時の許可リストよりも優先されます。
{% /alert %}

#### プライバシープラグインの前提条件{% #privacy-plugin-prerequisites %}

-  RUM Browser SDK v7 以降。
-  Datadog ビルドプラグインがインストールされ、バンドラーに登録されていること。[ インストール ](#installation) を参照します。

`enablePrivacyForActionName: false` SDK 設定オプションが設定されている場合、アクション追跡はプライバシーレベルを考慮しません。プライバシープラグインがアクション名に影響を与えるようにするには、このオプションを削除します。[ユーザーアクションの追跡][5] を参照します。

#### Browser SDKの設定{% #configure-the-browser-sdk %}

アプリケーション全体にビルド時の許可リストを適用するには、`defaultPrivacyLevel` を `mask-unless-allowlisted` に設定します。`mask-unless-allowlisted` プライバシーレベルには、RUM Browser SDK v7 以降が必要です。

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
  applicationId: '<DATADOG_APPLICATION_ID>',
  clientToken: '<DATADOG_CLIENT_TOKEN>',
  site: '<DATADOG_SITE>',
  defaultPrivacyLevel: 'mask-unless-allowlisted',
});
```

アプリケーションの一部に `mask-unless-allowlisted` を適用するには、関連する HTML 要素に `data-dd-privacy="mask-unless-allowlisted"` を設定します。要素レベルのプライバシーオーバーライドの詳細については、[Session Replay のプライバシーオプション][9] を参照します。

#### ビルドプラグインの設定{% #configure-the-build-plugin %}

ビルドプラグインオプションに `rum.privacy` オブジェクトを追加して、プライバシープラグインを有効にします。許可リストを生成する際にプラグインが処理するソースファイルを制御するには、`include` と `exclude` を使用します:

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `rum.privacy.include` | RegExp または String の配列| いいえ| JS/TS ファイル (.js、.ts、.jsx、.tsx、.mjs、.cjs、およびそのバリエーション)| 許可リストを生成する際に処理するファイルパターン。|
| `rum.privacy.exclude` | RegExp または String の配列| いいえ| `node_modules``.preval.` ファイル| スキップするファイルパターン。|

#### 例{% #examples %}

デフォルト設定でプライバシープラグインを有効にします (JS/TS ファイルを処理し、`node_modules` と `.preval.` ファイルを除外します):

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      rum: {
        privacy: {},
      },
    }),
  ],
};
```

プラグインが処理するファイルをカスタマイズするには、`include` と `exclude` のパターンを設定します:

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      rum: {
        privacy: {
          include: [/\.jsx?$/, /\.tsx?$/],
          exclude: [/\/node_modules\//, /\/test\//],
        },
      },
    }),
  ],
};
```

{% alert %}
これらの例では webpack を使用しています。設定オブジェクトは、サポートされているすべてのバンドラーで同一です。インストール手順については、[ インストール ](#installation) を参照します。
{% /alert %}

### ソースコードコンテキスト{% #source-code-context %}

[Error Tracking][2] でエラーを表示する際、Datadog はスタックトレース内の各フレームの前後のソースコード行を表示できます。Source code context ビルドプラグインは、スタックトレースを `service` および `version` メタデータに関連付ける小さなランタイムスニペットをバンドルに挿入することで、この機能を有効にします。

ビルド時に、プラグインは `window.DD_SOURCE_CODE_CONTEXT` にメタデータを書き込むスニペットを挿入します。ランタイム時に、RUM SDK は `window.DD_SOURCE_CODE_CONTEXT` を読み取り、ソースコード解決のために正しいサービスとバージョンでエラーにタグ付けします。これは [アップロードされたソースマップ][4] と連携します: ソースマップはファイルのマッピングを提供し、`window.DD_SOURCE_CODE_CONTEXT` はサービスとバージョンの関連付けを提供します。

#### ソースコードコンテキストの前提条件{% #source-code-context-prerequisites %}

- [Source Maps](#source-maps) ビルドプラグイン、または [手動][4] で Datadog にアップロードされたソースマップ。
- 一致する `service` および `version` パラメータで初期化された RUM SDK。
- インストールされ、バンドラーに登録された Datadog ビルドプラグイン。[インストール](#installation) を参照します。

#### ソースコードコンテキストの設定{% #source-code-context-configuration %}

ビルドプラグインのオプションで `rum.sourceCodeContext` オブジェクトを設定します。

| パラメータ| 型| 必須| デフォルト| 説明|
|-----------|------|----------|---------|-------------|
| `rum.sourceCodeContext.service` | String| はい| なし| サービス名。RUM SDK の `service` 初期化パラメータと一致させる必要があります。|
| `rum.sourceCodeContext.version` | String| いいえ| なし| リリースバージョン。省略した場合、ソースコードコンテキストは特定のバージョンに関連付けられません。設定する場合、RUM SDK の `version` 初期化パラメータと一致させる必要があります。|

#### ソースコードコンテキストの例{% #source-code-context-example %}

次の例は、ソースコードコンテキストとソースマップを組み合わせた一般的な構成を示しています。

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
      },
      errorTracking: {
        sourcemaps: {
          service: 'my-application',
          releaseVersion: '1.0.0',
          minifiedPathPrefix: 'https://example.com/static/',
        },
      },
      rum: {
        sourceCodeContext: {
          service: 'my-application',
          version: '1.0.0',
        },
      },
    }),
  ],
};
```

{% alert %}
この例では webpack を使用します。設定オブジェクトは、サポートされているすべてのバンドラーで同一です。お使いのバンドラーのインストール手順については、[ インストール ](#installation) を参照します。
{% /alert %}

## フレームワークおよびプラットフォームの統合{% #framework-and-platform-integrations %}

Datadog は、フロントエンドフレームワークおよびプラットフォーム向けの統合機能も提供しています。各統合ページで、RUM Browser SDK での設定方法を説明しています。

- [React](/integrations/rum-react/)
- [Next.js](/integrations/rum-next-plugin/)
- [Angular](/integrations/rum-angular/)
- [Vue](/integrations/rum-vue/)
- [Nuxt](/integrations/rum-nuxt-plugin/)
- [Salesforce Lightning Web Components](/integrations/rum-salesforce-lwc/)
- [Shopify](/real_user_monitoring/guide/enable-rum-shopify-store/)

[1]: /ja/real_user_monitoring/setup/install/?platform=browser
[2]: /ja/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[3]: /ja/real_user_monitoring/
[4]: /ja/real_user_monitoring/guide/upload-javascript-source-maps
[5]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=browser
[6]: https://github.com/DataDog/build-plugins/releases/tag/v3.3.0
[7]: https://github.com/DataDog/browser-sdk/releases/tag/v7.6.0
[8]: https://github.com/DataDog/browser-sdk/releases/tag/v7.10.0
[9]: /ja/session_replay/privacy_options/#override-an-html-element

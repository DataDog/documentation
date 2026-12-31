---
description: JavaScript ソースマップをアップロードして、読みやすいスタックトレースによるエラー追跡を強化し、ミニファイされたコードのデバッグを改善します。
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: ドキュメント
  text: Error Tracking の利用開始
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: ドキュメント
  text: Explorer での Error Tracking データの可視化
- link: https://learn.datadoghq.com/courses/tracking-errors-rum-javascript
  tag: ラーニングセンター
  text: RUM を使用した JavaScript Web アプリケーションのエラー追跡
- link: https://www.datadoghq.com/blog/a-practical-guide-to-react-error-monitoring/
  tag: ブログ
  text: React エラーモニタリングの実践ガイド
- link: https://github.com/DataDog/datadog-ci/tree/master/packages/base/src/commands/sourcemaps
  tag: ソースコード
  text: ソースマップコマンドリファレンス
title: JavaScript ソースマップのアップロード
---
## 概要 {#overview}

フロントエンドの JavaScript ソースコードがミニファイされている場合は、ソースマップを Datadog にアップロードして、各スタックトレースの難読化を解除します。任意のエラーについて、関連するスタックトレースの各フレームのファイルパス、行番号、コードスニペットにアクセスできます。Datadog は、スタックフレームをリポジトリ内のソースコードにリンクすることもできます。

<div class="alert alert-info"><ul><li><a href="/error_tracking/">Error Tracking</a>、<a href="/real_user_monitoring/">Real User Monitoring (RUM)</a> で収集されたエラー、および <a href="/logs/log_collection/javascript/">Browser Logs Collection</a> のログのみ、ミニファイ前の状態に復元できます。</li><li>ビルドプロセスの一環としてソースマップのアップロードを自動化するには、<a href="/real_user_monitoring/setup/additional_plugins/#source-maps">Additional Plugins: Source Maps</a> を参照します。</li></ul></div>

## コードのインスツルメンテーション {#instrument-your-code}

JavaScript バンドラーを設定し、ソースコードのミニファイ時に、関連するソースコードを `sourcesContent` 属性に直接含むソースマップを生成します。

<div class="alert alert-danger">
各ソースマップと対応するミニファイ済みファイルの合計サイズが <b>800 MB</b> の上限を超えないようにしてください。ソースマップと対応するミニファイ済みファイルは一緒にアップロードされるため、両方の合計サイズが制限の対象となります。
</div>

一般的な JavaScript バンドラーの設定については、以下を参照します。

{{< tabs >}}
{{% tab "Webpack" %}}

[SourceMapDevToolPlugin][1] という webpack の組み込みプラグインを使用して、ソースマップを生成できます。

`webpack.config.js` ファイルの設定例を参照します: 

```javascript
// ...
const webpack = require('webpack');

module.exports = {
  mode: 'production',
  devtool: false,
  plugins: [
    new webpack.SourceMapDevToolPlugin({
      noSources: false,
      filename: '[file].map'
    }),
    // ...
  ],
  optimization: {
    minimize: true,
    // ...
  },
  // ...
};
```

**注**: TypeScript を使用している場合は、`tsconfig.json` ファイルで `compilerOptions.sourceMap` を `true` に設定します。

[1]: https://webpack.js.org/plugins/source-map-dev-tool-plugin/
{{% /tab %}}
{{% tab "Vite" %}}

`vite.config.js` ファイルで `build.sourcemap` オプションを設定すると、ソースマップを生成できます。

設定例を参照します: 

```javascript
// vite.config.js
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    sourcemap: true, // generates .js.map files
    minify: 'terser', // or 'esbuild'
  }
})
```

**注**: TypeScript を使用している場合は、`tsconfig.json` ファイルで `compilerOptions.sourceMap` を `true` に設定します。

{{% /tab %}}
{{% tab "esbuild" %}}

esbuild の設定で [`sourcemap`][1] オプションを `true` に設定すると、ソースマップを生成できます。ソースマップに関連するソースコードを含めるには、`sourcesContent` を `true` に設定します。

設定例を参照します: 

```javascript
// esbuild.config.js
require('esbuild').build({
  entryPoints: ['src/index.js'],
  bundle: true,
  minify: true,
  sourcemap: true, // generates .js.map files
  sourcesContent: true,
  outdir: 'dist',
});
```

**注**: TypeScript を使用している場合は、`tsconfig.json` ファイルで `compilerOptions.sourceMap` を `true` に設定します。

[1]: https://esbuild.github.io/api/#sourcemap
{{% /tab %}}
{{% tab "Rollup" %}}

`rollup.config.js` ファイルで [`output.sourcemap`][1] オプションを `true` に設定すると、ソースマップを生成できます。

設定例を参照します: 

```javascript
// rollup.config.js
export default {
  input: 'src/index.js',
  output: {
    dir: 'dist',
    format: 'es',
    sourcemap: true, // generates .js.map files
    sourcemapExcludeSources: false,
  },
};
```

**注**: TypeScript を使用している場合は、`tsconfig.json` ファイルで `compilerOptions.sourceMap` を `true` に設定します。

[1]: https://rollupjs.org/configuration-options/#output-sourcemap
{{% /tab %}}
{{% tab "Rspack" %}}

`rspack.config.js` ファイルで [`devtool`][1] オプションを `source-map` に設定すると、ソースマップを生成できます。

設定例を参照します: 

```javascript
// rspack.config.js
module.exports = {
  mode: 'production',
  devtool: 'source-map', // generates .js.map files
  optimization: {
    minimize: true,
  },
};
```

**注**: TypeScript を使用している場合は、`tsconfig.json` ファイルで `compilerOptions.sourceMap` を `true` に設定します。

[1]: https://rspack.rs/config/devtool
{{% /tab %}}
{{% tab "Parcel" %}}

Parcel は、ビルドコマンド `parcel build <entry file>` を実行すると、デフォルトでソースマップを生成します。

{{% /tab %}}
{{< /tabs >}}

アプリケーションのビルド後、バンドラーは、ミニファイ済み JavaScript ファイルと対応するソースマップを同じ場所に格納するディレクトリ(通常は `dist` という名前)を生成します。

以下の例を参照します: 

```bash
./dist
    javascript.364758.min.js
    javascript.364758.js.map
    ./subdirectory
        javascript.464388.min.js
        javascript.464388.js.map
```

<div class="alert alert-danger">
ファイルサイズの合計が <code>javascript.364758.min.js</code> および <code>javascript.364758.js.map</code> <b>800 MB</b> の上限を超える場合は、バンドラーを設定してソースコードを複数の小さなチャンクに分割し、サイズを削減します。詳細については、<a href="https://webpack.js.org/guides/code-splitting/">Code Splitting with WebpackJS</a> を参照します。
</div>

## ソースマップのアップロード {#upload-your-source-maps}

ソースマップをアップロードするには、Debug ID (推奨)、またはサービスとバージョンのいずれかの照合方法を選択します。Debug ID を使用すると、マイクロフロントエンド全体でソースマップを解決できます。

### Debug ID (推奨) {#debug-id-recommended}

Debug ID は、バンドルの URL、サービス、リリースバージョンに依存せずに、JavaScript バンドルとソースマップを関連付けます。

Debug ID の照合には、[RUM Browser SDK version 7.6.0][11] 以降、または [Browser Logs SDK version 7.10.0][12] 以降が必要です。それ以前の SDK バージョンでは Debug ID が送信されないため、スタックトレースをミニファイ前の状態に復元できません。

ビルド中に Datadog ビルドプラグインを使用するか、ビルド後に `datadog-ci` CLI を使用して、Debug ID を注入し、ソースマップをアップロードします。ビルドプラグインを使用すれば、`datadog-ci` を個別にインストールまたは実行する必要はありません。以下のいずれかの方法を選択します。

{{< tabs >}}
{{% tab "Webpack" %}}

[Datadog Build Plugins version 3.3.0](https://github.com/DataDog/build-plugins/releases/tag/v3.3.0) 以降が必要です。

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

{{% /tab %}}
{{% tab "Vite" %}}

[Datadog Build Plugins version 3.3.0](https://github.com/DataDog/build-plugins/releases/tag/v3.3.0) 以降が必要です。

```javascript
// vite.config.js
import { datadogVitePlugin } from '@datadog/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    datadogVitePlugin({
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
});
```

{{% /tab %}}
{{% tab "esbuild" %}}

[Datadog Build Plugins version 3.3.0](https://github.com/DataDog/build-plugins/releases/tag/v3.3.0) 以降が必要です。

```javascript
// esbuild.config.js
const { datadogEsbuildPlugin } = require('@datadog/esbuild-plugin');

require('esbuild').build({
  plugins: [
    datadogEsbuildPlugin({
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
});
```

{{% /tab %}}
{{% tab "Rollup" %}}

[Datadog Build Plugins version 3.3.0](https://github.com/DataDog/build-plugins/releases/tag/v3.3.0) 以降が必要です。

```javascript
// rollup.config.js
import { datadogRollupPlugin } from '@datadog/rollup-plugin';

export default {
  plugins: [
    datadogRollupPlugin({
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

{{% /tab %}}
{{% tab "Rspack" %}}

[Datadog Build Plugins version 3.3.0](https://github.com/DataDog/build-plugins/releases/tag/v3.3.0) 以降が必要です。

```javascript
// rspack.config.js
const { datadogRspackPlugin } = require('@datadog/rspack-plugin');

module.exports = {
  plugins: [
    datadogRspackPlugin({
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

{{% /tab %}}
{{% tab "Datadog CLI" %}}

バンドラーが Datadog ビルドプラグインでサポートされていない場合、またはビルド外で Debug ID を注入する場合は、`datadog-ci` CLI を使用します。これには [`@datadog/datadog-ci` version 5.24.0][1] 以降が必要です。

1. `@datadog/datadog-ci` を `package.json` ファイルに追加します(最新バージョンを使用していることを確認してください)。
2. [専用の Datadog API キーを作成][2]し、`DD_API_KEY` という名前の環境変数としてエクスポートします。
3. US1 以外のサイトでは、`DD_SITE` に [Datadog サイト][3] を設定してエクスポートし、CLI を構成します。
4. ビルド後に Debug ID を注入します: 

   ```bash
   datadog-ci sourcemaps inject /path/to/dist
   ```

5. ソースマップと対応する JavaScript バンドルをアップロードします: 

   ```bash
   datadog-ci sourcemaps upload /path/to/dist --debug-id
   ```

`--service`、`--release-version`、`--minified-path-prefix` を `--debug-id` と共に渡さないでください。

`inject` コマンドは、JavaScript バンドルとソースマップをその場で変更します。ビルド後、SRI ハッシュ、圧縮アセット、署名、チェックサムマニフェストなど、バイト列に依存するアーティファクトを生成する前に実行します。アップロードするものと同じ変更済みアーティファクトをデプロイします。

[1]: https://github.com/DataDog/datadog-ci/releases/tag/v5.24.0
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: /ja/getting_started/site/
{{% /tab %}}
{{< /tabs >}}

各ソースマップは、対応する JavaScript バンドルに注入された Debug ID と共にアップロードされます。ビルドプラグインのオプションの完全な一覧については、[ビルドプラグイン: ソースマップ][8] を参照します。

### サービスとバージョン {#service-and-version}

サービスとバージョンを使用してソースマップをアップロードするには、`datadog-ci sourcemaps upload` コマンドを実行するステップを CI パイプラインに追加します。`dist` ディレクトリとそのサブディレクトリをスキャンし、対応するミニファイ済みファイルと共にソースマップを自動的にアップロードします。

{{< site-region region="us" >}}
1. `@datadog/datadog-ci` を `package.json` ファイルに追加します(最新バージョンを使用していることを確認してください)。
2. [専用の Datadog API キーを作成][6]し、`DD_API_KEY` という名前の環境変数としてエクスポートします。
3. アプリケーションのサービスごとに 1 回、次のコマンドを実行します: 

   ```bash
   datadog-ci sourcemaps upload /path/to/dist \
     --service my-service \
     --release-version v35.2395005 \
     --minified-path-prefix https://hostname.com/static/js
   ```

{{< /site-region >}}

{{< site-region region="eu,us3,us5,gov,gov2,ap1,ap2,uk1" >}}
1. `@datadog/datadog-ci` を `package.json` ファイルに追加します(最新バージョンを使用していることを確認してください)。
2. [専用の Datadog API キーを作成][6]し、`DD_API_KEY` という名前の環境変数としてエクスポートします。
3. CLI(コマンドラインインターフェース) がファイルを {{<region-param key="dd_site_name">}} サイトにアップロードするように、2 つの環境変数をエクスポートして設定します: `export DATADOG_SITE=`{{<region-param key="dd_site" code="true">}} および `export DATADOG_API_HOST=api.`{{<region-param key="dd_site" code="true">}}.
4. アプリケーションのサービスごとに 1 回、次のコマンドを実行します: 

   ```bash
   datadog-ci sourcemaps upload /path/to/dist \
     --service my-service \
     --release-version v35.2395005 \
     --minified-path-prefix https://hostname.com/static/js
   ```

{{< /site-region >}}

CI(継続的インテグレーション) のパフォーマンスへのオーバーヘッドを最小限に抑えるため、CLI は必要な数のソースマップを短時間(通常は数秒)でアップロードできるように最適化されています。

**注**: バージョンが変更されていない場合、ソースマップを再アップロードしても既存のものは上書きされません。

`--service` および `--release-version` パラメータは、Error Tracking イベント、RUM(リアルユーザーモニタリング) イベント、およびブラウザログの `service` および `version` タグと一致している必要があります。これらのタグの設定方法の詳細については、[Browser SDK 初期化ドキュメント][9]または [Browser Logs Collection ドキュメント][10]を参照してください。

<div class="alert alert-info">アプリケーションで複数のサービスを定義している場合は、アプリケーション全体で 1 セットのソースマップを使用している場合でも、サービス数と同じ回数だけ CI コマンドを実行します。</div>

例の `dist` ディレクトリに対してコマンドを実行すると、Datadog はサーバーまたは CDN(コンテンツ配信ネットワーク) が `https://hostname.com/static/js/javascript.364758.min.js` および `https://hostname.com/static/js/subdirectory/javascript.464388.min.js` で JavaScript ファイルを配信することを想定します。

スタックトレースのミニファイを正しく解除できるのは、`.js.map` 拡張子のソースマップだけです。`.mjs.map` など、他の拡張子のソースマップも受け付けますが、スタックトレースのミニファイは解除されません。

<div class="alert alert-info">同じ JavaScript ソースファイルを異なるサブドメインから提供している場合は、関連するソースマップを 1 回アップロードし、完全な URL の代わりに絶対プレフィックスパスを使用して複数のサブドメインで機能するようにします。例えば、以下を指定します。 <code>/static/js</code> の代わりに <code>https://hostname.com/static/js</code>.</div>

### アップロードされたソースマップの確認 {#verify-uploaded-source-maps}

照合方法に関係なく、[{{< ui >}}Explore RUM Debug Symbols{{< /ui >}}][5] ページですべてのアップロード済みシンボルを確認し、ソースマップを管理します。

### スタックフレームをソースコードにリンクする{#link-stack-frames-to-your-source-code}

Git 作業ディレクトリ内で `datadog-ci sourcemaps upload` を実行すると、Datadog はリポジトリメタデータを収集します。`datadog-ci` コマンドは、リポジトリ URL、現在のコミットハッシュ、およびソースマップに関連するリポジトリ内のファイルパスのリストを収集します。Git メタデータの収集に関する詳細については、[datadog-ci ドキュメント][4]を参照してください。

Datadog は、ミニファイが解除されたスタックフレーム上にソースコードへのリンクを表示します。

## デバッグ ID アップロードのトラブルシューティング{#troubleshooting-debug-id-uploads}

### ローカルソースマップの検査{#inspect-local-source-maps}

特定のデバッグ ID のローカルソースマップを見つけるには、以下を実行します。

```bash
datadog-ci sourcemaps find /path/to/dist --debug-id 12345678-1234-1234-1234-123456789abc
```

デバッグ ID を含まないソースマップを見つけるには、以下を実行します。

```bash
datadog-ci sourcemaps find /path/to/dist --missing-debug-id
```

`find` コマンドは、ローカルの `*.js.map` ファイルのみを検査します。Datadog がアーティファクトを受信したかどうかは確認しません。

## エラーを簡単にトラブルシューティングする{#troubleshoot-errors-with-ease}

ファイルパスと行番号が分からなければ、ミニファイされたスタックトレースはコードベースのトラブルシューティングに役立ちません。また、コードスニペットもミニファイされているため(変換されたコードが長い 1 行になっていることを意味します)、トラブルシューティングがさらに難しくなります。

次の例は、ミニファイされたスタックトレースを表示しています。

{{< img src="real_user_monitoring/error_tracking/minified_stacktrace.png" alt="Error Tracking のミニファイされたスタックトレース" >}}

一方、ミニファイが解除されたスタックトレースは、迅速で円滑なトラブルシューティングに必要な情報をすべて提供します。ソースコードに関連するスタックフレームについては、Datadog はリポジトリへの直接リンクも生成します。

{{< img src="real_user_monitoring/error_tracking/unminified_stacktrace.png" alt="Error Tracking のミニファイが解除されたスタックトレース" >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/datadog-ci/tree/master/packages/base/src/commands/sourcemaps
[4]: https://github.com/DataDog/datadog-ci/tree/master/packages/base/src/commands/sourcemaps#link-errors-with-your-source-code
[5]: https://app.datadoghq.com/source-code/setup/rum
[6]: https://app.datadoghq.com/organization-settings/api-keys
[8]: /ja/real_user_monitoring/setup/additional_plugins/#source-maps
[9]: /ja/real_user_monitoring/setup/install/?platform=browser
[10]: /ja/logs/log_collection/javascript/#initialization-parameters
[11]: https://github.com/DataDog/browser-sdk/releases/tag/v7.6.0
[12]: https://github.com/DataDog/browser-sdk/releases/tag/v7.10.0
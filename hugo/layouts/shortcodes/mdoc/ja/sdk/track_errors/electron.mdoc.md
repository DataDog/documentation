Electron SDK は、メインプロセスからエラーやクラッシュを収集します。Browser SDK は、レンダラープロセスからエラーを収集します。[Browser SDK のエラー追跡][1] を参照します。

## 自動エラー報告 {% #automated-error-reporting %}

メインプロセスで SDK が初期化されると、以下を収集します:

- メインプロセスで捕捉されなかったエラー。
- ネイティブクラッシュ。SDK はクラッシュレポートをローカルに保存し、次にアプリケーションを起動したときに送信します。

Electron シンボルは自動的に解決されます。ネイティブクラッシュのデバッグシンボルをアップロードする必要はありません。

## 手動エラー報告 {% #manual-error-reporting %}

コードで処理するエラーを報告するには、`addError` を使用します:

```typescript
import { addError } from '@datadog/electron-sdk';

try {
  riskyOperation();
} catch (error) {
  addError(error, { context: { component: 'sync' } });
}
```

## ソースマップのアップロード {% #upload-source-maps %}

ビルド時にソースマップをアップロードすると、Error Tracking でスタックトレースに元のソースコードを表示できます。

Electron アプリで収集されたスタックトレースには、マシンごとに異なるアプリのインストールパスが含まれています。SDK は、イベントを送信する前に、`app.getAppPath()` が返すアプリのパスを `/` に書き換えます。例えば、`/Users/alice/Applications/MyApp.app/Contents/Resources/app.asar/dist/main/index.js` は `/dist/main/index.js` になります。その他のローカルパスは変更されずに送信されます。カスタムプロトコルまたは `http(s)://` から読み込まれたレンダラーの URL にはインストールパスが含まれないため、変更されません。

### ソースマップの準備 {% #prepare-your-source-maps %}

1. 元のコードを埋め込むソースマップを生成するようにバンドラーを設定します (`sourcesContent`)。[JavaScript ソースマップのアップロード][2] を参照します。`tsc` を使用してバンドラーなしでメインプロセスをコンパイルする場合は、`sourceMap: true` と `inlineSources: true` の両方を設定します。そうしないと、スタックトレースは解決されますが、コードスニペットは表示されません。
2. メインプロセスとレンダラーには異なる `service` を使用します。Datadog はサービス、バージョン、パスでソースマップを検索しますが、メインプロセスとレンダラーが同じパス (例: `/dist/index.js`) を報告する場合があります。メインプロセスは、Electron SDK の `init()` に渡された `service` を報告します。レンダラーは、Browser SDK の `init()` に渡された `service` を報告します。
3. 両方の SDK の `init()` に `version` を設定します。デフォルトでは設定されておらず、アップロード時の `--release-version` は設定した値と一致する必要があります。[初期化パラメータ][3] を参照します。

### `datadog-ci` を使用したアップロード {% #upload-with-datadog-ci %}

[`datadog-ci`][4] を使用してソースマップをアップロードします。`--service` と `--release-version` の値は、SDK の設定と一致する必要があります。`--minified-path-prefix` の値は、アップロードしたファイルがスタックトレースに表示される際のパスである必要があります。Git の作業ツリーから `datadog-ci` を実行します。これにより、リポジトリの URL とアップロードしたソースのコミットが送信され、Error Tracking でスタックフレームからコードにリンクできるようになります。

この例では、`dist/` フォルダーとともにパッケージ化されたアプリを想定しています。

{% tabs %}
{% tab label="メインプロセス" %}

`dist/main/` にビルドされたメインプロセス:

```sh
datadog-ci sourcemaps upload ./dist/main \
  --service my-electron-app-main \
  --release-version "$VERSION" \
  --minified-path-prefix /dist/main/
```

{% /tab %}
{% tab label="レンダラー (file://)" %}

`file://` から読み込まれ、`dist/renderer/` にビルドされたレンダラー:

```sh
datadog-ci sourcemaps upload ./dist/renderer \
  --service my-electron-app-renderer \
  --release-version "$VERSION" \
  --minified-path-prefix /dist/renderer/
```

{% /tab %}
{% tab label="レンダラー (カスタムプロトコル)" %}

カスタムプロトコルから読み込まれるレンダラー (例: `dist/renderer/` のファイルを配信する `app://app/`)。これには Browser SDK 7.9.0 以降が必要です。

```sh
datadog-ci sourcemaps upload ./dist/renderer \
  --service my-electron-app-renderer \
  --release-version "$VERSION" \
  --minified-path-prefix app://app/
```

{% /tab %}
{% tab label="レンダラー (http または https)" %}

`http(s)://` から読み込まれるレンダラー (例: `dist/renderer/` のファイルをルートで配信するローカルサーバー):

```sh
datadog-ci sourcemaps upload ./dist/renderer \
  --service my-electron-app-renderer \
  --release-version "$VERSION" \
  --minified-path-prefix /
```

{% /tab %}
{% /tabs %}

## 制限事項{% #limitations %}

ネイティブ拡張 (ネイティブ Node.js モジュールおよびアドオン) のシンボルはサポートされていないため、これらのモジュールのフレームはネイティブクラッシュレポートでシンボル化されません。

[1]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[2]: /ja/real_user_monitoring/guide/upload-javascript-source-maps/
[3]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#initialization-parameters
[4]: https://github.com/DataDog/datadog-ci

<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: lib_src
    option_group_id: rum_browser_sdk_source_options
  - trait_id: rum_browser_sdk_version
    option_group_id: rum_browser_sdk_version_for_advanced_config_options
-->

## 初期化パラメータ {% #initialization-parameters %}

Browser SDK の初期化パラメータの全リストについては、[Browser SDK API リファレンス](https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html)を参照してください。

## マイクロフロントエンド {% #micro-frontend %}

RUM Browser SDK は、`service` および `version` 属性を使用してイベントを特定のマイクロフロントエンドに帰属させることで、マイクロフロントエンドアーキテクチャをサポートします。単一の RUM SDK インスタンスがシェルレベルで実行されます。イベントは `service` と `version` によってセグメント化されるため、チームはダッシュボードのフィルタリング、アラートの設定、マイクロフロントエンドごとのパフォーマンス追跡を行うことができます。

Datadog は、RUM イベントをマイクロフロントエンドに帰属させるための 2 つの方法を提供します: 

1. **自動帰属**: ソースコードのコンテキストを挿入するビルドプラグインを使用し、手動でのスタックトレース解析を不要にします
2. **手動帰属**: `beforeSend` コールバックを使用してスタックトレースを解析し、サービス情報を抽出します

### サービスとバージョンの自動帰属 {% #automatic-service-and-version-attribution %}

この方法では、ビルドプラグインを使用してソースコードのコンテキストをバンドルに挿入し、RUM SDK がそのコンテキストを自動的に読み取って、正しい `service` と `version` をイベントに付加します。

#### 前提条件とサポートされているセットアップ {% #prerequisites-and-supported-setups %}

-   **分離されたバンドル**: 各マイクロフロントエンドには、個別のファイルパスを持つ独自のバンドルがあります。例として、[モジュールフェデレーション][21]の使用が挙げられます。
-   **サポートされているバンドラー**: [Datadog ビルドプラグインでサポートされている][22]バンドラーを使用します。
-   **Browser SDK**: Browser SDK バージョン v6.30.1 以降。

#### セットアップガイド {% #setup-guide %}

**ステップ 1 - 各マイクロフロントエンドの[ビルドプラグイン][23]の設定**

各マイクロフロントエンドのビルド設定で、ソースコードのコンテキスト注入を有効にします。

{% tabs %}
{% tab label="Webpack" %}

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
    plugins: [
        new datadogWebpackPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
};
```
{% /tab %}

{% tab label="Vite" %}

```javascript
import { datadogVitePlugin } from '@datadog/vite-plugin';

export default {
    plugins: [
        datadogVitePlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
};
```
{% /tab %}

{% tab label="esbuild" %}

```javascript
const { datadogEsbuildPlugin } = require('@datadog/esbuild-plugin');

require('esbuild').build({
    plugins: [
        datadogEsbuildPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
});
```
{% /tab %}

{% tab label="Rollup" %}

```javascript
import { datadogRollupPlugin } from '@datadog/rollup-plugin';

export default {
    plugins: [
        datadogRollupPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
};
```
{% /tab %}

{% tab label="Rspack" %}

```javascript
const { datadogRspackPlugin } = require('@datadog/rspack-plugin');

module.exports = {
    plugins: [
        new datadogRspackPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
};
```
{% /tab %}
{% /tabs %}

**ステップ 2 - シェルレベルでの Browser SDK のセットアップ**

シェルアプリケーション(メインエントリーポイント)で[Browser Monitoring をセットアップ][4]します。Browser SDK は、コンテキストマップの `service` および `version` を使用して、RUM イベント(エラー、カスタムアクション、XHR/Fetch リソース、ロングタスク、バイタル)に情報を自動的に付加します。

{% alert level="warning" %}
どのマイクロフロントエンドにも一致しないイベントには、シェルレベルのサービスとバージョンが使用されます。
{% /alert %}

**ステップ 3 - [Datadog でのマイクロフロントエンドデータの確認](#explore-micro-frontend-data-in-datadog)**

<!-- Version must meet 5.22 -->
{% if semverIsAtLeast($rum_browser_sdk_version, "5.22") %}

### サービスとバージョンの手動帰属 {% #manual-service-and-version-attribution %}

`beforeSend` プロパティで、サービスとバージョンのプロパティを上書きできます。イベントの発生元を特定するには、`context.handlingStack` プロパティを使用します。
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

const SERVICE_REGEX = /some-pathname\/(?<service>\w+)\/(?<version>\w+)\//;

datadogRum.init({
    ...,
    beforeSend: (event, context) => {
        const stack = context?.handlingStack || event?.error?.stack;
        const { service, version } = stack?.match(SERVICE_REGEX)?.groups;

        if (service && version) {
          event.service = service;
          event.version = version;
        }

        return true;
    },
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
const SERVICE_REGEX = /some-pathname\/(?<service>\w+)\/(?<version>\w+)\//;

window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        ...,
        beforeSend: (event, context) => {
            const stack = context?.handlingStack || event?.error?.stack;
            const { service, version } = stack?.match(SERVICE_REGEX)?.groups;

            if (service && version) {
                event.service = service;
                event.version = version;
            }

            return true;
        },
    });
});
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
const SERVICE_REGEX = /some-pathname\/(?<service>\w+)\/(?<version>\w+)\//;

window.DD_RUM && window.DD_RUM.init({
    ...,
    beforeSend: (event, context) => {
        const stack = context?.handlingStack || event?.error?.stack;
        const { service, version } = stack?.match(SERVICE_REGEX)?.groups;

        if (service && version) {
          event.service = service;
          event.version = version;
        }

        return true;
    },
});
```
{% /if %}

正規表現は、アプリケーションのファイルパス構造と一致している必要があります。バンドル URL からサービスとバージョンを抽出するようにパターンを調整します。RUM Explorer 内のすべてのクエリで、service 属性を使用してイベントをフィルタリングできます。
<!-- ends  5.22 -->

{% /if %}

### 制限事項{% #limitations %}

#### 起点が特定できないイベント{% #events-without-an-attributed-origin %}

一部のイベントは、関連する処理スタックがないため、起点を特定できません: 

-   自動的に収集されたアクションイベント
-   XHR および Fetch 以外のリソースイベント
-   自動的に収集されたビューイベント
-   CORS および CSP 違反

#### マイクロフロントエンド間でのソースマップ解決{% #source-map-resolution-across-micro-frontends %}

スタックトレースに複数のマイクロフロントエンドのフレームが含まれる場合、イベントには最上位のフレーム(エラーがスローされた場所)に基づいて、単一の `service` と `version` が付与されます。そのイベントのソースマップは単一のサービスの下で解決されるため、他のマイクロフロントエンドのフレームは、それぞれのソースマップが独自の `service` の下に正しくアップロードされていても、最小化された状態のままです。

どのマイクロフロントエンドのソースマップを使用するかを制御するには、`beforeSend` を使用する [手動帰属](#manual-service-and-version-attribution) の方法で、`event.service` と `event.version` を設定します。選択したマイクロフロントエンドに属するフレームのみが、最小化前の状態に復元されます。

### Datadog でのマイクロフロントエンドデータの確認 {% #explore-micro-frontend-data-in-datadog %}

セットアップ後、RUM イベントの `service` と `version` によって、各イベントを生成したマイクロフロントエンドを特定できます。これらの属性は、Datadog の以下の場所で使用します: 

-   {% ui %}サイドパネル{% /ui %}: `service` と `version` の属性は、RUM Explorer のセッション、ビュー、エラー、リソース、アクション、ロングタスクのサイドパネルに表示されます。
-   {% ui %}RUM Summary dashboard{% /ui %}: RUM Summary dashboard で `service` と `version` を使用してフィルタリングし、パフォーマンスメトリクスを特定のマイクロフロントエンドに絞り込みます。
-   {% ui %}カスタムダッシュボード{% /ui %}: `service` と `version` を使用してダッシュボードを作成し、各マイクロフロントエンドを個別に監視します。

各マイクロフロントエンドを表す `service` と `version` のタグは、以下の [RUM without Limits][24] メトリクスでも確認できます: 

- `rum.measure.error`
- `rum.measure.operation`
- `rum.measure.operation.duration`

## RUM データのエンリッチメント {% #enrich-rum-data %}

コンテキストの追加、ユーザーやアカウントの追跡、RUM イベントの変更や削除については、[RUM データのエンリッチメント](/real_user_monitoring/enrich_rum_data/)を参照してください。

[4]: /ja/real_user_monitoring/setup/install/?platform=browser
[21]: https://module-federation.io/
[22]: https://github.com/DataDog/build-plugins?tab=readme-ov-file#usage
[23]: https://github.com/DataDog/build-plugins
[24]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/

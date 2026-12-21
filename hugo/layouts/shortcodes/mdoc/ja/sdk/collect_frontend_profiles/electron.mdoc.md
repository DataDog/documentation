Electron プロファイリングは、[JS Self-Profiling API][1] を使用してレンダラーページからコードレベルのパフォーマンスデータを収集し、RUM データと関連付けます。

{% alert level="info" %}
プロファイリングは、レンダラープロセスでのみ利用可能です。メインプロセスではサポートされていません。
{% /alert %}

### セットアップ {% #setup %}

#### ステップ 1 - RUM のセットアップ {% #step-1-set-up-rum %}

データの収集を開始するには、レンダラープロセスに Browser SDK を含めて [RUM for Electron][2] をセットアップします。

#### ステップ 2 - プロファイリングのサンプリングレートの設定 {% #step-2-configure-the-profiling-sampling-rate %}

メインプロセスの `init` 呼び出しで、サンプリングされたセッションのうちプロファイリング対象となる割合を決める `profilingSampleRate` を設定します。デフォルトは `0` で、プロファイリングは無効になっています。

```typescript
await init({
  // ...
  profilingSampleRate: 100, // percentage of sampled sessions that are profiled
});
```

メインプロセスが、どのセッションをプロファイリングするかを決定します。レンダラーの `datadogRum.init` 呼び出しで `profilingSampleRate` を設定しても、効果はありません。

#### ステップ 3 - Document-Policy ヘッダーを使用したレンダラーページの提供 {% #step-3-serve-renderer-pages-with-the-document-policy-header %}

JS Self-Profiling API は、HTTP レスポンスヘッダー `Document-Policy: js-profiling` が付与されて提供されるページでのみ利用可能です。

`file://` から読み込まれるページにはデフォルトでこのヘッダーが付与されないため、それらのページではプロファイリングを利用できません。

1. レスポンスヘッダーを制御できるプロトコル ([`protocol.handle`][3] で登録したカスタムプロトコル、またはローカル HTTP サーバー) でレンダラーページを提供します。
2. カスタムプロトコルを使用する場合は、アプリの準備が整う前に、`standard` と `secure` を指定して特権プロトコルとして登録します:

    ```typescript
    import { protocol } from 'electron';

    protocol.registerSchemesAsPrivileged([
      { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
    ]);
    ```

    If you skip this step, the JS Self-Profiling API stays unavailable even with the header, because Chromium does not treat the scheme as a secure context.

3. レンダラーページを提供するレスポンスに、`Document-Policy: js-profiling` レスポンスヘッダーを追加します。

#### ステップ 4 - ソースマップのアップロード {% #step-4-upload-your-source-maps %}

レンダラープロファイルには、圧縮された関数名と位置情報が含まれています。Datadog は JavaScript ソースマップを使用して、フレイムグラフ、呼び出し階層、関数リストで、これらを元のソースコードと対応付けます。[ソースマップのアップロード][5] で説明されているように、[`datadog-ci`][6] を使用してレンダラーコードのソースマップをアップロードします。Electron ではデバッグ ID の照合はサポートされていないため、サービスとバージョンごとにソースマップをアップロードします。`--service` と `--release-version` の値は、Browser SDK の設定と一致している必要があります。

### プロファイリングを詳しく見る {% #explore-profiling %}

レンダラーのプロファイリングデータは、ブラウザのプロファイリングデータと同じ場所に表示されます。Browser SDK については、[プロファイリングを詳しく見る][4] を参照してください。

[1]: https://developer.mozilla.org/en-US/docs/Web/API/JS_Self-Profiling_API
[2]: /ja/real_user_monitoring/setup/install/?platform=electron
[3]: https://www.electronjs.org/docs/latest/api/protocol#protocolhandlescheme-handler
[4]: /ja/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=browser#explore-profiling
[5]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=electron#upload-source-maps
[6]: /ja/real_user_monitoring/guide/upload-javascript-source-maps/

<!--
This partial contains troubleshooting content for the Electron SDK.
It can be included in the Electron SDK troubleshooting page or in the unified client_sdks view.
-->

## 概要 {% #overview %}

Datadog Electron SDK で予期しない動作が発生した場合は、このガイドを使用して問題を解決します。問題が解決しない場合は、[Datadogサポート][1]までお問い合わせください。

## ランタイムの問題 {% #runtime-issues %}

### `init` が完了する前に開かれたブラウザウィンドウは追跡されません {% #browser-windows-opened-before-init-completes-are-not-tracked %}

`init` が完了する前に開かれたウィンドウは、リロードするまで追跡されません。それらは何も送信せず、セッションを維持するためのインタラクションさえも送信しません。エンドユーザーがそのようなウィンドウのみを操作した場合、15 分間操作がないとセッションは期限切れになり、新しいセッションは開始されません。

これを修正するには、[メインプロセスでの SDK の初期化][2]で説明されているように、ブラウザウィンドウを作成する前に `init` が完了するのを待ちます。ウィンドウを早期に開く必要がある場合は、`init` の完了後にリロードします。エンドユーザーの同意を待つには、`init` の呼び出しを延期せず、起動時に `trackingConsent: 'pending'` を指定して呼び出します。[トラッキングの同意][8]を参照します。

### `init` 呼び出しは `false` を返します {% #the-init-call-returns-false %}

設定が無効な場合、`init` は `false` を返します。

これを修正するには、`init` に渡す設定を確認します。`init` は起動ごとに 1 回呼び出します。後でトラッキングの同意を変更するには、`init` を再度呼び出すのではなく、`setTrackingConsent` を呼び出します。[トラッキングの同意][8]を参照します。

### レンダラーイベントが欠落している {% #renderer-events-are-missing %}

メインプロセスは、ホストが `allowedRendererHosts` にリストされているレンダラーからのイベントのみを受け入れます。ホストがリストされていないレンダラーは、メインプロセスを通じてイベントを報告しません。これらのレンダラーの Browser SDK は独立して動作するため、そのイベントはアプリケーションのセッションに含まれません。

これを修正するには、レンダラーページのホストを `allowedRendererHosts` に追加します。カスタムプロトコルの場合は、URL のホスト名コンポーネントを使用します。例えば、`app://myapp/index.html` には `myapp` を使用します。サポートされているパターンについては、[許可されるレンダラーホスト][3]を参照します。

また、レンダラーによって読み込まれるページで [Browser SDK が設定されている][4]ことを確認します。

### プロファイルは収集されません {% #no-profiles-are-collected %}

レンダラーのプロファイリングは JS Self-Profiling API に依存しており、これを使用するには、ページを提供する際の HTTP 応答に `Document-Policy: js-profiling` ヘッダーを含める必要があります。`file://` から読み込まれたページの応答にはデフォルトでこのヘッダーが含まれないため、これらのページではプロファイリングを利用できません。

これを修正するには、応答ヘッダーを制御できるプロトコル、つまり `protocol.handle` で処理するカスタムプロトコルか、ローカル HTTP サーバー経由でレンダラーを提供します。カスタムプロトコルを使用する場合は、アプリの準備が整う前に、`standard` と `secure` の権限を持つ特権プロトコルとして登録します。セットアップの全手順については、[フロントエンドプロファイルの収集][5]を参照します。

### カスタム継続時間バイタルが停止しない {% #a-custom-duration-vital-never-stops %}

SDK は、`startDurationVital` と `stopDurationVital` が同じプロセスで実行される場合にのみ、継続時間バイタルを記録します。メインプロセスで開始されたバイタルをレンダラープロセスで停止することはできず、その逆も同様です。

これを修正するには、同じプロセスでバイタルの開始と停止を行います。レンダラープロセスでは、対応する `@datadog/browser-rum` API を直接使用します。[カスタム継続時間バイタル][6]を参照します。

### 一部のイベントが `beforeSendRum` によって破棄されない {% #some-events-are-not-dropped-by-beforesendrum %}

`beforeSendRum` から `false` を返した場合にのみ、イベントが破棄されます。それ以外の値を返した場合、イベントは保持されます。ビュー、実行コンテキスト、およびネイティブクラッシュイベントは破棄できません。

これを修正するには、破棄可能なイベントに対して `false` を返し、その他のイベントについては編集可能なフィールドを変更します。[RUM イベントの変更または破棄][7]を参照します。

[1]: /ja/help
[2]: /ja/real_user_monitoring/setup/install/?platform=electron#initialize-the-sdk-in-the-main-process
[3]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[4]: /ja/real_user_monitoring/setup/install/?platform=browser
[5]: /ja/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=electron
[6]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=electron#custom-duration-vitals
[7]: /ja/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=electron
[8]: /ja/real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent

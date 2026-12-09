---
description: WebAssembly デバッグシンボルをアップロードし、ブラウザアプリケーションから収集された WASM (WebAssembly) スタックトレースを読み取り可能にします。
further_reading:
- link: /error_tracking/frontend/browser
  tag: ドキュメント
  text: Browser Error Tracking のセットアップ
- link: /real_user_monitoring/guide/upload-javascript-source-maps
  tag: ドキュメント
  text: JavaScript ソースマップのアップロード
- link: /real_user_monitoring/guide/debug-symbols
  tag: ドキュメント
  text: RUM Debug Symbols を使用して難読化されたスタックトレースを調査する
- link: https://github.com/DataDog/datadog-ci/tree/master/packages/base/src/commands/wasm-symbols
  tag: ソースコード
  text: WebAssembly シンボルコマンドリファレンス
title: WebAssembly シンボルのアップロード
---
## 概要 {#overview}

WebAssembly (WASM) は、ブラウザアプリケーションの一部として実行されます。これは個別の Datadog アプリケーションタイプではありません。Datadog Browser SDK は、周囲のブラウザコンテキストとともに WASM エラーを収集し、Datadog Error Tracking はアップロードされた DWARF デバッグ情報を使用して、それらの WASM スタックフレームをシンボル化できます。

1 つのエラーに、JavaScript フレームと WASM フレームの両方が含まれる場合があります。JavaScript フレームには [JavaScript ソースマップ][1] を、WASM フレームには WASM シンボルをアップロードします。

<div class="alert alert-warning">WebAssembly のシンボル化はベータ版です。Browser SDK プラグインと、 <code>datadog-ci wasm-symbols upload</code> コマンドは実験的なものであり、変更される可能性があります。</div>

## 前提条件 {#prerequisites}

シンボルをアップロードする前に、以下が準備されていることを確認してください。

- [RUM][2]、[Browser Logs][3]、またはその両方を使用して WASM モジュールのメタデータを収集するように構成されたブラウザアプリケーション。
- DWARF デバッグセクションと `build_id` カスタムセクションが埋め込まれた `.wasm` シンボルファイル。
- `@datadog/datadog-ci`バージョン 5.23.0 以降。

## デバッグシンボルの生成 {#generate-debug-symbols}

以下を生成するように WASM ツールチェーンを設定します: 

- `.debug_info` や `.debug_line` などの埋め込み DWARF セクション。
- `build_id` カスタムセクション。アップロードされたシンボルファイルのビルド ID は、ブラウザによって読み込まれるモジュールのビルド ID と一致している必要があります。

例として、Emscripten を使用する場合: 

```shell
emcc -g -Wl,--build-id <SOURCES> -o <OUTPUT>.js
```

このコマンドは `<OUTPUT>.js` (JavaScript ローダー) と `<OUTPUT>.wasm` (埋め込み DWARF 情報と `build_id` カスタムセクションを含む WebAssembly バイナリ) を生成します。

生成されたモジュールは `wasm-objdump` で確認できます: 

```shell
wasm-objdump -h <OUTPUT>.wasm
wasm-objdump -j build_id -x <OUTPUT>.wasm
```

CI パイプラインからアップロードできるように、シンボルファイルをビルドアーティファクトとして保持します。

## シンボルをアップロード {#upload-your-symbols}

Datadog CLI をインストールし、Datadog API キーとサイトを設定します: 

```shell
npm install --save-dev @datadog/datadog-ci
export DATADOG_API_KEY=<DATADOG_API_KEY>
export DATADOG_SITE={{< region-param key="dd_site" >}}
```

ベータコマンドを有効にし、1 つの `.wasm` ファイルまたはディレクトリをアップロードします。ディレクトリを指定すると、CLI はそのディレクトリを再帰的に検索して `.wasm` ファイルを探します: 

```shell
DD_BETA_COMMANDS_ENABLED=1 datadog-ci wasm-symbols upload /path/to/build
```

このコマンドは、埋め込み DWARF 情報と `build_id` カスタムセクションの両方を含まないファイルをスキップします。アップロードせずにシンボルファイルを検証するには、`--dry-run` を使用します: 

```shell
DD_BETA_COMMANDS_ENABLED=1 datadog-ci wasm-symbols upload /path/to/build --dry-run
```

デフォルトでは、Datadog はビルド ID に対して最初にアップロードされたシンボルファイルを保持します。意図的に置き換える必要がある場合は、`--replace-existing` を使用します。

<div class="alert alert-info">アップローダーは <code>external_debug_info</code> 参照を解決しません。この参照のみを含むランタイムモジュールはスキップされます。埋め込み DWARF セクションを含み、ランタイムモジュールと同じ <code>build_id</code> シンボルファイルをアップロードしてください。</div>

## シンボルの照合方法 {#how-symbols-are-matched}

Datadog はモジュールの URL メタデータを使用して各 WASM スタックフレームをモジュールに関連付け、その後 `build_id` によってモジュールをアップロードされたシンボルと照合します。JavaScript ソースマップとは異なり、`service` および `version` は WASM シンボルの検索に使用されません。

アップロードされたファイルは、[RUM Debug Symbols page][4] で確認できます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/guide/upload-javascript-source-maps/
[2]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser#configure-webassembly-error-tracking
[3]: /ja/logs/log_collection/javascript/#webassembly-errors
[4]: https://app.datadoghq.com/source-code/setup/rum
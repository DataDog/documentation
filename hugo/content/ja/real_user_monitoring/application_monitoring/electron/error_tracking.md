---
description: Electron アプリケーションの Error Tracking を設定して、メインプロセスとレンダラープロセスのエラーについて読み取り可能なスタックトレースを取得します。
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: ドキュメント
  text: Error Tracking の開始
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: ドキュメント
  text: Explorer での Error Tracking データの可視化
- link: /real_user_monitoring/guide/upload-javascript-source-maps/
  tag: ドキュメント
  text: JavaScript ソースマップのアップロード
- link: https://github.com/DataDog/datadog-ci
  tag: ソースコード
  text: datadog-ci
- link: https://github.com/DataDog/electron-sdk
  tag: ソースコード
  text: electron-sdk のソースコード
title: Electron のクラッシュレポートと Error Tracking
---
## 概要 {#overview}

Electron アプリケーションで Error Tracking を有効にして、[Error Tracking][1] でエラーやクラッシュを可視化し、トリアージしてデバッグします。エラーは重複排除されてイシューにグループ化されるため、最も影響の大きい問題に優先順位を付けることができます。

Electron SDK は以下を収集します。

- メインプロセスでキャッチされなかったエラー。
- ネイティブクラッシュ。SDK はクラッシュレポートをローカルに保存し、次回アプリケーションが起動したときに送信します。
- `addError` を使用して手動で報告するエラー。

Browser SDK はレンダラープロセスからエラーを収集します。

## セットアップ {#setup}

RUM Electron SDK をまだ設定していない場合は、[セットアップ手順][2] に従います。エラーとクラッシュの収集は、メインプロセスで SDK が初期化された後に有効になります。

捕捉して処理したエラーの報告や、読み取り可能なスタックトレースを得るためのソースマップのアップロードについては、[エラーとクラッシュの追跡][3] を参照します。

## 制限事項 {#limitations}

ネイティブ拡張(ネイティブ Node.js モジュールとアドオン)のシンボルはサポートされていないため、これらのモジュールのフレームはネイティブクラッシュレポートでシンボル解決されません。

## 参考文献 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[2]: /ja/real_user_monitoring/setup/install/?platform=electron
[3]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=electron
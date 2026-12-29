---
description: Session Replay と Shadow DOM の互換性に関するガイド
further_reading:
- link: /session_replay/
  tag: ドキュメント
  text: Session Replay について学ぶ
title: Shadow DOM コンポーネントで Session Replay を強化する
---
<div class="alert alert-danger">
Datadog はオープン Shadow DOM のみをサポートしています。
</div>

## 概要 {#overview}

Shadow DOM は、分離された再利用可能なコンポーネントをコードに組み込めるようにすることで、開発者がよりモダンな Web サイトを構築するのを支援します。クリーンなコード構造を維持し、スタイルの競合を避けるためによく使用される Shadow DOM は、現代の Web 開発でますます広く使われるようになっています。

## セットアップ {#setup}

[RUM Browser SDK][1] の `v4.31.0` 以降、Datadog は追加設定なしでオープン Shadow DOM をサポートしています。シャドウルート内にあるコンポーネントは、Session Replay によって自動的にキャプチャされます。この機能は以下には対応していません: 
* クローズド Shadow DOM
* 動的 Shadow DOM
* 動的 CSS スタイルの変更

**注記**: オープン Shadow DOM の互換性は、一般的なフレームワークでテスト済みです。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/application_monitoring/browser/
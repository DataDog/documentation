---
description: Squarespace ストアに RUM(リアルユーザーモニタリング) を導入し、顧客の行動を把握し、パフォーマンスを追跡して、ユーザーエクスペリエンスを最適化します。
further_reading:
- link: /real_user_monitoring/guide/rum-for-product-analytics/
  tag: ドキュメント
  text: Product Analytics に RUM と Session Replay を活用
- link: /real_user_monitoring/guide/alerting-with-conversion-rates/
  tag: ドキュメント
  text: コンバージョン率によるアラート設定
title: Squarespace ストアで RUM を有効にする
---
## 概要 {#overview}

顧客がどのように Web ページを操作しているかを理解することは、オンラインストアの成功に不可欠です。

このガイドでは、Squarespace で構築されたストアでリアルユーザーモニタリングを設定する方法を説明します。

## セットアップ {#setup}

1. Squarespace の管理パネルにログインし、[{{< ui >}}Settings{{< /ui >}}] をクリックします。

   {{< img src="real_user_monitoring/guide/enable-rum-squarespace-store/enable-rum-squarespace-1.png" alt="Squarespace ストアで RUM を有効にする" style="width:30%;">}}

2. [{{< ui >}}Settings{{< /ui >}}] の下にある [{{< ui >}}Advanced{{< /ui >}}] をクリックします。

   {{< img src="real_user_monitoring/guide/enable-rum-squarespace-store/enable-rum-squarespace-2.png" alt="Squarespace ストアで RUM を有効にする" style="width:30%;">}}

3. 開いたメニューで [{{< ui >}}Code Injection{{< /ui >}}] をクリックします。

   {{< img src="real_user_monitoring/guide/enable-rum-squarespace-store/enable-rum-squarespace-3.png" alt="Squarespace ストアで RUM を有効にする" style="width:30%;">}}

4. {{< ui >}}Header{{< /ui >}} セクション内に SDK コードスニペットを追加し、ブラウザ RUM SDK を初期化します。インストール方法の選択について詳しくは、[RUM ブラウザモニタリングのドキュメント][1]を参照してください。

   {{< img src="real_user_monitoring/guide/enable-rum-squarespace-store/enable-rum-squarespace-4.png" alt="Squarespace ストアで RUM を有効にする" >}}

5. [{{< ui >}}Save{{< /ui >}}] ボタンをクリックして変更を保存します。

   {{< img src="real_user_monitoring/guide/enable-rum-squarespace-store/enable-rum-squarespace-5.png" alt="Squarespace ストアで RUM を有効にする" style="width:50%;">}}

コードインジェクションの詳細は、[Squarespace のドキュメント][2]を参照してください。

## 探索を開始 {#start-exploring}

RUM ブラウザ SDK を初期化すると、Squarespace ストアでリアルユーザーモニタリングを利用できるようになります。

例えば、次のことができます: 

- 顧客の行動に関する有益なインサイトを得るために、
データに基づいて意思決定し、ストアを改善する
- ブラウザ録画が付加されたセッションを [Session Replay][3] で確認し、コンバージョン率を高める
- [ファネル分析][4]を使用してカスタマージャーニーをより深く理解する、または
- 新たに取得したセッションから[メトリクスを生成][5]する

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/setup/install/?platform=browser
[2]: https://support.squarespace.com/hc/en-us/articles/205815908-Using-code-injection
[3]: /ja/session_replay/
[4]: /ja/product_analytics/journeys/funnel_analysis/
[5]: /ja/real_user_monitoring/measure_health_with_metrics/create_custom_metrics/
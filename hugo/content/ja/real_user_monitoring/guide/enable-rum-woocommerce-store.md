---
description: WooCommerce ストアで RUM(リアルユーザーモニタリング)を設定し、顧客の行動を追跡して、パフォーマンスを最適化し、E コマースのコンバージョン率を向上させます。
further_reading:
- link: /real_user_monitoring/guide/rum-for-product-analytics/
  tag: ドキュメント
  text: 製品分析に RUM & Session Replay を使用する
- link: /real_user_monitoring/guide/alerting-with-conversion-rates/
  tag: ドキュメント
  text: コンバージョン率によるアラート設定
title: WooCommerce ストアで RUM を有効にする
---
## 概要 {#overview}

顧客が Web ページとどのようにやり取りしているかを理解することは、オンラインストアの成功にとって不可欠です。



このガイドでは、WordPress + WooCommerce を利用したストアでリアルユーザーモニタリングを設定する方法を説明します。

## セットアップ {#setup}

1. WordPress 管理パネルにログインします。
2. [{{< ui >}}Plugins{{< /ui >}}] の下にある [{{< ui >}}Add New{{< /ui >}}] をクリックします。

   {{< img src="real_user_monitoring/guide/enable-rum-woocommerce-store/enable-rum-woocommerce-1.png" alt="WooCommerce ストアで RUM を有効にする" style="width:30%;">}}

3. **WPCode** を検索し、[{{< ui >}}Install Now{{< /ui >}}] をクリックします。

   {{< img src="real_user_monitoring/guide/enable-rum-woocommerce-store/enable-rum-woocommerce-2.png" alt="WooCommerce ストアで RUM を有効にする" style="width:50%;">}}

4. WPCode をインストールした後、[{{< ui >}}Activate{{< /ui >}}] をクリックします。

   {{< img src="real_user_monitoring/guide/enable-rum-woocommerce-store/enable-rum-woocommerce-3.png" alt="WooCommerce ストアで RUM を有効にする" style="width:50%;">}}

5. WordPress メニューに新しく追加された [{{< ui >}}Code Snippets{{< /ui >}}] セクションを見つけ、[{{< ui >}}Header & Footer{{< /ui >}}] をクリックします。

   {{< img src="real_user_monitoring/guide/enable-rum-woocommerce-store/enable-rum-woocommerce-4.png" alt="WooCommerce ストアで RUM を有効にする" style="width:30%;">}}

6. SDK コードスニペットを {{< ui >}}Header{{< /ui >}} セクション内に追加して Browser RUM SDK を初期化し、[{{< ui >}}Save{{< /ui >}}] ボタンをクリックして変更を保存します。どのインストール方法を選択すべきかについての詳細は、[RUM ブラウザモニタリングのドキュメント][1] を参照してください。

   {{< img src="real_user_monitoring/guide/enable-rum-woocommerce-store/enable-rum-woocommerce-5.png" alt="WooCommerce ストアで RUM を有効にする" >}}

## 探索を開始する {#start-exploring}

Browser RUM SDK を初期化すると、WooCommerce ストアでリアルユーザーモニタリングの使用を開始できます。

例えば、以下のことが可能です。

- 顧客の行動に関する貴重なインサイトを得るために、
データに基づく意思決定を行い、ストアを改善する
- [Session Replay][2] で情報が付加されたセッションのブラウザ録画を視聴してコンバージョンを向上させる、または
- 新たにキャプチャされたセッションから[メトリクスを生成][3]する

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/setup/install/?platform=browser
[2]: /ja/session_replay/
[3]: /ja/real_user_monitoring/measure_health_with_metrics/create_custom_metrics/
---
aliases:
- /ja/cloudprem/configure/
description: BYOC for Logs のデプロイメントを構成およびカスタマイズして、パフォーマンスとセキュリティを最適化する方法を学びます
further_reading:
- link: /byoc-logs/install/
  tag: ドキュメント
  text: BYOC for Logs のインストール
- link: /byoc-logs/operate/sizing/
  tag: ドキュメント
  text: クラスターのサイジング
title: BYOC for Logs の構成
---
## 概要 {#overview}

BYOC (Bring Your Own Cloud) for Logs をインストールした後、環境、セキュリティ、パフォーマンスの要件に合わせてデプロイメントを構成できます。主な構成領域には、アカウント統合、クラウドリソースのセットアップ、クラスターのサイジング、Ingress、処理オプションなどがあります。これらの設定により、特定のニーズに合わせて BYOC を調整できます。

[Logs](ログ) メニューに [BYOC] の項目が表示されない場合は、アカウントで BYOC が有効になっていません。Datadog のアカウントチームに連絡して、アカウントで BYOC を有効にしてください。

{{< whatsnext desc="BYOC デプロイメントのカスタマイズ:">}}
   {{< nextlink href="/byoc-logs/configure/indexes/" >}}インデックスの構成{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/configure/ingress/" >}}Ingressの構成{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/configure/lambda/" >}}Lambda 検索オフロード{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/configure/metastore_read_replicas/" >}}メタストアのリードレプリカ{{< /nextlink >}}
{{< /whatsnext >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
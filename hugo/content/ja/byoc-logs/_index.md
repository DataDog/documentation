---
aliases:
- /ja/cloudprem/
description: コスト効率の高いログの取り込み、処理、インデックス作成、および検索機能のためのセルフホスト型ログ管理ソリューションである Datadog
  BYOC Logs のデプロイおよび管理方法
further_reading:
- link: /byoc-apm/
  tag: ドキュメント
  text: BYOC APM (プレビュー)
- link: https://www.datadoghq.com/blog/introducing-datadog-byoc-logs/
  tag: ブログ
  text: Datadog BYOC Logs を使用して、自社のインフラストラクチャー内でペタバイト規模のログを保存および検索する
- link: https://www.datadoghq.com/blog/datadog-byoc-minio-aistor/
  tag: ブログ
  text: MinIO AIStor を使用して、オンプレミスデータに Datadog BYOC を導入する
- link: https://www.datadoghq.com/blog/log-search-engine-benchmark/
  tag: ブログ
  text: ログに Parquet は十分かS3 でのコールド検索のベンチマーク
title: BYOC Logs
---
BYOC (Bring Your Own Cloud) Logs は、データを自身のクラウドアカウント内に保持し、既存のクラウドプロバイダーの割引を利用してコストを管理したい組織向けの Datadog のログ管理ソリューションです。これは、厳格なセキュリティ、データレジデンシー、規制、および大量のログを処理するための要件を満たすように構築されています。


## 開始する {#get-started}

{{< whatsnext desc="BYOC Logs を稼働させるには、以下のガイドに従います。">}}
  {{< nextlink href="/byoc-logs/introduction/" >}}BYOC Logs とは{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/quickstart/" >}}クイックスタート: BYOC Logs をローカルで 5 分で実行する{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/" >}}インストール - AWS、GCP、または Azure 上で BYOC Logs をデプロイする{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/datadog_operator/" >}}Datadog Operator - 新しい BYOC クラスターと Observability Pipelines Workers をデプロイする{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/ingest/agent/" >}}ログの取り込み - BYOC Logs にログを送信するために Datadog Agent を構成する{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/operate/search_logs" >}}ログの検索 - Datadog Log Explorer でログを確認する{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/guides/" >}}ガイド - BYOC Logs の機能とインテグレーションに関するステップバイステップガイド{{< /nextlink >}}
{{< /whatsnext >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
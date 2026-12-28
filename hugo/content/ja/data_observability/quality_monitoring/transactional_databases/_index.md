---
description: トランザクションデータベースを Datadog に接続し、スキーマ、テーブルのサイズ、行数を監視します。
further_reading:
- link: /data_observability/
  tag: ドキュメント
  text: Data Observability の概要
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: Data Observability Monitor
title: トランザクションデータベースのインテグレーション
---
## 概要 {#overview}

Datadog Data Observability は、Datadog Agent を通じてトランザクションデータベースに接続し、運用データの健全性を監視します。接続すると、Datadog はスキーマ、テーブルのサイズ、行数を含むテーブルメタデータを同期します。

これらのインテグレーションを使用すると、以下のことができます: 
- **テーブルメタデータを同期**して、Datadog の情報をデータベースの構造と一致させます
- **データ品質モニターを作成**して、行数や列レベルのメトリクスの異常を検知します
- **カスタム SQL でアラートを設定**して、ビジネス固有のデータ健全性チェックを追跡します

{{< whatsnext desc="以下のトランザクションデータベースに接続します: " >}}
   {{< nextlink href="data_observability/quality_monitoring/transactional_databases/postgres" >}}PostgreSQL{{< /nextlink >}}
{{< /whatsnext >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
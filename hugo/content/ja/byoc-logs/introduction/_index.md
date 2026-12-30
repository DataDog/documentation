---
aliases:
- /ja/cloudprem/introduction/
description: BYOC Logs のアーキテクチャ、コンポーネント、サポートされている機能について学習します。
title: BYOC Logs の概要
---
## 概要 {#overview}

BYOC (Bring Your Own Cloud) Logs は、お客様のインフラストラクチャー内で実行される Datadog のログ管理ソリューションです。ログをお客様のオブジェクトストレージでインデックス化して保存し、検索および分析クエリを実行して、Datadog UI に接続することで、完全に統合されたエクスペリエンスを提供します。BYOC Logs は、次のような特定の要件を持つ組織向けに設計されています:
- データレジデンシー、プライバシー、規制に関する要件
- 大量のログを処理するための要件

BYOC Logs の仕組みの概要を以下に示します:

{{< img src="/cloudprem/overview_diagram_byoc.png" alt="ログがソースから BYOC Logs を経由して Datadog プラットフォームに流れる様子を示す BYOC Logs アーキテクチャの概要" style="width:100%;" >}}

この図は BYOC Logs のハイブリッドアーキテクチャを示し、お客様のインフラストラクチャー内でデータがどのように処理および保存されるかを強調しています:

*   **取り込み**: ログは、Datadog Agent やその他のソースから標準プロトコルを使用して収集されます。
*   **お客様のインフラストラクチャー**: BYOC Logs プラットフォームは、すべてお客様のインフラストラクチャー内で実行されます。ログを処理し、お客様のオブジェクトストレージ (Amazon S3、Google Cloud Storage、または Azure Blob Storage) に保存します。
*   **Datadog SaaS**: Datadog プラットフォームは Datadog UI をホストし、安全なコネクションを介して BYOC Logs と通信し、ログクエリを送信して結果を受信します。

{{< whatsnext desc="BYOC Logs のアーキテクチャと機能を確認します。">}}
  {{< nextlink href="/byoc-logs/introduction/architecture/" >}}アーキテクチャ - BYOC Logs のコンポーネントがどのように連携して動作するかを理解する{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/introduction/network/" >}}ネットワーク - BYOC Logs が Datadog とどのように通信するかを理解する{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/introduction/features/" >}}サポートされている機能 - BYOC Logs で利用可能な Log Explorer の機能を確認する{{< /nextlink >}}
{{< /whatsnext >}}

## 開始する {#get-started}

{{< whatsnext desc="BYOC Logs をデプロイする準備はできましたか？以下のガイドに従います:">}}
  {{< nextlink href="/byoc-logs/quickstart/" >}}クイックスタート - 5 分で BYOC Logs をローカルで実行する{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/" >}}インストール - AWS、GCP (Google Cloud Platform)、または Azure に BYOC Logs をデプロイする{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/ingest/agent/" >}}ログの取り込み - BYOC Logs にログを送信するために Datadog Agent を構成する{{< /nextlink >}}
{{< /whatsnext >}}
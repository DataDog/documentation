---
further_reading:
- link: /account_management/billing/usage_metrics/
  tag: ドキュメント
  text: 使用量メトリクス
- link: /account_management/billing/usage_metrics/estimated_usage_metrics/
  tag: ドキュメント
  text: 推定使用量メトリクス
- link: /account_management/billing/usage_attribution/
  tag: ドキュメント
  text: 使用量アトリビューション
title: 確定済み使用量メトリクス
---
## 概要 {#overview}

確定済み使用量メトリクスは、Datadog 製品の 1 時間ごとの集計使用量合計を、タグ別の内訳とともに表示します。

[Metrics Explorer](メトリクスエクスプローラー)、ダッシュボード、ノートブック、モニターなど、メトリクスをクエリするほとんどの場所で、クエリのソースを [**Metrics**](メトリクス) から [**Usage**](使用量) に変更できます。[Usage] ソースには、組織が使用している製品が一覧表示され、それぞれの使用量が表示されます。[Usage Attribution][4] タグやその他の製品関連タグを使用して、他のメトリクスと同様に、使用量をフィルタリングおよびグループ化できます。

### マルチオーガニゼーションアカウントにおける確定済み使用量メトリクス {#finalized-usage-metrics-in-multi-org-accounts}

Datadog アカウントに複数の組織がある場合、確定済み使用量メトリクスにはアカウントのあらゆるレベルでの使用量が表示されます。各組織は、自組織の使用量と、各子組織を識別する `child_org_name` タグが付いた子組織の使用量を確認できます。組織は、兄弟組織や親組織の使用量を確認することはできません。

### 確定済み使用量メトリクスと請求書 {#finalized-usage-metrics-and-your-bill}

確定済み使用量メトリクスには製品の処理済み使用量の合計が表示されますが、これは [Plan & Usage][5] ページに記載されている請求対象の使用量とは異なる場合があります。契約によっては、異なる集計方法や期間に基づいて使用量が請求される場合があります。確定済み使用量メトリクスは、正確な処理済み使用量の合計であり、請求の入力データとなります。

## 要件 {#requirement}

確定済み使用量メトリクスを表示および使用するには、[Usage Read](使用量の読み取り) (`usage_read`) [権限][1]が必要です。

## 確定済み使用量メトリクスの表示 {#view-finalized-usage-metrics}

ノートブック、ダッシュボード、[Metrics Explorer][3]、またはメトリクスをクエリするその他の場所で確定済み使用量メトリクスを表示するには: 

1. クエリエディターで [**Metrics**] をクリックし、[**Usage**] を選択します。

   {{< img src="account_management/billing/usage_metrics/select-usage-source.png" alt="[Metrics] の代わりに [Usage] が選択されたグラフエディターのクエリソースのドロップダウン。" style="width:100%;" >}}

2. 使用量を表示する製品を選択します。
3. (オプション) 製品固有のタグおよび Usage Attribution タグでフィルタリングまたはグループ化します。

   {{< img src="account_management/billing/usage_metrics/filter-group-usage.png" alt="child_org_name:self でフィルタリングし、env でグループ化して、時間単位で合計を算出する Infra Hosts の使用量クエリ。" style="width:100%;" >}}

## 使用量モニターの作成 {#create-a-usage-monitor}

確定済み使用量メトリクスのモニターを作成し、使用量が予想と異なる場合にアラートを受け取ります。

1. [**Monitors > New Monitor**][2] に移動し、[**Usage**] を選択します。

   {{< img src="account_management/billing/usage_metrics/new-monitor-usage-option.png" alt="[New Monitor] ページの [Usage] オプション。" style="width:20%;" >}}

2. 使用量モニターのタイプとして、[**Usage Threshold**] または [**Usage Change**] を選択します。
3. 追跡する使用量を指定します。製品を選択し、タグでフィルタリングまたはグループ化します。
4. アラート条件を設定します。

   {{< img src="account_management/billing/usage_metrics/usage-monitor-types.png" alt="[Usage Threshold] および [Usage Change] モニタータイプ、使用量クエリ、アラート条件を使用した使用量モニターの設定。" style="width:80%;" >}}

## サポートされている製品 {#supported-products}

各製品の確定済み使用量メトリクスには、**Same Day** (4～12 時間) または **Next Day** (16～24 時間) のレイテンシーがあります。

### AI {#ai}

| 製品 | レイテンシー |
| --- | --- |
| Agent Observability | Same Day |
| AI Credits | Same Day |
| Bits AI SRE Investigations | Same Day |
| GPU Monitoring | Same Day |

### アプリケーションパフォーマンス監視 {#application-performance-monitoring}

| 製品 | レイテンシー |
| --- | --- |
| APM | Next Day |
| APM DevSecOps | Next Day |
| APM Edge Device Monitoring | Same Day |
| APM Ephemeral | Next Day |
| APM Ingest | Same Day |
| DBM Hosts | Same Day |
| Fargate APM | Same Day |
| Fargate APM (+ Profiler add-on) | Same Day |
| Indexed Spans | Same Day |
| Ingested Spans | Same Day |
| Profiled Containers | Next Day |
| Profiled Fargate Tasks | Next Day |
| Profiled Hosts | Next Day |
| Serverless APM (Functions) | Next Day |
| Serverless APM (Managed Apps) | Next Day |
| USM Hosts | Next Day |
| USM on Infra Hosts | Next Day |

### Data Observability {#data-observability}

| 製品 | レイテンシー |
| --- | --- |
| Data Observability: Jobs Monitoring (Clusters) | Same Day |
| Data Observability: Jobs Monitoring (Databricks Serverless) DBU | Next Day |
| Data Observability: Jobs Monitoring (Orchestrators) | Same Day |
| Data Observability: Quality Monitoring | Same Day |
| Data Stream Monitoring | Same Day |
| DSM Kafka Console Brokers | Same Day |
| Serverless Apps DSM Fargate | Next Day |

### Digital Experience Management {#digital-experience-management}

| 製品 | レイテンシー |
| --- | --- |
| DEM Experiments | Same Day |
| Export Pipelines | Same Day |
| Mobile App Testing and Monitoring | Same Day |
| Parallel Testing Slots | Same Day |
| Product Analytics | Same Day |
| RUM | Next Day |
| RUM Investigate | Same Day |
| RUM Managed Archive (180 Day Retention) | Same Day |
| RUM Managed Archive (30 Day Retention) | Same Day |
| RUM Managed Archive (90 Day Retention) | Same Day |
| RUM Measure | 当日 |
| RUM Profiling | 当日 |
| RUM with Session Replay | 翌日 |
| RUM without Session Replay | 翌日 |
| Session Replay | 当日 |
| Synthetics API テスト実行 | 当日 |
| Synthetics ブラウザテスト実行 | 当日 |

### インフラストラクチャ監視 {#infrastructure-monitoring}

| 製品 | レイテンシ |
| --- | --- |
| Cloud Cost Management | 翌日 |
| Cloud Cost Management の監視対象支出 | 翌日 |
| クラウドネットワークホスト | 当日 |
| コンテナ | 翌日 |
| カスタムメトリクス | 翌日 |
| Fargate タスク | 翌日 |
| インデックス化されたポイント | 翌日 |
| Infra Basic エフェメラル | 翌日 |
| Infra Basic ホスト | 翌日 |
| Infra DevSecOps Enterprise Containers | Next Day |
| Infra DevSecOps Hosts | Next Day |
| Infra DevSecOps Pro Containers | Next Day |
| Infra Edge Device Monitoring | 翌日 |
| Infra Ephemeral | 翌日 |
| Infra ホスト | 翌日 |
| Infra Storage Management | 当日 |
| Infra vCPU | Next Day |
| 取り込み済みカスタムメトリクス | 翌日 |
| 取り込み済みポイント | 翌日 |
| IoT デバイス | 翌日 |
| Kubernetes オートスケーリング vCPU | 当日 |
| メトリクス名 | 翌日 |
| NDM 無線アクセスポイント | 当日 |
| NetFlow Records | Same Day |
| ネットワークデバイス | 当日 |
| ネットワークパス | 当日 |
| サーバーレス関数 | 翌日 |
| サーバーレス呼び出し | 翌日 |
| サーバーレスモニタリング (関数) | 翌日 |
| サーバーレスモニタリング (マネージドアプリ) | 翌日 |
| 標準メトリクス | 翌日 |

### ログ管理 {#log-management}

| 製品 | レイテンシ |
| --- | --- |
| Flex Logs Compute (特大) | 当日 |
| Flex Logs Compute (特小) | 当日 |
| Flex Logs Compute (大) | 当日 |
| Flex Logs Compute (中) | 当日 |
| Flex Logs Compute (小) | 当日 |
| Flex Logs Compute Extra Small Plus インスタンス | 当日 |
| Flex Logs Stored | 当日 |
| Flex Logs Stored (スターター) | 当日 |
| インデックス化されたログ | 翌日 |
| 取り込み済みログ | 当日 |
| Logs Archive 検索でスキャンされた GB 数 | 当日 |
| ログ転送 | 当日 |
| Observability Pipelines | 翌日 |
| オンラインアーカイブ | 当日 |

### プラットフォーム機能 {#platform-capabilities}

| 製品 | レイテンシ |
| --- | --- |
| Audit Trail | 当日 |
| Audit Trail イベント転送 | 当日 |

### セキュリティ {#security}

| 製品 | レイテンシ |
| --- | --- |
| Advanced Code Security バンドル | 翌日 |
| AI Guard トークン | 当日 |
| App and API Protection (Fargate タスク) | 翌日 |
| App and API Protection (ホスト) | 当日 |
| App and API Protection (サーバーレス) | 翌日 |
| Cloud Security Management コンテナ | 翌日 |
| Cloud Security Management ホスト | 翌日 |
| Cloud Security Posture Management コンテナ | 翌日 |
| Cloud Security Posture Management ホスト | 翌日 |
| Cloud SIEM | Next Day |
| Cloud SIEM - 分析済みログ (アドオン) | 当日 |
| Cloud SIEM 12 ヶ月保持 | 当日 |
| Cloud SIEM 6 ヶ月保持 | 当日 |
| Core Code Security バンドル | 翌日 |
| IaC Security | 当日 |
| Pro Code Security バンドル | 翌日 |
| Runtime Code Analysis (IAST) | 当日 |
| Secret Scanning | 当日 |
| 分析・インデックス化されたセキュリティログ | 当日 |
| Sensitive Data Scanner | 当日 |
| Software Composition Analysis (SCA) | 当日 |
| Software Composition Analysis (SCA) Fargate | 翌日 |
| Static Code Analysis (SAST) | 当日 |
| Static Software Composition Analysis (SCA) | 当日 |
| Workload Protection コンテナ | 翌日 |
| Workload Protection Fargate | 翌日 |
| ワークロード保護ホスト | 当日 |

### サービス管理 {#service-management}

| 製品 | レイテンシ |
| --- | --- |
| App Builder 公開アプリ | 当日 |
| カスタムイベント | 当日 |
| エンタープライズインシデント対応シート | 当日 |
| イベント管理 | 当日 |
| インシデント管理 | 当日 |
| オンコール | 当日 |
| ワークフロー実行 | 当日 |

### ソフトウェアデリバリーと開発者 {#software-delivery-and-developers}

| 製品 | レイテンシ |
| --- | --- |
| CI パイプラインの可視性 | 当日 |
| CI パイプラインの可視性に関するインデックス化されたスパン | 当日 |
| コードカバレッジ | 当日 |
| エラー追跡 | 当日 |
| フィーチャーフラグ | 当日 |
| テスト最適化コミッター | 当日 |
| テスト最適化スパン | 当日 |

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/rbac/permissions/
[2]: https://app.datadoghq.com/monitors/create
[3]: /ja/metrics/explorer/
[4]: /ja/account_management/billing/usage_attribution/
[5]: /ja/account_management/plan_and_usage/
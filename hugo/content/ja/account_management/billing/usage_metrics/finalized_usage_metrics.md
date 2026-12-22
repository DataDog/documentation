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
  text: 使用量の帰属
title: 確定済み使用量メトリクス
---
## 概要 {#overview}

確定済み使用量メトリクスは、Datadog 製品の 1 時間ごとの使用量の集計値を、タグ別の内訳とともに表示します。

Metrics Explorer、ダッシュボード、ノートブック、モニターなど、メトリクスをクエリするほとんどの場所で、クエリソースを [**Metrics**](メトリクス) から [**Usage**](使用量) に変更できます。[Usage] ソースには、組織が使用している製品が一覧表示され、それぞれの使用量が表示されます。[Usage Attribution][4] タグやその他の製品関連タグを使用して、他のメトリクスと同様に使用量をフィルタリングおよびグループ化できます。

### マルチオーガナイゼーションアカウントにおける確定済み使用量メトリクス{#finalized-usage-metrics-in-multi-org-accounts}

Datadog アカウントに複数の組織がある場合、確定済み使用量メトリクスには、アカウントの各レベルの使用量が表示されます。各組織は、自組織の使用量と、各子組織を識別する `child_org_name` タグが付いた子組織の使用量を確認できます。組織は、兄弟組織や親組織の使用量を確認することはできません。

### 確定済み使用量メトリクスと請求書{#finalized-usage-metrics-and-your-bill}

確定済み使用量メトリクスには製品の処理済み使用量の合計が表示されますが、これは [Plan & Usage][5](プランと使用量) ページの請求対象使用量とは異なる場合があります。契約によっては、異なる集計方法や期間に基づいて使用量が請求される場合があります。確定済み使用量メトリクスは正確な処理済み使用量の合計であり、請求の入力データとなります。

## 要件{#requirement}

確定済み使用量メトリクスを表示および使用するには、Usage Read (`usage_read`) [権限][1] が必要です。

## 確定済み使用量メトリクスの表示 {#view-finalized-usage-metrics}

ノートブック、ダッシュボード、[Metrics Explorer][3]、またはメトリクスをクエリするその他の場所で確定済み使用量メトリクスを表示するには、次の操作を行います: 

1. クエリエディタで [**Metrics**] をクリックし、[**Usage**] を選択します。

   {{< img src="account_management/billing/usage_metrics/select-usage-source.png" alt="[Metrics] の代わりに [Usage] が選択されたグラフエディタのクエリソースのドロップダウン。" style="width:100%;" >}}

2. 使用量を表示する製品を選択します。
3. (任意) 製品固有のタグと Usage Attribution タグでフィルタリングまたはグループ化します。

   {{< img src="account_management/billing/usage_metrics/filter-group-usage.png" alt="`child_org_name:self` でフィルタリングし、`env` でグループ化した Infra Hosts の使用量クエリ。1 時間ごとの合計ロールアップを使用しています。" style="width:100%;" >}}

## 使用量モニターの作成 {#create-a-usage-monitor}

確定済み使用量メトリクスのモニターを作成し、使用量が予想と異なる場合にアラートを受け取ります。

1. [**Monitors > New Monitor**][2](モニター > 新規モニター) に移動し、[**Usage**] を選択します。

   {{< img src="account_management/billing/usage_metrics/new-monitor-usage-option.png" alt="[New Monitor](新規モニター) ページの [Usage] オプション。" style="width:20%;" >}}

2. 使用量モニターの種類を選択します: [**Usage Threshold**](使用量のしきい値) または [**Usage Change**](使用量の変化) を選択します。
3. 追跡する使用量を指定します。製品を選択し、タグでフィルタリングまたはグループ化します。
4. アラート条件を設定します。

   {{< img src="account_management/billing/usage_metrics/usage-monitor-types.png" alt="[Usage Threshold] と [Usage Change] の各モニタータイプ、使用量クエリ、アラート条件を表示する使用量モニターの設定画面。" style="width:80%;" >}}

## サポートされている製品 {#supported-products}

各製品の確定済み使用量メトリクスには、当日または翌日のレイテンシがあります。

### 当日のレイテンシ {#same-day-latency}

以下の製品の確定済み使用量メトリクスは、4〜12 時間以内に利用可能になります: 

- Agent Observability
- AI Credits
- App Builder Published Apps
- Audit Trail
- Custom Events
- DBM Hosts
- Fargate APM
- インシデント管理
- Ingested Logs
- Logs Forwarding
- Mobile App Testing and Monitoring
- NDM Wireless Access Points
- NetFlow Records
- Network Devices
- Parallel Testing Slots
- Product Analytics
- Synthetics API Test Runs
- Synthetics Browser Test Runs
- Test Optimization
- Workflow Executions

### 翌日のレイテンシ {#next-day-latency}

以下の製品の確定済み使用量メトリクスは、16〜24 時間以内に利用可能になります: 

- APM
- CI Pipeline Visibility
- Containers
- Custom Metrics
- Error Tracking
- Event Management
- Flex Logs Compute
- Flex Logs Stored
- Incident Response
- Indexed Logs
- Indexed Points
- Indexed Spans
- Infra Hosts
- Infra vCPU
- Ingest Points
- Ingested Points
- Ingested Spans
- Metric Names
- RUM
- Session Replay
- Static Code Analysis (SAST)
- Static Software Composition Analysis (SCA)

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/rbac/permissions/
[2]: https://app.datadoghq.com/monitors/create
[3]: /ja/metrics/explorer/
[4]: /ja/account_management/billing/usage_attribution/
[5]: /ja/account_management/plan_and_usage/
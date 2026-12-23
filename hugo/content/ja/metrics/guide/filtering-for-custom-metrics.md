---
aliases:
- /ja/metrics/guide/agent-filtering-for-dogstatsd-custom-metrics/
- /ja/metrics/guide/agent-filtering-for-custom-metrics/
description: Datadog Agent で未使用のカスタムメトリクスを除外して取り込み量とインデックス量を削減するか、サーバー側で除外してインデックス量を削減します。
further_reading:
- link: /metrics/custom_metrics/
  tag: ドキュメント
  text: カスタムメトリクスの詳細はこちら
- link: /account_management/billing/custom_metrics/?tab=countrate
  tag: ドキュメント
  text: カスタムメトリクスの課金
- link: /metrics/guide/tag-indexing-rules/
  tag: ドキュメント
  text: タグインデックスルール
- link: /metrics/metrics-without-limits/
  tag: ドキュメント
  text: Metrics without Limits™
- link: /metrics/catalog/
  tag: ドキュメント
  text: メトリクスカタログ
- link: https://www.datadoghq.com/blog/custom-metrics-governance/
  tag: ブログ
  text: エンドツーエンドのカスタムメトリクスガバナンスのベストプラクティス
title: カスタムメトリクスのフィルタリング
---
{{< callout url="#" header="false" btn_hidden="true" >}}
カスタムメトリクスのエージェント側およびサーバー側フィルタリングはプレビュー版です。
{{< /callout >}}

## 概要 {#overview}

メトリクスフィルタリングを使用して、未使用または不要なカスタムメトリクスを破棄します。フィルタリングルールは Datadog で一元管理され、Datadog はそれを以下の 2 つのポイントで適用します。

- **エージェント側フィルタリング**は、DogStatsD および Agent 統合からのメトリクスを、Agent が Datadog に送信する前に Datadog Agent で破棄します。これにより、取り込まれるカスタムメトリクス量とインデックスされるカスタムメトリクス量の両方が削減されます。
- **サーバー側フィルタリング**は、Datadog のインテークパイプラインでメトリクスがインデックスされる前に破棄します。これは、API を含むあらゆるソースからのカスタムメトリクスに適用されます。これにより、インデックスされるカスタムメトリクス量は削減されますが、取り込み量は削減されません。

両方のタイプのフィルタリングを組み合わせて使用できます。サーバー側フィルタリングは、それでも Datadog に到達するメトリクスを対象とします。例えば、エージェント側ルールを適用しない Agents からのメトリクスや、Agent を経由しないメトリクスが対象となります。取り込み量とインデックス量の両方を削減するには、DogStatsD および Agent 統合からのメトリクスに対してエージェント側フィルタリングを使用します。

フィルタリングルールの作成と更新には、[`metric_tags_write`][1] RBAC 権限が必要です。すべてのユーザーがフィルタリングルールを表示できます。

## エージェント側フィルタリングの前提条件 {#prerequisites-for-agent-side-filtering}

- Datadog Agent v7.67.0 以上にアップグレードします。
    - DogStatsD メトリクスをフィルタリングするには、v7.70.0 以上の使用を推奨します。
    - Agent 統合メトリクスをフィルタリングするには、v7.74.0 以上を使用する必要があります。
- [`org_management`][2] 権限を使用して、組織の [Remote Configuration][3] を有効にします。
- [`api_keys_write`][4] 権限を使用して、Agents が使用する [API キーの Remote Configuration 機能][5] を有効にします。API キーで Remote Configuration を有効にした後、変更を反映させるために Agents を再起動します。

{{<img src="agent/remote_config/RC_Key_updated.png" alt="[Enable](有効にする) ボタンが表示された、Remote Configuration 機能を備えた API Key のプロパティ" width="90%" style="center">}}

## メトリクスフィルタリングルールの作成 {#create-a-metric-filtering-rule}

メトリクスフィルタリングルールは、[Metrics Settings ページ][6] または [Metrics Catalog ページ][7] から作成できます。

エージェント側ルールは、[エージェント側フィルタリングの前提条件](#prerequisites-for-agent-side-filtering)セクションの要件を満たすエージェントにのみ適用されます。サーバー側ルールは、他のエージェントからのメトリクスをフィルタリングできます。

エージェント側ルールの更新は、1-2 分で Agents にデプロイされます。

### Metrics Settings ページからのルール作成 {#create-a-rule-from-the-metrics-settings-page}

1. [{{< ui >}}\+ Create Rule{{< /ui >}}] をクリックします。
2. [{{< ui >}}Metric Name Filtering{{< /ui >}}] をクリックします。
3. ルールの名前を入力します。
4. [{{< ui >}}Metrics to Filter{{< /ui >}}] ドロップダウンからフィルタリングするメトリクスを選択します。代わりに CSV ファイルからメトリクスを追加するには、[{{< ui >}}Upload CSV{{< /ui >}}] をクリックしてファイルを選択し、[{{< ui >}}Open{{< /ui >}}] をクリックします。複数の CSV ファイルをアップロードできます。
5. [{{< ui >}}Create Rules{{< /ui >}}] をクリックします。
6. 確認ダイアログを確認し、もう一度 [{{< ui >}}Create Rules{{< /ui >}}] をクリックします。

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/server-only-creation-form.png" alt="ルール名、選択されたメトリクス、およびメトリクスがサーバー側でフィルタリングされることを示すバナーが表示されたMetric Name Filteringルールフォーム。" width="80%" style="center">}}

### Metrics Catalog ページからのルール作成 {#create-a-rule-from-the-metrics-catalog-page}

1. [{{< ui >}}Actions{{< /ui >}}] をクリックします。
2. [{{< ui >}}Manage Metric Name Filtering Rules{{< /ui >}}] をクリックします。
3. ルールの名前を入力します。
4. [{{< ui >}}Metrics to Filter{{< /ui >}}] ドロップダウンからフィルタリングするメトリクスを選択します。代わりに CSV ファイルからメトリクスを追加するには、[{{< ui >}}Upload CSV{{< /ui >}}] をクリックしてファイルを選択し、[{{< ui >}}Open{{< /ui >}}] をクリックします。複数の CSV ファイルをアップロードできます。
5. [{{< ui >}}Create Rules{{< /ui >}}] をクリックします。
6. 確認ダイアログを確認し、もう一度 [{{< ui >}}Create Rules{{< /ui >}}] をクリックします。

### Datadog がエージェント側ルールとサーバー側ルールを作成する方法 {#how-datadog-creates-agent-side-and-server-side-rules}

環境に応じて、Datadog は 1 つまたは 2 つのルールを作成します。

- **1 つのルール**: サーバー側ルールのみ。Datadog は、環境で Remote Configuration が有効になっていない場合、または Datadog Agent が実行されていない場合に、1 つのルールを作成します。
- **2 つのルール**: 同じ名前のエージェント側ルールとサーバー側ルール。サーバー側ルールには、選択したすべてのメトリクス名が含まれます。エージェント側ルールには、エージェント側の上限である 10,000 個までの選択したメトリクス名が含まれます。その制限を超えるメトリクスは、サーバー側でのみフィルタリングされます。

例えば、20,000 個のメトリクス名を選択した場合: 

- エージェント側ルールには 10,000 個のメトリクス名が含まれます。
- サーバー側ルールには 20,000 個すべてのメトリクス名が含まれます。

サーバー側ルールにのみ含まれる 10,000 個のメトリクス名は引き続き取り込まれますが、インデックス作成前にフィルタリングされます。

<!-- SCREENSHOT: Confirmation dialog for a two-rule create -->

### 作成されたルールの確認 {#verify-the-created-rules}

ルールを作成した後、各ルールに想定どおりのメトリクスが含まれていることを確認します。Datadog が 2 つのルールを作成した場合は、それぞれを確認します。[Metrics Settings ページ][6] では、エージェント側ルールは [{{< ui >}}Ingestion Controls{{< /ui >}}] > [{{< ui >}}Metric Name Filtering (Agent){{< /ui >}}] の下にあります。サーバー側ルールは [{{< ui >}}Indexing Controls{{< /ui >}}] > [{{< ui >}}Metric Name Filtering (Server Side){{< /ui >}}] の下にあります。

エージェント側ルールについては、ルールが Agents に到達したことも確認します。

1. [{{< ui >}}Active Rules{{< /ui >}}] の下で、[{{< ui >}}Ingestion Controls{{< /ui >}}] > [{{< ui >}}Metric Name Filtering (Agent){{< /ui >}}] を展開します。
2. ルール名の横にあるデプロイステータスを確認します。
3. ルールをクリックして、ルールがデプロイされている Agents の割合を確認します。

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/agent-deployment-status.png" alt="エージェント側ルールが表示された [Metrics Settings] の [Ingestion Controls] セクション。各ルールには [Deployed to all agents] ステータスが表示されています。" style="center">}}

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/agent-coverage.png" alt="[Deployed to all agents] のデプロイステータスと 100% の Agent カバレッジを示すエージェント側ルールの詳細。" width="70%" style="center">}}

## メトリクスフィルタリングルールの編集 {#edit-a-metric-filtering-rule}

[Metrics Settings ページ][6] からメトリクスフィルタリングルールを編集できます。ルールを編集すると、そのルールだけが変更されます。Datadog が同じ名前のエージェント側ルールとサーバー側ルールを作成した場合は、それぞれを編集して両方を変更します。

1. [{{< ui >}}Active Rules{{< /ui >}}] の下で、ルールタイプのセクションを展開します。
   - **エージェント側ルール**: [{{< ui >}}Ingestion Controls{{< /ui >}}] > [{{< ui >}}Metric Name Filtering (Agent){{< /ui >}}]
   - **サーバー側ルール**: [{{< ui >}}Indexing Controls{{< /ui >}}] > [{{< ui >}}Metric Name Filtering (Server Side){{< /ui >}}]
2. 編集するルールをクリックします。
3. 右上隅の [{{< ui >}}Edit{{< /ui >}}] をクリックします。
4. [{{< ui >}}Metrics to Filter{{< /ui >}}] ドロップダウンからメトリクスを追加します。代わりに CSV (カンマ区切り値) ファイルからメトリクスを追加するには、[{{< ui >}}Upload CSV{{< /ui >}}] をクリックしてファイルを選択し、[{{< ui >}}Open{{< /ui >}}] をクリックします。ルールでフィルタリングする必要がなくなったメトリクスを削除します。
5. [{{< ui >}}Save{{< /ui >}}] をクリックします。
6. 確認ダイアログを確認し、[{{< ui >}}Filter Metrics{{< /ui >}}] をクリックします。

## すべてのルールとフィルタリングされたメトリクスの表示 {#view-all-rules-and-filtered-metrics}

すべてのフィルタリングルールとフィルタリングされたメトリクスは、[[Metrics Settings page][6]](メトリクス設定ページ) から表示できます。

### すべてのフィルタリングルールの表示 {#view-all-filtering-rules}

Agent 側のルールを表示するには、[{{< ui >}}Active Rules{{< /ui >}}] の下にある [{{< ui >}}Ingestion Controls{{< /ui >}}] > [{{< ui >}}Metric Name Filtering (Agent){{< /ui >}}] を展開します。サーバー側のルールを表示するには、[{{< ui >}}Indexing Controls{{< /ui >}}] > [{{< ui >}}Metric Name Filtering (Server Side){{< /ui >}}] を展開します。

ルールをクリックして詳細を開くと、編集や削除ができます。

### すべてのフィルタリングされたメトリクスの表示 {#view-all-filtered-metrics}

サイドバーの [{{< ui >}}Filtered Metrics{{< /ui >}}] タブを選択すると、フィルタリングされたすべてのメトリクスのリストが表示されます。[{{< ui >}}Agent Rules{{< /ui >}}] 列と [{{< ui >}}Server-Side Rules{{< /ui >}}] 列には、各メトリクスをフィルタリングするルールが一覧表示されます。

いずれかの列のルールをクリックすると、編集または削除ができます。

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/metric-with-agent-and-server-rules.png" alt="[Agent Rules] (Agent ルール) 列に Agent 側のルール、[Server-Side Rules] (サーバー側ルール) 列にサーバー側のルールがあるメトリクスを表示した [Filtered Metrics] (フィルタリングされたメトリクス) テーブル。" style="center">}}

## メトリクスフィルタリングルールの削除 {#delete-a-metric-filtering-rule}

メトリクスフィルタリングルールは、[[Metrics Settings page][6]] から削除できます。

**注**: 他のルールでもフィルタリングされている場合、ルールを削除してもそのメトリクスのフィルタリングは停止されません。メトリクスのフィルタリングを停止するには、Agent 側とサーバー側の両方で、そのメトリクスに適用されているすべてのルールを削除します。メトリクスに適用されているルールを確認するには、[すべてのフィルタリングされたメトリクスの表示](#view-all-filtered-metrics)を参照します。

1. 削除するルールをクリックします。Agent 側のルールは [{{< ui >}}Ingestion Controls{{< /ui >}}] の下に、サーバー側のルールは [{{< ui >}}Indexing Controls{{< /ui >}}] の下に表示されます。
2. 右上隅で、[{{< ui >}}Edit{{< /ui >}}] の横にあるドロップダウンを開き、[{{< ui >}}Delete rule{{< /ui >}}] をクリックします。
3. 確認ダイアログで、[{{< ui >}}Confirm{{< /ui >}}] をクリックします。

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/delete-rule-menu.png" alt="[Edit] (編集) の横にあるドロップダウンが開かれ、[Delete rule] (ルールを削除) オプションが表示されているルール詳細パネル。" style="center">}}

## API (アプリケーションプログラミングインターフェース) による Agent 側のフィルタリングルールの管理 {#manage-agent-side-filtering-rules-through-the-api}

<div class="alert alert-danger">カスタムメトリクスの Agent 側フィルタリングが Preview の間、これらのエンドポイントは変更される可能性があります。</div>

これらのエンドポイントは、Agent 側のフィルタリングのみを管理します。APIはサーバー側のフィルタリングをサポートしていません。サーバー側のルールを作成または管理するには、[[Metrics Settings page][6]] を使用します。

これらのエンドポイントには、有効な Datadog API キーとアプリケーションキーが必要です。詳細については、API リファレンスの [Getting started][8] を参照します。

選択した [Datadog サイト][9] のベース URL は次のとおりです: {{<region-param key="dd_api" code="true">}}

以下のエンドポイントでは、`<BASE_URL>` をベース URL に置き換えます。

### フィルタリングされたメトリクスポリシーの作成 {#create-a-filtered-metric-policy}

**POST** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies`

#### ボディの例 {#example-body}

{{< code-block lang="json" disable_copy="false" collapsible="true" >}}
{
  "data": {
    "type": "filtered_metrics",
    "attributes": {
      "policy_name": "my policy",
      "metric_names": [
        "metric.name.one",
        "metric.name.two"
      ]
    }
  }
}
{{< /code-block >}}

### フィルタリングされたメトリクスルールの更新 (部分更新) {#update-a-filtered-metric-rule-partial-update}

**PATCH** `<BASE_URL>/api/unstable/remote_config/products/metric_control/rules/{rule-id}`

`metrics_to_add` と `metrics_to_remove` を使用して、ルールを置き換えることなくメトリクスリストを変更します。両方の属性を送信し、不要な方には空の配列を使用します。メトリクス名は完全に一致している必要があるため、`.count`、`.avg`、`.95percentile` のように、1 つのメトリクスの各バリエーションを個別に列挙します。

`{rule-id}`は、[フィルタリング対象メトリクスポリシーの一覧表示](#list-filtered-metric-policies)セクションのリクエストによって返される `id` です。

#### ボディの例 {#example-body-1}

{{< code-block lang="json" disable_copy="false" collapsible="true" >}}
{
  "data": {
    "type": "rule",
    "attributes": {
      "rule_name": "my rule",
      "metrics_to_add": [
        "metric.name.three",
        "metric.name.four"
      ],
      "metrics_to_remove": [
        "metric.name.five",
        "metric.name.six"
      ]
    }
  }
}
{{< /code-block >}}

#### レスポンスボディの例 {#example-response-body}

{{< code-block lang="json" disable_copy="false" collapsible="true" >}}
{
  "data": {
    "id": "abc-123-def",
    "type": "rule"
  }
}
{{< /code-block >}}

### フィルタリング対象メトリクスポリシーの更新 (完全置換) {#update-a-filtered-metric-policy-full-replace}

**PUT** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}`

#### ボディの例 {#example-body-2}

{{< code-block lang="json" disable_copy="false" collapsible="true" >}}
{
  "data": {
    "type": "filtered_metrics",
    "attributes": {
      "policy_name": "my policy",
      "metric_names": [
        "metric.name.seven",
        "metric.name.eight"
      ]
    }
  }
}
{{< /code-block >}}

### ポリシーの削除 {#delete-a-policy}

**DELETE** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}`

### フィルタリング対象メトリクスポリシーの取得 {#get-a-filtered-metric-policy}

**GET** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}`

#### レスポンスボディの例 {#example-response-body-1}

`data` 配列には最大約 10,000 個のエントリを含めることができます。この例では 2 つ示しています。

{{< code-block lang="json" disable_copy="true" collapsible="true" >}}
{
  "data": [
    {
      "type": "filtered_metrics",
      "id": "metric.name.one",
      "attributes": {
        "updated_timestamp": 1745954352
      }
    },
    {
      "type": "filtered_metrics",
      "id": "metric.name.two",
      "attributes": {
        "updated_timestamp": 1745954389
      }
    }
  ],
  "links": {
    "self": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=200&page[limit]=100",
    "next": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=300&page[limit]=100",
    "prev": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=100&page[limit]=100",
    "first": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=0&page[limit]=100",
    "last": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=9900&page[limit]=100"
  },
  "meta": {
    "agent_coverage_percent": 100,
    "agents_with_latest_policy_count": 4,
    "deployment_failure": {
        "failed_agent_count": 0,
        "failure_message": ""
    },
    "deployment_status": "Deployed to all Agents",
    "deployment_strategy": "all",
    "policy_name": "test_policy_1",
    "total": 7,
    "total_agent_count": 4,
    "updated_by": "user@datadoghq.com",
    "updated_timestamp": 1758912365
  }
}
{{< /code-block >}}

### フィルタリング対象メトリクスポリシーの一覧表示 {#list-filtered-metric-policies}

**GET** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies`

#### レスポンスボディの例 {#example-response-body-2}

{{< code-block lang="json" disable_copy="true" collapsible="true" >}}
{
    "data": [
        {
            "id": "06b-fab-47e",
            "type": "filtered_metrics",
            "attributes": {
                "count": 85,
                "deployment_status": "Deployed to all Agents",
                "deployment_strategy": "all",
                "policy_name": "policy one",
                "updated_by": "user@datadoghq.com",
                "updated_timestamp": 1758547485,
                "version": 4            
            }
        },
        {
            "id": "07b-201-47e",
            "type": "filtered_metrics",
            "attributes": {
                "count": 8,
                "deployment_status": "Deployed to all Agents",
                "deployment_strategy": "all",
                "policy_name": "policy two",
                "updated_by": "user@datadoghq.com",
                "updated_timestamp": 1758547212,
                "version": 1
            }
        }
    ]
}
{{< /code-block >}}

## Preview の制限事項 {#preview-limitations}

Preview リリースには以下の制限事項があります。

### Agent 側のフィルタリング {#agent-side-filtering}

- 最大 10,000 個のメトリクス名をフィルタリングできます。
- Agent 側のフィルタリングは最大 10 MB の追加メモリ (常駐セットサイズ、RSS) を使用しますが、CPU (中央処理装置) 使用率は増加しません。
- DogStatsD または Agent インテグレーションから受信したカスタムメトリクスのみがサポートされます。

### サーバー側のフィルタリング {#server-side-filtering}

- 最大 150,000 個のメトリクス名をフィルタリングできます。
- API 経由で送信されたメトリクスを含む、あらゆるソースからのカスタムメトリクスがサポートされます。
- サーバー側のフィルタリングルールは、Datadog UI でのみ管理できます。API は Agent 側のフィルタリングのみをサポートしています。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/rbac/permissions/#metrics
[2]: /ja/account_management/rbac/permissions/#access-management
[3]: https://app.datadoghq.com/organization-settings/remote-config
[4]: /ja/account_management/rbac/permissions#api-and-application-keys
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: https://app.datadoghq.com/metric/settings/rules
[7]: https://app.datadoghq.com/metric/catalog
[8]: /ja/api/latest/#getting-started
[9]: /ja/getting_started/site/
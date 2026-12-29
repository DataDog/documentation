---
aliases:
- /ja/infrastructure/containers/amazon_elastic_container_explorer
further_reading:
- link: https://www.datadoghq.com/blog/ecs-default-monitors/
  tag: ブログ
  text: デフォルトのモニターと ECS Explorer を使用して、ECS の問題をより迅速に検出し、対処する
- link: https://www.datadoghq.com/blog/ecs-managed-instances
  tag: ブログ
  text: Datadog で ECS マネージドインスタンスを監視する
- link: https://www.datadoghq.com/blog/amazon-ecs-datadog-mcp-server/
  tag: ブログ
  text: Datadog MCP Server を使用して、AI エージェントから Amazon ECS ワークロードのトラブルシューティングを行う
title: Amazon Elastic Container (ECS) Explorer
---
{{< img src="infrastructure/livecontainers/orch_ecs_ex.png" alt="ECS タスクを表示する ECS Explorer。" style="width:80%;">}}

## 概要 {#overview}

Datadog Agent と Datadog Amazon ECS インテグレーションは、[ECS Explorer][1] 用の ECS リソースを取得できます。この機能により、すべての AWS アカウントにわたる EC2 および Fargate のタスク、サービス、その他の ECS コンポーネントのステータスを監視できます。サービス内のタスクのリソース仕様を表示し、関連するログ、メトリクス、プロファイリングなどと関連付けることができます。

**注**: Datadog Agent は ECS タスクのみを報告します。すべての ECS リソースを収集するには、AWS リソース収集を有効にします。

### 前提条件 {#prerequisites}

* **[AWS リソース収集][10]**: ECS リソースの収集に必要です。
* **[ECS on EC2 インテグレーション][2]**: EC2 起動タイプを使用するクラスターの監視に必要です。
* **[ECS on Fargate インテグレーション][3]**: Fargate 起動タイプを使用するクラスターの監視に必要です。
* **Datadog Agent バージョン >= 7.58.0**: ECS Explorer ページの更新間隔を短縮するために推奨されます。

## セットアップ {#setup}

[AWS リソース収集][10]、[ECS on EC2 インテグレーション][2]、および [ECS on Fargate インテグレーション][3] が有効になっていることを確認します。

**注**: これらのインテグレーションの収集間隔は約 15 分です。Datadog では、15 秒という短い収集間隔を実現するために、ECS クラスターに Datadog Agent をインストールすることを推奨しています。

{{< tabs >}}
{{% tab "タスク定義" %}}

[タスク定義を使用して Datadog Agent をインストールする][4]場合は、この機能を有効にするために、Datadog Agent コンテナにこの環境変数を追加します。

この機能は、Datadog Agent バージョン 7.64.0 以降でデフォルトで有効になっています。

```yaml
{
  "containerDefinitions": [
    {
      "name": "datadog-agent",
      "environment": [
        {
          "name": "DD_ECS_TASK_COLLECTION_ENABLED",
          "value": "true"
        }
        # (...)
      ]
      # (...)
    }
  ],
# (...)
}
```

[4]: /ja/containers/amazon_ecs/?tab=awscli#setup

{{% /tab %}}
{{% tab "設定ファイル" %}}
手動で設定する場合は、Datadog Agent の設定ファイルに次の行を含めます。

```yaml
ecs_task_collection_enabled: true
```
{{% /tab %}}
{{< /tabs >}}

### ログ{#logs}

ECS on Fargate の場合は、Datadog の Fluent Bit 出力プラグインに基づいて構築された [AWS FireLens インテグレーション][11] を使用してログを Datadog に送信することを推奨します。ECS リソースとログエクスプローラーの間でログが適切に関連付けられるようにするには、`dd_source` を `ecs` に設定します: 

```
{
  "logConfiguration": {
    "logDriver": "awsfirelens",
    "options": {
      "Name": "datadog",
      "apikey": "<DATADOG_API_KEY>",
      "Host": "http-intake.logs.datadoghq.com",
      "dd_service": "...",
      "dd_source": "ecs",
      "dd_message_key": "log",
      "dd_tags": "...",
      "TLS": "on",
      "provider": "ecs"
    }
  }
}
```

## 使用方法{#usage}

### ビュー{#views}

ページ左上にある {{< ui >}}Select Resources{{< /ui >}} ドロップダウンメニューを使用して、{{< ui >}}Tasks{{< /ui >}}、{{< ui >}}Services{{< /ui >}}、{{< ui >}}Clusters{{< /ui >}}、およびその他の ECS リソースを切り替えます。

各ビューには、ステータス、名前、AWS タグなどのフィールドで情報を整理するためのデータテーブルが含まれており、タスクと ECS クラスターの概要を把握するための詳細なクラスターマップも用意されています。

これらのビューのフィルタリングに関する詳細については、[クエリフィルターの詳細](#query-filter-details) を参照してください。

#### グループ化機能とファセット{#group-by-functionality-and-facets}

タスクをタグでグループ化すると、情報をより効率的に見つけるのに役立つ集計ビューが表示されます。タスクのグループ化は、ページ右上の {{< ui >}}Group by{{< /ui >}} バーを使用するか、特定のタグをクリックしてコンテキストメニューからグループ化機能を選択することで行えます(下図参照)。

{{< img src="infrastructure/livecontainers/orch_ecs_ex_groupby.png" alt="起動タイプ別のグループ化の例" style="width:80%;">}}

さらに、ページ左側のファセットを使用して、Fargate 起動タイプのタスクなど、関心のあるリソースをフィルタリングまたはグループ化できます。

{{< img src="infrastructure/livecontainers/fargate.mp4" alt="Fargate タスクのグループ化の例" video=true style="width:80%;">}}

### クラスターマップ{#cluster-map}

クラスターマップは、タスクと ECS クラスターの包括的なビューを提供し、カスタマイズ可能なグループとフィルターを使用して、すべてのリソースを 1 つの画面で確認できるようにします。ノードの色付けに使用するメトリクスを選択することもできます。

クラスターマップからリソースを調査するには、円またはグループをクリックして詳細パネルを表示します。

{{< img src="infrastructure/livecontainers/ecs-cluster-map.mp4" alt="カスタマイズされたグループとフィルターを備えたクラスターマップ" video=true style="width:80%;">}}

### 情報パネル{#information-panel}

テーブル内の行またはクラスターマップ内のオブジェクトをクリックすると、特定のリソースに関する詳細情報がサイドパネルに表示されます。

{{< img src="infrastructure/livecontainers/orch_ecs_ex_panel.png" alt="サイドパネルでのリソースの表示（関連リソースを表示）。" style="width:80%;">}}

サイドパネルの{{< ui >}}Task Definition{{< /ui >}}タブには、完全なタスク定義が表示されます。

タスク定義については、過去 7 日間の履歴も提供されるため、過去 1 週間に稼働したタスクで使用されたすべてのタスク定義リビジョンを表示し、それらの変更点を比較できます。

{{< img src="infrastructure/livecontainers/orch_ecs_ex_manifest_history.png" alt="サイドパネルでのリソース詳細の表示（タスク定義履歴機能を強調）" style="width:80%;">}}

その他のタブでは、選択したリソースのトラブルシューティングに役立つ追加情報を提供します: 

* {{< ui >}}Related Resources{{< /ui >}}: すべての関連リソースをツリー構造で表示します。
* [**Logs**][5]: コンテナまたはリソースからログにアクセスします。ログエントリをクリックすると、[Log Explorer](ログエクスプローラー) でログの詳細全体を表示できます。
* [**Metrics**][6]: コンテナまたはリソースのライブメトリクスを表示します。このタブでは、グラフを最大化して全画面表示したり、スナップショットを共有したり、エクスポートしたりできます。
* [**APM**][7]: 日付、サービス、所要時間、メソッド、ステータスコードなどの詳細を含む、コンテナまたはリソースからのトレースにアクセスします。
* {{< ui >}}Network{{< /ui >}}: 送信元と送信先、送受信量、スループットなど、コンテナまたはリソースのネットワークパフォーマンスメトリクスを表示します。{{< ui >}}Destination{{< /ui >}} フィールドを使用して `DNS` や `ip_type` などのタグでフィルタリングするか、{{< ui >}}Group by{{< /ui >}} フィルターを使用して `task_name` や `service` などのタグでネットワークデータをグループ化します。
* {{< ui >}}Monitors{{< /ui >}}: このリソースに対してタグ付け、スコープ設定、またはグループ化されたモニターを表示します。

## クエリフィルターの詳細 {#query-filter-details}

ページ左上の {{< ui >}}Filter by{{< /ui >}} 検索バーにクエリを入力することで、表示されるリソースを絞り込むことができます。クエリフィルタリングは、[Kubernetes Explorer][8]のフィルタリングと同様に動作します。

### AWSタグ {#aws-tags}

ECS Explorer では、`tag#` を使用して Datadog タグと AWS タグの両方を横断的に検索できます。

### 抽出されたタグ {#extracted-tags}

Datadog Agent で [構成][9] したタグに加えて、Datadog はリソース属性に基づいて追加のタグを生成し、検索やグループ化に役立てます。これらのタグは、関連がある場合にリソースに条件付きで追加されます。

#### すべてのリソース {#all-resources}

すべてのリソースには、以下のタグが含まれます。

* `aws_account`: AWS アカウント ID
* `region`: AWS アカウントリージョン
* `<resource_name>_arn`: リソース ARN タグ(`task_arn`、`task_definition_arn`、`service_arn` など)。
* `ecs_<resource_name>`: リソース名タグ(`ecs_task`、`ecs_task_definition`、`ecs_service` など)。

#### リレーションシップ {#relationships}

関連リソースには、リソース間の関係を示すタグが付けられます。例をいくつか挙げます。

- ARN(Amazon Resource Name) が `XYZ-ARN` である "XYZ" サービスのタスクには、`ecs_service:xyz` と `service_arn:xyz-arn` のタグが付いている場合があります。
- "XYZ" クラスターに属し、ARN が `XYZ-ARN` のサービスには、`ecs_cluster:xyz` と `cluster_arn:xyz-arn` のタグが付いている場合があります。

> **ヒント:**  フィルタークエリのオートコンプリート機能を使用して、利用可能な関連リソースのタグを確認します。`ecs_` と入力すると、候補が表示されます。

#### リソース固有のタグ {#resource-specific-tags}

一部のリソースには固有のタグがあります。上記の共有タグに加えて、以下のタグが利用可能です。

| リソース | 抽出されたタグ |
|---|---|
| **タスク** | `task_family`<br>`task_version`<br>`task_launch_type` |
| **タスク定義** | `task_family`<br>`task_version`<br>`task_launch_type`<br>`task_definition_status` |
| **サービス** | `task_family`<br>`task_version`<br>`task_launch_type`<br>`service_status` |

## メモおよび既知の問題 {#notes-and-known-issues}

* Datadog Agent と AWS(Amazon Web Services) インテグレーションの設定は、ECS Explorer の更新頻度に影響します:

| **リソース**        | **Datadog Agent を使用したリソース収集** | **Datadog Agent を使用しないリソース収集** |  **リソース収集を行わない Datadog Agent** |
|---------------------|------------------------|--------------------------|--------------------------|
| **クラスター**         | ~15 min             | ~15 min               | 未収集               |
| **タスク**            | ~15 s             | ~15 min                 | ~15 s               |
| **タスク定義** | ~15 s             | ~15 min                 | 未収集               |
| **サービス**         | ~15 s             | ~15 min                 | 未収集               |
| **コンテナインスタンス**         | ~15 min               | ~15 min                 | 未収集               |

* 新しく作成された ECS(Elastic Container Service) サービスは、通常約 15 s 以内に収集されます。ただし、既存のサービスのステータス変更については、15 s 以内の更新は保証されません。
* クラスターに Datadog Agent をインストールすると、タスクのライフサイクルの変化を確認できます。Datadog Agent がない場合、停止したタスクが最大 15 min 間、実行中として表示されることがあります。
* クラスターに Datadog Agent をインストールすると、`availability_zone` のような関連するホストレベルのタグも利用できます。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/orchestration/explorer/ecsTask
[2]: /ja/integrations/amazon_ecs
[3]: /ja/integrations/ecs_fargate
[5]: /ja/logs
[6]: /ja/metrics
[7]: /ja/tracing
[8]: /ja/infrastructure/containers/orchestrator_explorer/?tab=manual#query-filter-details
[9]: /ja/getting_started/tagging/assigning_tags/?tab=containerizedenvironments
[10]: /ja/integrations/amazon_web_services/#resource-collection
[11]: /ja/integrations/aws-fargate/?tab=webui#fluent-bit-and-firelens
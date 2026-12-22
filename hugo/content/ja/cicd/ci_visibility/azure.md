---
aliases:
- /ja/continuous_integration/setup_pipelines/azure
- /ja/continuous_integration/pipelines/azure/
further_reading:
- link: https://www.datadoghq.com/blog/azure-pipelines-ci-visibility/
  tag: ブログ
  text: Datadog CI Visibility で Azure Pipelines を監視する
- link: /continuous_integration/troubleshooting/
  tag: ドキュメント
  text: CI Visibility のトラブルシューティング
- link: /continuous_integration/pipelines/custom_tags_and_measures/
  tag: ドキュメント
  text: カスタムタグとメジャーを追加してパイプラインの可視性を拡張する
title: CI Visibility のための Azure Pipelines セットアップ
---
<div class="alert alert-danger">
Azure DevOps Server は公式にはサポートされていません。
</div>

## 概要 {#overview}

[Azure Pipelines][1] は、あらゆる言語、プラットフォーム、クラウドをサポートする継続的インテグレーションおよびデリバリーサービスです。

Azure Pipelines の CI Visibility を設定すると、CI/CD ワークフローに関するリアルタイムのインサイトを得て、パイプラインのパフォーマンスを追跡し、非効率な箇所を分析し、デプロイ運用を管理できます。

### 互換性 {#compatibility}

| パイプラインの可視性                             | プラットフォーム                            | 定義                                                |
|-------------------------------------------------|-------------------------------------|-----------------------------------------------------------|
| [Logs Analysis][21] | Logs Analysis | 関連するログに LLM(大規模言語モデル)を適用し、失敗した CI ジョブの根本原因を分析します。|
| ログの関連付け                                | ログの関連付け                    | パイプラインとジョブのスパンをログに関連付けます。[ログストレージ](#logs-storage)が必要です。|
| [自動ジョブ再試行][24]                     | 自動ジョブ再試行               | Datadog は、AI エラーモデルによって一時的なものと分類された失敗したジョブを再試行します。|
| [カスタムタグ][10] [および実行時のメジャー][11] | 実行時のカスタムタグとメジャー | [カスタムタグとメジャー][6] を実行時に構成します。      |
| [カスタムスパン][15]                              | カスタムスパン                        | パイプラインのカスタムスパンを構成します。               |
| [クリティカルパス上の CI ジョブをフィルタリング][19]       | クリティカルパス上の CI ジョブをフィルタリング | クリティカルパス上のジョブでフィルタリングします。                     |
| [実行時間][20]                            | 実行時間                      | パイプラインがジョブを実行している時間を確認します。|

### 用語 {#terminology}

この表は、Datadog CI Visibility と Azure Pipelines 間の概念のマッピングを示しています。

| Datadog                    | Azure Pipelines |
|----------------------------|-----------------|
| パイプライン                   | パイプライン        |
| ステージ                      | ステージ           |
| Job                        | Job             |
| ステップ ([Datadog Integration](#collect-job-steps) のみ) | ステップ |

## Datadog インテグレーションを設定する {#configure-the-datadog-integration}
{{< tabs >}} {{% tab "Datadog Integration (推奨)" %}}

### Datadog で CI Visibility を有効にする {#enable-ci-visibility-in-datadog}

Azure アプリを作成してインストールした後、Datadog で監視する組織とプロジェクトに対して CI Visibility を有効にします。

1. Azure DevOps 組織が **Microsoft Entra テナント**にリンクされていることを確認します。Azure DevOps プロジェクトを Datadog に接続する方法については、[Azure ソースコード設定手順][1] を参照します。

2. Datadog で、[**Software Delivery → CI Visibility → Add a Pipeline Provider → Azure Pipelines**][2] に移動します。

3. 有効にする Azure DevOps 組織の横にある {{< ui >}}Configure{{< /ui >}} をクリックします。

4. 組織全体で CI Visibility を有効にするには、{{< ui >}}Enable CI Visibility{{< /ui >}} を切り替えます。Azure アプリによって今後検出されるプロジェクトは、自動的に有効になります。

5. 個別のプロジェクトで CI Visibility を有効にするには、次の操作を行います。
   - プロジェクトリストをスクロールします。
   - 監視する各プロジェクトの {{< ui >}}Enable CI Visibility{{< /ui >}} を切り替えます。

組織またはプロジェクトで CI Visibility が有効になると、Datadog にパイプラインが即座に表示されます。

<div class="alert alert-danger">以前に Service Hook Subscriptions を使用して Azure Pipelines を構成した場合は、同じプロジェクトで CI Visibility を有効にする前に、そのインテグレーションを無効にしてください。両方の統合を同時に実行しても追加費用は発生しませんが、データが重複して作成されます。</div>

[1]: /ja/integrations/azure-devops-source-code/#setup
[2]: https://app.datadoghq.com/ci/setup/pipeline?provider=azurepipelines

{{% /tab %}}
{{% tab "Service Hook Subscriptions" %}}

[Azure Pipelines][16] 用の Datadog インテグレーションは、[サービスフック][2] を使用して Datadog にデータを送信することで機能します。

1. Azure Marketplace から [Datadog CI Visibility][8] 拡張機能をインストールします。**Datadog** で始まる拡張機能がいくつかあります。必ず [Datadog CI Visibility][8] 拡張機能をインストールしてください。

2. 各プロジェクトについて、Azure DevOps の {{< ui >}}Project settings{{< /ui >}} > {{< ui >}}Service hooks{{< /ui >}} に移動し、緑色のプラス (+) アイコンを選択してサブスクリプションを作成します。

3. 以下の各 Webhook タイプについて、`Datadog CI Visibility` サービスへのサブスクリプションを作成します。これらのイベントタイプは必須であり、個別に有効にする必要があります。

    - {{< ui >}}Run state changed{{< /ui >}}
    - {{< ui >}}Run stage state changed{{< /ui >}}
    - {{< ui >}}Run job state changed{{< /ui >}}
    - {{< ui >}}Run stage approval completed{{< /ui >}}
    - {{< ui >}}Run stage waiting for approval{{< /ui >}}
    - {{< ui >}}Build completed{{< /ui >}}

4. {{< ui >}}Next{{< /ui >}} をクリックして次のステップに進み、以下を設定します。

    - {{< ui >}}Datadog Site{{< /ui >}}: `{{< region-param key="dd_site" >}}`
    - {{< ui >}}Datadog API Key{{< /ui >}}: [Datadog API キー][3]。

5. {{< ui >}}Finish{{< /ui >}} をクリックします。

### 複数のプロジェクトを一括で構成する {#configuring-multiple-projects-in-bulk}

Datadog は、Azure API を使用して複数またはすべての Azure プロジェクトでサービスフックを有効にするのに役立つ [スクリプト][12] を提供しています。このスクリプトには Python 3 と `requests` パッケージが必要です。

スクリプトを実行するには、以下が必要です。

- An Azure DevOps username
- An Azure DevOps [API token][13]
- Azure DevOps 組織名


このスクリプトは環境変数 `DD_API_KEY` と `DD_SITE`、およびフラグパラメータ `--dd-api-key` と `--dd-site` をサポートしています。

詳細については、次のコマンドを実行します。

```shell
./service_hooks.py --help
```

#### すべての Azure プロジェクト{#all-azure-projects}

すべてのプロジェクトでフックを有効にする例: 

```shell
./service_hooks.py \
    --dd-api-key ******************** \
    --az-user "John Doe" \
    --az-token ********************** \
    --az-org datadoghq \
    --threads 4
```

#### 特定の Azure プロジェクト{#specific-azure-projects}

指定したプロジェクトでフックを有効にする例: 

```shell
./service_hooks.py \
    --dd-api-key ******************** \
    --az-user "John Doe" \
    --az-token ********************** \
    --az-org datadoghq \
    projectName1 projectName2
```
[2]: https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops
[3]: https://app.datadoghq.com/organization-settings/api-keys
[8]: https://marketplace.visualstudio.com/items?itemName=Datadog.ci-visibility
[12]: https://raw.githubusercontent.com/DataDog/ci-visibility-azure-pipelines/main/service_hooks.py
[13]: https://learn.microsoft.com/en-us/azure/devops/organizations/accounts/use-personal-access-tokens-to-authenticate?view=azure-devops&tabs=Windows#create-a-pat
[16]: /ja/integrations/azure_devops/

{{% /tab %}}
{{< /tabs >}}

### ジョブステップの収集{#collect-job-steps}

Azure Pipelines ジョブの各ステップに対して、Datadog は対応するステップを収集します。各ステップは、そのジョブの下にステップ名と所要時間とともに表示されます。

ステップを収集するには、Datadog Integration を使用したセットアップが必要です。組織またはプロジェクトで CI Visibility を有効にすると、Datadog は自動的にステップを収集します。ステップは Service Hook Subscriptions では利用できません。

<div class="alert alert-warning">Datadog は Azure DevOps API を通じてステップを取得しますが、これには <a href="https://learn.microsoft.com/en-us/azure/devops/integrate/concepts/rate-limits?view=azure-devops">レート制限</a>が適用されます。ステップはベストエフォートベースで収集されるため、パイプライン実行数が多い組織では、一部の実行でステップが欠落する可能性があります。欠落したステップが後から補完されることはありません。パイプライン、ステージ、およびジョブのデータには影響ありません。</div>

## 高度な設定{#advanced-configuration}

### カスタムタグの設定{#set-custom-tags}

Azure プロジェクトのすべてのパイプラインおよびジョブスパンにカスタムタグを設定して、トレーサビリティを向上させることができます。詳細については、[カスタムタグとメジャー][6] を参照します。

### ジョブログの管理{#manage-job-logs}

#### Logs Analysis {#logs-analysis}

Logs Analysis は、LLM モデルを使用して、Azure Pipelines からの関連ログに基づき、ジョブの失敗を根本原因別に分類します。

詳細な説明については、[Logs Analysis の使用方法][21] のガイドを参照してください。

Logs Analysis は、Datadog でデフォルトで有効になっています。分析用の Azure Pipelines ジョブログを受信するには、[Azure インテグレーションタイル][14] の手順に従って Datadog Azure DevOps インテグレーションをセットアップします。Logs Analysis 設定を管理するには、[[CI/CD Repository settings][23]](CI/CD リポジトリ設定) に移動し、Datadog 組織レベルまたは対象のリポジトリで Logs Analysis を設定します。

Logs Analysis を PR(プルリクエスト) コメントに追加することもできます。[PR コメントの使用方法][22] のガイドを参照してください。

Logs Analysis が有効になっていることは、[ジョブの自動再試行][24] の前提条件でもあります。

#### Logs Storage {#logs-storage}

Logs Storage を有効にするには、[[CI/CD Repository settings][23]] に移動し、Datadog 組織レベルまたは対象のリポジトリで Logs Storage を有効にします。

Logs Storage は、CI Visibility とは別に課金されます。ログの保持、除外、およびインデックスは、[Log Management][18] で設定されます。Azure ジョブのログは、`datadog.product:cipipeline` および `source:azurepipelines` タグで識別できます。

## Datadog でパイプラインデータを可視化する{#visualize-pipeline-data-in-datadog}

[[**CI Pipeline List**][4]](CI パイプライン一覧) ページと [[**Executions**][5]](実行) ページには、ワークフローの終了後にデータが表示されます。

{{< ui >}}CI Pipeline List{{< /ui >}} ページには、各リポジトリのデフォルトブランチのデータのみが表示されます。詳細については、[CI パイプラインの検索と管理][17] を参照してください。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://azure.microsoft.com/en-us/products/devops/pipelines
[4]: https://app.datadoghq.com/ci/pipelines
[5]: https://app.datadoghq.com/ci/pipeline-executions
[6]: /ja/continuous_integration/pipelines/custom_tags_and_measures/?tab=linux
[9]: https://learn.microsoft.com/en-us/azure/devops/pipelines/process/approvals?view=azure-devops&tabs=check-pass#approvals
[10]: /ja/glossary/#custom-tag
[11]: /ja/glossary/#custom-measure
[14]: https://app.datadoghq.com/integrations/azure
[15]: /ja/glossary/#custom-span
[17]: /ja/continuous_integration/search/#search-for-pipelines
[18]: /ja/logs/guide/best-practices-for-log-management/
[19]: /ja/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
[20]: /ja/glossary/#pipeline-execution-time
[21]: /ja/continuous_integration/guides/use_ci_jobs_failure_analysis/
[22]: /ja/continuous_integration/guides/use_ci_jobs_failure_analysis/#using-pr-comments
[23]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[24]: /ja/continuous_integration/pipelines/automatic_retries/
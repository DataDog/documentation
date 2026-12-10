---
algolia:
  tags:
  - pipeline visibility
  - pipelines
  - ci pipeline
description: トレース、メトリクス、分析を使用して CI パイプラインの健全性とパフォーマンスを監視し、開発速度を向上させ、コストを削減します。
further_reading:
- link: https://www.datadoghq.com/blog/monitor-ci-pipelines/
  tag: ブログ
  text: Datadog によるすべての CI パイプラインの監視
- link: https://www.datadoghq.com/blog/best-practices-for-ci-cd-monitoring/
  tag: ブログ
  text: CI/CD 監視のベストプラクティス
- link: /continuous_integration/pipelines
  tag: ドキュメント
  text: CI Pipeline Visibility について
- link: /monitors/types/ci
  tag: ドキュメント
  text: CI Pipeline Monitors について
- link: /account_management/billing/ci_visibility
  tag: ドキュメント
  text: CI Visibility の課金に関する考慮事項について
title: CI Visibility の概要
---
## 概要 {#overview}

CI Visibility または CI Pipeline Visibility を使用すると、CI パイプラインの健全性を監視し、各スパンがパイプラインの異なるレベルを表すトレースとしてパイプライン実行のパフォーマンスを視覚化できます。

{{< img src="/getting_started/ci_visibility/pipelines_list.png" alt="Datadog CI Visibility における CI パイプラインのリストビュー" style="width:100%" >}}

CI ジョブログを転送し、CI Visibility 内のパイプラインと自動的に関連付けることができます。使用しているプロバイダーに応じて、[{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][1] またはプロバイダーの設定でジョブログ収集を有効にし、Datadog と統合できます。

また、`datadog-ci` CLI を使用してパイプライン内の[コマンドをトレース][2]したり、[カスタムタグおよびメジャーコマンド][3]を使用してパイプラインのトレースにユーザー定義のテキストや数値タグを追加したりすることもできます。

CI Visibility は、DevOps およびプラットフォームエンジニアリング組織に対し、包括的な監視、分析、ボトルネックの特定と解決、リソース割り当ての最適化、CI コストの削減を実現する機能を提供します。

パフォーマンスメトリクス、ログ、アラートを統合することで、組織は開発速度を向上させ、パイプラインの信頼性を高め、クラウド環境とセルフホスト環境全体でデータに基づいた意思決定を行うことができます。

## CI プロバイダーをセットアップする {#set-up-your-ci-provider}

CI Visibility は CI パイプラインのパフォーマンスと結果を追跡し、パイプライン終了後に結果を表示します。

パイプラインメトリクスの送信を開始するには、以下の Datadog がサポートする CI プロバイダーのいずれかのドキュメントを参照してください。

{{< card-grid card_width="200px">}}
  {{< image-card href="/continuous_integration/pipelines/awscodepipeline/" src="integrations_logos/aws-codepipeline_small.svg" alt="aws codepipeline" >}}
  {{< image-card href="/continuous_integration/pipelines/azure/" src="integrations_logos/azure-pipelines_small.svg" alt="azure devops extension" >}}
  {{< image-card href="/continuous_integration/pipelines/buildkite/" src="integrations_logos/buildkite_small.svg" alt="buildkite" >}}
  {{< image-card href="/continuous_integration/pipelines/circleci/" src="integrations_logos/circleci.png" alt="circleci orb" >}}
  {{< image-card href="/continuous_integration/pipelines/codefresh/" src="integrations_logos/codefresh_small.svg" alt="codefresh" >}}
  {{< image-card href="/continuous_integration/pipelines/github/" src="integrations_logos/github_small.svg" alt="github actions" >}}
  {{< image-card href="/continuous_integration/pipelines/gitlab/" src="integrations_logos/gitlab-logo-100.svg" alt="gitlab" >}}
  {{< image-card href="/continuous_integration/pipelines/jenkins/" src="integrations_logos/jenkins.png" alt="jenkins" >}}
  {{< image-card href="/continuous_integration/pipelines/teamcity/" src="integrations_logos/teamcity_small.svg" alt="teamcity" >}}
  {{< image-card href="/continuous_integration/pipelines/custom/" src="integrations_logos/docs_other_ci_providers.png" alt="その他の CI プロバイダー" >}}
{{< /card-grid >}}

ご利用の CI プロバイダーがサポートされていない場合は、プログラムでパイプラインイベントを Datadog に送信できます。[Datadog セクションにパイプラインイベントを送信する](#send-pipeline-events-to-datadog)を参照してください。

選択した CI プロバイダーによっては、CI Visibility がパイプライン内のすべてのレベル (ステージ、ジョブ、ステップ、またはコマンド) をサポートしていない場合があります。CI Visibility における CI パイプラインの定義の詳細については、[用語セクション][4]を参照してください。

## CI パイプラインデータを使用する {#use-ci-pipeline-data}

パイプラインのメトリクス (キュー時間、実行時間、パーセンタイル、ステータスなど) にアクセスし、CI プロバイダー全体で収集されたデータを使用して、重要な傾向やパターンを特定します。

{{< img src="/getting_started/ci_visibility/pipelines_dashboard.png" alt="CI Visibility でパイプライン、ジョブ、ステージから収集されたデータを表示するウィジェットを備えた、すぐに使えるダッシュボード" style="width:100%" >}}

[ダッシュボード][5]を作成してパイプラインのどこで障害が発生しているかを可視化したり、CI Visibility で収集されたデータが反映されたウィジェットを含む[すぐに使えるダッシュボード][6]を使用して、CI パイプライン、ステージ、ジョブの健全性とパフォーマンスを可視化したりできます。

## CI パイプラインを検索および管理する {#search-and-manage-your-ci-pipelines}

[{{< ui >}}CI Pipeline List{{< /ui >}} ページ][7]では、デフォルトブランチの CI パイプラインのパフォーマンスと信頼性を包括的に確認できます。集計された統計、傾向、パイプラインに関する情報にアクセスして、障害や回帰などの問題を特定および解決します。

トラブルシューティングを強化し、パイプライン管理プロセスを効率化するには、パイプラインをクリックしてインサイトにアクセスし、実行履歴を確認し、ログや関連するテレメトリデータに移動します。詳細については、[CI パイプラインを検索および管理する][8]を参照してください。

## CI Visibility Explorer で結果を調査する {#examine-results-in-the-ci-visibility-explorer}

[CI Visibility Explorer][9] を使用すると、CI プロバイダーから収集されたデータを使用して可視化を作成したりパイプラインスパンをフィルタリングしたりできます。各パイプラインの実行はトレースとして報告され、これにはステージとジョブの情報が含まれます。

{{< tabs >}}
{{% tab "パイプライン" %}}

パイプラインスパンの結果のフィルタリングを開始するには、[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}CI Visibility{{< /ui >}} > {{< ui >}}Executions{{< /ui >}}][101] に移動し、{{< ui >}}Pipeline{{< /ui >}} を選択します。

{{< img src="/getting_started/ci_visibility/pipeline_view.png" alt="Shopist リポジトリでフィルタリングされた CI Visibility Explorer でのパイプライン実行結果" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/pipeline-executions?query=ci_level%3Apipeline

{{% /tab %}}
{{% tab "ステージ" %}}

ステージスパン結果のフィルタリングを開始するには、[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}CI Visibility{{< /ui >}} > {{< ui >}}Executions{{< /ui >}}][101] に移動し、{{< ui >}}Stage{{< /ui >}} を選択します。

{{< img src="/getting_started/ci_visibility/stage_view.png" alt="Shopist リポジトリでフィルタリングされた CI Visibility Explorer でのステージ結果" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/pipeline-executions?query=ci_level%3Astage

{{% /tab %}}
{{% tab "ジョブ" %}}

ジョブスパン結果のフィルタリングを開始するには、[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}CI Visibility{{< /ui >}} > {{< ui >}}Executions{{< /ui >}}][101] に移動し、{{< ui >}}Job{{< /ui >}} を選択します。

{{< img src="/getting_started/ci_visibility/job_view.png" alt="Shopist リポジトリでフィルタリングされた CI Visibility Explorer でのジョブ結果" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/pipeline-executions?query=ci_level%3Ajob

{{% /tab %}}
{{% tab "ステップ" %}}

ステップスパン結果のフィルタリングを開始するには、[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}CI Visibility{{< /ui >}} > {{< ui >}}Executions{{< /ui >}}][101] に移動し、{{< ui >}}Step{{< /ui >}} を選択します。

{{< img src="/getting_started/ci_visibility/step_view.png" alt="Shopist リポジトリでフィルタリングされた CI Visibility Explorer でのステップ結果" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/pipeline-executions?query=ci_level%3Astep

{{% /tab %}}
{{< /tabs >}}

[ファセット][9]を使用して検索クエリをカスタマイズし、パイプラインの各レベルで費やされた時間の変化を特定します。

パイプラインをクリックすると、{{< ui >}}Pipeline Executions{{< /ui >}} セクションにリストされている個々のパイプライン実行にアクセスできます。パイプライン実行をクリックすると、{{< ui >}}Trace{{< /ui >}} タブでフレームグラフまたはスパンのリストを確認できます。

{{< img src="/getting_started/ci_visibility/executions.png" alt="Staging Build and Test パイプラインのフレームグラフとして視覚化されたパイプライン実行結果" style="width:100%" >}}

パイプラインのボトルネックを特定し、実行時間の割合が大きい順にランク付けされた個々のノードを調査することができます。

Test Optimization をセットアップすると、パイプライン実行のサイドパネルにある {{< ui >}}Test Runs{{< /ui >}} タブで、テストステータス (Failed、New Flaky、Passed、または Skipped) など、CI パイプラインで実行されたテストに関する情報にアクセスできます。詳細については、[Flaky Test Management のドキュメント][10]を参照してください。

パイプライン実行のサイドパネルにある {{< ui >}}Logs{{< /ui >}} タブで、クラウドおよびセルフホストランナー全体のパイプラインまたはジョブログにアクセスし、ランナーに関する情報を確認することができます。

[サポートされているプロバイダー][11]を使用している場合は、インフラストラクチャーメトリクスと GitLab ジョブを相関付け、GitLab ジョブのホスト、システム、ホストタグ、およびホストメトリクス情報にアクセスすることができます。詳細については、[Datadog でインフラストラクチャーメトリクスを GitLab ジョブと関連付ける][12]を参照してください。

## Datadog にパイプラインイベントを送信する {#send-pipeline-events-to-datadog}

その他のパイプラインプロバイダーやカスタムパイプラインの場合は、[CI Visibility Pipelines API][16] を使用して、プログラムでパイプラインイベントを Datadog に送信できます。詳細については、[パイプラインのデータモデルと実行タイプ][13]を参照してください。

リクエストで、パイプライン実行をトリガーしたコミットの Git 情報 (リポジトリ URL、コミット SHA、作成者のメールアドレス) を提供してください。

## CI パイプラインモニターを作成する {#create-a-ci-pipeline-monitor}

[CI モニター][14]を使用すると、CI パイプラインで障害が発生したり実行時間がしきい値を超えたりしたときに、パイプラインの健全性やパフォーマンスの低下について組織内の関連チームにアラートを送信できます。

{{< img src="/getting_started/ci_visibility/avg_duration_monitor.png" alt="過去 1 日の Test and Deploy Cart パイプラインの平均実行時間が 5 分を超えたときにアラートをトリガーするように構成された CI パイプラインモニター" style="width:100%" >}}

過去 1 日の CI パイプラインの平均実行時間が 5 分のしきい値を超えたときにアラートを送信するモニターを設定するには、次の手順に従います。

1. [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][15] に移動し、{{< ui >}}CI{{< /ui >}} を選択します。
1. CI パイプラインの一般的なモニタータイプを選択して開始します。たとえば、パイプラインの実行時間が長すぎる場合にアラートをトリガーする {{< ui >}}Long Running Pipeline{{< /ui >}} や、ジョブの失敗に対してアラートをトリガーする {{< ui >}}Failed Job{{< /ui >}} を選択するか、独自の検索クエリをカスタマイズします。この例では、`@ci.pipeline.name:test_and_deploy_cart` を入力し、`Duration (@duration)` の平均を選択します。
1. {{< ui >}}Evaluate the query over the{{< /ui >}} セクションで、{{< ui >}}last 1 day{{< /ui >}} を選択します。
1. 評価値がしきい値を {{< ui >}}above{{< /ui >}} 時点でトリガーされるようにアラート条件を設定し、`Alert threshold > 300000000000` などのアラートまたは警告のしきい値を指定します。
1. {{< ui >}}Configure notifications and automations{{< /ui >}} セクションで、モニターの通知設定を構成します。
1. モニターの権限を設定します。
1. {{< ui >}}Create{{< /ui >}} をクリックします。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[2]: /ja/continuous_integration/pipelines/custom_commands/
[3]: /ja/continuous_integration/pipelines/custom_tags_and_measures/
[4]: /ja/continuous_integration/pipelines/?tab=githubactions#terminology
[5]: /ja/dashboards/
[6]: https://app.datadoghq.com/dash/integration/30516/ci-visibility---pipelines-dashboard
[7]: https://app.datadoghq.com/ci/pipelines
[8]: /ja/continuous_integration/search/
[9]: /ja/continuous_integration/explorer
[10]: /ja/tests/flaky_test_management/
[11]: /ja/continuous_integration/pipelines/?tab=githubactions#supported-features
[12]: /ja/continuous_integration/guides/infrastructure_metrics_with_gitlab/
[13]: /ja/continuous_integration/guides/pipeline_data_model/
[14]: /ja/monitors/types/ci/?tab=pipelines
[15]: https://app.datadoghq.com/monitors/create
[16]: /ja/api/latest/ci-visibility-pipelines/
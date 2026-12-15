---
aliases:
- /ja/ci
- /ja/continuous_integration/pipelines_setup/
- /ja/continuous_integration/explore_pipelines/
- /ja/continuous_integration/setup_pipelines/
- /ja/continuous_integration/
- /ja/continuous_integration/pipelines/
cascade:
  algolia:
    rank: 70
    tags:
    - ci/cd
    - continuous integration
    - ci pipeline
    - ci pipelines
    - supported features
further_reading:
- link: /account_management/billing/ci_visibility
  tag: ドキュメント
  text: CI Visibility の課金に関する考慮事項
- link: /cicd/test_optimization/
  tag: ドキュメント
  text: テストデータを調査して、問題のあるテストを見つけて修正する
- link: /monitors/types/ci/
  tag: ドキュメント
  text: CI パイプラインモニターの作成
- link: /cicd/troubleshooting/pipelines/
  tag: ドキュメント
  text: CI Visibility のトラブルシューティング
- link: https://www.datadoghq.com/blog/best-practices-for-ci-cd-monitoring/
  tag: ブログ
  text: CI/CD 監視のベストプラクティス
- link: https://www.datadoghq.com/blog/platform-engineering-metrics/
  tag: ブログ
  text: プラットフォームエンジニアリングチームの成功指標
title: Continuous Integration Visibility
---
{{< callout url=# btn_hidden="true" header="CI Visibility は CI/CD Optimization の一部です。">}}CI/CD Optimization は、CI Visibility と Test Optimization を 1 つのインターフェースに統合します。このページでは CI Visibility について説明します。Test Optimization と共通の機能については、[CI/CD Optimization][1] を参照します。

[1]: /ja/cicd/
{{< /callout >}}

{{< learning-center-callout header="有効化ウェビナーのセッションに参加します" hide_image="true" btn_title="サインアップ" btn_url="https://www.datadoghq.com/technical-enablement/sessions/?tags.topics-0=CI">}}
  Introduction to CI Visibility セッションに参加し、Datadog CI Visibility が CI パイプラインの効率を高める仕組みと、Testing Visibility および Pipeline Visibility 製品の設定方法を学びます。
{{< /learning-center-callout >}}

<div class="alert alert-info">このページでは、継続的インテグレーション (CI) のメトリクスとデータを Datadog ダッシュボードに取り込む方法について説明します。CI パイプラインで Continuous Testing のテストを実行する場合は、<a href="/continuous_testing/cicd_integrations/" target="_blank">Continuous Testing and CI/CD</a> セクションを参照します。</div>

Datadog Continuous Integration (CI) Visibility は、CI 環境全体のパイプラインの結果、パフォーマンス、傾向、信頼性を統合して表示します。Datadog を CI パイプラインと統合すると、モニターの作成、[Datadog ダッシュボード][1]や[ノートブック][2]へのデータ表示、組織の CI の健全性の可視化ができます。

{{< vimeo url="https://player.vimeo.com/progressive_redirect/playback/664357090/rendition/1080p/file.mp4?loc=external&signature=5ef9bc02bd8fb18c07a4a41ea3ac08b72bd0ab0b5d914429da049120d1e9e9b7" poster="/images/poster/ci.png" >}}

</br>

CI Visibility は、開発者がパイプラインの中断原因を把握し、パイプラインの実行時間の傾向を監視するのに役立ちます。また、ビルドエンジニアは、組織全体の CI の健全性やパイプラインのパフォーマンスの推移を把握できます。

## パイプラインの信頼性向上とトレースの作成 {#improve-pipeline-reliability-and-create-traces}

CI Visibility は、重大な開発上の障害をその原因となったコミットに関連付けることで、パイプラインの障害やビルドの失敗のトラブルシューティングに役立ちます。パイプラインをインスツルメントして実行時にトレースすることで、パイプラインのパフォーマンスに関するより深い洞察を得ることができます。

## CI Visibility のセットアップ {#set-up-ci-visibility}

Datadog はさまざまな CI プロバイダーと統合されており、コミットからデプロイまでの CI パイプラインのパフォーマンスを追跡するメトリクスを収集します。Datadog で CI Visibility をセットアップするには、CI プロバイダーを選択します: 

{{< card-grid card_width="225px" >}}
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

`datadog-ci` CLI を使用して、パイプライン内のコマンドをトレースしたり、カスタムタグやメジャーを追加したりすることもできます。カスタムタグとメジャーを使用すると、パイプラインのトレースにユーザー定義のテキストや数値タグを追加できます。

{{< whatsnext desc=" " >}}
    {{< nextlink href="/continuous_integration/pipelines/custom_commands/" >}}カスタムコマンド{{< /nextlink >}}
    {{< nextlink href="/continuous_integration/pipelines/custom_tags_and_measures/" >}}カスタムタグとメジャー{{< /nextlink >}}
{{< /whatsnext >}}

## サポートされている機能 {#supported-features}

### パイプラインの可視性と実行 {#pipeline-visibility-and-execution}

| <div style="width:200px"><div> | AWS CodePipeline | Azure Pipelines | Buildkite | CircleCI | Codefresh | GitHub Actions | GitLab | Jenkins | TeamCity | その他の CI プロバイダー |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| {{< ci-details title="ログストレージ" >}}CI プロバイダーからのパイプラインログまたはジョブログの保存。ログは、パイプライン実行ビューの [<strong>Logs</strong>] タブに表示されます。{{< /ci-details >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |
| {{< ci-details title="インフラストラクチャの相関関係" >}}Datadog Agent、CI パイプライン、またはジョブランナーのホストレベルの情報と、CI パイプラインの実行データとの相関関係。{{< /ci-details >}} |  |  | {{< X >}} |  |  | {{< X >}} | {{< X >}} | {{< X >}} |  |  |
| {{< ci-details title="実行中のパイプライン" >}}関連するトレースがある実行中のパイプラインの識別。{{< /ci-details >}} | {{< X >}} | | | | | {{< X >}} | {{< X >}} | {{< X >}} | | {{< X >}} |
| {{< ci-details title="実行中のジョブ" >}}関連するトレースがある実行中のジョブの識別。{{< /ci-details >}} |  |  |  |  |  | {{< X >}} | {{< X >}} |  |  | {{< X >}} |
| {{< ci-details title="部分的な再試行" >}}部分的な再試行（ジョブのサブセットのみが再試行された場合など）の識別。{{< /ci-details >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  {{< X >}} |
| {{< ci-details title="ステップの粒度" >}}より詳細な可視化のために、ステップレベルのスパンを利用できます。{{< /ci-details >}} |  | {{< X >}} <br /> (_Datadog インテグレーションのみ_) | {{< X >}} <br /> (_プレビュー_) |  | {{< X >}} | {{< X >}} |  | {{< X >}} <br /> (_ジョブスパンとして表示_) |  |  {{< X >}} |
| {{< ci-details title="手動ステップ" >}}パイプライン全体で手動承認フェーズを含むジョブの識別。{{< /ci-details >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |  {{< X >}} |

### 自動分析とアクション {#automatic-analysis-and-actions}

| <div style="width:200px"><div> | AWS CodePipeline | Azure Pipelines | Buildkite | CircleCI | Codefresh | GitHub Actions | GitLab | Jenkins | TeamCity | その他の CI プロバイダー |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| {{< ci-details title="ログ分析" >}}関連するログに LLM (大規模言語モデル) を使用して、失敗した CI ジョブの根本原因を分析します。<a href="https://docs.datadoghq.com/continuous_integration/guides/use_ci_jobs_failure_analysis/">詳細情報</a>。{{< /ci-details >}} |  | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} | | {{< X >}} | {{< X >}} |
| {{< ci-details title="クリティカルパス" >}}パイプラインのクリティカルパス上にある CI ジョブを特定します。<a href="https://docs.datadoghq.com/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/">詳細情報</a>{{< /ci-details >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |
| {{< ci-details title="ジョブの自動再試行" >}}Datadog は、AI エラーモデルが失敗を一時的なものと分類したジョブを再試行します。<a href="https://docs.datadoghq.com/continuous_integration/pipelines/automatic_retries/">詳細情報</a>。{{< /ci-details >}} |  | {{< X >}} |  |  |  | {{< X >}} | {{< X >}} |  |  |  |

### 所要時間の内訳{#duration-breakdown}

| <div style="width:200px"><div> | AWS CodePipeline | Azure Pipelines | Buildkite | CircleCI | Codefresh | GitHub Actions | GitLab | Jenkins | TeamCity | その他の CI プロバイダー |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| {{< ci-details title="実行時間" >}}パイプラインがジョブをアクティブに実行していた時間。{{< /ci-details >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |
| {{< ci-details title="キュー時間" >}}パイプラインまたはジョブが実行前にキューに入っていた時間。{{< /ci-details >}} |  |  | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  {{< X >}} |
| {{< ci-details title="承認待ち時間">}}パイプラインまたはジョブが手動承認を待機していた時間。{{< /ci-details >}} | {{< X >}} | {{< X >}}  |  |  |   |  {{< X >}}  | {{< X >}} |  |  |  |

### カスタマイズと拡張性{#customization-and-extensibility}

| <div style="width:200px"><div> | AWS CodePipeline | Azure Pipelines | Buildkite | CircleCI | Codefresh | GitHub Actions | GitLab | Jenkins | TeamCity | その他の CI プロバイダー |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| {{< ci-details title="カスタムコマンド" >}}datadog-ci を使用してコマンドレベルのイベントを CI Visibility に送信し、パイプラインのウォーターフォール表示に組み込む機能。その後、<a href="https://docs.datadoghq.com/continuous_integration/pipelines/custom_commands/">これらのイベント</a>をクエリおよび分析できます。{{< /ci-details >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} |  |  |
| {{< ci-details title="静的タグ" >}}実行間で変わらない静的なパイプラインタグを CI プロバイダーで設定する機能。{{< /ci-details >}} |  |  |  | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} |  |  |
| {{< ci-details title="ランタイムタグ" >}}CI Visibility のパイプラインとジョブに <a href="https://docs.datadoghq.com/continuous_integration/pipelines/custom_tags_and_measures/">ユーザー定義のテキストタグと数値タグ</a>を追加する機能。{{< /ci-details >}} |  | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} |  |  {{< X >}} |
| {{< ci-details title="パラメータ" >}}ユーザーが設定するカスタムパイプラインパラメータを追加する機能 (例: <code>DYNAMICS_IS_CHILD:true</code>).その後、<a href="https://docs.datadoghq.com/continuous_integration/explorer/?tab=pipelineexecutions">CI Visibility Explorer</a> でこれらのパラメータを使用して検索し、特定のパラメータを持つすべてのイベントを見つけることができます。{{< /ci-details >}} |  |  |  |  | {{< X >}} |  | {{< X >}} | {{< X >}} |  |  {{< X >}} |

## CI パイプラインデータの利用 {#use-ci-pipelines-data}

[CI Visibility Explorer][3] でパイプライン実行の詳細を確認します。[ダッシュボード][1]または[ノートブック][2]を作成する際は、検索クエリで CI パイプラインデータを使用できます。これにより、可視化ウィジェットのオプションが更新されます。詳細については、[ダッシュボード][4]および[ノートブックのドキュメント][5]を参照してください。

## パイプラインデータに関するアラート{#alert-on-pipeline-data}

[{{< ui >}}Executions{{< /ui >}} ページ][7]または[{{< ui >}}Test Runs{{< /ui >}} ページ][8]で [{{< ui >}}Export{{< /ui >}}] ボタンをクリックすると、検索クエリを[CI パイプラインモニター][6]にエクスポートできます。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dashboard/lists
[2]: https://app.datadoghq.com/notebook/list
[3]: /ja/continuous_integration/explorer/
[4]: /ja/dashboards
[5]: /ja/notebooks
[6]: /ja/monitors/types/ci
[7]: https://app.datadoghq.com/ci/pipeline-executions
[8]: https://app.datadoghq.com/ci/test-runs